const {offer, parseJson} = require("./structured");
const {bindSheet, canEdit} = require("./receivers");
const {prose} = require("./prose");

const skills = new Set(("acrobatics arcana athletics crafting deception diplomacy intimidation " +
  "medicine nature occultism performance religion society stealth survival thievery").split(" "));

function enrichPf2eText(raw) {
  return prose(raw, text => text
    .replace(/\bDC +(\d{1,3}) +(basic +)?(Fortitude|Reflex|Will) +(?:save|saving throw)\b/gi,
      (_, dc, basic, save) => "@Check[" + save.toLowerCase() + "|dc:" + dc + (basic ? "|basic]" : "]"))
    .replace(/\bDC +(\d{1,3}) +([a-z]+) +check\b/gi, (match, dc, name) =>
      skills.has(name.toLowerCase()) ? "@Check[" + name.toLowerCase() + "|dc:" + dc + "]" : match)
    .replace(/\b([1-9]\d?d[1-9]\d?)( *[+−-] *\d{1,3})? +(acid|bleed|bludgeoning|cold|electricity|fire|force|mental|piercing|poison|slashing|sonic|spirit|vitality|void) +damage\b/gi,
      (_, dice, bonus, type) => {
        const d = dice.toLowerCase();
        const formula = bonus ? "(" + d + bonus.replace(/ /g, "").replace("−", "-") + ")" : d;
        return "@Damage[" + formula + "[" + type.toLowerCase() + "]] damage";
      })
    .replace(/\b([1-9]\d{0,3})-foot +(burst|cone|emanation|line)\b/gi,
      (_, distance, shape) => "@Template[type:" + shape.toLowerCase() + "|distance:" + distance + "]"));
}

function ruleEntries(value, known) {
  const entries = Array.isArray(value) ? value : [value];
  return entries.length && entries.length <= 64 && entries.every(rule =>
    rule && typeof rule === "object" && Object.hasOwn(rule, "key") && typeof rule.key === "string" &&
    /^[A-Z][A-Za-z0-9]+$/.test(rule.key) && known.has(rule.key)) ? entries : null;
}

function extractPf2eRuleElements(raw, known) {
  if (typeof raw !== "string" || raw.length > 65536) return null;
  const text = raw.trim();
  const fence = /^\x60{3}(?:json)?\s*([[{][\s\S]*[}\]])\s*\x60{3}$/i.exec(text);
  return ruleEntries(parseJson(fence?.[1] ?? text), known);
}

// Validate declarative, self-contained effects only. GrantItem, ChoiceSet,
// injected properties, dynamic expressions and custom constructors must go
// through the system's own editor. No rule code is run while inspecting.
const supported = new Set(["FlatModifier", "RollOption", "RollTwice", "BaseSpeed", "Sense",
  "Resistance", "Weakness", "Immunity", "FastHealing", "DamageDice"]);

function literal(value) {
  if (Array.isArray(value)) return value.length <= 64 && value.every(entry => typeof entry === "string" && literal(entry));
  if (typeof value === "string") return value.length <= 200 && !!value.trim() && !/[@{}[\]<>\\]|(?:Compendium|Actor|Item)\./i.test(value);
  return typeof value === "boolean" || Number.isSafeInteger(value);
}

function validRule(rule, item) {
  const registry = game.pf2e?.RuleElements;
  const Rule = registry?.builtin?.[rule.key];
  if (!Rule?.schema?.fields || registry.all?.[rule.key] !== Rule || !supported.has(rule.key) ||
      Object.entries(rule).some(([name, value]) => !Object.hasOwn(Rule.schema.fields, name) || !literal(value))) return false;
  if (item.parent && !Rule.validActorTypes?.includes(item.parent.type)) return false;
  if (Object.hasOwn(rule, "value") && !Number.isSafeInteger(rule.value)) return false;
  if (rule.key === "FlatModifier" && (!Number.isSafeInteger(rule.value) || rule.type === "ability" ||
      !Array.isArray(rule.selector) || !rule.selector.length || !rule.selector.every(s => /^[a-z][a-z0-9-]*$/.test(s)) ||
      rule.removeAfterRoll || (rule.damageType && !Object.hasOwn(CONFIG.PF2E?.damageTypes ?? {}, rule.damageType)))) return false;
  try {
    const clean = Rule.schema.clean(structuredClone(rule), {migrate: false});
    // Reject implicit coercion or discarded fields. Missing defaults are OK.
    if (Object.keys(rule).some(k => JSON.stringify(clean[k]) !== JSON.stringify(rule[k]))) return false;
    if (Rule.schema.validate(clean, {strict: true, fallback: false})) return false;
    Rule.validateJoint(clean);
    return true;
  } catch {
    return false;
  }
}

