import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const moduleId = "foundry-paste-eater";
const setting = "taggerAutoTags";

describe("CA03 CA04 CA09 CA18 AU01 • Tagger on paste creations", () => {
  let env, registry, addTags;
  const notify = docs => registry.notifyDocumentsCreated(docs, {target: "canvas", kind: "image"});
  const paste = (name = "map.png", type = "image/png") => env.api._clipboardOnPaste({
    target: document.activeElement,
    clipboardData: createDataTransfer({files: [new File(["file"], name, {type})]}),
    preventDefault: vi.fn(), stopPropagation: vi.fn(),
  });

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    registry = require("../../../src/integrations").registry;
    game.modules.set("tagger", {active: true});
    addTags = vi.fn();
    vi.stubGlobal("Tagger", {addTags});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("ADM01 registers the world setting once even if the API arrives after init", async () => {
    globalThis.Tagger = undefined;
    env.onceHandlers.init();
    registry.initAll();
    expect(env.registeredSettings.filter(s => s.key === setting)).toEqual([
      {moduleId, key: setting, config: expect.objectContaining({
        type: String, scope: "world", config: true, default: "paste-eater",
      })},
    ]);
    const doc = env.createPlaceableDocument("Tile");
    await notify([doc]);
    expect(addTags).not.toHaveBeenCalled();
    globalThis.Tagger = {addTags};
    await env.onceHandlers.ready();
    await notify([doc]);
    expect(addTags).toHaveBeenCalledExactlyOnceWith([doc], ["paste-eater"]);
  });

  it("registers nothing when disabled", async () => {
    game.modules.get("tagger").active = false;
    env.onceHandlers.init();
    expect(game.settings.settings.has(moduleId + "." + setting)).toBe(false);
    await notify([env.createPlaceableDocument("Token")]);
    expect(addTags).not.toHaveBeenCalled();
  });

  it("does not call Tagger for an empty list or a read-only document", async () => {
    env.onceHandlers.init();
    await game.settings.set(moduleId, setting, " , ,  ");
    await notify([env.createPlaceableDocument("Token")]);
    await game.settings.set(moduleId, setting, "ready");
    game.user.isGM = false;
    await notify([
      env.createPlaceableDocument("Token", {isOwner: false, canUserModify: () => true}),
      env.createPlaceableDocument("Drawing", {canUserModify: () => false}),
      {documentName: "AmbientLight"},
      {documentName: "Tile", isOwner: true, locked: true},
      {documentName: "Tile", isOwner: true, parent: {getEmbeddedDocument: () => null}},
    ]);
    expect(addTags).not.toHaveBeenCalled();
  });

  it("groups supported results once by type with UTC dates, deduplicated tags and UUIDs", async () => {
    vi.useFakeTimers({toFake: ["Date"]});
    vi.setSystemTime(new Date("2026-12-27T21:30:00-05:00"));
    env.onceHandlers.init();
    await game.settings.set(moduleId, setting, " prep-{TYPE}, ,{date}, prep-tile, {DATE} ");
    const docs = ["Tile", "Token", "Drawing", "AmbientLight", "AmbientSound"]
      .map(name => env.createPlaceableDocument(name));
    const tile = {documentName: "Tile", uuid: "Scene.1.Tile.2", isOwner: true};
    await notify([...docs, tile, {...tile}, ...docs, {documentName: "JournalEntry"}, {documentName: "Actor"}]);
    expect(addTags).toHaveBeenCalledTimes(5);
    expect(addTags).toHaveBeenCalledWith([docs[0], tile], ["prep-tile", "2026-12-28"]);
    for (const doc of docs.slice(1)) {
      expect(addTags).toHaveBeenCalledWith([doc], ["prep-" + doc.documentName.toLowerCase(), "2026-12-28", "prep-tile"]);
    }
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("rechecks permissions and isolates a rejected group from later groups and observers", async () => {
    env.onceHandlers.init();
    const next = vi.fn();
    game.modules.set("other", {active: true});
    registry.register({moduleId: "other", label: "Other", targets: ["canvas"], kinds: ["image"], onDocumentsCreated: next});
    const docs = ["Tile", "Token", "Drawing"].map(name => env.createPlaceableDocument(name));
    addTags.mockImplementationOnce(async () => {
      docs[1].canUserModify.mockReturnValue(false);
      throw new Error("private file path");
    });
    await notify(docs);
    expect(addTags).toHaveBeenCalledTimes(2);
    expect(addTags).toHaveBeenLastCalledWith([docs[2]], ["paste-eater"]);
    expect(next).toHaveBeenCalledOnce();
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("Tagger"), "Tile");
    expect(JSON.stringify(console.warn.mock.calls)).not.toContain("private file path");
  });

  it("stops on unload between groups", async () => {
    env.onceHandlers.init();
    addTags.mockImplementationOnce(async () => { game.modules.get("tagger").active = false; });
    await notify([env.createPlaceableDocument("Tile"), env.createPlaceableDocument("Token")]);
    expect(addTags).toHaveBeenCalledOnce();
  });

  it("FILE03 tags a core Tile once, never its replacement or an unrelated create", async () => {
    env.onceHandlers.init();
    await canvas.scene.createEmbeddedDocuments("Tile", [{}]);
    await paste();
    const tile = canvas.scene.tiles.contents[1];
    expect(addTags).toHaveBeenCalledExactlyOnceWith([tile], ["paste-eater"]);
    canvas.tiles.controlled = [{document: tile}];
    await paste("replacement.png");
    expect(tile.update).toHaveBeenCalledOnce();
    expect(addTags).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(2);
  });

  it("tags the new Token but leaves the backing Actor alone", async () => {
    env.onceHandlers.init();
    await game.settings.set(moduleId, "pasted-token-actor-type", "system-default");
    canvas.activeLayer = canvas.tokens;
    await paste();
    expect(game.actors.contents).toHaveLength(1);
    expect(addTags).toHaveBeenCalledExactlyOnceWith([canvas.scene.tokens.contents[0]], ["paste-eater"]);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("FILE08 tags the new AmbientSound only after confirmation", async () => {
    env.onceHandlers.init();
    canvas.activeLayer = canvas.sounds;
    const cancel = paste("stream.wav", "audio/wav");
    env.dialogInstances.at(-1).data.buttons.cancel.callback();
    await cancel;
    expect(addTags).not.toHaveBeenCalled();
    const accept = paste("stream.wav", "audio/wav");
    env.dialogInstances.at(-1).data.buttons.sound.callback();
    await accept;
    expect(addTags).toHaveBeenCalledExactlyOnceWith([canvas.scene.sounds.contents[0]], ["paste-eater"]);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("tags a Token returned by another integration without an extra upload or core create", async () => {
    env.onceHandlers.init();
    const token = {documentName: "Token", id: "a", uuid: "Scene.1.Token.a", canUserModify: () => true};
    game.modules.set("example", {active: true});
    registry.register({
      moduleId: "example", label: "Example", targets: ["canvas"], kinds: ["image"],
      resolveActions: () => [{
        id: "example:create", label: "Create", icon: "fa-star", exclusive: true, priority: 50,
        execute: async () => [token, token],
      }],
    });
    await paste();
    expect(addTags).toHaveBeenCalledExactlyOnceWith([token], ["paste-eater"]);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });
});
