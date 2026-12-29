import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

const require = createRequire(import.meta.url);

describe("WI02 WI03 ED08 EX01 • Quick Insert owns search", () => {
  let env, root, registry, quickInsertOwnsPaste;
  const png = () => new File(["file"], "portrait.png", {type: "image/png"});
  const event = (target, transfer = {files: [png()]}) => ({
    target, clipboardData: createDataTransfer(transfer),
    preventDefault: vi.fn(), stopPropagation: vi.fn(),
  });

  function expectNative(paste) {
    expect(env.api._clipboardOnPaste(paste)).toBeUndefined();
    expect(paste.preventDefault).not.toHaveBeenCalled();
    expect(paste.stopPropagation).not.toHaveBeenCalled();
    expect(paste.clipboardData.getData).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(game.messages.contents).toHaveLength(0);
    expect(game.journal.contents).toHaveLength(0);
    expect(env.dialogInstances).toHaveLength(0);
  }

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    game.modules.set("quick-insert", {active: true});
    env.onceHandlers.init();
    registry = require("../../../src/integrations").registry;
    quickInsertOwnsPaste = require("../../../src/integrations/adapters/quick-insert").quickInsertOwnsPaste;
    root = document.querySelector(".game");
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(["class=quick-insert-app", "class=quick-insert", "id=quick-insert"])(
    "FILE01 leaves text, rich text, mixed files and image links native inside %s with no global API",
    attribute => {
      root.innerHTML = "<div " + attribute + "><input value='query'></div>";
      const input = root.querySelector("input");
      input.focus();
      input.setSelectionRange(1, 3);
      const token = env.createControlledPlaceable("Token");
      canvas.tokens.controlled = [token];
      game.user.isGM = false;
      env.settingsValues.set("core.permissions", {});
      for (const transfer of [
        {data: {"text/plain": "words"}},
        {data: {"text/html": "<b>words</b>"}},
        {data: {"text/plain": "https://example.org/map.png"}},
        {data: {"text/plain": "words"}, files: [png(), png()]},
      ]) {
        const paste = event(root, transfer);
        expect(quickInsertOwnsPaste(paste)).toBe(true);
        expectNative(paste);
      }
      expect([input.value, input.selectionStart, input.selectionEnd]).toEqual(["query", 1, 3]);
      expect(canvas.tokens.controlled).toEqual([token]);
      expect(globalThis.fetch).not.toHaveBeenCalled();
    }
  );

  it("FILE18 yields on composed path alone before any file reads or other adapter actions", () => {
    const overlay = document.createElement("section");
    overlay.className = "quick-insert-app";
    const paste = event(root);
    paste.composedPath = () => [root, overlay, document, window];
    const resolveActions = vi.fn();
    game.modules.set("paint", {active: true});
    registry.register({moduleId: "paint", label: "Paint", targets: ["canvas"], kinds: ["image"], resolveActions});
    expect(registry.inspect({target: "canvas", kind: "image"}, {rawEvent: paste, activeElement: root})).toBeNull();
    expectNative(paste);
    expect(resolveActions).not.toHaveBeenCalled();
  });

  it("uses the originating detached window, preserving bubbling and native cancellation state", () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const win = frame.contentWindow;
    env.onHandlers.openDetachedWindow(2, win);
    onTestFinished(() => env.onHandlers.closeDetachedWindow(2, win));
    const doc = win.document;
    doc.body.innerHTML = "<section class='quick-insert-app'><input></section>";
    const input = doc.querySelector("input");
    input.focus();
    expect(quickInsertOwnsPaste({target: doc.body})).toBe(true);
    expect(quickInsertOwnsPaste({target: root})).toBe(false);
    const paste = new win.Event("paste", {bubbles: true, cancelable: true, composed: true});
    const observe = vi.fn();
    win.addEventListener("paste", observe, {once: true});
    Object.defineProperty(paste, "clipboardData", {value: createDataTransfer({data: {"text/plain": "name"}})});
    input.dispatchEvent(paste);
    expect(observe).toHaveBeenCalledOnce();
    expect(paste.defaultPrevented).toBe(false);
    expect(paste.clipboardData.getData).not.toHaveBeenCalled();
  });

  it("recognizes either a focused shadow host or a nested search control", () => {
    const host = document.createElement("div");
    root.append(host);
    const shadow = host.attachShadow({mode: "open"});
    shadow.innerHTML = "<section><input></section>";
    shadow.querySelector("input").focus();
    host.id = "quick-insert";
    expect(quickInsertOwnsPaste({target: root})).toBe(true);
    host.id = "";
    shadow.querySelector("section").className = "quick-insert";
    expect(quickInsertOwnsPaste({target: root})).toBe(true);
    expectNative(event(root));
  });

  it("keeps background or disabled search out of normal canvas and copied-object routing", async () => {
    const overlay = document.createElement("div");
    overlay.className = "quick-insert-app";
    root.append(overlay);
    await env.api._clipboardOnPaste(event(root));
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    game.modules.get("quick-insert").active = false;
    const paste = event(root);
    paste.composedPath = () => [root, overlay];
    await env.api._clipboardOnPaste(paste);
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(2);
    game.modules.get("quick-insert").active = true;
    overlay.remove();
    canvas.tiles.clipboard = {objects: [{}]};
    const copied = event(root);
    await env.api._clipboardOnPaste(copied);
    expect(copied.preventDefault).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(2);
  });

  it("leaves bulk, hidden and private document indexing to Quick Insert's own creation hooks", async () => {
    const fail = vi.fn(() => { throw new Error("Index must stay native"); });
    vi.stubGlobal("QuickInsert", {forceIndex: fail, handleDocumentCreate: fail});
    const docs = ["Actor", "Item", "JournalEntry", "RollTable", "Scene", "Macro"].map(documentName => ({
      documentName, uuid: documentName + ".created", visible: documentName !== "JournalEntry",
    }));
    await registry.notifyDocumentsCreated(docs, {target: "directory", kind: "json"});
    await env.api._clipboardOnPaste(event(root, {data: {"text/plain": "Journal entry"}}));
    expect(game.journal.contents).toHaveLength(1);
    expect(fail).not.toHaveBeenCalled();
  });
});
