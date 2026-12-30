const {
  CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS,
  _clipboardSetHiddenMode,
} = require("../state");
const {
  _clipboardDescribeDataTransfer,
  _clipboardDescribePasteContext,
  _clipboardLog,
} = require("../diagnostics");
const {
  _clipboardExtractImageInputFromDataTransfer,
  _clipboardGetTransferFile,
  _clipboardExtractAudioInputFromDataTransfer,
  _clipboardExtractPdfInputFromDataTransfer,
  _clipboardExtractTextInputFromDataTransfer,
  _clipboardGetChatRootFromTarget,
  _clipboardIsEditableTarget,
} = require("../clipboard");
const {
  _clipboardGetAppFromElement,
  _clipboardGetFocusedArtFieldTarget,
  _clipboardTrackImageDialog,
  _clipboardGetFocusedAudioFieldTarget,
  _clipboardGetFocusedPdfFieldTarget,
  _clipboardGetPlaylistTargetFromElement,
} = require("../field-targets");
const {_clipboardResolvePasteContext, _clipboardCanPasteToContext, _clipboardCanHandleCanvasGesture} = require("../context");
const {
  _clipboardCanUseChatMedia,
  _clipboardShouldBypassPaste,
} = require("../settings");
const {
  _clipboardHandleImageInputWithTextFallback,
  _clipboardHandleArtFieldImageInput,
  _clipboardVisualKind: visualKind,
  _clipboardApplySceneInput,
  _clipboardHandleCanvasPdfInput,
  _clipboardResolveChatComposer,
  _clipboardGetChatDraft,
  _clipboardRunChatWorkflow,
  _clipboardHandleChatPdfInput,
  _clipboardHandlePdfFieldInput,
  _clipboardHandleAudioFieldInput,
  _clipboardHandleCanvasAudioInput,
  _clipboardHandleChatAudioInput,
  _clipboardHandlePlaylistAudioInput,
  _clipboardCanPasteAudioToCanvasContext,
  _clipboardCanPastePdfToCanvasContext,
  _clipboardGetControlledSceneNoteDocuments,
  _clipboardResolveTextPasteContext,
  _clipboardCanPasteTextToContext,
  _clipboardHandleTextInput,
  _clipboardHasPasteConflict,
  _clipboardExecutePasteWorkflow,
} = require("../workflows");
const {_clipboardGetMediaKind} = require("../media");
const {_clipboardHandleChatImageInputWithTextFallback, _clipboardWithChatUrlFallback, _clipboardChooseChatFile} = require("./chat");
const {registry, runCoreAction} = require("../integrations");
const {quickInsertOwnsPaste} = require("../integrations/adapters/quick-insert");
const {systemReceiver} = require("../integrations/systems/receivers");
const {dispatchPaste, sheetPaste, systemPaste, mapFiles, onMapDrag, planCanvasFiles} = require("../paste/pipeline");
const {_clipboardTransferChoices, _clipboardChooseFile} = require("../paste/file-choice");
const {resolveFilePicker, pastePickerFile} = require("./file-picker");
const {documentSelector, pasteDocumentReference} = require("./document-references");

const {pasteTarget, explainPasteRule} = require("../settings/paste-rules");

function _clipboardConsumePasteEvent(event) {
  event.preventDefault();
  event.stopPropagation();
}

function _clipboardCanHandleCanvasPasteContext(context, rejectionMessage) {
  if (_clipboardCanPasteToContext(context)) return true;

  _clipboardLog("info", rejectionMessage, {
    context: _clipboardDescribePasteContext(context),
  });
  return false;
}

function _clipboardGetGameRoot() {
  return document.querySelector(".game");
}

const DETACHED_DOCUMENTS = new WeakMap();
const COMPOSING_CONTROLS = new WeakSet();
const PLAYLIST_ROOT = "#playlists, .directory.playlists, .playlists-sidebar, [data-tab='playlists'], [data-application-part='playlists']";
const NATIVE_CONTROLS = [
  "a", "button", "select", "input[type]:not([type='text']):not([type='url'])",
  "[role='button']", "[role='toolbar']", "[role='search']", "[role='searchbox']",
  "[contenteditable='false']", "[data-keybinding]", ".keybinding-input", ".source-editor",
  ".cm-editor", ".CodeMirror", ".editor-menu", ".window-header", ".window-controls",
  "#hotbar", "#camera-views", "#av-controls", "#players", "#scene-controls",
].join(", ");

