const {_clipboardParseClipboardHtml, _clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardGetSetting} = require("../settings/schema");
const {_clipboardGetMediaKind} = require("../media");

// A discussion or shared post can carry an unrelated thumbnail, a hosted
// video rendition, or a link to another site. None is consent to import it.
const SOCIAL_HOSTS = [
  "reddit.com", "redd.it", "redditmedia.com", "redditstatic.com",
  "x.com", "twitter.com", "twimg.com", "bsky.app", "bsky.social", "bsky.network",
  "mastodon.social", "threads.net", "threads.com", "facebook.com", "fb.com", "fb.watch",
  "fbcdn.net", "instagram.com", "cdninstagram.com", "tiktok.com", "tiktokcdn.com",
  "pinterest.com", "pin.it", "pinimg.com", "linkedin.com", "lnkd.in", "licdn.com",
  "discord.com", "discordapp.com", "discordapp.net", "slack.com", "slack-files.com", "slack-edge.com",
];

const REACTION_HOSTS = ["giphy.com", "gph.is", "giphy.app.link", "tenor.com", "tenor.co", "tenor.gif", "riffsy.com"];

function isReactionLink(value) {
  try {
    return matchesHost(new URL(value).hostname.replace(/\.$/, ""), REACTION_HOSTS);
  } catch {
    return false;
  }
}

const SERVICE_HOSTS = [
  ...REACTION_HOSTS,
  "youtube.com", "youtu.be", "youtube-nocookie.com", "ytimg.com", "googlevideo.com",
  "vimeo.com", "vimeocdn.com", "twitch.tv", "twitchcdn.net", "ttvnw.net",
  "spotify.com", "spotify.link", "spotifycdn.com", "soundcloud.com", "sndcdn.com",
  "bandcamp.com", "music.apple.com", "podcasts.apple.com", "deezer.com", "tidal.com",
  "mixcloud.com", "podbean.com", "anchor.fm", "feeds.buzzsprout.com",
  "archive.org", "sketchfab.com", "maps.google.com", "openstreetmap.org", "mapbox.com",
];

function isService(host, path) {
  return matchesHost(host, SERVICE_HOSTS) ||
    /(?:\.(?:m3u8?|mpd|pls|xspf|asx|ism[cl]?|f4m|rss|atom|xml|opml)|\/(?:feed|feeds|rss|atom|manifest))(?:\/|$)/i.test(path) ||
    (host === "www.google.com" && path.startsWith("/maps/")) ||
    /\{(?:x|y|z|quadkey)\}/i.test(path);
}

function matchesHost(host, domains) {
  return domains.some(domain => host === domain || host.endsWith("." + domain));
}

function isPost(host, path) {
  return matchesHost(host, SOCIAL_HOSTS) ||
    /^\/(?:@[^/]+(?:\/|$)|users\/[^/]+\/statuses\/|(?:notice|notes|objects|statuses)\/[^/]+)/i.test(path);
}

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
    host.startsWith("[") || /^[0-9.]+$/.test(host) || PRIVATE_HOST.test(host) || isPost(host, path) || isService(host, path);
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
  const urls = plain.match(/https?:\/\/[^\s<>"']+/gi) || [];
  const uris = _clipboardReadDataTransferText(transfer, "text/uri-list").split(/\r?\n/)
    .map(line => line.trim()).filter(line => line && !line.startsWith("#"));
  const candidates = [...urls, ...uris];
  const html = _clipboardReadDataTransferText(transfer, "text/html");
  let visible;
  if (html && /<(?:a|iframe|video|audio|img|source)\b/i.test(html)) {
    const fragment = _clipboardParseClipboardHtml(html);
    visible = fragment.textContent.trim();
    for (const tag of fragment.querySelectorAll("a[href], iframe[src], video[src], audio[src], img[src], source[src]")) {
      candidates.push((tag.getAttribute("href") ?? tag.getAttribute("src")).trim());
    }
  }
  const link = candidates.find(value => /^https?:\/\/\S+$/i.test(value) && isPrivateLink(value));
  if (!link) return null;
  // Leave prose, selections and ambiguous lists with the editor. Never
  // replace the visible text with a different URL from a hidden anchor.
  if ((plain && plain !== link) || uris.length > 1 || (visible && visible !== link)) {
    // A fragment on an otherwise public citation keeps its ordinary prose
    // behavior. A standalone fragment URL still never triggers a lookup.
    return isPrivateLink(link.split("#", 1)[0]) || null;
  }
  return link;
}

module.exports = {isReactionLink, isPrivateLink, publicLinkAction, protectedTransferLink};
