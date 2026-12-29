const {fileChoice} = require("./file-choice");
const {_clipboardGetMediaKind} = require("../media");
const {_clipboardCanUseCanvasMedia} = require("../settings");
const {_clipboardHasCoreFileUploadPermissions, _clipboardGetUploadDestination, _clipboardCreateFolderIfMissing,
  _clipboardUploadBlob, _clipboardUploadAudioBlob, _clipboardUploadPdfBlob} = require("../storage");
const {verifyLocalFile} = require("../storage/media-response");
const {checkOutput} = require("../storage/budgets");
const {prepareVisualFile} = require("./svg");

// Explicit document edits only. Never fetch accompanying HTML, links or other representations.
function documentFile(file) {
  const {kind, input} = fileChoice(file, file.type);
  if (!input || kind === "texture") return null;
  const {blob} = input;
  return {blob, kind: kind === "media" ? _clipboardGetMediaKind({blob, filename: blob.name}) : kind};
}

function canUpload() {
  return _clipboardCanUseCanvasMedia() && _clipboardHasCoreFileUploadPermissions();
}

async function uploadDocumentFile({blob, kind}, current, field = "handout") {
  const uploadContext = ["image", "video"].includes(kind) ? "document-art" : kind;
  const destination = _clipboardGetUploadDestination({uploadContext});
  const valid = () => {
    const now = _clipboardGetUploadDestination({uploadContext});
    return canUpload() && current() && ["source", "target", "bucket"].every(key => destination[key] === now[key]);
  };
  if (!valid()) return null;
  let file = uploadContext === "document-art" ? await prepareVisualFile(blob, {allowPrompt: false})
    : await verifyLocalFile(blob, kind === "pdf" ? "PDF" : "audio");
  if (!file || !valid()) return null;
  file = await require("../storage/upload-policy").prepareUpload(file, destination, {field, original: blob, also: ["pdf", "audio"].includes(kind) ? kind : null});
  if (!valid()) return null;
  checkOutput(file);
  await _clipboardCreateFolderIfMissing(destination);
  if (!valid()) return null;
  const upload = kind === "pdf" ? _clipboardUploadPdfBlob : kind === "audio" ? _clipboardUploadAudioBlob : _clipboardUploadBlob;
  return upload(file, destination);
}

module.exports = {documentFile, canUpload, uploadDocumentFile};
