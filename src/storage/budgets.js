const {_clipboardGetSetting} = require("../settings/schema");

const MiB = 1024 * 1024;
const defaults = Object.freeze({
  files: 32, source: 64 * MiB, input: 128 * MiB, network: 64 * MiB,
  output: 64 * MiB, stored: 80 * MiB, memory: 512 * MiB,
  edge: 16384, pixels: 64000000, framePixels: 256000000,
  timeoutMs: 30000, pages: 0, seconds: 0,
  previewPages: 1, previewEdge: 512, previewPixels: 256000, previewBytes: MiB, previewMs: 5000,
});

function refuse(reason) {
  throw Object.assign(new Error(reason), {clipboardFileRejected: true, clipboardBudget: true});
}

function limits() {
  let rules;
  try {
    rules = JSON.parse(_clipboardGetSetting("attachment-limits") ?? "{}");
  } catch {
    rules = null;
  }
  if (!rules || typeof rules !== "object" || Array.isArray(rules) ||
      Object.entries(rules).some(([key, n]) => !Object.hasOwn(defaults, key) ||
        !Number.isSafeInteger(n) || (key === "previewPages" ? n < 0 || n > 1 : n < 1) ||
        (["timeoutMs", "previewMs"].includes(key) && n > 2147483647))) {
    refuse("Check Attachment limits. Use positive whole numbers and set previewPages to 0 or 1.");
  }
  return {...defaults, ...rules};
}

function check(size, cap, name) {
  if (!Number.isFinite(size) || size < 0 || size > cap) {
    refuse("Attachment exceeds the " + name + " limit (" + cap + ") or cannot be measured. Choose a smaller file.");
  }
}

function checkBatch(files, count = files.length) {
  const rules = limits();
  check(count, rules.files, "file count");
  let bytes = 0;
  for (const file of files) {
    check(file.size, rules.source, "source bytes");
    bytes += file.size;
  }
  check(bytes, rules.input, "combined input bytes");
  return bytes;
}

// A FileList and the file items mirror each other. Account for each slot
// once. Include embedded data even if another representation would win.
function allowTransfer(transfer) {
  try {
    const files = Array.from(transfer?.files || []);
    const items = Array.from(transfer?.items || []).filter(item => item.kind === "file");
    if (items.length > files.length) {
      for (const item of items.slice(files.length)) {
        const file = require("../transfer-text")._clipboardGetTransferFile(item);
        if (file) files.push(file);
      }
    }
    const count = Math.max(files.length, items.length);
    const {_clipboardReadDataTransferText} = require("../transfer-text");
    for (const type of ["text/html", "text/plain", "text/uri-list"]) {
      const value = _clipboardReadDataTransferText(transfer, type);
      if (type === "text/html" && value) check(value.length, 16 * MiB, "clipboard HTML length");
      if (/data:[^,\s]+[,;]/i.test(value)) files.push(new Blob([value]));
    }
    if (count || files.length) checkBatch(files, count);
    return true;
  } catch (error) {
    ui.notifications.warn(error.message);
    return false;
  }
}

function checkOutput(...files) {
  const rules = limits();
  let total = 0;
  for (const file of files) {
    check(file.size, rules.output, "output bytes");
    total += file.size;
  }
  check(total, rules.stored, "total stored bytes");
}

function checkDimensions(width, height, frames = 1) {
  const rules = limits();
  if (!(width > 0 && height > 0 && frames >= 1)) refuse("Cannot verify attachment dimensions or frames.");
  check(Math.max(width, height), rules.edge, "long edge");
  const pixels = width * height;
  check(pixels, rules.pixels, "pixel count");
  check(pixels * frames, rules.framePixels, "animation frame pixels");
  // Reserve space for a decoded RGBA surface and a same-size scratch buffer.
  check(pixels * 8, rules.memory, "working memory bytes");
}

function checkDuration(seconds) {
  const rules = limits();
  if (rules.seconds) check(seconds, rules.seconds, "duration in seconds");
}

// Race a stalled operation even when a browser does not reject on abort.
// This helper is only for reads and transforms, never detached writes.
async function bounded(work, cancel, signal, timeoutMs = Infinity) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, Math.min(limits().timeoutMs, timeoutMs));
  signal?.addEventListener("abort", stop);
  try {
    const aborted = new Promise((_, reject) => {
      controller.signal.addEventListener("abort", () => {
        cancel?.();
        reject(Object.assign(new Error("Attachment processing timed out or was canceled. Try a smaller file."), {
          clipboardFileRejected: true, clipboardBudget: true,
        }));
      }, {once: true});
    });
    if (signal?.aborted) {
      stop();
      return await aborted;
    }
    return await Promise.race([work(controller.signal), aborted]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

module.exports = {limits, check, refuse, checkBatch, allowTransfer, checkOutput, checkDimensions, checkDuration, bounded};
