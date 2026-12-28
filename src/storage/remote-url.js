const {
  _clipboardNormalizeMimeType,
  _clipboardGetMediaKind,
  _clipboardGetFilenameFromUrl,
  _clipboardParseSupportedUrl,
  _clipboardEnsureFilenameExtension,
} = require("../media");
const {validateDownload, acceptsType} = require("./media-response");

function invalidResponse(expected, error, ordinaryLink = false) {
  return Object.assign(error, {
    clipboardPdfUrlNotPdf: expected === "PDF",
    clipboardAudioUrlNotAudio: expected === "audio",
    clipboardOrdinaryLink: ordinaryLink,
  });
}

function permittedSource(url) {
  const parsed = _clipboardParseSupportedUrl(url);
  if (!parsed) return false;
  const {protocol, username, password} = new URL(parsed);
  return !username && !password && (protocol !== "data:" || /^data:(?:image|video|audio|application\/pdf)/i.test(parsed));
}

async function download(url, expected, options) {
  try {
    return await downloadFile(url, expected, options);
  } catch (error) {
    // Only retrieval failures can be handled by returning the URL to chat.
    throw Object.assign(error, {clipboardDownloadFailure: true});
  }
}

async function downloadFile(url, expected, {allowWebmAudio = false, explicitMedia = false} = {}) {
  if (!permittedSource(url)) throw new Error("Use a direct file link without embedded credentials.");
  const ambiguous = !explicitMedia && expected === "media" && !_clipboardGetMediaKind({src: url}) && /^https?:/i.test(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let blob;
  let filename;
  let declared;
  try {
    let response;
    try {
      response = await fetch(url, {
        credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted) throw new Error("The file download timed out. Try a local upload.");
      // Preserve the existing external-reference path only for transport
      // failures. HTTP and content errors must never opt into it.
      throw invalidResponse(expected, new Error(`Failed to download pasted ${expected} URL from the remote host.`), ambiguous);
    }
    if (!response.ok || response.status === 206 || response.headers?.has?.("content-range")) {
      throw new Error(`Failed to download pasted ${expected} URL (${response.status}). Check the file link.`);
    }
    if (response.url && !permittedSource(response.url)) throw new Error("Unsupported file redirect.");
    filename = _clipboardGetFilenameFromUrl(response.url || url);
    declared = _clipboardNormalizeMimeType(response.headers.get("content-type"));
    if (declared.startsWith("text/") || declared === "application/xhtml+xml") {
      throw invalidResponse(expected, new Error("The link returned text instead of supported media. Copy a direct file URL."), ambiguous);
    }
    blob = await response.blob();
  } finally {
    clearTimeout(timer);
  }
  if (!blob.size) throw new Error("The downloaded file is empty.");
  try {
    const type = await validateDownload(blob, declared, expected);
    if (!acceptsType(expected, type) && !(allowWebmAudio && type === "audio/webm")) {
      throw new Error("The downloaded file is incompatible with this target. Choose a matching file.");
    }
    const data = blob.slice(0, blob.size, type);
    const name = _clipboardEnsureFilenameExtension(filename || "pasted_file", data);
    return new File([data], name, {type});
  } catch (error) {
    throw invalidResponse(expected, error);
  }
}

function _clipboardFetchImageUrl(url, options) {
  return download(url, "media", options);
}

function _clipboardFetchPdfUrl(url) {
  return download(url, "PDF");
}

function _clipboardFetchAudioUrl(url) {
  return download(url, "audio");
}

async function _clipboardResolveImageInputBlob(input, options) {
  if (input?.blob || !input?.url) return input?.blob || null;
  return _clipboardFetchImageUrl(input.url, {...options, explicitMedia: Boolean(input.explicitMedia || input.fallbackBlob)});
}

async function _clipboardResolvePdfInputBlob(input) {
  return input?.blob || (input?.url ? _clipboardFetchPdfUrl(input.url) : null);
}

async function _clipboardResolveAudioInputBlob(input) {
  return input?.blob || (input?.url ? _clipboardFetchAudioUrl(input.url) : null);
}

module.exports = {
  _clipboardFetchImageUrl,
  _clipboardResolveImageInputBlob,
  _clipboardFetchPdfUrl,
  _clipboardResolvePdfInputBlob,
  _clipboardFetchAudioUrl,
  _clipboardResolveAudioInputBlob,
};
