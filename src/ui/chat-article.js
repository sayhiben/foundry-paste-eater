const {CLIPBOARD_IMAGE_MODULE_ID: moduleId} = require("../constants");
const {snapshot} = require("../paste/chat-article");
const {_clipboardGetChatAudience, _clipboardGetChatDraft, _clipboardResolveChatComposer} = require("../paste/chat-audience");
const {explainPasteRule} = require("../settings/paste-rules");
const {_clipboardCanUseChatMedia} = require("../settings/policy");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage/permissions");
const {isPrivateLink, publicLinkAction} = require("../storage/link-policy");

function sameLink(content, link) {
  if (typeof content !== "string" || content.length > 8192 || typeof link !== "string" ||
      !/^https:\/\/\S+$/i.test(link) || isPrivateLink(link)) return false;
  if (content === link) return true;
  const template = document.createElement("template");
  template.innerHTML = content;
  const fragment = template.content;
  return fragment.textContent.trim() === link && !fragment.querySelector(":not(p, a, br)") &&
    [...fragment.querySelectorAll("a")].every(a => a.getAttribute("href") === link);
}

function sourceCard(doc, link, card) {
  const root = doc.createElement("article");
  root.className = "foundry-paste-eater-source";
  const add = (tag, text) => {
    const node = doc.createElement(tag);
    node.textContent = text;
    node.dir = "auto";
    root.append(node);
  };
  add("header", new URL(link).hostname);
  add("strong", card.title);
  if (card.description) add("p", card.description);
  const byline = [card.publisher, card.published && "Published " + card.published].filter(Boolean);
  if (byline.length) add("footer", byline.join(" • "));
  return root;
}

function offerArticlePreview(target, link, preview, audience, decision) {
  const doc = target.ownerDocument;
  const mode = audience.options?.messageMode;
  const user = game.user;
  const allowed = () => game.user === user && target.isConnected && target.ownerDocument === doc &&
    _clipboardResolveChatComposer(target).editor === target && _clipboardGetChatDraft(target) === link &&
    !audience.whisper && ["ic", "public"].includes(mode) && _clipboardGetChatAudience().options?.messageMode === mode &&
    _clipboardCanUseChatMedia() && _clipboardHasCoreFileUploadPermissions() &&
    explainPasteRule("chat", "image").action !== "native" && publicLinkAction({url: link}) === decision;
  if (!allowed() || doc.querySelector(".foundry-paste-eater-source-review")) return;
  const dialog = doc.createElement("dialog");
  dialog.className = "foundry-paste-eater-chat-link foundry-paste-eater-source-review";
  dialog.setAttribute("aria-label", "Review source card");
  dialog.append(sourceCard(doc, link, preview.card));
  if (preview.thumbnail?.alt) {
    const note = doc.createElement("small");
    note.textContent = "Image omitted • " + preview.thumbnail.alt;
    dialog.append(note);
  }
  const include = doc.createElement("button");
  include.type = "button";
  include.textContent = "Include source card";
  const remove = doc.createElement("button");
  remove.type = "button";
  remove.textContent = "Keep link only";
  let hook;
  const timeout = doc.defaultView.setTimeout(close, 120000);
  function close() {
    doc.defaultView.clearTimeout(timeout);
    if (hook != null) Hooks.off("chatMessage", hook);
    target.removeEventListener("input", close);
    dialog.remove();
  }
  target.addEventListener("input", close);
  include.onclick = () => {
    if (!allowed()) return close();
    include.remove();
    remove.textContent = "Remove source card";
    target.focus({preventScroll: true});
    // Foundry serializes the native composer and calls chatMessage before
    // clearing it. Only decorate that exact public send. Never send here.
    hook = Hooks.on("chatMessage", (_app, message, data) => {
      try {
        if (dialog.isConnected && doc.activeElement === target && data.user === user.id && !data.whisper &&
            !data.blind && allowed() && sameLink(message, link)) {
          data.flags ??= {};
          data.flags[moduleId] ??= {};
          data.flags[moduleId].sourceCard = {link, ...preview.card};
        }
      } finally {
        close();
      }
    });
  };
  remove.onclick = () => {
    close();
    if (target.isConnected) target.focus({preventScroll: true});
  };
  dialog.append(include, remove);
  dialog.open = true;
  doc.body.append(dialog);
}

function renderArticlePreview(message, root) {
  const fields = message?.flags?.[moduleId]?.sourceCard;
  if (!fields || message.visible === false || message.isContentVisible === false || message.whisper?.length ||
      message.blind || !sameLink(message.content, fields.link)) return;
  const card = snapshot(fields);
  const container = root?.querySelector(".message-content");
  if (!card || !container || container.querySelector(".foundry-paste-eater-source")) return;
  container.append(sourceCard(container.ownerDocument, fields.link, card));
}

module.exports = {offerArticlePreview, renderArticlePreview};
