const {_clipboardGetSetting} = require("./schema");
const {limits, refuse} = require("../storage/budgets");

const selectors = ["field", "format", "mime", "family", "destination", "role", "user"];
const maxima = ["source", "output", "pixels", "edge", "maxScale"];
const minima = ["minWidth", "minHeight", "minGrid", "quality"];
const sets = ["destinations", "codecs"];
const flags = ["stripMetadata", "lossless", "pixelArt", "keepOriginal"];
const actions = ["retain", "optimize", "review", "deny"];
const directions = ["none", "down", "up", "both"];
const roles = ["PLAYER", "TRUSTED", "ASSISTANT", "GAMEMASTER"];
const sources = ["data", "s3", "forgevtt"];
const fields = ["avatar", "portrait", "token", "icon", "card", "map", "handout", "tile", "art", "chat", "picker", "adapter", "audio", "pdf", "preview", "editor"];
const families = ["image", "video", "audio", "pdf", "texture", "font", "text", "graphics"];
const quality = n => Number.isFinite(n) && n > 0 && n <= 1;
const simple = s => typeof s === "string" && /^[\w.+-]{1,80}$/.test(s);
const object = value => value && typeof value === "object" && !Array.isArray(value);

function valid(key, value, host) {
  if (key === "mode") return (host ? ["deny"] : actions).includes(value);
  if (key === "scale") return directions.includes(value);
  if (key === "quality") return quality(value);
  if (key === "maxScale") return Number.isFinite(value) && value >= 1 && value <= 8;
  if (maxima.includes(key) || minima.includes(key)) return Number.isSafeInteger(value) && value > 0;
  if (flags.includes(key)) return typeof value === "boolean";
  if (sets.includes(key)) return Array.isArray(value) && value.length && value.length <= 32 &&
    value.every(v => key === "codecs" ? simple(v) && v === v.toLowerCase() : sources.includes(v));
  if (host) return false;
  if (key === "field") return fields.includes(value);
  if (key === "family") return families.includes(value);
  if (key === "destination") return sources.includes(value);
  if (key === "role") return roles.includes(value);
  if (key === "user") return simple(value);
  if (key === "format") return simple(value) && value === value.toLowerCase();
  if (key === "mime") return typeof value === "string" && /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(value);
  if (key === "qualities") return Array.isArray(value) && value.length && value.length <= 4 && value.every(quality);
  if (key === "attribution") return typeof value === "string" && /^[^<>\p{Cc}]{1,180}$/u.test(value);
  return false;
}

function parseProfile(raw = _clipboardGetSetting("upload-rules") || "{}") {
  let profile;
  try { profile = JSON.parse(raw); } catch { /* report without reproducing the input */ }
  if (!object(profile) || Object.keys(profile).some(k => !["rules", "host"].includes(k))) {
    refuse("Use an upload profile with rules and optional host limits.");
  }
  const {rules = [], host = {}} = profile;
  if (!Array.isArray(rules) || rules.length > 64 || !object(host)) refuse("Use up to 64 rules and one host limits object.");
  for (const [i, row] of [host, ...rules].entries()) {
    if (!object(row) || Object.entries(row).some(([k, v]) => !valid(k, v, i === 0))) {
      refuse("Check " + (i ? "upload rule " + i : "host limits") + " for unknown fields or invalid values.");
    }
  }
  for (const rule of rules) {
    if (rule.format === "jpg") rule.format = "jpeg";
    if (rule.mime) rule.mime = require("../storage/media-response").canonicalType(rule.mime) || rule.mime;
  }
  return {rules, host};
}

// A format or MIME inside a field outranks a field, then a family. User,
// role and backend only specialize the same level. Order never breaks ties.
function specificity(row) {
  return (row.field ? 32 : 0) + (row.format || row.mime ? 16 : 0) + (row.family ? 8 : 0) +
    (row.user ? 4 : 0) + (row.role ? 2 : 0) + (row.destination ? 1 : 0);
}

function intersect(a, b) {
  const values = a ? a.filter(value => b.includes(value)) : [...b];
  if (!values.length) refuse("Upload rules have no permitted format or destination in common.");
  return values;
}

