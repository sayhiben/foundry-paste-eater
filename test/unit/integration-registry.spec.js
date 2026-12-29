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
