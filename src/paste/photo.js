const {bounded, check, checkBatch, checkDimensions, checkOutput, limits} = require("../storage/budgets");
const {canonicalType, readBytes, rejectedAttachment, verifyLocalFile} = require("../storage/media-response");
const {compatibleFormat} = require("../storage/media-capabilities");
const {photoFormat, pairedStill} = require("../storage/photo-formats");
const {psdComposite} = require("../storage/psd");
const {markDerivative} = require("../storage/artifacts");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage/permissions");
const {orientedBitmap} = require("../storage/optimize");
const {withDialogFocus} = require("../ui/dialog-focus");

function exportStill() {
  return rejectedAttachment("Open the original locally in Photos or your artwork editor. Export a smaller, flattened PNG or SDR JPEG without location data and paste it here.");
}

// A native HEIF decoder is optional. Require a still container and bounded
// spatial extents in its item properties before giving it to the browser.
function checkHeif(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 24 || v.getUint32(4) !== 0x66747970 ||
      !["heic", "heix", "mif1"].includes(String.fromCharCode(...bytes.subarray(8, 12)))) throw exportStill();
  let found = false;
  function boxes(start, end, depth) {
    for (let i = start; i < end;) {
      if (i + 8 > end) throw exportStill();
      const size = v.getUint32(i), key = String.fromCharCode(...bytes.subarray(i + 4, i + 8));
      if (size < 8 || i + size > end || key === "moov") throw exportStill();
      if (key === ["meta", "iprp", "ipco"][depth]) boxes(i + (depth ? 8 : 12), i + size, depth + 1);
      if (depth === 3 && key === "ispe" && size === 20) {
        checkDimensions(v.getUint32(i + 12), v.getUint32(i + 16));
        found = true;
      }
      i += size;
    }
  }
  boxes(0, bytes.length, 0);
  if (!found) throw exportStill();
}

function needsPreview(bytes, type) {
  if (type === "image/jpeg") {
    // EXIF, XMP, embedded thumbnails, HDR gain maps, comments and trailing
    // motion payloads must never accompany the uploaded pixels.
    if (bytes.at(-2) !== 255 || bytes.at(-1) !== 217) return true;
    for (let i = 0; i + 1 < bytes.length; i++) {
      if (bytes[i] === 255 && ((bytes[i + 1] >= 225 && bytes[i + 1] <= 239) || bytes[i + 1] === 254)) return true;
    }
  }
  if (type === "image/png" || type === "image/webp") {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const webp = type === "image/webp";
    for (let i = webp ? 12 : 8; i + 8 <= bytes.length;) {
      const offset = i + (webp ? 0 : 4);
      const name = String.fromCharCode(...bytes.subarray(offset, offset + 4));
      if (["eXIf", "EXIF", "XMP ", "iTXt", "tEXt", "zTXt", "cICP"].includes(name)) return true;
      const length = v.getUint32(i + (webp ? 4 : 0), webp);
      i += length + (webp ? 8 + length % 2 : 12);
      if (name === "IEND" && i !== bytes.length) return true;
    }
  }
  return false;
}

async function flatten(file, bytes, kind, signal) {
  const canvas = document.createElement("canvas");
  const psd = kind === "psd" && psdComposite(bytes);
  if (kind === "heic") checkHeif(bytes);
  const image = psd || await orientedBitmap(file, file.type, signal);
  try {
    signal.throwIfAborted();
    const {width, height} = image;
    checkDimensions(width, height);
    check(bytes.length + width * height * 12, limits().memory, "photo working memory");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", {alpha: true, colorSpace: "srgb"});
    if (psd) ctx.putImageData(new ImageData(image.data, width, height), 0, 0);
    else ctx.drawImage(image, 0, 0);
    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (png?.type !== "image/png" || !png.size) throw exportStill();
    checkOutput(png);
    return new File([png], "still.png", {type: "image/png"});
  } finally {
    image.close?.();
    canvas.width = canvas.height = 0;
  }
}

async function approve(file, kind, paired) {
  const url = URL.createObjectURL(file);
  try {
    const explanation = (paired ? "Only the still is selected. " : "") +
      (kind === "psd" ? "This uses the merged artwork. " : "") +
      "Check the orientation and colors. HDR may look different. Only these PNG pixels will be used, without source metadata, layers or motion.";
    return await withDialogFocus(trackFocus => foundry.applications.api.DialogV2.confirm({
      window: {title: "Review still image"}, defaultYes: false, rejectClose: false,
      yes: {label: "Use still"}, no: {label: "Cancel"},
      content: '<img style="display:block;max-height:45vh;max-width:100%;margin:auto" alt="Local still preview">' +
        "<p>" + explanation + "</p>",
      render(event, dialog) {
        trackFocus(event, dialog);
        // Foundry removes blob URLs from the dialog's HTML during sanitization.
        dialog.element.querySelector('img[alt="Local still preview"]').src = url;
      },
    }));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function photoOrOriginal(file, allowPrompt) {
  const kind = photoFormat(file);
  const paired = pairedStill(file);
  const original = kind ? file : await verifyLocalFile(file);
  const type = canonicalType(original.type);
  if (!kind && !paired && (!["image/jpeg", "image/png", "image/webp"].includes(type) || original.size < 16)) return original;
  if (!_clipboardHasCoreFileUploadPermissions()) throw rejectedAttachment("You need permission to upload files.");
  if (kind === "raw" || kind === "jxl") throw exportStill();
  checkBatch([original]);
  check(original.size, limits().memory, "photo input bytes");
  try {
    const bytes = await bounded(() => readBytes(original));
    if (!kind && !paired && !needsPreview(bytes, type)) return original;
    if (!allowPrompt || !compatibleFormat({blob: {type: "image/png", name: "still.png"}})) throw exportStill();
    const output = await bounded(signal => flatten(original, bytes, kind, signal));
    const verified = markDerivative(await verifyLocalFile(output));
    if (await approve(verified, kind, paired) !== true) return null;
    checkOutput(verified);
    return verified;
  } catch (error) {
    if (error?.clipboardBudget) throw error;
    throw exportStill();
  }
}

module.exports = {photoOrOriginal};
