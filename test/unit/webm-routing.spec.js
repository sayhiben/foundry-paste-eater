import {describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("FILE07 FILE08 WebM and audio targeting", () => {
  it.each([false, true])("chooses exactly one typed route (explicit audio %s)", explicitAudioContext => {
    const {api} = loadRuntime();
    for (const type of ["video/webm", "audio/webm;codecs=opus"]) {
      const file = new File(["clip"], "voice.webm", {type});
      const transfer = createDataTransfer({files: [file]});
      const audio = api._clipboardExtractAudioInputFromDataTransfer(transfer, {explicitAudioContext});
      const visual = api._clipboardExtractImageInputFromDataTransfer(transfer);
      expect(Boolean(audio)).toBe(type.startsWith("audio"));
      expect(Boolean(visual)).toBe(type.startsWith("video"));
    }
    const url = "https://example.org/voice.webm";
    expect(Boolean(api._clipboardExtractAudioInputFromValues({plainText: url}, {explicitAudioContext}))).toBe(explicitAudioContext);
    expect(api._clipboardExtractAudioInputFromValues({html: '<audio src="' + url + '"></audio>'}).url).toBe(url);
  });

  it.each([
    ["audio/x-wav", "wav"], ["audio/webm;codecs=opus", "webm"], ["audio/ogg;codecs=opus", "ogg"],
    ["audio/x-m4a", "m4a"], ["audio/midi", "mid"], ["audio/opus", "opus"],
  ])("keeps the bytes of a nameless %s recording", async (type, extension) => {
    const {api} = loadRuntime();
    const blob = new Blob(["voice"], {type});
    const upload = api._clipboardCreateAudioUploadFile(blob, 9);
    expect(upload.name).toBe("pasted_audio-9." + extension);
    expect(api._clipboardGetAudioFilename({blob})).toBe("pasted_audio." + extension);
    expect(upload.type).toBe(type.split(";")[0]);
    const reader = new FileReader();
    const result = new Promise(resolve => { reader.onload = () => resolve(reader.result); });
    reader.readAsText(upload);
    expect(await result).toBe("voice");
  });

  it("rejects unsupported recordings and repairs misleading extensions", async () => {
    const env = loadRuntime();
    for (const type of ["audio/amr", "audio/aiff", "audio/webm;codecs=unknown"]) {
      const blob = new File(["x"], "a.mp3", {type});
      await expect(env.api._clipboardResolveAudioResource({blob})).rejects.toThrow("Export");
    }
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    const file = new File(["x"], "a.mp3", {type: "audio/wav"});
    expect(env.api._clipboardCreateAudioUploadFile(file, 5).name).toBe("a-5.wav");
    expect(env.api._clipboardCoerceMediaFile(new File(["x"], "a.mp3", {type: "video/webm"})).name).toBe("a.webm");
  });

  it.each(["tokens", "sounds"])("CH01 treats video as video on %s", async layer => {
    const env = loadRuntime();
    globalThis.canvas.activeLayer = globalThis.canvas[layer];
    const target = document.createElement("textarea");
    target.dataset.foundryPasteEaterChatRoot = "true";
    document.body.append(target);
    target.focus();
    const files = [new File(["clip"], "clip.webm", {type: "video/webm"})];
    const clipboardData = createDataTransfer({files});
    env.api._clipboardOnPaste({target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()});
    await flush();
    expect(env.dialogInstances).toHaveLength(0);
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(globalThis.game.messages.contents[0].content).toContain("<video");
    expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });
});
