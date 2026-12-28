import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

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

  it("previews and resets without losing unknown keys or saving on cancel", async () => {
    setRules({future: "new", "canvas.audio": "loop"});
    const proto = window.HTMLDialogElement.prototype;
    const show = proto.showModal, close = proto.close;
    proto.showModal = vi.fn();
    proto.close = function() { this.onclose(); };
    try {
      const panel = new api.PasteRulesConfig();
      const first = panel.render();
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
      second.querySelector('[data-action="save"]').click();
      await flush();
      expect(api.readPasteRules()).toEqual({future: "new"});
      globalThis.game.user.isGM = false;
      expect(panel.render()).toBeUndefined();
    } finally {
      proto.showModal = show;
      proto.close = close;
    }
  });
});
