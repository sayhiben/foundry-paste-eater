const {recordCreated, recordCreationKind} = require("./created-documents");
const {prepareVisualFile} = require("./svg");
const {
  CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
  CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
} = require("../constants");
const {
  _clipboardDescribeImageInput,
  _clipboardDescribePasteContext,
  _clipboardDescribeReplacementTarget,
  _clipboardDescribeDestinationForLog,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {
  _clipboardGetMediaKind,
  _clipboardIsGifMedia,
  _clipboardNormalizePastedText,
  _clipboardLoadMediaDimensions,
  _clipboardGetPreferredMediaDimensions,
  _clipboardConvertGifToStaticPng,
} = {
  ...require("../media"),
  ...require("../text"),
};
const {
  _clipboardGetUploadDestination,
  _clipboardHasCoreFileUploadPermissions,
  _clipboardWrapStoragePermissionError,
  _clipboardCreateFolderIfMissing,
  _clipboardResolveImageInputBlob,
  _clipboardUploadBlob,
  _clipboardCreateFreshMediaPath,
} = require("../storage");
const {
  _clipboardResolvePasteContext,
  _clipboardCanPasteToContext,
  _clipboardCanReplaceDocument,
  _clipboardCanCreateDocument,
  _clipboardGetActorDocumentClass,
  _clipboardGetReplacementTarget,
  _clipboardGetTokenActorArtEligibility,
  _clipboardRecheckTokenActorArtScope,
  _clipboardIsCurrentCanvasContext,
  _clipboardLevelData,
  _clipboardPrepareCreateLayer,
  _clipboardResolvePastedTokenCreationChoice,
  _clipboardReplaceControlledMedia,
} = require("../context");
const {_clipboardCanUseCanvasMedia, _clipboardGetSelectedTokenPasteMode} = require("../settings");
const {_clipboardHandleTextInput} = require("./text-workflows");
const {
  _clipboardShouldFallbackToText,
  _clipboardGetBlockedDirectMediaUrlError,
  _clipboardIsBlockedDirectMediaUrlDownload,
  _clipboardDescribeAttemptedMediaContent,
  _clipboardAnnotateWorkflowError,
} = require("./helpers");
const {_clipboardResolveTokenReplacementBehavior, _clipboardDescribeTokenArtScope} = require("./token-modes");

function _clipboardAssertCompatibleMedia(target, mediaKind) {
  if (target?.documentName === "Note" && mediaKind === "video") {
    throw new Error("Selected note targets do not support pasted video media. Paste an image for the icon instead.");
  }
}

function _clipboardCanStartCanvasMedia(context, mediaKind, {beforeDecision = true} = {}) {
  if (!canvas?.ready || !canvas.scene || !_clipboardCanUseCanvasMedia() || !_clipboardCanPasteToContext(context)) return false;
  const target = context.replacementTarget;
  _clipboardAssertCompatibleMedia(target, mediaKind);
  if (target) {
    const {documentName, documents, requestedCount = documents.length} = target;
    const scene = canvas.scene;
    if (requestedCount !== documents.length || documents.some(doc =>
      !_clipboardCanReplaceDocument(documentName, doc) ||
      (scene.getEmbeddedDocument && scene.getEmbeddedDocument(documentName, doc.id) !== doc)
    )) {
      throw new Error(`A selected ${documentName} is missing, locked or no longer editable. Check the selection and try again.`);
    }
    if (beforeDecision && !["local", "ask"].includes(context.pasteAction) && documentName === "Token" && mediaKind === "image" &&
        _clipboardGetSelectedTokenPasteMode() === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
      const eligibility = _clipboardGetTokenActorArtEligibility(target, {mediaKind});
      if (!eligibility.eligible) throw new Error(eligibility.reason);
    }
  } else if (!_clipboardCanCreateDocument(context.createDocumentName)) {
    return false;
  }
  if (!_clipboardHasCoreFileUploadPermissions()) {
    throw _clipboardWrapStoragePermissionError(new Error("Upload permission denied"), _clipboardGetUploadDestination(), "upload media");
  }
  return true;
}

function _clipboardCheckCanvasDecision(context, mediaKind, creationChoice, replacementBehavior) {
  const target = context.replacementTarget;
  if (!_clipboardCanStartCanvasMedia(context, mediaKind, {beforeDecision: false})) {
    throw new Error("The target, access or selection changed. Check the canvas and try again.");
  }
  if (creationChoice?.createBackingActor && _clipboardGetActorDocumentClass()?.canUserCreate?.(game.user) === false) {
    throw new Error("You do not have permission to create a backing Actor. Choose a scene-only Token.");
  }
  if (creationChoice || replacementBehavior.eligibility?.eligible) {
    const current = _clipboardGetReplacementTarget();
    if (current?.documentName !== target?.documentName || current?.requestedCount !== target?.requestedCount ||
        current?.documents.length !== target?.documents.length ||
        current?.documents.some(doc => !target.documents.includes(doc))) {
      throw new Error("The Token selection changed. Check the selection and paste again.");
    }
  }
  if (replacementBehavior.eligibility?.eligible) {
    _clipboardRecheckTokenActorArtScope(target, replacementBehavior.eligibility);
  }
}

async function _clipboardNormalizeCanvasBlob(blob) {
  if (!_clipboardIsGifMedia({blob, filename: blob?.name, mimeType: blob?.type})) return blob;
  return _clipboardConvertGifToStaticPng(blob);
}

async function _clipboardApplyPasteResult(path, context, preferredDimensions = null, options = {}) {
  if (!_clipboardIsCurrentCanvasContext(context, {checkSelection: Boolean(context.replacementTarget), allowPinned: true})) return false;
  const mediaKind = _clipboardGetMediaKind({src: path}) || "image";
  _clipboardAssertCompatibleMedia(context.replacementTarget, mediaKind);

  if (await _clipboardReplaceControlledMedia(path, context.replacementTarget, mediaKind, options.replacementBehavior)) {
    _clipboardLog("info", "Applied pasted media by replacing controlled documents", {
      path,
      mediaKind,
      replacementTarget: _clipboardDescribeReplacementTarget(context.replacementTarget),
      replacementMode: options.replacementBehavior?.mode || CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
    });
    return true;
  }

  const {width: imgWidth, height: imgHeight} = preferredDimensions || await _clipboardLoadMediaDimensions(path);
  if (!_clipboardIsCurrentCanvasContext(context, {checkSelection: false})) return false;
  const createData = await context.createStrategy.createData({
    path,
    imgWidth,
    imgHeight,
    mediaKind,
    mousePos: context.mousePos,
    creationChoice: options.creationChoice,
  });
  if (!createData || !_clipboardIsCurrentCanvasContext(context, {checkSelection: false})) return false;
  const documentName = context.createStrategy.documentName;
  const created = await canvas.scene.createEmbeddedDocuments(documentName, createData.map(data => ({
    ...data,
    ..._clipboardLevelData(documentName),
  })));
  recordCreated(created);
  _clipboardLog("info", "Applied pasted media by creating new documents", {
    path,
    mediaKind,
    documentName: context.createStrategy.documentName,
    createCount: createData.length,
    mousePos: context.mousePos,
  });
  return true;
}

async function _clipboardPasteBlob(blob, targetFolder, {contextOptions = {}, context = null, replacementBehavior = null, framed, actionForBlob} = {}) {
  if (!canvas?.ready || !canvas.scene) return false;
  if (!_clipboardCanUseCanvasMedia()) return false;

  const resolvedContext = context || _clipboardResolvePasteContext(contextOptions);
  let mediaKind = _clipboardGetMediaKind({blob, filename: blob?.name}) || "image";
  if (!_clipboardCanStartCanvasMedia(resolvedContext, mediaKind)) return false;
  const type = resolvedContext.replacementTarget?.documentName || resolvedContext.createStrategy?.documentName;
  const field = type === "Token" ? "token" : type === "Note" ? "icon" : "tile";
  const original = blob;
  const {asksForFrame, canvasFrame} = require("../ui/image-framing");
  const gif = _clipboardIsGifMedia({blob, filename: blob?.name, mimeType: blob?.type});
  const review = !framed && type === "Token" && mediaKind === "image" && asksForFrame(blob, "token");
  if (review || gif) {
    blob = await prepareVisualFile(framed || blob);
    if (!blob) return false;
  }
  let converted = false;
  if (gif && _clipboardIsGifMedia({blob, filename: blob.name})) {
    const result = await require("./animated-gif").prepareGif(blob, {field, video: field !== "icon"});
    if (!result) return false;
    converted = result !== blob;
    blob = result;
    mediaKind = _clipboardGetMediaKind({blob, filename: blob.name});
    if (mediaKind === "video" && actionForBlob?.(blob) === "native") return false;
    if (!_clipboardCanStartCanvasMedia(resolvedContext, mediaKind)) return false;
  }
  const frame = review && !converted ? await canvasFrame(blob) : null;
  const resolvedReplacementBehavior = (mediaKind !== "video" && replacementBehavior) ||
    await _clipboardResolveTokenReplacementBehavior(resolvedContext, mediaKind, frame);
  if (!resolvedReplacementBehavior) return false;
  const destination = targetFolder || _clipboardGetUploadDestination({
    uploadContext: resolvedReplacementBehavior.uploadContext,
  });
  _clipboardLog("debug", "Resolved canvas paste context", {
    context: _clipboardDescribePasteContext(resolvedContext),
    destination: _clipboardDescribeDestinationForLog(destination),
    blob: _clipboardDescribeImageInput({blob}),
    replacementMode: resolvedReplacementBehavior.mode,
  });
  let creationChoice;
  if (!resolvedContext.replacementTarget && resolvedContext.createStrategy?.documentName === "Token") {
    creationChoice = await _clipboardResolvePastedTokenCreationChoice(frame);
    if (!creationChoice) return false;
  }
  const checkDecision = () => _clipboardCheckCanvasDecision(resolvedContext, mediaKind, creationChoice, resolvedReplacementBehavior);
  checkDecision();
  if (frame && !frame.file) {
    const count = resolvedContext.replacementTarget?.documents.length;
    const actorArt = resolvedReplacementBehavior.mode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART;
    await frame.choose({
      title: creationChoice ? "Create New Token" : actorArt ? "Replace Actor and Linked Token Art" : "Replace Scene Token Art",
      scope: actorArt && _clipboardDescribeTokenArtScope(resolvedReplacementBehavior.eligibility, true),
      description: creationChoice ? (creationChoice.createBackingActor
        ? "Use this image for the new Token and its linked Actor." : "Use this image for the new scene-only Token.")
        : `Change only ${count} Token${count === 1 ? "" : "s"} on this scene.`,
    });
    if (!frame.file) return false;
    checkDecision();
  }
  blob = frame?.file || (review || gif ? blob : await prepareVisualFile(framed || blob));
  if (!blob) return false;
  const sharedPortrait = field === "token" && mediaKind === "image" &&
    (creationChoice?.createBackingActor || resolvedReplacementBehavior.mode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART);
  const normalizedBlob = await require("../storage/upload-policy").prepareUpload(
    await _clipboardNormalizeCanvasBlob(blob), destination,
    {field, original, also: sharedPortrait ? "portrait" : null, uploadContext: resolvedReplacementBehavior.uploadContext});
  const preferredDimensions = await _clipboardGetPreferredMediaDimensions(normalizedBlob);
  checkDecision();
  require("../storage/budgets").checkOutput(normalizedBlob);
  if (!targetFolder) await _clipboardCreateFolderIfMissing(destination);
  checkDecision();
  const uploadPath = await _clipboardUploadBlob(normalizedBlob, destination);
  checkDecision();
  recordCreationKind(mediaKind);
  _clipboardPrepareCreateLayer(resolvedContext);
  return _clipboardApplyPasteResult(_clipboardCreateFreshMediaPath(uploadPath), resolvedContext, preferredDimensions, {
    replacementBehavior: resolvedReplacementBehavior,
    creationChoice,
  });
}

async function _clipboardPasteMediaPath(path, contextOptions = {}) {
  if (!canvas?.ready || !canvas.scene) return false;
  if (!_clipboardCanUseCanvasMedia()) return false;

  const context = _clipboardResolvePasteContext(contextOptions);
  _clipboardLog("debug", "Resolved direct media URL paste context", {
    context: _clipboardDescribePasteContext(context),
    path,
    mediaKind: _clipboardGetMediaKind({src: path}) || null,
  });
  if (!_clipboardCanPasteToContext(context)) {
    _clipboardLog("info", "Skipping direct media URL paste because the current context is not eligible", {
      context: _clipboardDescribePasteContext(context),
      path,
    });
    return false;
  }

  _clipboardPrepareCreateLayer(context);
  return _clipboardApplyPasteResult(path, context);
}

async function _clipboardHandleImageBlob(blob, options = {}) {
  if (!blob) return false;

  try {
    return await _clipboardPasteBlob(blob, null, options);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardMediaTargetFailure: true,
      clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({blob}),
    });
  }
}

