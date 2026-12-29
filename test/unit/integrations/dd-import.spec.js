import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const ID = "dd-import";
const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a9kAAAAASUVORK5CYII=";
const origin = {x: 0, y: 0};
const bounds = [origin, {x: 1, y: 1}];
const map = {resolution: {pixels_per_grid: 100, map_origin: origin, map_size: {x: 1, y: 1}}, image: png, line_of_sight: [bounds],
  portals: [{position: origin, bounds, closed: true}], lights: [{position: origin, color: "ff99ff88", range: 2, intensity: 1}]};

describe("CA01 EX03 FILE13 • Universal Battlemap Importer 6.1.2", () => {
  let env, ddImport, uvttText, first, second, render, close, root, received, ensureUploaded;
  const action = (files = [first], text) => ddImport.resolveActions({files, text})[0];
  const stage = (files = [first], text) => {
    const a = action(files, text);
    return a.execute({files, text, isCurrent: a.isCurrent, ensureUploaded});
  };
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    ({ddImport, uvttText} = require("../../../src/integrations/adapters/dd-import"));
    game.modules.set(ID, {active: true, version: "6.1.2"});
    CONFIG.Scene = {documentClass: {canUserCreate: () => true}};
    first = new File(["unread"], "Two.levels.DD2VTT");
    second = new File(["unread"], "basement.df2vtt", {type: "application/octet-stream"});
    first.text = second.text = vi.fn();
    ensureUploaded = vi.fn();
    received = [];
    root = document.createElement("form");
    root.id = "dd-importer";
    root.innerHTML = '<input name="sceneName"><input type="file" name="file0"><button type="button" data-action="addFile">Add</button>';
    root.lastElementChild.onclick = () => root.insertAdjacentHTML("beforeend", '<input type="file" name="file1">');
    root.addEventListener("change", e => received.push(e.target.files[0]));
    render = vi.fn(async () => document.body.append(root));
    close = vi.fn(async () => root.remove());
    vi.stubGlobal("DDImporter", class {element = root; render = render; close = close;});
    vi.stubGlobal("DataTransfer", class {
      files = [];
      items = {add: file => this.files.push(file)};
    });
    vi.spyOn(HTMLInputElement.prototype, "files", "get").mockImplementation(function() { return this.staged ?? []; });
    vi.spyOn(HTMLInputElement.prototype, "files", "set").mockImplementation(function(list) { this.staged = list; });
    env.onceHandlers.init();
  });
  afterEach(() => {
    expect(ensureUploaded).not.toHaveBeenCalled();
    expect(first.text).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("passes both original files in order without parsing them, submitting or changing settings", async () => {
    expect(action([first, second])).toMatchObject({id: "dd-import:import-uvtt", exclusive: true, priority: 100});
    expect(render).not.toHaveBeenCalled();
    expect(await stage([first, second])).toBe(true);
    expect(root.elements.sceneName.value).toBe("Two.levels");
    expect(received[0]).toBe(first);
    expect(received[1]).toBe(second);
    expect(render).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
    expect(game.settings.set).not.toHaveBeenCalled();
  });

  it("preserves a prefilled Scene name and rejects ambiguous files and denied users", async () => {
    expect(action([first, new File(["x"], "town.png")])).toBeUndefined();
    game.user.isGM = false;
    expect(action()).toBeUndefined();
    game.user.isGM = true;
    CONFIG.Scene.documentClass.canUserCreate = () => false;
    expect(action()).toBeUndefined();
    CONFIG.Scene.documentClass.canUserCreate = () => true;
    for (const key of ["FILES_BROWSE", "FILES_UPLOAD"]) {
      game.user.can = permission => permission !== key;
      expect(action()).toBeUndefined();
    }
    game.user.can = () => true;
    root.elements.sceneName.value = "Existing title";
    await stage([new File(["x"], "tile.UVTT", {type: "application/json"})]);
    expect(root.elements.sceneName.value).toBe("Existing title");
  });

  it.each(["occupied", "already open", "unsupported", "assignment", "no class", "stale", "budget"])(
    "keeps an %s import safe", async mode => {
      if (mode === "occupied") root.elements.file0.files = [second];
      if (mode === "already open") document.body.append(root);
      if (mode === "unsupported") root.lastElementChild.remove();
      if (mode === "assignment") vi.stubGlobal("DataTransfer", class { constructor() { throw new Error("private"); } });
      if (mode === "no class") vi.stubGlobal("DDImporter", undefined);
      if (mode === "stale") render.mockImplementation(async () => { document.body.append(root); game.user.isGM = false; });
      if (mode === "budget") Object.defineProperty(first, "size", {value: 80 * 1024 * 1024});
      expect(await stage([first, second])).toBe(false);
      if (["already open", "no class", "budget"].includes(mode)) {
        expect(render).not.toHaveBeenCalled();
        expect(close).not.toHaveBeenCalled();
      } else expect(close).toHaveBeenCalledOnce();
      expect(JSON.stringify(ui.notifications.warn.mock.calls)).not.toContain("private");
    });

  it.each(["text/plain", "application/json"])("stages only valid %s map text after inspection", async mime => {
    const text = JSON.stringify(map);
    const transfer = data => uvttText(createDataTransfer({data}));
    expect(transfer({[mime]: text})).toBe(text);
    expect(transfer({[mime]: '{"type":"Actor"}'})).toBeNull();
    expect(transfer({[mime]: text, "text/html": "<p>other</p>"})).toBeNull();
    for (const invalid of [{image: "no"}, {resolution: {...map.resolution, pixels_per_grid: 0}},
      {resolution: {...map.resolution, map_origin: undefined}}, {line_of_sight: [false]}, {objects_line_of_sight: [[]]},
      {portals: undefined}, {portals: [{...map.portals[0], bounds: [origin]}]}, {lights: undefined}, {lights: [null]},
      {lights: [{...map.lights[0], color: 123}]}]) {
      expect(await stage([], JSON.stringify({...map, ...invalid}))).toBe(false);
    }
    expect(render).not.toHaveBeenCalled();
    expect(await stage([], text)).toBe(true);
    expect(received[0]).toMatchObject({name: "battlemap.uvtt", type: "application/json", size: text.length});
  });
});
