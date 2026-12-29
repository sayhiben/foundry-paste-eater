const {
  _clipboardNormalizeMimeType,
  _clipboardIsManifestMimeType,
  _clipboardGetMediaKind,
  _clipboardGetFilenameFromUrl,
  _clipboardParseSupportedUrl,
  _clipboardEnsureFilenameExtension,
} = require("../media");
const {validateDownload, acceptsType, rememberVerified, verifyLocalFile, readBytes} = require("./media-response");
const {checkFormat} = require("./media-capabilities");

function invalidResponse(expected, error, ordinaryLink = false) {
  return Object.assign(error, {
    clipboardPdfUrlNotPdf: expected === "PDF",
    clipboardAudioUrlNotAudio: expected === "audio",
    clipboardOrdinaryLink: ordinaryLink,
  });
}

const {bounded, check, limits, refuse} = require("./budgets");
const {_clipboardHasCoreFileUploadPermissions} = require("./permissions");
const {isPrivateLink} = require("./link-policy");

async function readLimited(response, controller, limit, declared, limitName) {
  function check(size) {
    if (size > limit) {
      controller.abort();
      refuse("The linked file exceeds the " + limitName + " limit (" + limit + " bytes available). Choose a smaller file.");
    }
  }
  check(Number(response.headers.get("content-length")));
  if (!response.body?.getReader) refuse("Cannot verify the download limit. Choose a local file.");
  const reader = response.body.getReader();
  const cancel = () => reader.cancel?.()?.catch(() => undefined);
  controller.signal.addEventListener("abort", cancel, {once: true});
  try {
    const chunks = [];
    let total = 0;
    for (;;) {
      const {value, done} = await reader.read();
      if (controller.signal.aborted) refuse("Attachment download canceled.");
      if (done) return new Blob(chunks, {type: declared});
      total += value.byteLength;
      check(total);
      chunks.push(value);
    }
  } finally {
    controller.signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

function permittedSource(url) {
  const parsed = _clipboardParseSupportedUrl(url);
  if (!parsed || isPrivateLink(parsed)) return false;
  const {protocol, username, password} = new URL(parsed);
  return !username && !password && (protocol !== "data:" || /^data:(?:image|video|audio|application\/pdf)/i.test(parsed));
}

async function download(url, expected, options) {
  try {
    if (!_clipboardHasCoreFileUploadPermissions()) refuse("You need file browse and upload permissions before downloading an attachment.");
    return await bounded(signal => downloadFile(url, expected, {...options, signal}), null, options?.signal);
  } catch (error) {
    // Only retrieval failures can be handled by returning the URL to chat.
    throw Object.assign(error, {clipboardDownloadFailure: true});
  }
}

/**
 * @param {string} url
 * @param {string} expected
 * @param {{allowWebmAudio?: boolean, explicitMedia?: boolean, checkPage?: boolean, signal?: AbortSignal, companionBytes?: number, onPage?: (html: string) => void}} [options]
 */
async function downloadFile(url, expected, {allowWebmAudio = false, explicitMedia = false, checkPage = false, signal, companionBytes = 0, onPage} = {}) {
  const inline = /^data:/i.test(url);
  const rules = limits();
  check(companionBytes, rules.input, "combined input bytes");
  const remainingInput = rules.input - companionBytes;
  const limit = Math.min((inline ? 16 : checkPage ? 8 : 64) * 1024 * 1024,
    rules.source, Math.floor(rules.memory / 2), remainingInput, inline ? Infinity : rules.network);
  const limitName = limit === remainingInput ? "combined input" : "download";
  if (inline && url.length > limit * 4 / 3 + 128) refuse("The inline file exceeds the " + limitName + " limit.");
  if (!permittedSource(url)) throw new Error("Use a public HTTPS file link without private credentials or an invitation.");
  const ambiguous = !explicitMedia && expected === "media" && !_clipboardGetMediaKind({src: url}) && /^https?:/i.test(url);
  if (ambiguous && !checkPage) {
    throw invalidResponse(expected, new Error("Keep this link as text or choose a direct link to supported media."), true);
  }
  // File capability checks apply only when importing or checking the URL.
  checkFormat({url}, expected);
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) throw new Error("Paste canceled.");
  signal?.addEventListener("abort", abort);

  let blob;
  let filename;
  let declared;
  try {
    let response;
    try {
      response = await fetch(url, {
        redirect: "manual", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted) throw new Error("The file download timed out. Try a local upload.");
      if (!/^https?:/i.test(url)) throw new Error("The local clipboard resource is unavailable. Choose a file.");
      // Preserve the existing external-reference path only for transport
      // failures. HTTP and content errors must never opt into it.
      throw invalidResponse(expected, new Error(`Failed to download pasted ${expected} URL from the remote host.`), ambiguous);
    }
    if (controller.signal.aborted) refuse("Attachment download canceled.");
    if (response.type === "opaqueredirect" || response.redirected ||
        (response.url && response.url !== new URL(url).href)) throw new Error("Use the final direct file URL. Redirects are disabled.");
    if (!response.ok || response.status === 206 || response.headers?.has?.("content-range")) {
      throw new Error(`Failed to download pasted ${expected} URL (${response.status}). Check the file link.`);
    }
    filename = _clipboardGetFilenameFromUrl(response.url || url);
    const contentType = response.headers.get("content-type");
    declared = _clipboardNormalizeMimeType(contentType);
    if (/^(?:audio|video)\/.*codecs\s*=/i.test(contentType) && !document.createElement("video").canPlayType(contentType)) {
      throw new Error("Unsupported recording codec. Export WAV or WebM and try again.");
    }
    if (_clipboardIsManifestMimeType(declared)) throw new Error("Keep this stream or feed as a link. Choose a recording to upload.");
    if (declared.startsWith("text/") || declared === "application/xhtml+xml") {
      // Reuse this approved public chat request. No discovery or image
      // requests, no raw page data in errors, diagnostics or document flags.
      if (ambiguous && checkPage && onPage && declared === "text/html" &&
          !/\b(?:no-store|private)\b/i.test(response.headers.get("cache-control")) &&
          !/\b(?:none|nosnippet|noarchive)\b/i.test(response.headers.get("x-robots-tag"))) {
        const cap = Math.min(384 * 1024, rules.previewBytes, limit);
        try {
          const html = await readLimited(response, controller, cap, declared, "source preview");
          const source = new TextDecoder("utf-8", {fatal: true}).decode(await readBytes(html));
          if (!controller.signal.aborted) onPage(source);
        } catch {
          // A preview is optional. Keep oversized or unreadable pages as links.
        }
      }
      throw invalidResponse(expected, new Error("The link returned text instead of supported media. Copy a direct file URL."), ambiguous);
    }
    blob = await readLimited(response, controller, limit, declared, limitName);
  } finally {
    if (!blob) controller.abort();
    signal?.removeEventListener("abort", abort);

  }
  if (signal?.aborted) refuse("Attachment download canceled.");
  if (!blob.size) throw new Error("The downloaded file is empty.");
  try {
    if (expected === "texture") {
      return await verifyLocalFile(new File([blob], filename, {type: declared || blob.type}), expected);
    }
    const type = await validateDownload(blob, declared, expected);
    if (!acceptsType(expected, type) && !(allowWebmAudio && type === "audio/webm")) {
      throw new Error("The downloaded file is incompatible with this target. Choose a matching file.");
    }
    if (signal?.aborted) throw new Error("Paste canceled.");
    const data = blob.slice(0, blob.size, type);
    const name = _clipboardEnsureFilenameExtension(filename || "pasted_file", data);
    const file = new File([data], name, {type});
    checkFormat({blob: file}, type === "audio/webm" ? "audio" : expected);
    return rememberVerified(file);
  } catch (error) {
    throw invalidResponse(expected, error);
  }
}

function _clipboardFetchImageUrl(url, options) {
  return download(url, "media", options);
}

function _clipboardFetchPdfUrl(url, options) {
  return download(url, "PDF", options);
}

function _clipboardFetchAudioUrl(url, options) {
  return download(url, "audio", options);
}

async function _clipboardResolveImageInputBlob(input, options) {
  if (input?.blob || !input?.url) return input?.blob || null;
  const companionBytes = input.companionBytes ?? input.fallbackBlob?.size;
  if (options?.texture) return download(input.url, "texture", {signal: input.signal, companionBytes});
  return _clipboardFetchImageUrl(input.url, {
    ...options,
    companionBytes,
    checkPage: input.checkPage,
    onPage: input.onPage,
    signal: input.signal,
    explicitMedia: Boolean(input.explicitMedia || input.fallbackBlob),
  });
}

async function _clipboardResolvePdfInputBlob(input) {
  return input?.blob || (input?.url ? _clipboardFetchPdfUrl(input.url, {signal: input.signal, companionBytes: input.companionBytes}) : null);
}

async function _clipboardResolveAudioInputBlob(input) {
  return input?.blob || (input?.url ? _clipboardFetchAudioUrl(input.url, {signal: input.signal, companionBytes: input.companionBytes}) : null);
}

module.exports = {
  _clipboardFetchImageUrl,
  _clipboardResolveImageInputBlob,
  _clipboardFetchPdfUrl,
  _clipboardResolvePdfInputBlob,
  _clipboardFetchAudioUrl,
  _clipboardResolveAudioInputBlob,
};
