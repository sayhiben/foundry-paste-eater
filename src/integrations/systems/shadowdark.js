const {canCreate} = require("./receivers");
const {offer, parseJson} = require("./structured");

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const plain = value => typeof value === "string" && !/[<>]/.test(value);
const named = value => plain(value) && !!value.trim();
const count = value => Number.isSafeInteger(value) && value >= 0;
const entries = (list, check) => Array.isArray(list) && list.every(item => object(item) && named(item.name) && check(item));

function bonusEntry(bonus) {
  if (bonus.name.startsWith("Spell:")) return named(bonus.sourceName) && named(bonus.bonusName);
  if (/^(ExtraLanguage|ExtraLanguageManual|GrantSpecialTalent):/.test(bonus.name)) return true;
  if (["FarSight", "Knack"].includes(bonus.name)) return named(bonus.bonusName);
  if (bonus.name === "SetWeaponTypeDamage" && !named(bonus.bonusTo)) return false;
  // The native importer splits the source category of every mapped talent.
  return plain(bonus.sourceCategory) && ["bonusName", "bonusTo", "boonPatron"].every(key =>
    bonus[key] === undefined || plain(bonus[key]));
}

// Keep the export intact. Class variants, talents and equipment are resolved
// by the installed system, including the distinction between its two Bards.
function character(data) {
  if (!object(data) || !object(data.rolledStats) ||
      ![data.name, data.class, data.ancestry, data.alignment].every(named) ||
      ![data.level, data.maxHitPoints, data.gearSlotsTotal].every(count) || !plain(data.languages) ||
      !["STR", "DEX", "CON", "INT", "WIS", "CHA"].every(key => Number.isSafeInteger(data.rolledStats[key])) ||
      // 4.1.3 lowercases both lookup values, including an empty selection.
      !plain(data.background) || !plain(data.deity) ||
      !["gold", "silver", "copper", "XP"].every(key => data[key] === undefined || count(data[key])) ||
      !Array.isArray(data.activeSources) || !data.activeSources.every(named)) return null;

  // Shadowdark performs a compendium lookup for every individual gear unit.
  let units = 0;
  if (!entries(data.gear, item => named(item.type) && count(item.quantity) &&
      (units += item.quantity) <= 1024) ||
      !entries(data.treasures, item => plain(item.desc) && ["gp", "sp", "cp"].includes(item.currency) &&
        count(item.cost) && Number.isFinite(item.slots) && item.slots >= 0) ||
      !entries(data.magicItems, item => named(item.magicItemType) &&
        (!["magicSpellScroll", "magicSpellWand"].includes(item.magicItemType) || named(item.spellDesc))) ||
      !entries(data.bonuses, bonusEntry)) return null;
  return data;
}

/** Recognize a Shadowdarklings export without accessing Foundry or any packs. */
function isShadowdarklingsJson(raw) {
  return character(parseJson(raw));
}

/** Match one native comma-delimited stat block. Keep wrapped prose and traits. */
function isShadowdarkMonsterBlock(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]/.test(raw) || /[<>]/.test(raw)) return false;
  const lines = raw.trim().split(/\r\n?|\n/);
  const start = lines.findIndex(line => /^AC \d/.test(line));
  if (start < 1 || lines.some((line, index) => index !== start && /^AC \d/.test(line))) return false;
  const end = lines.findIndex((line, index) => index >= start && /\bLV \d+\.?\s*$/.test(line));
  if (end < start) return false;
  const stats = lines.slice(start, end + 1).join(" ").trim().split(/,\s+/);
  return stats.length === 12 && /^AC \d+(?: \([^()]+\))?$/.test(stats[0]) &&
    /^HP \d+$/.test(stats[1]) && /^ATK \S/.test(stats[2]) && /^MV \w/.test(stats[3]) &&
    ["S", "D", "C", "I", "W", "Ch"].every((key, i) => new RegExp("^" + key + " [+-]?\\d+$").test(stats[i + 4])) &&
    /^AL [LCN]$/.test(stats[10]) && /^LV \d+\.?$/.test(stats[11]);
}

