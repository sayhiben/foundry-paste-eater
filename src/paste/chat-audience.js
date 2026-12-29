const {_clipboardEscapeHtml, _clipboardLog} = require("../diagnostics");
const {_clipboardGetChatRootFromTarget, _clipboardReadDataTransferText} = require("../clipboard");
const {runCoreAction} = require("../integrations");
const {_clipboardExecutePasteWorkflow} = require("./workflow-runner");

// Paste routing and draft protection must agree on one composer. ProseMirror's
// hidden value may lag behind typing, and the form can contain other controls.
function _clipboardResolveChatComposer(target) {
  const form = target?.closest?.("form, .chat-form, #chat-form");
  const container = target?.closest?.("#chat-message")
    || form?.querySelector("#chat-message")
    || form?.querySelector("prose-mirror")
    || (target?.ownerDocument || document).getElementById("chat-message");
  if (container) {
    const editable = '[contenteditable="true"], [contenteditable="plaintext-only"]';
    const editor = container.matches(`textarea, ${editable}`) ? container
      : container.querySelector('.ProseMirror[contenteditable="true"]') || container.querySelector(editable);
    return {container, editor};
  }
  // Legacy chat forms can have a single textarea without an editor ID.
  const root = _clipboardGetChatRootFromTarget(target);
  const fields = root?.querySelectorAll("textarea");
  if (root?.matches("textarea")) return {container: root, editor: root};
  return {container: root, editor: fields?.length === 1 ? fields[0] : null};
}

function _clipboardGetChatDraft(target) {
  const {container, editor} = _clipboardResolveChatComposer(target);
  // A detached/rebuilding ProseMirror element is not evidence of an empty draft.
  if (!editor) return container?.matches?.("#chat-message, prose-mirror") ? null : "";
  const text = editor.value ?? editor.innerText ?? editor.textContent;
  const draft = text.replaceAll("\u00a0", " ").trim();
  if (draft) return draft;
  // Non-text content also counts as an unfinished message. An empty <p><br></p> does not.
  return editor.querySelector("img, video, audio, hr, [data-uuid], [contenteditable=false]") ? "\uFFFC" : "";
}

function _clipboardGetChatAudience() {
  const settings = game.settings;
  const generation = Number.parseInt(game.release?.version || game.version, 10);
  if (generation >= 14) {
    const mode = settings.get("core", "messageMode");
    if (mode?.trim()) return {options: {messageMode: mode}};
  }
  const rollMode = settings.get("core", "rollMode");
  if (!rollMode?.trim()) return {options: null};
  // V14 only interprets rollMode on actual rolls, never on media cards.
  if (generation >= 14) {
    const mode = {gmroll: "gm", blindroll: "blind", selfroll: "self", publicroll: "public"}[rollMode];
    if (mode) return {options: {messageMode: mode}};
  }
  return {options: {rollMode}};
}

function _clipboardIsPrivateChatAudience({options, whisper} = {}) {
  const mode = options?.messageMode || options?.rollMode;
  return Boolean(whisper || (mode && !["ic", "public", "publicroll"].includes(mode)));
}

function _clipboardGetChatJournalReaders(audience) {
  if (!_clipboardIsPrivateChatAudience(audience)) return null;
  const {options, whisper} = audience;
  if (whisper) return whisper;
  const mode = options?.messageMode || options?.rollMode;
  if (["gm", "blind", "gmroll", "blindroll"].includes(mode)) {
    return foundry.documents.ChatMessage.getWhisperRecipients("gm").map(user => user.id);
  }
  // Self-only and unknown custom modes must never create a world-readable Journal.
  return [game.user.id];
}

