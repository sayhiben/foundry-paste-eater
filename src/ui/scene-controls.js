const {
  CLIPBOARD_IMAGE_SCENE_CONTROLS,
  CLIPBOARD_IMAGE_TOOL_PASTE,
  CLIPBOARD_IMAGE_TOOL_UPLOAD,
  CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS,
  CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
  CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER,
} = require("../constants");
const {
  _clipboardExtractImageInputFromDataTransfer,
  _clipboardExtractAudioInputFromDataTransfer,
  _clipboardExtractPdfInputFromDataTransfer,
} = require("../clipboard");
const {protectedTransferLink} = require("../storage/link-policy");
const {_clipboardLog} = require("../diagnostics");
const {_clipboardResolvePasteContext} = require("../context");
const {
  _clipboardCanUseScenePasteTool,
  _clipboardCanUseSceneUploadTool,
  _clipboardGetScenePastePromptMode,
} = require("../settings");
const {
  _clipboardExecutePasteWorkflow,
  _clipboardHandleCanvasPdfInput,
  _clipboardHandleCanvasAudioInput,
  _clipboardHandleImageInput,
  _clipboardReadSceneInput,
  _clipboardHandleScenePasteAction,
  _clipboardHandleSceneUploadAction,
} = require("../workflows");
const {_clipboardConsumePasteEvent} = require("./paste-events");
const {_clipboardChooseFile, _clipboardTransferChoices} = require("../paste/file-choice");

const CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID = "foundry-paste-eater-scene-paste-prompt";
const CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID = "foundry-paste-eater-scene-paste-target";

// A manual paste supersedes any pending read, even when the user then cancels a choice.
const pendingReads = new WeakMap();
const busyPrompts = new WeakSet();

function _clipboardUpsertSceneControlTool(control, toolName, toolData) {
  if (Array.isArray(control?.tools)) {
    const existingIndex = control.tools.findIndex(entry => entry?.name === toolName);
    if (existingIndex >= 0) {
      control.tools[existingIndex] = {
        ...control.tools[existingIndex],
        ...toolData,
      };
      return;
    }

    control.tools.push(toolData);
    return;
  }

  if (control?.tools) {
    control.tools[toolName] = toolData;
  }
}

function _clipboardAddSceneControlButtons(controls) {
  for (const controlName of CLIPBOARD_IMAGE_SCENE_CONTROLS) {
    const control = controls[controlName];
    if (!control?.tools) continue;

    const order = Array.isArray(control.tools)
      ? control.tools.length
      : Object.keys(control.tools).length;
    const onPasteClick = () => _clipboardHandleScenePasteToolClick();
    const onUploadClick = () => _clipboardHandleSceneUploadAction();
    _clipboardUpsertSceneControlTool(control, CLIPBOARD_IMAGE_TOOL_PASTE, {
      name: CLIPBOARD_IMAGE_TOOL_PASTE,
      title: "Paste Media, PDF, or Audio",
      icon: "fa-solid fa-paste",
      order,
      button: true,
      visible: _clipboardCanUseScenePasteTool(),
      onChange: onPasteClick,
    });
    _clipboardUpsertSceneControlTool(control, CLIPBOARD_IMAGE_TOOL_UPLOAD, {
      name: CLIPBOARD_IMAGE_TOOL_UPLOAD,
      title: "Upload Media, PDF, or Audio",
      icon: "fa-solid fa-file-arrow-up",
      order: order + 1,
      button: true,
      visible: _clipboardCanUseSceneUploadTool(),
      onChange: onUploadClick,
    });
  }
}

function _clipboardGetScenePastePrompt() {
  return document.getElementById(CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID);
}

function _clipboardScenePastePromptIsOpen(prompt = _clipboardGetScenePastePrompt()) {
  return Boolean(prompt?.isConnected);
}

function _clipboardSetScenePastePromptMessage(prompt, message) {
  const messageElement = prompt?.querySelector?.("[data-role='message']");
  if (messageElement) {
    messageElement.textContent = message;
  }
}

function _clipboardCloseScenePastePrompt(prompt = _clipboardGetScenePastePrompt()) {
  pendingReads.get(prompt)?.();
  prompt?.remove?.();
}

function _clipboardFocusScenePastePrompt(prompt = _clipboardGetScenePastePrompt()) {
  const target = prompt?.querySelector?.(`#${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}`);
  if (!target) return;

  target.focus({preventScroll: true});
  target.select?.();
}

function _clipboardGetScenePastePromptFallbackMessage(clipItems) {
  const reason = clipItems?.length && clipItems.every(item => !item?.types?.length)
    ? "This clipboard content is not exposed to direct clipboard reads here."
    : "Direct clipboard read did not return usable media, PDF, or audio.";
  return reason + " Use Paste or Cmd+V / Ctrl+V in the box below." +
    (_clipboardCanUseSceneUploadTool() ? " You can also upload a file." : "");
}

