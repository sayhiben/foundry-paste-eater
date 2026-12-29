const {isPrivateLink} = require("../storage/link-policy");

// Render only these bounded text fields. Bidi controls can obscure the
// displayed host, and provider markup never belongs in a message.
function plain(value, limit) {
  if (typeof value !== "string" || /[<>]/.test(value)) return "";
  const text = value.replace(/[\u202a-\u202e\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim();
  return text.length <= limit ? text : Array.from(text).slice(0, limit - 1).join("") + "…";
}

function published(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d(?:T|$)/.test(value) || !Number.isFinite(Date.parse(value))) return "";
  const day = value.slice(0, 10);
  return new Date(day).toISOString().startsWith(day) ? day : "";
}

function snapshot(fields) {
  const title = plain(fields.title, 120);
  if (!title) return null;
  return {title, publisher: plain(fields.publisher, 64), description: plain(fields.description, 220),
    published: published(fields.published)};
}

// Pick one candidate for the sender's review. Do not load it or forward its
// URL. Read dimensions and alt text from that image's group only.
function thumbnail(groups, page) {
  for (const group of groups) {
    if (typeof group.url !== "string" || !group.url.trim() || group.url.length > 2048 ||
        (group.type && !/^image\/(?:webp|jpeg|png|avif)$/i.test(group.type))) continue;
    let url;
    try {
      url = new URL(group.url, page);
    } catch {
      continue;
    }
    if (url.origin !== page.origin || isPrivateLink(url.href) ||
        (!group.type && !/\.(?:webp|jpe?g|png|avif)$/i.test(url.pathname))) continue;
    const width = Number(group.width);
    const height = Number(group.height);
    if (![width, height].every(n => Number.isInteger(n) && n >= 48 && n <= 8192)) continue;
    return {url: url.href, width, height, type: group.type || "", alt: plain(group.alt, 100)};
  }
  return null;
}

function structured(fragment, page, approved) {
  const result = {};
  const scripts = fragment.querySelectorAll('script[type="application/ld+json"],script[type="application/json+oembed"]');
  if (scripts.length > 12) return null;
  for (const script of scripts) {
    if (script.textContent.length > 32768) return null;
    try {
      const payload = JSON.parse(script.textContent);
      if (script.type === "application/json+oembed") {
        // No provider discovery. Only a matching, explicitly approved origin
        // may supply structured link fields in the original response.
        if (approved && payload?.version === "1.0" && payload.type === "link" &&
            new URL(payload.provider_url).origin === page.origin) {
          result.embed = {title: plain(payload.title, 120), publisher: plain(payload.provider_name, 64)};
        }
        continue;
      }
      const nodes = [payload?.["@graph"] ?? payload].flat();
      if (nodes.length > 64) return null;
      for (const node of nodes) {
        if (!node || typeof node !== "object") continue;
        const parts = [node, ...[node.hasPart].flat()];
        if (parts.some(part => /^(?:false|0)$/i.test(String(part?.isAccessibleForFree)))) return null;
        if (![node["@type"]].flat().some(type => ["Article", "NewsArticle", "BlogPosting", "LiveBlogPosting"].includes(type))) continue;
        result.article ??= node;
      }
    } catch {
      // Ignore malformed metadata. Never interpret script contents as code.
    }
  }
  return result;
}

function parseArticle(html, link, approved = false) {
  if (typeof html !== "string" || !html || html.length > 384 * 1024 || isPrivateLink(link) ||
      !/^https:\/\//i.test(link)) return null;
  const page = new URL(link);
  const template = document.createElement("template");
  template.innerHTML = html;
  const fragment = template.content;
  const tags = fragment.querySelectorAll("meta[content]");
  if (tags.length > 256) return null;
  const meta = new Map();
  const images = [];
  let image;
  for (const tag of tags) {
    const name = (tag.getAttribute("property") || tag.getAttribute("name") || "").trim().toLowerCase();
    const value = tag.getAttribute("content").trim();
    if (name === "robots" && /\b(?:none|nosnippet|noarchive)\b/i.test(value)) return null;
    if (["paywall", "article:content_tier", "article:content-tier"].includes(name) &&
        /^(?:yes|true|1|locked|paid|metered|subscription)$/i.test(value)) return null;
    if (!value) continue;
    if (name === "og:image" || name === "og:image:url") {
      image = {url: value};
      images.push(image);
    } else if (image && /^og:image:(?:width|height|alt|type)$/.test(name)) {
      image[name.slice(9)] = value;
    } else if (!meta.has(name)) meta.set(name, value);
  }
  const data = structured(fragment, page, approved);
  if (!data) return null;
  const {article = {}, embed} = data;
  const first = (...values) => values.find(value => plain(value, 120));
  const card = snapshot({
    title: first(meta.get("og:title"), meta.get("twitter:title"), article.headline, embed?.title, fragment.querySelector("title")?.textContent),
    publisher: first(meta.get("og:site_name"), meta.get("twitter:site"), article.publisher?.name, embed?.publisher),
    description: first(meta.get("og:description"), meta.get("twitter:description"), article.description, meta.get("description")),
    published: published(meta.get("article:published_time")) || article.datePublished,
  });
  if (!card) return null;
  images.push({url: meta.get("twitter:image"), alt: meta.get("twitter:image:alt"),
    width: meta.get("twitter:image:width"), height: meta.get("twitter:image:height")});
  for (const item of [article.image].flat().slice(0, 4)) {
    if (item?.url) images.push({url: item.url, width: item.width, height: item.height, alt: item.caption});
  }
  return {card, thumbnail: thumbnail(images, page)};
}

module.exports = {parseArticle, snapshot};
