import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const system = "qa-system";
const example = '{"score":15}';
const file = (text = example) => new File([text], "example.json", {type: "application/json"});

describe("EX02 DI02 CA05 FILE12 • system-only structured paste", () => {
  let env, registry, bindDirectory, bindSheet, parseJson, systemInput, offer, apply, inspect, confirm, wait, adapter;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = system;
    game.system.version = "1.0";
    env.onceHandlers.init();
    ({registry} = require("../../../../src/integrations/index.js"));
    ({bindDirectory, bindSheet} = require("../../../../src/integrations/systems/receivers.js"));
    ({parseJson, systemInput, offer} = require("../../../../src/integrations/systems/structured.js"));
    confirm = vi.fn(async () => true);
    wait = vi.fn(async dialog => dialog.buttons[0].callback());
    foundry.applications.api = {DialogV2: {wait, confirm}};
    apply = vi.fn(async () => []);
    inspect = vi.fn(view => offer(view, {
      id: "demo:import", label: "Import stats", allow: () => true,
      map: input => input?.score === 15 || input === "Score 15" ? 15 : null,
      preview: value => "<score> " + value, apply,
    }));
    adapter = {id: "system:demo", systemId: [system, "second"], label: "Demo",
      targets: ["directory", "canvas", "sheet"], kinds: ["json", "text"], resolveActions: inspect};
    registry.register(adapter, true);
  });

  function directory() {
    const root = document.createElement("div");
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>';
    document.body.append(root);
    const collection = {};
    const documentClass = {canUserCreate: vi.fn(() => true)};
    game.collections = new Map([["Actor", collection]]);
    bindDirectory({collection, documentName: "Actor", documentClass}, root);
    root.querySelector("button").focus();
    return documentClass;
  }

  function paste(data = {"text/plain": example}, files = [], flags = {}) {
    const event = {target: document.activeElement, clipboardData: createDataTransfer({files, data}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    const pending = env.api._clipboardOnPaste(event);
    return {pending, event};
  }

  it("rejects unsafe keys, nested and huge inputs, wrong exports and malformed JSON", () => {
    expect(parseJson("\uFEFF" + example)).toEqual({score: 15});
    for (const text of ["{", "true", "0", '{"_stats":{"exportSource":{}}}', '{"n":1e500}',
      '{"x":[{"__proto__":true}]}', '{"x":{"constructor":{}}}', '[{"prototype":true}]',
      "[".repeat(60) + "0" + "]".repeat(60), '{"x":"' + "a".repeat(2097152) + '"}']) {
      expect(parseJson(text)).toBeNull();
    }
    for (const text of [" ", "[bad", "https://example.org", "<strong>hi</strong>", "x".repeat(65537)]) {
      expect(systemInput(createDataTransfer({data: {"text/plain": text}}), [], true)).toBeUndefined();
    }
  });

  it("keeps a Journal option on empty canvas and reviews the chosen mapping before any write", async () => {
    await paste({"text/plain": "Score 15"}).pending;
    expect(inspect).toHaveBeenCalledOnce();
    const [view] = inspect.mock.calls[0];
    expect(view.surface).toBe("empty");
    expect(view.rawEvent).toBeUndefined();
    expect(view.html).toBeUndefined();
    expect(wait.mock.calls[0][0].buttons.map(b => b.action)).toEqual(["demo:import", "core:canvas-text", "cancel"]);
    expect(confirm.mock.calls[0][0].content).toBe("<pre>&lt;score&gt; 15</pre>");
    expect(apply).toHaveBeenCalledOnce();
    expect(apply.mock.calls[0][1].ensureUploaded).toBeUndefined();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("keeps selected placeables, HTML, links, bypass and copied objects outside system inspection", async () => {
    await paste({"text/plain": example}, [], {shiftKey: true}).pending;
    await paste({"text/html": "<p>Score 15</p>", "text/plain": "Score 15"}).pending;
    await paste({"text/plain": "https://example.org/"}).pending;
    canvas.activeLayer.clipboard = {objects: [{}]};
    await paste().pending;
    canvas.activeLayer.clipboard = {objects: []};
    canvas.tiles.controlled = [{document: {id: "selected", documentName: "Tile", isOwner: false}}];
    await paste().pending;
    expect(inspect).not.toHaveBeenCalled();
    expect(apply).not.toHaveBeenCalled();
  });

  it("checks the chosen import's own rights when the user cannot create a Journal", async () => {
    game.user.isGM = false;
    game.user.hasPermission = key => key === "ACTOR_CREATE";
    CONFIG.JournalEntry = {documentClass: {canUserCreate: () => false}};
    await paste({"text/plain": "Score 15"}).pending;
    expect(wait).not.toHaveBeenCalled();
    expect(confirm).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledOnce();
    expect(game.journal.contents).toHaveLength(0);
  });

  it("keeps the validated snapshot if a later clipboard read would return a different value", async () => {
    directory();
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data: {"text/plain": "Score 15"}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()};
    const {systemPaste} = require("../../../../src/paste/pipeline.js");
    const owner = env.api._clipboardResolvePasteTarget(event);
    let count = 0;
    event.clipboardData.getData.mockImplementation(type => type === "text/plain" ? (++count === 1 ? "Score 15" : "changed") : "");
    await systemPaste(event, owner, {});
    expect(count).toBe(1);
    expect(inspect.mock.calls[0][0].text).toBe("Score 15");
    expect(apply.mock.calls[0][1].text).toBe("Score 15");
  });

  it("binds an exact control, keeps public adapters blind and reads bytes only on the selected action", async () => {
    directory();
    const resolveActions = vi.fn();
    game.modules.set("public", {active: true});
    registry.register({moduleId: "public", label: "External", targets: ["directory"], kinds: ["json"], resolveActions});
    registry.register({...adapter, id: "system:second", resolveActions: () => [{
      id: "other:action", label: "Other", icon: "fa-solid fa-star", priority: 1, execute: vi.fn(),
    }]}, true);
    const input = file();
    input.arrayBuffer = vi.fn(async () => new TextEncoder().encode(example).buffer);
    wait.mockImplementationOnce(async () => null);
    await paste({}, [input]).pending;
    expect(input.arrayBuffer).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(wait.mock.calls[0][0].buttons[0].label).toBe("Review JSON for this destination");
    const {event, pending} = paste({}, [input]);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(inspect.mock.calls[0][0]).toMatchObject({surface: "actors", text: null, files: [{extension: "json"}]});
    expect(inspect.mock.calls[0][0].files[0].arrayBuffer).toBeUndefined();
    expect(resolveActions).not.toHaveBeenCalled();
    await pending;
    expect(input.arrayBuffer).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    const {_clipboardGetLogHistory} = require("../../../../src/diagnostics");
    expect(JSON.stringify(_clipboardGetLogHistory())).not.toContain(input.name);
  });

  it("rejects bad byte data, unsupported and mixed transfers without opening a second route", async () => {
    directory();
    for (const [data, files] of [[{}, [file(), file()]], [{"text/plain": "Score 15"}, [file()]],
      [{}, [new File(["{}"], "file.js")]], [{}, [file("x".repeat(2097153))]], [{"text/html": "bad"}, []]]) {
      expect(paste(data, files).event.preventDefault).not.toHaveBeenCalled();
    }
    expect(inspect).not.toHaveBeenCalled();
    for (const input of [file(Uint8Array.of(255)), file('{"score":99}'), file("{"), file('{"score":15,"prototype":1}')]) {
      await paste({}, [input]).pending;
    }
    expect(confirm).not.toHaveBeenCalled();
    expect(apply).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it.each(["permissions", "system", "version", "user", "focus", "scene", "cancel", "native"])(
    "stops an in-flight review after a change to %s", async reason => {
      const cls = directory();
      confirm.mockImplementationOnce(async () => {
        if (reason === "permissions") cls.canUserCreate.mockReturnValue(false);
        if (reason === "system") game.system.id = "second";
        if (reason === "version") game.system.version = "1.1";
        if (reason === "user") game.user = {...game.user};
        if (reason === "focus") document.body.appendChild(document.createElement("input")).focus();
        if (reason === "scene") canvas.scene = {...canvas.scene};
        if (reason === "native") env.settingsValues.set("foundry-paste-eater.paste-rules", '{"system":"native"}');
        return reason !== "cancel";
      });
      await paste().pending;
      expect(confirm).toHaveBeenCalledOnce();
      expect(apply).not.toHaveBeenCalled();
    });

  it("permits only the bound system sheet with full parent rights and no Journal creation gate", async () => {
    const root = document.createElement("div");
    const field = document.createElement("div");
    field.tabIndex = 0;
    root.append(field);
    document.body.append(root);
    field.focus();
    const owns = {isOwner: true, canUserModify: () => true};
    const doc = {...owns, documentName: "Item", parent: {...owns}};
    const app = {element: root, document: doc};
    game.user.isGM = false;
    game.user.hasPermission = () => false;
    const accepts = vi.fn(() => true);
    const teardown = bindSheet(field, {app, receiverId: "system:demo", surface: "rules", accepts});
    await paste().pending;
    expect(apply).toHaveBeenCalledOnce();
    doc.parent.isOwner = false;
    await paste().pending;
    doc.parent.isOwner = true;
    accepts.mockClear();
    registry.register({...adapter}, true);
    await paste().pending;
    expect(accepts).not.toHaveBeenCalled();
    teardown();
    await paste().pending;
    expect(apply).toHaveBeenCalledOnce();
  });
});
