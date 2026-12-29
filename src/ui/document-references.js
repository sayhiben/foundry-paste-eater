const {_clipboardReadDataTransferText: read, _clipboardParseClipboardHtml} = require("../transfer-text");
const {_clipboardHasPasteConflict, _clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");

// Only these native configuration sheets and fields own reference paste.
// Keep the menu's available options and the current child-parent relationship.
const fields = {
  Scene: {
    journal: {type: "JournalEntry"},
    journalEntryPage: {type: "JournalEntryPage", parent: "journal"},
    playlist: {type: "Playlist"},
    playlistSound: {type: "PlaylistSound", parent: "playlist"},
  },
  Note: {
    entryId: {type: "JournalEntry"},
    pageId: {type: "JournalEntryPage", parent: "entryId"},
  },
  User: {character: {type: "Actor"}},
  TableResult: {documentUuid: {single: true}},
  RegionBehavior: {
    "system.destinations": {type: "Region", behavior: "teleportToken", single: false},
    "system.effects": {type: "ActiveEffect", behavior: "applyActiveEffect", single: false},
    "system.uuid": {type: "Macro", behavior: "executeMacro", single: true},
  },
};

const selectors = new WeakMap();

function registerDocumentSelectors() {
  for (const type of Object.keys(fields)) Hooks.on("render" + type + "Config", bindSelectors);
}

function writable(app, doc) {
  const sheet = foundry.applications.sheets?.[doc?.documentName + "Config"];
  return sheet && app instanceof sheet && app.rendered && !app.options?.form?.submitOnChange &&
    doc === app.document && doc.id && (!doc.pack || game.packs.get(doc.pack)?.locked === false) && app.isEditable &&
    (!doc.collection?.get || doc.collection.get(doc.id) === doc) && doc.canUserModify?.(game.user, "update", {});
}

function bindSelectors(app) {
  const doc = app.document;
  if (!writable(app, doc)) return;
  for (const [name, rule] of Object.entries(fields[doc.documentName])) {
    const tagged = rule.single !== undefined;
    const tag = tagged ? "document-tags" : "select";
    const field = app.element.querySelector(tag + '[name="' + name + '"]');
    if (!field || field.disabled || (rule.behavior && rule.behavior !== doc.type)) continue;
    const binding = {app, doc, field, rule, name};
    if (tagged) {
      const input = field.querySelector("input[type=text]");
      if (input) selectors.set(input, binding);
      continue;
    }

    // Some browsers never deliver a paste event to a native dropdown.
    // Give it an adjacent, unnamed input, without adding data to a submission.
    if (selectors.has(field)) continue;
    const owner = field.ownerDocument;
    const button = owner.createElement("button");
    button.type = "button";
    button.className = "icon fa-solid fa-clipboard";
    button.title = "Paste reference for " + rule.type.replace(/([a-z])([A-Z])/g, "$1 $2");
    button.setAttribute("aria-label", button.title);
    button.dataset.pasteReference = name;
    const box = owner.createElement("input");
    box.type = "text";
    box.hidden = true;
    box.placeholder = "Paste a UUID or document link";
    box.setAttribute("aria-label", button.title);
    const close = () => {
      box.hidden = true;
      box.value = "";
      field.focus();
    };
    button.addEventListener("click", () => {
      if (!box.hidden) return close();
      box.hidden = false;
      box.focus();
    });
    box.addEventListener("keydown", event => {
      if (!["Escape", "Enter"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    });
    field.after(button, box);
    selectors.set(field, binding);
    selectors.set(box, {...binding, close});
    if (doc.documentName === "Scene") require("./scene-links").addSceneLink(binding, writable);
  }
}

function documentSelector(target) {
  const binding = selectors.get(target);
  if (!binding) return null;
  const {app, doc, field, rule, name} = binding;
  if (!writable(app, doc) || !app.element.contains(field) || !app.element.contains(target) ||
      name !== field.getAttribute("name") || field.disabled || field.closest("[hidden], [inert], :disabled, [readonly]") ||
      field.checkVisibility?.({visibilityProperty: true}) === false) return null;
  if (doc.documentName === "TableResult" && app.form?.elements.type?.value !== "document") return null;
  if (rule.single !== undefined && (!field.contains(target) || target.value || field.editable === false ||
      field.single !== rule.single || (field.type && field.type !== rule.type) ||
      (rule.behavior && rule.behavior !== doc.type))) return null;
  const key = rule.parent && app.form.elements[rule.parent]?.value;
  const parent = key && (rule.parent === "playlist" ? game.playlists : game.journal).get(key);
  if (rule.parent && !parent) return null;
  return {...binding, target, parent, before: JSON.stringify([field.value, target.value])};
}

function readReference(transfer) {
  if (transfer?.files?.length || Array.from(transfer?.items || []).some(item => item.kind === "file")) return null;
  const text = read(transfer, "text/plain").trim();
  const html = read(transfer, "text/html");
  if (text.length > 2048 || html.length > 16384 || read(transfer, "text/uri-list")) return null;
  const link = /^@UUID\[([^\]]+)\](?:\{[^{}\r\n]*\})?$/.exec(text);
  let uuid = link?.[1] || text;
  let type;
  if (text.startsWith("{")) {
    try {
      const data = JSON.parse(text);
      if (typeof data.type !== "string" || typeof data.uuid !== "string" || Object.keys(data).length !== 2) return null;
      ({uuid, type} = data);
    } catch {
      return null;
    }
  }
  if (html) {
    const fragment = _clipboardParseClipboardHtml(html);
    const links = fragment.querySelectorAll("a[data-uuid]");
    if (links.length !== 1 || fragment.textContent.trim() !== links[0].textContent.trim() ||
        fragment.querySelector("img, video, audio, iframe, a:not([data-uuid])")) return null;
    const id = links[0].dataset.uuid;
    if (uuid && uuid !== id && (link || type || /^(?:\.|[A-Z]\w*\.)/.test(text) || text !== fragment.textContent.trim())) return null;
    uuid = id;
  }
  if (!/^(?:\.{1,6}[\w-]+|[A-Z]\w*\.[\w-]+)(?:\.[\w-]+)*$/.test(uuid)) return null;
  return {uuid, type};
}

function readable(doc) {
  return Boolean(doc?.id && doc.visible !== false && doc.testUserPermission?.(game.user, "OBSERVER") &&
    (!doc.collection?.get || doc.collection.get(doc.id) === doc));
}

async function stageReference(state, {uuid, type}) {
  const {field, doc, target, rule, parent} = state;
  const relative = parent || doc;
  if (parent && !readable(parent)) return false;
  if (uuid.startsWith("Compendium.")) {
    if (rule.single === undefined) return false;
    const pack = game.packs.get(uuid.split(".").slice(1, 3).join("."));
    if (!pack?.visible || !pack.testUserPermission(game.user, "OBSERVER")) return false;
  }
  const ref = await foundry.utils.fromUuid(uuid, {relative});
  if (!readable(ref) || (type && ref.documentName !== type) || (ref.parent && !readable(ref.parent)) ||
      (rule.type && ref.documentName !== rule.type) || (parent && (ref.parent !== parent || !readable(parent))) ||
      (!uuid.startsWith(".") && ref.uuid !== uuid)) return false;
  const current = documentSelector(target);
  if (!current || current.field !== field || current.doc !== doc || current.parent !== parent || current.before !== state.before ||
      target.ownerDocument.activeElement !== target) return false;

  if (rule.single === undefined) {
    if (ref.pack || !Array.from(field.options).some(option => option.value === ref.id &&
        !option.matches(":disabled") && !option.closest("optgroup[disabled]"))) return false;
    field.value = ref.id;
    const InputEvent = field.ownerDocument.defaultView.Event;
    field.dispatchEvent(new InputEvent("input", {bubbles: true}));
    field.dispatchEvent(new InputEvent("change", {bubbles: true}));
    state.close?.();
  } else if (rule.single) field.value = ref.uuid;
  else {
    const values = field.value;
    if (!Array.isArray(values) || values.includes(ref.uuid) || values.length >= field.max) return false;
    field.value = [...values, ref.uuid];
  }
  return true;
}

function pasteDocumentReference(event, state) {
  const options = {respectCopiedObjects: false};
  if (_clipboardHasPasteConflict(options)) return;
  const reference = readReference(event.clipboardData);
  if (!reference) return;
  event.preventDefault();
  event.stopPropagation();
  return _clipboardExecutePasteWorkflow(async () => {
    try {
      if (await stageReference(state, reference)) return true;
    } catch {
      // No UUID, inaccessible document name or parser details in notifications.
    }
    ui.notifications.warn("Choose one readable reference matching this field and its selected parent.");
    return false;
  }, options);
}

module.exports = {registerDocumentSelectors, documentSelector, pasteDocumentReference};
