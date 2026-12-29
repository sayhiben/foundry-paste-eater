import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush, withMockImage} from "./spec-helpers.js";

describe("CA04 WI04 EX03 FILE03 • scope the integration pipeline to the winning gesture", () => {
  let env, api, image, wait, created, execute, resolve, action;
  const register = options => api.registerIntegration({
    moduleId: "paint", label: "Paint", targets: ["canvas"], kinds: ["image"],
    resolveActions: resolve, onDocumentsCreated: created, ...options,
  });
  const paste = (files = [image], data = {}) => ({
    target: document.activeElement, clipboardData: createDataTransfer({files, data}),
    preventDefault: vi.fn(), stopPropagation: vi.fn(),
  });
  const route = event => env.api._clipboardOnPaste(event);

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    env.onceHandlers.init();
    api = game.modules.get("foundry-paste-eater").api;
    game.modules.set("paint", {active: true});
    image = new File(["file"], "private.png", {type: "image/png"});
    created = vi.fn();
    execute = vi.fn();
    action = {id: "paint:set", priority: 50, label: "Set <art>", icon: "fa-solid fa-palette", execute};
    resolve = vi.fn(() => [action]);
    wait = vi.fn(async dialog => dialog.buttons[0].callback());
    foundry.applications.api = {DialogV2: {wait}};
  });

  it.each(["execute", "cancel", "stale", "core"])("WI04 resolves built-ins for only the chosen file (%s)", async mode => {
    const registry = require("../../src/integrations").registry;
    let allowed = true;
    action.isCurrent = () => allowed;
    const veto = vi.fn();
    registry.register({moduleId: "paint", label: "Paint", targets: ["canvas"], kinds: ["image"],
      shouldYield: veto, resolveActions: resolve}, true);
    const other = new File(["other"], "other.png", {type: "image/png"});
    wait.mockImplementationOnce(async ({buttons}) => {
      if (mode === "stale") allowed = false;
      return buttons[mode === "cancel" ? 2 : mode === "core" ? 1 : 0].callback();
    });
    const proto = window.HTMLDialogElement.prototype;
    proto.showModal = function() { this.open = true; };
    proto.close = function() { this.open = false; };
    onTestFinished(() => { delete proto.showModal; delete proto.close; });
    const event = paste([other, image], {"text/plain": "alternate"});
    await route(event);
    expect(resolve).not.toHaveBeenCalled();
    document.querySelectorAll(".foundry-paste-eater-file-choice div button")[1].click();
    await flush();
    expect(veto).toHaveBeenCalledOnce();
    expect(resolve).toHaveBeenCalledOnce();
    expect(resolve.mock.calls[0][0]).toMatchObject({text: null, html: null, files: [image]});
    expect(wait).toHaveBeenCalledOnce();
    expect(execute).toHaveBeenCalledTimes(mode === "execute" ? 1 : 0);
    if (mode === "execute") expect(execute.mock.calls[0][0].files[0]).toBe(image);
    expect(canvas.scene.tiles.contents).toHaveLength(mode === "core" ? 1 : 0);
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(mode === "core" ? 1 : 0);
  });

  it("publishes one frozen API during init and retains the registration through ready", async () => {
    const init = vi.fn(), ready = vi.fn();
    const remove = register({onInit: init, onReady: ready});
    expect(init).toHaveBeenCalledOnce();
    expect(ready).not.toHaveBeenCalled();
    await env.onceHandlers.ready();
    expect(ready).toHaveBeenCalledOnce();
    expect(api).toBe(game.modules.get("foundry-paste-eater").api);
    expect(Object.isFrozen(api)).toBe(true);
    expect(api.registerPasteTarget).toBeTypeOf("function");
    remove();
    await route(paste());
    expect(resolve).not.toHaveBeenCalled();
    expect(canvas.scene.tiles.contents).toHaveLength(1);
  });

  it("claims synchronously once, exposes metadata only, and shares one in-flight upload through decoration", async () => {
    const doc = {documentName: "Tile", id: "a", uuid: "Scene.test.Tile.a"};
    let paths;
    execute.mockImplementation(async ctx => {
      paths = await Promise.all([ctx.ensureUploaded(), ctx.ensureUploaded(image)]);
      return [doc, {...doc}];
    });
    let decorated;
    created.mockImplementation(async (docs, ctx) => { decorated = await ctx.ensureUploaded(); });
    register({});
    const event = paste([image], {"text/plain": "private notes"});
    event.metaKey = true;
    const pending = route(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(event.stopPropagation).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
    const [meta] = resolve.mock.calls[0];
    expect(meta.files).toEqual([{type: image.type, size: 4, extension: "png"}]);
    expect(meta.modifiers.ctrlOrMeta).toBe(true);
    expect(meta.scene).toBe(canvas.scene);
    expect(meta.level).toBe(canvas.level ?? null);
    for (const key of ["rawEvent", "text", "html", "ensureUploaded"]) expect(meta).not.toHaveProperty(key);
    expect(Object.isFrozen(meta.controlledTiles)).toBe(true);
    await pending;
    const [ctx] = execute.mock.calls[0];
    expect(ctx.files[0]).toBe(image);
    expect(ctx.text).toBeNull();
    expect(ctx.html).toBeNull();
    expect(ctx.rawEvent).toBeUndefined();
    expect(paths).toEqual([expect.any(String), paths[0]]);
    expect(decorated).toBe(paths[0]);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(created).toHaveBeenCalledExactlyOnceWith([doc], ctx);
    expect(() => ctx.ensureUploaded()).toThrow();
    expect(env.api._clipboardGetLocked()).toBe(false);
  });

  it("keeps a synchronous veto, bypass, copied objects and handled events entirely native", async () => {
    const shouldYield = vi.fn(() => true);
    register({shouldYield});
    for (const flags of [{shiftKey: true}, {defaultPrevented: true}, {cancelable: false}, {}]) {
      const event = Object.assign(paste(), flags);
      await route(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
    canvas.activeLayer.clipboard = {objects: [{}]};
    await route(paste());
    expect(shouldYield).toHaveBeenCalledOnce();
    expect(resolve).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("orders ties by ID, escapes labels, restores focus and cancels on close without core writes", async () => {
    register({});
    resolve.mockReturnValue([action, {...action, id: "paint:apply"}]);
    const root = document.activeElement;
    wait.mockImplementation(async options => {
      const dialog = new EventTarget();
      options.render({}, dialog);
      root.blur();
      dialog.dispatchEvent(new Event("close"));
      return options.buttons.at(-1).callback();
    });
    await route(paste());
    const {buttons, rejectClose} = wait.mock.calls[0][0];
    expect(buttons.map(b => b.action)).toEqual(["paint:apply", "paint:set", "core:canvas-image", "cancel"]);
    expect(buttons[0].label).toBe("Set &lt;art&gt;");
    expect(rejectClose).toBe(false);
    expect(document.activeElement).toBe(root);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
    expect(created).not.toHaveBeenCalled();
  });

  it("never falls through on dialog failure, missing dialog, stale selection, changed scene or teardown", async () => {
    const remove = register({});
    wait.mockRejectedValueOnce(new Error("private"));
    await route(paste());
    foundry.applications.api = {};
    await route(paste());
    foundry.applications.api = {DialogV2: {wait}};
    const pending = route(paste());
    canvas.tiles.controlled = [env.createControlledPlaceable("Tile")];
    await pending;
    canvas.tiles.controlled = [];
    wait.mockImplementationOnce(async options => options.buttons[1].callback());
    const scene = canvas.scene;
    const core = route(paste());
    canvas.scene = {...scene};
    await core;
    canvas.scene = scene;
    const last = route(paste());
    remove();
    await last;
    expect(wait).toHaveBeenCalledTimes(4);
    expect(execute).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("rechecks focus, hidden controls and newly opened native handlers after the chooser", async () => {
    register({});
    const root = document.activeElement;
    const overlay = document.createElement("section");
    overlay.setAttribute("aria-modal", "true");
    const pending = route(paste());
    document.body.append(overlay);
    await pending;
    overlay.remove();
    const hidden = route(paste());
    root.hidden = true;
    await hidden;
    root.hidden = false;
    const opened = route(paste());
    game.modules.set("vtta-tokenizer", {active: true});
    ui.windows[1] = {id: "tokenizer-control"};
    await opened;
    expect(wait).toHaveBeenCalledTimes(3);
    expect(execute).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("keeps locked Journal targets away from PDF and text actions and rechecks before applying", async () => {
    const tile = env.createControlledPlaceable("Tile");
    canvas.tiles.controlled = [tile];
    register({kinds: ["text", "pdf"]});
    const text = () => paste([], {"text/plain": "private reminder"});
    const pdf = () => paste([new File(["file"], "notes.pdf", {type: "application/pdf"})]);
    const pending = route(text());
    tile.document.locked = true;
    await pending;
    await route(text());
    await route(pdf());
    expect(resolve).toHaveBeenCalledOnce();
    expect(execute).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
    tile.document.locked = false;
    canvas.tiles.controlled = [];
    canvas.notes.controlled = [env.createControlledPlaceable("Note")];
    await route(pdf());
    expect(execute).toHaveBeenCalledOnce();
  });

  it.each([
    ["text", "relink", "core"], ["text", "readers", "core"], ["pdf", "relink", "core"],
    ["pdf", "readers", "adapter"], ["text", "relink", "adapter"], ["text", "unchanged", "core"],
    ["text", "page readers", "core"], ["text", "page readers", "adapter"],
  ])("CA13 guards %s against a Journal change (%s) before the %s action", async (kind, change, choice) => {
    const original = env.createJournalEntry({ownership: {default: 0}, pages: [{id: "a"}]});
    if (change === "page readers") {
      original.ownership.default = 2;
      original.pages.get("a").ownership = {default: 0};
    }
    const other = env.createJournalEntry({ownership: {default: 2}, pages: [{id: "b"}]});
    const pin = env.createControlledPlaceable("Note", {entryId: original.id, pageId: "a"});
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [pin];
    register({kinds: [kind]});
    wait.mockImplementationOnce(async ({buttons}) => {
      if (change === "relink") Object.assign(pin.document, {entryId: other.id, pageId: "b"});
      if (change === "readers") original.ownership.default = 2;
      if (change === "page readers") original.pages.get("a").ownership.default = 2;
      return buttons[choice === "core" ? 1 : 0].callback();
    });
    await route(kind === "pdf" ? paste([new File(["pdf"], "notes.pdf", {type: "application/pdf"})])
      : paste([], {"text/plain": "Reminder"}));
    expect(wait).toHaveBeenCalledOnce();
    expect(original.pages.get("a").text.content).toBe(change === "unchanged" ? "<p>Reminder</p>" : "");
    expect(other.pages.get("b").update).not.toHaveBeenCalled();
    expect(original.pages.contents).toHaveLength(1);
    expect(other.pages.contents).toHaveLength(1);
    expect(execute).not.toHaveBeenCalled();
    expect(created).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("selects the highest exclusive and never retries another action after a failed write", async () => {
    register({});
    const other = vi.fn();
    resolve.mockReturnValue([{...action, exclusive: true}, {...action, id: "paint:low", priority: 20, exclusive: true, execute: other}]);
    execute.mockImplementation(async ctx => {
      await ctx.ensureUploaded();
      throw new Error("private.png");
    });
    await route(paste());
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(wait).not.toHaveBeenCalled();
    expect(other).not.toHaveBeenCalled();
    expect(created).not.toHaveBeenCalled();
    expect(JSON.stringify(ui.notifications.error.mock.calls)).not.toContain("private.png");
    expect(canvas.scene.tiles.contents).toHaveLength(0);
  });

  it("keeps the core action and the actual created Tile when resolution is late", async () => {
    register({resolveActions: async () => [action]});
    await route(paste());
    expect(created).toHaveBeenCalledExactlyOnceWith([canvas.scene.tiles.contents[0]], {target: "canvas", kind: "image"});
    expect(execute).not.toHaveBeenCalled();
    expect(wait).not.toHaveBeenCalled();
  });

  it.each([
    ["audio", "music.webm", "audio/webm"], ["video", "clip.webm", "video/webm"], ["pdf", "map.pdf", "application/pdf"],
  ])("recognizes %s before any file read", async (kind, name, type) => {
    register({kinds: [kind]});
    action.exclusive = true;
    const file = new File(["xx"], name, {type});
    file.arrayBuffer = vi.fn();
    await route(paste([file]));
    expect(execute.mock.calls[0]?.[0].kind).toBe(kind);
    expect(file.arrayBuffer).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it.each([
    ["json", {"text/plain": '[{"filterType":"glow"}]'}],
    ["text", {"text/plain": "[invalid"}],
    ["html", {"text/html": "<p>prose</p>"}],
  ])("resolves %s without sharing clipboard text until chosen", async (kind, data) => {
    register({kinds: [kind]});
    const event = paste([], data);
    const pending = route(event);
    event.clipboardData.getData.mockReturnValue("");
    await pending;
    expect(resolve.mock.calls[0]?.[0].kind).toBe(kind);
    expect(resolve.mock.calls[0][0]).not.toHaveProperty("text");
    const [ctx] = execute.mock.calls[0];
    expect(ctx.html ?? ctx.text).toBe(Object.values(data)[0]);
  });

  it.each([true, false])("requires the registered, editable live sheet (legacy wrapper %s)", async legacy => {
    const root = document.createElement("section");
    root.tabIndex = 0;
    root.dataset.appid = "55";
    document.body.append(root);
    root.focus();
    const doc = {documentName: "Actor", isOwner: true, canUserModify: vi.fn(() => true)};
    const app = legacy ? {element: [root], object: doc} : {element: root, document: doc};
    ui.windows[55] = app;
    register({targets: ["sheet"], application: {...app}});
    await route(paste());
    register({targets: ["sheet"], application: app});
    await route(paste([image], {"text/plain": "unrelated"}));
    await route(paste([image, new File(["x"], "map.pdf", {type: "application/pdf"})]));
    doc.isOwner = false;
    await route(paste());
    doc.isOwner = true;
    doc.canUserModify.mockReturnValueOnce(false);
    await route(paste());
    resolve.mockResolvedValueOnce([action]);
    const delayed = paste();
    await route(delayed);
    expect(delayed.preventDefault).not.toHaveBeenCalled();
    const event = paste();
    await route(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(resolve).toHaveBeenCalledTimes(2);
    expect(execute).toHaveBeenCalledOnce();
    expect(execute.mock.calls[0][0].activeWindow).toBe(app);
    expect(execute.mock.calls[0][0].activeDocument).toBe(doc);
    expect(wait).not.toHaveBeenCalled();
  });

  it.each(["paste", "drop"])("requires a deliberate map selection for mixed %s transfers", async type => {
    const proto = window.HTMLDialogElement.prototype;
    proto.showModal = function() { this.open = true; };
    proto.close = function() { this.open = false; };
    onTestFinished(() => { delete proto.showModal; delete proto.close; });
    CONFIG.Scene = {documentClass: {canUserCreate: () => true}};
    register({kinds: ["uvtt"]});
    const map = new File(["map"], "keep.uvtt");
    const files = [image, map];
    if (type === "paste") await route(paste(files));
    else {
      const board = document.createElement("canvas");
      board.id = "board";
      document.body.append(board);
      env.api._clipboardBindEventDocument(document);
      const event = new Event("drop", {bubbles: true, cancelable: true});
      Object.assign(event, {dataTransfer: {...createDataTransfer({files}), types: ["Files"]}});
      board.dispatchEvent(event);
    }
    expect(execute).not.toHaveBeenCalled();
    const buttons = document.querySelectorAll(".foundry-paste-eater-file-choice div button");
    expect(buttons).toHaveLength(2);
    buttons[1].click();
    await flush();
    expect(execute).toHaveBeenCalledOnce();
    expect(execute.mock.calls[0][0].files).toEqual([map]);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("accepts UVTT file batches only on the focused canvas with Scene creation rights", async () => {
    register({kinds: ["uvtt"]});
    const map = new File(["map"], "map.DD2VTT");
    const other = new File(["map"], "town.uvtt");
    const board = document.createElement("canvas");
    board.id = "board";
    document.body.append(board);
    const drag = (type, files, types = ["Files"]) => {
      const event = new Event(type, {bubbles: true, cancelable: true});
      Object.assign(event, {dataTransfer: {...createDataTransfer({files}), types}});
      board.dispatchEvent(event);
      return event.defaultPrevented;
    };
    CONFIG.Scene = {documentClass: {canUserCreate: () => false}};
    env.api._clipboardBindEventDocument(document);
    expect(drag("drop", [map])).toBe(false);
    expect(drag("dragover", [])).toBe(false);
    const denied = paste([map]);
    await route(denied);
    expect(denied.preventDefault).not.toHaveBeenCalled();
    CONFIG.Scene.documentClass.canUserCreate = () => true;
    env.settingsValues.set("foundry-paste-eater.paste-rules", JSON.stringify({canvas: "native"}));
    const native = paste([map]);
    await route(native);
    expect(native.preventDefault).not.toHaveBeenCalled();
    expect(resolve).not.toHaveBeenCalled();
    expect(drag("dragover", [])).toBe(true);
    expect(drag("drop", [map], ["Files", "text/plain"])).toBe(false);
    expect(drag("drop", [image])).toBe(false);
    const foundryDrop = vi.fn(event => event.preventDefault());
    board.addEventListener("drop", foundryDrop);
    expect(drag("drop", [map, other])).toBe(true);
    expect(foundryDrop).not.toHaveBeenCalled();
    await flush();
    expect(execute.mock.calls[0][0].files).toEqual([map, other]);
    env.settingsValues.set("foundry-paste-eater.paste-rules", "{}");
    const item = {kind: "file", type: "", getAsFile: () => map};
    const event = paste([]);
    event.clipboardData.items = [item];
    await route(event);
    expect(execute).toHaveBeenCalledTimes(2);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });
});
