const {
  CLIPBOARD_IMAGE_MODULE_ID,
  CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
  CLIPBOARD_IMAGE_TEXT_NOTE_FLAG,
  CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX,
  CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME,
} = require("./constants");
const {recordCreated} = require("./paste/created-documents");
const {_clipboardLog} = require("./diagnostics");
const {_clipboardCaptureCanvasOwner, _clipboardIsCurrentCanvasContext} = require("./canvas/ownership");
const {
  _clipboardGetAssociatedNotePosition,
  _clipboardGetTextPreview,
  _clipboardCreateTextPageData,
  _clipboardAppendHtmlContent,
  _clipboardConvertTextToHtml,
  _clipboardGetTextPageFormat,
  _clipboardCreateSceneNoteData,
  _clipboardGetDefaultNoteIcon,
} = require("./text");

function createdJournal(entry) {
  const page = entry?.pages?.contents?.[0] || null;
  recordCreated([entry, page]);
  return {entry, page};
}

async function _clipboardCreateTextJournalEntry(text, name) {
  const journalEntry = await foundry.documents.JournalEntry.create({
    name: name || `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${_clipboardGetTextPreview(text)}`,
    pages: [_clipboardCreateTextPageData(text, _clipboardGetTextPreview(text))],
  });

  return createdJournal(journalEntry);
}

function _clipboardGetDocumentOwnershipLevel(level, fallback) {
  return CONST?.DOCUMENT_OWNERSHIP_LEVELS?.[level] ?? fallback;
}

function _clipboardCreateSharedJournalOwnership() {
  const observer = _clipboardGetDocumentOwnershipLevel("OBSERVER", 2);
  const owner = _clipboardGetDocumentOwnershipLevel("OWNER", 3);
  return {
    default: observer,
    [game.user.id]: owner,
  };
}

function _clipboardMergeSharedJournalOwnership(ownership = {}) {
  const sharedOwnership = _clipboardCreateSharedJournalOwnership();
  const currentDefault = Number(ownership.default ?? 0);
  const currentUserLevel = Number(ownership[game.user.id] ?? 0);
  return {
    ...ownership,
    default: Math.max(currentDefault, sharedOwnership.default),
    [game.user.id]: Math.max(currentUserLevel, sharedOwnership[game.user.id]),
  };
}

async function _clipboardEnsureSharedJournalOwnership(entry) {
  if (!entry) return null;

  const ownership = _clipboardMergeSharedJournalOwnership(entry.ownership || entry._source?.ownership || {});
  const unchanged = entry.ownership &&
    entry.ownership.default === ownership.default &&
    entry.ownership[game.user.id] === ownership[game.user.id];
  if (unchanged) return entry;

  if (typeof entry.update === "function") {
    await entry.update({ownership});
  } else {
    entry.ownership = ownership;
  }
  return entry;
}

function _clipboardCreatePdfPageData({src, name = "PDF", previewSrc = "", external = false} = {}) {
  return {
    name,
    type: "pdf",
    title: {
      show: true,
      level: 1,
    },
    src,
    flags: {
      [CLIPBOARD_IMAGE_MODULE_ID]: {
        pdfPreview: previewSrc || "",
        pdfExternal: Boolean(external),
      },
    },
  };
}

function _clipboardGetJournalPageUuid(entry, page) {
  if (page?.uuid) return page.uuid;
  if (entry?.uuid && page?.id) return `${entry.uuid}.JournalEntryPage.${page.id}`;
  if (entry?.id && page?.id) return `JournalEntry.${entry.id}.JournalEntryPage.${page.id}`;
  if (entry?.uuid) return entry.uuid;
  return entry?.id ? `JournalEntry.${entry.id}` : "";
}

async function _clipboardCreatePdfJournalEntry({src, name = "Pasted PDF", previewSrc = "", external = false} = {}, readers = null) {
  const ownership = _clipboardCreateSharedJournalOwnership();
  if (readers) {
    const observer = ownership.default;
    ownership.default = _clipboardGetDocumentOwnershipLevel("NONE", 0);
    for (const id of readers) {
      if (id !== game.user.id) ownership[id] = observer;
    }
  }
  const journalEntry = await foundry.documents.JournalEntry.create({
    name,
    ownership,
    pages: [_clipboardCreatePdfPageData({src, name, previewSrc, external})],
  });

  return createdJournal(journalEntry);
}

