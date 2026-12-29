import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {flush} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const scope = Object.freeze({target: "canvas", kind: "image"});

function adapter(moduleId, overrides = {}) {
  return {moduleId, label: "Test integration", targets: ["canvas"], kinds: ["image"], ...overrides};
}

function action(overrides = {}) {
  return {id: "paint:stamp", label: "Stamp", icon: "fa-solid fa-image", priority: 50, execute: vi.fn(), ...overrides};
}

describe("EX01 EX03 FILE03 • integration registry", () => {
  let registry;
  beforeEach(() => {
    loadRuntime();
    const {IntegrationRegistry} = require("../../src/integrations/registry");
    registry = new IntegrationRegistry();
    for (const id of ["paint", "second", "third"]) game.modules.set(id, {active: true});
  });

  it("freezes the package allowlist and matches exact system and companion IDs independently", () => {
    const {identity, matchesEnvironment} = require("../../src/integrations/registry");
    const systems = ["CoC7", "test-fork"];
    const declaration = {id: "system:import", systemId: systems, moduleId: "paint"};
    const gate = identity(declaration, true);
    systems.push("coc7");
    declaration.moduleId = "second";
    expect(Object.isFrozen(gate)).toBe(true);
    expect(Object.isFrozen(gate.systems)).toBe(true);
    expect(matchesEnvironment(gate, {})).toBe(false);
    expect(matchesEnvironment(gate, {modules: game.modules})).toBe(false);
    expect(matchesEnvironment(gate, {system: {id: "CoC7"}})).toBe(false);
    for (const id of ["CoC7", "test-fork", "coc7", "other"]) {
      game.system.id = id;
      expect(matchesEnvironment(gate, game)).toBe(["CoC7", "test-fork"].includes(id));
    }
    game.system.id = "CoC7";
    game.modules.get("paint").active = false;
    expect(matchesEnvironment(gate, game)).toBe(false);
    expect(matchesEnvironment(identity({id: "system:core", systemId: "CoC7"}, true), game)).toBe(true);
    expect(identity({moduleId: "paint"})).toEqual({id: "module:paint", moduleId: "paint", systems: []});
  });

  it("rejects invalid gates, forged IDs and public or bundled takeover before replacing an entry", () => {
    const original = adapter("paint");
    registry.register(original);
    for (const invalid of [
      {id: ""}, {id: "paint"}, {id: "module:second"}, {id: "system:paint", builtIn: true},
      {id: "module:paint", systemId: null}, {systemId: "game"},
      {id: "system:paint", systemId: "game", moduleId: undefined},
    ]) expect(() => registry.register({...original, ...invalid})).toThrow(TypeError);
    expect(() => registry.register(original, true)).toThrow(TypeError);
    expect(registry.scoped(scope)[0].adapter).toBe(original);

    const bundled = adapter("second");
    registry.register(bundled, true);
    expect(() => registry.register(bundled)).toThrow(TypeError);
    expect(registry.scoped(scope)[1].adapter).toBe(bundled);
    const system = adapter(undefined, {id: "system:mapper"});
    for (const systemId of [undefined, null, "", [], ["a", ""], ["a", 1], new Array(1), "a/b", "a".repeat(101)]) {
      expect(() => registry.register({...system, systemId}, true)).toThrow(TypeError);
    }
    expect(() => registry.register({...system, systemId: "game", id: "other:mapper"}, true)).toThrow(TypeError);
  });

  it("keeps all hooks silent on a mismatch and catches up a delayed two-gate adapter once", async () => {
    const hooks = {
      onInit: vi.fn(), onReady: vi.fn(), isAvailable: vi.fn(() => false),
      shouldYield: vi.fn(), resolveActions: vi.fn(() => [action()]), onDocumentsCreated: vi.fn(),
    };
    registry.register(adapter("paint", {id: "system:example", systemId: "Example", ...hooks}), true);
    const internal = {surface: "empty"};
    const docs = [{uuid: "Tile.1"}];
    registry.initAll();
    registry.readyAll();
    for (const [id, active] of [[undefined, true], ["example", true], ["Example", false]]) {
      game.system.id = id;
      game.modules.get("paint").active = active;
      expect(registry.scoped(scope)).toEqual([]);
      expect(registry.shouldYield(scope, internal)).toBe(false);
      expect(registry.inspect(scope, internal)).toEqual([]);
      await registry.notifyDocumentsCreated(docs, scope);
      for (const hook of Object.values(hooks)) expect(hook).not.toHaveBeenCalled();
    }
    game.modules.get("paint").active = true;
    expect(registry.inspect(scope, internal)).toEqual([]);
    expect(hooks.onInit).toHaveBeenCalledOnce();
    expect(hooks.onReady).not.toHaveBeenCalled();
    hooks.isAvailable.mockReturnValue(true);
    expect(registry.inspect(scope, internal)).toHaveLength(1);
    await registry.notifyDocumentsCreated(docs, scope);
    expect(hooks.onInit).toHaveBeenCalledOnce();
    expect(hooks.onReady).toHaveBeenCalledOnce();
    expect(hooks.onReady).toHaveBeenCalledBefore(hooks.shouldYield);
    expect(hooks.onDocumentsCreated).toHaveBeenCalledExactlyOnceWith(docs, scope);
  });

  it("keeps a standalone system action when its optional companion is absent and rechecks each observer", async () => {
    game.system.id = "example";
    const optional = vi.fn(() => [action({id: "example:companion"})]);
    const observe = vi.fn();
    const internal = {surface: "empty"};
    const system = {systemId: "example", id: "system:example"};
    registry.register(adapter(undefined, {
      ...system,
      resolveActions: () => game.modules.get("optional")?.active ? optional() : [action({id: "example:standalone"})],
      async onDocumentsCreated() {
        await Promise.resolve();
        game.system.id = "other";
      },
    }), true);
    registry.register(adapter(undefined, {...system, id: "system:observer", onDocumentsCreated: observe}), true);
    const tag = vi.fn();
    registry.register(adapter("paint", {onDocumentsCreated: tag}));
    expect(registry.inspect(scope, internal).map(a => a.id)).toEqual(["example:standalone"]);
    expect(optional).not.toHaveBeenCalled();
    game.modules.set("optional", {active: true});
    expect(registry.inspect(scope, internal).map(a => a.id)).toEqual(["example:companion"]);
    const docs = [{uuid: "Tile.1"}];
    await registry.notifyDocumentsCreated(docs, scope);
    expect(observe).not.toHaveBeenCalled();
    expect(tag).toHaveBeenCalledExactlyOnceWith(docs, scope);
  });

  it("EX02 FILE12 keeps new receiver inspections private and passes metadata even for a real file", () => {
    game.system.id = "example";
    const common = {targets: ["directory", "sheet"], kinds: ["json"]};
    const application = {};
    const veto = vi.fn(() => true);
    registry.register(adapter("paint", {...common, application, shouldYield: veto}));
    registry.register(adapter("second", {...common, shouldYield: veto}), true);
    const builtIn = adapter(undefined, {...common, id: "system:import", systemId: "example",
      shouldYield: vi.fn(), resolveActions: vi.fn(() => [action()])});
    registry.register(builtIn, true);
    const options = {systemsOnly: true};
    const metadata = {target: "sheet", activeWindow: application, kind: "json", files: []};
    const internal = {surface: "rules", receiverId: builtIn.id, text: '{"key":"Test"}',
      rawEvent: new Event("paste"), html: "<i>alternate</i>"};
    expect(registry.scoped(metadata, options).map(e => e.adapter)).toEqual([builtIn]);
    for (const invalid of [undefined, {surface: "other"}, {surface: "actors"}, {...internal, receiverId: "system:other"}]) {
      expect(registry.inspect(metadata, invalid, options)).toEqual([]);
    }
    expect(builtIn.shouldYield).not.toHaveBeenCalled();
    expect(registry.inspect(metadata, internal, options)).toHaveLength(1);
    const [view] = builtIn.resolveActions.mock.calls[0];
    expect(view).toEqual({...metadata, surface: "rules", text: internal.text, folder: null});
    expect(Object.isFrozen(view)).toBe(true);
    expect(builtIn.shouldYield).toHaveBeenCalledExactlyOnceWith(view);

    const file = new File(["{}"], "private.json", {type: "application/json"});
    const directory = {target: "directory", kind: "json", files: [{size: 2, extension: "json", type: file.type}]};
    const folder = "test";
    const transfer = {surface: "actors", files: [file], text: "private.json", folder};
    expect(registry.shouldYield(directory, transfer, options)).toBe(false);
    expect(registry.inspect(directory, transfer, options)).toHaveLength(1);
    expect(builtIn.resolveActions).toHaveBeenLastCalledWith({...directory, surface: "actors", folder, text: null});
    expect(veto).not.toHaveBeenCalled();
  });

  it("CA05 FILE01 keeps system recognition off selections while a public two-gate module gets metadata only", () => {
    game.system.id = "example";
    const shared = {systemId: "example", kinds: ["text"]};
    const publicAdapter = adapter("paint", {...shared, id: "module:paint", builtIn: true,
      shouldYield: vi.fn(), resolveActions: vi.fn()});
    const recognize = vi.fn();
    registry.register(publicAdapter);
    registry.register(adapter(undefined, {...shared, id: "system:example", shouldYield: recognize}), true);
    const internal = {text: "private", surface: "empty"};
    const metadata = {target: "canvas", kind: "text", files: []};
    registry.inspect({...metadata, controlledTokens: [{}]}, internal);
    registry.inspect({...metadata, controlledTiles: [{}]}, internal);
    registry.inspect(metadata, {...internal, surface: "other"});
    expect(recognize).not.toHaveBeenCalled();
    registry.inspect(metadata, internal);
    expect(recognize).toHaveBeenCalledExactlyOnceWith({...metadata, ...internal, folder: null});
    for (const hook of [publicAdapter.shouldYield, publicAdapter.resolveActions]) {
      expect(hook).toHaveBeenLastCalledWith(metadata);
    }
    game.system.id = "unrelated";
    expect(registry.scoped(metadata)).toEqual([]);
  });

  it("invalidates stale actions after loss of access, replacement or removal without affecting other identities", async () => {
    game.system.id = "test";
    const execute = vi.fn();
    const observe = vi.fn();
    const available = vi.fn(() => true);
    const declaration = adapter("paint", {id: "system:test", systemId: "test", isAvailable: available,
      resolveActions: () => [action({execute})], onDocumentsCreated: observe});
    registry.initAll();
    registry.readyAll();
    registry.register(adapter("paint"));
    const removeOld = registry.register(declaration, true);
    const [old] = registry.inspect(scope, {surface: "empty"});
    game.modules.get("paint").active = false;
    await old.execute();
    game.modules.get("paint").active = true;
    game.system.id = "different";
    await old.execute();
    await registry.notifyDocumentsCreated([{uuid: "Tile.a"}], scope);
    game.system.id = "test";
    available.mockReturnValue(false);
    await old.execute();
    await registry.notifyDocumentsCreated([{uuid: "Tile.b"}], scope);
    available.mockReturnValue(true);
    const removeNew = registry.register(declaration, true);
    removeOld();
    await old.execute();
    expect(execute).not.toHaveBeenCalled();
    expect(observe).not.toHaveBeenCalled();
    const [current] = registry.inspect(scope, {surface: "empty"});
    await current.execute();
    removeNew();
    await current.execute();
    expect(execute).toHaveBeenCalledOnce();
    expect(registry.scoped(scope).map(e => e.identity.id)).toEqual(["module:paint"]);
  });

  it("initializes only active packages, even before the target API exists, and checks availability again", () => {
    const hooks = {onInit: vi.fn(), onReady: vi.fn(), isAvailable: vi.fn(() => false), resolveActions: vi.fn()};
    const inactive = {onInit: vi.fn(), onReady: vi.fn(), isAvailable: vi.fn(() => true)};
    game.modules.get("second").active = false;
    registry.register(adapter("paint", hooks));
    registry.register(adapter("second", inactive));
    registry.register(adapter("missing", inactive));
    expect(hooks.onInit).not.toHaveBeenCalled();
    registry.initAll();
    expect(hooks.isAvailable).not.toHaveBeenCalled();
    registry.readyAll();
    expect(hooks.onInit).toHaveBeenCalledOnce();
    expect(hooks.onReady).not.toHaveBeenCalled();
    expect(registry.inspect(scope)).toEqual([]);
    expect(hooks.resolveActions).not.toHaveBeenCalled();

    hooks.isAvailable.mockReturnValue(true);
    registry.inspect(scope);
    expect(hooks.onReady).toHaveBeenCalledOnce();
    expect(hooks.onReady).toHaveBeenCalledBefore(hooks.resolveActions);
    game.modules.get("paint").active = false;
    registry.inspect(scope);
    expect(hooks.resolveActions).toHaveBeenCalledOnce();
    for (const hook of Object.values(inactive)) expect(hook).not.toHaveBeenCalled();
  });

  it("catches up once before a late observer runs and honors teardown during onReady", async () => {
    const calls = [];
    let available = false;
    const observe = {
      isAvailable: () => available,
      onReady: () => calls.push("ready"),
      onDocumentsCreated: () => calls.push("created"),
    };
    registry.register(adapter("paint", observe));
    const remove = registry.register(adapter("second", {...observe, onReady: () => remove()}));
    registry.initAll();
    registry.readyAll();
    available = true;
    await registry.notifyDocumentsCreated([{uuid: "Tile.a"}], scope);
    await registry.notifyDocumentsCreated([{uuid: "Tile.b"}], scope);
    expect(calls).toEqual(["ready", "created", "created"]);
  });

  it("catches up late registrations once and protects replacements from stale teardown", () => {
    const calls = [];
    const lifecycle = {onInit() { calls.push("init"); }, onReady() { calls.push("ready"); }};
    registry.initAll();
    const removeOld = registry.register(adapter("paint", lifecycle));
    expect(calls).toEqual(["init"]);
    registry.readyAll();
    const [old] = registry.scoped(scope);
    const removeNew = registry.register(adapter("paint", {...lifecycle, resolveActions: () => [action()]}));
    removeOld();
    registry.initAll();
    registry.readyAll();
    expect(calls).toEqual(["init", "ready", "init", "ready"]);
    expect(registry.active(old)).toBe(false);
    expect(registry.inspect(scope)).toHaveLength(1);
    removeNew();
    removeNew();
    expect(registry.inspect(scope)).toEqual([]);
  });

  it("rejects partial or unsafe declarations before replacing a valid registration", () => {
    const original = adapter("paint", {subfolders: ["portraits"]});
    registry.register(original);
    for (const invalid of [
      {moduleId: ""}, {moduleId: 3}, {moduleId: "a/b"}, {label: " "}, {label: 3},
      {targets: []}, {targets: ["canvas", "any"]}, {targets: ["sheet"]},
      {kinds: "image"}, {kinds: ["script"]}, {subfolders: {}}, {subfolders: ["../"]},
      {onReady: true}, {resolveActions: []}, {onDocumentsCreated: "callback"},
    ]) expect(() => registry.register({...original, ...invalid})).toThrow(TypeError);

    original.targets.push("chat");
    original.kinds.push("audio");
    original.subfolders.push("later");
    expect(registry.scoped({target: "chat", kind: "image"})).toEqual([]);
    expect(registry.scoped({target: "canvas", kind: "audio"})).toEqual([]);
    expect(registry.scoped(scope)[0].subfolders).toEqual(new Set(["", "portraits"]));
  });

  it("matches the exact sheet and exposes the internal context only to built-ins", () => {
    const application = {};
    const metadata = {target: "sheet", kind: "image", activeWindow: application};
    const internal = {...metadata, rawEvent: new Event("paste"), files: [new File(["bytes"], "image.png")]};
    const external = adapter("paint", {targets: ["sheet"], application, shouldYield: vi.fn(), resolveActions: vi.fn()});
    const builtIn = adapter("second", {targets: ["sheet"], shouldYield: vi.fn(), resolveActions: vi.fn()});
    registry.register(external);
    registry.register(builtIn, true);
    registry.inspect({...metadata, activeWindow: {}}, internal);
    expect(external.shouldYield).not.toHaveBeenCalled();
    expect(external.resolveActions).not.toHaveBeenCalled();
    registry.inspect(metadata, internal);
    for (const name of ["shouldYield", "resolveActions"]) {
      expect(external[name]).toHaveBeenCalledExactlyOnceWith(metadata);
      expect(builtIn[name]).toHaveBeenLastCalledWith(internal);
    }
  });

  it("runs all needed vetoes before resolving anything and ignores asynchronous claims", async () => {
    const resolveActions = vi.fn(async () => [action()]);
    registry.register(adapter("paint", {shouldYield: async () => true, resolveActions}));
    const remove = registry.register(adapter("second", {shouldYield: () => true}));
    expect(registry.inspect(scope)).toBeNull();
    expect(resolveActions).not.toHaveBeenCalled();
    remove();
    registry.register(adapter("third", {resolveActions: () => action()}));
    const choices = registry.inspect(scope);
    expect(choices).toEqual([]);
    await flush();
    expect(choices).toEqual([]);
    expect(resolveActions).toHaveBeenCalledOnce();
    expect(registry.inspecting).toBe(false);
  });

  it("keeps valid unique actions, preserves their receiver and skips broken entries", async () => {
    const stamp = action({exclusive: true, execute() { return this.label; }});
    registry.register(adapter("second", {resolveActions: () => [{get id() { throw new Error("private"); }}]}));
    registry.register(adapter("paint", {resolveActions: () => [
      null, action({id: "core:tile"}), action({id: "unnamed"}), action({label: " "}),
      action({priority: Infinity}), action({icon: "<img>"}), action({execute: null}),
      stamp, action({label: "Duplicate"}), action({id: "paint:other", exclusive: "true"}),
    ]}));
    const choices = registry.inspect(scope);
    expect(choices.map(({label, exclusive}) => [label, exclusive])).toEqual([["Stamp", true], ["Stamp", false]]);
    expect(await choices[0].execute()).toBe("Stamp");
    expect(console.warn).toHaveBeenCalledExactlyOnceWith(expect.any(String), "second", "resolveActions");
  });

  it.each(["throw", "reject"])("contains every hook failure and redacts its details (%s)", async mode => {
    const fail = () => {
      const error = new Error("private transfer");
      if (mode === "reject") return Promise.reject(error);
      throw error;
    };
    registry.register(adapter("second", {isAvailable: fail, shouldYield: () => true}));
    registry.register(adapter("third", {
      onInit: fail, onReady: fail, shouldYield: fail, resolveActions: fail, onDocumentsCreated: fail,
    }));
    const healthy = adapter("paint", {
      onInit: vi.fn(), onReady: vi.fn(), resolveActions: () => [action()], onDocumentsCreated: vi.fn(),
    });
    registry.register(healthy);
    registry.initAll();
    registry.readyAll();
    expect(registry.inspect(scope)).toHaveLength(1);
    await registry.notifyDocumentsCreated([{uuid: "Scene.1.Tile.2"}], scope);
    await flush();
    for (const hook of [healthy.onInit, healthy.onReady, healthy.onDocumentsCreated]) expect(hook).toHaveBeenCalledOnce();
    expect(registry.inspecting).toBe(false);
    const warnings = console.warn.mock.calls;
    expect(new Set(warnings.map(call => call[2]))).toEqual(new Set([
      "isAvailable", "onInit", "onReady", "shouldYield", "resolveActions", "onDocumentsCreated",
    ]));
    for (const call of warnings) expect(call).toEqual([expect.stringMatching(/Integration hook failed/), expect.stringMatching(/^(second|third)$/), expect.any(String)]);
  });

  it("skips disabled observers after an await and protects messages made private during creation", async () => {
    const notify = vi.fn();
    const first = {targets: ["chat"], onDocumentsCreated: async () => {
      await Promise.resolve();
      game.modules.get("second").active = false;
    }};
    registry.register(adapter("paint", first));
    registry.register(adapter("second", {targets: ["chat"], onDocumentsCreated: notify}));
    const chat = {target: "chat", kind: "image"};
    await registry.notifyDocumentsCreated([{whisper: ["gm"]}], chat);
    await registry.notifyDocumentsCreated([{blind: true}], chat);
    expect(game.modules.get("second").active).toBe(true);
    await registry.notifyDocumentsCreated([{whisper: []}], chat);
    expect(game.modules.get("second").active).toBe(false);
    expect(notify).not.toHaveBeenCalled();
  });

  it("isolates a changed availability getter and skips a registration removed during veto", () => {
    const broken = adapter("paint");
    registry.register(broken);
    Object.defineProperty(broken, "isAvailable", {get() { throw new Error("private"); }});
    registry.register(adapter("second", {shouldYield() { remove(); }, resolveActions: () => [action()]}));
    const veto = vi.fn(() => true);
    const remove = registry.register(adapter("third", {shouldYield: veto}));
    expect(registry.inspect(scope)).toHaveLength(1);
    expect(veto).not.toHaveBeenCalled();
  });

  it("gives each observer its own list and only the chosen adapter its execution context", async () => {
    const selected = vi.fn(list => list.pop());
    const observe = vi.fn();
    registry.register(adapter("paint", {onDocumentsCreated: selected}));
    registry.register(adapter("second", {}));
    registry.register(adapter("third", {onDocumentsCreated: observe}));
    const docs = [{uuid: "Scene.1.Tile.2"}];
    const context = {...scope, ensureUploaded: vi.fn()};
    await registry.notifyDocumentsCreated([], scope);
    await registry.notifyDocumentsCreated(docs, {...scope, kind: "audio"});
    expect(selected).not.toHaveBeenCalled();
    expect(observe).not.toHaveBeenCalled();
    await registry.notifyDocumentsCreated(docs, {...scope, files: ["private"]}, registry.scoped(scope)[0], context);
    expect(selected.mock.calls[0][1]).toBe(context);
    expect(docs).toHaveLength(1);
    expect(observe).toHaveBeenCalledExactlyOnceWith(docs, scope);
    expect(observe.mock.calls[0][0][0]).toBe(docs[0]);
    expect(Object.isFrozen(observe.mock.calls[0][1])).toBe(true);
  });
});
