const {canCreate, canEdit} = require("./receivers");
const {offer} = require("./structured");
const {hasType, canEmbed, canMakeActor, createActor, sheetImport} = require("./import-targets");
const {parseLoot, parseSwordsAndWizardryStatblock, npcSource} = require("./sw-model");
const {_clipboardCanCreateTokens} = require("../../settings");
const {_clipboardLevelData} = require("../../canvas/ownership");

function installed() {
  return game.system.id === "swords-wizardry" && game.system.version === "4.4.2" &&
    [game.system.url, game.system.manifest].some(url => /^https:\/\/github\.com\/vonkow\/swords-wizardry(\/|$)/i.test(url));
}

function inventory(doc) {
  return installed() && doc?.documentName === "Actor" && ["character", "npc"].includes(doc.type) &&
    canEdit(doc) && typeof doc.createEmbeddedDocuments === "function";
}

function treasure(view) {
  // Sheet hiding is not access control. The unidentified Item, even its
  // gmDescription, must not contain any part of the supplied secret.
  const name = "Unidentified treasure";
  const item = {name, type: "item", system: {identified: false, alias: name, description: "", gmDescription: ""}};
  const actor = view.activeDocument;
  const embed = view.surface === "inventory";
  return offer(view, {
    id: "sw:loot", label: "Create unidentified treasure", priority: 85,
    allow: () => installed() && hasType("Item", "item") && (embed ?
      inventory(actor) && canEmbed(item, actor) : canCreate("Item")),
    map: parseLoot,
    preview: () => "Players see “" + name + "” with an empty description.\n" +
      "The original name and GM lore will be omitted. Keep a private copy before continuing.",
    async apply(_model, _ctx, current) {
      if (!current()) return false;
      if (embed) return actor.createEmbeddedDocuments("Item", [item]);
      const doc = await CONFIG.Item.documentClass.create({...item, folder: view.folder ?? null});
      return doc ? [doc] : false;
    },
  });
}

function positions(view, model) {
  const {scene, level, canvasCoords: cursor} = view;
  if (view.surface !== "empty" || model.count < 2 || model.count > 24 || !scene ||
      model.hp.length && model.hp.length !== model.count ||
      scene !== canvas.scene || level !== (canvas.level ?? null) || scene.isView === false || level?.isView === false ||
      (level && (!level.id || (level.parent && level.parent !== scene) ||
        (scene.levels?.get && scene.levels.get(level.id) !== level))) ||
      !canvas.ready || !Number.isFinite(cursor?.x) || !Number.isFinite(cursor?.y) || !_clipboardCanCreateTokens() ||
      !(game.user.isGM || game.user.hasPermission?.("TOKEN_CREATE") === true) ||
      (!game.user.isGM && scene.canUserModify?.(game.user, "update") !== true) ||
      CONFIG.Token?.documentClass?.canUserCreate?.(game.user) !== true ||
      typeof scene.createEmbeddedDocuments !== "function") return null;
  const {sizeX, sizeY} = canvas.grid ?? {};
  const {sceneX: left, sceneY: top, sceneWidth: width, sceneHeight: height} = canvas.dimensions;
  if (![sizeX, sizeY, left, top, width, height].every(Number.isFinite) || sizeX <= 0 || sizeY <= 0 ||
      cursor.x < left || cursor.y < top || cursor.x >= left + width || cursor.y >= top + height ||
      typeof canvas.grid.getTopLeftPoint !== "function" || canvas.grid.isHexagonal) return null;
  const columns = Math.ceil(Math.sqrt(model.count));
  const points = [];
  for (let i = 0; i < model.count; i++) {
    const {x, y} = canvas.grid.getTopLeftPoint({
      x: cursor.x + (i % columns) * sizeX, y: cursor.y + Math.floor(i / columns) * sizeY,
    });
    if (![x, y].every(Number.isFinite) || x < left || y < top || x + sizeX > left + width || y + sizeY > top + height ||
        points.some(p => p.x === x && p.y === y)) return null;
    points.push({x, y});
  }
  return points;
}

