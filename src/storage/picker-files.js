const {_clipboardGetFilenameExtension, _clipboardGetFileExtension,
  _clipboardNormalizeMimeType} = require("../media");
const {readBytes, rejectedAttachment, verifyLocalFile} = require("./media-response");
const {bounded, check, checkBatch, checkOutput, limits} = require("./budgets");
const {prepareVisualFile} = require("../paste/svg");
const {artifactKind, markDerivative} = require("./artifacts");

// A broad "any" picker can accept ordinary media, but a model, data file,
// compressed texture or font needs the matching filter to establish intent.
function pickerKind(file, picker) {
  if (!file?.size || /[\\/:?#\p{Cc}]/u.test(file.name || "")) return null;
  if (require("./photo-formats").photoFormat(file)) {
    return pickerKind({name: "still.png", type: "image/png", size: file.size}, picker);
  }
  const ext = _clipboardGetFilenameExtension(file.name) || _clipboardGetFileExtension(file);
  const categories = CONST.FILE_CATEGORIES;
  if (!categories || !Object.hasOwn(CONST.UPLOADABLE_FILE_EXTENSIONS || {}, ext) ||
      !picker.extensions.includes("." + ext)) return null;
  const has = key => Object.hasOwn(categories[key] || {}, ext);
  const type = picker.type;
  if (has("IMAGE") && ["any", "image", "imagevideo", "texture"].includes(type)) return "media";
  if (has("AUDIO") && (type === "audio" || (type === "any" &&
      (!has("VIDEO") || file.type.startsWith("audio/"))))) return "audio";
  if (has("VIDEO") && ["any", "video", "imagevideo", "texture"].includes(type)) return "media";
  if (has("TEXT") && ext === "pdf" && ["text", "any"].includes(type)) return "PDF";
  if (type === "texture" && has("TEXTURE") && ["basis", "ktx2"].includes(ext)) return "texture";
  if (type === "text" && has("TEXT") && ["csv", "tsv", "txt", "md", "json", "xml"].includes(ext)) return "text";
  if (type === "graphics" && has("GRAPHICS") && ["glb", "obj"].includes(ext)) return "graphics";
  if (type === "font" && has("FONT") && ["otf", "ttf", "woff", "woff2"].includes(ext)) return "font";
  return null;
}

// Validate a standalone glTF 2 container without loading a model, resolving
// dependencies or giving a renderer access to any referenced URL.
function checkGlb(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const uint = offset => view.getUint32(offset, true);
  const end = 20 + uint(12);
  if (uint(0) !== 0x46546c67 || uint(4) !== 2 || uint(8) !== bytes.length ||
      uint(16) !== 0x4e4f534a || end > bytes.length || end % 4) throw rejectedAttachment();
  const model = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes.subarray(20, end)));
  const bin = end < bytes.length ? uint(end) : 0;
  if (model.asset?.version !== "2.0" || model.extensionsUsed?.length ||
      (end !== bytes.length && (end + 8 + bin !== bytes.length || uint(end + 4) !== 0x004e4942 || bin % 4)) ||
      (model.buffers || []).length > 1 ||
      (model.buffers || []).some(buffer => buffer.uri != null || !(buffer.byteLength > 0 && buffer.byteLength <= bin)) ||
      (model.images || []).some(image => image.uri != null || !model.bufferViews?.[image.bufferView])) {
    throw rejectedAttachment();
  }
}

async function validateSpecialist(file, kind, ext) {
  const mime = _clipboardNormalizeMimeType(file.type);
  const expected = CONST.FILE_CATEGORIES[kind.toUpperCase()][ext];
  const aliases = kind === "text" ? ["text/plain", ...(ext === "xml" ? ["text/xml"] : [])] : [];
  if (!["", "application/octet-stream", expected, ...aliases].includes(mime)) throw rejectedAttachment();
  const cap = Math.min(32 * 1024 * 1024, limits().memory);
  check(file.size * (kind === "font" ? 2 : 4), cap, "picker validation memory");
  const bytes = await readBytes(file);
  if (kind === "font") {
    const magic = {otf: "OTTO", ttf: "\0\x01\0\0", woff: "wOFF", woff2: "wOF2"};
    if (String.fromCharCode(...bytes.subarray(0, 4)) !== magic[ext]) throw rejectedAttachment();
    if (ext.startsWith("woff")) {
      const view = new DataView(bytes.buffer);
      if (view.getUint32(8) !== bytes.length) throw rejectedAttachment();
      check(view.getUint32(16), cap, "expanded font bytes");
    }
    await new FontFace("PasteEaterValidation", bytes).load();
  } else if (ext === "glb") checkGlb(bytes);
  else {
    const text = new TextDecoder("utf-8", {fatal: true}).decode(bytes);
    if (!text.trim() || /[\p{Cc}]/u.test(text.replace(/[\t\r\n]/g, "")) ||
        /<\s*(?:!doctype|html|script|svg|iframe|\?xml-stylesheet)\b/i.test(text)) throw rejectedAttachment();
    if (ext === "json") JSON.parse(text);
    if (ext === "xml" && new DOMParser().parseFromString(text, "application/xml").querySelector("parsererror")) {
      throw rejectedAttachment();
    }
    if (ext === "obj" && (!/^v\s+[-+.\d]/m.test(text) || !/^f\s+\d/m.test(text) ||
        /^\s*(?:mtllib|call|csh|maplib)\b/im.test(text))) throw rejectedAttachment();
  }
  return new File([file], file.name, {type: expected});
}

async function preparePickerFile(file, kind, destination) {
  checkBatch([file]);
  let output;
  if (kind === "media") {
    output = await prepareVisualFile(file);
    if (!output) return null;
  } else if (["texture", "audio", "PDF"].includes(kind)) output = await verifyLocalFile(file, kind);
  else output = await bounded(() => validateSpecialist(file, kind, _clipboardGetFilenameExtension(file.name)));
  if (destination) {
    output = await require("./upload-policy").prepareUpload(output, destination,
      {field: "picker", original: file, picker: true, family: kind === "media" ? undefined : kind.toLowerCase()});
  }
  if (kind === "media") output = await require("./upload-policy").finalUploadBlob(output);
  checkOutput(output);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, "0")).join("");
  const selected = new File([output], "paste-" + id + "." + _clipboardGetFileExtension(output), {type: output.type});
  return artifactKind(output) === "derivative" ? markDerivative(selected) : selected;
}

module.exports = {pickerKind, preparePickerFile};
