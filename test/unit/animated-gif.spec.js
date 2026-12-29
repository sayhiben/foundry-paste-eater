import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";

const require = createRequire(import.meta.url);
const encoder = require.resolve("../../src/paste/gif-encoder.mjs");
const bytes = readFileSync(require.resolve("../assets/test-animated.gif"));
const gif = (data = bytes) => new File([data], "motion.gif", {type: "image/gif"});

describe("CA07 CA09 FILE05 • local GIF renditions", () => {
  let env, prepare, inspect, supports, convert, choices, dialogs;
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    const helper = require("../../src/paste/animated-gif");
    inspect = helper.inspectGif;
    prepare = (input = gif(), video = true) => helper.prepareGif(input, {video, field: "tile"});
    supports = vi.fn(async () => true);
    convert = vi.fn(async () => new Uint8Array([1, 2]));
    require.cache[encoder] = {exports: {supportsGifVideo: supports, encodeGif: convert}};
    choices = [];
    dialogs = [];
    foundry.applications.api = {DialogV2: {wait: async options => {
      dialogs.push(options);
      const next = choices.shift();
      return options.buttons.find(b => b.action === next)?.callback();
    }}};
    vi.spyOn(require("../../src/media"), "_clipboardConvertGifToStaticPng").mockResolvedValue(
      new File(["still"], "motion.png", {type: "image/png"}));
  });
  afterEach(() => { delete require.cache[encoder]; });

  it("counts real frames, skips compressed bytes and handles static GIFs without a prompt", async () => {
    expect(inspect(bytes)).toEqual({width: 32, height: 32, frames: 2, duration: 0.4});
    const single = Uint8Array.from([...bytes.subarray(0, 89), 0x3b]);
    single[42] = 0;
    expect(inspect(single)).toMatchObject({frames: 1, duration: 0.1});
    const file = gif(single);
    expect(await prepare(file)).toBe(file);
    expect(dialogs).toHaveLength(0);
    expect(supports).not.toHaveBeenCalled();
    for (const offset of [0, 6, 19, 40, 51, 56]) {
      const broken = bytes.slice();
      const data = Uint8Array.from(broken);
      data[offset] = 0;
      expect(inspect(data)).toBeNull();
    }
    expect(inspect(bytes.subarray(0, -1))).toBeNull();
  });

  it("explains unsupported and image-only fallbacks, never converts before consent", async () => {
    supports.mockResolvedValue(false);
    choices.push("cancel", "still");
    expect(await prepare()).toBeNull();
    expect(dialogs[0].content).toMatch(/browser cannot/);
    expect((await prepare(gif(), false)).type).toBe("image/png");
    expect(dialogs[1].buttons.map(b => b.action)).toEqual(["still", "cancel"]);
    expect(convert).not.toHaveBeenCalled();
  });

  it("offers still-only for long loops and honors stricter world limits before conversion", async () => {
    const long = Uint8Array.from(bytes);
    long[43] = 32;
    choices.push("cancel");
    expect(await prepare(gif(long))).toBeNull();
    expect(dialogs[0].content).toContain("too large");
    await game.settings.set("foundry-paste-eater", "track-limits", '[{"field":"tile","format":"gif","width":10}]');
    await expect(prepare()).rejects.toThrow();
    expect(dialogs).toHaveLength(1);
    expect(convert).not.toHaveBeenCalled();
  });

  it("asks again before falling back after an encoder failure, with no silent upload", async () => {
    convert.mockRejectedValue(new Error("private"));
    choices.push("loop", "cancel");
    expect(await prepare()).toBeNull();
    expect(dialogs[1].content).toContain("conversion failed");
    expect(dialogs[1].content).not.toContain("private");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("cancels on the canvas before folder creation or writes", async () => {
    choices.push("cancel");
    expect(await env.api._clipboardHandleImageBlob(gif(), {contextOptions: {fallbackToCenter: true}})).toBe(false);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("converts before Token mode selection and keeps video on the scene", async () => {
    await game.settings.set("foundry-paste-eater", "selected-token-paste-mode", "prompt");
    const token = env.createControlledPlaceable("Token", {texture: {src: "old.png"}});
    canvas.tokens.controlled = [token];
    canvas.scene.tokens.contents = [token.document];
    choices.push("loop");
    await env.api._clipboardHandleImageBlob(gif());
    expect(convert).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(token.document.texture.src).toContain(".webm");
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("sets a focused prototype texture to the chosen video without touching the scene", async () => {
    document.body.insertAdjacentHTML("beforeend", '<section data-appid="prototype"><input name="prototypeToken.texture.src"></section>');
    ui.windows.prototype = {object: {documentName: "Token", actor: {documentName: "Actor"}}};
    const field = document.querySelector("input");
    field.focus();
    choices.push("loop");
    expect(await env.api._clipboardHandleArtFieldImageInput({blob: gif()}, field)).toBe(true);
    expect(field.value).toContain(".webm");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });
});
