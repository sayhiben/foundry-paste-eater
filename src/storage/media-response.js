const {bounded, checkBatch, checkDimensions, checkDuration, limits} = require("./budgets");
const {preflightImage, checkPdfPages} = require("./preflight");
const {inspectSvg} = require("./svg");
const {checkFormat, textureExtension} = require("./media-capabilities");
const {validateTexture} = require("./textures");
const {_clipboardHasCoreFileUploadPermissions} = require("./permissions");
const {
  _clipboardNormalizeMimeType,
  _clipboardGetMimeTypeFromFilename,
  _clipboardIsMediaFileCandidate,
  _clipboardIsAudioMimeType,
  _clipboardIsMediaMimeType,
  _clipboardIsPdfMimeType,
  _clipboardLoadImageDimensions,
} = require("../media");

async function readBytes(blob) {
  if (blob.arrayBuffer) return new Uint8Array(await blob.arrayBuffer());
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(/** @type {ArrayBuffer} */ (reader.result)));
    reader.onerror = () => reject(reader.error || new Error("Could not read the downloaded file."));
    reader.readAsArrayBuffer(blob);
  });
}

// Match the container independently of the URL and server's filename.
function identifyContainer(bytes) {
  const prefix = String.fromCharCode(...bytes);
  const at = (offset, marker) => prefix.startsWith(marker, offset);
  if (at(0, "\x89PNG\r\n\x1a\n")) return ["image/png", "image/apng"];
  if (at(0, "\xff\xd8\xff")) return ["image/jpeg"];
  if (/^GIF8[79]a/.test(prefix)) return ["image/gif"];
  if (at(0, "RIFF") && at(8, "WEBP")) return ["image/webp"];
  if (at(0, "BM")) return ["image/bmp"];
  if (at(0, "\0\0\x01\0")) return ["image/x-icon"];
  if (at(0, "II*\0") || at(0, "MM\0*")) return ["image/tiff"];
  if (/^(?:\xef\xbb\xbf)?\s*(?:(?:<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE svg[^>]*>)\s*)*<svg[\s>]/i.test(prefix)) return ["image/svg+xml"];
  if (at(4, "ftyp")) {
    if (/avif|avis/.test(prefix.slice(8, 56))) return ["image/avif"];
    return ["video/mp4", "audio/mp4"];
  }
  if (at(0, "\x1aE\xdf\xa3") && prefix.includes("webm")) return ["video/webm", "audio/webm"];
  if (at(0, "\0\0\x01\xba") || at(0, "\0\0\x01\xb3")) return ["video/mpeg"];
  if (at(0, "%PDF-")) return ["application/pdf"];
  if (at(0, "RIFF") && at(8, "WAVE")) return ["audio/wav"];
  if (at(0, "OggS")) return ["audio/ogg", "audio/opus", "video/ogg"];
  if (at(0, "fLaC")) return ["audio/flac"];
  if (at(0, "MThd")) return ["audio/midi"];
  if (at(0, "ID3")) return ["audio/mpeg", "audio/aac"];
  if (bytes[0] === 255 && (bytes[1] & 0xe0) === 0xe0) return [(bytes[1] & 6) ? "audio/mpeg" : "audio/aac"];
  return [];
}

function canonicalType(raw) {
  const type = _clipboardNormalizeMimeType(raw);
  if (!type || type === "application/octet-stream" || type === "binary/octet-stream") return "";
  return ({
    "image/jpg": "image/jpeg", "image/vnd.microsoft.icon": "image/x-icon",
    "audio/x-wav": "audio/wav", "audio/wave": "audio/wav", "audio/x-flac": "audio/flac",
    "audio/mp3": "audio/mpeg", "audio/x-midi": "audio/midi", "audio/mid": "audio/midi",
    "audio/x-m4a": "audio/mp4", "audio/m4a": "audio/mp4", "application/x-pdf": "application/pdf",
    "video/x-m4v": "video/mp4", "application/ogg": "audio/ogg",
  })[type] || type;
}

async function checkPlayback(url, type) {
  const element = document.createElement("video");
  element.preload = "metadata";
  element.muted = true;
  let timer;
  try {
    await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Timed out reading media tracks.")), Math.min(15000, limits().timeoutMs));
      // Reject oversized tracks before asking the browser for the first frame.
      element.onloadedmetadata = () => {
        try {
          checkDuration(element.duration);
          if (element.videoWidth || element.videoHeight) checkDimensions(element.videoWidth, element.videoHeight);
          element.preload = "auto";
        } catch (error) {
          reject(error);
        }
      };
      // Metadata alone can be readable even when a codec is unavailable.
      element.onloadeddata = resolve;
      element.onerror = () => reject(new Error("Cannot play this media. Export it in a supported format."));
      element.src = url;
    });
    const video = Boolean(element.videoWidth && element.videoHeight);
    checkDuration(element.duration);
    if (video) checkDimensions(element.videoWidth, element.videoHeight);
    if (type.endsWith("/webm")) return video ? "video/webm" : "audio/webm";
    if (video !== type.startsWith("video/")) throw new Error("The downloaded tracks do not match the media type.");
    return type;
  } finally {
    clearTimeout(timer);
    element.onloadedmetadata = element.onloadeddata = element.onerror = null;
    element.removeAttribute("src");
    element.load();
  }
}

