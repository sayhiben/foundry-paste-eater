const {
  _clipboardCanCreateDocument, _clipboardCanCreateOnScene, _clipboardCanReplaceDocument,
  _clipboardHasCopiedObjects, _clipboardGetControlledPlaceables, _clipboardGetPastedDocumentName,
  _clipboardGetTokenActorArtEligibility, _clipboardRecheckTokenActorArtScope,
} = require("../../context");
const {_clipboardShouldCreateBackingActors} = require("../../settings");
const {withDialogFocus} = require("../../ui/dialog-focus");

const ID = "item-piles";
const states = [
  ["closedImage", "Closed", "update-closed-img"],
  ["openedImage", "Opened", "set-opened-image"],
  ["emptyImage", "Empty", "set-empty-image"],
];

function ready(api) {
  // systemFound persists even after a companion has been disabled.
  if (!game.modules.get("itempiles" + game.system.id)?.active || !api.ACTOR_CLASS_TYPE) {
    ui.notifications.warn("Item Piles needs an active, configured companion for this game system.");
    return false;
  }
  if (!game.users.activeGM) {
    ui.notifications.warn("Item Piles needs a connected GM.");
    return false;
  }
  return true;
}

function createAction(ctx, api, current) {
  const {scene, level, canvasCoords} = ctx;
  const isCurrent = () => current() && !_clipboardGetControlledPlaceables(canvas.tokens).length &&
    game.user.can("ACTOR_CREATE") && game.user.can("TOKEN_CREATE") && _clipboardShouldCreateBackingActors() &&
    _clipboardCanCreateDocument("Token") && _clipboardCanCreateOnScene("Token") && typeof api.createItemPile === "function" &&
    typeof api.isValidItemPile === "function" && typeof api.isItemPileContainer === "function";
  if (!Number.isFinite(canvasCoords?.x) || !Number.isFinite(canvasCoords?.y) || !isCurrent()) return [];
  const {x, y} = canvasCoords;
  return [{
    id: "item-piles:create-pile", label: "Create Item Pile (Loot / Container)", priority: 45,
    icon: "fa-solid fa-box-open", isCurrent,
    async execute(c) {
      if (!c.isCurrent()) return false;
      const path = await c.ensureUploaded(c.files[0], ID);
      if (!path || !c.isCurrent()) return false;
      const name = _clipboardGetPastedDocumentName(c.files[0].name).replace(/[^\p{L}\p{N} ']+/gu, " ").trim().slice(0, 80) || "Loot Pile";
      const existing = new Set(scene.tokens.contents.map(token => token.id));
      try {
        const result = await api.createItemPile({
          sceneId: scene.id, position: {x, y},
          actorOverrides: {name, img: path},
          tokenOverrides: {name, level: level.id, texture: {src: path}},
          itemPileFlags: {enabled: true, type: "container", closed: true, closedImage: path},
        });
        const uuid = result?.tokenUuid;
        const token = typeof uuid === "string" && await foundry.utils.fromUuid(uuid);
        if (token?.documentName === "Token" && token.uuid === uuid && token.parent === scene &&
            !existing.has(token.id) && scene.tokens.get(token.id) === token && token.texture?.src === path &&
            api.isValidItemPile(token) === true && api.isItemPileContainer(token) === true) return [token];
      } catch {
        // The GM may already have created a pile even if its reply was lost.
      }
      ui.notifications.error("Item Piles could not confirm a new container. Check the scene before trying again.");
      return false;
    },
  }];
}

function editable(doc) {
  return doc?.isOwner && !doc.locked && !doc.compendium?.locked && doc.canUserModify?.(game.user, "update") === true;
}

function stateActions(token, api, current) {
  const {actor, actorLink} = token;
  const target = {documentName: "Token", documents: [token]};
  const scope = actorLink && _clipboardGetTokenActorArtEligibility(target);
  if (actorLink && !scope.eligible) return [];
  const affected = actorLink ? Array.from(scope.byScene.values()).flatMap(group => Array.from(group.values(), v => v.token)) : [token];
  function valid() {
    const selection = _clipboardGetControlledPlaceables(canvas.tokens);
    if (!current() || selection.length !== 1 || selection[0].document !== token || actor !== token.actor ||
        token.actorLink !== actorLink || !editable(actor) || (!actorLink && !actor.isToken) ||
        !affected.every(doc => editable(doc) && _clipboardCanReplaceDocument("Token", doc)) ||
        !api.isValidItemPile?.(token) || !api.isItemPileContainer?.(token) || api.isItemPileLocked?.(token) !== false ||
        typeof api.updateItemPile !== "function") return false;
    if (actorLink) {
      try {
        _clipboardRecheckTokenActorArtScope(target, scope);
      } catch {
        return false;
      }
      // Item Piles also refreshes unlinked siblings of a base Actor on the active scene.
      if (actor.getActiveTokens().some(placeable => !affected.includes(placeable.document))) return false;
    }
    return true;
  }
  if (!valid()) return [];
  const flags = api.getActorFlagData?.(actor);
  return states.filter(([key]) => typeof flags?.[key] === "string").map(([key, label, id]) => {
    const before = flags[key];
    return {
      id: ID + ":" + id, priority: 78, icon: "fa-solid fa-box",
      label: "Set Item Pile " + label + " Image (" + token.name + ")",
      isCurrent: () => valid() && api.getActorFlagData(actor)?.[key] === before,
      async execute(c) {
        if (actorLink) {
          const accepted = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
            render, window: {title: "Change linked Item Pile artwork?"},
            content: "<p>This changes the " + label.toLowerCase() + " image on the Actor shared by " +
              affected.length + " linked token(s) across " + scope.byScene.size + " scene(s).</p>",
            defaultYes: false, rejectClose: false,
          }), c.activeElement);
          if (accepted !== true) return false;
        }
        if (!c.isCurrent()) return false;
        const path = await c.ensureUploaded(c.files[0], ID);
        if (!path || !c.isCurrent()) return false;
        try {
          if (await api.updateItemPile(token, {[key]: path}) !== false) return true;
        } catch {
          // Never retry a socket request or fall back to a raw flag write.
        }
        ui.notifications.error("Item Piles could not confirm the artwork change. Check the container before trying again.");
        return false;
      },
    };
  });
}

const itemPiles = {
  moduleId: ID, label: "Item Piles", targets: ["canvas"], kinds: ["image"], subfolders: [ID],
  resolveActions(ctx) {
    const api = game.itempiles?.API;
    const {scene, level, controlledTokens, controlledTiles, files} = ctx;
    if (!api || ctx.target !== "canvas" || ctx.kind !== "image" || !scene?.id || !level?.id ||
        controlledTiles.length || controlledTokens.length > 1 || files.length !== 1 ||
        !["image/png", "image/jpeg", "image/webp"].includes(files[0]?.type)) return [];
    const current = () => canvas.scene === scene && canvas.level === level && !_clipboardHasCopiedObjects() &&
      !ui.activeWindow?.rendered && !_clipboardGetControlledPlaceables(canvas.tiles).length &&
      !_clipboardGetControlledPlaceables(canvas.notes).length && game.user.can("FILES_UPLOAD") &&
      game.itempiles?.API === api && ready(api);
    return controlledTokens.length ? stateActions(controlledTokens[0].document, api, current) : createAction(ctx, api, current);
  },
};

module.exports = {itemPiles};
