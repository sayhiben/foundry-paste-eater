const {canCreate} = require("./receivers");
const {createActor} = require("./import-targets");
const {offer} = require("./structured");
const {_clipboardEscapeHtml} = require("../../text");

const attributes = ["Agility", "Smarts", "Spirit", "Strength", "Vigor"];
const headings = ["Attributes", "Skills", "Edges", "Hindrances", "Pace", "Parry", "Toughness", "Gear", "Special Abilities"];
const companion = "swade-npc-importer";

function spaced(label) {
  return label.split(" ").map(word => [...word].join("[ \\t]*")).join("[ \\t]+");
}

/** Repair only known headings and attribute/skill dice, never the narrative. */
function normalizeSwadeStatblock(raw) {
  let text = raw.replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n");
  for (const label of headings) {
    const pattern = new RegExp("(^|[;,| \\t])" + spaced(label) + "[ \\t]*:", "gim");
    text = text.replace(pattern, "$1" + label + ":");
  }
  return text.split("\n").map(line => {
    if (!/^[ \t]*(Attributes|Skills):/i.test(line)) return line;
    for (const key of attributes) {
      const pattern = new RegExp("\\b" + spaced(key) + "(?=[ \\t]+d[ \\t]*\\d)", "gi");
      line = line.replace(pattern, key);
    }
    return line.replace(/\bd[ \t]*(12|10|[468])\b/gi, "d$1");
  }).join("\n");
}

function trait(raw) {
  const match = /^(.{1,96}?)[ \t]+d(12|10|[468])(?:[ \t]*([+−-][ \t]*\d{1,2}))?$/i.exec(raw);
  if (!match) return null;
  return {name: match[1], die: {sides: +match[2], modifier: Number(match[3]?.replace(/[ \t]/g, "").replace("−", "-") ?? 0)}};
}

