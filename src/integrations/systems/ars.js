const {canCreate} = require("./receivers");
const {offer} = require("./structured");

const compact = [
  /^[^:;\n]{1,120}:[ \t]*AC[ \t]+-?\d+\b/i,
  /;[ \t\n]*(?:HD|HitDice)[ \t]+\d+(?:\/\d+|[+-]\d+)?\b/i,
  /;[ \t\n]*(?:THAC[O0][ \t]+-?\d+|Dmg[ \t]+\d+(?:d\d+|-\d+)?)\b/i,
  /;[ \t\n]*(?:hp|MV)[ \t]+\d+\b/i,
];
const bestiary = [
  /^ARMOU?R CLASS(?:[ \t]*:|[ \t]{2,})[ \t]*-?\d+/im,
  /^HIT DICE(?:[ \t]*:|[ \t]{2,})[ \t]*\d+/im,
  /^(?:NO\. OF ATTACKS|ATTACKS|MELEE ATTACKS)(?:[ \t]*:|[ \t]{2,})[ \t]*\d+/im,
  /^DAMAGE(?:\/ATTACK)?(?:[ \t]*:|[ \t]{2,})[ \t]*\d+/im,
];

function parseArsMonster(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]|[<>]|\bAC\s+-?\d+\s*\[\d+\]/i.test(raw)) return null;
  const lines = raw.trim().replace(/\r\n?/g, "\n");
  if (/\[\[|[@&]\w+\[/.test(lines)) return null;
  const short = compact.every(test => test.test(lines));
  const long = bestiary.every(test => test.test(lines));
  if (short === long || (short && bestiary.some(test => test.test(lines))) ||
      (long && (/^(?:ARMOU?R CLASS|HIT DICE|ATTACKS|DAMAGE)\b/i.test(lines) || compact[0].test(lines)))) return null;
  if (short && /;[ \t\n]*AC[ \t]+-?\d+/i.test(lines)) return null;
  if (long && /^.+?:/.test(lines.split("\n")[0])) return null;
  return {type: short ? "statblock" : "npctext", text: raw};
}

const ars = {
  id: "system:ars", systemId: "ars", label: "Advanced Roleplaying System",
  targets: ["directory", "canvas"], kinds: ["text"],
  resolveActions(view) {
    if (view.kind !== "text" || !["empty", "actors"].includes(view.surface)) return [];
    const Sheet = game.ars?.applications?.ImportSheet;
    if (typeof Sheet?.prototype?.render !== "function") return [];
    const allow = () => game.system.id === "ars" && ["2026.11.30", "2026.12.20"].includes(game.system.version) &&
      game.user.isGM && game.user.hasPermission("ACTOR_CREATE") && canCreate("Actor") &&
      game.ars?.applications?.ImportSheet === Sheet &&
      !foundry.applications.instances.has("import-sheet") &&
      !require("../../field-targets")._clipboardIterateApplicationInstances()
        .some(app => app instanceof Sheet && app.rendered !== false);
    return offer(view, {
      id: "ars:preview", label: "Preview monster in ARS", priority: 90, allow, map: parseArsMonster,
      preview: ({type, text}) => [type === "statblock" ? "Compact statblock" : "NPC text", text,
        "Choose Preview in ARS to check the fields and description before creating an NPC.",
        "The ARS importer chooses the destination folder."].join("\n\n"),
      async apply({type, text}, _ctx, current) {
        const sheet = new Sheet({type});
        if (sheet.type !== type || sheet.stage !== "input" || sheet.sourceText !== "" || !current()) return false;
        sheet.sourceText = text;
        await sheet.render({force: true});
        return [];
      },
    });
  },
};

module.exports = {ars, parseArsMonster};
