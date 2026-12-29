// Routes are logical aliases declared by the chosen adapter. They cannot select
// an absolute path, source or bucket. The empty alias uses the normal destination.
function validUploadRoute(route) {
  return typeof route === "string" && (route === "" || /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(route));
}

async function writeSelected(file, route, current, sequence, options) {
  const {documentFile, uploadDocumentFile} = require("../paste/document-files");
  const item = documentFile(file);
  if (!item) throw new Error("Unsupported upload.");
  // Parallel destinations need independent policy approvals (keyed by Blob).
  if (sequence) {
    const {blob} = item;
    item.blob = new File([blob], blob.name, {type: blob.type});
  }
  const portrait = options?.frame === "portrait";
  const path = await uploadDocumentFile(item, current, portrait ? "portrait" : "adapter", route, sequence, options);
  if (portrait && path === null) return null;
  if (typeof path !== "string" || !path.trim() || /^\s*(?:blob|data|javascript):/i.test(path)) {
    throw new Error("Upload unavailable.");
  }
  return path;
}

// One instance per gesture. Keep phase controls private to the dispatcher.
function gestureUploads(files, permitted, current, write = undefined) {
  const selected = Array.from(files);
  const routes = new Set(permitted);
  const cache = new Map();
  let phase = "inspect";
  let sequence = 0;
  const active = () => (phase === "execute" || phase === "decorate") && current() === true;
  const requests = () => Array.from(cache.values()).flatMap(paths => Array.from(paths.values()));

  function ensureUploaded(file = selected[0], route = "", options) {
    if (!active() || !file || !selected.includes(file) || !validUploadRoute(route) || !routes.has(route)) {
      throw new Error("Upload unavailable.");
    }
    const paths = cache.get(file) ?? new Map();
    if (paths.has(route)) return paths.get(route);
    if (phase !== "execute") throw new Error("No upload for this result.");

    // Publish the promise before starting work. A rejected write is also final
    // for this gesture, since a backend may already have stored the file.
    const pending = Promise.resolve().then(() => {
      if (!active()) throw new Error("Paste target changed.");
      if (write) return write(file, route);
      require("./budgets").checkBatch(selected);
      sequence++;
      return writeSelected(file, route, active, selected.length > 1 || sequence > 1 ? sequence : 0, options);
    });
    // Even an adapter which drops its promise must not cause an unhandled
    // rejection. decorate() awaits the originals before reporting success.
    pending.catch(() => {});
    paths.set(route, pending);
    cache.set(file, paths);
    return pending;
  }

  return {
    ensureUploaded,
    start() { if (phase === "inspect") phase = "execute"; },
    async decorate() {
      if (phase !== "execute") return;
      phase = "decorate";
      await Promise.all(requests());
    },
    close() {
      phase = "closed";
      // Promise.all may fail before another FilePicker write has returned.
      // Keep the workflow lock and artifact accounting alive until it settles.
      const settled = Promise.allSettled(requests());
      cache.clear();
      selected.length = 0;
      return settled;
    },
  };
}

module.exports = {gestureUploads, validUploadRoute};
