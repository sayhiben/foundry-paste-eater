const {verifyLocalFile} = require("../storage/media-response");
const {checkArtifacts} = require("../storage/artifacts");
const {journalAccess, linkedJournalAccess} = require("./journal-access");
const {bounded, check, checkDimensions, limits} = require("../storage/budgets");
const {CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF, CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING} = require("../constants");
const {
  _clipboardDescribeDestinationForLog,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {
  _clipboardGetFilenameExtension,
  _clipboardGetFilenameFromUrl,
  _clipboardNormalizeMimeType,
} = require("../media");
const {
  _clipboardLooksLikePdfUrl,
} = require("../clipboard");
const {
  _clipboardGetUploadDestination,
  _clipboardHasCoreFileUploadPermissions,
  _clipboardCreateFolderIfMissing,
  _clipboardResolvePdfInputBlob,
  _clipboardUploadBlob,
  _clipboardUploadPdfBlob,
  _clipboardCreateFreshMediaPath,
} = require("../storage");
const {
  _clipboardCanUserModifyDocument,
  _clipboardGetControlledPlaceables,
  _clipboardIsCurrentCanvasContext,
  _clipboardHasCanvasFocus,
  _clipboardIsMouseWithinCanvas,
  _clipboardResolvePasteContext,
} = require("../context");
const {
  _clipboardCanUseCanvasText,
  _clipboardUserMeetsMinimumRole,
  _clipboardCanUseChatMedia,
} = require("../settings");
const {
  _clipboardAppendPdfPageToSceneNote,
  _clipboardAttachPlaceablePdf,
  _clipboardGetAssociatedTextNoteData,
  _clipboardCreatePdfJournalEntry,
  _clipboardCreateStandalonePdfNote,
} = require("../notes");
const {runChatAction, _clipboardGetChatAudience, _clipboardGetChatJournalReaders, _clipboardIsPrivateChatAudience} = require("./chat-audience");
const {_clipboardCreatePdfChatMessage} = require("../chat");
const {
  _clipboardGetFocusedPdfFieldTarget,
  _clipboardIsCurrentFieldTarget,
  _clipboardPopulatePdfFieldTarget,
} = require("../field-targets");
const {
  _clipboardAnnotateWorkflowError,
} = require("./helpers");
const {
  _clipboardRequireJournalCreation,
  _clipboardRequireNoteCreation,
  _clipboardJournalSelectionGuard,
  _clipboardApplyJournalSelection,
} = require("./journal-targets");

function _clipboardDescribePdfInput(pdfInput) {
  if (!pdfInput) return null;
  if (pdfInput.blob) {
    return {
      source: "blob",
      name: pdfInput.blob.name || null,
      type: pdfInput.blob.type || null,
      size: pdfInput.blob.size ?? null,
    };
  }
  return {
    source: "url",
    url: pdfInput.url || null,
  };
}

function _clipboardGetPdfFilename(pdfInput = {}, blob = null) {
  const candidate = blob?.name ||
    pdfInput.blob?.name ||
    _clipboardGetFilenameFromUrl(pdfInput.url) ||
    "Pasted PDF.pdf";
  return _clipboardGetFilenameExtension(candidate) === "pdf"
    ? candidate
    : `${candidate.replace(/\.[^./]+$/, "") || "Pasted PDF"}.pdf`;
}

function _clipboardGetPdfDisplayName(pdfInput = {}, blob = null) {
  return _clipboardGetPdfFilename(pdfInput, blob).replace(/\.pdf$/i, "") || "Pasted PDF";
}

function _clipboardSanitizePdfPreviewBaseName(name) {
  return String(name || "pasted-pdf")
    .trim()
    .replace(/\.pdf$/i, "")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "pasted-pdf";
}

function _clipboardIsBlockedDirectPdfUrlDownload(pdfInput, error) {
  return Boolean(
    pdfInput?.url &&
    error instanceof Error &&
    error.message.startsWith("Failed to download pasted PDF URL from ")
  );
}

function _clipboardCanUseExternalPdfUrlFallback(pdfInput, error) {
  return Boolean(
    _clipboardIsBlockedDirectPdfUrlDownload(pdfInput, error) &&
    _clipboardLooksLikePdfUrl(pdfInput.url) && !require("../storage/authority").policy()
  );
}

async function _clipboardRenderPdfPreviewBlobWithPdfJs(blob, name) {
  const pdfjs = globalThis.pdfjsLib || globalThis.PDFJS || null;
  if (!pdfjs?.getDocument || typeof document === "undefined" || typeof document.createElement !== "function") return null;

  const rules = limits();
  if (!blob || !rules.previewPages) return null;
  check(blob.size, rules.memory, "working memory bytes");
  let loadingTask, renderTask, canvasElement;
  try {
    return await bounded(async signal => {
      const data = new Uint8Array(await _clipboardReadPdfPreviewArrayBuffer(blob));

      signal.throwIfAborted();
      loadingTask = pdfjs.getDocument({data, isEvalSupported: false, disableAutoFetch: true});
      const pdfDocument = await (loadingTask?.promise || loadingTask);
      signal.throwIfAborted();
      const firstPage = await pdfDocument.getPage(1);
      const {width, height} = firstPage.getViewport({scale: 1});
      const scale = Math.min(1, 360 / width, rules.previewEdge / Math.max(width, height),
        Math.sqrt(rules.previewPixels / (width * height)));
      const viewport = firstPage.getViewport({scale});
      signal.throwIfAborted();
      const w = Math.ceil(viewport.width);
      const h = Math.ceil(viewport.height);
      checkDimensions(w, h);
      check(Math.max(w, h), rules.previewEdge, "preview edge");
      check(w * h, rules.previewPixels, "preview pixels");
      check(blob.size + w * h * 8, rules.memory, "preview memory bytes");
      canvasElement = document.createElement("canvas");
      canvasElement.width = w;
      canvasElement.height = h;
      const context = canvasElement.getContext("2d");
      if (!context) return null;

      renderTask = firstPage.render({canvasContext: context, viewport});
      await (renderTask?.promise || renderTask);

      signal.throwIfAborted();
      const previewBlob = await new Promise(resolve => {
        canvasElement.toBlob(resolve, "image/png");
      });
      if (!previewBlob?.size || previewBlob.type !== "image/png") return null;
      check(previewBlob.size, rules.previewBytes, "preview bytes");

      return new File(
        [previewBlob],
        `${_clipboardSanitizePdfPreviewBaseName(name)}-preview.png`,
        {type: "image/png"}
      );
    }, undefined, undefined, rules.previewMs);
  } finally {
    renderTask?.cancel?.();
    if (canvasElement) canvasElement.width = canvasElement.height = 0;
    await loadingTask?.destroy?.();
  }
}

async function _clipboardReadPdfPreviewArrayBuffer(blob) {
  if (typeof blob?.arrayBuffer === "function") return blob.arrayBuffer();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Failed to read PDF preview data"));
    reader.readAsArrayBuffer(blob);
  });
}

