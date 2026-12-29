const {_clipboardReadDataTransferText} = require("../../transfer-text");
const {_clipboardCanReplaceDocument, _clipboardHasCopiedObjects, _clipboardGetControlledPlaceables} = require("../../context");
const {compatibleFormat} = require("../../storage/media-capabilities");
const {_clipboardIsGifMedia} = require("../../media");

const ID = "multi-token-edit";
const form = "#mass-edit-presets, .mass-edit, [id*='mass-edit'], .me-preset-browser";
const types = ["Tile", "Token"];

// Mass Edit 3.3.9 Preset.toJSON serializes both modifier maps as entry lists.
// Only recognize this signature. Never inspect or run pre/post spawn scripts.
function isMassEditPreset(text) {
  if (typeof text !== "string" || text.length > 262144 || !text.includes('"randomize"')) return false;
  try {
    const value = JSON.parse(text);
    const rows = Array.isArray(value) ? value : [value];
    return rows.length > 0 && rows.every(row => typeof row?.documentName === "string" && row.documentName.trim() &&
      typeof row.name === "string" && Array.isArray(row.data) && Array.isArray(row.randomize) && Array.isArray(row.addSubtract));
  } catch {
    return false;
  }
}

function massEditOwnsPaste(event, target = event?.target) {
  if (!game.modules.get(ID)?.active) return false;
  const owner = target?.ownerDocument ?? event?.currentTarget;
  const foreground = ui.activeWindow;
  const root = foreground?.element?.nodeType === 1 ? foreground.element : foreground?.element?.[0];
  if (target?.closest?.(form) || event?.composedPath?.().some(node => node?.matches?.(form)) ||
      (root?.isConnected && root.ownerDocument === owner && foreground.rendered && !foreground.minimized &&
        root.matches(form) && (root.contains(owner.activeElement) || owner.activeElement?.matches?.(".game")))) return true;
  for (let focus = owner?.activeElement; focus; focus = focus.shadowRoot?.activeElement) {
    if (focus.closest?.(form)) return true;
  }
  const transfer = event?.clipboardData;
  if (!target?.matches?.(".game") || transfer?.files?.length || Array.from(transfer?.items || []).some(item => item.kind === "file")) return false;
  return ["text/plain", "application/json"].some(type => isMassEditPreset(_clipboardReadDataTransferText(transfer, type)));
}

function available() {
  const module = game.modules.get(ID);
  return module?.active && (globalThis.MassEdit || module.api);
}

// An actorless Token can display Foundry's placeholder while its stored
// texture contains the uploaded path. Undo must compare and restore the
// persisted value, including a newer edit hidden by that placeholder.
function texturePath(doc) {
  return (doc._source?.texture ?? doc.texture)?.src;
}

function capture(tiles, tokens) {
  const unique = new Map();
  for (const placeable of [...tiles, ...tokens]) {
    const doc = placeable.document;
    const type = doc?.documentName;
    if (!types.includes(type)) continue;
    if (!doc.id || placeable.destroyed || placeable.controlled === false || typeof texturePath(doc) !== "string") return [];
    const key = type + "." + doc.id;
    if (unique.has(key) && unique.get(key).doc !== doc) return [];
    unique.set(key, {type, doc, id: doc.id, before: texturePath(doc)});
  }
  return Array.from(unique.values());
}

function editable({doc, type, id}, {scene, level, user}) {
  return game.user === user && canvas.ready && canvas.scene === scene && canvas.level === level &&
    doc.id === id && !doc.locked && doc.isOwner && doc.canUserModify?.(user, "update") === true &&
    _clipboardCanReplaceDocument(type, doc) && (!doc.parent || doc.parent === scene) &&
    (!scene.getEmbeddedDocument || scene.getEmbeddedDocument(type, id) === doc) &&
    (!level || doc.includedInLevel?.(level.id) !== false);
}