// ProseMirror can focus a temporary sibling to collect paste data before
// the event bubbles. Remember the live editor for this event only, and
// still let the editor cancel the event or remove itself.
const CHAT_PASTE_FOCUS = new WeakMap();

function rememberChatFocus(event) {
  const editor = event.currentTarget.activeElement;
  if (editor?.matches?.('.ProseMirror[contenteditable="true"]') &&
      editor.contains(event.target) && _clipboardGetChatRootFromTarget(editor)) {
    CHAT_PASTE_FOCUS.set(event, editor);
  }
}

function _clipboardOnComposition(event) {
  if (event.type === "compositionstart") COMPOSING_CONTROLS.add(event.target);
  else COMPOSING_CONTROLS.delete(event.target);
}

function _clipboardIsAvailableTarget(target) {
  return target?.isConnected && !target.closest(
    "[hidden], [inert], [disabled], :disabled, [readonly], [aria-disabled='true'], [aria-readonly='true'], [aria-hidden='true']"
  ) && target.checkVisibility?.({visibilityProperty: true}) !== false;
}

// Resolve ownership before reading clipboard formats, logging, or inspecting the canvas.
// A browser-menu paste can target the page root while a specific editor owns focus.
function _clipboardResolvePasteTarget(event, importer) {
  if (event.defaultPrevented || event.isComposing || globalThis.game?.ready === false || !globalThis.game?.user ||
      (game.view && game.view !== "game")) return null;
  const path = event.composedPath?.() || [];
  let target = path.find(node => node?.nodeType === 1) || event.target;
  if (target?.nodeType === 3) target = target.parentElement;
  const owner = target?.ownerDocument;
  if (!owner || !CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.has(owner) || owner.defaultView?.closed ||
      (event.currentTarget && event.currentTarget !== owner)) return null;

  let active = owner.activeElement;
  // Only a built-in structured action may transfer focus to its own importer.
  // Keep the original element, application and permission checks in force.
  if (importer && importer !== owner.body && importer !== owner.documentElement &&
      importer.ownerDocument === owner && importer.isConnected && importer.contains(active)) active = target;
  const editor = CHAT_PASTE_FOCUS.get(event);
  if (editor?.isConnected && editor.parentElement === active?.parentElement &&
      active?.matches('[contenteditable="true"]') && editor.contains(target)) active = editor;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  if (target === owner.body || target === owner.documentElement || target.contains(active)) {
    target = active;
  } else if (active === owner.body || active === owner.documentElement || !active?.contains(target)) return null;

  if (!_clipboardIsAvailableTarget(target) || COMPOSING_CONTROLS.has(target)) return null;
  const selector = documentSelector(target);
  const typedSelect = selector && target.matches("select") ? target : null;
  const receiver = systemReceiver(target);
  const control = receiver?.directory ? target : typedSelect;
  if ((control ? target.parentElement : target)?.closest(NATIVE_CONTROLS) ||
      path.some(node => node !== control && node?.matches?.(NATIVE_CONTROLS))) return null;
  const modals = Array.from(owner.querySelectorAll('dialog[open], [aria-modal="true"]:not(dialog)'))
    .filter(_clipboardIsAvailableTarget);
  // Native top-layer dialogs take precedence over ordinary app overlays.
  const hasModalSelector = owner.defaultView?.CSS?.supports?.("selector(:modal)");
  const top = (hasModalSelector && modals.findLast(dialog => dialog.matches(":modal"))) ||
    modals.findLast(dialog => dialog.getAttribute("aria-modal") === "true");
  if (top && top !== importer && !top.contains(target) && !path.includes(top)) return null;
  if (selector) return {target, selector};
  const setting = require("./typed-fields").settingTarget(target);
  if (setting) return {target, setting};

  const artFieldTarget = _clipboardGetFocusedArtFieldTarget(target);
  const pdfFieldTarget = _clipboardGetFocusedPdfFieldTarget(target);
  const audioFieldTarget = _clipboardGetFocusedAudioFieldTarget(target);
  if (artFieldTarget || pdfFieldTarget || audioFieldTarget) return {target, artFieldTarget, pdfFieldTarget, audioFieldTarget};

  if (_clipboardGetChatRootFromTarget(target)) {
    const {editor} = _clipboardResolveChatComposer(target);
    if (target.matches("prose-mirror#chat-message") && !editor) {
      return {target, isChatTarget: true};
    }
    if (editor && target.closest('textarea, input, [contenteditable]') === editor) {
      return {target: editor, isChatTarget: true};
    }
    return null;
  }

  const picker = resolveFilePicker(target);
  if (picker) return {target, picker};
  if (!target.closest(".ProseMirror, .editor-menu, #chat, [data-keybinding], .macro-command") &&
      target !== _clipboardGetGameRoot() && require("./target-registry").candidates(target).length) {
    return {target, registered: true};
  }
  if (receiver) return receiver;
  const matt = require("../integrations/adapters/monks-active-tiles").mattSheetTarget(target, event);
  if (matt) return matt;
  const journal = require("../integrations/adapters/monks-enhanced-journal").mejSheetTarget(target, event);
  if (journal) return journal;
  if (_clipboardIsEditableTarget(target)) return null;
  if (owner === document && target === _clipboardGetGameRoot()) return {target, isCanvasTarget: true};
  const panel = target.closest(PLAYLIST_ROOT);
  const playlistAudioTarget = _clipboardGetPlaylistTargetFromElement(target, {sheetOnly: !panel});
  if (playlistAudioTarget && (playlistAudioTarget.playlist || target === panel || target.matches(".directory-list"))) return {target, playlistAudioTarget};
  if (registry.entries.size && !target.closest(".ProseMirror, prose-mirror, [contenteditable], .editor-content, #chat, .macro-command")) {
    const {app} = _clipboardGetAppFromElement(target);
    const doc = app?.document ?? app?.object;
    const root = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
    if (doc && root?.contains(target) && Array.from(registry.entries.values()).some(entry =>
      entry.targets.has("sheet") && (entry.builtIn || entry.application === app))) return {target, app, doc};
  }
  return null;
}

