const {
  _clipboardGetChatAudience, _clipboardGetChatDraft, _clipboardResolveChatComposer,
  _clipboardResolveWhisperRecipients, _clipboardGetChatJournalReaders,
} = require("./chat-audience");
const {_clipboardRequireJournalCreation} = require("./journal-targets");
const {_clipboardCanUseChatUploadButton} = require("../settings");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage");
const {
  _clipboardStoreChatImage, _clipboardCreateChatMediaContent, _clipboardCreateChatPdfContent,
  _clipboardCreateChatAudioContent, _clipboardSendChatCard,
} = require("../chat");
const {_clipboardCreatePdfJournalEntry} = require("../notes");
const {_clipboardResolvePdfResource} = require("./pdf-workflows");
const {_clipboardResolveAudioResource} = require("./audio-workflows");

// Parse only recipient syntax. Never submit a draft through the chat command parser.
async function resolveDraft(draft) {
  const mode = _clipboardGetChatAudience();
  const visibility = mode.options?.messageMode || mode.options?.rollMode;
  let audience = mode;
  let caption = draft;
  let label = "Everyone";
  if (draft.startsWith("/")) {
    const recipients = await _clipboardResolveWhisperRecipients(draft);
    if (!recipients.length) return null;
    audience = {whisper: recipients.map(user => user.id)};
    caption = draft.replace(/^\/(?:(?:w|whisper)\s+(?:\[[^[\]\n]+\]|[^\s[\]]+)|gm|players|reply)(?:\s+|$)/i, "");
    label = recipients.map(user => user.name).join(", ");
  } else if (["gm", "gmroll", "blind", "blindroll", "self", "selfroll"].includes(visibility)) {
    const readers = _clipboardGetChatJournalReaders(mode);
    const names = readers.map(id => game.users.get(id)?.name);
    if (!names.length || names.some(name => !name)) return null;
    label = (visibility.startsWith("blind") ? "Blind · " : "") + names.join(", ");
  } else if (!["ic", "public", "publicroll"].includes(visibility)) return null;
  return {caption, audience, label, visibility, readers: _clipboardGetChatJournalReaders(audience)};
}

function currentDraft(target, owner, editor, raw) {
  return target.isConnected && target.ownerDocument === owner && !owner.defaultView?.closed &&
    editor?.isConnected && _clipboardResolveChatComposer(target).editor === editor &&
    !editor.closest("[readonly], :disabled, [inert], [aria-disabled=true]") &&
    !editor.querySelector("img, video, audio, hr, [data-uuid], [contenteditable=false]") &&
    (editor.value ?? editor.innerHTML) === raw;
}

async function captureDraft(target) {
  const owner = target.ownerDocument;
  const {editor} = _clipboardResolveChatComposer(target);
  const draft = _clipboardGetChatDraft(target);
  if (!editor || draft === null || !_clipboardCanUseChatUploadButton()) return null;
  const raw = editor.value ?? editor.innerHTML;
  const sender = game.user.id;
  const originalMode = JSON.stringify(_clipboardGetChatAudience());
  const review = await resolveDraft(draft);
  const current = () => currentDraft(target, owner, editor, raw);
  if (!review || !current()) return null;

  function check() {
    if (foundry.documents.ChatMessage.canUserCreate?.(game.user) === false ||
        !current() || game.user.id !== sender || !_clipboardCanUseChatUploadButton() ||
        JSON.stringify(_clipboardGetChatAudience()) !== originalMode) throw new Error("Draft changed");
  }
  async function recheck() {
    const latest = await resolveDraft(draft);
    check();
    if (JSON.stringify(latest) !== JSON.stringify(review)) throw new Error("Audience changed");
  }
  function clear() {
    if (!current()) return;
    if (editor.matches("textarea")) editor.value = "";
    else editor.textContent = "";
    editor.dispatchEvent(new owner.defaultView.Event("input", {bubbles: true}));
  }
  return {...review, check, recheck, clear};
}

function captionHtml(caption) {
  if (!caption) return "";
  const paragraph = document.createElement("p");
  // Send literal text, including line breaks. Interrupt Foundry enrichment tokens.
  paragraph.textContent = caption.replace(/\[(?=\[)|@(?=\w+\[)/g, "$&\u200b");
  return paragraph.outerHTML.replaceAll("\n", "<br>");
}

function verifyJournal({entry, page}, readers, src) {
  if (!entry || !page || page.src !== src || entry.pages.get(page.id) !== page ||
      game.journal.get(entry.id) !== entry) throw new Error("Handout changed");
  const levels = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  const expected = {default: readers ? levels.NONE : levels.OBSERVER};
  for (const id of readers || []) expected[id] = levels.OBSERVER;
  expected[game.user.id] = levels.OWNER;
  const ownership = entry.ownership;
  if (Object.keys({...expected, ...ownership}).some(key => ownership[key] !== expected[key]) ||
      Object.values(page.ownership || {}).some(level => level !== levels.INHERIT)) throw new Error("Handout access changed");
}

// Keep successful writes on this review only. A failed upload can be retried.
// Once create starts, a missing acknowledgement must never trigger a second post.
async function sendDraftAttachment(review, attachment, isOpen) {
  const {kind, input} = attachment;
  if (kind === "excerpt") {
    await review.recheck();
    if (!isOpen() || !attachment.excerpt?.trim() || attachment.excerpt.length > 1000) return false;
    return publish(review, attachment, captionHtml(attachment.excerpt));
  }
  const check = () => {
    review.check();
    if (input.blob.type === "image/svg+xml" && require("../storage/svg").svgMode() === "ask") throw new Error("SVG choice required");
    if (!isOpen() || !_clipboardHasCoreFileUploadPermissions()) throw new Error("Upload unavailable");
    if (kind === "pdf") _clipboardRequireJournalCreation();
  };
  await review.recheck();
  check();
  let card;
  if (kind === "pdf") {
    const {readers} = review;
    attachment.pdfData ||= await _clipboardResolvePdfResource(input, {beforeUpload: check, preview: false, chat: true, audience: review.audience});
    await review.recheck();
    check();
    attachment.journal ||= await _clipboardCreatePdfJournalEntry(attachment.pdfData, readers);
    await review.recheck();
    check();
    verifyJournal(attachment.journal, readers, attachment.pdfData.src);
    card = _clipboardCreateChatPdfContent({...attachment.journal, pdfData: attachment.pdfData});
  } else {
    if (kind === "audio") {
      attachment.audio ||= await _clipboardResolveAudioResource(input, {beforeUpload: check, chat: true, audience: review.audience});
      card = _clipboardCreateChatAudioContent(attachment.audio);
    } else {
      attachment.path ||= await _clipboardStoreChatImage(input.blob, check, review.audience);
      if (!attachment.path) return false;
      card = _clipboardCreateChatMediaContent(attachment.path);
    }
    await review.recheck();
    check();
  }
  return publish(review, attachment, card);
}

async function publish(review, attachment, card) {
  attachment.committed = true;
  const created = await _clipboardSendChatCard({content: captionHtml(review.caption) + card}, review.audience);
  if (!created) throw new Error("Delivery unconfirmed");
  review.clear();
  return true;
}

module.exports = {captureDraft, sendDraftAttachment};
