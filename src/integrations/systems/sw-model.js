const {named} = require("./import-targets");

function parseLoot(raw) {
  if (typeof raw !== "string" || raw.length > 16384 || /[<>]/.test(raw)) return null;
  const m = /^(?:Magic Item|Treasure):[ \t]*([^\r\n]{1,100})\r?\n([\s\S]+)$/i.exec(raw.trim());
  return m && named(m[1]) && m[2].trim() ? {name: m[1].trim(), lore: m[2].trim(), identified: false} : null;
}

function parseAttacks(value) {
  if (!value) return [];
  const attacks = [];
  for (const part of value.split(/,|\band\b/i)) {
    const m = /^(?:([1-9]\d?)\s+)?([^()]{1,70}?)\s*\(([1-9]\d?d[1-9]\d?(?:\s*[+-]\s*\d{1,2})?)(?:\s+damage)?\)$/i.exec(part.trim());
    if (!m || !named(m[2]) || attacks.length >= 24) return null;
    attacks.push({name: m[2].trim(), count: Number(m[1] ?? 1), damage: m[3].replace(/\s/g, "").toLowerCase()});
  }
  return attacks;
}

function parseSwordsAndWizardryStatblock(raw, mode = "ask") {
  if (typeof raw !== "string" || raw.length > 32768 || /[<>]|\[\[|[@&]\w+\[/.test(raw)) return null;
  const text = raw.trim();
  const title = /^(?:(\d{1,4})[ \t]+)?([^:;(\r\n]{1,100}?)[ \t]*([:(]|\r?\n)\s*(?=(?:HD|HP|AC)\b)/i.exec(text);
  if (!title || !named(title[2])) return null;
  const count = Number(title[1] ?? 1);
  if (!count) return null;
  let body = text.slice(title[0].length);
  if (title[3] === "(") {
    if (!/\)\.?$/.test(body)) return null;
    body = body.replace(/\)\.?$/, "");
  }
  const fields = new Map(), extra = [];
  for (const field of body.split(/[;\n]/).map(s => s.trim()).filter(Boolean)) {
    const m = /^(HD|AC|HP|ATK|ATTACKS?|MOVE|MV|SAVE|SV|AL|ALIGNMENT|CL\/XP|SPECIAL)\b[:.]?\s+(.+)$/i.exec(field);
    if (!m) {
      extra.push(field);
      continue;
    }
    const key = m[1].toUpperCase();
    const id = {ATTACK: "ATK", ATTACKS: "ATK", MV: "MOVE", SV: "SAVE", ALIGNMENT: "AL"}[key] ?? key;
    if (fields.has(id)) return null;
    fields.set(id, m[2].trim().replace(/\.$/, ""));
  }
  const get = k => fields.get(k) || "";
  const hd = /^(1\/2|[1-9]\d?(?:\s*[+-]\s*\d{1,2})?)(?:\s*\(([1-9]\d{0,3})\s*hp\))?$/i.exec(get("HD"));
  const ac = /^(-?\d{1,2})(?:\s*\[(\d{1,2})\])?$/.exec(get("AC"));
  const cl = /^([\w+/-]{1,12})\/(\d{1,3}(?:,\d{3}){1,2}|\d{1,8})$/.exec(get("CL/XP"));
  const attacks = parseAttacks(get("ATK"));
  if (!hd || !ac || !attacks || (get("CL/XP") && !cl) || (get("SAVE") && !/^(?:[1-9]|1\d|20)$/.test(get("SAVE"))) ||
      ["ATK", "MOVE", "SAVE", "CL/XP"].filter(get).length < 2) return null;
  const dac = ac[2] || mode === "descending" ? +ac[1] : mode === "ascending" ? 19 - +ac[1] : null;
  if (dac !== null && (dac < -9 || dac > 10 || (ac[2] && +ac[2] !== 19 - dac))) return null;
  const listed = get("HP") ? get("HP").split(",").map(s => s.trim()) : [];
  if ((listed.length && hd[2]) || listed.some(s => !/^[1-9]\d{0,3}$/.test(s))) return null;
  const hdRaw = hd[1].replace(/\s/g, "");
  // Build formulas from validated components. Never pass free-form text to Roll.
  const hdDiceFormula = hdRaw === "1/2" ? "1d4" : hdRaw.replace(/^(\d+)/, "$1d8");
  return {name: title[2].trim(), count, hp: listed.map(Number), fixedHp: hd[2] ? +hd[2] : undefined,
    hdRaw, hdDiceFormula, acRaw: +ac[1], descendingAc: dac, ascendingAc: dac === null ? null : 19 - dac,
    attacks, move: get("MOVE"), save: get("SAVE") ? +get("SAVE") : undefined, alignment: get("AL"),
    cl: cl?.[1], xp: cl ? Number(cl[2].replace(/,/g, "")) : undefined, special: get("SPECIAL"), extra};
}

// Native 4.4.2 NPCs use one weapon per distinct attack, with a rate of
// fire. Build embedded Items directly to avoid temporary world weapons.
function npcSource(model, hp) {
  const dice = model.hdRaw === "1/2" ? 0 : Number.parseInt(model.hdRaw, 10);
  const bonus = Math.min(15, dice);
  const system = {
    hd: model.hdRaw, hp: {value: hp, max: hp},
    ac: {value: model.descendingAc}, aac: {value: model.ascendingAc}, tHAC0: 19 - bonus, tHAACB: bonus,
    save: {value: model.save ?? [18, 17, 16, 14, 13, 12, 11, 9, 8, 6, 5, 4, 3][Math.min(12, dice)]},
    special: [model.special, ...model.extra].filter(Boolean).join("; "), numberEncountered: String(model.count),
  };
  if (model.move) system.moveRate = {value: model.move};
  if (model.alignment) system.alignment = model.alignment;
  if (model.cl) Object.assign(system, {cl: model.cl, xp: {value: model.xp}});
  const items = model.attacks.map(a => ({type: "weapon", name: a.name,
    system: {damageFormula: a.damage, rateOfFire: a.count}}));
  return {name: model.name, type: "npc", system, items};
}

module.exports = {parseLoot, parseSwordsAndWizardryStatblock, npcSource};
