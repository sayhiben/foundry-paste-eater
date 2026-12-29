const {offer, parseJson} = require("./structured");
const {canCreate} = require("./receivers");

const stats = ["STR", "CON", "SIZ", "DEX", "APP", "INT", "POW", "EDU"];
const languages = ["en", "de", "pl", "fr", "es", "ja"];
const dialogId = "actor-importer-dialog";
const renderHook = "renderCoC7ActorImporterDialog";

function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function named(value) {
  return typeof value === "string" && !!value.trim() && value.length <= 200 && !/[<>]/.test(value);
}

// CoC7 9.2 normalizes single entries to lists, and accepts omitted lists.
// Its importer does not use Header to select a format.
function list(data, group, field, required) {
  if (data[group] == null) return true;
  if (!object(data[group])) return false;
  const value = data[group][field];
  if (value == null) return true;
  const entries = Array.isArray(value) ? value : [value];
  return entries.length <= 512 && entries.every(entry => object(entry) && named(entry[required]));
}

function investigator(data) {
  const person = data?.Investigator;
  const details = person?.PersonalDetails;
  const scores = person?.Characteristics;
  if (!object(data) || !object(person) || !object(details) || !object(scores) || !named(details.Name) ||
      (data.Header != null && !object(data.Header)) || (person.Backstory != null && !object(person.Backstory)) ||
      (details.Portrait != null && (typeof details.Portrait !== "string" || !/^[A-Za-z0-9+/=\r\n]*$/.test(details.Portrait))) ||
      !stats.every(k => ["number", "string"].includes(typeof scores[k]) && /^\d{1,3}$/.test(String(scores[k]))) ||
      !list(person, "Skills", "Skill", "name") || !list(person, "Possessions", "item", "description") ||
      !list(person, "Weapons", "weapon", "name")) return null;
  return data;
}

function isDholesHouseJson(raw) {
  return investigator(parseJson(raw));
}

function looksLikeCoC7Statblock(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]|[<>]/.test(raw)) return false;
  const scores = /\b(STR|CON|SIZ|DEX|APP|INT|POW|EDU)\b[ \t]*[:.]?[ \t]*\d{1,3}\b/gi;
  const labels = new Set();
  for (const [, label] of raw.matchAll(scores)) {
    const key = label.toUpperCase();
    if (labels.has(key)) return false;
    labels.add(key);
  }
  return labels.size >= 5 && labels.has("SIZ") && labels.has("POW");
}

// The directory's public action opens a new form without accepting data.
// Scope staging to its first render. Never use the optional test-only API,
// modify a previous dialog, write coc7Config or submit the native form.
async function openImporter(start, doc, current, previous = null) {
  let timer, hook;
  try {
    const form = new Promise(resolve => {
      timer = setTimeout(() => resolve(null), 3000);
      hook = Hooks.once(renderHook, (app, root, _context, options) => {
        const match = previous ? app === previous && !options?.isFirstRender : options?.isFirstRender;
        resolve(match && app.id === dialogId && app.element === root ? app : null);
      });
    });
    if (!current(previous?.element)) return null;
    start();
    const app = await form;
    return app?.rendered && app.element.isConnected && app.element.ownerDocument === doc &&
      foundry.applications.instances.get(dialogId) === app ? app : null;
  } finally {
    clearTimeout(timer);
    Hooks.off(renderHook, hook);
  }
}

const coc7 = {
  id: "system:coc7", systemId: "CoC7", label: "Call of Cthulhu 7e",
  targets: ["canvas", "directory"], kinds: ["text", "json"],
  resolveActions(view) {
    if (!["actors", "empty"].includes(view.surface) || (view.files.length && view.surface !== "actors")) return [];
    const json = view.kind === "json";
    const directory = view.surface === "actors" ? view.activeWindow : ui.actors;
    const open = directory?.options?.actions?.actorImporter;
    const doc = view.activeElement.ownerDocument;
    let opened;
    const allow = () => game.system.id === "CoC7" && game.system.version === "9.2" &&
      canCreate("Actor") && game.user.hasPermission("ACTOR_CREATE") &&
      (json ? game.user.can("FILES_UPLOAD") && !!CONFIG.Actor.dataModels?.character
        : languages.includes(game.i18n.lang) && !!CONFIG.Actor.dataModels?.npc && !!CONFIG.Actor.dataModels?.creature) &&
      (!foundry.applications.instances.has(dialogId) || (!!opened && foundry.applications.instances.get(dialogId) === opened)) &&
      (!doc.getElementById(dialogId) || doc.getElementById(dialogId) === opened?.element) &&
      directory?.options?.actions?.actorImporter === open;
    const instruction = json
      ? "In Actors → Actor Importer, choose Dhole’s House and select the original JSON file. Importing can upload a portrait."
      : "In Actors → Actor Importer, choose NPC or Creature. Paste the block again if you change type or language.";
    const review = creature => offer(view, {
      id: json ? "coc7:investigator" : creature ? "coc7:creature" : "coc7:block",
      label: json ? "Review Dhole’s House JSON" : creature ? "Review CoC7 Creature" : "Review CoC7 NPC",
      priority: json ? 100 : creature ? 84 : 85, allow,
      map: json ? investigator : text => looksLikeCoC7Statblock(text) ? text : null,
      preview: value => [json ? value.Investigator.PersonalDetails.Name : value, instruction,
        "Review conversion and source options before importing. CoC7 chooses the destination folder."].join("\n\n"),
      async apply(value, _ctx, current) {
        if (typeof open !== "function") {
          ui.notifications.info(instruction);
          return [];
        }
        opened = await openImporter(() => open.call(directory), doc, current);
        if (!opened || !current(opened.element)) return false;
        const root = opened.element;
        const mode = root.querySelector('select[name="coc-entity-type"]');
        const text = root.querySelector('textarea[name="coc-pasted-character-data"]');
        if (mode?.value !== "npc" || mode.disabled || !text || text.value || text.disabled || text.readOnly) return false;
        if (json) {
          // The native picker performs its own file read and portrait preview.
          if (!mode.querySelector('option[value="dholehouse"]')) return false;
          mode.value = "dholehouse";
          mode.dispatchEvent(new doc.defaultView.Event("change", {bubbles: true}));
        } else if (creature) {
          // Changing type replaces the form contents. Only stage into the
          // same fresh instance after its Creature form has finished rendering.
          if (!mode.querySelector('option[value="creature"]')) return false;
          const changed = await openImporter(() => {
            mode.value = "creature";
            mode.dispatchEvent(new doc.defaultView.Event("change", {bubbles: true}));
          }, doc, current, opened);
          if (!changed || !current(changed.element) ||
              changed.element.querySelector('select[name="coc-entity-type"]')?.value !== "creature") return false;
          const field = changed.element.querySelector('textarea[name="coc-pasted-character-data"]');
          if (!field || field.disabled || field.readOnly || field.value) return false;
          field.value = value;
        } else {
          text.value = value;
        }
        ui.notifications.info(instruction);
        return [];
      },
    });
    const actions = review(false);
    return !json && typeof open === "function" && actions.length ? actions.concat(review(true)) : actions;
  },
};

module.exports = {coc7, isDholesHouseJson, looksLikeCoC7Statblock};
