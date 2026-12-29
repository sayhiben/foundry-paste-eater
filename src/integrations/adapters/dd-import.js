/* global DDImporter */
const {checkBatch} = require("../../storage/budgets");
const {_clipboardHasCoreFileUploadPermissions} = require("../../storage/permissions");
const {_clipboardReadDataTransferText: read} = require("../../transfer-text");
const {parseJson} = require("../systems/structured");

const ID = "dd-import";
const extension = /\.(dd2vtt|df2vtt|uvtt)$/i;
const manual = "Open Universal Battlemap Importer in Scenes and choose the map files manually.";

function isUvttFile(file) {
  return !!file?.size && extension.test(file.name);
}

// A potentially very large raster can come before or after the geometry.
// Only inspect a bounded sample here. Defer all parsing until execution.
function uvttText(data) {
  if (data?.files?.length || data?.types?.includes("Files") ||
      read(data, "text/html", null) !== "" || read(data, "text/uri-list", null) !== "") return null;
  const text = read(data, "text/plain") || read(data, "application/json");
  if (!text || !/^\s*\{/.test(text.slice(0, 1024))) return null;
  const sample = text.length > 65536 ? text.slice(0, 32768) + " " + text.slice(-32768) : text;
  return /"resolution"\s*:/.test(sample) && /"pixels_per_grid"\s*:/.test(sample) &&
    /"line_of_sight"\s*:/.test(sample) && /"image"\s*:/.test(sample) ? text : null;
}

function positive(value) {
  return Number.isFinite(value) && value > 0;
}

async function mapTextFile(text) {
  const data = parseJson(text);
  const resolution = data?.resolution;
  if (!positive(resolution?.pixels_per_grid) || !positive(resolution.map_size?.x) || !positive(resolution.map_size?.y) ||
      !Array.isArray(data.line_of_sight) || !data.line_of_sight.every(line =>
        Array.isArray(line) && line.every(p => Number.isFinite(p?.x) && Number.isFinite(p?.y))) ||
      ["lights", "portals"].some(key => data[key] !== undefined && !Array.isArray(data[key])) ||
      typeof data.image !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(data.image)) return null;
  const binary = atob(data.image);
  if (btoa(binary) !== data.image) return null;
  const type = binary.startsWith("\x89PNG") ? "png" : binary.startsWith("\xff\xd8\xff") ? "jpeg"
    : binary.startsWith("RIFF") && binary.slice(8, 12) === "WEBP" ? "webp" : null;
  if (!type) return null;
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const raster = new File([bytes], "map." + type, {type: "image/" + type});
  await require("../../storage/media-response").verifyLocalFile(raster);
  return new File([text], "battlemap.uvtt", {type: "application/json"});
}

function allowed() {
  return game.modules.get(ID)?.active && game.user?.isGM && CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) === true &&
    _clipboardHasCoreFileUploadPermissions();
}

function warnImport(message) {
  ui.notifications.warn(message);
  return false;
}

async function openImporter(ctx) {
  let files = ctx.files;
  if (!ctx.isCurrent()) return false;
  try {
    if (!files.length) {
      const file = await mapTextFile(ctx.text);
      if (!file) return warnImport("Check the Universal VTT map, or save it as a .uvtt file and choose it in Scenes.");
      files = [file];
    }
    checkBatch(files);
  } catch (error) {
    return warnImport(error?.clipboardBudget ? error.message : "Check the map image and grid. " + manual);
  }
  if (!ctx.isCurrent()) return false;
  if (document.getElementById("dd-importer") || foundry.applications.instances?.get("dd-importer")?.rendered) {
    return warnImport("Finish or close the open map import before starting another.");
  }
  // 6.1.2 defines a classic script lexical binding, not a module API.
  const Importer = typeof DDImporter === "function" ? DDImporter : game.modules.get(ID)?.api?.DDImporter;
  if (typeof Importer !== "function") return warnImport(manual);
  let app;
  try {
    app = new Importer();
    await app.render({force: true});
    const root = app.element;
    const current = () => root?.isConnected && root.id === "dd-importer" && app.element === root &&
      root.ownerDocument.getElementById(root.id) === root && ctx.isCurrent(root);
    if (!current()) throw new Error();
    const win = root.ownerDocument.defaultView;
    for (const [i, file] of files.entries()) {
      if (i) root.querySelector('[data-action="addFile"]')?.click();
      const field = root.querySelector('input[type="file"][name="file' + i + '"]');
      if (!current() || !field || field.disabled || field.files.length) throw new Error();
      const transfer = new win.DataTransfer();
      transfer.items.add(file);
      field.files = transfer.files;
      if (field.files.length !== 1 || field.files[0] !== file) throw new Error();
      field.dispatchEvent(new win.Event("change", {bubbles: true}));
    }
    const name = root.querySelector('input[name="sceneName"]');
    if (!name || !current()) throw new Error();
    if (!name.value.trim()) name.value = files[0].name.replace(extension, "");
    return true;
  } catch {
    try { await app?.close(); } catch { /* Keep integration errors private. */ }
    return warnImport(manual);
  }
}

const ddImport = {
  moduleId: ID, label: "Universal Battlemap Importer", targets: ["canvas"], kinds: ["uvtt"],
  resolveActions(ctx) {
    if (!allowed() || (ctx.files.length ? !ctx.files.every(isUvttFile) : !ctx.text)) return [];
    return [{
      id: "dd-import:import-uvtt", label: "Review Universal VTT map", icon: "fa-solid fa-map",
      priority: 100, exclusive: true, isCurrent: allowed, execute: openImporter,
    }];
  },
};

module.exports = {ddImport, uvttText, isUvttFile};
