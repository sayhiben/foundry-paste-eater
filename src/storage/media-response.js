const {
  _clipboardNormalizeMimeType,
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
      timer = setTimeout(() => reject(new Error("Timed out reading media tracks.")), 15000);
      element.onloadedmetadata = resolve;
      element.onerror = () => reject(new Error("Cannot play this media. Export it in a supported format."));
      element.src = url;
    });
    const video = Boolean(element.videoWidth && element.videoHeight);
    if (type.endsWith("/webm")) return video ? "video/webm" : "audio/webm";
    if (video !== type.startsWith("video/")) throw new Error("The downloaded tracks do not match the media type.");
    return type;
  } finally {
    clearTimeout(timer);
    element.onloadedmetadata = element.onerror = null;
    element.removeAttribute("src");
    element.load();
  }
}

async function validateDownload(blob, declared, expected) {
  const types = identifyContainer(await readBytes(blob.slice(0, 4096)));
  const header = canonicalType(declared);
  const body = canonicalType(blob.type);
  const type = header || body || types.find(t => expected === "audio" && _clipboardIsAudioMimeType(t)) || types[0];
  if (!type || !types.includes(type) || (body && body !== type)) {
    throw new Error("The download is not supported media or its contents disagree with its type. Check the direct file link.");
  }
  if (_clipboardIsPdfMimeType(type)) {
    const tail = await readBytes(blob.slice(-1024));
    if (!String.fromCharCode(...tail).includes("%%EOF")) throw new Error("The downloaded PDF is incomplete.");
    return type;
  }
  if (type === "audio/midi") return type;
  const url = URL.createObjectURL(blob.slice(0, blob.size, type));
  try {
    if (type.startsWith("image/")) {
      await _clipboardLoadImageDimensions(url);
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

module.exports = {validateDownload, acceptsType};
