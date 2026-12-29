// @ts-check

function requireGM() {
  if (!game?.user?.isGM) throw new Error("Only a GM can view or export this report.");
}

const CLIPBOARD_IMAGE_SUPPORT_REDACTED_KEYS = new Set([
  "authorization",
  "accesskeyid",
  "apikey",
  "cookie",
  "cookies",
  "password",
  "secret",
  "sessiontoken",
  "secretaccesskey",
  "storagestate",
  "token",
]);

function _clipboardStripUrlSecrets(value) {
  if (typeof value !== "string") return value;
  if (!/^https?:\/\//i.test(value)) return value;

  try {
    const parsedUrl = new URL(value);
    parsedUrl.username = "";
    parsedUrl.password = "";
    parsedUrl.search = "";
    parsedUrl.hash = "";
    return parsedUrl.toString();
  } catch (_error) {
    return /[@?#]/.test(value) ? "[Redacted]" : value;
  }
}

function _clipboardRedactSupportSecrets(value, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    // Hidden settings can carry serialized URLs with escaped delimiters.
    if (/^\s*[[{]/.test(value)) {
      try {
        return JSON.stringify(_clipboardRedactSupportSecrets(JSON.parse(value), seen));
      } catch {
        return "[Redacted]";
      }
    }
    return value.replace(/https?:\/\/[^\s"'\\]+/gi, match => _clipboardStripUrlSecrets(match));
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return value.toString();
  if (typeof value !== "object") return String(value);
  if (seen.has(value)) return "[Circular]";

  seen.add(value);
  if (Array.isArray(value)) {
    const entries = value.map(entry => _clipboardRedactSupportSecrets(entry, seen));
    seen.delete(value);
    return entries;
  }
  const output = {};
  for (const [key, entry] of Object.entries(value)) {
    if (key === "__proto__") continue;
    const normalizedKey = String(key || "").replace(/[^a-z]/gi, "").toLowerCase();
    if (CLIPBOARD_IMAGE_SUPPORT_REDACTED_KEYS.has(normalizedKey)) {
      output[key] = "[Redacted]";
      continue;
    }
    output[key] = _clipboardRedactSupportSecrets(entry, seen);
  }
  seen.delete(value);
  return output;
}

module.exports = {requireGM, _clipboardStripUrlSecrets, _clipboardRedactSupportSecrets};