async function _clipboardHandleImageInput(imageInput, options = {}) {
  if (!imageInput || !canvas?.ready || !canvas.scene) return false;
  _clipboardLog("debug", "Handling media input", {
    imageInput: _clipboardDescribeImageInput(imageInput),
  });
  const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
  const mediaKind = _clipboardGetMediaKind({blob: imageInput?.blob, filename: imageInput?.blob?.name, src: imageInput?.url});
  try {
    if (!_clipboardCanStartCanvasMedia(context, mediaKind)) return false;
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardMediaTargetFailure: true,
      clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({imageInput}),
    });
  }
  let blob;
  try {
    blob = await _clipboardResolveImageInputBlob(imageInput);
  } catch (error) {
    const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
    if (!directMediaUrlFailure) throw error;
    if (imageInput?.fallbackBlob) {
      _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for canvas handling", {
        imageInput: _clipboardDescribeImageInput(imageInput),
        error: _clipboardSerializeError(error),
      });
      blob = imageInput.fallbackBlob;
    } else {
      _clipboardLog("warn", "Direct media URL cannot be used on the canvas after download failed", {
        imageInput: _clipboardDescribeImageInput(imageInput),
        error: _clipboardSerializeError(error),
      });
      throw _clipboardAnnotateWorkflowError(directMediaUrlFailure, {
        clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({imageInput}),
      });
    }
  }
  if (!blob) return false;
  if (imageInput.actionForBlob) {
    context.pasteAction = imageInput.actionForBlob(blob);
    if (context.pasteAction === "native") return false;
  }
  return _clipboardHandleImageBlob(blob, {...options, context, actionForBlob: imageInput.actionForBlob});
}

