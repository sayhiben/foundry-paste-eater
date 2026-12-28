const {
  CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS,
  CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT,
} = require("../constants");
const {_clipboardDescribeFile, _clipboardLog} = require("../diagnostics");
const {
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
const {_clipboardIsMediaFileCandidate, _clipboardIsAudioBlob, _clipboardIsPdfBlob, _clipboardIsSupportedMediaBlob} = require("../media");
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
  if (!items?.length || options.isExpired?.()) return {items};
  const pdf = await _clipboardExtractPdfInput(items);
  if (pdf) return {kind: "pdf", input: pdf};
  const audio = await _clipboardExtractAudioInput(items, {
    explicitAudioContext: Boolean(options.explicitAudioContext || canvas?.activeLayer === canvas?.sounds),
  });
  if (audio) return {kind: "audio", input: audio};
  return {kind: "media", input: await _clipboardExtractImageInput(items), items};
}

async function _clipboardReadAndPasteImage(options = {}) {
  const {kind, input, items} = await _clipboardReadSceneInput(options);
  if (!input) {
    if (options.notifyNoImage) ui.notifications.warn(items?.length
      ? "Foundry Paste Eater: No supported media, PDF, audio, or direct URL was found in the clipboard."
      : "Foundry Paste Eater: No clipboard media, PDF, or audio was available.");
    return false;
  }
  if (kind === "pdf") return options.handlePdfInput ? options.handlePdfInput(input) : _clipboardHandleCanvasPdfInput(input, options);
  if (kind === "audio") return options.handleAudioInput ? options.handleAudioInput(input) : _clipboardHandleCanvasAudioInput(input, options);
  const imageInput = input;
  if (options.handleImageInput) return options.handleImageInput(imageInput);
  if (options.handleImageBlob) {
    const blob = await require("../storage")._clipboardResolveImageInputBlob(imageInput);
    if (!blob) return false;
    return options.handleImageBlob(blob);
  }

  return _clipboardHandleImageInput(imageInput, options);
}

async function _clipboardReadAndPasteClipboardContent(options = {}) {
  const clipItems = await _clipboardReadClipboardItems();
  if (!clipItems?.length) {
    if (options.notifyNoContent) ui.notifications.warn("Foundry Paste Eater: No clipboard data was available.");
    return false;
  }

  const pdfInput = await _clipboardExtractPdfInput(clipItems);
  if (pdfInput) {
    if (options.handlePdfInput) return options.handlePdfInput(pdfInput);
    return _clipboardHandleCanvasPdfInput(pdfInput, options);
  }

  const audioInput = await _clipboardExtractAudioInput(clipItems, {
    explicitAudioContext: Boolean(options.explicitAudioContext || canvas?.activeLayer === canvas?.sounds),
  });
  if (audioInput) {
    if (options.handleAudioInput) return options.handleAudioInput(audioInput);
    return _clipboardHandleCanvasAudioInput(audioInput, options);
  }

  const mediaInput = await _clipboardExtractImageInput(clipItems);
  if (mediaInput) {
    if (options.handleImageInput) return options.handleImageInput(mediaInput);
    return _clipboardHandleImageInputWithTextFallback(mediaInput, options);
  }

  const textInput = await _clipboardExtractTextInput(clipItems);
  if (textInput) {
    if (options.handleTextInput) return options.handleTextInput(textInput);
    return _clipboardHandleTextInput(textInput, options);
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
        return _clipboardHandleCanvasPdfInput({blob: file}, {context});
      }

      if (_clipboardIsAudioBlob(file, {
        filename: file?.name,
        mimeType: file?.type,
        explicitAudioContext: canvas?.activeLayer === canvas?.sounds,
      })) {
        return _clipboardHandleCanvasAudioInput({blob: file}, {context});
      }

      return _clipboardHandleImageBlob(file, {context});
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
