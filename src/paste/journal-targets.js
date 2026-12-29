const {_clipboardCanUserModifyDocument, _clipboardCaptureCanvasOwner, _clipboardIsCurrentCanvasContext} = require("../context");
const {_clipboardGetAssociatedTextNoteData, _clipboardGetSceneNoteEntryAndPage} = require("../notes");

function _clipboardRequireJournalCreation() {
  const entryClass = CONFIG.JournalEntry?.documentClass || foundry.documents.JournalEntry;
  if (!game.user.isGM && !(entryClass.canUserCreate?.(game.user) ?? game.user.hasPermission?.("JOURNAL_CREATE"))) {
    throw new Error("You need permission to create a Journal entry for this paste.");
  }
}

function _clipboardRequireNoteCreation() {
  const noteClass = CONFIG.Note?.documentClass || foundry.documents.NoteDocument;
  if (!game.user.isGM && !(noteClass?.canUserCreate?.(game.user) ?? game.user.hasPermission?.("NOTE_CREATE"))) {
    throw new Error("You need permission to create a scene Note for this paste.");
  }
}

function _clipboardCheckTextDestination(document) {
  if (document.locked || !_clipboardCanUserModifyDocument(document)) {
    throw new Error("Every selected Token, Tile or Note must be editable to receive pasted text.");
  }

  const isNote = document.documentName === "Note";
  const link = isNote ? document : _clipboardGetAssociatedTextNoteData(document);
  const {entry, page} = _clipboardGetSceneNoteEntryAndPage(link);
  if (link?.entryId && !entry) {
    throw new Error("A linked Journal entry is missing or inaccessible. Check the selected documents.");
  }
  if (entry && !_clipboardCanUserModifyDocument(entry)) {
    throw new Error("You need permission to update every linked Journal entry.");
  }
  if (page?.type === "text" && !_clipboardCanUserModifyDocument(page)) {
    throw new Error("You need permission to update every linked text page.");
  }
  if (!entry) _clipboardRequireJournalCreation();

  if (!isNote) {
    const pin = link?.noteId && canvas.scene.notes.get(link.noteId);
    if (!pin) _clipboardRequireNoteCreation();
    else if (pin.locked || !_clipboardCanUserModifyDocument(pin)) {
      throw new Error("Every associated scene Note must be unlocked and editable to receive pasted text.");
    }
  }
}

// Snapshot the complete selection before any asynchronous work. A permission
// change or relink must never redirect a later write to a different Journal.
function _clipboardJournalSelectionGuard(documents, checkDocument) {
  const scene = canvas.scene;
  const owner = _clipboardCaptureCanvasOwner();
  const checks = documents.map(document => {
    if (!document) throw new Error("A selected document is no longer available.");
    const link = document.documentName === "Note" ? document : _clipboardGetAssociatedTextNoteData(document);
    const {entry, page} = _clipboardGetSceneNoteEntryAndPage(link);
    const {entryId, pageId, noteId} = link || {};
    const ownership = JSON.stringify([entry?.ownership, page?.ownership]);
    const parent = document.parent;
    const pin = noteId && scene.notes.get(noteId);
    const pinEntryId = pin?.entryId;
    const pinPageId = pin?.pageId;
    return () => {
      const current = document.documentName === "Note" ? document : _clipboardGetAssociatedTextNoteData(document);
      const destination = _clipboardGetSceneNoteEntryAndPage(current);
      if (current?.entryId !== entryId || current?.pageId !== pageId || current?.noteId !== noteId ||
          destination.entry !== entry || destination.page !== page ||
          JSON.stringify([entry?.ownership, page?.ownership]) !== ownership ||
          (noteId && scene.notes.get(noteId) !== pin) || pin?.entryId !== pinEntryId || pin?.pageId !== pinPageId ||
          document.parent !== parent || (parent && parent !== scene) ||
          (scene.getEmbeddedDocument && scene.getEmbeddedDocument(document.documentName, document.id) !== document)) {
        throw new Error("A selected document or its Journal destination changed during paste.");
      }
      checkDocument(document);
    };
  });

  return index => {
    if (!_clipboardIsCurrentCanvasContext(owner)) {
      throw new Error("The active Scene, Level or selection changed during paste.");
    }
    if (index === undefined) checks.forEach(check => check());
    else checks[index]();
  };
}

async function _clipboardApplyJournalSelection(documents, guard, write, {uploaded = false, beforeWrite} = {}) {
  const writtenPages = new Map();
  let completed = 0;
  try {
    beforeWrite?.();
    for (const document of documents) {
      guard(completed);
      // A page write can yield to a relink, replacement or permission change.
      const beforePin = ({entry, page}) => {
        guard(completed);
        if (game.journal.get(entry.id) !== entry || entry.pages.get(page.id) !== page) {
          throw new Error("The Journal page changed before the Note could be saved.");
        }
      };
      await write(document, writtenPages, beforePin);
      completed++;
    }
    return true;
  } catch (cause) {
    const file = uploaded ? " The PDF was uploaded." : "";
    const pages = writtenPages.size === 1 ? "1 Journal page" : `${writtenPages.size} Journal pages`;
    const progress = `${pages} written. ${completed} of ${documents.length} selected targets completed.`;
    throw new Error(`Paste stopped at target ${completed + 1}.${file} ${progress} Check the selection before retrying.`, {cause});
  }
}

module.exports = {
  _clipboardJournalSelectionGuard,
  _clipboardApplyJournalSelection,
  _clipboardRequireJournalCreation,
  _clipboardRequireNoteCreation,
  _clipboardCheckTextDestination,
};
