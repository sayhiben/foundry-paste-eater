const {
  CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS,
  CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT,
} = require("../constants");
const {_clipboardDescribeFile, _clipboardLog} = require("../diagnostics");
const {
  _clipboardHasTypedFile,
  _clipboardReadClipboardText,
  _clipboardReadClipboardItems,
  _clipboardExtractImageInput,
  _clipboardExtractAudioInput,
  _clipboardExtractPdfInput,
  _clipboardExtractTextInput,
} = require("../clipboard");
const {
  _clipboardCanUseScenePasteTool,
  _clipboardCanUseSceneUploadTool,
} = require("../settings");
const {runCoreAction} = require("../integrations");
const {_clipboardGetMediaKind, _clipboardIsMediaFileCandidate, _clipboardIsAudioBlob, _clipboardIsPdfBlob, _clipboardIsSupportedMediaBlob} = require("../media");
const {
  _clipboardHandleImageInput,
  _clipboardHandleImageInputWithTextFallback,
  _clipboardHandleImageBlob,
} = require("./canvas-media");
const {_clipboardHandleTextInput} = require("./text-workflows");
const {
  _clipboardHandleCanvasPdfInput,
  _clipboardHandleChatPdfInput,
} = require("./pdf-workflows");
const {
  _clipboardHandleCanvasAudioInput,
  _clipboardHandleChatAudioInput,
} = require("./audio-workflows");
const {_clipboardExecutePasteWorkflow} = require("./workflow-runner");
const {_clipboardResolvePasteContext} = require("../context");
const {protectedTransferLink} = require("../storage/link-policy");
const {_clipboardChooseFile} = require("./file-choice");

async function _clipboardReadSceneInput(options = {}) {
  // The Clipboard API has no abort primitive. Stop waiting for bytes on blur,
  // manual paste, dismissal or timeout. Never time out a subsequent user choice.
  let stop;
  const timeoutMs = 10000;
  const deadline = Date.now() + timeoutMs;
  let expired = false;
  const isExpired = () => expired || Date.now() >= deadline;
  const canceled = new Promise(resolve => {
    stop = () => {
      expired = true;
      resolve({expired: true});
    };
  });
  const timer = window.setTimeout(stop, timeoutMs);
  window.addEventListener("blur", stop);
  try {
    options.onStart?.(stop);
    const read = readSceneItems({...options, isExpired});
    const result = await Promise.race([read, canceled]);
    return isExpired() ? {expired: true} : result;
  } finally {
    window.removeEventListener("blur", stop);
    window.clearTimeout(timer);
  }
}

async function readSceneItems(options) {
  const items = await _clipboardReadClipboardItems();
  if (items?.some(require("./personal-excerpt").hasPersonalTransfer)) return {items, textItems: []};
  const {checkBatch} = require("../storage/budgets");
  const representations = [];
  let clipboardBytes = checkBatch(representations, items?.length || 0);
  const choices = [];
  const explicitAudioContext = Boolean(options.explicitAudioContext || canvas?.activeLayer === canvas?.sounds);
  const typed = (items || []).filter(item => _clipboardHasTypedFile([item]));
  const textItems = [];
  for (const item of typed.length ? typed : items || []) {
    if (options.isExpired?.()) return {};
    // Alternate MIME types describe one item. Never pair a link from a
    // different ClipboardItem with this item's raster or audio representation.
    const cache = new Map();
    const group = [{types: item.types, getType(type) {
      if (!cache.has(type)) cache.set(type, Promise.resolve(item.getType(type)).then(blob => {
        if (blob?.size != null) representations.push(blob);
        clipboardBytes = checkBatch(representations, items.length);
        return blob;
      }));
      return cache.get(type);
    }}];
    try {
      const data = {
        "text/html": await _clipboardReadClipboardText(group, "text/html"),
        "text/plain": await _clipboardReadClipboardText(group, "text/plain"),
        "text/uri-list": await _clipboardReadClipboardText(group, "text/uri-list"),
      };
      if (require("./captions").hasSidecar(item) || protectedTransferLink({getData: type => data[type]})) continue;
      const pdf = await _clipboardExtractPdfInput(group);
      const audio = !pdf && await _clipboardExtractAudioInput(group, {explicitAudioContext});
      const input = pdf || audio || await _clipboardExtractImageInput(group);
      if (input) choices.push({kind: pdf ? "pdf" : audio ? "audio" : "media", input});
      else if (!typed.length) textItems.push(...group);
    } catch (error) {
      if (error?.clipboardBudget) throw error;
      // A denied virtual item must not prevent reading a later real file.
      continue;
    }
  }
  const files = choices.filter(({input}) => input.blob || input.fallbackBlob);
  const candidates = files.length ? files : choices;
  // Wait until every item has been read. A chosen URL shares the input
  // allowance with all cached representations, including its own fallback.
  for (const {input} of candidates) {
    if (input.url && clipboardBytes) input.companionBytes = clipboardBytes;
  }
  if (candidates.length > 1) return {choices: candidates};
  return candidates[0] || {items, textItems};
}