// Foundry 14 stores history separately on each layer. A mixed batch uses a
// single explicit recovery action, never an injected Ctrl+Z handler. Restore
// only paths still owned by this write and leave every other field untouched.
async function offerUndo(plan, changed, path) {
  const {scene, rows} = plan;
  const count = changed.length;
  const undo = await foundry.applications.api.DialogV2.wait({
    window: {title: "Batch texture replacement"}, modal: false, rejectClose: false,
    content: '<p>Updated ' + count + ' of ' + rows.length + ' selected textures. Ctrl+Z works by layer. ' +
      'Undo batch restores only textures that have not changed since this paste.</p>',
    buttons: [
      {action: "undo", label: "Undo batch", callback: () => true},
      {action: "keep", label: "Keep changes", default: true, callback: () => false},
    ],
  });
  if (undo !== true) return;
  let restored = 0;
  for (const type of types) {
    const writable = changed.filter(row => row.type === type && texturePath(row.doc) === path && editable(row, plan));
    if (!writable.length) continue;
    await scene.updateEmbeddedDocuments(type, writable.map(row => ({_id: row.id, "texture.src": row.before})), {isUndo: true});
    restored += writable.filter(row => texturePath(row.doc) === row.before).length;
  }
  if (restored !== count) ui.notifications.warn("Restored " + restored + " of " + count + " textures. Check changed targets and permissions.");
  else ui.notifications.info("Restored " + restored + " textures.");
}

const massEdit = {
  moduleId: ID, label: "Baileywiki Mass Edit", targets: ["canvas", "sheet"],
  kinds: ["image", "video", "text", "json", "html", "pdf", "audio"], subfolders: ["pasted-textures"],
  shouldYield: ctx => massEditOwnsPaste(ctx.rawEvent, ctx.activeElement) || (!ctx.files.length && isMassEditPreset(ctx.text)),
  resolveActions(ctx) {
    const {scene, controlledTiles, controlledTokens, files} = ctx;
    const api = available();
    // Only the core texture workflow offers a GIF rendition before upload.
    if (!api || ctx.target !== "canvas" || ctx.kind !== "image" || files.length !== 1 || !scene || _clipboardIsGifMedia({blob: files[0]}) ||
        !compatibleFormat({blob: files[0]}, "image") || !foundry.applications.api?.DialogV2?.wait) return [];
    const rows = capture(controlledTiles, controlledTokens);
    if (rows.length < 2) return [];
    const plan = {scene, rows, level: canvas.level, user: game.user};
    const isCurrent = () => {
      const objects = canvas.regions?.clipboard?.objects;
      if (available() !== api || _clipboardHasCopiedObjects() || objects?.length || objects?.size) return false;
      const live = capture(_clipboardGetControlledPlaceables(canvas.tiles), _clipboardGetControlledPlaceables(canvas.tokens));
      return live.length === rows.length && rows.every(row => editable(row, plan) && live.some(entry => entry.doc === row.doc) &&
        texturePath(row.doc) === (row.after ?? row.before));
    };
    if (!isCurrent()) return [];
    const counts = types.map(type => {
      const n = rows.filter(row => row.type === type).length;
      return n ? n + " " + type + (n === 1 ? "" : "s") : "";
    }).filter(Boolean).join(", ");
    return [{
      id: "mass-edit:bulk-replace-texture", icon: "fa-solid fa-object-group", priority: 82, isCurrent,
      label: "Batch-Replace Texture on " + rows.length + " Selected Placeables (" + counts + ", this scene only)",
      async execute(c) {
        const path = await c.ensureUploaded(files[0], "pasted-textures");
        const changed = [];
        try {
          for (const type of types) {
            const group = rows.filter(row => row.type === type);
            if (!group.length) continue;
            if (!c.isCurrent()) break;
            await scene.updateEmbeddedDocuments(type, group.map(row => ({_id: row.id, "texture.src": path})));
            for (const row of group) {
              if (texturePath(row.doc) !== path) continue;
              row.after = path;
              changed.push(row);
            }
            if (group.some(row => !row.after)) break;
          }
        } catch {
          // A failure in one layer never retries or silently redirects to core.
        }
        const complete = changed.length === rows.length;
        if (!complete) ui.notifications.warn("Batch stopped. Updated " + changed.length + " of " + rows.length + " selected textures.");
        if (changed.length) void offerUndo(plan, changed, path).catch(() =>
          ui.notifications.warn("Could not finish the batch undo. Check the affected textures."));
        return complete;
      },
    }];
  },
};

module.exports = {massEdit, massEditOwnsPaste, isMassEditPreset};