async function _clipboardHandleImageInputWithTextFallback(imageInput, options = {}) {
  try {
    return await _clipboardHandleImageInput(imageInput, options);
  } catch (error) {
    if (error?.clipboardMediaTargetFailure || !_clipboardShouldFallbackToText(imageInput, error)) throw error;

    const fallbackText = _clipboardNormalizePastedText(imageInput?.text || imageInput?.url || "");
    if (!fallbackText) throw error;

    _clipboardLog("info", "Falling back to pasted text after media handling failed.", {
      imageInput: _clipboardDescribeImageInput(imageInput),
      error: _clipboardSerializeError(error),
    });
    if (options.context?.pasteAction) {
      const {pasteTarget, explainPasteRule} = require("../settings/paste-rules");
      const target = pasteTarget({isCanvasTarget: true}, options.context, "text");
      if (explainPasteRule(target, "text").action === "native") return false;
    }
    recordCreationKind("text");
    return _clipboardHandleTextInput({text: fallbackText}, options);
  }
}

module.exports = {
  _clipboardCanStartCanvasMedia,
  _clipboardApplyPasteResult,
  _clipboardPasteBlob,
  _clipboardPasteMediaPath,
  _clipboardIsBlockedDirectMediaUrlDownload,
  _clipboardGetBlockedDirectMediaUrlError,
  _clipboardShouldFallbackToText,
  _clipboardHandleImageBlob,
  _clipboardHandleImageInput,
  _clipboardHandleImageInputWithTextFallback,
};
