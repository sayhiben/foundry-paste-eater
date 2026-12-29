const {artworkFile, editableArtwork, nativeControl} = require("./tidy5e");
const {isPrivateLink} = require("../../storage/link-policy");

const ID = "vtta-tokenizer";

function launcher() {
  const mod = game.modules.get(ID);
  if (!mod?.active) return null;
  for (const api of [mod.api, window.Tokenizer]) {
    const launch = typeof api?.launch === "function" ? api.launch : api?.launchTokenizer;
    if (typeof launch === "function") return {api, launch};
  }
  return null;
}

function capture(ctx) {
  const editor = launcher();
  if (!editor) return null;
  const sheet = ctx.target === "sheet";
  const selected = ctx.controlledTokens[0];
  if (!sheet && (!ctx.scene || ctx.controlledTokens.length !== 1 || ctx.controlledTiles.length)) return null;
  const actor = sheet ? ctx.activeDocument : selected?.document?.actor;
  if (actor?.documentName !== "Actor" || !actor.id || !actor.uuid || !actor.prototypeToken) return null;
  const synthetic = actor.isToken === true;
  const token = sheet ? (synthetic ? actor.token : null) : selected.document;
  if (synthetic && !token) return null;
  const scene = token?.parent;
  const original = {
    user: game.user, uuid: actor.uuid, tokenId: token?.id, actorId: token?.actorId,
    img: actor.img, prototype: actor.prototypeToken.texture?.src, texture: token?.texture?.src,
    random: actor.prototypeToken.randomImg,
  };
  const wildcard = !synthetic && Boolean(original.random || original.prototype?.includes("*"));

  // The launch API returns before the editor closes. Saving must recheck the
  // captured documents independently of the old event, upload and sheet focus.
  function current(expectedImage = original.img) {
    const active = launcher();
    if (active?.api !== editor.api || active.launch !== editor.launch || game.user !== original.user ||
        !require("../../paste/document-files").canUpload() || game.user.can?.("FILES_UPLOAD") === false ||
        actor.uuid !== original.uuid || actor.img !== expectedImage || actor.prototypeToken.texture?.src !== original.prototype ||
        actor.prototypeToken.randomImg !== original.random || Boolean(actor.isToken) !== synthetic ||
        !actor.isOwner || actor.canUserModify?.(game.user, "update") !== true ||
        (actor.pack && actor.compendium?.locked !== false)) return false;
    if (synthetic ? actor.token !== token : !actor.pack && game.actors.get(actor.id) !== actor) return false;
    if (!token) return true;
    return scene && token.id === original.tokenId && token.actorId === original.actorId && token.parent === scene &&
      (scene.getEmbeddedDocument ? scene.getEmbeddedDocument("Token", token.id) : scene.tokens?.get(token.id)) === token &&
      token.actorLink === !synthetic && token.actor === actor && token.texture?.src === original.texture &&
      !token.locked && token.isOwner && token.canUserModify?.(game.user, "update") === true;
  }

  const isCurrent = () => {
    if (!current()) return false;
    if (sheet) return editableArtwork(ctx.activeWindow, actor);
    const {_clipboardGetControlledPlaceables} = require("../../canvas/selection");
    const tokens = _clipboardGetControlledPlaceables(canvas.tokens);
    return scene === ctx.scene && canvas.scene === scene && tokens.length === 1 && tokens[0] === selected &&
      selected.document === token && !selected.destroyed && selected.controlled !== false &&
      !_clipboardGetControlledPlaceables(canvas.tiles).length && !_clipboardGetControlledPlaceables(canvas.notes).length;
  };
  return {actor, token, synthetic, wildcard, current, isCurrent};
}

function output(value, input) {
  if (!value || value === input) return null;
  // The two output controls are independent. Refuse temporary, executable,
  // signed or parent-relative paths before making the first document update.
  if (typeof value !== "string" || value.trim() !== value || /[\\?#*\p{Cc}]/u.test(value) ||
      !/\.(?:png|webp|jpe?g)$/i.test(value) || /^\/\//.test(value) ||
      (/^[a-z][a-z\d+.-]*:/i.test(value) && (!/^https:\/\//i.test(value) || isPrivateLink(value))) ||
      /(?:^|[\\/])\.\.(?:[\\/]|$)|%[\da-f]{2}/i.test(decodeURIComponent(value))) {
    throw new Error("Invalid Tokenizer artwork.");
  }
  return value;
}

function onSave(plan, input) {
  const {actor, token, synthetic, wildcard, current} = plan;
  let handled = false;
  return async response => {
    if (handled || !response) return;
    handled = true;
    let partial = false;
    try {
      const img = output(response.avatarFilename, input);
      const src = wildcard ? null : output(response.tokenFilename, input);
      if (!img && !src) return;
      if (!current()) throw new Error("Tokenizer target changed.");
      if (!synthetic) {
        // Existing linked scene tokens require separate scope review. This
        // choice only publishes Actor art and the default for future tokens.
        if (!src) await require("../../paste/portraits").savePortrait(actor, img);
        else await actor.update({...(img && {img}), "prototypeToken.texture.src": src});
        return;
      }
      if (img) {
        await require("../../paste/portraits").savePortrait(actor, img);
        partial = true;
      }
      if (src) {
        if (!current(img ?? undefined)) throw new Error("Tokenizer target changed.");
        await token.update({"texture.src": src});
      }
    } catch {
      ui.notifications.error(partial ? "The portrait was saved, but the placed Token could not be updated."
        : "Tokenizer could not save the artwork. Check the original target and update permissions.");
    }
  };
}

const tokenizer = {
  moduleId: ID, label: "Tokenizer", targets: ["sheet", "canvas"], kinds: ["image"],
  subfolders: ["tokenizer-pasted"],
  isAvailable: () => !!launcher(),
  resolveActions(ctx) {
    if (!artworkFile(ctx) || (ctx.target === "sheet" && nativeControl(ctx))) return [];
    const plan = capture(ctx);
    if (!plan?.isCurrent()) return [];
    const {actor, token, synthetic, wildcard, isCurrent} = plan;
    const scope = synthetic ? "this placed Token and its portrait only"
      : wildcard ? "shared portrait only, keep wildcard" : "shared portrait and prototype only";
    return [{
      id: "tokenizer:open-with-image", label: "Open in Tokenizer (" + actor.name + ") · " + scope,
      icon: "fa-solid fa-circle-user", priority: 80, confirmChoice: true, isCurrent,
      async execute(c) {
        if (!c.isCurrent()) return false;
        const path = await c.ensureUploaded(c.files[0], "tokenizer-pasted");
        const action = launcher();
        if (!action || !path || !c.isCurrent()) return false;
        // 5.0.3 mutates these same options. Disabled outputs keep the input
        // filename, so compare results to the stored path, not the options.
        await action.launch.call(action.api, {
          actor, ...(synthetic && {token}), name: actor.name,
          type: ["character", "pc"].includes(actor.type) ? "pc" : "npc",
          disposition: token?.disposition ?? actor.prototypeToken.disposition,
          avatarFilename: path, tokenFilename: path,
          // Loading as a wildcard skips the pasted token layer. Keep any
          // actual wildcard on the Actor untouched in the save callback.
          isWildCard: false, nameSuffix: "." + foundry.utils.randomID(),
        }, onSave(plan, path));
      },
    }];
  },
};

module.exports = {tokenizer};