async function _clipboardTryCreatePdfPreviewBlob(pdfInput, blob = pdfInput?.blob || null, name = "") {
  try {
    const preview = await _clipboardRenderPdfPreviewBlobWithPdfJs(blob, name);
    if (preview) checkArtifacts([{kind: "original", size: blob.size}, {kind: "preview", size: preview.size}]);
    return preview;
  } catch (error) {
    _clipboardLog("debug", "Using the generic PDF icon.", {budget: Boolean(error?.clipboardBudget)});
    return null;
  }
}

async function _clipboardTryUploadPdfPreviewBlob(previewBlob, destination) {
  if (!previewBlob) return "";

  try {
    const previewPath = await _clipboardUploadBlob(previewBlob, destination, {artifact: "preview"});
    return _clipboardCreateFreshMediaPath(previewPath);
  } catch (error) {
    _clipboardLog("warn", "PDF preview upload failed; continuing with the generic PDF icon fallback", {
      destination: _clipboardDescribeDestinationForLog(destination),
      error: _clipboardSerializeError(error),
    });
    return "";
  }
}

async function _clipboardResolvePdfResource(pdfInput, {beforeUpload, preview = true, chat = false, audience, access} = {}) {
  if (!pdfInput) return null;

  let blob = pdfInput.blob || null;
  let external = false;
  let src = "";

  try {
    blob = blob || await _clipboardResolvePdfInputBlob(pdfInput);
  } catch (error) {
    if (pdfInput.check || !_clipboardCanUseExternalPdfUrlFallback(pdfInput, error)) throw error;

    external = true;
    src = pdfInput.url;
    _clipboardLog("warn", "Direct PDF URL download failed; falling back to the original PDF URL", {
      pdfInput: _clipboardDescribePdfInput(pdfInput),
      error: _clipboardSerializeError(error),
    });
  }

  const name = _clipboardGetPdfDisplayName(pdfInput, blob);
  if (external) {
    return {
      src,
      name,
      previewSrc: "",
      external: true,
    };
  }

  if (!blob) return null;

  blob = await verifyLocalFile(blob, "PDF");
  const destination = _clipboardGetUploadDestination({
    uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF,
  });
  access?.checkAccess();
  const scope = {also: chat ? "chat" : null, readers: _clipboardGetChatJournalReaders(audience), uploadContext: "pdf", ...access};
  blob = await require("../storage/upload-policy").prepareUpload(blob, destination, {
    field: "pdf", ...scope,
  });
  checkArtifacts([{kind: "original", size: blob.size}]);
  let previewBlob = preview && blob.size < limits().stored && await _clipboardTryCreatePdfPreviewBlob(pdfInput, blob, name);
  if (previewBlob) {
    try {
      previewBlob = await require("../storage/upload-policy").prepareUpload(previewBlob, destination,
        {field: "preview", optional: true, ...scope});
    } catch (error) {
      if (!error.clipboardFileRejected) throw error;
      previewBlob = null;
    }
  }
  const checkTarget = () => {
    access?.checkAccess();
    beforeUpload?.();
    const now = _clipboardGetUploadDestination({uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF});
    if (!_clipboardHasCoreFileUploadPermissions() ||
        ["source", "target", "bucket", "endpoint"].some(key => now[key] !== destination[key])) {
      throw new Error("The PDF destination or upload permissions changed during paste.");
    }
  };
  checkTarget();
  await _clipboardCreateFolderIfMissing(destination);
  checkTarget();
  const uploadPath = await _clipboardUploadPdfBlob(blob, destination);
  checkTarget();
  const previewSrc = await _clipboardTryUploadPdfPreviewBlob(previewBlob, destination);
  if (previewBlob) checkTarget();

  _clipboardLog("info", "Resolved pasted PDF resource", {
    name,
    src: uploadPath,
    previewSrc: previewSrc || null,
    destination: _clipboardDescribeDestinationForLog(destination),
    pdfInput: _clipboardDescribePdfInput(pdfInput),
    mimeType: _clipboardNormalizeMimeType(blob.type) || null,
  });
  return {
    src: _clipboardCreateFreshMediaPath(uploadPath),
    name,
    previewSrc,
    external: false,
  };
}

