const {offer} = require("./structured");
const {canCreate} = require("./receivers");
const {hasType, canMakeActor, createActor, named} = require("./import-targets");
const {parseNullSheen, parseFasaSr2Statblock, parseChatter, fields} = require("./sr2-model");
const {withDialogFocus} = require("../../ui/dialog-focus");
const {_clipboardEscapeHtml} = require("../../text");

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
  const Actor = CONFIG.Actor.documentClass;
  const optional = model.extras.filter(extra => extra.type && canMakeActor(extra.type) &&
    typeof Actor.createDocuments === "function");
  return {...model, matches, optional, Actor};
}

function extraLabel(extra) {
  const details = extra.system.details;
  return extra.key + " • " + extra.name + (details ? " • " + details.concept + " level " + details.contactLevel : "");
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
    "SR2 calculates Reaction, Initiative and pools.",
    model.system.biography && "The complete printed ratings and augmented values remain in the biography.",
    ...items, model.optional.length && "Additional Actors are off by default. Review separately before saving.",
    ...model.extras.map(extra => (model.optional.includes(extra) ? "Optional " : "Omitted ") + extraLabel(extra))].filter(Boolean).join("\n");
}

async function importCharacter(model, view, current) {
  const {optional, Actor} = model;
  let include = false;
  if (optional.length) {
    const list = optional.map(extraLabel).join("\n");
    const choice = await withDialogFocus(render => foundry.applications.api.DialogV2.wait({
      render, window: {title: "Review additional SR2 Actors"}, rejectClose: false,
      content: "<p>Contacts link to the new runner. Vehicles, drones and decks use system defaults. " +
        "No equipment or ownership is copied into these additional Actors.</p><pre>" + _clipboardEscapeHtml(list) + "</pre>",
      buttons: [
        {action: "runner", label: "Runner only", default: true, callback: () => "runner"},
        {action: "include", label: "Include " + optional.length + " additional Actors", callback: () => "include"},
        {action: "cancel", label: "Cancel import", callback: () => null},
      ],
    }), view.activeElement);
    if (!["runner", "include"].includes(choice)) return false;
    include = choice === "include";
  }
  const valid = () => current() && CONFIG.Actor.documentClass === Actor &&
    (!include || (typeof Actor.createDocuments === "function" && optional.every(extra => canMakeActor(extra.type))));
  if (!valid()) return false;
  const items = [];
  for (const [i, item] of model.items.entries()) {
    const match = model.matches[i];
    if (!match) {
      items.push(item);
      continue;
    }
    const {pack, id} = match;
    if (!current() || !readable(pack) || !Array.from(game.packs.values()).includes(pack)) return false;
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
  const livePacks = new Set(game.packs?.values());
  if (model.matches.some(match => match && (!livePacks.has(match.pack) || !readable(match.pack)))) return false;
  // In v1.0.30 the displayed Essence is re-derived from the maximum and
  // installed ware, even when a printed block already states current Essence.
  const essence = model.system.attributes.essence;
  const loss = items.reduce((sum, item) => sum + (item.type === "cyberware" ? Number(item.system.essence) || 0 : 0), 0);
  essence.max = Math.min(6, essence.value + loss);
  const doc = await createActor({name: model.name, type: "character", system: model.system, items}, view, valid);
  if (!doc) return false;
  if (!include) return [doc];
  const result = [doc];
  try {
    if (doc.id && valid()) {
      const sources = optional.map(({name, type, system}) => ({
        name, type, folder: view.folder ?? null,
        system: type === "contact" ? {details: {...system.details, leaderId: doc.id}} : system,
      }));
      result.push(...await Actor.createDocuments(sources));
    }
  } catch {
    // A partial batch can already be persistent. Never retry it.
  }
  if (result.length !== optional.length + 1) {
    ui.notifications.warn("The runner was saved. Check the Actors directory for missing additional Actors.");
  }
  return result;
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
