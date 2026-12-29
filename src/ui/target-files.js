const {resolveRegistration} = require("./target-registry");
const {_clipboardGetMediaKind, _clipboardGetAudioKind, _clipboardIsPdfMimeType} = require("../media");
const {_clipboardGetTransferFile, _clipboardReadDataTransferText} = require("../clipboard");
const {_clipboardCanUseCanvasMedia, explainPasteRule} = require("../settings");
const {_clipboardHasPasteConflict, _clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");
const {_clipboardHasCoreFileUploadPermissions, _clipboardGetUploadDestination,
  _clipboardCreateFolderIfMissing, _clipboardUploadBlob} = require("../storage");
const {textureExtension, compatibleFormat} = require("../storage/media-capabilities");
const {verifyLocalFile} = require("../storage/media-response");
const {prepareVisualFile} = require("../paste/svg");

function writable(entry, kind) {
  try {
    return _clipboardCanUseCanvasMedia() && _clipboardHasCoreFileUploadPermissions() &&
      explainPasteRule("field", kind === "texture" ? "image" : kind).action !== "native" &&
      resolveRegistration(entry.element, kind) === entry && entry.canEdit() === true;
  } catch {
    return false;
  }
}

async function applyFile(entry, file, kind, expected) {
  const {element} = entry;
  const original = element.value ?? element.innerHTML;
  const current = () => writable(entry, kind) && (element.value ?? element.innerHTML) === original;
  let applied = false;
  try {
    let blob = expected === "media" ? await prepareVisualFile(file) : await verifyLocalFile(file, expected);
    if (!blob || !current()) return false;
    if (await entry.preview({kind, type: blob.type, size: blob.size}) !== true || !current()) return false;
    const destination = _clipboardGetUploadDestination({uploadContext: "document-art"});
    blob = await require("../storage/upload-policy").prepareUpload(blob, destination, {field: "adapter", original: file});
    if (!current()) return false;
    require("../storage/budgets").checkOutput(blob);
    await _clipboardCreateFolderIfMissing(destination);
    if (!current()) return false;
    const path = await _clipboardUploadBlob(blob, destination, {expected, coerceMedia: expected === "media"});
    if (!current()) return false;
    applied = await entry.apply({kind, path}) !== false;
    return applied;
  } finally {
    if (!applied) await entry.cancel();
  }
}

function pasteRegisteredFile(event, target) {
  const data = event.clipboardData;
  const items = Array.from(data?.items || []).filter(item => item.kind === "file");
  if (Math.max(data?.files?.length || 0, items.length) !== 1 ||
      ["text/plain", "text/uri-list", "text/html"].some(type => _clipboardReadDataTransferText(data, type, null) !== "") ||
      _clipboardHasPasteConflict({respectCopiedObjects: false})) return;
  const file = data.files?.[0] || _clipboardGetTransferFile(items[0]);
  if (!file?.size) return;
  const input = {blob: file, filename: file.name};
  const kind = textureExtension(input) ? "texture" : _clipboardIsPdfMimeType(file.type) ? "pdf" :
    _clipboardGetAudioKind(input) ? "audio" : _clipboardGetMediaKind(input);
  const expected = kind === "pdf" ? "PDF" : ["image", "video"].includes(kind) ? "media" : kind;
  if (!kind || !compatibleFormat(input, expected)) return;
  const entry = resolveRegistration(target, kind, {offer: true});
  if (!entry || !writable(entry, kind)) return;
  event.preventDefault();
  event.stopPropagation();
  void _clipboardExecutePasteWorkflow(() => applyFile(entry, file, kind, expected),
    {respectCopiedObjects: false, privateChat: true});
}

module.exports = {pasteRegisteredFile};