function _clipboardFocusGameRoot() {
  const root = _clipboardGetGameRoot();
  if (!root) return false;

  if (!root.hasAttribute("tabindex")) {
    root.tabIndex = 0;
  }

  document.activeElement?.blur?.();
  root.focus({preventScroll: true});
  return document.activeElement === root;
}

function _clipboardShouldRestoreGameFocus(target) {
  if (target?.ownerDocument !== document || !target.closest || target.closest(NATIVE_CONTROLS)) return false;
  if (_clipboardGetChatRootFromTarget(target)) return false;
  if (_clipboardGetFocusedPdfFieldTarget(target)) return false;
  if (_clipboardGetFocusedAudioFieldTarget(target)) return false;
  if (_clipboardIsEditableTarget(target)) return false;
  if (_clipboardGetFocusedArtFieldTarget(target)) return false;
  return Boolean(target.closest("#board"));
}

function _clipboardOnMouseDown(event) {
  const target = event.target;
  if (event.defaultPrevented || event.button > 0) return;
  if (!target?.closest || !target.isConnected || target.closest(NATIVE_CONTROLS) || _clipboardIsEditableTarget(target)) return;
  // Give the clicked row real focus. A replaced or removed row can no longer receive a paste.
  const panel = target.closest(PLAYLIST_ROOT);
  if (panel) {
    const row = target.closest("[data-sound-id], [data-sound-uuid], .sound, .playlist-sound, [data-playlist-id], [data-document-id], [data-entry-id], [data-id]") || panel;
    if (row === panel && target !== panel && !target.matches(".directory-list")) return;
    if (!row.hasAttribute("tabindex")) row.tabIndex = -1;
    row.focus({preventScroll: true});
    return;
  }
  if (!_clipboardShouldRestoreGameFocus(target) || !_clipboardFocusGameRoot()) return;

  // Firefox can dispatch paste to a blurred ProseMirror selection even when
  // the board has keyboard focus. Release only a range wholly inside chat.
  const selection = document.getSelection();
  if (selection?.rangeCount !== 1) return;
  const node = selection.getRangeAt(0).commonAncestorContainer;
  const element = node.nodeType === 1 ? node : node.parentElement;
  if (!_clipboardGetChatRootFromTarget(element)) return;
  const {editor} = _clipboardResolveChatComposer(element);
  if (editor?.contains(node)) selection.removeAllRanges();
}

