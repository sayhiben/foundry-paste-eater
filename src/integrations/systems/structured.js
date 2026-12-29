const {checkBatch, bounded} = require("../../storage/budgets");
const {readBytes} = require("../../storage/media-response");
const {_clipboardReadDataTransferText: read} = require("../../transfer-text");
const {_clipboardEscapeHtml} = require("../../text");
const {withDialogFocus} = require("../../ui/dialog-focus");

const maxBytes = 2 * 1024 * 1024;
const maxText = 65536;
const unsafeKeys = new Set(["__proto__", "prototype", "constructor"]);

// Validate before handing an object to a schema mapper. Bound recursion
// independently of JSON.parse so a maliciously deep tree cannot overflow it.
function safeTree(value, depth = 0) {
  if (depth > 48) return false;
  if (!value || typeof value !== "object") return typeof value !== "number" || Number.isFinite(value);
  return Object.keys(value).every(key => !unsafeKeys.has(key) && safeTree(value[key], depth + 1));
}

function parseJson(text) {
  if (typeof text !== "string" || !text.length || text.length > maxBytes || new Blob([text]).size > maxBytes) return null;
  try {
    const data = JSON.parse(text.replace(/^\uFEFF/, ""));
    // A Foundry export belongs to Import Data, never a system recognizer.
    return data && typeof data === "object" && !data._stats?.exportSource && safeTree(data) ? data : null;
  } catch {
    return null;
  }
}

function isJsonFile(file) {
  return file?.size > 0 && file.size <= maxBytes && /\.json$/i.test(file.name) &&
    ["", "application/json", "text/plain"].includes(file.type);
}

async function readJson(file) {
  if (!isJsonFile(file) || typeof file.slice !== "function") return null;
  checkBatch([file]);
  const bytes = await bounded(() => readBytes(file));
  if (bytes.length !== file.size || bytes.length > maxBytes) return null;
  return parseJson(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
}

// Never guess a destination from the system, the active tab or a file name.
// A JSON file is only a review candidate, with no reads during inspection.
function systemInput(transfer, files, allowFile, text = read(transfer, "text/plain", null)) {
  if (text === null || read(transfer, "text/html", null) !== "" || read(transfer, "text/uri-list", null) !== "") return;
  if (files.length || transfer?.types?.includes("Files")) {
    if (allowFile && !text && files.length === 1 && isJsonFile(files[0])) return {kind: "json", files};
    return;
  }
  if (!text || text.length > maxText || !text.trim() || /https?:\/\//i.test(text)) return;
  // Shadowland posts use five angle brackets as punctuation, never markup.
  const chatter = game.system?.id === "shadowrun2e" && /^\s*>>>>>\[/.test(text) && text.includes("]<<<<<");
  if (/<[^>]+>/.test(chatter ? text.replaceAll("]<<<<<", "]") : text)) return;
  if (/^\s*[[{]/.test(text)) {
    if (parseJson(text)) return {kind: "json", text};
    return;
  }
  return {kind: "text", text};
}

// A mapper must recognize the destination's complete schema and return a
// human-readable preview. It never receives an unvalidated JSON string.
// Recheck current() before each separate effect in a multi-step apply.
function offer(view, {id, label, priority = 50, allow, map, preview, apply}) {
  if (!allow(view)) return [];
  const file = view.files.length === 1 && view.kind === "json";
  if (view.files.length && !file) return [];
  const model = file ? null : map(view.kind === "json" ? parseJson(view.text) : view.text, view);
  if (!file && model == null) return [];
  return [{
    id, label: file ? "Review JSON for this destination" : label, priority, icon: "fa-solid fa-paste",
    async execute(ctx) {
      const current = importerRoot => ctx.isCurrent(importerRoot) && allow(view);
      if (!current()) return false;
      let value = model;
      if (file) {
        try {
          const input = await readJson(ctx.files[0]);
          if (!current()) return false;
          value = input == null ? null : map(input, view);
        } catch {
          value = null;
        }
        if (value == null) {
          ui.notifications.warn("This JSON file cannot be used here. Check the format and destination.");
          return false;
        }
      }
      const summary = preview(value, view);
      if (typeof summary !== "string" || !summary.trim() || !current()) return false;
      const confirmed = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
        render, window: {title: label}, content: "<pre>" + _clipboardEscapeHtml(summary) + "</pre>",
        defaultYes: false, rejectClose: false,
      }), view.activeElement);
      if (confirmed !== true || !current()) return false;
      return apply(value, ctx, current);
    },
  }];
}

module.exports = {offer, parseJson, systemInput};
