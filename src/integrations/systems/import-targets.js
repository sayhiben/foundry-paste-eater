const {bindSheet, canEdit, canCreate} = require("./receivers");
const {_clipboardEscapeHtml} = require("../../text");

const object = value => value && typeof value === "object" && !Array.isArray(value);
const named = value => typeof value === "string" && !!value.trim() && value.length <= 240 && !/[<>\p{Cc}]/u.test(value);
const count = n => Number.isSafeInteger(n) && n >= 0;

// Foundry enriches links and rolls after parsing HTML entities.
function inert(text) {
  return _clipboardEscapeHtml(text).replace(/@(?=[a-z]+\[)/gi, "@\u200b").replaceAll("[[", "[\u200b[");
}

// Bind a single visible, focusable destination. Never use a whole sheet,
// a hidden file input or the application behind the one receiving paste.
function sheetImport(app, {systemId, surface, anchor, accepts, label}) {
  const doc = app.document ?? app.object;
  const root = app.element?.nodeType === 1 ? app.element : app.element?.[0];
  if (game.system.id !== systemId || !root?.isConnected || app.isEditable === false ||
      !accepts(doc) || !canEdit(doc)) return;
  const container = root.querySelector(anchor);
  if (!container || container.querySelector(".pe-" + surface)) return;
  const target = root.ownerDocument.createElement("div");
  target.tabIndex = 0;
  target.className = "form-group pe-" + surface;
  target.setAttribute("aria-keyshortcuts", "Control+V Meta+V");
  target.textContent = label;
  container.prepend(target);
  bindSheet(target, {app, receiverId: "system:" + systemId, surface,
    accepts: current => container.contains(target) && accepts(current)});
}

function hasType(documentName, type) {
  if (CONFIG[documentName]?.dataModels?.[type]) return true;
  // JaredStowell's SR2 uses the native template.json data model.
  return game.system.id === "shadowrun2e" && !!(game.model?.[documentName]?.[type] ||
    game.system.documentTypes?.[documentName]?.[type]);
}

function canMakeActor(type) {
  return canCreate("Actor") && hasType("Actor", type) && typeof CONFIG.Actor.documentClass.create === "function";
}

function canEmbed(item, actor) {
  const Item = CONFIG.Item?.documentClass;
  if (!hasType("Item", item.type) || typeof Item !== "function") return false;
  const draft = new Item(item, {parent: actor, strict: true});
  return draft.canUserModify(game.user, "create") === true;
}

// Validate the proposed embedded collection before committing the Actor.
// Only use approved fields assembled by an installed-system mapper.
async function createActor(data, view, current) {
  if (!current() || !canMakeActor(data.type)) return null;
  const Actor = CONFIG.Actor.documentClass;
  const source = {...data, folder: view.folder ?? null};
  if (data.items?.length) {
    const draft = new Actor({...source, items: []}, {strict: true});
    if (!data.items.every(item => canEmbed(item, draft))) {
      ui.notifications.warn("Check permission to create all the embedded Items before importing.");
      return null;
    }
  }
  return current() ? Actor.create(source) : null;
}

module.exports = {object, named, count, inert, sheetImport, hasType, canMakeActor, canEmbed, createActor};