const sceneActions = {
  pdf: {apply: _clipboardHandleCanvasPdfInput, description: "a PDF note"},
  audio: {apply: _clipboardHandleCanvasAudioInput, description: "an ambient sound"},
  media: {apply: _clipboardHandleImageInput, description: "media"},
};

async function applyPromptInput(prompt, result, context, source) {
  const description = sceneActions[result.kind]?.description || "media";
  busyPrompts.add(prompt);
  // The paste overlay covers Foundry dialogs, including the sound choice.
  // Keep this prompt connected for a retry while the workflow owns focus.
  prompt.hidden = true;
  try {
    const handled = await _clipboardExecutePasteWorkflow(async () => {
      const selected = result.choices ? await _clipboardChooseFile(result.choices, {context}) : result;
      if (!selected || !_clipboardScenePastePromptIsOpen(prompt) || !_clipboardCanUseScenePasteTool()) return false;
      return sceneActions[selected.kind].apply(selected.input, {context});
    }, {respectCopiedObjects: false});
    if (handled) _clipboardCloseScenePastePrompt(prompt);
    else if (_clipboardScenePastePromptIsOpen(prompt)) {
      _clipboardSetScenePastePromptMessage(prompt, source + " did not create " + description + ". Try another file or cancel.");
    }
    return handled;
  } finally {
    busyPrompts.delete(prompt);
    if (_clipboardScenePastePromptIsOpen(prompt)) {
      prompt.hidden = false;
      _clipboardFocusScenePastePrompt(prompt);
    }
  }
}

function _clipboardOnScenePastePromptPaste(event) {
  const prompt = event.currentTarget?.closest?.("#" + CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID);
  if (!_clipboardScenePastePromptIsOpen(prompt) || event.defaultPrevented || event.isComposing) return;
  pendingReads.get(prompt)?.();
  _clipboardConsumePasteEvent(event);
  if (busyPrompts.has(prompt) || !_clipboardCanUseScenePasteTool()) return;
  const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
  const data = event.clipboardData;
  if (require("../paste/personal-excerpt").hasPersonalTransfer(data)) {
    _clipboardSetScenePastePromptMessage(prompt, "Use Attach to draft in chat to review a text excerpt.");
    return;
  }
  if (!require("../storage/budgets").allowTransfer(data)) return;
  if (require("../paste/captions").hasSidecar(data)) {
    _clipboardSetScenePastePromptMessage(prompt, "Choose the recording itself. Captions and playlists are separate files.");
    return;
  }
  if (protectedTransferLink(data)) {
    _clipboardSetScenePastePromptMessage(prompt, "This link may be private. Paste the original file or cancel.");
    return;
  }
  const choices = _clipboardTransferChoices(data, {explicitAudioContext: canvas?.activeLayer === canvas?.sounds});
  if (choices) return applyPromptInput(prompt, {choices}, context, "Paste");
  const pdf = _clipboardExtractPdfInputFromDataTransfer(data);
  if (pdf) return applyPromptInput(prompt, {kind: "pdf", input: pdf}, context, "Paste");
  const audio = _clipboardExtractAudioInputFromDataTransfer(data, {
    explicitAudioContext: canvas?.activeLayer === canvas?.sounds,
  });
  if (audio) return applyPromptInput(prompt, {kind: "audio", input: audio}, context, "Paste");
  const media = _clipboardExtractImageInputFromDataTransfer(data);
  if (media) return applyPromptInput(prompt, {kind: "media", input: media}, context, "Paste");
  ui.notifications.warn("Foundry Paste Eater: No supported media, PDF, or audio was found in that paste.");
  _clipboardSetScenePastePromptMessage(prompt, "No supported media, PDF, or audio was found in that paste. Try another file or cancel.");
}

