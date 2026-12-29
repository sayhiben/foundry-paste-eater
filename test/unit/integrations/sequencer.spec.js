import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

function webp(animated) {
  const bytes = Buffer.alloc(46);
  bytes.write("RIFF", 0);
  bytes.write("WEBPVP8X", 8);
  bytes.writeUInt32LE(10, 16);
  bytes[20] = animated ? 2 : 0;
  bytes[24] = 31;
  bytes[27] = 15;
  bytes.write("ANMF", 30);
  bytes.write("ANMF", 38);
  return new File([bytes], "spark.webp", {type: "image/webp"});
}

describe("CA01 CA04 CA07 CA14 CA18 AU01 • Sequencer on canvas", () => {
  const visual = "sequencer:play-once";
  const attach = "sequencer:attach-persist";
  const sound = "sequencer:play-sound";
  const effects = "sequencer.permissions-effect-create";
  const sounds = "sequencer.permissions-sound-create";
  let env, chain, choose, buttons;
  const paste = (action, file = new File(["video"], "spark.webm", {type: "video/webm"}), options = {}) => {
    choose = action;
    return env.api._clipboardOnPaste({
      target: document.activeElement, clipboardData: createDataTransfer({files: [file]}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...options,
    });
  };
  function selectTokens() {
    canvas.activeLayer = canvas.tokens;
    canvas.tokens.controlled = [env.createControlledPlaceable("Token"), env.createControlledPlaceable("Token")];
    return canvas.tokens.controlled;
  }
  function noWrites() {
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(chain.play).not.toHaveBeenCalled();
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    game.modules.set("sequencer", {active: true});
    game.modules.set("tagger", {active: true});
    vi.stubGlobal("Tagger", {addTags: vi.fn()});
    env.settingsValues.set(effects, 0);
    env.settingsValues.set(sounds, 0);
    chain = {play: vi.fn().mockResolvedValue(undefined)};
    for (const step of ["effect", "sound", "file", "atLocation", "attachTo", "scaleToObject", "persist"]) {
      chain[step] = vi.fn().mockReturnThis();
    }
    vi.stubGlobal("Sequence", vi.fn(function() { return chain; }));
    buttons = [];
    foundry.applications.api = {DialogV2: {wait: vi.fn(async options => {
      buttons = options.buttons;
      return buttons.find(b => b.action === choose)?.callback();
    })}};
    env.onceHandlers.init();
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it.each(["webm", "mp4"])("FILE05 plays %s at the original point with one upload", async extension => {
    const playing = paste(visual, new File(["video"], "spark." + extension, {type: "video/" + extension}));
    canvas.mousePosition.x = 999;
    await playing;
    expect(buttons.map(b => b.action)).toEqual([visual, "core:canvas-video", "cancel"]);
    expect(globalThis.Sequence).toHaveBeenCalledExactlyOnceWith({moduleName: "foundry-paste-eater", softFail: true});
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(chain.file).toHaveBeenCalledWith(expect.stringContaining("/sequencer-pasted/"));
    expect(chain.atLocation).toHaveBeenCalledExactlyOnceWith({x: 150, y: 250});
    expect(chain.effect).toHaveBeenCalledOnce();
    expect(chain.sound).not.toHaveBeenCalled();
    expect(chain.play).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(globalThis.Tagger.addTags).not.toHaveBeenCalled();
  });

  it("attaches exactly once per editable Token with one upload and no artwork changes", async () => {
    const tokens = selectTokens();
    await paste(attach);
    expect(buttons.map(b => b.action)).toEqual([attach, visual, "core:canvas-video", "cancel"]);
    expect(buttons[0].label).toContain("2 Tokens");
    expect(buttons[2].label).toContain("Replace selected Token");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(chain.attachTo.mock.calls).toEqual(tokens.map(token => [token]));
    expect(chain.scaleToObject).toHaveBeenCalledTimes(2);
    expect(chain.persist).toHaveBeenCalledTimes(2);
    expect(chain.play).toHaveBeenCalledOnce();
    for (const token of tokens) expect(token.document.update).not.toHaveBeenCalled();
    expect(game.actors.contents).toHaveLength(0);
    expect(globalThis.Tagger.addTags).not.toHaveBeenCalled();
  });

  it.each([["ogg", "ogg"], ["mpeg", "mp3"], ["webm;codecs=opus", "webm"]])(
    "FILE07 FILE08 announces a scene-wide %s sound alongside the core action", async (subtype, ext) => {
      env.settingsValues.set(effects, 4);
      await paste(sound, new File(["sound"], "clap." + ext, {type: "audio/" + subtype}));
      expect(buttons.map(b => b.action)).toEqual([sound, "core:canvas-audio", "cancel"]);
      expect(buttons[0].label).toBe("Play One-Shot Sequencer Sound (everyone)");
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(chain.file).toHaveBeenCalledWith(expect.stringContaining("/sequencer-audio/"));
      expect(chain.sound).toHaveBeenCalledOnce();
      expect(chain.effect).not.toHaveBeenCalled();
      expect(chain.atLocation).not.toHaveBeenCalled();
      expect(chain.play).toHaveBeenCalledOnce();
      expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
      expect(globalThis.Tagger.addTags).not.toHaveBeenCalled();
    });

  it("only plays verified motion and never reads WebP during inspection", async () => {
    const texture = source => ({baseTexture: {resource: {source}}});
    const loadTexture = vi.fn()
      .mockResolvedValueOnce(texture(document.createElement("img")))
      .mockResolvedValueOnce(texture(document.createElement("video")));
    foundry.canvas = {loadTexture};
    const file = webp(true);
    const read = vi.spyOn(FileReader.prototype, "readAsArrayBuffer");
    await paste("cancel", file);
    expect(buttons[0].label).toContain("check animated WebP first");
    expect(read).not.toHaveBeenCalled();
    await paste(visual, webp(false));
    expect(loadTexture).not.toHaveBeenCalled();
    await paste(visual, file);
    noWrites();
    await paste(visual, file);
    expect(loadTexture).toHaveBeenCalledTimes(2);
    expect(URL.revokeObjectURL).toHaveBeenCalled();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(chain.play).toHaveBeenCalledOnce();
  });

  it("ADM05 does nothing on cancel, bypass, a lost scene or stale selection", async () => {
    selectTokens();
    await paste("cancel");
    await paste(attach, undefined, {shiftKey: true});
    expect(foundry.applications.api.DialogV2.wait).toHaveBeenCalledOnce();
    const pending = paste(attach);
    canvas.tokens.controlled = [];
    await pending;
    const once = paste(visual);
    canvas.scene.active = false;
    await once;
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    noWrites();
  });

  it("withdraws the chosen action when a Player loses Sequencer sound permission in the chooser", async () => {
    game.user.isGM = false;
    game.user.role = 1;
    const pending = paste(sound, new File(["voice"], "voice.ogg", {type: "audio/ogg"}));
    expect(buttons.map(b => b.action)).toContain(sound);
    env.settingsValues.set(sounds, 1);
    await pending;
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    noWrites();
  });

  it("rechecks module and permissions through folder lookup and after upload", async () => {
    const tokens = selectTokens();
    const pending = paste(attach);
    game.modules.get("sequencer").active = false;
    await pending;
    game.modules.get("sequencer").active = true;
    env.MockFilePicker.browse.mockImplementationOnce(async () => {
      tokens[1].document.isOwner = false;
      return {};
    });
    await paste(attach);
    noWrites();
    await paste("cancel");
    expect(buttons.map(b => b.action)).not.toContain(attach);
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      env.settingsValues.set(effects, game.user.role);
      return {path: "spark.webm"};
    });
    await paste(visual);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(chain.play).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("does not replay failed effects as core creations or expose the path", async () => {
    chain.play.mockRejectedValueOnce(new Error("private-path.webm"));
    await paste(visual);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(JSON.stringify(ui.notifications.error.mock.calls)).not.toContain("private-path.webm");
  });

  it("keeps ordinary core image placement and Tagger when Sequencer is unavailable", async () => {
    globalThis.Sequence = undefined;
    await paste(null, webp(false));
    expect(foundry.applications.api.DialogV2.wait).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledOnce();
    expect(globalThis.Tagger.addTags).toHaveBeenCalledOnce();
    expect(chain.play).not.toHaveBeenCalled();
  });
});
