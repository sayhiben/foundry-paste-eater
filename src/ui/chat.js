const {
  CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION,
  CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE,
} = require("../constants");
const {openDraftAttachment} = require("./draft-attachment");
const {CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS} = require("../state");
const {_clipboardTransferChoices, _clipboardChooseFile} = require("../paste/file-choice");
const {
  _clipboardDescribeDataTransfer,
  _clipboardDescribeImageInput,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {
  _clipboardExtractImageBlobFromDataTransfer,
  _clipboardExtractImageInputFromDataTransfer,
  _clipboardExtractAudioBlobFromDataTransfer,
  _clipboardExtractAudioInputFromDataTransfer,
  _clipboardExtractPdfBlobFromDataTransfer,
  _clipboardExtractPdfInputFromDataTransfer,
  _clipboardInsertTextAtTarget,
} = require("../clipboard");
const {
  _clipboardCanUseChatMedia,
  _clipboardCanUseChatUploadButton,
} = require("../settings");
const {
  _clipboardGetChatAudience,
  _clipboardGetChatDraft,
  _clipboardIsPrivateChatAudience,
  _clipboardResolveChatComposer,
  _clipboardRunChatWorkflow,
  _clipboardDescribePdfInput,
  _clipboardDescribeAudioInput,
  _clipboardHandleChatImageInput,
  _clipboardHandleChatAudioInput,
  _clipboardHandleChatPdfInput,
  _clipboardHandleChatUploadAction,
} = require("../workflows");

function _clipboardToggleChatDropTarget(root, active) {
  root.classList.toggle("foundry-paste-eater-chat-drop-target", active);
}

function _clipboardGetChatOwnerDocument(root) {
  return root?.ownerDocument || document;
}

function _clipboardGetChatControls(root, ownerDocument = _clipboardGetChatOwnerDocument(root)) {
  if (root?.id === "chat-controls") return root;

  return root?.querySelector?.("#chat-controls")
    || root?.closest?.("#chat-controls")
    || ownerDocument.getElementById?.("chat-controls")
    || null;
}

function _clipboardGetChatRoots(element) {
  if (element?.nodeType !== 1) return [];

  const ownerDocument = _clipboardGetChatOwnerDocument(element);
  const roots = new Set([element]);
  const form = element.matches("form") ? element : (element.querySelector("form") || element.closest("form"));
  const chatControls = _clipboardGetChatControls(element, ownerDocument);
  const chatMessage = ownerDocument.getElementById?.("chat-message");
  const messageModes = ownerDocument.getElementById?.("message-modes");

  if (form?.nodeType === 1) roots.add(form);
  if (chatControls?.nodeType === 1) roots.add(chatControls);
  if (chatMessage?.nodeType === 1) roots.add(chatMessage);
  if (messageModes?.nodeType === 1) roots.add(messageModes);

  return Array.from(roots);
}

function _clipboardOnChatDragOver(event) {
  if (!_clipboardCanUseChatMedia()) return;
  const root = event.currentTarget;
  const blob = _clipboardExtractPdfBlobFromDataTransfer(event.dataTransfer) ||
    _clipboardExtractAudioBlobFromDataTransfer(event.dataTransfer) ||
    _clipboardExtractImageBlobFromDataTransfer(event.dataTransfer);
  if (!blob) return;

  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  _clipboardToggleChatDropTarget(root, true);
}

function _clipboardOnChatDragLeave(event) {
  const root = event.currentTarget;
  if (root.contains(event.relatedTarget)) return;
  _clipboardToggleChatDropTarget(root, false);
}

function _clipboardChooseChatFile(target, choices, event) {
  if (!_clipboardCanUseChatMedia()) return;
  const {editor} = _clipboardResolveChatComposer(target);
  const draft = _clipboardGetChatDraft(target);
  return _clipboardRunChatWorkflow(target, async audience => {
    const choice = await _clipboardChooseFile(choices, {owner: {target, isChatTarget: true}});
    if (!choice || !target.isConnected || !_clipboardCanUseChatMedia() ||
        _clipboardResolveChatComposer(target).editor !== editor || _clipboardGetChatDraft(target) !== draft) return false;
    if (choice.kind === "pdf") return _clipboardHandleChatPdfInput(choice.input, audience);
    if (choice.kind === "audio") return _clipboardHandleChatAudioInput(choice.input, audience);
    return _clipboardHandleChatImageInput(choice.input, audience);
  }, event);
}

function _clipboardOnChatDrop(event) {
  if (!_clipboardCanUseChatMedia()) return;
  const root = event.currentTarget;
  _clipboardToggleChatDropTarget(root, false);

  if (require("../paste/personal-excerpt").hasPersonalTransfer(event.dataTransfer)) {
    if (event.dataTransfer.files?.length) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }
  if (!require("../storage/budgets").allowTransfer(event.dataTransfer)) {
    event.preventDefault();
    return;
  }
  if (require("../paste/captions").hasSidecar(event.dataTransfer) ||
      require("../storage/link-policy").protectedTransferLink(event.dataTransfer)) {
    if (event.dataTransfer.files?.length) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }
  const choices = _clipboardTransferChoices(event.dataTransfer);
  if (choices) return _clipboardChooseChatFile(root, choices, event);

  const pdfInput = _clipboardExtractPdfInputFromDataTransfer(event.dataTransfer);
  if (pdfInput) {
    _clipboardLog("info", "Handling dropped PDF in chat.", {
      pdfInput: _clipboardDescribePdfInput(pdfInput),
      dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer),
    });
    void _clipboardRunChatWorkflow(root, audience => _clipboardWithChatUrlFallback(pdfInput,
      _clipboardResolveChatComposer(root).editor || root, input => _clipboardHandleChatPdfInput(input, audience), audience), event);
    return;
  }

  const audioInput = _clipboardExtractAudioInputFromDataTransfer(event.dataTransfer);
  if (audioInput) {
    _clipboardLog("info", "Handling dropped audio in chat.", {
      audioInput: _clipboardDescribeAudioInput(audioInput),
      dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer),
    });
    void _clipboardRunChatWorkflow(root, audience => _clipboardWithChatUrlFallback(audioInput,
      _clipboardResolveChatComposer(root).editor || root, input => _clipboardHandleChatAudioInput(input, audience), audience), event);
    return;
  }

  const mediaInput = _clipboardExtractImageInputFromDataTransfer(event.dataTransfer);
  if (!mediaInput) {
    if (event.dataTransfer?.files?.length) {
      event.preventDefault();
      event.stopPropagation();
      ui.notifications.warn("Unsupported or empty attachment. Choose an image, video, PDF or supported audio recording.");
    }
    return;
  }

  _clipboardLog("info", "Handling dropped media in chat.", {
    imageInput: _clipboardDescribeImageInput(mediaInput),
    dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer),
  });
  void _clipboardRunChatWorkflow(root, audience => _clipboardWithChatUrlFallback(mediaInput,
      _clipboardResolveChatComposer(root).editor || root, input => _clipboardHandleChatImageInput(input, audience), audience), event);
}

