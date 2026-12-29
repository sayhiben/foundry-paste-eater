const {compatibleFormat} = require("../../storage/media-capabilities");
const {withDialogFocus} = require("../../ui/dialog-focus");

const ID = "monks-active-tiles";
const unavailable = "[hidden], .hidden, [inert], [disabled], :disabled, [readonly], [aria-disabled=true], [aria-readonly=true], [aria-hidden=true], .tab:not(.active)";
const control = "input, textarea, select, button, a, [contenteditable], .ProseMirror, prose-mirror, .editor-content, [role=textbox]";

function available() {
  const mod = game.modules.get(ID);
  return mod?.active && mod.version === "14.01" && Boolean(game.MonksActiveTiles?.triggerActions);
}

function editable(tile) {
  return tile?.documentName === "Tile" && tile.isOwner && !tile.locked &&
    tile.canUserModify?.(game.user, "update") === true &&
    (!tile.parent?.getEmbeddedDocument || tile.parent.getEmbeddedDocument("Tile", tile.id) === tile);
}

function visible(element) {
  if (!element?.isConnected || element.closest(unavailable) ||
      element.checkVisibility?.({visibilityProperty: true, opacityProperty: true}) === false) return false;
  const doc = element.ownerDocument;
  const rect = element.getBoundingClientRect();
  if (!doc.elementFromPoint || !rect.width || !rect.height) return true;
  return element.contains(doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
}

function live(app) {
  const root = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
  return root?.isConnected && app.rendered && app.isEditable !== false && !app.isView && !app.minimized;
}

// Match the live picker with its declared control, never a nearby text box.
// The Tile's hidden _file-list is an implementation detail, not a picker.
function pickers(panel, definitions, kind) {
  const candidates = [];
  for (const picker of panel.querySelectorAll("file-picker[name], button.file-picker[data-target]")) {
    const host = picker.matches("file-picker");
    const name = host ? picker.getAttribute("name") : picker.dataset.target;
    const subtype = host ? picker.getAttribute("typeof") : picker.dataset.type;
    if (subtype !== kind && !(subtype === "imagevideo" && ["image", "video"].includes(kind))) continue;
    if (definitions ? !definitions.some(ctrl => ctrl.type === "filepicker" && ctrl.subtype === subtype &&
        "data." + ctrl.id === name) : !name.startsWith("flags." + ID + ".")) continue;
    const fields = host ? [picker] : Array.from(panel.querySelectorAll("input[name]"))
      .filter(input => input.name === name && input.type === "text");
    if (fields.length !== 1 || !visible(picker) || !visible(fields[0])) continue;
    candidates.push({picker, field: fields[0]});
  }
  return candidates;
}

function ownerFor(target, event) {
  if (!available() || !target?.isConnected) return null;
  const host = target.getRootNode().host || target;
  const {app, appRoot} = require("../../field-targets")._clipboardGetAppFromElement(host);
  if (!live(app) || !appRoot?.contains(host)) return null;
  const dialog = appRoot.id === "trigger-action";
  const parent = dialog ? app.options?.parent : app;
  const doc = parent?.document ?? parent?.object;
  if (!live(parent) || !editable(doc)) return null;
  const panel = dialog ? appRoot : host.closest(
    ".tab.active[data-tab=activetile][data-group=sheet], .matt-tab.active[data-tab^='trigger-']"
  );
  if (dialog ? parent.actionconfig !== app : !panel || !appRoot.classList.contains(ID)) return null;
  const focus = host.closest("file-picker") || host;
  if (!focus.matches("file-picker, input[type=text], input:not([type])") && focus.closest(control)) return null;
  if (target !== host && (!host.matches("file-picker") || target.matches(unavailable))) return null;
  const pathPicker = event?.composedPath?.().find(node => node?.matches?.("file-picker"));
  if (pathPicker && pathPicker !== focus) return null;
  const action = dialog && panel.querySelector("select[name=action]")?.value;
  const definitions = dialog && game.MonksActiveTiles.triggerActions[action]?.ctrls;
  if (dialog && !Array.isArray(definitions)) return null;
  return {target, app, doc, panel, focus, definitions, action};
}

function resolvePicker(owner, kind) {
  const {panel, definitions, focus} = owner;
  const choices = pickers(panel, definitions, kind);
  if (focus.matches("file-picker, input")) {
    const focused = choices.filter(({field}) => field === focus);
    return focused.length === 1 ? focused[0] : null;
  }
  return choices.length === 1 ? choices[0] : null;
}

function mattSheetTarget(target, event) {
  try {
    const owner = ownerFor(target, event);
    if (owner && monksActiveTiles.kinds.some(kind => resolvePicker(owner, kind))) {
      return {target, app: owner.app, doc: owner.doc, matt: true};
    }
  } catch { /* Optional or closing applications must leave ordinary paste alone. */ }
  return null;
}

function stage(ctx) {
  const owner = ownerFor(ctx.activeElement, ctx.rawEvent);
  if (!owner || owner.app !== ctx.activeWindow || owner.doc !== ctx.activeDocument) return [];
  const choice = resolvePicker(owner, ctx.kind);
  if (!choice) return [];
  const {field, picker} = choice;
  const value = field.value;
  const flags = JSON.stringify(owner.doc.flags?.[ID]);
  return [{
    id: "matt:fill-dialog-input", label: "Fill MATT File Field", icon: "fa-solid fa-file-import",
    priority: 100, exclusive: true,
    isCurrent() {
      const live = ownerFor(ctx.activeElement);
      if (!live || live.app !== owner.app || live.doc !== owner.doc || live.action !== owner.action ||
          live.panel !== owner.panel || field.value !== value || JSON.stringify(live.doc.flags?.[ID]) !== flags) return false;
      const next = resolvePicker(live, ctx.kind);
      return next?.field === field && next.picker === picker;
    },
    async execute(c) {
      if (!c.isCurrent()) return false;
      const path = await c.ensureUploaded(c.files[0], "matt-assets");
      if (!path || !c.isCurrent()) return false;
      field.value = path;
      for (const type of ["input", "change"]) {
        field.dispatchEvent(new field.ownerDocument.defaultView.Event(type, {bubbles: true, composed: true}));
      }
    },
  }];
}

function supportsPlaySound() {
  const sound = game.MonksActiveTiles.triggerActions.playsound;
  return sound?.values?.audiofor?.everyone && sound.ctrls?.some(ctrl =>
    ctrl.id === "audiofile" && ctrl.type === "filepicker" && ctrl.subtype === "audio") &&
    [["audiofor", "list"], ["volume", "slider"], ["loop", "checkbox"]].every(([id, type]) =>
      sound.ctrls.some(ctrl => ctrl.id === id && ctrl.type === type));
}

function flagsFor(tile) {
  const flags = tile.flags?.[ID];
  if (!flags || typeof flags !== "object" || Array.isArray(flags) || (tile._source?.flags && !tile._source.flags[ID]) ||
      typeof tile.getFlag !== "function" || typeof tile.setFlag !== "function" ||
      (!("files" in flags) && !("actions" in flags))) return null;
  for (const key of ["files", "actions"]) {
    if (!(key in flags)) continue;
    const list = tile.getFlag(ID, key);
    const ids = new Set();
    if (!Array.isArray(list)) return null;
    for (const item of list) {
      const name = key === "files" ? item?.name : item?.action;
      if (typeof name !== "string" || !name.trim() || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) return null;
      if (key === "files" && item.selected !== undefined && typeof item.selected !== "boolean") return null;
      if (key === "actions" && item.data !== undefined &&
          (!item.data || typeof item.data !== "object" || Array.isArray(item.data))) return null;
      ids.add(item.id);
    }
  }
  return JSON.stringify(flags);
}

function append(ctx) {
  const {_clipboardGetControlledPlaceables} = require("../../canvas/selection");
  const {_clipboardCanReplaceDocument} = require("../../canvas/eligibility");
  const placeable = ctx.controlledTiles[0];
  const tile = placeable?.document;
  if (!tile || ctx.controlledTiles.length !== 1 || ctx.controlledTokens.length || !ctx.scene) return [];
  const audio = ctx.kind === "audio";
  const key = audio ? "actions" : "files";
  const version = flagsFor(tile);
  const isCurrent = () => {
    if (!available() || !editable(tile) || !_clipboardCanReplaceDocument("Tile", tile) ||
        tile.parent !== ctx.scene || placeable.destroyed || placeable.controlled === false ||
        (audio && (!supportsPlaySound() || !foundry.applications.api?.DialogV2?.confirm))) return false;
    const selected = _clipboardGetControlledPlaceables(canvas.tiles);
    if (selected.length !== 1 || selected[0] !== placeable || placeable.document !== tile ||
        _clipboardGetControlledPlaceables(canvas.tokens).length || _clipboardGetControlledPlaceables(canvas.notes).length) return false;
    // MATT stages unsaved changes on the Tile's in-memory flags.
    const apps = require("../../field-targets")._clipboardIterateApplicationInstances();
    if (apps.some(app => app.rendered && (app.document ?? app.object) === tile)) return false;
    return flagsFor(tile) === version;
  };
  if (!version || !isCurrent()) return [];
  return [{
    id: audio ? "matt:append-playsound-action" : "matt:append-tile-file",
    label: audio ? "Add MATT Play Sound Action" : "Append to MATT Tile Files",
    icon: audio ? "fa-solid fa-music" : "fa-solid fa-images",
    priority: audio ? 80 : 75, isCurrent,
    async execute(c) {
      if (audio) {
        const confirmed = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
          render, window: {title: "Add MATT Play Sound Action"},
          content: "<p>Play this sound when the Tile triggers? Everyone will hear it at 100% volume, with no loop.</p>",
          defaultYes: false, rejectClose: false,
        }), c.activeElement);
        if (confirmed !== true) return false;
      }
      if (!c.isCurrent()) return false;
      const path = await c.ensureUploaded(c.files[0], audio ? "matt-audio" : "matt-assets");
      if (!path || !c.isCurrent()) return false;
      const list = structuredClone(tile.getFlag(ID, key) ?? []);
      const id = foundry.utils.randomID();
      if (!id || list.some(item => item.id === id)) return false;
      list.push(audio ? {id, action: "playsound", data: {audiofile: path, audiofor: "everyone", volume: 1, loop: false}}
        : {id, name: path, selected: false});
      await tile.setFlag(ID, key, list);
    },
  }];
}

const monksActiveTiles = {
  moduleId: ID,
  label: "Monk's Active Tile Triggers",
  targets: ["canvas", "sheet"],
  kinds: ["image", "video", "audio"],
  subfolders: ["matt-assets", "matt-audio"],
  isAvailable: available,
  resolveActions(ctx) {
    if (ctx.files.length !== 1 || !compatibleFormat({blob: ctx.files[0]}, ctx.kind)) return [];
    return ctx.target === "sheet" ? stage(ctx) : append(ctx);
  },
};

module.exports = {monksActiveTiles, mattSheetTarget};