function _clipboardGetControlledSceneNoteDocuments() {
  return _clipboardGetControlledPlaceables(canvas?.notes)
    .map(placeable => placeable.document);
}

function _clipboardCanPastePdfToCanvasContext(context, selectedNoteDocuments) {
  if (!_clipboardIsCurrentCanvasContext(context)) return false;
  if (context?.requireCanvasFocus && !_clipboardHasCanvasFocus()) return false;
  if (selectedNoteDocuments.length || selectedPdfObjects(context).length) return true;
  return _clipboardIsMouseWithinCanvas(context?.mousePos);
}

function selectedPdfObjects(context) {
  const target = context?.replacementTarget;
  if (!["Token", "Tile"].includes(target?.documentName)) return [];
  return target.selectedDocuments || target.documents || [];
}

function checkHandoutTarget(document) {
  if (document.locked || !_clipboardCanUserModifyDocument(document)) {
    throw new Error("Every selected Token or Tile must be editable to attach a handout.");
  }
  const link = _clipboardGetAssociatedTextNoteData(document);
  if (!link) _clipboardRequireJournalCreation();
  else if (!link.entryId || !_clipboardCanUserModifyDocument(game.journal.get(link.entryId))) {
    throw new Error("A linked Journal is missing or cannot be updated.");
  }
  const pin = link?.noteId && canvas.scene.notes.get(link.noteId);
  if (!pin) _clipboardRequireNoteCreation();
  else if (pin.entryId !== link.entryId || pin.locked || !_clipboardCanUserModifyDocument(pin)) {
    throw new Error("Check each linked Note and its Journal before attaching the PDF.");
  }
}

