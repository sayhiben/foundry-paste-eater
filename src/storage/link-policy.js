const {_clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardGetSetting} = require("../settings/schema");
const {_clipboardGetMediaKind} = require("../media");

const PRIVATE_HOST = /(?:^|\.)(?:localhost|local|internal|lan|home|onion|arpa|drive\.google\.com|docs\.google\.com|calendar\.google\.com|dropbox\.com|sharepoint\.com|onedrive\.live\.com|1drv\.ms|icloud\.com|box\.com|discord\.gg|meet\.google\.com|zoom\.us|teams\.microsoft\.com|mega\.nz|bit\.ly|t\.co|tinyurl\.com)$/i;
const PRIVATE_PATH = /(?:^|\/)(?:invite|invites|invitation|join|share|shared|private|calendar|login|oauth|authorize|reset|s|scl|wopi)(?:\/|$)/i;

// Browsers normalize numeric IP spellings. Don't try to act as a server-side
// DNS filter. Only allow local static assets from this Foundry installation.
function isPrivateLink(value) {
  let url;
  let path;
  try {
    url = new URL(value);
    path = decodeURIComponent(url.pathname);
  } catch {
    return true;
  }
  if (url.protocol === "data:" || url.protocol === "blob:") return false;
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.hash ||
      PRIVATE_PATH.test(path) || /%[0-9a-f]{2}/i.test(path)) return true;
  for (const [key, val] of url.searchParams) {
    if (!/^(?:v|width|height|w|h|download|id|t|size)$/i.test(key) || !/^\d{1,12}$/.test(val)) return true;
  }
  if (url.origin === globalThis.location?.origin && /^\/(?:modules|systems|icons|sounds)\//.test(path)) return false;
  const host = url.hostname.replace(/\.$/, "");
  return url.protocol !== "https:" || Boolean(url.port) || !host.includes(".") ||
    host.startsWith("[") || /^[0-9.]+$/.test(host) || PRIVATE_HOST.test(host);
}

// Page checks only apply to blank public chat. Direct files have an explicit
// paste destination and still go through the same network and content checks.
function publicLinkAction(input) {
  if (!input?.url || input.blob) return "file";
  if (isPrivateLink(input.url)) return "link";
  if (input.explicitMedia || input.fallbackBlob || !/^https?:/i.test(input.url) ||
      _clipboardGetMediaKind({src: input.url}) || /\.(?:pdf|aac|flac|m4a|midi?|mp3|oga|ogg|opus|wav)(?:$|\?)/i.test(input.url)) return "file";
  const mode = _clipboardGetSetting("public-link-checks");
  if (mode === "ask") return "ask";
  const approved = String(_clipboardGetSetting("public-link-hosts") || "").toLowerCase().split(/[\s,]+/);
  return mode === "approved" && approved.includes(new URL(input.url).hostname) ? "check" : "link";
}

// A copied share page may include an unrelated public thumbnail or even a
// rasterized image. Decide on the original link before choosing a flavor.
function protectedTransferLink(transfer) {
  const plain = _clipboardReadDataTransferText(transfer, "text/plain").trim();
  if (plain && !/^https?:\/\/\S+$/i.test(plain)) return null;
  const uris = _clipboardReadDataTransferText(transfer, "text/uri-list").split(/\r?\n/).filter(line => line && !line.startsWith("#"));
  if (uris.length > 1) return null;
  for (const value of [plain, ...uris]) {
    if (/^https?:\/\/\S+$/i.test(value) && isPrivateLink(value)) return value;
  }
  return null;
}

module.exports = {isPrivateLink, publicLinkAction, protectedTransferLink};