function _clipboardSyncChatUploadButton(root) {
  const ownerDocument = _clipboardGetChatOwnerDocument(root);
  const chatControls = _clipboardGetChatControls(root, ownerDocument);
  const form = root.matches("form") ? root : (root.querySelector("form") || root.closest("form"));
  const mountRoot = chatControls || form || root;
  const existingButtons = Array.from(mountRoot?.querySelectorAll?.(`[data-action="${CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION}"]`) || []);
  if (!_clipboardCanUseChatUploadButton()) {
    for (const button of ownerDocument.querySelectorAll(`[data-action="${CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION}"], .foundry-paste-eater-attach, .pe-chat-download`)) {
      button.remove();
    }
    const temporaryContainers = Array.from(ownerDocument.querySelectorAll(".foundry-paste-eater-chat-buttons"));
    for (const container of temporaryContainers) {
      if (!container.childElementCount) container.remove();
    }
    return;
  }

  // Core hides its GM controls in the notification layout. Move our existing
  // buttons with the composer without revealing core's controls or rebinding.
  if (existingButtons.length && (!chatControls || !existingButtons[0].parentElement.hidden)) {
    require("../paste/downloads").chatDownload(existingButtons[0].parentElement);
    return;
  }

  let mount = mountRoot;
  if (chatControls) {
    mount = chatControls.querySelector(".foundry-paste-eater-chat-buttons, .control-buttons:not([hidden])");
    if (!mount) {
      mount = ownerDocument.createElement("div");
      mount.className = "control-buttons foundry-paste-eater-chat-buttons";
      chatControls.append(mount);
    }
  }

  if (existingButtons.length) {
    mount.append(...existingButtons, ...chatControls.querySelectorAll(".foundry-paste-eater-attach, .pe-chat-download"));
    require("../paste/downloads").chatDownload(mount);
    return;
  }

  const button = ownerDocument.createElement("button");
  button.type = "button";
  button.className = "ui-control icon fa-solid fa-file-arrow-up foundry-paste-eater-chat-upload";
  button.dataset.action = CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION;
  button.dataset.tooltip = "";
  button.title = "Upload Chat Media, PDF, or Audio";
  button.ariaLabel = "Upload Chat Media, PDF, or Audio";
  button.addEventListener("click", () => _clipboardHandleChatUploadAction(button));
  const attach = ownerDocument.createElement("button");
  attach.type = "button";
  attach.className = "ui-control icon fa-solid fa-paperclip foundry-paste-eater-attach";
  attach.title = attach.ariaLabel = "Attach to draft";
  attach.addEventListener("click", () => openDraftAttachment(attach));
  mount.append(button, attach);
  require("../paste/downloads").chatDownload(mount);
}

