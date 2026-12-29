const {_clipboardCanReplaceDocument} = require("../context");
const {_clipboardSettingEnabled, _clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText, explainPasteRule} = require("../settings");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage");
const {_clipboardGetAssociatedTextNoteData, _clipboardAttachPlaceablePdf, _clipboardAppendPdfPageToSceneNote,
  _clipboardEnsurePlaceableTextNote, _clipboardAppendTextToSceneNote} = require("../notes");
const {_clipboardCheckTextDestination, _clipboardApplyJournalSelection, _clipboardJournalSelectionGuard} = require("./journal-targets");
const {checkHandoutTarget, _clipboardGetEligiblePdfSceneNoteDocuments, _clipboardResolvePdfResource} = require("./pdf-workflows");
const {_clipboardResolveAudioResource} = require("./audio-workflows");
const {_clipboardHandleImageBlob} = require("./canvas-media");

const kinds = {
  Token: ["image", "video", "text", "pdf"],
  Tile: ["image", "video", "text", "pdf"],
  Note: ["image", "text", "pdf"],
  AmbientSound: ["audio"],
  Drawing: ["image"],
  Wall: ["image"],
};

function allowed(doc, kind) {
  const type = doc.documentName;
  if (!kinds[type]?.includes(kind) || !_clipboardSettingEnabled("enable-scene-paste-tool") ||
      (!game.user.isGM && (game.paused || !_clipboardSettingEnabled("allow-non-gm-scene-controls"))) ||
      (kind !== "text" && !_clipboardHasCoreFileUploadPermissions())) return false;
  const target = type === "AmbientSound" ? "canvas" : ["Drawing", "Wall"].includes(type) ? "field" : type;
  if (explainPasteRule(target, kind).action === "native") return false;
  if (kind === "text" || kind === "pdf") return _clipboardCanUseCanvasText();
  if (target === "field" || target === "canvas") return _clipboardCanUseCanvasMedia();
  return _clipboardCanReplaceDocument(type, doc);
}

function eligible(doc) {
  return doc && Object.hasOwn(kinds, doc.documentName) && doc.parent === canvas.scene &&
    !doc.locked && !doc.hidden && doc.visible !== false && doc.viewed &&
    (doc.documentName !== "Wall" || (doc.door > 0 && doc.animation?.type)) &&
    doc.canUserModify?.(game.user, "update", {}) && kinds[doc.documentName].some(kind => allowed(doc, kind));
}

// Capture the handout destination at review time. Confirmation applies to
// this one link and its audience, including if a different Note is selected.
function handout(doc, {kind, text, blob}, check) {
  const note = doc.documentName === "Note";
  const pdf = kind === "pdf";
  const link = note ? doc : _clipboardGetAssociatedTextNoteData(doc);
  const checkDestination = !pdf ? _clipboardCheckTextDestination : note
    ? target => _clipboardGetEligiblePdfSceneNoteDocuments([target]) : checkHandoutTarget;
  const guard = _clipboardJournalSelectionGuard([doc], target => {
    check();
    checkDestination(target);
  });
  guard();
  const scope = link?.entryId ? "Use the linked Journal and keep its readers." :
    pdf ? "Create a Journal with Observer access for all Players, including future pages." : "Create a new Journal.";
  const effect = note ? (pdf ? "Link this Note to the PDF page." : "Append to this Note’s Journal.") :
    "Use or create this object’s linked Note.";
  return {
    message: scope + " " + effect,
    async run() {
      guard();
      const access = pdf && require("./journal-access").linkedJournalAccess([doc]);
      const resource = pdf && await _clipboardResolvePdfResource({blob}, {beforeUpload: guard, preview: false, access});
      if (pdf) access?.checkAccess();
      if (pdf && !resource?.src) return false;
      return _clipboardApplyJournalSelection([doc], guard, (target, pages, beforePin) => {
        if (pdf) return note ? _clipboardAppendPdfPageToSceneNote(target, resource, pages, beforePin)
          : _clipboardAttachPlaceablePdf(target, resource, pages, beforePin);
        return note ? _clipboardAppendTextToSceneNote(target, text, pages, beforePin)
          : _clipboardEnsurePlaceableTextNote(target, text, null, pages, beforePin);
      }, {uploaded: pdf});
    },
  };
}

function prepareRowPaste(doc, current, content) {
  const kind = content?.kind;
  const rowCurrent = () => current() && allowed(doc, kind);
  if (!rowCurrent()) return;
  const check = () => {
    if (!rowCurrent()) throw new Error("The Placeables row or its permissions changed. Choose it again.");
  };
  if (kind === "text" || kind === "pdf") return handout(doc, content, check);
  if (kind === "audio") {
    return {
      message: "Replace the recording only. Keep the sound’s position and playback settings.",
      async run() {
        check();
        const audio = await _clipboardResolveAudioResource({blob: content.blob}, {beforeUpload: check});
        check();
        if (!audio?.src) return false;
        await doc.update({path: audio.src});
        return true;
      },
    };
  }
  // Pin this document directly. Never call the selection resolver, activate a
  // layer, or provide a fallback create strategy or mouse position.
  const context = {
    rowCurrent, requireCanvasFocus: false, pasteAction: "local",
    replacementTarget: {documentName: doc.documentName, documents: [doc], requestedCount: 1},
  };
  return {
    message: "Replace only this " + doc.documentName + "’s artwork in the current Scene.",
    run: framed => _clipboardHandleImageBlob(content.blob, {context, framed}),
  };
}

module.exports = {eligible, prepareRowPaste};
