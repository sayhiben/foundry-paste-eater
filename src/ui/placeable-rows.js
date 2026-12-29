const {eligible, prepareRowPaste} = require("../paste/placeable-row");
const {documentFile} = require("../paste/document-files");
const {_clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");
const {runCoreAction} = require("../integrations");
const {allowTransfer} = require("../storage/budgets");
const {_clipboardReadDataTransferText: read} = require("../transfer-text");
const {_clipboardNormalizePastedText} = require("../text");

function rowContent(transfer) {
  if (!transfer || !allowTransfer(transfer)) return;
  const files = Array.from(transfer.files || []);
  const text = read(transfer, "text/plain", null);
  if (text === null || read(transfer, "text/uri-list", null) !== "") return;
  if (files.length || Array.from(transfer.types || []).includes("Files")) {
    // Avoid mistaking a provider thumbnail or pasted link for a local file.
    if (files.length !== 1 || read(transfer, "text/html", null) !== "" || /https?:\/\//i.test(text)) return;
    return documentFile(files[0]);
  }
  const normalized = _clipboardNormalizePastedText(text);
  if (normalized) return {kind: "text", text: normalized};
}

async function focusField(doc, current) {
  const app = doc.sheet;
  await app.render({force: true});
  if (!current() || app.document !== doc || !app.isEditable) return;
  const drawing = doc.documentName === "Drawing";
  if (drawing) app.changeTab("fill", "sheet");
  const name = drawing ? "texture" : "animation.texture";
  const field = app.form?.querySelector('file-picker[name="' + name + '"] input:enabled');
  if (field) {
    field.focus();
    field.select();
  }
}

function review(button, doc, current) {
  const owner = button.ownerDocument;
  const dialog = owner.createElement("dialog");
  dialog.className = "foundry-paste-eater-draft placeable-row-paste";
  dialog.setAttribute("aria-label", button.title);
  dialog.innerHTML = '<h2></h2><label class="excerpt">Paste here<textarea rows="4" autofocus></textarea></label>' +
    '<p role="status"></p><footer><button type="button">Cancel</button><button type="button" disabled>Apply</button></footer>';
  dialog.querySelector("h2").textContent = button.title;
  const input = dialog.querySelector("textarea");
  input.placeholder = doc.documentName === "AmbientSound" ? "Paste one local recording" :
    "Paste text or one local file";
  const [cancel, apply] = dialog.querySelectorAll("button");
  const status = dialog.querySelector("p");
  let pending;
  function reset() {
    pending = null;
    apply.disabled = true;
    status.textContent = "";
  }
  input.addEventListener("input", reset);
  input.addEventListener("paste", event => {
    if (event.defaultPrevented || event.isComposing || require("./paste-events").bypassPaste(owner, event)) return;
    event.preventDefault();
    event.stopPropagation();
    reset();
    input.value = "";
    try {
      const content = rowContent(event.clipboardData);
      if (content) pending = prepareRowPaste(doc, current, content);
      if (pending) {
        pending.kind = content.kind;
        pending.text = content.text;
        input.value = content.text || content.blob.name || content.blob.type;
        status.textContent = pending.message;
        apply.disabled = false;
        return;
      }
    } catch {
      // Do not report file contents or inaccessible Journal names.
    }
    status.textContent = "Check the row, permissions and file type. Paste one supported item.";
  });
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  cancel.addEventListener("click", () => dialog.close());
  apply.addEventListener("click", async () => {
    if (!dialog.open || !pending || apply.disabled) return;
    const {kind, run, text} = pending;
    dialog.close(); // Allow any additional format review to receive focus.
    if (!await _clipboardExecutePasteWorkflow(() => runCoreAction("row", kind, run, text), {respectCopiedObjects: false, privateChat: true})) {
      ui.notifications.warn("Row paste stopped. Check the target and uploads before retrying.");
    }
  });
  owner.body.append(dialog);
  dialog.showModal();
}

function bindPlaceableRows(tab, root) {
  const {scene, level} = canvas;
  const type = tab.documentClass?.documentName;
  const Tab = CONFIG[type]?.sidebar?.applicationClass;
  if (!Tab || !(tab instanceof Tab) || !scene || !level) return;
  for (const row of root.querySelectorAll(".placeable-entry[data-entry-id]")) {
    const id = row.dataset.entryId;
    const doc = scene.getEmbeddedDocument(type, id);
    if (!eligible(doc) || row.querySelector("[data-paste-row]")) continue;
    const button = root.ownerDocument.createElement("button");
    button.type = "button";
    button.className = "inline-control icon fa-solid fa-paste";
    button.title = "Paste to " + type + " · " + (row.querySelector(".label")?.textContent || id);
    button.setAttribute("aria-label", button.title);
    button.dataset.pasteRow = type;
    button.addEventListener("dblclick", event => event.stopPropagation());
    button.addEventListener("click", event => {
      event.stopPropagation();
      const snapshot = () => JSON.stringify([doc.name, doc.texture?.src, doc.path, doc.x, doc.y, doc.entryId, doc.pageId,
        doc.actorId, doc._stats?.modifiedTime]);
      const before = snapshot();
      const current = () => canvas.ready && canvas.scene === scene && canvas.level === level &&
        tab.rendered && tab.options.directory?.tab === tab && tab.element.contains(row) &&
        button.isConnected && row.contains(button) && row.dataset.entryId === id &&
        !button.closest("[hidden], [inert], :disabled, [aria-hidden=true]") &&
        button.checkVisibility?.({visibilityProperty: true}) !== false && doc.object && tab.isEntryVisible(doc.object) &&
        scene.getEmbeddedDocument(type, id) === doc && eligible(doc) && before === snapshot();
      if (!current()) return ui.notifications.warn("Select a visible, editable row in the current Level.");
      if (["Drawing", "Wall"].includes(type)) return focusField(doc, current);
      review(button, doc, current);
    });
    row.append(button);
  }
}

module.exports = {bindPlaceableRows};