function _clipboardVisualKind(input) {
  return input.video ? "video" : _clipboardGetMediaKind({
    blob: input.blob, filename: input.blob?.name, src: input.url, mimeType: /^data:([^;,]+)/i.exec(input.url)?.[1],
  }) || "image";
}

// Explicit tools keep their own chooser and permissions. Only decorate the
// documents created by the final selection, inside the existing workflow lock.
function _clipboardApplySceneInput({kind, input}, options) {
  const apply = kind === "pdf" ? _clipboardHandleCanvasPdfInput :
    kind === "audio" ? _clipboardHandleCanvasAudioInput :
    options.mediaOnly ? _clipboardHandleImageInput : _clipboardHandleImageInputWithTextFallback;
  return runCoreAction("canvas", kind === "media" ? _clipboardVisualKind(input) : kind, () => apply(input, options));
}

function _clipboardReadAndPasteImage(options = {}) {
  return _clipboardReadAndPasteClipboardContent({...options, mediaOnly: true});
}

async function _clipboardReadAndPasteClipboardContent(options = {}) {
  const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
  const result = await _clipboardReadSceneInput(options);
  const selected = result.choices ? await _clipboardChooseFile(result.choices, {context}) : result;
  if (!selected) return false;
  const {kind, input, items} = selected;
  const captured = {...options, context};
  if (input) {
    const handler = kind === "pdf" ? options.handlePdfInput : kind === "audio" ? options.handleAudioInput : options.handleImageInput;
    if (handler) return handler(input);
    if (kind === "media" && options.handleImageBlob) {
      const blob = await require("../storage")._clipboardResolveImageInputBlob(input);
      if (!blob) return false;
      return options.handleImageBlob(blob);
    }
    return _clipboardApplySceneInput(selected, captured);
  }
  if (options.mediaOnly) {
    if (options.notifyNoImage) ui.notifications.warn(items?.length
      ? "Foundry Paste Eater: No supported media, PDF, audio, or direct URL was found in the clipboard."
      : "Foundry Paste Eater: No clipboard media, PDF, or audio was available.");
    return false;
  }
  if (!items?.length) {
    if (options.notifyNoContent) ui.notifications.warn("Foundry Paste Eater: No clipboard data was available.");
    return false;
  }
  const textInput = await _clipboardExtractTextInput(result.textItems);
  if (textInput) {
    if (options.handleTextInput) return options.handleTextInput(textInput);
    return runCoreAction("canvas", "text", () => _clipboardHandleTextInput(textInput, captured));
  }

  if (options.notifyNoContent) {
    ui.notifications.warn("Foundry Paste Eater: No supported media, PDF, audio, or text was found in the clipboard.");
  }
  return false;
}

function _clipboardChooseImageFile() {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT;
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    Object.assign(input.style, {
      position: "fixed",
      top: "0",
      left: "-9999px",
      width: "1px",
      height: "1px",
      opacity: "0",
      pointerEvents: "none",
    });

    let settled = false;
    let sawWindowBlur = false;
    let focusCancelTimeout = null;

    const finish = file => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(file || null);
    };

    const cleanup = () => {
      input.removeEventListener("change", onChange);
      input.removeEventListener("cancel", onCancel);
      input.removeEventListener("input", onInput);
      window.removeEventListener("blur", onWindowBlur, true);
      window.removeEventListener("focus", onWindowFocus, true);
      if (focusCancelTimeout !== null) {
        window.clearTimeout(focusCancelTimeout);
      }
      input.remove();
    };

    const onChange = () => {
      const [file] = Array.from(input.files || []);
      finish(file);
    };

    const onInput = onChange;

    const onCancel = () => {
      finish(null);
    };

    const onWindowBlur = () => {
      sawWindowBlur = true;
    };

    const onWindowFocus = () => {
      if (!sawWindowBlur) return;
      if (focusCancelTimeout !== null) {
        window.clearTimeout(focusCancelTimeout);
      }

      focusCancelTimeout = window.setTimeout(() => {
        if (settled || input.files?.length) return;
        finish(null);
      }, 250);
    };

    input.addEventListener("change", onChange, {once: true});
    input.addEventListener("input", onInput, {once: true});
    input.addEventListener("cancel", onCancel, {once: true});
    window.addEventListener("blur", onWindowBlur, true);
    window.addEventListener("focus", onWindowFocus, true);
    document.body.appendChild(input);
    input.click();
  });
}