function chooseHandoutDestination(documents, context) {
  if (typeof globalThis.Dialog !== "function") return null;
  const count = documents.length;
  const kind = context.replacementTarget.documentName;
  const links = documents.map(doc => _clipboardGetAssociatedTextNoteData(doc)?.entryId).filter(Boolean);
  const existing = new Set(links).size;
  const created = count - links.length;
  const standalone = _clipboardIsMouseWithinCanvas(context.mousePos);
  const scope = [
    existing && "Add one page per linked Journal (" + existing + "). Existing access stays unchanged.",
    created && "Create a linked Journal and Note for each unlinked object (" + created + ").",
    standalone && "A separate handout creates one independent Journal and Note at the pointer.",
    (created || standalone) && "<strong>New Journals give all players Observer access, including to future text pages.</strong>",
  ].filter(Boolean);
  return new Promise(resolve => {
    new globalThis.Dialog({
      title: "Attach PDF handout",
      content: "<p>" + count + " selected " + kind + (count === 1 ? "" : "s") + "</p><p>" + scope.join("</p><p>") + "</p>",
      buttons: {
        attach: {label: count === 1 ? "Attach to " + kind : "Attach to all", callback: () => resolve("attach")},
        ...(standalone && {separate: {label: "Create separately", callback: () => resolve("separate")}}),
        cancel: {label: "Cancel", callback: () => resolve(null)},
      },
      default: count === 1 && existing ? "attach" : "cancel",
      close: () => resolve(null),
    }, {width: 480}).render(true);
  });
}

function _clipboardCheckPdfDestination(document) {
  if (document.locked || !_clipboardCanUserModifyDocument(document)) {
    throw new Error("Selected scene notes must be editable before a pasted PDF can be attached to them.");
  }
  if (!document.entryId) return _clipboardRequireJournalCreation();
  if (!_clipboardCanUserModifyDocument(game.journal?.get?.(document.entryId))) {
    throw new Error("Selected scene notes must be linked to Journal entries you can update before a pasted PDF can be attached to them.");
  }
}

function _clipboardGetEligiblePdfSceneNoteDocuments(selectedNoteDocuments) {
  selectedNoteDocuments.forEach(_clipboardCheckPdfDestination);
  return selectedNoteDocuments;
}

async function _clipboardHandleCanvasPdfInput(pdfInput, options = {}) {
  if (!canvas?.ready || !canvas.scene) return false;
  if (!_clipboardCanUseCanvasText()) return false;

  try {
    const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
    const selectedNoteDocuments = _clipboardGetControlledSceneNoteDocuments();
    if (!_clipboardCanPastePdfToCanvasContext(context, selectedNoteDocuments)) {
      _clipboardLog("info", "Skipping canvas PDF paste because the current context is not eligible", {
        context,
        selectedNoteCount: selectedNoteDocuments.length,
      });
      return false;
    }

    const objects = selectedNoteDocuments.length ? [] : selectedPdfObjects(context);
    if (!selectedNoteDocuments.length && context.replacementTarget &&
        objects.length !== context.replacementTarget.requestedCount) return false;
    const guard = objects.length
      ? _clipboardJournalSelectionGuard(objects, checkHandoutTarget)
      : _clipboardJournalSelectionGuard(selectedNoteDocuments, _clipboardCheckPdfDestination);
    let attach = false;
    if (objects.length) {
      guard();
      const choice = await chooseHandoutDestination(objects, context);
      if (!choice) return false;
      attach = choice === "attach";
    }
    const access = linkedJournalAccess(attach ? objects : selectedNoteDocuments);
    const checkSelection = () => {
      access?.checkAccess();
      guard();
      const current = new Set(_clipboardGetControlledSceneNoteDocuments());
      if (!_clipboardIsCurrentCanvasContext(context) || !_clipboardCanUseCanvasText() || current.size !== selectedNoteDocuments.length ||
          selectedNoteDocuments.some(document => !current.has(document))) {
        throw new Error("The selected Notes or paste permissions changed during PDF paste.");
      }
      if (!_clipboardHasCoreFileUploadPermissions()) throw new Error("You need file browse and upload permissions to attach this PDF.");
      if (!current.size && !attach) {
        _clipboardRequireJournalCreation();
        _clipboardRequireNoteCreation();
      }
    };
    checkSelection();
    // A linked Journal can have narrower readers than a pin on the Scene.
    const pdfData = await _clipboardResolvePdfResource(pdfInput, {
      beforeUpload: checkSelection, preview: !attach && !selectedNoteDocuments.length, access,
    });
    if (!pdfData?.src) return false;

    if (attach) {
      return await _clipboardApplyJournalSelection(objects, guard,
        (document, writtenPages, beforePin) => _clipboardAttachPlaceablePdf(document, pdfData, writtenPages, beforePin),
        {uploaded: !pdfData.external, beforeWrite: checkSelection});
    }

    if (selectedNoteDocuments.length) {
      return await _clipboardApplyJournalSelection(selectedNoteDocuments, guard,
        (document, writtenPages, beforePin) => _clipboardAppendPdfPageToSceneNote(document, pdfData, writtenPages, beforePin),
        {uploaded: !pdfData.external, beforeWrite: checkSelection});
    }

    checkSelection();
    await _clipboardCreateStandalonePdfNote(pdfData, context);
    return true;
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: "a PDF",
    });
  }
}