async function _clipboardResolveWhisperRecipients(draft) {
  const command = draft.match(/^\/(w|whisper|gm|players|reply)(?:\s+|$)/i);
  if (!command) return [];
  const kind = command[1].toLowerCase();
  const users = new Map();
  try {
    if (kind === "reply") {
      // Only Foundry knows who sent the last whisper. Never execute arbitrary draft commands.
      const chat = ui.chat;
      const [rule, match, resolve] = chat.constructor.parse("/reply media");
      if (rule !== "reply" || typeof resolve !== "function") return [];
      const data = {};
      await resolve.call(chat, rule, match, data);
      for (const id of data.whisper || []) users.set(id, game.users.get(id));
    } else {
      let names = [kind];
      if (kind === "w" || kind === "whisper") {
        const target = draft.slice(command[0].length).match(/^(?:\[([^[\]\n]+)\]|([^\s[\]]+))(?=\s|$)/);
        if (!target) return [];
        names = (target[1] || target[2]).split(",").map(name => name.trim());
      }
      for (const name of names) {
        const matches = name && foundry.documents.ChatMessage.getWhisperRecipients(name);
        if (!matches.length) return [];
        for (const user of matches) users.set(user.id, user);
      }
    }
    const recipients = [...users.values()];
    if (recipients.some(user => !user?.id || (!user.isGM && !game.user.can("MESSAGE_WHISPER")))) return [];
    return recipients;
  } catch {
    _clipboardLog("warn", "Unable to resolve the private chat audience. No media was sent.");
    return [];
  }
}

async function _clipboardConfirmPrivateChat(draft, action) {
  const users = await _clipboardResolveWhisperRecipients(draft);
  if (!users.length) {
    _clipboardLog("info", "Skipped chat media because the draft has no confirmed recipients.");
    ui.notifications.warn("Media was not sent. Finish or clear your draft, or check your whisper recipients and permissions.");
    return false;
  }
  const names = users.map(user => _clipboardEscapeHtml(user.name)).join(", ");
  const whisper = users.map(user => user.id);
  const confirmed = await foundry.applications.api.DialogV2.confirm({
    window: {title: "Send private media?"},
    content: `<p>Send a separate whisper to <strong>${names}</strong>?</p>
      <p>Your draft will stay in the editor. File access still depends on the upload location.</p>`,
    yes: {label: "Send privately"},
    no: {label: "Cancel", default: true},
    rejectClose: false,
  });
  if (confirmed !== true) return false;
  return action({whisper});
}

// Only empty, public composer gestures may notify integrations. Use the
// captured audience identity, not a later read of the world's message mode.
const publicPastes = new WeakMap();

function runChatAction(audience, kind, workflow) {
  const current = publicPastes.get(audience);
  if (!current?.()) return workflow();
  return runCoreAction("chat", kind, workflow);
}

function _clipboardRunChatWorkflow(target, action, event) {
  const draft = _clipboardGetChatDraft(target);
  if (draft !== "" && !event?.clipboardData?.files?.length && _clipboardReadDataTransferText(event?.clipboardData, "text/plain")) {
    // Leave native insertion, selection and undo intact for URLs pasted into a draft.
    return;
  }
  event?.preventDefault();
  event?.stopPropagation();
  if (draft === null) {
    ui.notifications.warn("Wait for the chat editor to finish loading before posting media.");
    return false;
  }
  const audience = draft ? undefined : _clipboardGetChatAudience();
  const privateChat = Boolean(draft) || _clipboardIsPrivateChatAudience(audience);
  if (!privateChat) {
    const {editor} = _clipboardResolveChatComposer(target);
    if (editor) publicPastes.set(audience, () => editor.isConnected &&
      _clipboardResolveChatComposer(target).editor === editor && _clipboardGetChatDraft(target) === "");
  }
  return _clipboardExecutePasteWorkflow(() => draft
    ? _clipboardConfirmPrivateChat(draft, action)
    : action(audience), {
    respectCopiedObjects: false,
    privateChat,
  });
}

module.exports = {
  runChatAction,
  _clipboardResolveChatComposer,
  _clipboardGetChatDraft,
  _clipboardGetChatAudience,
  _clipboardIsPrivateChatAudience,
  _clipboardGetChatJournalReaders,
  _clipboardResolveWhisperRecipients,
  _clipboardRunChatWorkflow,
};