function _clipboardCreatePdfSceneNoteData({entryId, pageId, position, text, previewSrc = ""}) {
  return {
    ..._clipboardCreateSceneNoteData({
      entryId,
      pageId,
      position,
      text,
    }),
    texture: {
      src: previewSrc || _clipboardGetDefaultNoteIcon(),
    },
  };
}

async function _clipboardAppendTextToPage(page, text) {
  if (!page || page.type !== "text") {
    throw new Error("Cannot append pasted text to a non-text journal page");
  }

  const updatedContent = _clipboardAppendHtmlContent(page.text?.content || "", _clipboardConvertTextToHtml(text));
  await page.update({
    "text.content": updatedContent,
    "text.format": _clipboardGetTextPageFormat(),
  });
  return page;
}

async function _clipboardWritePdfPage(document, link, pdfData, name, writtenPages) {
  const {entry} = _clipboardGetSceneNoteEntryAndPage(link);
  const key = entry || document;
  let target = writtenPages.get(key);
  if (!target) {
    if (entry) {
      const [page] = await entry.createEmbeddedDocuments("JournalEntryPage", [
        _clipboardCreatePdfPageData({...pdfData, name}),
      ]);
      target = {entry, page: recordCreated(page)};
    } else {
      target = await _clipboardCreatePdfJournalEntry({...pdfData, name});
    }
    if (!target.entry?.id || !target.page?.id) {
      throw new Error("Failed to create a PDF journal page for the selected scene note");
    }
    writtenPages.set(key, target);
  }

  return target;
}

async function _clipboardAttachPlaceablePdf(document, pdfData, writtenPages, beforePin) {
  const link = _clipboardGetAssociatedTextNoteData(document);
  const target = await _clipboardWritePdfPage(document, link, pdfData, pdfData.name, writtenPages);
  beforePin(target);
  // A handout is an additional page. Don't redirect the existing pin or
  // overwrite the page ID where later prose needs to continue.
  if (link?.noteId && canvas.scene.notes.get(link.noteId)) return;
  const {entry, page} = target;
  const pageId = entry.pages.get(link?.pageId)?.id || page.id;
  const [pin] = await canvas.scene.createEmbeddedDocuments("Note", [
    _clipboardCreateSceneNoteData({
      entryId: entry.id, pageId,
      position: _clipboardGetAssociatedNotePosition(document),
      text: (document.name || document.documentName) + " Notes",
    }),
  ]);
  beforePin(target);
  if (!pin?.id) throw new Error("The linked handout needs a scene Note.");
  recordCreated(pin);
  await document.setFlag(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG, {
    entryId: entry.id, pageId, noteId: pin.id,
  });
}

async function _clipboardAppendPdfPageToSceneNote(noteDocument, pdfData, writtenPages = new Map(), beforePin) {
  const name = pdfData.name || noteDocument?.text || noteDocument?.name || "Pasted PDF";
  const target = await _clipboardWritePdfPage(noteDocument, noteDocument, pdfData, name, writtenPages);
  beforePin?.(target);
  await noteDocument.update({
    entryId: target.entry.id,
    pageId: target.page.id,
    text: name,
    "texture.src": pdfData.previewSrc || _clipboardGetDefaultNoteIcon(),
  });

  _clipboardLog("info", "Linked a selected scene note to a PDF page", {
    noteId: noteDocument.id,
    entryId: target.entry.id,
    pageId: target.page.id,
    external: Boolean(pdfData.external),
  });
  return target;
}

function _clipboardGetAssociatedTextNoteData(document) {
  const currentValue = document?.getFlag?.(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG) || null;
  if (currentValue) return currentValue;

  return document?.flags?.[CLIPBOARD_IMAGE_LEGACY_MODULE_ID]?.[CLIPBOARD_IMAGE_TEXT_NOTE_FLAG] ||
    document?._source?.flags?.[CLIPBOARD_IMAGE_LEGACY_MODULE_ID]?.[CLIPBOARD_IMAGE_TEXT_NOTE_FLAG] ||
    null;
}

