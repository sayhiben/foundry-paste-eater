const {_clipboardGetAppFromElement} = require("../field-targets");
const {_clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict} = require("./workflow-runner");
const {allowTransfer} = require("../storage/budgets");
const {canUpload, documentFile, uploadDocumentFile} = require("./document-files");

const labels = {audio: "Open audio", video: "Open video", pdf: "Open PDF"};

function editableOwner(view, mode = "file") {
  if (view.isDestroyed || !view.editable || view.composing || !view.hasFocus()) return null;
  const field = view.dom.closest("prose-mirror[name]");
  if (!field?.isConnected || field.closest("[disabled], [inert], [readonly], [hidden], #chat-message, .chat-input")) return null;
  if (field.closest(".secret, .macro-command, [aria-readonly=true]") ||
      field.ownerDocument.querySelector("dialog[open], [aria-modal=true]")) return null;
  if (mode === "mej") return canUpload() && editorAdapter("module:monks-enhanced-journal")?.editorOwner(field);
  const {app} = _clipboardGetAppFromElement(field);
  const doc = app?.document ?? app?.object;
  if (!doc || app.isEditable === false || app.isView === true || doc.compendium?.locked ||
      !doc.canUserModify?.(game.user, "update") || app.rendered === false ||
      (mode === "file" ? !canUpload() : !require("../integrations/systems/receivers").canEdit(doc))) return null;
  const name = field.getAttribute("name");
  const uuid = field.dataset.documentUuid;
  if (uuid && uuid !== doc.uuid) return null;
  if (doc.documentName === "JournalEntryPage") return doc.type === "text" && name === "text.content" ? doc : null;
  if (mode === "text" && doc.documentName === "Actor") {
    return /^system\.details\.biography\.(value|public)$/.test(name) ? doc : null;
  }
  if (mode === "text" && doc.documentName !== "Item") return null;
  return ["Actor", "Item", "Playlist", "PlaylistSound", "ActiveEffect", "Card", "Cards", "RollTable"].includes(doc.documentName)
    && /^(?:system\.)?description(?:\.value)?$/.test(name) ? doc : null;
}

function editorAdapter(id) {
  const {registry} = require("../integrations");
  const entry = registry.entries.get(id);
  return entry?.builtIn && registry.active(entry) ? entry.adapter : null;
}

function insertProse(view, data) {
  const id = game.system?.id;
  const {_clipboardGetSetting: setting} = require("../settings/schema");
  if (!["dnd5e", "pf2e"].includes(id) || !setting("system-prose") ||
      (game.i18n?.lang && !/^en(?:-|$)/i.test(game.i18n.lang)) ||
      !require("../settings")._clipboardCanUseCanvasText() ||
      require("../settings/paste-rules").explainPasteRule("editor", "text").action === "native" ||
      _clipboardHasPasteConflict({respectCopiedObjects: false}) || data?.types?.includes("Files") ||
      ["text/html", "text/uri-list"].some(type => _clipboardReadDataTransferText(data, type, null) !== "")) return false;
  const source = _clipboardReadDataTransferText(data, "text/plain");
  if (!source || source.length > 65536) return false;
  const owner = editableOwner(view, "text");
  if (!owner) return false;
  const {doc, selection, storedMarks} = view.state;
  const {$from, $to} = selection;
  if (selection.node || !$from.sameParent($to) || !$from.parent.inlineContent || $from.parent.type.spec.code ||
      [...$from.marks(), ...$to.marks(), ...storedMarks || []].some(mark => mark.type.spec.code || mark.type.name === "link")) return false;
  const adapter = editorAdapter("system:" + id);
  if (!adapter?.enrich) return false;
  const result = adapter.enrich(source, {
    awards: game.user.isGM && owner.documentName === "JournalEntryPage" && setting("dnd5e-awards"),
    conditions: setting("dnd5e-conditions"),
  });
  if (result === source || editableOwner(view, "text") !== owner || view.state.doc !== doc ||
      !view.state.selection.eq(selection)) return false;
  view.dispatch(view.state.tr.insertText(result).setMeta("uiEvent", "paste").scrollIntoView());
  return true;
}

