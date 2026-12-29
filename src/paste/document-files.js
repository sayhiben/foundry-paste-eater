const {fileChoice} = require("./file-choice");
const {_clipboardGetMediaKind} = require("../media");
const {_clipboardCanUseCanvasMedia} = require("../settings");
const {CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH} = require("../constants");
const {_clipboardHasCoreFileUploadPermissions, _clipboardGetUploadDestination, _clipboardGetUploadPathOrganizationSetting,
  _clipboardCreateFolderIfMissing, _clipboardUploadBlob, _clipboardUploadAudioBlob, _clipboardUploadPdfBlob} = require("../storage");
const {validUploadRoute} = require("../storage/gesture-uploads");
const {verifyLocalFile} = require("../storage/media-response");
const {checkOutput} = require("../storage/budgets");
const {prepareVisualFile} = require("./svg");

// Explicit edits and chosen adapter actions. Never fetch accompanying HTML, links or other representations.
function documentFile(file) {
  const {kind, input} = fileChoice(file, file.type);
  if (!input || kind === "texture") return null;
  const {blob} = input;
  return {blob, kind: kind === "media" ? _clipboardGetMediaKind({blob, filename: blob.name}) : kind};
}

function canUpload() {
  return _clipboardCanUseCanvasMedia() && _clipboardHasCoreFileUploadPermissions();
}

async function uploadDocumentFile({blob, kind, original = blob}, current, field = "handout", route = "", sequence = 0, options) {
  if (!validUploadRoute(route)) return null;
  const access = options?.access;
  const uploadContext = ["image", "video"].includes(kind) ? "document-art" : kind;
  const resolve = () => {
    const folder = _clipboardGetUploadDestination({uploadContext});
    if (route && _clipboardGetUploadPathOrganizationSetting() === CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH) {
      folder.target += "/" + route;
    }
    return folder;
  };
  const destination = resolve();
  const valid = () => {
    access?.checkAccess();
    const now = resolve();
    return canUpload() && current() && ["source", "target", "bucket", "endpoint"].every(key => destination[key] === now[key]);
  };
  if (!valid()) return null;
  let file = uploadContext === "document-art" ? await prepareVisualFile(blob, {allowPrompt: false})
    : await verifyLocalFile(blob, kind === "pdf" ? "PDF" : "audio");
  if (!file || !valid()) return null;
  if (options?.frame === "portrait") {
    if (kind !== "image" || !options.confirm) return null;
    file = await require("../ui/image-framing").frameImage(file, "portrait", {...options, original});
    if (!file || !valid()) return null;
  }
  const also = options?.frame === "portrait" ? "adapter" : ["pdf", "audio"].includes(kind) ? kind : null;
  file = await require("../storage/upload-policy").prepareUpload(file, destination, {field, original, also, ...access});
  if (!valid()) return null;
  checkOutput(file);
  await _clipboardCreateFolderIfMissing(destination);
  if (!valid()) return null;
  const upload = kind === "pdf" ? _clipboardUploadPdfBlob : kind === "audio" ? _clipboardUploadAudioBlob : _clipboardUploadBlob;
  const path = await upload(file, destination, {sequence});
  return valid() ? path : null;
}

module.exports = {documentFile, canUpload, uploadDocumentFile};
