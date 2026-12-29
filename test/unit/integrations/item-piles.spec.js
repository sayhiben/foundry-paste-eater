import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const create = "item-piles:create-pile";
const opened = "item-piles:set-opened-image";

describe("CA03 CA04 CA07 CA08 CA14 • Item Piles containers", () => {
  let env, api, createPile, update, actor, token, selection, choose, confirm, ctx, actions, tags;
  const paste = () => env.api._clipboardOnPaste({
    target: document.activeElement, clipboardData: createDataTransfer({files: ctx.files}),
    preventDefault: vi.fn(), stopPropagation: vi.fn(),
  });
  const select = linked => {
    actor.isToken = !linked;
    token.actorLink = linked;
    canvas.scene.tokens.contents = [token];
    ctx.controlledTokens = canvas.tokens.controlled = [selection];
  };
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    vi.stubGlobal("Tagger", {addTags: tags = vi.fn()});
    game.modules.set("tagger", {active: true});
    game.modules.set("item-piles", {active: true});
    game.modules.set("itempilesdnd5e", {active: true});
    game.system = {id: "dnd5e", version: "5.3.0"};
    game.users = {activeGM: game.user};
    game.user.can = vi.fn(() => true);
    canvas.scene.id = "hall";
    canvas.level = {id: "lower"};
    actor = {id: "chest", isOwner: true, canUserModify: vi.fn(() => true), getActiveTokens: () => [selection]};
    game.actors = new Map([[actor.id, actor]]);
    selection = env.createControlledPlaceable("Token", {actor, name: "Chest"});
    token = Object.assign(selection.document, {parent: canvas.scene, uuid: "Scene.hall.Token." + selection.document.id});
    foundry.utils.fromUuid = vi.fn(async () => token);
    game.itempiles = {API: api = {
      ACTOR_CLASS_TYPE: "npc",
      createItemPile: createPile = vi.fn(async data => {
        token.texture.src = data.tokenOverrides.texture.src;
        canvas.scene.tokens.contents = [token];
        return {actorUuid: "Actor.old", tokenUuid: token.uuid};
      }),
      getActorFlagData: vi.fn(() => ({openedImage: "", closedImage: "original.jpg", emptyImage: ""})),
      isValidItemPile: vi.fn(() => true), isItemPileContainer: vi.fn(() => true),
      isItemPileLocked: vi.fn(() => false), updateItemPile: update = vi.fn(),
    }};
    choose = create;
    foundry.applications.api = {DialogV2: {
      wait: vi.fn(({buttons}) => buttons.find(button => button.action === choose)?.callback()),
      confirm: confirm = vi.fn(() => true),
    }};
    env.onceHandlers.init();
    ctx = {target: "canvas", kind: "image", files: [new File(["art"], "treasure_chest.png", {type: "image/png"})],
      scene: canvas.scene, level: canvas.level, canvasCoords: {x: 130, y: 260}, controlledTiles: [], controlledTokens: []};
    const {itemPiles} = require("../../../src/integrations/adapters/item-piles");
    actions = () => itemPiles.resolveActions(ctx);
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it("makes exactly one API request with itemPileFlags and notifies Tagger of just the new Token", async () => {
    await paste();
    expect(createPile).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    const args = createPile.mock.calls[0][0];
    expect(args).toEqual({
      sceneId: "hall", position: {x: expect.any(Number), y: expect.any(Number)},
      actorOverrides: {name: "treasure chest", img: token.texture.src},
      tokenOverrides: {name: "treasure chest", texture: {src: token.texture.src}, level: "lower"},
      itemPileFlags: {enabled: true, type: "container", closed: true, closedImage: token.texture.src},
    });
    expect(tags).toHaveBeenCalledExactlyOnceWith([token], ["paste-eater"]);
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("respects copy, canvas owner, permissions, companion, GM availability and Actor creation policy", async () => {
    for (const key of ["TOKEN_CREATE", "FILES_UPLOAD", "ACTOR_CREATE"]) {
      game.user.can.mockImplementation(permission => permission !== key);
      expect(actions()).toEqual([]);
    }
    game.user.can.mockReturnValue(true);
    const ctxOriginal = {...ctx};
    for (const bad of [{level: null}, {canvasCoords: null}, {controlledTiles: [{}]}, {kind: "video"}, {files: []}]) {
      Object.assign(ctx, bad);
      expect(actions()).toEqual([]);
      Object.assign(ctx, ctxOriginal);
    }
    for (const [owner, key, bad] of [[game.modules.get("itempilesdnd5e"), "active", false], [game.users, "activeGM", null],
      [api, "ACTOR_CLASS_TYPE", ""], [api, "isItemPileContainer", undefined], [api, "isValidItemPile", undefined],
      [canvas.activeLayer, "clipboard", {objects: [{}]}], [ui, "activeWindow", {rendered: true}]]) {
      const old = owner[key];
      owner[key] = bad;
      expect(actions()).toEqual([]);
      owner[key] = old;
    }
    expect(actions()).toHaveLength(1);
    await game.settings.set("foundry-paste-eater", "create-backing-actors", false);
    expect(actions()).toEqual([]);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("cancels before any upload", async () => {
    choose = "cancel";
    await paste();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(createPile).not.toHaveBeenCalled();
  });

  it.each(["missing", "wrong", "existing", "ordinary", "non-container", "declined", "reject"])("never retries or tags a %s result", async reason => {
    if (reason === "missing") foundry.utils.fromUuid.mockResolvedValue(null);
    if (reason === "wrong") token.parent = {};
    if (reason === "existing") canvas.scene.tokens.contents = [token];
    if (reason === "ordinary") api.isValidItemPile.mockReturnValue(false);
    if (reason === "non-container") api.isItemPileContainer.mockReturnValue(false);
    if (reason === "declined") createPile.mockResolvedValue(false);
    if (reason === "reject") createPile.mockRejectedValue(new Error("private"));
    await paste();
    expect(createPile).toHaveBeenCalledOnce();
    expect(tags).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(ui.notifications.error).toHaveBeenCalledWith(expect.stringContaining("could not confirm"));
  });

  it.each([[opened, "openedImage"], ["item-piles:update-closed-img", "closedImage"], ["item-piles:set-empty-image", "emptyImage"]])(
    "sets only %s on an editable unlinked container", async (id, key) => {
      select(false);
      choose = id;
      await paste();
      expect(update).toHaveBeenCalledExactlyOnceWith(token, {[key]: expect.stringContaining("item-piles")});
      expect(token.update).not.toHaveBeenCalled();
      expect(tags).not.toHaveBeenCalled();
      expect(createPile).not.toHaveBeenCalled();
      expect(confirm).not.toHaveBeenCalled();
    });

  it("refuses locks, revoked Actor access, stale selection, changed state art or non-containers", async () => {
    select(false);
    api.isItemPileLocked.mockReturnValueOnce(true);
    expect(actions()).toEqual([]);
    api.isItemPileContainer.mockReturnValueOnce(false);
    expect(actions()).toEqual([]);
    const action = actions()[0];
    const ensureUploaded = vi.fn();
    actor.canUserModify.mockReturnValueOnce(false);
    await action.execute({...ctx, isCurrent: action.isCurrent, ensureUploaded});
    expect(ensureUploaded).not.toHaveBeenCalled();
    api.getActorFlagData.mockReturnValueOnce({closedImage: "concurrent.png"});
    expect(action.isCurrent()).toBe(false);
    await action.execute({...ctx, isCurrent: action.isCurrent, ensureUploaded: async () => {
      canvas.tokens.controlled = [];
      return "file";
    }});
    expect(update).not.toHaveBeenCalled();
  });

  it("requires consent for linked scope and aborts if its reach changes", async () => {
    select(true);
    choose = opened;
    confirm.mockReturnValueOnce(false).mockImplementationOnce(() => {
      canvas.scene.tokens.contents.push(env.createControlledPlaceable("Token", {actor, actorLink: true}).document);
      return true;
    });
    await paste();
    await paste();
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(confirm.mock.calls[0][0].content).toContain("1 linked");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("reports an upstream veto without a raw Token write or fallback", async () => {
    select(true);
    choose = opened;
    update.mockResolvedValue(false);
    await paste();
    expect(confirm).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledOnce();
    expect(ui.notifications.error).toHaveBeenCalledWith(expect.stringContaining("artwork change"));
    expect(token.update).not.toHaveBeenCalled();
  });
});
