const {canEdit} = require("./receivers");
const {parseJson, offer} = require("./structured");
const {object, named, count, sheetImport, canMakeActor} = require("./import-targets");

// v3 shared pilots and Save Pilot envelopes are both used by COMP/CON.
// Preserve the original payload for review without trusting its references.
function pilot(raw) {
  if (!object(raw)) return null;
  const wrapped = Object.hasOwn(raw, "EXPORT_TYPE");
  if (wrapped && raw.EXPORT_TYPE !== "Save Pilot") return null;
  const p = wrapped ? raw.data : raw;
  if (!object(p) || ![p.name, p.callsign, p.id].every(named) || !count(p.level) ||
      !Array.isArray(p.mechSkills) || p.mechSkills.length !== 4 || !p.mechSkills.every(Number.isFinite)) return null;
  const v3 = wrapped || Object.hasOwn(p, "originId");
  if (v3 ? p.itemType !== "pilot" || !Object.hasOwn(p, "originId") || !Array.isArray(p.loadouts) ||
      !p.loadouts.every(object) : !object(p.loadout) || "itemType" in p || "data" in p) return null;
  for (const key of ["mechs", "skills", "talents"]) {
    if (!Array.isArray(p[key]) || p[key].length > 512 || !p[key].every(item =>
      object(item) && named(item.id) && (key === "mechs" ? named(item.name) : count(item.rank)))) return null;
  }
  return {raw, version: v3 ? "v3" : "v2", name: p.name, callsign: p.callsign, count: p.mechs.length,
    mechs: p.mechs.map(m => m.name), references: [...p.skills, ...p.talents].map(item => item.id)};
}

function detectCompConPilotJson(raw) {
  return pilot(parseJson(raw));
}

function writable(doc) {
  return doc?.documentName === "Actor" && doc.type === "pilot" && canEdit(doc);
}

// 3.1.3 exposes importActor for linked document requests, not a safe pilot
// sync API. The sheet's internal importCC can clear Items before resolving
// dependencies. Do not call it or activate the file input on the user's behalf.
const lancer = {
  id: "system:lancer", systemId: "lancer", label: "LANCER",
  targets: ["sheet", "directory", "canvas"], kinds: ["json"],
  onReady() {
    Hooks.on("renderLancerPilotSheet", app => sheetImport(app, {
      systemId: "lancer", surface: "pilot", anchor: '[data-tab="cloud"] .file-import',
      accepts: writable, label: "Focus here to review a pasted COMP/CON pilot for RM-4 sync",
    }));
  },
  resolveActions(view) {
    const sync = view.surface === "pilot";
    if (!["empty", "actors", "pilot"].includes(view.surface) || (view.files.length && view.surface === "empty")) return [];
    const target = view.activeDocument;
    return offer(view, {
      id: sync ? "lancer:sync" : "lancer:create", label: "Review COMP/CON data for manual sync", priority: 100,
      allow: () => game.system.id === "lancer" && !!CONFIG.Actor?.dataModels?.pilot &&
        (sync ? writable(target) : canMakeActor("pilot")),
      map: pilot,
      preview: value => [
        value.callsign + " • " + value.name + " • COMP/CON " + value.version,
        sync ? "Replace " + target.name + " in RM-4. Current embedded Items: " + target.items.size :
          "New pilot in " + (game.folders?.get(view.folder)?.name || "Actors") + ".",
        "Mechs: " + (value.mechs.join(", ") || "None"),
        "Skill and talent IDs to check: " + (value.references.join(", ") || "None"),
        "Check Core and LCP packs, linked mechs, deployables and permissions in RM-4.",
        "Manual sync may replace Items. This review will not create or change any documents.",
      ].join("\n"),
      apply() {
        ui.notifications.info("Use the pilot sheet’s RM-4 JSON import. Verify the linked mechs and required packs before syncing.");
        return [];
      },
    });
  },
};

module.exports = {lancer, detectCompConPilotJson};