// PDF and MIDI have no media-element decode step. Check the file structure
// before storage without rendering pages or playing tracks.
async function hasPdfIndex(blob, prefix) {
  if (!/^%PDF-\d\.\d[\r\n]/.test(String.fromCharCode(...prefix))) return false;
  const tail = String.fromCharCode(...await readBytes(blob.slice(-1024)));
  const match = /\bstartxref\s+(\d+)\s+%%EOF\s*$/.exec(tail);
  if (!match) return false;
  const offset = Number(match[1]);
  if (offset < 9 || offset >= blob.size - match[0].length) return false;
  // startxref points at a classic table or a cross-reference stream object.
  const index = String.fromCharCode(...await readBytes(blob.slice(offset, offset + 4096)));
  return /^xref\s+\d+\s+[1-9]\d*\s+\d{10}\s+\d{5}\s+[nf]\b/.test(index) ||
    (/^\d+\s+\d+\s+obj\s*<</.test(index) && /\/Type\s*\/XRef\b/.test(index.split("stream", 1)[0]));
}

function hasMidiTracks(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 14 || view.getUint32(4) < 6 || view.getUint16(8) > 2 || !view.getUint16(12)) return false;
  const count = view.getUint16(10);
  if (!count || (view.getUint16(8) === 0 && count !== 1)) return false;
  let offset = 8 + view.getUint32(4);
  let tracks = 0;
  while (offset + 8 <= bytes.length) {
    const track = view.getUint32(offset) === 0x4d54726b; // MTrk
    const length = view.getUint32(offset + 4);
    offset += 8 + length;
    if (offset > bytes.length) return false;
    if (!track) continue;
    // Each complete track ends in an End of Track meta event.
    if (length < 4 || bytes[offset - 3] !== 0xff || bytes[offset - 2] !== 0x2f || bytes[offset - 1] !== 0) return false;
    tracks++;
  }
  return tracks === count && offset === bytes.length;
}

async function validateDownload(blob, declared, expected) {
  checkBatch([blob]);
  const prefix = await readBytes(blob.slice(0, 4096));
  const types = identifyContainer(prefix);
  const header = canonicalType(declared);
  const body = canonicalType(blob.type);
  const type = header || body || types.find(t => expected === "audio" && _clipboardIsAudioMimeType(t)) || types[0];
  if (!type || !types.includes(type) || (body && body !== type)) {
    throw new Error("The download is not supported media or its contents disagree with its type. Check the direct file link.");
  }
  if (_clipboardIsPdfMimeType(type)) {
    if (!await hasPdfIndex(blob, prefix)) throw new Error("The downloaded PDF is incomplete.");
    await checkPdfPages(blob, readBytes);
    return type;
  }
  if (type === "audio/midi") {
    checkDuration(NaN);
    if (!hasMidiTracks(blob.size > prefix.length ? await readBytes(blob) : prefix)) {
      throw new Error("The downloaded MIDI file is incomplete.");
    }
    return type;
  }
  if (type === "image/svg+xml") {
    const {width, height} = await inspectSvg(blob, readBytes);
    checkDimensions(width, height);
  } else if (type.startsWith("image/")) await preflightImage(blob, type, prefix, readBytes);
  const url = URL.createObjectURL(blob.slice(0, blob.size, type));
  try {
    if (type.startsWith("image/")) {
      const {width, height} = await bounded(() => _clipboardLoadImageDimensions(url));
      checkDimensions(width, height);
      return type;
    }
    return await checkPlayback(url, type);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function acceptsType(expected, type) {
  if (expected === "audio") return _clipboardIsAudioMimeType(type);
  if (expected === "PDF") return _clipboardIsPdfMimeType(type);
  return _clipboardIsMediaMimeType(type);
}

// A File is immutable. Reuse the result for this exact object from download
// through target checks and storage, never for a matching name or MIME.
const verifiedFiles = new WeakSet();

function rememberVerified(file) {
  verifiedFiles.add(file);
  return file;
}

function rejectedAttachment(message = "This attachment is unreadable or its contents disagree with its format. Export a supported image, video, PDF or recording and try again.") {
  return Object.assign(new Error(message), {clipboardFileRejected: true});
}

async function verifyLocalFile(file, expected = "media") {
  if (!_clipboardHasCoreFileUploadPermissions()) throw rejectedAttachment("You need file browse and upload permissions. Ask your GM before trying again.");
  checkBatch([file]);
  if (expected === "texture") {
    checkFormat({blob: file}, expected);
    const extension = textureExtension({blob: file});
    const type = extension === "ktx2" ? "image/ktx2" : "application/octet-stream";
    if (!file.size || /[\\/:?#\p{Cc}]/u.test(file.name) || (canonicalType(file.type) && canonicalType(file.type) !== type)) {
      throw rejectedAttachment();
    }
    if (!verifiedFiles.has(file)) {
      try {
        await bounded(async () => validateTexture(file, await readBytes(file.slice(0, 4096)), extension, readBytes));
      } catch (error) {
        if (error?.clipboardBudget) throw error;
        throw rejectedAttachment("Export a self-contained 2D texture or choose PNG instead.");
      }
    }
    return rememberVerified(file.type === type ? file : new File([file], file.name, {type}));
  }
  if (!_clipboardIsMediaFileCandidate(file)) throw rejectedAttachment();
  checkFormat({blob: file}, expected);
  if (/codecs\s*=/i.test(file.type) && !document.createElement("video").canPlayType(file.type)) throw rejectedAttachment();
  const hint = canonicalType(file.type) || _clipboardGetMimeTypeFromFilename(file.name);
  let type;
  try {
    type = verifiedFiles.has(file) ? hint : await validateDownload(file, hint, expected);
  } catch (error) {
    if (error?.clipboardFileRejected) throw error;
    // Do not expose filenames, paths, parser errors or device-specific details.
    throw rejectedAttachment();
  }
  if (!acceptsType(expected, type) || type !== hint) throw rejectedAttachment();
  const typed = canonicalType(file.type) ? file : new File([file], file.name, {type});
  return rememberVerified(typed);
}

module.exports = {canonicalType, validateDownload, acceptsType, rememberVerified, verifyLocalFile, rejectedAttachment, readBytes};