// A shared upload must satisfy each consumer's own review preference. A
// specific exception for one field cannot waive review on the other field.
function fieldMode(matches, field) {
  let best;
  for (const {row, index} of matches) {
    if (!row.mode || row.mode === "deny" || (row.field && row.field !== field)) continue;
    const rank = specificity(row);
    if (best && best.rank === rank && best.mode !== row.mode) {
      refuse("Ambiguous upload rules " + best.index + " and " + index + ". Add a more precise selector.");
    }
    if (!best || rank > best.rank) best = {mode: row.mode, rank, index};
  }
  return best;
}

function sharedMode(matches, {field, also}) {
  const first = fieldMode(matches, field);
  if (!also || also === field) return first;
  const second = fieldMode(matches, also);
  if (!first || second?.mode === "review") return second;
  if (!second || first.mode === "review") return first;
  if (first.rank === second.rank && first.mode !== second.mode) return {mode: "review", index: null};
  return first.rank >= second.rank ? first : second;
}

function effectiveRule({rules, host}, context, caps = limits()) {
  const result = {mode: "retain", source: caps.source, output: Math.min(caps.output, caps.stored),
    edge: caps.edge, pixels: caps.pixels};
  const matches = rules.map((row, i) => ({row, index: i + 1})).filter(({row}) =>
    selectors.every(key => row[key] === undefined || row[key] === context[key] ||
      (key === "field" && row[key] === context.also) ||
      (key === "format" && row[key] === context.originalFormat) ||
      (key === "mime" && row[key] === context.originalMime)));
  const mode = sharedMode(matches, context);
  if (mode) result.mode = mode.mode;
  const winners = {};
  let deny = false;
  let directionsMask = 3;
  for (const {row, index} of [{row: host, index: 0}, ...matches]) {
    deny ||= row.mode === "deny";
    for (const key of maxima) if (row[key] != null) result[key] = Math.min(result[key] ?? Infinity, row[key]);
    for (const key of minima) if (row[key] != null) result[key] = Math.max(result[key] || 0, row[key]);
    for (const key of sets) if (row[key]) result[key] = intersect(result[key], row[key]);
    for (const key of flags) if (row[key]) result[key] = true;
    if (row.scale) directionsMask &= directions.indexOf(row.scale);
    for (const key of ["qualities", "attribution"]) {
      if (row[key] === undefined) continue;
      const rank = specificity(row);
      if (winners[key]?.rank === rank && JSON.stringify(row[key]) !== JSON.stringify(result[key])) {
        refuse("Ambiguous upload rules " + winners[key].index + " and " + index + ". Add a more precise selector.");
      }
      if (!winners[key] || rank > winners[key].rank) {
        winners[key] = {rank, index};
        result[key] = row[key];
      }
    }
  }
  if (Math.max(result.minWidth || 1, result.minHeight || 1) > result.edge ||
      (result.minWidth || 1) * (result.minHeight || 1) > result.pixels ||
      (result.keepOriginal && (result.stripMetadata || result.attribution)) ||
      ((result.lossless || result.pixelArt || result.attribution) && result.codecs && !result.codecs.includes("png") && result.mode === "optimize")) {
    refuse("Upload bounds conflict. Check image dimensions, permitted formats and original retention.");
  }
  if (host.scale || matches.some(({row}) => row.scale)) result.scale = directions[directionsMask];
  if (deny || (context.destination && result.destinations && !result.destinations.includes(context.destination))) result.mode = "deny";
  return {rule: result, matches: matches.map(m => m.index), winner: result.mode === "deny" ? "Hard restriction" :
    mode?.index ? "Rule " + mode.index : mode ? "Shared fields" : "Original file", enforcement: "Module checks only"};
}

function validateProfile(raw) {
  const profile = parseProfile(raw);
  // Check intersections of sparse selectors, including three-way conflicts
  // which a pairwise check can miss. Bound the work before saving.
  const contexts = new Map([["", {}]]);
  const caps = limits();
  for (const row of profile.rules) {
    for (const existing of [...contexts.values()]) {
      if (selectors.some(key => row[key] && existing[key] && row[key] !== existing[key])) continue;
      const combined = {};
      for (const key of selectors) if (row[key] || existing[key]) combined[key] = row[key] || existing[key];
      contexts.set(JSON.stringify(combined), combined);
      if (contexts.size > 1024) refuse("Simplify overlapping upload rules.");
    }
  }
  for (const context of contexts.values()) effectiveRule(profile, context, caps);
  return profile;
}

module.exports = {parseProfile, validateProfile, effectiveRule, fields, roles, sources, families};
