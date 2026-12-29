import {createRequire} from "node:module";
import {beforeEach, describe, expect, it} from "vitest";
import {loadRuntime} from "./runtime-env.js";

const require = createRequire(import.meta.url);
const size = {width: 64, height: 64};

describe("EX01, CA03–04, FILE02 • creation results for the chosen paste action", () => {
  let env, api, collect, record;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    // loadRuntime clears the runtime module cache between tests.
    ({collectCreatedDocuments: collect, recordCreated: record} = require("../../src/paste/created-documents"));
  });

  it("keeps document instances in creation order, once per UUID, ignoring unrelated creations", async () => {
    const token = {documentName: "Token", id: "t", uuid: "Scene.main.Token.t"};
    const other = {...token, uuid: "Scene.other.Token.t"};
    const returned = [{...token}, other, null, false, {}, {id: "untyped"}, {id: "uuid", uuid: "Actor.uuid"}];
    const {result, documents} = await collect(async () => {
      await foundry.documents.Actor.create({name: "Unrelated"});
      record([token, token, undefined]);
      return returned;
    });
    expect(result).toBe(returned);
    expect(documents).toHaveLength(2);
    expect(documents[0]).toBe(token);
    expect(documents[1]).toBe(other);
  });

  it("drops partial results on rejection or cancellation and clears the lock between gestures", async () => {
    const doc = {id: "doc"};
    expect(record(doc)).toBe(doc);
    for (const result of [false, null]) {
      await expect(collect(() => {
        record(doc);
        return result;
      })).resolves.toEqual({result, documents: []});
    }
    await expect(collect(() => {
      record(doc);
      throw new Error("Incomplete");
    })).rejects.toThrow("Incomplete");
    await expect(collect(async () => {
      await expect(collect(() => record(doc))).rejects.toThrow("already collecting");
    })).resolves.toEqual({result: undefined, documents: []});
  });

  it("returns the backing Actor and Token, then no documents on a scene-local replacement", async () => {
    env.settingsValues.set("foundry-paste-eater.pasted-token-actor-type", "system-default");
    env.settingsValues.set("foundry-paste-eater.selected-token-paste-mode", "scene-only");
    canvas.activeLayer = canvas.tokens;
    const gesture = () => collect(() => api._clipboardApplyPasteResult("token.png", api._clipboardResolvePasteContext(), size));
    const created = await gesture();
    const [token] = canvas.scene.tokens.contents;
    expect(created.result).toBe(true);
    expect(created.documents).toHaveLength(2);
    expect(created.documents[0]).toBe(env.actors.get(token.actorId));
    expect(created.documents[1]).toBe(token);
    canvas.tokens.controlled = [{document: token}];
    await expect(gesture()).resolves.toEqual({result: true, documents: []});
    expect(canvas.scene.updateEmbeddedDocuments).toHaveBeenCalledOnce();
  });

  it("reports only the newly created Tile returned by the scene write", async () => {
    const existing = env.createPlaceableDocument("Tile");
    canvas.scene.tiles.contents.push(existing);
    const created = await collect(() => api._clipboardApplyPasteResult("tile.png", api._clipboardResolvePasteContext(), size));
    expect(created.documents).toHaveLength(1);
    expect(created.documents[0]).toBe(canvas.scene.tiles.contents[1]);
  });

  it.each(["text", "PDF"])("CA05/06 captures the new %s Journal, page and Note in order", async kind => {
    const {result, documents} = await collect(() => kind === "text"
      ? api._clipboardHandleTextInput({text: "Example"})
      : api._clipboardHandleCanvasPdfInput({blob: new File(["pdf"], "example.pdf", {type: "application/pdf"})}));
    const [note] = canvas.scene.notes.contents;
    const entry = game.journal.get(note.entryId);
    expect(result).toBe(true);
    expect(documents).toHaveLength(3);
    expect(documents[0]).toBe(entry);
    expect(documents[1]).toBe(entry.pages.get(note.pageId));
    expect(documents[2]).toBe(note);
  });

  it("CA13 captures one new page for shared pins and none for later appends", async () => {
    const entry = env.createJournalEntry({pages: [{id: "old", type: "image"}]});
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = ["a", "b"].map(id => env.createControlledPlaceable("Note", {id, entryId: entry.id, pageId: "old"}));
    const paste = () => collect(() => api._clipboardHandleTextInput({text: "More"}));
    const {documents} = await paste();
    expect(documents).toHaveLength(1);
    expect(documents[0]).toBe(entry.pages.contents[1]);
    await expect(paste()).resolves.toEqual({result: true, documents: []});
  });

  it("AU01, AU05 distinguishes new sounds, a new Playlist and a reused Playlist", async () => {
    const sound = await collect(() => api._clipboardCreateAmbientSound({src: "sound.wav"}, {}, {mousePos: {x: 1, y: 2}}));
    expect(sound.documents).toEqual([canvas.scene.sounds.contents[0]]);
    const paste = () => collect(() => api._clipboardHandlePlaylistAudioInput({
      blob: new File(["x"], "sound.mp3", {type: "audio/mpeg"}),
    }, {inPlaylistUi: true}));
    const first = await paste();
    const [playlist] = game.playlists.contents;
    expect(first.documents).toEqual([playlist, playlist.sounds.contents[0]]);
    expect((await paste()).documents).toEqual([playlist.sounds.contents[1]]);
    const replace = () => api._clipboardPopulatePlaylistSound(playlist.sounds.contents[0], {src: "new.mp3"});
    await expect(collect(replace)).resolves.toEqual({result: true, documents: []});
  });

  it("CH03 preserves synchronous recipient validation and private delivery", async () => {
    expect(() => api._clipboardSendChatCard({}, {whisper: []})).toThrow("No private media recipients");
    const audience = {whisper: ["user"], options: {messageMode: "public"}};
    const {documents} = await collect(() => api._clipboardSendChatCard({content: "media"}, audience));
    expect(documents).toEqual([game.messages.contents[0]]);
    expect(foundry.documents.ChatMessage.create).toHaveBeenCalledWith({
      user: game.user.id, content: "media", whisper: ["user"],
    });
  });

  it("CH01 collects the real public message without counting a failed create", async () => {
    const post = () => collect(() => api._clipboardCreateChatMessage("art.png"));
    const {result, documents} = await post();
    expect(documents).toEqual([result]);
    expect(documents[0]).toBe(game.messages.contents[0]);
    foundry.documents.ChatMessage.create.mockResolvedValueOnce(null);
    await expect(post()).resolves.toEqual({result: null, documents: []});
  });
});
