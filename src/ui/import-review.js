const {checkBatch} = require("../storage/budgets");
const {readBytes} = require("../storage/media-response");
const {_clipboardReadDataTransferText: read} = require("../transfer-text");

// The core dialog holds its destination in a private callback. Capture the
// actual directory row for the duration of Import Data, never infer it from
// a filename, the last selection, or even a unique document name.
const opening = new Set();

function writable(doc) {
  return doc?.id && !doc.pack && !doc.parent && doc.isOwner &&
    game.collections.get(doc.documentName)?.get(doc.id) === doc && doc.canUserModify(game.user, "update", {});
}

function registerImports() {
  for (const type of ["Item", "Actor", "JournalEntry", "Macro", "RollTable", "Playlist", "Cards"]) {
    Hooks.on("get" + type + "ContextOptions", (directory, items) => {
      if (!directory.collection || directory.collection !== game.collections.get(type)) return;
      const action = items.find(item => item.label === "SIDEBAR.Import");
      const open = action?.onClick;
      if (!open) return;
      action.onClick = async function(event, row) {
        const doc = directory.collection.get(row.closest("[data-entry-id]")?.dataset.entryId);
        if (!writable(doc)) return open.call(this, event, row);
        const request = {doc};
        opening.add(request);
        try {
          return await open.call(this, event, row);
        } finally {
          opening.delete(request);
        }
      };
    });
  }
  Hooks.on("renderDialogV2", bindImport);
}

async function readExport(transfer, doc) {
  const files = Array.from(transfer.files || []);
  const limit = 2 * 1024 * 1024;
  let text;
  if (files.length || transfer.types?.includes("Files")) {
    const [file] = files;
    if (files.length !== 1 || !/\.json$/i.test(file.name) ||
        !["", "application/json", "text/plain"].includes(file.type) || file.size > limit) return;
    checkBatch(files);
    text = new TextDecoder("utf-8", {fatal: true}).decode(await readBytes(file));
  } else {
    text = read(transfer, "text/plain");
    if (text.length > limit) return;
    const blob = new Blob([text]);
    if (blob.size > limit) return;
    checkBatch([blob]);
  }

  const source = JSON.parse(text.replace(/^\uFEFF/, ""), (key, value) => {
    if (["__proto__", "prototype", "constructor"].includes(key)) throw new Error("Unsupported key");
    return value;
  });
  const origin = source?._stats?.exportSource;
  if (!origin || origin.systemId !== game.system.id || origin.systemVersion !== game.system.version ||
      origin.coreVersion !== game.version || source._stats.coreVersion !== game.version ||
      !new RegExp("^" + doc.documentName + "\\.[a-zA-Z0-9_-]+$").test(origin.uuid) ||
      typeof source.name !== "string" || !source.name.trim() ||
      (doc.type && source.type !== doc.type) ||
      Object.keys(source).some(key => !Object.hasOwn(doc.constructor.schema.fields, key))) return;
  // Validate a separate local source. fromImport can contact the server
  // for migrations, which belong to the user's later native import.
  if (!doc.constructor.fromSource(structuredClone(source), {strict: true, dropInvalidEmbedded: false})) return;
  return {name: source.name, json: JSON.stringify(source, null, 2)};
}

function bindImport(dialog) {
  if (opening.size !== 1 || !dialog.options.buttons?.import) return;
  const [request] = opening;
  const {doc} = request;
  // DialogV2 sanitization in 14.371 removes the template’s accept attribute.
  const field = dialog.element.querySelector('input[type="file"][name="data"]');
  if (field?.accept && field.accept !== ".json") return;
  const form = field?.form;
  if (!form?.querySelector('[data-action="import"]') || !field.closest(".form-group") || field.disabled || !writable(doc) || dialog.options.window.title !==
      game.i18n.localize("DOCUMENT.ImportData") + ": " + doc.name) return;
  const [hint, warning] = form.querySelectorAll(".hint");
  if (hint?.textContent !== game.i18n.format("DOCUMENT.ImportDataHint1", {document: doc.documentName}) ||
      warning?.textContent !== game.i18n.format("DOCUMENT.ImportDataHint2", {name: doc.name})) return;
  opening.delete(request);
  const owner = field.ownerDocument;
  const panel = owner.createElement("section");
  panel.className = "paste-export";
  panel.innerHTML = '<label>Paste a matching Foundry export (up to 2 MiB)<textarea rows="4"></textarea></label>' +
    '<p role="status"></p><label hidden><input type="checkbox"> I reviewed the JSON, including any scripts. Use this file.</label>';
  field.closest(".form-group").after(panel);
  const box = panel.querySelector("textarea");
  const status = panel.querySelector("p");
  const check = panel.querySelector("input");
  const name = doc.name;
  const modified = doc._stats?.modifiedTime;
  const valid = () => field.isConnected && dialog.element.contains(field) && !field.disabled &&
    writable(doc) && doc.name === name && doc._stats?.modifiedTime === modified;
  let generation = 0;
  let candidate;
  let staged;
  function reset() {
    generation++;
    if (staged && field.files[0] === staged) field.value = "";
    candidate = staged = null;
    box.value = status.textContent = "";
    check.checked = false;
    check.parentElement.hidden = true;
  }
  field.addEventListener("change", reset);
  box.addEventListener("input", reset);
  box.addEventListener("paste", async event => {
    if (event.defaultPrevented || event.isComposing || require("./paste-events").bypassPaste(owner, event)) return;
    event.preventDefault();
    event.stopPropagation();
    reset();
    if (field.files.length) {
      status.textContent = "Clear the selected file before pasting.";
      return;
    }
    const attempt = generation;
    let result;
    try {
      result = await readExport(event.clipboardData, doc);
    } catch {
      // Neither data nor parser errors belong in public diagnostics.
    }
    if (attempt !== generation) return;
    if (!result || !valid()) {
      status.textContent = "Use a matching world export from this Foundry and system version in an editable destination.";
      return;
    }
    candidate = result.json;
    box.value = candidate;
    status.textContent = "Replace " + doc.documentName + " “" + name + "” with “" + result.name +
      "”. No new document. Review first, then choose Import to apply.";
    check.parentElement.hidden = false;
  });
  check.addEventListener("change", () => {
    if (check.checked && valid() && candidate && box.value === candidate && !field.files.length) {
      try {
        const list = new owner.defaultView.DataTransfer();
        list.items.add(new File([candidate], "reviewed-export.json", {type: "application/json"}));
        field.files = list.files;
        staged = field.files[0];
        if (staged) return;
      } catch {
        // Native chooser remains available on clients without writable FileLists.
      }
    }
    reset();
    status.textContent = "Paste again or use the native file chooser.";
  });
  const guard = event => {
    if (!staged || (valid() && field.files[0] === staged)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    reset();
    status.textContent = "The destination changed. Reopen Import Data.";
  };
  form.querySelector('[data-action="import"]').addEventListener("click", guard, true);
  form.addEventListener("submit", guard, true);
  dialog.setPosition?.({height: "auto"});
}

module.exports = {registerImports};
