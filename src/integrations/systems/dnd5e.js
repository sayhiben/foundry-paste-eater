const {offer} = require("./structured");
const {canCreate} = require("./receivers");
const {prose} = require("./prose");
const {_clipboardEscapeHtml} = require("../../text");

const abilities = ["str", "dex", "con", "int", "wis", "cha"];
const skills = new Map([
  ["acrobatics", "acr"], ["animal handling", "ani"], ["arcana", "arc"], ["athletics", "ath"],
  ["deception", "dec"], ["history", "his"], ["insight", "ins"], ["intimidation", "itm"],
  ["investigation", "inv"], ["medicine", "med"], ["nature", "nat"], ["perception", "prc"],
  ["performance", "prf"], ["persuasion", "per"], ["religion", "rel"], ["sleight of hand", "slt"],
  ["stealth", "ste"], ["survival", "sur"],
]);
const damageTypes = new Set(("acid bludgeoning cold fire force lightning necrotic piercing poison psychic " +
  "radiant slashing thunder").split(" "));
const damagePattern = /\b(?:([0-9]{1,4}) *\((\d{1,2}d\d{1,3}(?: *[+−-] *\d{1,3})?)\)|(\d{1,2}d\d{1,3}(?: *[+−-] *\d{1,3})?)) +([a-z]+) +damage\b/gi;

function formula(value) {
  return value.replace(/ /g, "").replace("−", "-").toLowerCase();
}

/** Pure English prose conversion. Only the editor host can opt into awards. */
function enrichDnd5eText(raw, {awards = false, conditions = false} = {}) {
  return prose(raw, text => {
    const result = text
      .replace(/\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) +Saving Throw: +DC +(\d{1,2})\b/gi,
        (_, ability, dc) => "[[/save ability=" + ability.slice(0, 3).toLowerCase() + " dc=" + dc + " format=long]]")
      .replace(/\bDC +(\d{1,2}) +(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) +(?:saving throw|(?:\(([a-z ]+)\) +)?check)\b/gi,
        (match, dc, name, skill) => {
          const id = skill && skills.get(skill.toLowerCase());
          if (skill && !id) return match;
          return "[[/" + (/check$/i.test(match) ? "check" : "save") + " ability=" + name.slice(0, 3).toLowerCase() +
            (id ? " skill=" + id : "") + " dc=" + dc + " format=long]]";
        })
      .replace(damagePattern, (match, avg, inside, dice, type) => damageTypes.has(type.toLowerCase())
        ? "[[/damage " + formula(inside ?? dice) + " " + type.toLowerCase() + (avg ? " average=" + avg : "") + "]] damage"
        : match)
      .replace(/\b(regains?) +(\d{1,2}d\d{1,3}(?: *[+−-] *\d{1,3})?) +hit points\b/gi,
        (_, verb, dice) => verb + " [[/heal " + formula(dice) + "]] hit points");
    const withAwards = awards ? result.replace(/(?<![\d.,+-])\b([1-9]\d{0,7}) *gp +each\b/gi, "[[/award $1gp each]]") : result;
    return conditions ? withAwards.replace(/\b(prone(?!\s+to\b)|grappled|restrained|frightened|poisoned|stunned)\b/gi,
      name => "&Reference[" + name.toLowerCase() + "]") : withAwards;
  });
}

function readScores(body) {
  const scores = new Map();
  const header = /\bSTR\s+DEX\s+CON\s+INT\s+WIS\s+CHA\b/i.exec(body);
  if (header) {
    let rest = body.slice(header.index + header[0].length);
    for (const key of abilities) {
      const next = /^\s+(\d{1,2})\b(?![.,]\d)(?: *\( *[+−-]?\d+ *\))?/.exec(rest);
      if (!next) return;
      scores.set(key, +next[1]);
      rest = rest.slice(next[0].length);
    }
  } else {
    for (const [, label, score] of body.matchAll(/\b(str|dex|con|int|wis|cha):?[ \t]+(\d{1,2})\b(?![.,]\d)/gi)) {
      const key = label.toLowerCase();
      if (scores.has(key)) return;
      scores.set(key, +score);
    }
  }
  if (scores.size === 6 && [...scores.values()].every(n => n >= 1 && n <= 30)) return Object.fromEntries(scores);
}

