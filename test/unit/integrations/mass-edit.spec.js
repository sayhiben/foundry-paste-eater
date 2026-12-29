import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const action = "mass-edit:bulk-replace-texture";
const preset = {documentName: "Tile", name: "Bridge", data: [{x: 30}], randomize: [], addSubtract: []};

describe("CA07–09 CA14 ED08 EX01 • Mass Edit texture batches", () => {
  let env, parse, tile, token, choose, update, undo, options;
  const paste = (extra = {}) => {
    const file = new File(["art"], "art.png", {type: "image/png"});
    return env.api._clipboardOnPaste({target: document.activeElement, clipboardData: createDataTransfer({files: [file]}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...extra});
  };
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    vi.stubGlobal("MassEdit", {});
    game.modules.set("multi-token-edit", {active: true, version: "3.3.9"});
    env.onceHandlers.init();
    parse = require("../../../src/integrations/adapters/mass-edit").isMassEditPreset;
    const controlled = type => env.createControlledPlaceable(type, {id: "same", texture: {src: type + ".png"}});
    const a = controlled("Tile");
    const b = controlled("Token");
    canvas.tiles.controlled = [a];
    canvas.tokens.controlled = [b];
    canvas.scene.tiles.contents = [tile = a.document];
    canvas.scene.tokens.contents = [token = b.document];
    choose = action;
    update = canvas.scene.updateEmbeddedDocuments;
    undo = null;
    options = [];
    foundry.applications.api = {DialogV2: {wait: vi.fn(config => {
      if (config.modal === false) return new Promise(resolve => { undo = (index = 0) => resolve(config.buttons[index].callback()); });
      options = config.buttons;
      return options.find(b => b.action === choose)?.callback();
    })}};
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it.each(["image/gif", ""])("leaves GIF rendition and cancellation to core for MIME %s", async type => {
    const bytes = readFileSync(require.resolve("../../assets/test-animated.gif"));
    const file = new File([bytes], "motion.gif", {type});
    choose = "cancel";
    await paste({clipboardData: createDataTransfer({files: [file]})});
    expect(options.map(button => button.action)).toContain("still");
    expect(options.map(button => button.action)).not.toContain(action);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it("recognizes a Mass Edit export and yields both text representations before canceling the browser event", async () => {
    expect(parse(JSON.stringify(preset))).toBe(true);
    for (const value of [{}, {filterType: "glow"}, [preset, {}], {...preset, randomize: 2}, []]) {
      expect(parse(JSON.stringify(value))).toBe(false);
    }
    expect(parse("[" + JSON.stringify(preset) + "]" + " ".repeat(262145))).toBe(false);
    expect(parse('{"randomize":')).toBe(false);
    const preventDefault = vi.fn();
    for (const type of ["text/plain", "application/json"]) {
      await paste({preventDefault, clipboardData: createDataTransfer({data: {[type]: JSON.stringify([preset])}})});
    }
    const browser = document.createElement("section");
    browser.id = "mass-edit-presets";
    await paste({preventDefault, composedPath: () => [browser]});
    expect(preventDefault).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("uploads once and updates and restores one texture batch per type, preserving newer geometry", async () => {
    await paste();
    expect(options[0]).toMatchObject({action, label: expect.stringContaining("1 Tile, 1 Token")});
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(update.mock.calls.map(([type]) => type)).toEqual(["Tile", "Token"]);
    const path = tile.texture.src;
    expect(path).toContain("/pasted-textures/");
    expect(token.texture.src).toBe(path);
    expect(update.mock.calls[0][1]).toEqual([{_id: "same", "texture.src": path}]);
    tile.x = 800;
    undo();
    await vi.waitFor(() => expect(token.texture.src).toBe("Token.png"));
    expect(tile.texture.src).toBe("Tile.png");
    expect(tile.x).toBe(800);
    expect(update).toHaveBeenCalledTimes(4);
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("keeps a newer texture and ignores lights during batch undo", async () => {
    canvas.lighting = {controlled: [env.createControlledPlaceable("AmbientLight")]};
    await paste();
    tile.texture.src = "changed.png";
    undo();
    await vi.waitFor(() => expect(token.texture.src).toBe("Token.png"));
    expect(tile.texture.src).toBe("changed.png");
    expect(update).toHaveBeenCalledTimes(3);
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("1 of 2"));
  });

  it.each([false, true])("compares stored Token paths behind a placeholder, later edit %s", async edited => {
    token._source = {texture: {src: "original.png"}};
    const write = update.getMockImplementation();
    update.mockImplementation(async (type, rows, options) => {
      if (type !== "Token") return write(type, rows, options);
      token._source.texture.src = rows[0]["texture.src"];
      token.texture.src = "icons/svg/mystery-man.svg";
      return [token];
    });
    await paste();
    expect(token._source.texture.src).toBe(tile.texture.src);
    if (edited) token._source.texture.src = "newer.png";
    undo();
    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(edited ? 3 : 4));
    expect(token._source.texture.src).toBe(edited ? "newer.png" : "original.png");
    expect(tile.texture.src).toBe("Tile.png");
  });

  it("updates exactly three Tiles in one batch alongside lights, walls, and sounds", async () => {
    canvas.tokens.controlled = [];
    const tiles = ["a", "b", "c"].map(id => env.createControlledPlaceable("Tile", {id, texture: {src: id + ".png"}}));
    canvas.tiles.controlled = tiles;
    canvas.scene.tiles.contents = tiles.map(t => t.document);
    canvas.lighting = {controlled: [env.createControlledPlaceable("AmbientLight"), env.createControlledPlaceable("AmbientLight")]};
    canvas.walls = {controlled: [env.createControlledPlaceable("Wall")]};
    canvas.sounds = {controlled: [env.createControlledPlaceable("AmbientSound")]};
    await paste();
    expect(options[0].label).toContain("3 Tiles");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledExactlyOnceWith("Tile", tiles.map(t => ({_id: t.document.id, "texture.src": expect.any(String)})));
    undo();
    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(2));
    expect(tiles.map(t => t.document.texture.src)).toEqual(["a.png", "b.png", "c.png"]);
  });

  it("offers safe recovery after the second operation fails", async () => {
    const write = update.getMockImplementation();
    update.mockImplementationOnce(write).mockRejectedValueOnce(new Error("private path"));
    await paste();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("1 of 2"));
    expect(token.texture.src).toBe("Token.png");
    undo();
    await vi.waitFor(() => expect(tile.texture.src).toBe("Tile.png"));
    expect(update).toHaveBeenCalledTimes(3);
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("keeps the changed paths when the user declines batch undo", async () => {
    await paste();
    undo(1);
    await Promise.resolve();
    expect(tile.texture.src).toBe(token.texture.src);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it.each(["cancel", "scene", "permission", "selection", "texture", "module"])("stops before upload on %s", async mode => {
    if (mode === "cancel") choose = "cancel";
    const pending = paste();
    if (mode === "scene") canvas.scene = {...canvas.scene};
    if (mode === "permission") token.isOwner = false;
    if (mode === "selection") canvas.tokens.controlled = [];
    if (mode === "texture") token.texture.src = "newer.png";
    if (mode === "module") game.modules.get("multi-token-edit").active = false;
    await pending;
    expect(options[0]?.action).toBe(action);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(undo).toBeNull();
  });
});
