const {
  _clipboardGetFilenameExtension, _clipboardGetFilenameFromUrl, _clipboardGetFileExtension,
  _clipboardGetAudioExtensionFromMimeType, _clipboardNormalizeMimeType, _clipboardIsPdfMimeType,
} = require("../media");
const {
  CLIPBOARD_IMAGE_IMAGE_EXTENSIONS: images, CLIPBOARD_IMAGE_VIDEO_EXTENSIONS: videos,
  CLIPBOARD_IMAGE_AUDIO_EXTENSIONS: sounds,
} = require("../constants");
const {textureDecoder} = require("./textures");

function includesExtension(list, extension) {
  if (!list) return true;
  return Array.isArray(list) ? list.includes(extension) : Object.hasOwn(list, extension);
}

function allowed(category, extension) {
  const extensions = CONST.FILE_CATEGORIES?.[category] ?? CONST[category + "_FILE_EXTENSIONS"];
  if (!extensions && ["ico", "mpeg", "mpg"].includes(extension)) return false;
  return includesExtension(extensions, extension);
}

function textureExtension({blob = null, url = null}) {
  const extension = _clipboardGetFilenameExtension(blob?.name || (url && _clipboardGetFilenameFromUrl(url)));
  return ["ktx2", "basis"].includes(extension) ? extension : null;
}

// Use the effective output name. An untyped URL can still be an ordinary
// link, so recheck its actual type after content and decoder verification.
function compatibleFormat({blob, url = null}, expected = "media", target = null) {
  if (require("./photo-formats").photoFormat(blob)) {
    return compatibleFormat({blob: {type: "image/png", name: "still.png"}}, expected, target);
  }
  const inline = url?.match(/^data:([^;,]+)/i);
  const source = blob || (inline && {type: inline[1]});
  const mime = _clipboardNormalizeMimeType(source?.type);
  let extension = source ? _clipboardGetFileExtension(source) : _clipboardGetFilenameExtension(_clipboardGetFilenameFromUrl(url));
  if (mime.startsWith("audio/")) {
    if (expected !== "audio") return false;
    extension = _clipboardGetAudioExtensionFromMimeType(mime);
  }
  if (_clipboardIsPdfMimeType(mime)) extension = "pdf";
  if (extension === "tif") extension = "tiff";
  if (extension === "midi") extension = "mid";
  const compressed = textureExtension({blob, url});
  if (compressed || expected === "texture") {
    return Boolean(compressed && expected === "texture" && (!target || target.pickerType === "texture") &&
      CONST.FILE_CATEGORIES?.TEXTURE && allowed("TEXTURE", compressed) &&
      includesExtension(CONST.UPLOADABLE_FILE_EXTENSIONS, compressed) && textureDecoder(compressed));
  }
  if (!source && !images.has(extension) && !videos.has(extension) && !sounds.has(extension) && extension !== "pdf") {
    return !/^(?:woff2?|ttf|otf|fbx|glb|gltf|obj|stl|mtl|usdz|json|xml|csv|mov|mkv|avi|3gp|heic|heif|psd|jxl|raw|dng|arw|cr[23]|nef|orf|raf|rw2)$/.test(extension);
  }

  const kind = extension === "pdf" ? "PDF" : sounds.has(extension) && (extension !== "webm" || expected === "audio")
    ? "audio" : images.has(extension) ? "image" : videos.has(extension) ? "video" : null;
  if (!kind || (expected === "media" ? !["image", "video"].includes(kind) : kind !== expected)) return false;
  if (!allowed(kind === "PDF" ? "TEXT" : kind.toUpperCase(), extension)) return false;
  if (target && (!target.mediaKinds.includes(kind) || (target.pickerType === "texture" && !allowed("TEXTURE", extension)))) return false;
  // The SVG policy independently checks both possible output names.
  return extension === "svg" || includesExtension(CONST.UPLOADABLE_FILE_EXTENSIONS, extension);
}

function checkFormat(input, expected = "media", target = null) {
  if (!compatibleFormat(input, expected, target)) {
    throw Object.assign(new Error("Choose a file supported by this Foundry picker. Export an image as PNG, a video as WebM, a recording as WAV or a document as PDF."), {clipboardFileRejected: true});
  }
}

module.exports = {compatibleFormat, checkFormat, textureExtension};