function _clipboardOpenScenePastePrompt() {
  const existingPrompt = _clipboardGetScenePastePrompt();
  if (existingPrompt) {
    _clipboardFocusScenePastePrompt(existingPrompt);
    return existingPrompt;
  }

  const prompt = document.createElement("div");
  prompt.id = CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID;
  prompt.className = "foundry-paste-eater-scene-paste-prompt";
  prompt.innerHTML = `
    <div class="foundry-paste-eater-scene-paste-panel" role="dialog" aria-modal="true" aria-labelledby="foundry-paste-eater-scene-paste-title">
      <h2 id="foundry-paste-eater-scene-paste-title">Paste Media, PDF, or Audio</h2>
      <p data-role="message" aria-live="polite">Paste a file or direct media link below with your Paste menu or Cmd+V / Ctrl+V.</p>
      <textarea
        id="${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}"
        class="foundry-paste-eater-scene-paste-target"
        rows="4"
        aria-label="Paste media, PDF, or audio"
        placeholder="Use Paste or Cmd+V / Ctrl+V here."
      ></textarea>
      <div class="foundry-paste-eater-scene-paste-actions">
        ${_clipboardCanUseSceneUploadTool() ? '<button type="button" data-action="upload">Upload Media, PDF, or Audio</button>' : ""}
        <button type="button" data-action="cancel">Cancel</button>
      </div>
    </div>
  `;

  const target = prompt.querySelector(`#${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}`);
  const uploadButton = prompt.querySelector('[data-action="upload"]');
  const cancelButton = prompt.querySelector('[data-action="cancel"]');

  target?.addEventListener("paste", _clipboardOnScenePastePromptPaste, {capture: true});
  uploadButton?.addEventListener("click", () => {
    if (busyPrompts.has(prompt)) return;
    _clipboardCloseScenePastePrompt(prompt);
    _clipboardHandleSceneUploadAction();
  });
  cancelButton?.addEventListener("click", () => _clipboardCloseScenePastePrompt(prompt));
  prompt.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    _clipboardCloseScenePastePrompt(prompt);
  });
  prompt.addEventListener("click", event => {
    if (event.target === prompt) _clipboardCloseScenePastePrompt(prompt);
  });

  document.body.append(prompt);
  _clipboardFocusScenePastePrompt(prompt);
  _clipboardLog("info", "Opened scene paste prompt fallback.");
  return prompt;
}

function _clipboardResolveScenePasteToolPlan({
  canUseScenePasteTool = _clipboardCanUseScenePasteTool(),
  promptMode = _clipboardGetScenePastePromptMode(),
} = {}) {
  if (!canUseScenePasteTool) {
    return {
      action: "disabled",
      openPrompt: false,
      tryDirectReadInPrompt: false,
      useDirectSceneAction: false,
    };
  }

  if (promptMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER) {
    return {
      action: "direct-read-only",
      openPrompt: false,
      tryDirectReadInPrompt: false,
      useDirectSceneAction: true,
    };
  }

  if (promptMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS) {
    return {
      action: "prompt-only",
      openPrompt: true,
      tryDirectReadInPrompt: false,
      useDirectSceneAction: false,
    };
  }

  return {
    action: "prompt-then-direct-read",
    openPrompt: true,
    tryDirectReadInPrompt: true,
    useDirectSceneAction: false,
  };
}

async function _clipboardTryScenePastePromptDirectRead(prompt) {
  if (!navigator.clipboard?.read) {
    _clipboardSetScenePastePromptMessage(prompt, "Direct clipboard reads are unavailable here. Use Paste or Cmd+V / Ctrl+V in the box below.");
    return false;
  }

  if (pendingReads.has(prompt) || busyPrompts.has(prompt)) return false;
  const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
  _clipboardSetScenePastePromptMessage(prompt, "Checking the clipboard. You can also paste a file in the box below.");
  let result;
  try {
    result = await _clipboardReadSceneInput({onStart: stop => pendingReads.set(prompt, stop)});
  } catch {
    // Some clients reject read() or getType() even after advertising the format.
    result = null;
  } finally {
    pendingReads.delete(prompt);
  }

  const expired = result?.expired;
  if (!_clipboardScenePastePromptIsOpen(prompt) || busyPrompts.has(prompt) || !_clipboardCanUseScenePasteTool()) return false;
  if (expired || (!result?.input && !result?.choices)) {
    _clipboardSetScenePastePromptMessage(prompt, _clipboardGetScenePastePromptFallbackMessage(result?.items));
    return false;
  }
  return applyPromptInput(prompt, result, context, "Direct clipboard read");
}

function _clipboardHandleScenePasteToolClick() {
  const plan = _clipboardResolveScenePasteToolPlan();
  if (plan.action === "disabled") return false;
  if (plan.useDirectSceneAction) {
    return _clipboardHandleScenePasteAction();
  }

  const existing = _clipboardGetScenePastePrompt();
  const prompt = _clipboardOpenScenePastePrompt();
  if (!existing && plan.tryDirectReadInPrompt) {
    void _clipboardTryScenePastePromptDirectRead(prompt);
  }
  return true;
}

module.exports = {
  _clipboardAddSceneControlButtons,
  _clipboardGetScenePastePrompt,
  _clipboardScenePastePromptIsOpen,
  _clipboardSetScenePastePromptMessage,
  _clipboardCloseScenePastePrompt,
  _clipboardFocusScenePastePrompt,
  _clipboardGetScenePastePromptFallbackMessage,
  _clipboardUpsertSceneControlTool,
  _clipboardOnScenePastePromptPaste,
  _clipboardOpenScenePastePrompt,
  _clipboardTryScenePastePromptDirectRead,
  _clipboardResolveScenePasteToolPlan,
  _clipboardHandleScenePasteToolClick,
};
