const {runCoreAction} = require("../integrations");
const {allowTransfer} = require("../storage/budgets");
const {svgMode} = require("../storage/svg");
const {_clipboardGetFileExtension} = require("../media");
const {documentFile, canUpload} = require("../paste/document-files");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict} = require("../paste/workflow-runner");
const {_clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardExtractTextFromHtml} = require("../text");

function addAction(container, title, open) {
  if (container.querySelector(":scope > [data-paste-create]")) return;
  const button = container.ownerDocument.createElement("button");
  button.type = "button";
  button.className = "icon fa-solid fa-paste";
  button.dataset.pasteCreate = "";
  button.title = title;
  button.setAttribute("aria-label", title);
  button.addEventListener("click", event => {
    event.stopPropagation();
    open(button);
  });
  container.append(button);
}

// A paste only stages a local draft. Resolve the document destination again
// before creating anything. Use the receiving window, including detached sheets.
function openDraft(button, {title, destination, action, name, current, kinds, save, types, defaultType, measure, textWarning, portrait}) {
  if (!current()) return ui.notifications.warn("This destination is no longer editable.");
  const doc = button.ownerDocument;
  const dialog = doc.createElement("dialog");
  dialog.className = "foundry-paste-eater-draft document-draft";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = '<h2></h2><p></p><label>Name<input type="text" maxlength="160" required></label>' +
    '<label class="excerpt">Paste here<textarea rows="4" autofocus></textarea></label>' +
    '<div role="status"></div><footer><button type="button">Cancel</button><button type="button" disabled></button></footer>';
  const input = dialog.querySelector("textarea");
  const field = dialog.querySelector("input");
  const status = dialog.querySelector('[role="status"]');
  const [cancel, create] = dialog.querySelectorAll("button");
  dialog.querySelector("h2").textContent = title;
  dialog.querySelector("p").textContent = destination;
  field.value = name;
  create.textContent = action;
  input.placeholder = kinds.includes("text") ? "Paste text, a link or one local file" : "Paste one local file";
  const select = doc.createElement("select");
  if (types) {
    const label = doc.createElement("label");
    label.textContent = "Type ";
    for (const type of ["", ...types]) {
      const option = doc.createElement("option");
      option.textContent = type || "Choose a type";
      option.value = type;
      select.append(option);
    }
    select.value = defaultType || "";
    label.append(select);
    field.parentElement.after(label);
  }
  let file, editor, framing;
  const reset = () => {
    file = framing = null;
    editor?.dispose();
    editor = null;
  };
  // A legacy format dialog cannot take focus above this native modal.
  const declineSvgChoice = () => {
    if (!file || _clipboardGetFileExtension(file.blob) !== "svg" || svgMode() !== "ask") return false;
    file = null;
    create.disabled = true;
    status.textContent = "Export a PNG or ask the GM to set SVG upload format to Keep SVG or Transparent PNG, then paste again.";
    return true;
  };
  const update = () => {
    const text = kinds.includes("text") && input.value.trim();
    const warning = !file && text && textWarning?.(input.value);
    status.textContent = warning || (file ? file.kind + " · " + file.blob.name : text ? "Text page" : "");
    if (measure && file) status.textContent += file.size
      ? " · " + file.size.width + " × " + file.size.height + " px" : " · Checking dimensions…";
    create.disabled = Boolean(warning || framing || !field.value.trim() || !(file || text) ||
      (types && !select.value) || (measure && !file?.size));
    if (editor) editor.crop.disabled = create.disabled;
  };
  select.addEventListener("change", update);
  input.addEventListener("input", () => {
    reset();
    update();
  });
  field.addEventListener("input", update);
  input.addEventListener("paste", async event => {
    if (event.defaultPrevented || event.isComposing || require("./paste-events").bypassPaste(doc, event)) return;
    event.preventDefault();
    event.stopPropagation();
    const data = event.clipboardData;
    reset();
    input.value = "";
    update();
    if (!data || !allowTransfer(data)) return;
    const plain = _clipboardReadDataTransferText(data, "text/plain") || _clipboardReadDataTransferText(data, "text/uri-list");
    if (textWarning && /data-uuid\s*=/i.test(_clipboardReadDataTransferText(data, "text/html"))) {
      status.textContent = "Use Paste reference beside the selector for an existing document.";
      return;
    }
    const protectedUrl = require("../storage/link-policy").protectedTransferLink(data);
    if (protectedUrl || /https?:\/\//i.test(plain)) {
      if (kinds.includes("text")) input.value = plain || (typeof protectedUrl === "string" ? protectedUrl : "");
      else status.textContent = "Copy the original file instead of a web link.";
    } else if (data.files?.length || Array.from(data.types || []).includes("Files")) {
      const candidate = data.files?.length === 1 && documentFile(data.files[0]);
      if (!candidate || !kinds.includes(candidate.kind) || !canUpload()) {
        status.textContent = "Choose one compatible file and check your upload rights.";
        return;
      }
      file = candidate;
      if (declineSvgChoice()) return;
      if (portrait && require("./image-framing").asksForFrame(candidate.blob, "portrait")) {
        framing = candidate;
        update();
        try {
          const preview = await require("./image-framing").draftFrame(candidate.blob, "portrait", doc);
          if (candidate !== framing || !dialog.open) {
            preview?.dispose();
            return;
          }
          framing = null;
          editor = preview;
          editor?.mount(create, cancel, submitDraft);
        } catch {
          if (candidate === framing) {
            reset();
            status.textContent = "Could not preview this portrait. Paste a supported image to retry.";
          }
          return;
        }
      }
      if (measure) {
        update();
        try {
          candidate.size = await measure(candidate);
        } catch {
          if (candidate === file) {
            file = null;
            status.textContent = "Cannot verify this artwork. Try another file.";
          }
          return;
        }
        if (candidate !== file || !dialog.open) return;
      }
    } else if (kinds.includes("text")) {
      input.value = plain || _clipboardExtractTextFromHtml(_clipboardReadDataTransferText(data, "text/html"));
    }
    update();
  });
  dialog.addEventListener("close", () => { reset(); dialog.remove(); }, {once: true});
  cancel.addEventListener("click", () => dialog.close());
  async function submitDraft(event) {
    if (create.disabled || declineSvgChoice() || _clipboardHasPasteConflict({respectCopiedObjects: false})) return;
    const valid = () => dialog.open && button.isConnected && current();
    const draft = {name: field.value.trim(), text: input.value, file, type: select.value};
    if (editor) {
      if (!valid() || !canUpload()) return ui.notifications.warn("This destination is no longer editable.");
      editor.crop.disabled = create.disabled = input.disabled = field.disabled = select.disabled = editor.element.inert = true;
      const blob = await editor.apply(event.currentTarget === editor.crop);
      if (!dialog.open || draft.file !== file) return;
      if (!blob) {
        input.disabled = field.disabled = select.disabled = editor.element.inert = false;
        update();
        return;
      }
      draft.file = {...file, blob, original: file.blob};
      editor.dispose();
      editor = null;
    }
    create.disabled = cancel.disabled = input.disabled = field.disabled = select.disabled = true;
    dialog.addEventListener("cancel", event => event.preventDefault());
    // Count acknowledged writes even when creation fails after a successful upload.
    // Only a boolean may reach workflow diagnostics. Draft contents stay local.
    const submit = async () => {
      try {
        if (valid() && await save(draft, valid)) return true;
        ui.notifications.warn("Creation stopped. Check the destination and uploads before retrying.");
      } catch {
        ui.notifications.warn("Could not finish creation. Check file support, permissions and uploads before retrying.");
      }
      return false;
    };
    try {
      await _clipboardExecutePasteWorkflow(() => runCoreAction("directory",
        draft.file?.kind || "text", submit, draft.name + "\n" + draft.text), {
        respectCopiedObjects: false, privateChat: true, notifyError: false,
      });
    } finally {
      dialog.close();
    }
  }
  create.addEventListener("click", submitDraft);
  doc.body.append(dialog);
  dialog.showModal();
}

module.exports = {addAction, openDraft};