function basicAttack(line) {
  const m = /^([^.]{1,100})\. +(Melee|Ranged)(?: +(Weapon|Spell))? +Attack(?: Roll)?: *([+−-]\d{1,2})\b.{0,200}?\bHit: *(.+)$/i.exec(line);
  if (!m) return null;
  const damage = [...m[5].matchAll(damagePattern)];
  if (damage.length !== 1 || damage[0].index !== 0 || !damageTypes.has(damage[0][4].toLowerCase())) return null;
  const dice = /^([1-9]\d?)d(4|6|8|10|12|20|100)([+-]\d+)?$/.exec(formula(damage[0][2] ?? damage[0][3]));
  if (!dice) return null;
  return {
    name: m[1], line, bonus: String(+formula(m[4])),
    type: {value: m[2].toLowerCase(), classification: m[3]?.toLowerCase() ?? "weapon"},
    part: {number: +dice[1], denomination: +dice[2], bonus: dice[3] ?? "", types: [damage[0][4].toLowerCase()]},
  };
}

/** Recognize a complete creature, including table and labeled ability layouts. */
function parseDnd5eStatblockToNpc(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]|\[\[|[@&]\w+\[|[<>]/.test(raw)) return null;
  const [name, ...lines] = raw.trim().split(/\r\n?|\n/).map(s => s.trim()).filter(Boolean);
  if (!name || name.length > 100 || /^(?:Armor Class|AC|HP|Hit Points|Speed)\b/i.test(name)) return null;
  const body = lines.join("\n");
  const ac = [...body.matchAll(/^(?:Armor Class|AC):?[ \t]+(\d{1,2})\b(?![.,]\d)/gim)];
  const hp = [...body.matchAll(/^(?:Hit Points|HP):?[ \t]+(\d{1,5})\b(?![.,]\d)/gim)];
  const speed = [...body.matchAll(/^Speed:?[ \t]+(\d{1,4})\b(?![.,]\d)([^\n]*)/gim)];
  const scores = readScores(body);
  if (!scores || ac.length !== 1 || hp.length !== 1 || speed.length !== 1 || +hp[0][1] < 1) return null;
  const speeds = {walk: speed[0][1]};
  for (const [, mode, n] of speed[0][2].matchAll(/\b(fly|climb|swim|burrow) +(\d{1,4})\b(?![.,]\d)/gi)) speeds[mode.toLowerCase()] = n;
  const bonuses = label => (lines.find(s => label.test(s)) ?? "").replace(label, "").split(",").map(s => s.trim()).filter(Boolean);
  const traits = {};
  for (const [prefix, key] of [["Resistances", "dr"], ["Immunities", "di"], ["Vulnerabilities", "dv"]]) {
    const parts = bonuses(new RegExp("^(?:Damage +)?" + prefix + ":? +", "i")).map(s => s.toLowerCase());
    if (parts.length && parts.every(part => damageTypes.has(part))) traits[key] = {value: parts};
  }
  const attacks = lines.map(basicAttack).filter(Boolean);
  if (attacks.length > 64) return null;
  return {name, ac: +ac[0][1], hp: +hp[0][1], speed: speed[0][1] + speed[0][2], scores, speeds, traits,
    saves: bonuses(/^Saving Throws?:? +/i), skills: bonuses(/^Skills?:? +/i), attacks, raw};
}

function attackFeature(attack) {
  const id = "pasteEaterAttack";
  const activity = {
    _id: id, type: "attack", activation: {type: "action", value: 1},
    attack: {flat: true, bonus: attack.bonus, type: attack.type},
    damage: {includeBase: false, parts: [attack.part]},
  };
  return {type: "feat", name: attack.name, system: {type: {value: "monster"},
    activities: {[id]: activity}, description: {value: _clipboardEscapeHtml(attack.line)}}};
}

// D&D 6.1 stores override, speeds and roll bonuses. The displayed AC,
// movement and totals are derived. Leave unsupported details in the notes.
function npcSource(data, folder) {
  const system = {
    abilities: Object.fromEntries(abilities.map(k => [k, {value: data.scores[k]}])),
    skills: {}, traits: data.traits,
    attributes: {ac: {override: data.ac}, hp: {max: data.hp, value: data.hp},
      movement: {units: "ft", speeds: data.speeds, hover: /\bhover\b/i.test(data.speed)}},
    details: {biography: {value: "<p>" + _clipboardEscapeHtml(data.raw).replace(/\r\n?|\n/g, "<br>") + "</p>"}},
  };
  for (const list of [data.saves, data.skills]) {
    for (const entry of list) {
      const m = /^([a-z ]+) +([+−-]\d{1,2})$/i.exec(entry);
      if (!m) continue;
      const label = m[1].trim().toLowerCase();
      const key = list === data.saves ? null : skills.get(label);
      const ability = key ? CONFIG.DND5E.skills[key]?.ability : list === data.saves ? label : null;
      if (!abilities.includes(ability)) continue;
      const roll = {bonus: String(+formula(m[2]) - Math.floor((data.scores[ability] - 10) / 2))};
      if (key) system.skills[key] = {ability, roll};
      else system.abilities[ability].save = {roll};
    }
  }
  return {name: data.name, type: "npc", folder, system, items: data.attacks.map(attackFeature)};
}

const dnd5e = {
  id: "system:dnd5e", systemId: "dnd5e", label: "D&D 5e",
  targets: ["canvas", "directory", "sheet"], kinds: ["text"],
  enrich: enrichDnd5eText,
  isAvailable() {
    return /^6\.1\./.test(game.system.version);
  },
  resolveActions(view) {
    if (!["actors", "empty"].includes(view.surface) || view.kind !== "text") return [];
    const data = parseDnd5eStatblockToNpc(view.text);
    if (!data) return [];
    const Actor = CONFIG.Actor?.documentClass;
    const allow = () => game.system.id === "dnd5e" && /^6\.1\./.test(game.system.version) &&
      CONFIG.Actor?.documentClass === Actor && !!CONFIG.Actor?.dataModels?.npc && !!CONFIG.DND5E?.skills &&
      canCreate("Actor") && (!data.attacks.length || (!!CONFIG.Item?.dataModels?.feat &&
        !!CONFIG.DND5E.activityTypes?.attack?.documentClass && canCreate("Item")));
    return offer(view, {
      id: "dnd5e:npc", label: "Create D&D NPC", priority: 85, allow, map: () => data,
      preview() {
        const {system} = npcSource(data, view.folder);
        const folder = view.folder ? game.folders.get(view.folder).name : "Actors";
        return [data.name + " → " + folder, "AC " + data.ac + " • HP " + data.hp + " • Speed " + data.speed,
          abilities.map(k => k.toUpperCase() + " " + data.scores[k]).join(" • "),
          "Mapped saves and skills  " + [...abilities.filter(k => system.abilities[k].save), ...Object.keys(system.skills)].join(", "),
          "Damage traits  " + Object.keys(data.traits).join(", "),
          "Basic attacks (" + data.attacks.length + ")  " + data.attacks.map(a => a.name).join(", "),
          "Only the listed statistics and basic attack rolls are automated.",
          "Check conditional effects and other details in the biography.", "", data.raw].join("\n");
      },
      async apply(value, _ctx, current) {
        const source = npcSource(value, view.folder);
        if (!current()) return false;
        const actor = await Actor.create(source);
        return actor ? [actor] : false;
      },
    });
  },
};

module.exports = {dnd5e, enrichDnd5eText, parseDnd5eStatblockToNpc};