// ClipboardEvent has no modifier flags. Track only the keys held in the originating window.
const pasteModifiers = new WeakMap();

function _clipboardTrackPasteModifiers(event) {
  const owner = event.currentTarget || document;
  const {shiftKey, altKey, ctrlKey, metaKey} = event;
  if (shiftKey || altKey || ctrlKey || metaKey) pasteModifiers.set(owner, {shiftKey, altKey, ctrlKey, metaKey});
  else pasteModifiers.delete(owner);
}

function clearPasteModifiers(event) {
  pasteModifiers.delete(event.currentTarget.document);
}

function _clipboardBindEventDocument(eventDocument = document) {
  if (!eventDocument?.addEventListener) return;
  if (CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.has(eventDocument)) return;

  eventDocument.addEventListener("keydown", _clipboardOnKeydown, true);
  eventDocument.addEventListener("keyup", _clipboardTrackPasteModifiers, true);
  eventDocument.defaultView?.addEventListener("blur", clearPasteModifiers);
  eventDocument.addEventListener("mousedown", _clipboardOnMouseDown, true);
  eventDocument.addEventListener("click", _clipboardTrackImageDialog, true);
  eventDocument.addEventListener("paste", rememberChatFocus, true);
  eventDocument.addEventListener("paste", _clipboardOnPaste);
  if (eventDocument === document) {
    // Foundry's board handler cancels drops before they bubble back to document.
    eventDocument.addEventListener("dragover", onMapDrag, true);
    eventDocument.addEventListener("drop", onMapDrag, true);
  }
  eventDocument.addEventListener("compositionstart", _clipboardOnComposition, true);
  eventDocument.addEventListener("compositionend", _clipboardOnComposition, true);
  CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.add(eventDocument);
}

function _clipboardOnOpenDetachedWindow(_id, win) {
  if (!win?.document) return;
  DETACHED_DOCUMENTS.set(win, win.document);
  _clipboardBindEventDocument(win.document);
}

function _clipboardOnCloseDetachedWindow(_id, win) {
  const owner = DETACHED_DOCUMENTS.get(win);
  DETACHED_DOCUMENTS.delete(win);
  if (!owner || owner === document || !CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.delete(owner)) return;
  owner.removeEventListener("keydown", _clipboardOnKeydown, true);
  owner.removeEventListener("keyup", _clipboardTrackPasteModifiers, true);
  owner.defaultView?.removeEventListener("blur", clearPasteModifiers);
  pasteModifiers.delete(owner);
  owner.removeEventListener("mousedown", _clipboardOnMouseDown, true);
  owner.removeEventListener("click", _clipboardTrackImageDialog, true);
  owner.removeEventListener("paste", rememberChatFocus, true);
  owner.removeEventListener("paste", _clipboardOnPaste);
  owner.removeEventListener("compositionstart", _clipboardOnComposition, true);
  owner.removeEventListener("compositionend", _clipboardOnComposition, true);
}

