const {CLIPBOARD_IMAGE_MODULE_ID} = require("../../constants");
const {_clipboardGetAudioExtensionFromMimeType} = require("../../media");
const {canonicalType, readBytes, verifyLocalFile} = require("../../storage/media-response");
const {bounded, check, checkBatch, checkDimensions, limits} = require("../../storage/budgets");
const {rasterHeader} = require("../../storage/preflight");

// Sequencer indexes its permission choices from zero. Foundry roles start at one.
function permitted(sound) {
  const key = sound ? "permissions-sound-create" : "permissions-effect-create";
  const threshold = game.settings.get("sequencer", key);
  return Number.isInteger(threshold) && threshold >= 0 && game.user.role > threshold;
}

function editable(token, scene) {
  const doc = token.document;
  return !token.destroyed && token.controlled !== false && doc?.documentName === "Token" &&
    !doc.locked && doc.isOwner && doc.canUserModify?.(game.user, "update") === true &&
    (!doc.parent || doc.parent === scene) &&
    (!scene.getEmbeddedDocument || scene.getEmbeddedDocument("Token", doc.id) === doc);
}

// An animated file can still load as a single static texture. Sequencer 4.3
// plays video textures and spritesheets, so probe the local loader before upload.
async function supportsMotion(file) {
  if (!foundry.canvas?.loadTexture) return false;
  checkBatch([file]);
  check(file.size, limits().memory, "working memory bytes");
  const [width, height, frames] = rasterHeader(await bounded(() => readBytes(file)), "image/webp");
  if (!(frames > 1)) return false;
  checkDimensions(width, height, frames);
  await verifyLocalFile(file, "media");
  const url = URL.createObjectURL(file);
  try {
    const texture = await bounded(() => foundry.canvas.loadTexture(url, {fallback: null}));
    return texture?.baseTexture?.resource?.source instanceof HTMLVideoElement ||
      Boolean(globalThis.PIXI?.Spritesheet && texture instanceof PIXI.Spritesheet);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const sequencer = {
  moduleId: "sequencer",
  label: "Sequencer",
  targets: ["canvas"],
  kinds: ["image", "video", "audio"],
  subfolders: ["sequencer-pasted", "sequencer-audio"],
  isAvailable: () => typeof globalThis.Sequence === "function" && canvas.ready,

  resolveActions(ctx) {
    const {scene, canvasCoords, controlledTokens, files, kind} = ctx;
    if (!scene || scene.active === false || !canvasCoords || files.length !== 1) return [];
    const file = files[0];
    const type = canonicalType(file.type);
    const sound = kind === "audio";
    const webp = kind === "image" && type === "image/webp";
    const video = kind === "video" && ["video/mp4", "video/webm"].includes(type);
    if (!webp && !video && !(sound && _clipboardGetAudioExtensionFromMimeType(type))) return [];
    if (!permitted(sound)) return [];

    // The shared pipeline checks the user, scene, level, selection, upload and
    // role gates. Keep Sequencer's own permissions live through the same checks.
    const Sequence = globalThis.Sequence;
    const documents = controlledTokens.map(token => token.document);
    const canAttach = () => controlledTokens.every((token, i) => token.document === documents[i] && editable(token, scene));
    function action(id, label, priority, icon, attach = false) {
      const isCurrent = () => scene.active !== false && globalThis.Sequence === Sequence &&
        permitted(sound) && (!attach || canAttach());
      return {
        id: "sequencer:" + id, priority, icon: "fa-solid " + icon, isCurrent,
        label: webp ? label + " (check animated WebP first)" : label,
        async execute(c) {
          if (webp && !(await supportsMotion(file))) {
            ui.notifications.warn("Sequencer needs a playable animation. Use WebM for motion or choose the regular image action.");
            return false;
          }
          if (!c.isCurrent()) return false;
          const path = await c.ensureUploaded(file, sound ? "sequencer-audio" : "sequencer-pasted");
          if (!c.isCurrent()) return false;
          const sequence = new Sequence({moduleName: CLIPBOARD_IMAGE_MODULE_ID, softFail: true});
          if (attach) {
            for (const token of controlledTokens) sequence.effect().file(path).attachTo(token).scaleToObject().persist();
          } else if (sound) {
            // A positional sound can retry indefinitely on clients without
            // listeners in Sequencer 4.3.2. Use the announced scene audience.
            sequence.sound().file(path);
          } else {
            sequence.effect().file(path).atLocation(canvasCoords);
          }
          await sequence.play();
        },
      };
    }

    if (sound) return [action("play-sound", "Play One-Shot Sequencer Sound (everyone)", 55, "fa-volume-high")];
    const actions = [action("play-once", "Play One-Shot Sequencer Effect", 60, "fa-film")];
    const count = controlledTokens.length;
    if (count && canAttach()) {
      const label = `Attach Persistent Sequencer Effect (${count} Token${count > 1 ? "s" : ""})`;
      actions.push(action("attach-persist", label, 75, "fa-link", true));
    }
    return actions;
  },
};

module.exports = {sequencer};
