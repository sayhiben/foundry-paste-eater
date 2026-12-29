const {CLIPBOARD_IMAGE_MODULE_ID} = require("../../constants");

const SETTING = "taggerAutoTags";
const PLACEABLES = new Set(["Tile", "Token", "Drawing", "AmbientSound", "AmbientLight"]);

function canTag(doc) {
  if (!game.user || doc.locked || doc.isOwner === false) return false;
  if (doc.parent?.getEmbeddedDocument && doc.parent.getEmbeddedDocument(doc.documentName, doc.id) !== doc) return false;
  if (typeof doc.canUserModify === "function") return doc.canUserModify(game.user, "update") === true;
  return doc.isOwner === true;
}

const tagger = {
  moduleId: "tagger",
  label: "Tagger",
  targets: ["canvas", "sheet", "chat", "playlist", "directory", "row"],
  kinds: ["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"],

  onInit() {
    if (game.settings.settings?.has(`${CLIPBOARD_IMAGE_MODULE_ID}.${SETTING}`)) return;
    game.settings.register(CLIPBOARD_IMAGE_MODULE_ID, SETTING, {
      name: "Auto-tag pasted placeables (Tagger)",
      hint: "Separate tags with commas. Use {type} for the document type and {date} for the UTC date. Leave blank to disable.",
      scope: "world",
      config: true,
      type: String,
      default: "paste-eater",
    });
  },

  isAvailable: () => typeof globalThis.Tagger?.addTags === "function",

  async onDocumentsCreated(docs) {
    const template = game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, SETTING);
    const parts = template.split(",").map(tag => tag.trim()).filter(Boolean);
    if (!parts.length) return;
    const date = new Date().toISOString().slice(0, 10);
    const groups = new Map();
    for (const doc of docs) {
      const type = doc?.documentName;
      if (!PLACEABLES.has(type)) continue;
      if (!groups.has(type)) groups.set(type, new Map());
      groups.get(type).set(doc.uuid || doc, doc);
    }

    for (const [type, group] of groups) {
      try {
        // Rights or module availability can change while Tagger updates a group.
        if (!game.modules.get("tagger")?.active || !this.isAvailable()) return;
        const writable = Array.from(group.values()).filter(canTag);
        if (!writable.length) continue;
        const tags = new Set(parts.map(tag => tag.replace(/\{type\}/gi, type.toLowerCase()).replace(/\{date\}/gi, date)));
        await globalThis.Tagger.addTags(writable, [...tags]);
      } catch {
        console.warn("[foundry-paste-eater] Tagger could not tag the new placeables.", type);
      }
    }
  },
};

module.exports = {tagger};