async function _clipboardChooseAndHandleMediaFile({emptyMessage, selectedMessage, handler}) {
  const file = await _clipboardChooseImageFile();
  if (!file) {
    _clipboardLog("info", emptyMessage);
    return false;
  }

  if (!_clipboardIsMediaFileCandidate(file) ||
      (!_clipboardIsPdfBlob(file) && !_clipboardIsAudioBlob(file, {explicitAudioContext: true}) && !_clipboardIsSupportedMediaBlob(file))) {
    ui.notifications.warn("Unsupported or empty attachment. Choose an image, video, PDF or supported audio recording.");
    return false;
  }
  _clipboardLog("info", selectedMessage, _clipboardDescribeFile(file));
  return handler(file);
}

async function _clipboardOpenUploadPicker() {
  const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
  return _clipboardChooseAndHandleMediaFile({
    emptyMessage: "Upload picker closed without selecting a file.",
    selectedMessage: "Selected a media, PDF, or audio file from the upload picker",
    handler: file => {
      if (_clipboardIsPdfBlob(file, {filename: file?.name, mimeType: file?.type})) {
        return runCoreAction("canvas", "pdf", () => _clipboardHandleCanvasPdfInput({blob: file}, {context}));
      }

      if (_clipboardIsAudioBlob(file, {
        filename: file?.name,
        mimeType: file?.type,
        explicitAudioContext: canvas?.activeLayer === canvas?.sounds,
      })) {
        return runCoreAction("canvas", "audio", () => _clipboardHandleCanvasAudioInput({blob: file}, {context}));
      }

      return runCoreAction("canvas", _clipboardVisualKind({blob: file}), () => _clipboardHandleImageBlob(file, {context}));
    },
  });
}

async function _clipboardOpenChatUploadPicker(audience) {
  return _clipboardChooseAndHandleMediaFile({
    emptyMessage: "Chat upload picker closed without selecting a file.",
    selectedMessage: "Selected a media, PDF, or audio file from the chat upload picker",
    handler: file => {
      if (_clipboardIsPdfBlob(file, {filename: file?.name, mimeType: file?.type})) {
        return _clipboardHandleChatPdfInput({blob: file}, audience);
      }

      if (_clipboardIsAudioBlob(file, {filename: file?.name, mimeType: file?.type})) {
        return _clipboardHandleChatAudioInput({blob: file}, audience);
      }

      return require("./chat-media")._clipboardHandleChatImageBlob(file, audience);
    },
  });
}

function _clipboardHandleScenePasteAction() {
  if (!_clipboardCanUseScenePasteTool()) return false;
  if (!navigator.clipboard?.read) {
    ui.notifications.warn("Foundry Paste Eater: Direct clipboard reads are unavailable here. Use your browser's Paste action or the Upload Media, PDF, or Audio tool instead.");
    return false;
  }

  _clipboardLog("info", "Invoked scene Paste Media, PDF, or Audio action.", {
    activeLayer: canvas?.activeLayer?.options?.name || null,
  });
  void _clipboardExecutePasteWorkflow(() => _clipboardReadAndPasteImage({
    notifyNoImage: true,
    context: _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS),
  }), {
    respectCopiedObjects: false,
  });
  return true;
}

function _clipboardHandleSceneUploadAction() {
  if (!_clipboardCanUseSceneUploadTool()) return false;
  _clipboardLog("info", "Invoked scene Upload Media, PDF, or Audio action.", {
    activeLayer: canvas?.activeLayer?.options?.name || null,
  });
  void _clipboardExecutePasteWorkflow(() => _clipboardOpenUploadPicker(), {
    respectCopiedObjects: false,
  });
  return true;
}

module.exports = {
  _clipboardVisualKind,
  _clipboardApplySceneInput,
  _clipboardReadSceneInput,
  _clipboardReadAndPasteImage,
  _clipboardReadAndPasteClipboardContent,
  _clipboardChooseImageFile,
  _clipboardChooseAndHandleMediaFile,
  _clipboardOpenUploadPicker,
  _clipboardOpenChatUploadPicker,
  _clipboardHandleScenePasteAction,
  _clipboardHandleSceneUploadAction,
};