function preview(model, points) {
  const {system} = npcSource(model, 1);
  const hp = model.hp.length ? model.hp.join(", ") + (points ? "" : " (use first)") :
    model.fixedHp || "Roll " + model.hdDiceFormula + (points ? " per creature" : " once") + ", minimum 1";
  return [model.name + " • one NPC • HD " + model.hdRaw + " • HP " + hp,
    "AC " + model.descendingAc + " [" + model.ascendingAc + "] • Save " + system.save.value,
    model.move && "Move " + model.move, model.alignment, model.cl && "CL/XP " + model.cl + "/" + model.xp,
    ...model.attacks.map(a => a.count + " × " + a.name + " (" + a.damage + ")"), system.special,
    points ? points.length + " visible, unlinked Tokens at " + points.map(p => "(" + p.x + ", " + p.y + ")").join(" ") :
      "Actor only. No Tokens will be placed."].filter(Boolean).join("\n");
}

async function createEncounter(view, model, points, current) {
  const hp = [];
  for (let i = 0; i < (points?.length ?? 1); i++) {
    if (!current()) return false;
    const value = model.hp[i] ?? model.fixedHp ?? (await new globalThis.Roll(model.hdDiceFormula).evaluate()).total;
    if (!Number.isSafeInteger(value)) return false;
    hp.push(Math.max(1, value));
  }
  const actor = await createActor(npcSource(model, hp[0]), view, current);
  if (!actor) return false;
  if (!points) return [actor];
  const result = [actor];
  try {
    if (current()) {
      const data = points.map((point, i) => ({
        ...point, ..._clipboardLevelData("Token"), width: 1, height: 1, hidden: false, name: model.name,
        actorId: actor.id, actorLink: false, delta: {system: {hp: {max: hp[i], value: hp[i]}}},
      }));
      const created = await view.scene.createEmbeddedDocuments("Token", data);
      result.push(...created);
    }
  } catch {
    // Preserve the Actor and never replay a possibly partial batch.
  }
  if (result.length !== points.length + 1) {
    ui.notifications.warn("The NPC was created. Check the scene for missing Tokens before placing any more.");
  }
  return result;
}

function mode() {
  const ascending = game.settings.get("swords-wizardry", "useAscendingAC");
  return ascending === true ? "ascending" : ascending === false ? "descending" : "ask";
}

const swordsWizardry = {
  id: "system:swords-wizardry", systemId: "swords-wizardry", label: "Swords & Wizardry",
  targets: ["canvas", "directory", "sheet"], kinds: ["text"],
  onReady() {
    Hooks.on("renderDocumentSheetV2", app => sheetImport(app, {
      systemId: "swords-wizardry", surface: "inventory", accepts: inventory, anchor: 'section.tab[data-tab="items"]',
      label: "Focus here to paste unidentified treasure",
    }));
  },
  resolveActions(view) {
    if (!installed() || view.kind !== "text" || view.files.length) return [];
    if (["items", "inventory"].includes(view.surface)) return treasure(view);
    if (!["actors", "empty"].includes(view.surface)) return [];
    const convention = mode();
    const model = parseSwordsAndWizardryStatblock(view.text, convention);
    if (!model || model.descendingAc == null) return [];
    const points = positions(view, model);
    const actions = [];
    for (const group of points ? [null, points] : [null]) {
      actions.push(...offer(view, {
        id: group ? "sw:group" : "sw:npc", priority: group ? 85 : 90,
        label: group ? "Create NPC and " + model.count + " Tokens" : "Create S&W NPC",
        allow: () => installed() && canMakeActor("npc") && (!model.attacks.length || hasType("Item", "weapon")) &&
          mode() === convention && (!group || JSON.stringify(positions(view, model)) === JSON.stringify(group)),
        map: () => model, preview: value => preview(value, group),
        apply: (value, _ctx, current) => createEncounter(view, value, group, current),
      }));
    }
    return actions;
  },
};

module.exports = {swordsWizardry, parseLoot, parseSwordsAndWizardryStatblock};