function _clipboardResolveNativePasteRoute({
  hasPdfInput = false,
  hasAudioInput = false,
  hasMediaInput = false,
  hasTextInput = false,
  hasPdfFieldTarget = false,
  hasAudioFieldTarget = false,
  hasArtFieldTarget = false,
  hasPlaylistTarget = false,
  isChatTarget = false,
  isEditableTarget = false,
  canUseChatMedia = _clipboardCanUseChatMedia(),
  canvasAudioEligible = false,
  canvasContextEligible = false,
} = {}) {
  if (hasPdfInput) {
    if (hasPdfFieldTarget) return {route: "pdf-field"};
    if (isChatTarget) {
      return {route: canUseChatMedia ? "chat-pdf" : "ignore-chat-media-disabled"};
    }
    if (isEditableTarget) return {route: "ignore-editable-pdf"};
    return {route: canvasContextEligible ? "canvas-pdf" : "ignore-pdf-ineligible"};
  }

  if (hasAudioInput) {
    if (hasAudioFieldTarget) return {route: "audio-field"};
    if (isChatTarget) {
      return {route: canUseChatMedia ? "chat-audio" : "ignore-chat-media-disabled"};
    }
    if (isEditableTarget) return {route: "ignore-editable-audio"};
    if (hasPlaylistTarget) return {route: "playlist-audio"};
    return {route: canvasAudioEligible ? "canvas-audio" : "ignore-audio-ineligible"};
  }

  if (hasMediaInput) {
    if (hasArtFieldTarget) return {route: "art-field-media"};
    if (isChatTarget) {
      return {route: canUseChatMedia ? "chat-media" : "ignore-chat-media-disabled"};
    }
    if (isEditableTarget) return {route: "ignore-editable-media"};
    return {route: canvasContextEligible ? "canvas-media" : "ignore-media-ineligible"};
  }

  if (hasTextInput) {
    if (isChatTarget) return {route: "ignore-chat-text"};
    if (isEditableTarget) return {route: "ignore-editable-text"};
    return {route: canvasContextEligible ? "canvas-text" : "ignore-text-ineligible"};
  }

  return {route: "ignore-empty"};
}

function bypassPaste(owner, event) {
  return _clipboardShouldBypassPaste(pasteModifiers.get(owner) || event);
}

