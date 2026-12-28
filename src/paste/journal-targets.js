const {_clipboardCanUserModifyDocument} = require("../context");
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

module.exports = {
  _clipboardRequireJournalCreation,
  _clipboardRequireNoteCreation,
  _clipboardCheckTextDestination,
};