// Follow the installed importer's source aliases. Unmapped core sources do
// not require a companion. Never use an export value as a URL or pack ID.
async function sourcesAvailable(data) {
  if (!data.activeSources.length) return true;
  const mapping = await foundry.utils.fetchJsonWithTimeout("systems/shadowdark/assets/mappings/map-shadowdarkling.json");
  const sources = await globalThis.shadowdark.compendiums.sources();
  if (!object(mapping?.requiredSources) || !Array.isArray(sources)) return false;
  return data.activeSources.every(key => !Object.hasOwn(mapping.requiredSources, key) ||
    sources.some(source => source.uuid === mapping.requiredSources[key]));
}

const shadowdark = {
  id: "system:shadowdark", systemId: "shadowdark", label: "Shadowdark",
  targets: ["canvas", "directory"], kinds: ["text", "json"],
  resolveActions(view) {
    if (!["actors", "empty"].includes(view.surface) || (view.files.length && view.surface !== "actors")) return [];
    const player = view.kind === "json";
    const type = player ? "Player" : "NPC";
    const key = player ? "ShadowdarklingImporterSD" : "MonsterImporterSD";
    const Form = globalThis.shadowdark?.apps?.[key];
    if (typeof Form?.prototype?.render !== "function") return [];
    let opened;
    const allow = () => game.system.id === "shadowdark" && globalThis.shadowdark?.apps?.[key] === Form &&
      !!CONFIG.Actor?.dataModels?.[type] && canCreate("Actor") &&
      // Legacy Foundry windows can remain ui.activeWindow after native import.
      !require("../../field-targets")._clipboardIterateApplicationInstances()
        .some(app => app !== opened && app instanceof Form && app.rendered !== false);
    const folder = view.folder ? "\nShadowdark creates Actors outside the selected folder." : "";
    if (player) {
      const instructions = view.files.length
        ? "Open the JSON file as text. Copy its contents and paste them into the Shadowdarklings importer."
        : "Paste the JSON again into the Shadowdarklings importer.";
      return offer(view, {
        id: "sd:player", label: "Review Shadowdarklings JSON", priority: 100, allow, map: character,
        preview: data => [data.name, data.ancestry + " • " + data.class + " • Level " + data.level,
          instructions, "Review the native preview before importing."].join("\n") + folder,
        async apply(data, _ctx, current) {
          const available = await sourcesAvailable(data);
          if (!current()) return false;
          if (!available) {
            ui.notifications.warn("A required Shadowdark source is unavailable. Check the enabled source modules.");
            return false;
          }
          // 4.1.3 exposes only a native paste listener, no public JSON staging API.
          // Do not simulate another clipboard event or call private import methods.
          new Form().render(true);
          ui.notifications.info(instructions);
          return [];
        },
      });
    }
    return offer(view, {
      id: "sd:monster", label: "Review Shadowdark monster", priority: 90, allow,
      map: raw => isShadowdarkMonsterBlock(raw) ? raw.trim().replace(/\r\n?/g, "\n") : null,
      preview: text => text.split("\n", 1)[0] + "\nReview the NPC in Shadowdark’s monster importer before importing." + folder,
      async apply(text, _ctx, current) {
        opened = new Form();
        await opened.render({force: true});
        const root = opened.element;
        const field = root?.querySelector?.('textarea[name="monsterText"]');
        if (!opened.rendered || !root?.isConnected || root.ownerDocument !== view.activeElement.ownerDocument ||
            !require("../../field-targets")._clipboardIterateApplicationInstances().includes(opened) ||
            !current(root)) return false;
        if (!field?.isConnected || field.value || field.disabled || field.readOnly) {
          ui.notifications.warn("The monster field is unavailable or already contains text. Review it before pasting manually.");
          return false;
        }
        field.value = text;
        return [];
      },
    });
  },
};

module.exports = {shadowdark, isShadowdarklingsJson, isShadowdarkMonsterBlock};