function _clipboardOnPaste(event) {
  if (event.defaultPrevented) return;
  if (bypassPaste(event.currentTarget || document, event)) {
    _clipboardLog("debug", "Leaving paste to Foundry or the browser while the native paste modifier is held.");
    return;
  }

  if (quickInsertOwnsPaste(event) || require("../integrations/adapters/mass-edit").massEditOwnsPaste(event)) return;
  const owner = _clipboardResolvePasteTarget(event);
  if (!owner) return;
  if (owner.selector) return pasteDocumentReference(event, owner.selector);
  const {target, isChatTarget = false, isCanvasTarget = false, artFieldTarget,
    audioFieldTarget, pdfFieldTarget, playlistAudioTarget} = owner;
  if (isCanvasTarget && game.modules.get("tokenmagic")?.active && !_clipboardHasPasteConflict()) {
    const result = require("../integrations/adapters/tokenmagic").tokenMagicPaste(event);
    if (result) return result;
  }
  if (isCanvasTarget && canvas?.drawings && canvas.activeLayer === canvas.drawings) {
    if (!_clipboardHasPasteConflict()) require("../canvas/drawing-text").drawingTextPaste(event);
    return;
  }
  if (isCanvasTarget && !_clipboardCanHandleCanvasGesture("unknown")) return;
  if (require("../paste/personal-excerpt").hasPersonalTransfer(event.clipboardData)) return;
  if (!require("../storage/budgets").allowTransfer(event.clipboardData)) return;
  if (owner.setting) return require("./typed-fields").pasteSetting(event, owner.setting);
  // An import filename can identify a private character. Keep the transfer
  // out of ordinary file diagnostics, including on cancellation.
  if (owner.surface) {
    if (require("../storage/link-policy").protectedTransferLink(event.clipboardData)) return;
    return systemPaste(event, owner, pasteModifiers.get(target.ownerDocument) || event);
  }
  if (require("../paste/captions").handleSidecar(event, owner)) return;
  if (owner.registered) return require("./target-files").pasteRegisteredFile(event, target);
  const isEditableTarget = _clipboardIsEditableTarget(target);
  _clipboardLog("debug", "Received paste event.", {
    targetTagName: target.tagName,
    isChatTarget,
    isEditableTarget,
    dataTransfer: _clipboardDescribeDataTransfer(event.clipboardData),
  });

  // Protected URLs stay editable in a source field. Never turn a sensitive
  // link into a canvas Note, including when the user lacks upload rights.
  const {isPrivateLink, protectedTransferLink} = require("../storage/link-policy");
  const protectedUrl = protectedTransferLink(event.clipboardData);
  if (protectedUrl) {
    if (protectedUrl === true || !isChatTarget || !_clipboardCanUseChatMedia() || _clipboardHasPasteConflict({respectCopiedObjects: false})) return;
    if (_clipboardGetChatDraft(target) !== "") return;
    if (require("../storage/link-policy").isReactionLink(protectedUrl) &&
        explainPasteRule("chat", "image").action === "native") return;
    void _clipboardRunChatWorkflow(target, audience =>
      _clipboardHandleChatImageInputWithTextFallback({url: protectedUrl}, target, audience), event);
    return;
  }
  if (owner.picker) return pastePickerFile(event, owner.picker);
  const protectedLink = input => !isChatTarget && input?.url && isPrivateLink(input.url);
  const context = isCanvasTarget ? _clipboardResolvePasteContext() : null;
  const modifiers = pasteModifiers.get(target.ownerDocument) || event;
  if (owner.app) return sheetPaste(event, owner, modifiers);
  const maps = isCanvasTarget && mapFiles(event.clipboardData);
  if (isCanvasTarget) {
    const {uvttText, isUvttFile} = require("../integrations/adapters/dd-import");
    if (maps && maps.every(isUvttFile)) return dispatchPaste(event, owner, context, "uvtt", {files: maps}, null, modifiers);
    const text = uvttText(event.clipboardData);
    if (text) return dispatchPaste(event, owner, context, "uvtt", {text}, null, modifiers);
  }
  const canvasPaste = (kind, input, workflow) => dispatchPaste(event, owner, context, kind, input, workflow, modifiers);
  const explicitAudioContext = Boolean(audioFieldTarget || playlistAudioTarget || (isCanvasTarget && canvas?.activeLayer === canvas?.sounds));
  const rule = kind => explainPasteRule(pasteTarget(owner, context, kind), kind).action;
  function forPaste(kind) {
    const action = rule(kind);
    if (context) context.pasteAction = action;
    return action !== "native";
  }
  const choices = _clipboardTransferChoices(event.clipboardData, {explicitAudioContext});
  if (choices) {
    if (maps && require("../settings/paste-rules").readPasteRules().canvas !== "native") {
      maps.forEach((file, index) => {
        if (require("../integrations/adapters/dd-import").isUvttFile(file)) choices[index] = {kind: "uvtt", input: {blob: file}};
      });
    }
    // Keep all-native transfers untouched. Mixed choices may only use enabled kinds.
    for (const choice of choices) {
      if (!choice.input) continue;
      const kind = ["media", "texture"].includes(choice.kind) ? visualKind(choice.input) : choice.kind;
      const action = rule(kind);
      if (action === "native") delete choice.input;
      else choice.input.pasteAction = action;
    }
    if (choices.every(choice => !choice.input && choice.kind)) return;
    if (_clipboardHasPasteConflict({respectCopiedObjects: isCanvasTarget})) return;
    if (isChatTarget) return _clipboardChooseChatFile(target, choices, event);
    const applyFile = isCanvasTarget && planCanvasFiles(event, owner, context, choices, modifiers);
    if (isCanvasTarget && !applyFile) return;
    _clipboardConsumePasteEvent(event);
    const original = target.value;
    void _clipboardExecutePasteWorkflow(async () => {
      const choice = await _clipboardChooseFile(choices, {owner, context});
      if (!choice || !target.isConnected || target.value !== original) return false;
      const {kind, input} = choice;
      if (context) context.pasteAction = input.pasteAction;
      if (artFieldTarget) return _clipboardHandleArtFieldImageInput(input, artFieldTarget);
      if (pdfFieldTarget) return _clipboardHandlePdfFieldInput(input, pdfFieldTarget);
      if (audioFieldTarget) return _clipboardHandleAudioFieldInput(input, audioFieldTarget);
      if (playlistAudioTarget) return runCoreAction("playlist", "audio", () => _clipboardHandlePlaylistAudioInput(input, playlistAudioTarget));
      if (!isCanvasTarget) return false;
      return applyFile(choice, () => _clipboardApplySceneInput({kind, input}, {context}));
    }, {respectCopiedObjects: isCanvasTarget});
    return;
  }
  const pdfInput = _clipboardExtractPdfInputFromDataTransfer(event.clipboardData);
  if (protectedLink(pdfInput)) return;
  if (pdfInput) {
    if (!forPaste("pdf")) return;
    if (isCanvasTarget && !_clipboardCanHandleCanvasGesture()) return;
    if (!isCanvasTarget && !isChatTarget && !pdfFieldTarget) return;
    const route = _clipboardResolveNativePasteRoute({
      hasPdfInput: true,
      hasPdfFieldTarget: Boolean(pdfFieldTarget),
      isChatTarget,
      isEditableTarget,
      canUseChatMedia: _clipboardCanUseChatMedia(),
      canvasContextEligible: isCanvasTarget && _clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments()),
    });

    if (route.route === "pdf-field") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      _clipboardConsumePasteEvent(event);
      void _clipboardExecutePasteWorkflow(() => _clipboardHandlePdfFieldInput(pdfInput, pdfFieldTarget), {
        respectCopiedObjects: false,
      });
      return;
    }

    if (route.route === "chat-pdf") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      void _clipboardRunChatWorkflow(target, audience =>
        _clipboardWithChatUrlFallback(pdfInput, target, input => _clipboardHandleChatPdfInput(input, audience), audience), event);
      return;
    }

    if (route.route === "ignore-chat-media-disabled") return;

    if (route.route === "ignore-editable-pdf") return;

    if (route.route === "ignore-pdf-ineligible") {
      if (!_clipboardCanHandleCanvasPasteContext(context, "Ignoring pasted PDF because the canvas context is not eligible.")) return;
    }

    return canvasPaste("pdf", pdfInput, () => _clipboardHandleCanvasPdfInput(pdfInput, {context}));
  }

  const audioInput = _clipboardExtractAudioInputFromDataTransfer(event.clipboardData, {
    explicitAudioContext,
  });
  if (protectedLink(audioInput)) return;
  if (audioInput) {
    if (!forPaste("audio")) return;
    audioInput.pasteAction = rule("audio");
    if (!isCanvasTarget && !isChatTarget && !audioFieldTarget && !playlistAudioTarget) return;
    const route = _clipboardResolveNativePasteRoute({
      hasAudioInput: true,
      hasAudioFieldTarget: Boolean(audioFieldTarget),
      hasPlaylistTarget: Boolean(playlistAudioTarget),
      isChatTarget,
      isEditableTarget,
      canUseChatMedia: _clipboardCanUseChatMedia(),
      canvasAudioEligible: isCanvasTarget && _clipboardCanPasteAudioToCanvasContext(context),
    });

    if (route.route === "audio-field") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      _clipboardConsumePasteEvent(event);
      void _clipboardExecutePasteWorkflow(() => _clipboardHandleAudioFieldInput(audioInput, audioFieldTarget), {
        respectCopiedObjects: false,
      });
      return;
    }

    if (route.route === "chat-audio") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      void _clipboardRunChatWorkflow(target, audience =>
        _clipboardWithChatUrlFallback(audioInput, target, input => _clipboardHandleChatAudioInput(input, audience), audience), event);
      return;
    }

    if (route.route === "ignore-chat-media-disabled") return;

    if (route.route === "ignore-editable-audio") return;

    if (route.route === "playlist-audio") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      _clipboardConsumePasteEvent(event);
      void _clipboardExecutePasteWorkflow(() => runCoreAction("playlist", "audio",
        () => _clipboardHandlePlaylistAudioInput(audioInput, playlistAudioTarget)), {respectCopiedObjects: false});
      return;
    }

    if (route.route === "ignore-audio-ineligible") {
      _clipboardLog("info", "Ignoring pasted audio because the canvas context is not eligible.", {
        context: _clipboardDescribePasteContext(context),
      });
      return;
    }

    return canvasPaste("audio", audioInput, () => _clipboardHandleCanvasAudioInput(audioInput, {context}));
  }

  if (isCanvasTarget && !_clipboardCanHandleCanvasGesture()) return;
  const {textureExtension, compatibleFormat} = require("../storage/media-capabilities");
  const file = artFieldTarget && (event.clipboardData?.files?.[0] ||
    _clipboardGetTransferFile(Array.from(event.clipboardData?.items || []).find(item => item.kind === "file")));
  const imageInput = file && textureExtension({blob: file}) ? {blob: file} :
    _clipboardExtractImageInputFromDataTransfer(event.clipboardData);
  if (protectedLink(imageInput)) return;
  if (artFieldTarget?.fieldName === "src" && imageInput && !compatibleFormat(imageInput, "media", artFieldTarget)) return;
  // A plain page reference on the canvas is text even when uploads are allowed.
  // Chat may check a public page and discover its media type asynchronously.
  const pageLink = imageInput?.url && /^https?:/i.test(imageInput.url) &&
    !imageInput.explicitMedia && !imageInput.fallbackBlob && !_clipboardGetMediaKind({src: imageInput.url});
  if (artFieldTarget && pageLink && !textureExtension(imageInput)) return;
  const plainLink = isCanvasTarget && pageLink;
  if (imageInput && !plainLink) {
    if (isChatTarget && pageLink) {
      if (["image", "video", "audio"].every(kind => rule(kind) === "native")) return;
    } else if (!forPaste(visualKind(imageInput))) return;
    // Only ordinary paste carries these rules. A verified download or a
    // fallback raster can have a different kind than the original URL.
    imageInput.actionForBlob = blob => rule(blob.type === "audio/webm" ? "audio" : visualKind({blob}));
    if (!isCanvasTarget && !isChatTarget && !artFieldTarget) return;
    const route = _clipboardResolveNativePasteRoute({
      hasMediaInput: true,
      hasArtFieldTarget: Boolean(artFieldTarget),
      isChatTarget,
      isEditableTarget,
      canUseChatMedia: _clipboardCanUseChatMedia(),
      canvasContextEligible: isCanvasTarget && _clipboardCanPasteToContext(context),
    });

    if (route.route === "art-field-media") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      _clipboardConsumePasteEvent(event);
      void _clipboardExecutePasteWorkflow(() => _clipboardHandleArtFieldImageInput(imageInput, artFieldTarget), {
        respectCopiedObjects: false,
      });
      return;
    }

    if (route.route === "chat-media") {
      if (_clipboardHasPasteConflict({respectCopiedObjects: false})) return;

      void _clipboardRunChatWorkflow(target, audience => _clipboardHandleChatImageInputWithTextFallback(imageInput, target, audience), event);
      return;
    }

    if (route.route === "ignore-chat-media-disabled") return;

    if (route.route === "ignore-editable-media") return;

    if (route.route === "ignore-media-ineligible") {
      if (!_clipboardCanHandleCanvasPasteContext(context, "Ignoring pasted media because the canvas context is not eligible.")) return;
    }

    return canvasPaste(visualKind(imageInput), imageInput, () => _clipboardHandleImageInputWithTextFallback(imageInput, {context}));
  }

  if (!isCanvasTarget) return;
  const textInput = plainLink ? {text: imageInput.text || imageInput.url, url: imageInput.url} : _clipboardExtractTextInputFromDataTransfer(event.clipboardData);
  if (!textInput || !forPaste("text")) return;
  const textContext = _clipboardResolveTextPasteContext(context);
  const route = _clipboardResolveNativePasteRoute({
    hasTextInput: true,
    isChatTarget,
    isEditableTarget,
    canvasContextEligible: _clipboardCanPasteTextToContext(textContext),
  });
  if (route.route !== "canvas-text") return;

  return canvasPaste("text", textInput, () => _clipboardHandleTextInput(textInput, {context}));
}

function _clipboardOnKeydown(event) {
  _clipboardTrackPasteModifiers(event);
  const hiddenMode = (event.ctrlKey || event.metaKey) && event.getModifierState("CapsLock");
  if (hiddenMode !== require("../state")._clipboardGetHiddenMode()) {
    _clipboardLog("debug", "Updated hidden paste mode.", {
      hiddenMode,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      code: event.code,
    });
  }
  _clipboardSetHiddenMode(hiddenMode);
}

module.exports = {
  bypassPaste,
  _clipboardConsumePasteEvent,
  _clipboardCanHandleCanvasPasteContext,
  _clipboardGetGameRoot,
  _clipboardFocusGameRoot,
  _clipboardShouldRestoreGameFocus,
  _clipboardBindEventDocument,
  _clipboardOnOpenDetachedWindow,
  _clipboardOnCloseDetachedWindow,
  _clipboardResolvePasteTarget,
  _clipboardOnMouseDown,
  _clipboardResolveNativePasteRoute,
  _clipboardOnPaste,
  _clipboardOnKeydown,
};
