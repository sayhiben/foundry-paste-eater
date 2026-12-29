const {_clipboardGetAppFromElement} = require("../field-targets");
const {_clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict} = require("./workflow-runner");
const {allowTransfer} = require("../storage/budgets");
const {canUpload, documentFile, uploadDocumentFile} = require("./document-files");

const labels = {audio: "Open audio", video: "Open video", pdf: "Open PDF"};

function editableOwner(view) {
  if (view.isDestroyed || !view.editable || view.composing || !view.hasFocus()) return null;
  const field = view.dom.closest("prose-mirror[name]");
  if (!field?.isConnected || field.closest("[disabled], [inert], [readonly], [hidden], #chat-message, .chat-input")) return null;
  const {app} = _clipboardGetAppFromElement(field);
  const doc = app?.document ?? app?.object;
  if (!doc || app.isEditable === false || app.isView === true || doc.compendium?.locked ||
      !doc.canUserModify?.(game.user, "update") || !canUpload()) return null;
  const name = field.getAttribute("name");
  const uuid = field.dataset.documentUuid;
  if (uuid && uuid !== doc.uuid) return null;
  if (doc.documentName === "JournalEntryPage") return doc.type === "text" && name === "text.content" ? doc : null;
  return ["Actor", "Item", "Playlist", "PlaylistSound", "ActiveEffect", "Card", "Cards", "RollTable"].includes(doc.documentName)
    && /^(?:system\.)?description(?:\.value)?$/.test(name) ? doc : null;
}

function insertAttachment(view, event) {
  if (event.defaultPrevented || event.isComposing ||
      require("../ui/paste-events").bypassPaste(view.dom.ownerDocument, event)) return false;
  const data = event.clipboardData;
  if (data?.files?.length !== 1 || ["text/html", "text/plain", "text/uri-list"].some(type =>
    _clipboardReadDataTransferText(data, type, null) !== "")) return false;
  const file = documentFile(data.files[0]);
  if (!file || !labels[file.kind] || require("../settings/paste-rules").explainPasteRule("editor", file.kind).action === "native") return false;
  const owner = editableOwner(view);
  if (!owner || _clipboardHasPasteConflict({respectCopiedObjects: false})) return false;
  const {doc, selection, schema} = view.state;
  const {$from, $to} = selection;
  const link = schema.marks.link;
  if (!link || selection.node || !$from.sameParent($to) || !$from.parent.inlineContent ||
      !$from.parent.type.allowsMarkType(link) || $from.parent.type.spec.code ||
      [...$from.marks(), ...$to.marks()].some(mark => mark.type.spec.code)) return false;
  if (!allowTransfer(data)) return true;

  // Abort on a changed editor, selection or remote transaction. Never replay an
  // old position against new content, even if the new document has the same size.
  const current = () => editableOwner(view) === owner && view.state.doc === doc && view.state.selection.eq(selection);
  void _clipboardExecutePasteWorkflow(async () => {
    const href = await uploadDocumentFile(file, current, "editor");
    if (!href || !current()) {
      ui.notifications.warn("Editor changed. No link inserted. Check uploads before trying again.");
      return false;
    }
    const node = schema.text(labels[file.kind], [link.create({href})]);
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
  plugins.pasteEater = new Plugin({props: {handlePaste: insertAttachment}});
  if (images) plugins.images = images;
}

module.exports = {configureEditor};
