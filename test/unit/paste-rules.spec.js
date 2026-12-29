import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush, withMockVideo} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("CA07 AU01 CH01 • ordinary paste defaults", () => {
  let env, api;
  const setRules = rules => env.settingsValues.set("foundry-paste-eater.paste-rules", JSON.stringify(rules));
  function paste(files, extra = {}) {
    const event = {target: document.querySelector(".game"), clipboardData: createDataTransfer({files}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...extra};
    api._clipboardOnPaste(event);
    return event;
  }
  const audio = () => new File(["a"], "clip.wav", {type: "audio/wav"});
  function chatEditor() {
    const target = document.createElement("textarea");
    target.id = "chat-message";
    document.body.append(target);
    api._clipboardBindChatRoot(target);
    target.focus();
    return target;
  }
  function pasteLink(target, data, files = []) {
    return paste([], {target, clipboardData: createDataTransfer({data, files})});
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    api._clipboardRegisterSettings();
  });

  it("uses compatible exceptions only and inherits existing Token settings", () => {
    setRules({canvas: "native", "canvas.audio": "loop", "canvas.image": "loop", future: "new"});
    expect(api.explainPasteRule("canvas", "image")).toEqual({action: "native", source: "Target default"});
    expect(api.explainPasteRule("canvas", "audio").action).toBe("loop");
    expect(api.explainPasteRule("chat", "audio").action).toBe("ask");
    env.settingsValues.set("foundry-paste-eater.selected-token-paste-mode", "scene-only");
    expect(api.explainPasteRule("Token", "image").action).toBe("local");
    env.settingsValues.set("foundry-paste-eater.paste-rules", "invalid");
    expect(api.readPasteRules()).toEqual({});
  });

  it("leaves native, multiple native, bypassed and denied inputs alone", async () => {
    setRules({canvas: "native"});
    for (const files of [[audio()], [audio(), audio()]]) expect(paste(files).preventDefault).not.toHaveBeenCalled();
    setRules({"canvas.audio": "loop"});
    expect(paste([audio()], {shiftKey: true}).preventDefault).not.toHaveBeenCalled();
    globalThis.game.user.isGM = false;
    globalThis.game.user.role = 1;
    env.settingsValues.set("foundry-paste-eater.minimum-role-canvas-media", "GAMEMASTER");
    paste([audio()]);
    await flush();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each([["loop", true], ["once", false]])("applies %s twice without a dialog", async (choice, repeat) => {
    setRules({"canvas.audio": choice});
    for (let n = 0; n < 2; n++) {
      expect(paste([audio()]).preventDefault).toHaveBeenCalled();
      await flush();
    }
    expect(env.dialogInstances).toHaveLength(0);
    const writes = globalThis.canvas.scene.createEmbeddedDocuments.mock.calls;
    expect(writes.map(([name, [data]]) => [name, data.repeat])).toEqual([["AmbientSound", repeat], ["AmbientSound", repeat]]);
  });

  it.each(["article", "stats.csv"])("CA05 uses the text rule alone for %s", async path => {
    const target = document.querySelector(".game");
    const url = "https://example.org/" + path;
    setRules({"canvas.text": "native"});
    const event = pasteLink(target, {"text/plain": url});
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    await flush();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    setRules({"canvas.image": "native"});
    expect(pasteLink(target, {"text/plain": url}).preventDefault).toHaveBeenCalledOnce();
    await flush();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Note", expect.any(Array));
    expect(game.journal.contents[0].pages.contents[0].text.content).toContain(url);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it.each([
    '<video src="https://media.example.test/clip"></video>',
    '<video><source src="https://media.example.test/clip.png"></video>',
  ])("CH01 leaves explicit video markup native before any fetch (%s)", html => {
    setRules({"chat.video": "native"});
    const event = pasteLink(chatEditor(), {"text/html": html});
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it.each(["chat", "canvas", "field"])("URL02 rechecks a PNG link returning WebM before writing to %s", async scope => {
    onTestFinished(withMockVideo());
    setRules({[scope + ".video"]: "native"});
    let target = document.querySelector(".game");
    if (scope === "chat") target = chatEditor();
    if (scope === "field") {
      const root = document.createElement("form");
      root.dataset.appid = "tile";
      root.innerHTML = '<file-picker type="texture" name="texture.src"><input value="before.png"></file-picker>';
      document.body.append(root);
      class TileConfig {}
      foundry.applications.sheets = {TileConfig};
      ui.windows.tile = Object.assign(new TileConfig(), {document: {documentName: "Tile", id: "tile", isOwner: true}, element: root});
      target = root.querySelector("input");
      target.focus();
    }
    const url = "https://media.example.test/clip.png";
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    expect(pasteLink(target, {"text/plain": url}).preventDefault).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(api._clipboardHasPasteConflict()).toBe(false));
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    if (scope === "chat") expect(target.value).toBe(url);
    if (scope === "field") expect(target.value).toBe("before.png");
  });

  it("CH01 checks a fallback raster against image rules when the video download fails", async () => {
    setRules({"chat.image": "native"});
    const target = chatEditor();
    const url = "https://media.example.test/clip.webm";
    globalThis.fetch.mockRejectedValueOnce(new TypeError("offline"));
    const raster = new File(["poster"], "poster.png", {type: "image/png"});
    pasteLink(target, {"text/html": '<video src="' + url + '"></video>'}, [raster]);
    await vi.waitFor(() => expect(target.value).toBe(url));
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it("CH01 checks audio rules when a WebM download has no video track", async () => {
    setRules({"chat.audio": "native"});
    onTestFinished(withMockVideo({width: 0, height: 0}));
    const target = chatEditor();
    const url = "https://media.example.test/clip.webm";
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    pasteLink(target, {"text/plain": url});
    await vi.waitFor(() => expect(target.value).toBe(url));
    expect(env.dialogInstances).toHaveLength(0);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it("leaves explicit scene reads independent of ordinary video rules", async () => {
    setRules({"canvas.video": "native"});
    onTestFinished(withMockVideo());
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"text/plain": "https://media.example.test/clip.png"})]);
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardReadAndPasteImage()).resolves.toBe(true);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Tile", expect.any(Array));
  });

  it("AR01 CA03 AR10 CT02 asks per destination and remembers a batch opt-out only on this client", () => {
    env = loadRuntime({testFraming: true});
    const rules = require("../../src/settings/paste-rules");
    for (const key of ["token", "portrait", "avatar", "combatant"]) expect(rules.shouldFrame(key)).toBe(true);
    expect(rules.shouldFrame("item")).toBe(false);
    rules.skipFraming("avatar");
    expect(rules.shouldFrame("avatar")).toBe(false);
    expect(rules.shouldFrame("token")).toBe(true);
    expect(game.settings.set).not.toHaveBeenCalled();
    rules.resumeFraming("avatar");
    expect(rules.shouldFrame("avatar")).toBe(true);
    setRules({"frame.token": "full", "frame.portrait": "bad", "Token.image": "local"});
    expect(rules.shouldFrame("token")).toBe(false);
    expect(rules.shouldFrame("portrait")).toBe(true);
    expect(rules.explainPasteRule("Token", "image").action).toBe("local");
  });

  it("previews and resets without losing unknown keys or saving on cancel", async () => {
    setRules({future: "new", "canvas.audio": "loop"});
    const proto = window.HTMLDialogElement.prototype;
    const show = proto.showModal, close = proto.close;
    proto.showModal = vi.fn();
    proto.close = function() { this.onclose(); };
    try {
      const panel = new api.PasteRulesConfig();
      const first = panel.render();
      const framing = first.querySelector('[id="pe-rule-frame.token"]');
      expect(framing.value).toBe("ask");
      framing.value = "full";
      framing.onchange();
      expect(first.querySelector("output").textContent).toContain("1 pending");
      framing.parentElement.querySelector("button").click();
      expect(framing.value).toBe("ask");
      const provider = first.querySelector("[data-provider]");
      provider.value = "gifs-client";
      provider.oninput();
      expect(first.querySelector("output").textContent).toContain("1 pending");
      provider.value = "";
      provider.oninput();
      first.querySelector('[data-action="recommend"]').click();
      expect(first.textContent).toContain("Ambient loop → Non-looping sound");
      first.querySelector('[data-action="cancel"]').click();
      expect(api.readPasteRules()["canvas.audio"]).toBe("loop");
      const second = panel.render();
      const search = second.querySelector("input");
      search.value = "audio";
      search.oninput();
      const select = second.querySelector('[aria-label="Empty canvas audio"]');
      select.value = "once";
      select.onchange();
      select.parentElement.querySelector("button").click();
      const avatar = second.querySelector('[id="pe-rule-frame.avatar"]');
      expect(avatar.parentElement.hidden).toBe(true);
      avatar.value = "full";
      avatar.onchange();
      second.querySelector('[data-action="save"]').click();
      await flush();
      expect(api.readPasteRules()).toEqual({future: "new", "frame.avatar": "full"});
      globalThis.game.user.isGM = false;
      expect(panel.render()).toBeUndefined();
    } finally {
      proto.showModal = show;
      proto.close = close;
    }
  });
});