function writable(item) {
  if (game.system.id !== "pf2e" || !/^8\.7\./.test(game.system.version) || item?.documentName !== "Item" ||
      !game.pf2e?.RuleElements?.all || !canEdit(item) || typeof item.toObject !== "function" ||
      typeof item.update !== "function" || !game.user.hasRole?.(game.settings.get("pf2e", "minimumRulesUI"))) return false;
  if (item.parent) {
    const actor = item.parent;
    if (actor.documentName !== "Actor" || actor.items?.get?.(item.id) !== item) return false;
    if (!actor.isToken) return game.actors.get(actor.id) === actor;
    // A deleted token can leave an editable synthetic Actor sheet open.
    const token = actor.token;
    const scene = token?.parent;
    return token?.actor === actor && !!scene && game.scenes?.get(scene.id) === scene && scene.tokens?.get(token.id) === token;
  }
  const collection = item.pack ? game.packs.get(item.pack) : game.items;
  return collection?.get(item.id) === item && !collection.locked;
}

function bindPf2eRules(app, html) {
  const root = html?.nodeType === 1 ? html : html?.[0];
  const item = app.document ?? app.object;
  const tab = root?.querySelector('section.tab.rules[data-tab="rules"]');
  const controls = tab?.querySelector(".create-rule-element");
  const add = controls?.querySelector('button[data-action="add-rule-element"]');
  if (!add || add.disabled || app.isEditable === false || app.isView || !writable(item) ||
      controls.querySelector(".foundry-paste-eater-rules")) return;
  const region = root.ownerDocument.createElement("div");
  region.className = "foundry-paste-eater-rules";
  region.tabIndex = 0;
  region.textContent = "Focus here and paste Rule Element JSON to review it.";
  controls.append(region);
  bindSheet(region, {
    app, receiverId: "system:pf2e", surface: "rules",
    accepts: doc => doc === item && tab.classList.contains("active") && tab.contains(region) &&
      controls.contains(add) && !add.disabled && !app.editingRuleElement && writable(doc),
  });
}

const pf2e = {
  id: "system:pf2e", systemId: "pf2e", label: "Pathfinder 2e",
  targets: ["sheet"], kinds: ["json", "text"],
  enrich: enrichPf2eText,
  isAvailable() {
    return /^8\.7\./.test(game.system.version);
  },
  onInit() {
    Hooks.on("renderItemSheet", bindPf2eRules);
  },
  resolveActions(view) {
    const item = view.activeDocument;
    if (view.surface !== "rules" || view.files.length || !writable(item)) return [];
    const source = item.toObject();
    if (!Array.isArray(source.system?.rules)) return [];
    const reviewed = JSON.stringify(source);
    const uuid = item.uuid;
    const known = new Set(Object.keys(game.pf2e.RuleElements.all));
    const allow = () => writable(item) && item.uuid === uuid && JSON.stringify(item.toObject()) === reviewed;
    return offer(view, {
      id: "pf2e:append", label: "Review Item rule elements", priority: 95, allow,
      map(input) {
        const rules = typeof input === "string" ? extractPf2eRuleElements(input, known) : ruleEntries(input, known);
        if (!rules) return null;
        // 8.7 expects an array, even for a single FlatModifier selector.
        const entries = rules.map(rule => rule.key === "FlatModifier" && typeof rule.selector === "string"
          ? {...rule, selector: [rule.selector]} : rule);
        return entries.every(rule => validRule(rule, item)) ? entries : null;
      },
      preview(entries) {
        return [item.parent ? item.parent.name + " → " + item.name : item.name,
          "Append " + entries.length + " rule elements after the existing " + source.system.rules.length + ".",
          ...entries.map(rule => rule.key + "\n" + JSON.stringify(rule, null, 2))].join("\n\n");
      },
      async apply(entries, _ctx, current) {
        if (!entries.every(rule => validRule(rule, item)) || !current()) return false;
        const before = item.toObject().system.rules;
        await item.update({"system.rules": [...before, ...entries]});
        return [];
      },
    });
  },
};

module.exports = {pf2e, enrichPf2eText, extractPf2eRuleElements};
