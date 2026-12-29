const SEARCH = ".quick-insert-app, .quick-insert, #quick-insert";

// Browser-menu paste can target the document root. Check focus in that same
// window, including open shadow roots, without inspecting the clipboard.
function quickInsertOwnsPaste(event, target = event?.target) {
  if (!globalThis.game?.modules?.get("quick-insert")?.active) return false;
  if (event?.composedPath?.().some(node => node?.matches?.(SEARCH))) return true;
  if (target?.closest?.(SEARCH)) return true;
  const owner = target?.ownerDocument ?? event?.currentTarget;
  for (let focus = owner?.activeElement; focus; focus = focus.shadowRoot?.activeElement) {
    if (focus.closest?.(SEARCH)) return true;
  }
  return false;
}

// Quick Insert's own create hooks maintain its index and enforce visibility.
// Replaying those hooks here could duplicate entries or disclose a document.
const quickInsert = {
  moduleId: "quick-insert",
  label: "Quick Insert",
  targets: ["canvas", "sheet"],
  kinds: ["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"],
  shouldYield: ({rawEvent, activeElement}) => quickInsertOwnsPaste(rawEvent, activeElement),
};

module.exports = {quickInsert, quickInsertOwnsPaste};
