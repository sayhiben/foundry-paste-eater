const {offer} = require("./structured");
const {canCreate} = require("./receivers");
const {hasType, canMakeActor, createActor, named} = require("./import-targets");
const {parseNullSheen, parseFasaSr2Statblock, parseChatter, fields} = require("./sr2-model");

// Several unrelated packages share this id. Only the verified template
// exposes these paths. Its native importer has no public review API.
function installed() {
  const system = game.system;
  return system.id === "shadowrun2e" && /^1\.0\.30$/.test(system.version) &&
    [system.url, system.manifest].some(url => /^https:\/\/github\.com\/JaredStowell\/foundry-sr2(\/|$)/i.test(url));
}

function readable(pack) {
  return pack.documentName === "Item" && pack.metadata?.packageName === "shadowrun2e" &&
    pack.testUserPermission?.(game.user, "OBSERVER") === true;
}

function reviewed(model) {
  if (!model || !model.items.every(item => hasType("Item", item.type))) return null;
  const index = new Map();
  for (const pack of game.packs?.values() ?? []) {
    if (!readable(pack)) continue;
    for (const row of pack.index.values()) {
      if (!row._id || !row.name || !Object.hasOwn(fields, row.type)) continue;
      const key = row.type + ":" + row.name.toLowerCase();
      index.set(key, index.has(key) ? null : {pack, id: row._id});
    }
  }
  const matches = model.items.map(item => index.get(item.type + ":" + item.name.toLowerCase()));
  return {...model, matches};
}

function summary(model) {
  const {attributes, magic, initiative} = model.system;
  const overview = Object.entries(attributes).map(([key, stat]) => key + " " + stat.value).join(", ");
  const items = model.items.map(({name, type, system}, i) => {
    if (type === "skill") return name + " • " + [system.baseRating, system.concentrationRating, system.specializationRating].join("/");
    const source = model.matches[i] ? "Catalog" : model.matches[i] === null ? "Ambiguous, custom" : "Missing, custom";
    return source + " " + type + " • " + name + " " +
      Object.entries(system).map(([key, value]) => key + " " + value).join(", ");
  });
  return [model.name + (magic.awakened ? " • Awakened" : " • Mundane"), overview,
    initiative && "Initiative " + initiative.base + " + " + initiative.dice + "d6",
    "SR2 calculates Reaction, Initiative and pools. Printed ratings remain in the biography.",
    ...items, model.extras.length && "Additional assets omitted. Use the native importer to review them separately.",
    ...model.extras].filter(Boolean).join("\n");
}

async function importCharacter(model, view, current) {
  const items = [];
  for (const [i, item] of model.items.entries()) {
    const match = model.matches[i];
    if (!match) {
      items.push(item);
      continue;
    }
    const {pack, id} = match;
    if (!current() || !readable(pack)) return false;
    const doc = await pack.getDocument(id);
    if (!current() || !readable(pack) || !doc || doc.type !== item.type ||
        doc.name.toLowerCase() !== item.name.toLowerCase()) return false;
    const catalog = {};
    for (const key of fields[item.type]) {
      const value = doc.system[key];
      if (Number.isFinite(value) || named(value)) catalog[key] = value;
    }
    items.push({...item, system: {...catalog, ...item.system}});
  }
  if (model.matches.some(match => match && !readable(match.pack))) return false;
  // In v1.0.30 the displayed Essence is re-derived from the maximum and
  // installed ware, even when a printed block already states current Essence.
  const essence = model.system.attributes.essence;
  const loss = items.reduce((sum, item) => sum + (item.type === "cyberware" ? Number(item.system.essence) || 0 : 0), 0);
  essence.max = Math.min(6, essence.value + loss);
  const doc = await createActor({name: model.name, type: "character", system: model.system, items}, view, current);
  return doc ? [doc] : false;
}

function handout(view) {
  return offer(view, {
    id: "sr2:log", label: "Create private Shadowland handout", priority: 75,
    allow: () => installed() && canCreate("JournalEntry"), map: parseChatter,
    preview: () => "One private Journal for you and GMs. No map Note or chat message.\n" + view.text,
    async apply(value, _ctx, current) {
      if (!current()) return false;
      const ownership = {default: 0, [game.user.id]: 3};
      const doc = await CONFIG.JournalEntry.documentClass.create({...value, ownership, folder: view.folder ?? null});
      return doc ? [doc] : false;
    },
  });
}

const shadowrun2e = {
  id: "system:shadowrun2e", systemId: "shadowrun2e", label: "Shadowrun 2e",
  targets: ["canvas", "directory"], kinds: ["json", "text"],
  resolveActions(view) {
    if (!installed() || (view.files.length && view.surface !== "actors")) return [];
    if (view.kind === "text" && ["journal", "empty"].includes(view.surface)) {
      const action = handout(view);
      if (action.length) return action;
    }
    if (!["actors", "empty"].includes(view.surface)) return [];
    const runner = view.kind === "json";
    return offer(view, {
      id: runner ? "sr2:runner" : "sr2:grunt", priority: 90,
      label: runner ? "Review SR2 character JSON" : "Create SR2 character",
      allow: () => installed() && canMakeActor("character") && hasType("Item", "skill"),
      map: value => reviewed(runner ? parseNullSheen(value) : parseFasaSr2Statblock(value)),
      preview: summary, apply: (model, _ctx, current) => importCharacter(model, view, current),
    });
  },
};

module.exports = {shadowrun2e, parseNullSheen, parseFasaSr2Statblock, parseChatter};