function parseSwadeNpcFallback(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]|\[\[|[@&]\w+\[|[<>]/.test(raw)) return null;
  const text = normalizeSwadeStatblock(raw).trim();
  const [name, ...lines] = text.split("\n").map(s => s.trim());
  if (!name || name.length > 100 || name.includes(":")) return null;
  const groups = new Map();
  const fields = new RegExp("^(?:(" + headings.join("|") + ")):[ \\t]*(.*)$");
  const split = new RegExp("[;,| \\t](?=(?:" + headings.join("|") + "):)");
  for (const line of lines) {
    for (const field of line.split(split)) {
      const match = fields.exec(field);
      if (!match) continue;
      if (groups.has(match[1])) return null;
      groups.set(match[1], match[2].trim().replace(/[,;|]$/, ""));
    }
  }
  const pace = /^(\d{1,3})[.;]?$/.exec(groups.get("Pace"));
  const parry = /^(\d{1,3})[.;]?$/.exec(groups.get("Parry"));
  const tough = /^(\d{1,3})\b(?:[ \t]*\((\d{1,3})\))?[.;]?$/.exec(groups.get("Toughness"));
  if (!pace || !parry || !tough || +tough[2] > +tough[1]) return null;
  const list = key => (groups.get(key) ?? "").split(/[,;]/).map(s => s.trim()).filter(Boolean);
  const dice = {};
  const attrs = list("Attributes").flatMap(value => value.split(/[ \t](?=(?:Agility|Smarts|Spirit|Strength|Vigor)[ \t]+d)/));
  if (attrs.length !== attributes.length) return null;
  for (const entry of attrs) {
    const attr = trait(entry);
    if (!attr || !attributes.includes(attr.name) || dice[attr.name.toLowerCase()]) return null;
    dice[attr.name.toLowerCase()] = attr.die;
  }
  const items = [];
  const uncertain = [];
  for (const [key, type] of [["Skills", "skill"], ["Gear", "gear"], ["Hindrances", "hindrance"], ["Edges", "edge"]]) {
    for (const entry of list(key)) {
      const value = type === "skill" ? trait(entry) : {name: entry};
      if (!value || value.name.length > 100 || /^[-–—]+$|^none$/i.test(value.name)) {
        uncertain.push(entry);
        continue;
      }
      const system = value.die ? {die: value.die} : {};
      if (type === "hindrance") system.major = /\bmajor\b/i.test(entry);
      items.push({name: value.name, type, system});
      if (items.length > 128) return null;
    }
  }
  return {name, raw, text, dice, pace: +pace[1], parry: +parry[1], toughness: +tough[1], armor: +tough[2] || 0,
    skills: list("Skills"), gear: list("Gear"), items, uncertain};
}

function npcSource(npc, folder) {
  // Use the per-NPC manual fields. Automatic calculation ignores explicit
  // totals and would recalculate armor from unequipped custom gear.
  return {type: "npc", name: npc.name, folder, items: npc.items, system: {
    attributes: Object.fromEntries(attributes.map(label => {
      const key = label.toLowerCase();
      return [key, {die: npc.dice[key]}];
    })),
    pace: {ground: npc.pace},
    stats: {parry: {value: npc.parry}, toughness: {value: npc.toughness, armor: npc.armor}},
    details: {autoCalcParry: false, autoCalcToughness: false,
      biography: {value: "<p>" + _clipboardEscapeHtml(npc.text).replace(/\n/g, "<br>") + "</p>"}},
  }};
}

function importer(view) {
  const module = game.modules.get(companion);
  if (!module?.active || module.version !== "1.0.5") return null;
  const root = (view.surface === "actors" ? view.activeWindow : ui.actors)?.element;
  const button = root?.querySelector?.(".directory-footer button#StatBlockImporterButton");
  return button?.isConnected && !button.disabled && button.ownerDocument === view.activeElement.ownerDocument ? button : null;
}

// 1.0.5 has no JS import API. Its public dialog reads the textarea first,
// and only requests a fresh clipboard read when that field is empty.
async function stage(button, text, current, capture) {
  let hook, timer;
  try {
    const form = new Promise(resolve => {
      timer = setTimeout(() => resolve(null), 3000);
      hook = Hooks.once("renderDialogV2", (app, root, _context, options) => {
        resolve(options?.isFirstRender && app.element === root && root.classList.contains("npc-importer-dialog") ? app : null);
      });
    });
    if (!current()) return false;
    button.click();
    const app = await form;
    if (!app?.rendered || foundry.applications.instances.get(app.id) !== app) return false;
    const root = app.element;
    capture(root);
    const field = root.querySelector('textarea#statBlock[name="statBlock"]');
    if (!field?.isConnected || field.disabled || field.readOnly || field.value || !current(root)) return false;
    field.value = text;
    return [];
  } finally {
    clearTimeout(timer);
    Hooks.off("renderDialogV2", hook);
  }
}

const swade = {
  id: "system:swade", systemId: "swade", label: "Savage Worlds",
  targets: ["canvas", "directory"], kinds: ["text"],
  resolveActions(view) {
    if (!["actors", "empty"].includes(view.surface) || view.kind !== "text") return [];
    const data = parseSwadeNpcFallback(view.text);
    if (!data) return [];
    const button = importer(view);
    const Actor = CONFIG.Actor?.documentClass;
    const doc = view.activeElement.ownerDocument;
    let opened;
    const allow = () => game.system.id === "swade" && game.system.version === "6.0.4" &&
      CONFIG.Actor?.documentClass === Actor && !!CONFIG.Actor?.dataModels?.npc && canCreate("Actor") &&
      (!data.items.length || (canCreate("Item") && data.items.every(item => CONFIG.Item?.dataModels?.[item.type]))) &&
      importer(view) === button && (!doc.querySelector(".npc-importer-dialog") || doc.querySelector(".npc-importer-dialog") === opened);
    return offer(view, {
      id: "swade:npc", label: button ? "Review in SWADE importer" : "Review SWADE NPC", priority: 90,
      allow, map: () => data,
      preview(npc) {
        const folder = view.folder ? game.folders.get(view.folder).name : "Actors";
        const destination = button ? "Choose the folder and review the settings in the importer." :
          "Create one NPC in " + folder + " with manual Parry, Toughness and armor. No pack effects are copied.";
        return [npc.name, destination, button ? "Items for native matching" : "Custom Items",
          ...npc.items.map(item => item.type + " • " + item.name),
          "Other abilities and unmatched text stay in the source. Check these details before importing.",
          ...npc.uncertain, "Original", npc.raw, "Repaired", npc.text].join("\n");
      },
      async apply(npc, _ctx, current) {
        if (button) return stage(button, npc.text, current, root => { opened = root; });
        if (!current()) return false;
        const actor = await createActor(npcSource(npc, view.folder), view, current);
        return actor ? [actor] : false;
      },
    });
  },
};

module.exports = {swade, normalizeSwadeStatblock, parseSwadeNpcFallback};