function _clipboardAttachChatUploadButton(root) {
  _clipboardSyncChatUploadButton(root);
}

function _clipboardBindChatRoot(root) {
  if (!root) return;

  const owner = _clipboardGetChatOwnerDocument(root);
  if (owner !== document && owner.defaultView?.frameElement) return;
  require("./paste-events")._clipboardBindEventDocument(owner);
  _clipboardSyncChatUploadButton(root);
  if (CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS.has(root)) return;

  root.setAttribute(CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE, "true");
  root.addEventListener("dragover", _clipboardOnChatDragOver);
  root.addEventListener("dragleave", _clipboardOnChatDragLeave);
  root.addEventListener("drop", _clipboardOnChatDrop);
  CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS.add(root);
}

function _clipboardOnRenderChatInput(_app, elements) {
  for (const element of Object.values(elements || {})) {
    for (const root of _clipboardGetChatRoots(element)) {
      _clipboardBindChatRoot(root);
    }
  }
}

function _clipboardHandleChatImageInputWithTextFallback(imageInput, target, audience) {
  return _clipboardWithChatUrlFallback(imageInput, target, input => _clipboardHandleChatImageInput(input, audience), audience);
}

// Keep a failed link local. An open, nonmodal dialog leaves the selection
// and focus alone and does not put a signed URL in a notification or log.
function offerChatLink(owner, url) {
  const dialog = owner.createElement("dialog");
  dialog.className = "foundry-paste-eater-chat-link";
  dialog.setAttribute("aria-label", "Unsent chat link");
  const details = owner.createElement("details");
  const summary = owner.createElement("summary");
  summary.textContent = "Unsent link · Show original URL";
  const link = owner.createElement("input");
  link.readOnly = true;
  link.setAttribute("aria-label", "Original chat link");
  link.value = url;
  link.addEventListener("click", () => link.select());
  const dismiss = owner.createElement("button");
  dismiss.type = "button";
  dismiss.textContent = "Dismiss";
  dismiss.addEventListener("click", () => dialog.remove());
  details.append(summary, link);
  dialog.append(details, dismiss);
  dialog.open = true;
  owner.body.append(dialog);
}

