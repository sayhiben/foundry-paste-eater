const {parseJson} = require("./structured");
const {object, named, count, inert} = require("./import-targets");

const keys = ["Body", "Quickness", "Strength", "Charisma", "Intelligence", "Willpower", "Essence", "Magic"];
const isRating = n => count(n) && n <= 99;
const validName = s => named(s) && !/\[\[|@\w+\[|&\w+\[/.test(s);
const entryName = item => item?.Name ?? item?.name;
const sections = {
  gear: "gear", weapons: "weapon", armor: "armor", cyberware: "cyberware", bioware: "bioware",
  spells: "spell", programs: "program", physicalAdeptPowers: "adeptpower", powers: "adeptpower",
};

function skill(baseSkill, rating, concentration = "", specialization = "", fixed = {}) {
  if (!validName(baseSkill) || !isRating(rating) || (concentration && !validName(concentration)) ||
      (specialization && (!concentration || !validName(specialization)))) return null;
  // NullSheen exports spent points. Printed blocks give the actual ratings.
  const steps = specialization ? 2 : concentration ? 1 : 0;
  const system = {
    baseSkill, concentration, specialization, category: baseSkill === "Language" ? "language" : "active",
    allocatedRating: fixed.baseRating != null ? rating + steps : rating,
    baseRating: fixed.baseRating ?? Math.max(0, rating - steps),
    concentrationRating: fixed.concentrationRating ?? (concentration ? rating + (specialization ? 0 : 1) : 0),
    specializationRating: fixed.specializationRating ?? (specialization ? rating + 2 : 0),
  };
  const name = baseSkill + (concentration ? " (" + concentration + ")" : "") + (specialization ? " [" + specialization + "]" : "");
  return {name, type: "skill", system};
}

function addSkills(items, s) {
  if (!object(s) || !isRating(s.rating) || !validName(entryName(s))) return false;
  const selected = s.selectedConcentrations ?? [];
  if (!Array.isArray(selected) || selected.length > 50 ||
      (s.requiresConcentration != null && typeof s.requiresConcentration !== "boolean")) return false;
  if (!selected.length) items.push(skill(entryName(s), s.rating));
  for (const c of selected) {
    const name = typeof c === "string" ? c : entryName(c) ?? c?.concentration;
    if (!validName(name)) return false;
    const specs = c.selectedSpecializations ?? [];
    if (!Array.isArray(specs) || specs.length > 50) return false;
    if (!specs.length) {
      const specialization = c.specialization ?? c.selectedSpecialization;
      if (specialization != null && specialization !== "" && !validName(specialization)) return false;
      items.push(skill(entryName(s), s.rating, name, specialization));
    }
    for (const spec of specs) {
      const sub = typeof spec === "string" ? spec : entryName(spec) ?? spec?.specialization;
      if (!validName(sub)) return false;
      items.push(skill(entryName(s), s.rating, name, sub));
    }
  }
  return items.length <= 500;
}

function gearType(g) {
  if (g.Ballistic != null || g.Impact != null || /armor/i.test(g.Type)) return "armor";
  if (g.Damage || /weapon|firearm|missile|grenade/i.test(g.Type)) return "weapon";
  return "gear";
}

// Keep both custom and catalog-backed Items on the same short field list.
const fields = {
  gear: ["rating"], armor: ["impact", "ballistic"], weapon: ["damage", "mode", "reach"],
  cyberware: ["rating", "essence", "reactionBonus", "initiativeDice"], bioware: ["rating", "bioIndex"],
  spell: ["force", "drain", "range"], program: ["rating"], adeptpower: ["currentLevel", "cost"],
};
function equipment(entry, type) {
  if (!object(entry) || !validName(entryName(entry)) || (entry.Type != null && typeof entry.Type !== "string")) return null;
  if (type === "gear") type = gearType(entry);
  const system = {};
  for (const key of fields[type]) {
    const aliases = {bioIndex: entry["Bio Index"], force: entry.Rating, currentLevel: entry.Level};
    const raw = entry[key] ?? entry[key[0].toUpperCase() + key.slice(1)] ?? aliases[key];
    if (raw == null || raw === "") continue;
    // NullSheen uses a dash for clothing without armor and weapons without reach.
    if (raw === "-" && ["impact", "ballistic", "reach"].includes(key)) {
      system[key] = 0;
      continue;
    }
    if (["drain", "range", "damage", "mode"].includes(key)) {
      if (!validName(raw)) return null;
      system[key] = raw;
    } else {
      if (!["number", "string"].includes(typeof raw) || !/^(?:\d{1,4}|\d{0,4}\.\d{1,4})$/.test(raw)) return null;
      system[key] = Number(raw);
    }
  }
  if (entry.Amount != null) {
    if (!/^[1-9]\d{0,4}$/.test(entry.Amount) || object(entry.Amount) || Array.isArray(entry.Amount)) return null;
    system.quantity = Number(entry.Amount);
  }
  if (type === "cyberware" || type === "bioware") system.installed = true;
  return {name: entryName(entry).trim(), type, system};
}

function parseNullSheen(input) {
  const x = typeof input === "string" ? parseJson(input) : input;
  if (!object(x) || x.edition !== "SR2" || ("Edition" in x && x.Edition !== "SR2") ||
      !validName(x.street_name) || !object(x.attributes) || !Array.isArray(x.skills) || !Array.isArray(x.gear)) return null;
  const attributes = {};
  for (const key of keys) {
    let n = x.attributes[key];
    if (!Number.isFinite(n) || n < 0 || n > 99 || (key !== "Essence" && !isRating(n))) return null;
    for (const bonuses of [x.raceBonuses, x.magicalAttributeBonuses, x.cyberAttributeBonuses]) {
      if (bonuses == null) continue;
      if (!object(bonuses)) return null;
      const bonus = bonuses[key] ?? 0;
      if (!Number.isFinite(bonus) || Math.abs(bonus) > 99 || (key !== "Essence" && !Number.isInteger(bonus))) return null;
      n += bonus;
    }
    attributes[key.toLowerCase()] = {value: Math.max(key === "Essence" || key === "Magic" ? 0 : 1, n)};
  }
  if (x.magical != null && typeof x.magical !== "boolean") return null;
  const choice = x.magicalChoice ?? "";
  if (typeof choice !== "string" || (choice && !validName(choice))) return null;
  const magic = {awakened: x.magical === true || !!choice.trim(), physicalAdept: /physical adept/i.test(choice)};
  if (!magic.awakened) attributes.magic.value = 0;
  const items = [], extras = [];
  if (x.skills.length > 500 || !x.skills.every(s => addSkills(items, s))) return null;
  for (const [key, type] of Object.entries(sections)) {
    if (!(key in x)) continue;
    if (!Array.isArray(x[key]) || items.length + x[key].length > 500) return null;
    for (const entry of x[key]) items.push(equipment(entry, type));
  }
  for (const key of ["contacts", "vehicles", "decks", "drones", "assets"]) {
    if (!(key in x)) continue;
    if (!Array.isArray(x[key]) || x[key].length > 100) return null;
    for (const entry of x[key]) {
      if (!object(entry) || !validName(entryName(entry))) return null;
      const name = entryName(entry).trim();
      // Do not spread source Actor fields. A contact can be linked to the
      // new runner. Vehicles, drones and decks start as named records.
      const type = {contacts: "contact", vehicles: "vehicle", drones: "vehicle", decks: "cyberdeck"}[key];
      const system = type === "contact" ? {details: {}} : {model: name};
      if (type === "contact") {
        const concept = entry.Archtype ?? entry.Archetype ?? "Contact";
        const level = entry.Level ?? 1;
        if (!validName(concept) || !["string", "number"].includes(typeof level) || !/^[1-3]$/.test(level)) return null;
        system.details = {concept, contactLevel: +level};
      }
      if (key === "drones") system.vehicleType = "drone";
      extras.push({key, name, type, system});
    }
  }
  if (!items.every(Boolean)) return null;
  const system = {attributes, magic};
  if (x.race != null && !validName(x.race)) return null;
  if (["human", "elf", "dwarf", "troll", "ork"].includes(x.race?.toLowerCase())) system.details = {metatype: x.race.toLowerCase()};
  return {name: x.street_name.trim(), system, items, extras};
}

function parseFasaSr2Statblock(raw) {
  if (typeof raw !== "string" || raw.length > 32768 || /[<>]/.test(raw)) return null;
  const [name, stats, ...body] = raw.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!validName(name) || !stats) return null;
  const attributes = {};
  let rest = stats;
  for (const key of [...keys, "Reaction"]) {
    if (key === "Magic" && /^R/i.test(rest)) continue;
    const m = /^([A-Z])\s*[:.]?\s*(\d{1,2}(?:\.\d{1,2})?|[-—–])(?:\s*\((\d{1,2})\))?(?:\s+|$)/i.exec(rest);
    if (!m || m[1].toUpperCase() !== key[0]) return null;
    const n = Number(m[2]);
    if (Number.isNaN(n) ? key !== "Magic" : key !== "Essence" && !isRating(n)) return null;
    attributes[key.toLowerCase()] = {value: n || 0};
    rest = rest.slice(m[0].length);
  }
  if (rest) return null;
  const items = [];
  const system = {attributes, magic: {awakened: !!attributes.magic?.value},
    biography: "<pre>" + inert(raw) + "</pre>"};
  for (const line of body) {
    const field = /^([a-z]+):\s*(.+)$/i.exec(line);
    if (!field) continue;
    const key = field[1].toLowerCase();
    if (key === "initiative") {
      const dice = /\+\s*([1-5])d6\b/i.exec(field[2]);
      if (dice) system.initiative = {dice: +dice[1], base: attributes.reaction.value};
    }
    if (key !== "skills" && !Object.hasOwn(sections, key)) continue;
    for (const part of field[2].split(",").map(value => value.trim())) {
      if (!validName(part) || items.length >= 500) return null;
      if (key !== "skills") items.push(equipment({Name: part}, sections[key]));
      else {
        const m = /^([^()]+?)(?:\s*\(([^()]+)\))?\s+(\d{1,2})(?:\s*\((\d{1,2})\))?(?:\s*\[([^\]]+)\]\s*(\d{1,2}))?$/.exec(part);
        if (!m || !!m[2] !== !!m[4]) return null;
        items.push(skill(m[1].trim(), +m[3], m[2], m[5], {
          baseRating: +m[3], concentrationRating: +m[4] || 0, specializationRating: +m[6] || 0,
        }));
      }
    }
  }
  return items.every(Boolean) ? {name, system, items, extras: []} : null;
}

function parseChatter(raw) {
  if (typeof raw !== "string" || raw.length > 32768 || /\[\[|[@&]\w+\[/.test(raw)) return null;
  const posts = raw.trim().split(/\r?\n(?=>>>>>)/);
  for (const post of posts) {
    const m = /^>>>>>\[([^<>]+)\]<<<<<([^<>]*)$/.exec(post);
    if (!m?.[1].trim()) return null;
  }
  const content = '<pre class="paste-eater-matrix" style="white-space:pre-wrap;background:#112319;color:#b2ffcc;padding:1em">' +
    inert(raw) + "</pre>";
  return {name: "Shadowland", pages: [{type: "text", name: "Matrix Chatter", text: {content}}]};
}

module.exports = {parseNullSheen, parseFasaSr2Statblock, parseChatter, fields};