async function _clipboardHandleChatPdfInput(pdfInput, audience = _clipboardGetChatAudience()) {
  if (!_clipboardCanUseChatMedia()) return false;

  try {
    pdfInput.check?.();
    const pdfData = await _clipboardResolvePdfResource(pdfInput, {
      beforeUpload: pdfInput.check, chat: true, audience, preview: !_clipboardIsPrivateChatAudience(audience),
    });
    if (!pdfData?.src) return false;
    pdfInput.check?.();

    await runChatAction(audience, "pdf", async () => {
      const {entry, page} = await _clipboardCreatePdfJournalEntry(pdfData, _clipboardGetChatJournalReaders(audience));
      pdfInput.check?.();
      return _clipboardCreatePdfChatMessage({entry, page, pdfData}, audience);
    });
    return true;
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: "a PDF",
    });
  }
}

async function _clipboardHandlePdfFieldInput(pdfInput, target) {
  const pdfFieldTarget = target?.field ? target : _clipboardGetFocusedPdfFieldTarget(target);
  if (!pdfFieldTarget) return false;

  const canEditSource = () =>
    _clipboardIsCurrentFieldTarget(pdfFieldTarget, _clipboardGetFocusedPdfFieldTarget) &&
    _clipboardUserMeetsMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING) &&
    _clipboardCanUserModifyDocument(pdfFieldTarget.document) &&
    _clipboardHasCoreFileUploadPermissions();
  if (!canEditSource()) return false;
  try {
    const access = journalAccess(pdfFieldTarget.document);
    const pdfData = await _clipboardResolvePdfResource(pdfInput, {
      preview: false, access,
      beforeUpload() {
        if (!canEditSource()) throw new Error("The PDF source or your permissions changed during paste.");
      },
    });
    access.checkAccess();
    if (!pdfData?.src || !canEditSource()) return false;
    return _clipboardPopulatePdfFieldTarget(pdfFieldTarget, pdfData.src, pdfInput);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: "a PDF",
    });
  }
}

module.exports = {
  checkHandoutTarget,
  _clipboardDescribePdfInput,
  _clipboardGetPdfFilename,
  _clipboardGetPdfDisplayName,
  _clipboardSanitizePdfPreviewBaseName,
  _clipboardIsBlockedDirectPdfUrlDownload,
  _clipboardCanUseExternalPdfUrlFallback,
  _clipboardTryCreatePdfPreviewBlob,
  _clipboardResolvePdfResource,
  _clipboardGetControlledSceneNoteDocuments,
  _clipboardCanPastePdfToCanvasContext,
  _clipboardGetEligiblePdfSceneNoteDocuments,
  _clipboardHandleCanvasPdfInput,
  _clipboardHandleChatPdfInput,
  _clipboardHandlePdfFieldInput,
};