// ProseMirror consumes text before a document-level paste listener can see
// it. Only claim a single plain page URL when its public check is enabled.
function insertChatLink(view, event) {
  const target = view.dom;
  const data = event.clipboardData;
  if (!target.closest("#chat-message") || view.isDestroyed || !view.editable || view.composing || !view.hasFocus() ||
      !require("../ui/paste-events")._clipboardResolvePasteTarget({target})?.isChatTarget ||
      data?.types?.length !== 1 || !data.types.includes("text/plain")) return false;
  const url = _clipboardReadDataTransferText(data, "text/plain");
  if (!/^https:\/\/[^\s<>"']+$/i.test(url) || !["check", "ask"].includes(require("../storage/link-policy").publicLinkAction({url}))) return false;
  const chat = require("./chat-audience");
  const rule = kind => require("../settings/paste-rules").explainPasteRule("chat", kind).action;
  if (chat._clipboardGetChatDraft(target) !== "" || chat._clipboardIsPrivateChatAudience(chat._clipboardGetChatAudience()) ||
      rule("image") === "native" || !require("../settings")._clipboardCanUseChatMedia() ||
      !require("../storage")._clipboardHasCoreFileUploadPermissions() ||
      _clipboardHasPasteConflict({respectCopiedObjects: false})) return false;
  const input = {url, actionForBlob: blob => rule(blob.type.split("/")[0])};
  void chat._clipboardRunChatWorkflow(target, audience =>
    require("../ui/chat")._clipboardHandleChatImageInputWithTextFallback(input, target, audience), event);
  return true;
}

function insertAttachment(view, event) {
  if (event.defaultPrevented || event.isComposing ||
      require("../ui/paste-events").bypassPaste(view.dom.ownerDocument, event)) return false;
  const data = event.clipboardData;
  if (!data?.files?.length) return insertChatLink(view, event) || insertProse(view, data);
  if (data?.files?.length !== 1 || ["text/html", "text/plain", "text/uri-list"].some(type =>
    _clipboardReadDataTransferText(data, type, null) !== "")) return false;
  const file = documentFile(data.files[0]);
  const image = file?.kind === "image" && game.modules.get("monks-enhanced-journal")?.active;
  if (!file || (!image && !labels[file.kind]) || require("../settings/paste-rules").explainPasteRule("editor", file.kind).action === "native") return false;
  const mode = image ? "mej" : "file";
  const owner = editableOwner(view, mode);
  if (!owner || _clipboardHasPasteConflict({respectCopiedObjects: false})) return false;
  const {doc, selection, schema} = view.state;
  const {$from, $to} = selection;
  const link = schema.marks.link;
  if (selection.node || !$from.sameParent($to) || !$from.parent.inlineContent ||
      (image ? !schema.nodes?.image : !link || !$from.parent.type.allowsMarkType(link)) || $from.parent.type.spec.code ||
      [...$from.marks(), ...$to.marks()].some(mark => mark.type.spec.code)) return false;
  if (!allowTransfer(data)) return true;

  // Abort on a changed editor, selection or remote transaction. Never replay an
  // old position against new content, even if the new document has the same size.
  const user = game.user;
  const current = () => game.user === user && editableOwner(view, mode) === owner && view.state.doc === doc &&
    view.state.selection.eq(selection);
  void _clipboardExecutePasteWorkflow(async () => {
    const access = owner.documentName === "JournalEntryPage" ? require("./journal-access").journalAccess(owner) : null;
    const href = await uploadDocumentFile(file, current, "editor", image ? "journal-images" : "", 0, {access});
    access?.checkAccess();
    if (!href || !current()) {
      ui.notifications.warn("Editor changed. No link inserted. Check uploads before trying again.");
      return false;
    }
    const node = image ? schema.nodes.image.create({src: href, alt: file.blob.name || "Image"})
      : schema.text(labels[file.kind], [link.create({href})]);
    view.dispatch(view.state.tr.replaceSelectionWith(node, false).setMeta("uiEvent", "paste").scrollIntoView());
    return true;
  }, {respectCopiedObjects: false, privateChat: true});
  return true;
}

function configureEditor(_uuid, plugins) {
  const Plugin = foundry.prosemirror?.Plugin ?? globalThis.ProseMirror?.Plugin;
  if (!Plugin || !plugins || plugins.pasteEater) return;
  // Core's images plugin consumes every FileList. Run before it while
  // preserving the actual native plugin for images and embedded HTML.
  const images = plugins.images;
  if (images) delete plugins.images;
  plugins.pasteEater = new Plugin({props: {handlePaste: insertAttachment}, view: view => require("./downloads").journalDownload(view) || {}});
  if (images) plugins.images = images;
}

module.exports = {configureEditor};
