import {describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush, setInputClickBehavior} from "./spec-helpers.js";

describe("FILE07 FILE08 WebM and audio targeting", () => {
  it.each([false, true])("chooses exactly one typed route (explicit audio %s)", explicitAudioContext => {
    const {api} = loadRuntime({mockLocalMedia: true});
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
    const {api} = loadRuntime({mockLocalMedia: true});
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
    const env = loadRuntime({mockLocalMedia: true});
    for (const type of ["audio/amr", "audio/aiff", "audio/webm;codecs=unknown"]) {
      const blob = new File(["x"], "a.mp3", {type});
      await expect(env.api._clipboardResolveAudioResource({blob})).rejects.toThrow("Export");
    }
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    const file = new File(["x"], "a.mp3", {type: "audio/wav"});
    expect(env.api._clipboardCreateAudioUploadFile(file, 5).name).toBe("a-5.wav");
    expect(env.api._clipboardCoerceMediaFile(new File(["x"], "a.mp3", {type: "video/webm"})).name).toBe("a.webm");
  });

  it("keeps competing audio markup out of both video file routes", async () => {
    const {api} = loadRuntime({mockLocalMedia: true});
    const file = new File(["clip"], "clip.webm", {type: "video/webm"});
    const html = '<audio src="https://example.org/clip.webm"></audio>';
    const data = {"text/html": html};
    const transfer = createDataTransfer({items: [{kind: "file", type: file.type, getAsFile: () => file}], data});
    expect(api._clipboardExtractAudioInputFromDataTransfer(transfer)).toBeNull();
    expect(api._clipboardExtractImageInputFromDataTransfer(transfer)).toEqual({blob: file});
    const items = [createClipboardItem({[file.type]: file, ...data})];
    await expect(api._clipboardExtractAudioInput(items)).resolves.toBeNull();
    await expect(api._clipboardExtractImageInput(items)).resolves.toEqual({blob: file});
    expect(api._clipboardExtractAudioInputFromDataTransfer(createDataTransfer({data})).url).toBe("https://example.org/clip.webm");
  });

  it("keeps an audio WebM ahead of an HTML video or PDF link", () => {
    const {api} = loadRuntime({mockLocalMedia: true});
    const file = new File(["clip"], "clip.webm", {type: "audio/webm"});
    for (const html of ['<video src="https://example.org/clip.webm"></video>', '<a href="https://example.org/handout.pdf"></a>']) {
      const transfer = createDataTransfer({files: [file], data: {"text/html": html}});
      expect(api._clipboardExtractPdfInputFromDataTransfer(transfer)).toBeNull();
      expect(api._clipboardExtractImageInputFromDataTransfer(transfer)).toBeNull();
      expect(api._clipboardExtractAudioInputFromDataTransfer(transfer)).toEqual({blob: file});
    }
  });

  it("uses a declared video type before a GIF suffix and keeps compatible aliases", () => {
    const {api} = loadRuntime({mockLocalMedia: true});
    const generic = new File(["clip"], "clip.gif", {type: "application/octet-stream"});
    const file = api._clipboardCoerceMediaFile(generic, {mimeType: "video/mp4"});
    expect(file.name).toBe("clip.mp4");
    expect(file.type).toBe("video/mp4");
    expect(api._clipboardIsGifMedia({blob: new File(["clip"], "clip.gif", {type: "video/mp4"})})).toBe(false);
    expect(api._clipboardCoerceMediaFile(new File(["clip"], "clip.m4v", {type: "video/mp4"})).name).toBe("clip.m4v");
  });

  describe.each(["paste", "drop", "picker"])("CH01 chat %s", method => {
    it.each([
      ["video/webm", "clip.webm", "webm", "video"],
      ["video/mp4", "clip.wav", "mp4", "video"],
      ["video/ogg", "clip.mp3", "ogv", "video"],
      ["image/png", "clip.webm", "png", "img"],
    ])("routes %s named %s once", async (type, name, extension, tag) => {
      const env = loadRuntime({mockLocalMedia: true});
      const target = document.createElement("textarea");
      target.dataset.foundryPasteEaterChatRoot = "true";
      document.body.append(target);
      target.focus();
      const files = [new File(["clip"], name, {type})];
      const data = type === "video/webm" ? {"text/html": '<audio src="https://example.org/clip.webm"></audio>'} : {};
      const transfer = createDataTransfer({files, data});
      const event = {target, preventDefault: vi.fn(), stopPropagation: vi.fn()};
      if (method === "paste") env.api._clipboardOnPaste({...event, currentTarget: document, clipboardData: transfer});
      if (method === "drop") env.api._clipboardOnChatDrop({...event, currentTarget: target, dataTransfer: transfer});
      if (method === "picker") {
        const restore = setInputClickBehavior(input => {
          Object.defineProperty(input, "files", {value: files});
          input.dispatchEvent(new Event("change"));
        });
        try {
          await expect(env.api._clipboardOpenChatUploadPicker()).resolves.toBe(true);
        } finally {
          restore();
        }
      }
      await flush();
      expect(env.dialogInstances).toHaveLength(0);
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      const uploaded = env.MockFilePicker.upload.mock.calls[0][2];
      expect(uploaded.name).toMatch(new RegExp("^clip-\\d+\\." + extension + "$"));
      expect(uploaded.type).toBe(type);
      expect(globalThis.game.messages.contents).toHaveLength(1);
      const content = globalThis.game.messages.contents[0].content;
      expect(content).toContain("<" + tag);
      expect(content).toContain(uploaded.name);
      expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    });
  });

  it.each(["tokens", "sounds"])("CH01 treats video as video on %s", async layer => {
    const env = loadRuntime({mockLocalMedia: true});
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
