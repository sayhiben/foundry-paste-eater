const {canEdit} = require("./receivers");
const {offer, parseJson} = require("./structured");
const {count, named, object, inert, sheetImport, canMakeActor, createActor} = require("./import-targets");
const {withDialogFocus} = require("../../ui/dialog-focus");
const {_clipboardEscapeHtml} = require("../../text");

const types = ["adversary", "environment"];
const forms = ["passive", "action", "reaction"];
const ranges = ["melee", "veryClose", "close", "far", "veryFar"];
const text = value => typeof value === "string" && value.length <= 8192 && !/[<>]/.test(value);

function attack(name, range, bonus, formula, type) {
  if (typeof range !== "string" || typeof formula !== "string") return null;
  const dice = /^([1-9]\d?)d(4|6|8|10|12|20)([+-]\d{1,3})?$/i.exec(formula);
  const key = ranges.find(k => k.toLowerCase() === range?.toLowerCase().replaceAll(" ", ""));
  if (!dice || !named(name) || !key || !Number.isSafeInteger(bonus) || !["physical", "magical"].includes(type)) return null;
  return {name, range: key, bonus, formula, type, dice: "d" + dice[2], number: +dice[1], modifier: Number(dice[3] || 0)};
}

function checked(model) {
  const written = [model.name, model.motives, model.impulses, model.strike?.name, ...model.features.map(f => f.name)];
  if (written.some(s => typeof s === "string" && /\[\[|[@&]\w+\[/.test(s))) return null;
  if (!named(model.name) || !named(model.role) || !count(model.difficulty) || !count(model.tier) ||
      model.tier < 1 || model.tier > 4 || model.features.length > 100 ||
      !model.features.every(f => named(f.name) && forms.includes(f.kind) && text(f.description))) return null;
  if (model.type === "environment") return text(model.impulses) && model.impulses.trim() &&
    model.potential.every(named) ? model : null;
  return [model.hp, model.stress, model.major, model.severe].every(count) && model.hp &&
    model.major < model.severe && text(model.motives) ? model : null;
}

function structured(doc) {
  const s = doc?.system;
  if (!types.includes(doc?.type) || !object(s) || !Array.isArray(doc.items ?? []) || doc.items?.length > 100) return null;
  const features = [];
  for (const item of doc.items ?? []) {
    if (item?.type !== "feature" || !object(item.system)) return null;
    features.push({name: item.name, kind: item.system.featureForm, description: item.system.description});
  }
  const base = {name: doc.name, type: doc.type, tier: s.tier, role: s.type, difficulty: s.difficulty, features, extra: []};
  if (doc.type === "environment") {
    if (s.damageThresholds || s.resources?.hitPoints || s.resources?.stress || s.attack) return null;
    const potential = s.potentialAdversaries ?? [];
    if (!Array.isArray(potential)) return null;
    return checked({...base, impulses: s.impulses, potential});
  }
  if (s.impulses) return null;
  let strike;
  if (s.attack) {
    const main = s.attack.damage?.main;
    const value = main?.value;
    const bonus = s.attack.roll?.bonus;
    if (!["string", "number"].includes(typeof bonus) || !/^[+-]?\d{1,3}$/.test(bonus) ||
        !value || !count(value.flatMultiplier) || !Number.isSafeInteger(value.bonus ?? 0) ||
        typeof value.dice !== "string" || !Array.isArray(main.type) || main.type.length !== 1) return null;
    strike = attack(s.attack.name, s.attack.range, Number(bonus),
      value.flatMultiplier + value.dice + (value.bonus ? (value.bonus > 0 ? "+" : "") + value.bonus : ""), main.type[0]);
    if (!strike) return null;
  }
  return checked({...base, hp: s.resources?.hitPoints?.max, stress: s.resources?.stress?.max,
    major: s.damageThresholds?.major, severe: s.damageThresholds?.severe, motives: s.motivesAndTactics ?? "", strike});
}

function parseDaggerheartJson(raw) {
  return structured(parseJson(raw));
}

function parseDaggerheartBlock(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /[<>]/.test(raw)) return null;
  const lines = raw.trim().replace(/[*_#]/g, "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const name = lines.shift();
  const base = {name, features: [], extra: []};
  const fields = new Map();
  for (const line of lines) {
    const tier = /^Tier\s+([1-4])\s+([a-z][a-z -]{1,40})$/i.exec(line);
    if (tier) {
      if (base.tier) return null;
      base.tier = +tier[1];
      base.role = tier[2].trim().toLowerCase();
      continue;
    }
    const feature = /^(.{1,80}?) +[-–—] +(Passive|Action|Reaction)\s*:\s*(.+)$/i.exec(line);
    if (feature) {
      base.features.push({name: feature[1], kind: feature[2].toLowerCase(), description: feature[3]});
      continue;
    }
    const strike = /^ATK:\s*([+-]?\d{1,3})\s*\|\s*([^:|]+):\s*([A-Za-z ]+?)\s*\|\s*(\S+)\s+(phy|mag)$/i.exec(line);
    if (strike) {
      if (base.strike) return null;
      base.strike = attack(strike[2], strike[3], +strike[1], strike[4], strike[5].toLowerCase() === "phy" ? "physical" : "magical");
      if (!base.strike) return null;
      continue;
    }
    for (const part of line.split(/\s*\|\s*/)) {
      const m = /^(difficulty|thresholds?|hp|stress|impulses|potential adversaries|motives(?: and | & )tactics)\s*:\s*(.*)$/i.exec(part);
      if (!m) { base.extra.push(part); continue; }
      const key = m[1].toLowerCase().split(" ")[0].replace("thresholds", "threshold");
      if (fields.has(key)) return null;
      fields.set(key, m[2]);
    }
  }
  const number = key => /^\d{1,3}$/.test(fields.get(key)) ? +fields.get(key) : null;
  base.difficulty = number("difficulty");
  if (fields.has("impulses")) {
    if (base.strike || ["threshold", "hp", "stress"].some(k => fields.has(k))) return null;
    const potential = fields.get("potential")?.split(/,\s*/) ?? [];
    return checked({...base, type: "environment", impulses: fields.get("impulses"), potential});
  }
  const threshold = /^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(fields.get("threshold"));
  if (!threshold) return null;
  return checked({...base, type: "adversary", hp: number("hp"), stress: number("stress"),
    major: +threshold[1], severe: +threshold[2], motives: fields.get("motives") ?? ""});
}

function resolve(model) {
  if (!model || !canMakeActor(model.type)) return null;
  const config = CONFIG.DH?.ACTOR;
  const roles = model.type === "environment" ? config?.environmentTypes :
    typeof config?.allAdversaryTypes === "function" && config.allAdversaryTypes();
  const keys = Object.keys(roles ?? {}).filter(id => [id, roles[id].label && game.i18n.localize(roles[id].label)]
    .some(key => key?.toLowerCase() === model.role.toLowerCase()));
  if (keys.length !== 1 || model.features.some(f => !CONFIG.Item?.dataModels?.feature ||
      !Object.hasOwn(CONFIG.DH.ITEM?.featureForm ?? {}, f.kind))) return null;
  const references = (model.potential ?? []).map(name => {
    const matches = game.actors.contents.filter(a => a.type === "adversary" && a.name === name &&
      a.testUserPermission(game.user, "OBSERVER"));
    return {name, uuid: matches.length === 1 ? matches[0].uuid : null};
  });
  return {...model, roleId: keys[0], references};
}

function actorSource(m) {
  const system = {tier: m.tier, type: m.roleId, difficulty: m.difficulty};
  if (m.type === "environment") {
    system.impulses = m.impulses;
    const adversaries = m.references.map(r => r.uuid).filter(Boolean);
    if (adversaries.length) system.potentialAdversaries = {reviewed: {label: "Potential adversaries", adversaries}};
  } else {
    system.resources = {hitPoints: {value: 0, max: m.hp}, stress: {value: 0, max: m.stress}};
    system.damageThresholds = {major: m.major, severe: m.severe};
    system.motivesAndTactics = m.motives;
    const a = m.strike;
    if (a) system.attack = {
      _id: CONFIG.DH.ACTOR.standardAttackId, systemPath: "attack", type: "attack", name: a.name, range: a.range,
      target: {type: "any", amount: 1}, roll: {type: "attack", bonus: String(a.bonus)},
      damage: {main: {type: [a.type], applyTo: "hitPoints", value: {
        multiplier: "flat", flatMultiplier: a.number, dice: a.dice, bonus: a.modifier,
      }}},
    };
  }
  const items = m.features.map(f => ({name: f.name, type: "feature", system: {
    featureForm: f.kind, description: "<p>" + inert(f.description) + "</p>",
  }}));
  return {name: m.name, type: m.type, system, items};
}

function preview(m) {
  return [m.name + " • Tier " + m.tier + " " + m.role + " " + m.type, "Difficulty " + m.difficulty,
    m.type === "environment" ? m.impulses : "HP 0/" + m.hp + " • Stress 0/" + m.stress + " • Thresholds " + m.major + "/" + m.severe,
    m.motives, m.strike && [m.strike.name, m.strike.range, m.strike.bonus, m.strike.formula, m.strike.type].join(" "),
    ...m.references.map(ref => (ref.uuid ? "Linked " : "Unresolved ") + ref.name),
    ...m.features.map(f => f.name + " (" + f.kind + ") " + f.description),
    ...m.extra.map(s => "Unmapped • " + s)].filter(Boolean).join("\n");
}

function card(doc) {
  return doc?.documentName === "Item" && ["domainCard", "ancestry", "community", "subclass"].includes(doc.type) && canEdit(doc);
}

function artwork(view) {
  const doc = view.activeDocument;
  const original = doc?.img;
  const isCurrent = () => card(doc) && doc.img === original && require("../../paste/document-files").canUpload();
  if (view.kind !== "image" || view.files.length !== 1 || !isCurrent()) return [];
  return [{
    id: "dh:art", label: "Set card artwork", priority: 85, icon: "fa-solid fa-image", isCurrent,
    async execute(ctx) {
      const accepted = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
        render, window: {title: "Set card artwork"}, defaultYes: false, rejectClose: false,
        content: "<p>Replace only the image on " + _clipboardEscapeHtml(doc.name) + "?</p>",
      }), ctx.activeElement);
      if (accepted !== true || !ctx.isCurrent()) return false;
      const path = await ctx.ensureUploaded(ctx.files[0], "document-art");
      if (!path || !ctx.isCurrent()) return false;
      await doc.update({img: path}, {render: false});
      const image = view.activeWindow.element.querySelector('img.profile[data-edit="img"]');
      if (image) image.src = path;
    },
  }];
}

// Companion 1.0.0 adds a directory button only. There is no public handoff.
const daggerheart = {
  id: "system:daggerheart", systemId: "daggerheart", label: "Daggerheart", targets: ["directory", "canvas", "sheet"],
  kinds: ["image", "text", "json"], subfolders: ["document-art"],
  onReady() {
    Hooks.on("renderDocumentSheetV2", app => sheetImport(app, {
      systemId: "daggerheart", surface: "card", accepts: card, anchor: "header.item-card-header, header.item-sheet-header",
      label: "Focus here to paste card artwork",
    }));
  },
  resolveActions(view) {
    if (view.surface === "card") return artwork(view);
    if (!["actors", "empty"].includes(view.surface) || view.kind === "image" ||
        (view.files.length && view.surface !== "actors")) return [];
    return offer(view, {
      id: "dh:block", label: "Review Daggerheart adversary or environment", priority: 90,
      allow: () => game.system.id === "daggerheart" && types.some(canMakeActor),
      map: value => resolve(view.kind === "json" ? structured(value) : parseDaggerheartBlock(value)),
      preview,
      async apply(value, _ctx, current) {
        const live = resolve(value);
        if (!live || live.roleId !== value.roleId || JSON.stringify(live.references) !== JSON.stringify(value.references)) return false;
        const doc = await createActor(actorSource(value), view, current);
        return doc ? [doc] : false;
      },
    });
  },
};

module.exports = {daggerheart, parseDaggerheartBlock, parseDaggerheartJson};