async function _clipboardWithChatUrlFallback(imageInput, target, action, audience = _clipboardGetChatAudience()) {
  if (!imageInput?.url) return action(imageInput);
  const {publicLinkAction} = require("../storage/link-policy");
  const {_clipboardHasCoreFileUploadPermissions} = require("../storage");
  const controller = new AbortController();
  const decision = publicLinkAction(imageInput);
  let preview;
  const onPage = html => {
    check();
    preview = require("../paste/chat-article").parseArticle(html, imageInput.url, decision === "check");
  };
  const originalMode = JSON.stringify(audience);
  const linkOnly = () => Object.assign(new Error("Keep this link editable."), {clipboardDownloadFailure: true});
  const owner = target.ownerDocument;
  const composer = _clipboardResolveChatComposer(target);
  const original = target.value ?? target.innerHTML;
  let edited = false;
  const onInput = () => {
    edited = true;
    controller.abort();
  };
  const check = () => {
    if (edited || !target.isConnected || target.ownerDocument !== owner ||
        _clipboardResolveChatComposer(target).editor !== composer.editor ||
        _clipboardGetChatDraft(target) !== "" || _clipboardIsPrivateChatAudience(audience) ||
        JSON.stringify(_clipboardGetChatAudience()) !== originalMode ||
        !_clipboardCanUseChatMedia() || !_clipboardHasCoreFileUploadPermissions() ||
        publicLinkAction(imageInput) !== decision) throw linkOnly();
  };
  target.addEventListener("input", onInput);
  try {
    if (decision === "link") throw linkOnly();
    check();
    if (decision === "ask") {
      // DialogV2 resolves its submit promise before the modal releases focus.
      let closed;
      const confirmed = await foundry.applications.api.DialogV2.confirm({
        render: (_event, dialog) => {
          closed = new Promise(resolve => dialog.addEventListener("close", resolve, {once: true}));
        },
        window: {title: "Check this public link?"},
        content: `<p>Contact <strong>${new URL(imageInput.url).hostname}</strong> and post the file if it is an image or video?</p>`,
        yes: {label: "Check and post"},
        no: {label: "Keep link", default: true},
        rejectClose: false,
      });
      await closed;
      if (owner.activeElement === owner.body && target.isConnected && !edited) target.focus({preventScroll: true});
      if (confirmed !== true) throw linkOnly();
      check();
    }
    return await action({...imageInput, checkPage: decision !== "file", onPage, check, signal: controller.signal});
  } catch (error) {
    if (!/^https?:/i.test(imageInput.url)) throw error;
    const current = _clipboardResolveChatComposer(target);
    const unchanged = !edited && target.isConnected && target.ownerDocument === owner &&
      current.container === composer.container && current.editor === composer.editor &&
      owner.activeElement === target && owner.hasFocus() && (target.value ?? target.innerHTML) === original &&
      !target.closest("[readonly], :disabled, [hidden], [inert], [contenteditable=false]");
    if (unchanged && _clipboardInsertTextAtTarget(target, imageInput.text || imageInput.url)) {
      if (preview) require("./chat-article").offerArticlePreview(target, imageInput.url, preview, audience, decision);
      require("./reaction-preview").offerReactionPreview(target, imageInput.url, audience);
      _clipboardLog("info", "Inserted the original URL into chat after media handling failed", {
        imageInput: _clipboardDescribeImageInput(imageInput),
        error: _clipboardSerializeError(error),
      });
    } else {
      offerChatLink(owner.defaultView?.closed ? document : owner, imageInput.url);
    }
    if (error?.clipboardBudget || (!error?.clipboardDownloadFailure && !error?.clipboardBlockedDirectMediaUrl)) throw error;
    return false;
  } finally {
    target.removeEventListener("input", onInput);
  }
}

module.exports = {
  _clipboardChooseChatFile,
  _clipboardToggleChatDropTarget,
  _clipboardOnChatDragOver,
  _clipboardOnChatDragLeave,
  _clipboardOnChatDrop,
  _clipboardAttachChatUploadButton,
  _clipboardBindChatRoot,
  _clipboardOnRenderChatInput,
  _clipboardHandleChatImageInputWithTextFallback,
  _clipboardWithChatUrlFallback,
};
