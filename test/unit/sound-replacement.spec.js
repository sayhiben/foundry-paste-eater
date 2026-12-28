import {beforeEach, describe, expect, it} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("CA18, AU01–04 • FILE08 Ambient Sound replacement", () => {
  let env, sound, zone;
  const input = () => ({blob: new File(["audio"], "water.wav", {type: "audio/wav"})});
  const paste = () => env.api._clipboardHandleCanvasAudioInput(input());
  const prompt = () => env.dialogInstances.at(-1).data;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    canvas.activeLayer = canvas.sounds;
    game.activeTool = "select";
    zone = env.createControlledPlaceable("AmbientSound", {
      path: "wind.wav", name: "River <bend>", x: 200, y: 110, radius: 31,
      repeat: true, volume: 0.17, hidden: true, walls: true,
    });
    sound = zone.document;
    sound.parent = canvas.scene;
    canvas.sounds.controlled = [zone];
    canvas.scene.sounds.contents.push(sound);
  });

  it("identifies a sound and updates only its path on ordinary paste", async () => {
    const clipboardData = createDataTransfer({files: [input().blob]});
    const event = new Event("paste", {bubbles: true, cancelable: true});
    Object.defineProperty(event, "clipboardData", {value: clipboardData});
    document.activeElement.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(prompt().content).toContain("River &lt;bend&gt;");
    expect(prompt().content).toContain("200, 110");
    expect(prompt().default).toBe("cancel");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    prompt().buttons.replace.callback();
    prompt().close();
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(sound.update).toHaveBeenCalledExactlyOnceWith({path: expect.stringContaining("water-")});
    expect(sound).toMatchObject({radius: 31, repeat: true, volume: 0.17, hidden: true, walls: true});
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["sound", "loop"])("offers separate creation (%s), leaving the original alone", async choice => {
    const pending = paste();
    prompt().buttons[choice].callback();
    await expect(pending).resolves.toBe(true);
    expect(sound.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("AmbientSound", [
      expect.objectContaining({repeat: choice === "loop", x: 150, y: 250}),
    ]);
  });

  it("replaces without mouse or creation rights when the selected document is editable", async () => {
    game.user.isGM = false;
    canvas.scene.canUserModify = () => false;
    canvas.mousePosition = null;
    const pending = paste();
    expect(prompt().buttons.sound).toBeUndefined();
    prompt().buttons.replace.callback();
    await expect(pending).resolves.toBe(true);
    expect(sound.update).toHaveBeenCalledOnce();
  });

  it.each(["cancel", "close", "missing dialog"])("stops before any writes on %s", async choice => {
    if (choice === "missing dialog") globalThis.Dialog = undefined;
    const pending = paste();
    if (choice === "close") prompt().close();
    if (choice === "cancel") prompt().buttons.cancel.callback();
    await expect(pending).resolves.toBe(false);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(sound.update).not.toHaveBeenCalled();
  });

  it.each(["locked", "denied", "released", "wrong scene", "no upload"])("leaves a %s sound alone before fetch", async problem => {
    game.user.isGM = false;
    if (problem === "locked") sound.locked = true;
    if (problem === "denied") sound.canUserModify = () => false;
    if (problem === "released") zone.controlled = false;
    if (problem === "wrong scene") sound.parent = {};
    if (problem === "no upload") env.settingsValues.set("core.permissions", {FILES_UPLOAD: []});
    await expect(env.api._clipboardHandleCanvasAudioInput({url: "https://example.org/wind.wav"})).resolves.toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.dialogInstances).toHaveLength(0);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("never replaces from hover, an inactive layer or a multiple selection", async () => {
    const other = env.createControlledPlaceable("AmbientSound");
    canvas.scene.sounds.contents.push(other.document);
    canvas.sounds.controlled.push(other);
    const group = paste();
    expect(prompt().buttons.replace).toBeUndefined();
    expect(prompt().content).toContain("Several sounds");
    prompt().buttons.cancel.callback();
    await group;
    canvas.sounds.controlled = [];
    canvas.sounds.hover = zone;
    for (const layer of [canvas.sounds, canvas.tiles]) {
      canvas.activeLayer = layer;
      const pending = paste();
      expect(prompt().buttons.replace).toBeUndefined();
      prompt().buttons.cancel.callback();
      await pending;
      canvas.sounds.controlled = [zone];
    }
  });

  it.each(["permission", "selection", "path", "replacement", "position"])("rechecks %s while waiting", async problem => {
    const pending = paste();
    if (problem === "permission") {
      game.user.isGM = false;
      sound.canUserModify = () => false;
    }
    if (problem === "selection") canvas.sounds.controlled = [];
    if (problem === "path") sound.path = "other.wav";
    if (problem === "replacement") canvas.scene.sounds.contents[0] = {...sound};
    if (problem === "position") sound.y = 200;
    prompt().buttons.replace.callback();
    await expect(pending).rejects.toThrow("changed");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(sound.update).not.toHaveBeenCalled();
  });

  it("protects a recording changed while the upload is in progress", async () => {
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      sound.path = "competing.wav";
      return {path: "water.wav"};
    });
    const pending = paste();
    prompt().buttons.replace.callback();
    await expect(pending).rejects.toThrow("changed");
    expect(sound.path).toBe("competing.wav");
    expect(sound.update).not.toHaveBeenCalled();
  });
});