async function _clipboardWriteTextPage(document, link, text, name, writtenPages) {
  const {entry, page} = _clipboardGetSceneNoteEntryAndPage(link);
  // Resolved page objects include their parent identity. A missing or non-text
  // page gets one new text destination per entry. Unlinked pins stay independent.
  const key = page?.type === "text" ? page : entry || document;
  if (writtenPages.has(key)) return writtenPages.get(key);

  let target;
  if (page?.type === "text") {
    await _clipboardAppendTextToPage(page, text);
    target = {entry, page};
  } else if (entry) {
    const [created] = await entry.createEmbeddedDocuments("JournalEntryPage", [
      _clipboardCreateTextPageData(text, CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME),
    ]);
    target = {entry, page: recordCreated(created)};
  } else {
    target = await _clipboardCreateTextJournalEntry(text, name);
  }
  if (!target.entry?.id || !target.page?.id) {
    throw new Error("Failed to create or update a Journal text page.");
  }
  writtenPages.set(key, target);
  return target;
}

async function _clipboardEnsureAssociatedTextPage(document, text, writtenPages = new Map()) {
  const link = _clipboardGetAssociatedTextNoteData(document);
  const name = `${document.name || document.documentName} Notes`;
  const target = await _clipboardWriteTextPage(document, link, text, name, writtenPages);
  return {...target, noteId: link?.noteId || null};
}

async function _clipboardEnsurePlaceableTextNote(document, text, fallbackPosition = null, writtenPages = new Map(), beforePin) {
  const owner = _clipboardCaptureCanvasOwner();
  const position = _clipboardGetAssociatedNotePosition(document, fallbackPosition);
  const label = `${document.name || document.documentName} Notes`;
  const {entry, page, noteId} = await _clipboardEnsureAssociatedTextPage(document, text, writtenPages);
  if (!entry || !page || !position) {
    throw new Error("Failed to create or update a note journal for the selected placeable");
  }

  if (!_clipboardIsCurrentCanvasContext(owner)) {
    throw new Error("The Journal was updated, but the Scene or selection changed before the Note could be saved.");
  }
  beforePin?.({entry, page});
  const existingNote = noteId ? canvas.scene?.notes?.get?.(noteId) : null;
  let note = existingNote;
  if (existingNote?.entryId === entry.id && existingNote.pageId === page.id) {
    // Legacy associations still need their flag migrated.
    if (document.getFlag?.(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG)) return true;
  } else if (existingNote) {
    await existingNote.update({
      x: position.x,
      y: position.y,
      text: label,
      entryId: entry.id,
      pageId: page.id,
    });
  } else {
    const createdNotes = await canvas.scene.createEmbeddedDocuments("Note", [
      _clipboardCreateSceneNoteData({
        entryId: entry.id,
        pageId: page.id,
        position,
        text: label,
      }),
    ]);
    note = recordCreated(createdNotes[0]);
  }

  await document.setFlag(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG, {
    entryId: entry.id,
    pageId: page.id,
    noteId: note?.id || null,
  });
  const legacyModule = game?.modules?.get?.(CLIPBOARD_IMAGE_LEGACY_MODULE_ID);
  if (
    typeof document?.unsetFlag === "function" &&
    legacyModule?.active
  ) {
    try {
      await document.unsetFlag(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG);
    } catch (error) {
      _clipboardLog("debug", "Unable to clear the legacy note flag scope after migration.", {
        documentName: document.documentName,
        documentId: document.id,
        legacyModuleId: CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
        error: error instanceof Error ? error.message : `${error}`,
      });
    }
  }

  _clipboardLog("info", "Created or updated a placeable text note", {
    documentName: document.documentName,
    documentId: document.id,
    entryId: entry.id,
    pageId: page.id,
    noteId: note?.id || null,
    position,
  });
  return true;
}

function _clipboardGetSceneNoteEntryAndPage(noteDocument) {
  const entry = noteDocument?.entryId ? game.journal?.get?.(noteDocument.entryId) : null;
  const page = noteDocument?.pageId ? entry?.pages?.get?.(noteDocument.pageId) : null;
  return {entry, page};
}

async function _clipboardEnsureSceneNoteTextPage(noteDocument, text, writtenPages = new Map(), beforePin) {
  const name = noteDocument.text || noteDocument.name || `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${_clipboardGetTextPreview(text)}`;
  const {page} = _clipboardGetSceneNoteEntryAndPage(noteDocument);
  const target = await _clipboardWriteTextPage(noteDocument, noteDocument, text, name, writtenPages);
  // Appending to the original text page never needs to change its pin.
  if (page === target.page) return target;
  beforePin?.(target);
  if (!noteDocument.entryId) {
    await noteDocument.update({entryId: target.entry.id, pageId: target.page.id, text: name});
  } else if (noteDocument.pageId !== target.page.id) {
    await noteDocument.update({pageId: target.page.id});
  }
  return target;
}

async function _clipboardAppendTextToSceneNote(noteDocument, text, writtenPages, beforePin) {
  const {entry, page} = await _clipboardEnsureSceneNoteTextPage(noteDocument, text, writtenPages, beforePin);
  _clipboardLog("info", "Created or updated text for a selected scene note", {
    noteId: noteDocument?.id || null,
    entryId: entry.id,
    pageId: page.id,
  });
  return true;
}

async function _clipboardCreateStandaloneTextNote(text, context) {
  const position = context.mousePos;
  if (!position) return false;

  canvas?.notes?.activate?.();
  const preview = _clipboardGetTextPreview(text);
  const {entry, page} = await _clipboardCreateTextJournalEntry(text, `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${preview}`);
  if (!_clipboardIsCurrentCanvasContext(context, {checkSelection: false})) {
    throw new Error("The Journal was created, but the Scene or Level changed before the Note could be saved.");
  }
  const notes = await canvas.scene.createEmbeddedDocuments("Note", [
    _clipboardCreateSceneNoteData({
      entryId: entry.id,
      pageId: page.id,
      position,
      text: preview,
    }),
  ]);
  recordCreated(notes);

  _clipboardLog("info", "Created standalone text note", {
    entryId: entry.id,
    pageId: page.id,
    position,
    preview,
  });
  return true;
}

async function _clipboardCreateStandalonePdfNote(pdfData, context) {
  const position = context.mousePos;
  if (!position) return false;

  canvas?.notes?.activate?.();
  const {entry, page} = await _clipboardCreatePdfJournalEntry(pdfData);
  if (!entry || !page) throw new Error("Failed to create a PDF journal page");

  if (!_clipboardIsCurrentCanvasContext(context, {checkSelection: false})) {
    throw new Error("The Journal was created, but the Scene or Level changed before the Note could be saved.");
  }
  const notes = await canvas.scene.createEmbeddedDocuments("Note", [
    _clipboardCreatePdfSceneNoteData({
      entryId: entry.id,
      pageId: page.id,
      position,
      text: pdfData.name,
      previewSrc: pdfData.previewSrc,
    }),
  ]);
  recordCreated(notes);

  _clipboardLog("info", "Created standalone PDF note", {
    entryId: entry.id,
    pageId: page.id,
    position,
    external: Boolean(pdfData.external),
  });
  return {
    entry,
    page,
  };
}

module.exports = {
  _clipboardCreateTextJournalEntry,
  _clipboardGetDocumentOwnershipLevel,
  _clipboardCreateSharedJournalOwnership,
  _clipboardMergeSharedJournalOwnership,
  _clipboardEnsureSharedJournalOwnership,
  _clipboardCreatePdfPageData,
  _clipboardGetJournalPageUuid,
  _clipboardCreatePdfJournalEntry,
  _clipboardCreatePdfSceneNoteData,
  _clipboardAppendTextToPage,
  _clipboardGetAssociatedTextNoteData,
  _clipboardEnsureAssociatedTextPage,
  _clipboardEnsurePlaceableTextNote,
  _clipboardGetSceneNoteEntryAndPage,
  _clipboardEnsureSceneNoteTextPage,
  _clipboardAppendTextToSceneNote,
  _clipboardCreateStandaloneTextNote,
  _clipboardAppendPdfPageToSceneNote,
  _clipboardAttachPlaceablePdf,
  _clipboardCreateStandalonePdfNote,
};
