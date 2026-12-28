import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, withMockImage, withMockVideo} from "./spec-helpers.js";

describe("FS01 FS03 FS04 FS07 · FILE02 FILE14 FILE16 · File Picker uploads", () => {
  let env, app, grid, form, upload;
  const categories = {
    IMAGE: {png: "image/png"}, VIDEO: {webm: "video/webm"}, AUDIO: {wav: "audio/wav", webm: "audio/webm"},
    TEXT: {pdf: "application/pdf", csv: "text/csv", json: "application/json", xml: "application/xml", txt: "text/plain"},
    GRAPHICS: {glb: "model/gltf-binary", obj: "model/obj"},
    TEXTURE: {ktx2: "image/ktx2"}, FONT: {woff2: "font/woff2"},
  };
  const file = (ext, content, type = CONST.UPLOADABLE_FILE_EXTENSIONS[ext]) => new File([content], "same." + ext, {type});
  const csv = () => file("csv", "a,b\n1,2");

  beforeEach(() => {
    env = loadRuntime();
    env.onceHandlers.init();
    CONST.FILE_CATEGORIES = categories;
    CONST.UPLOADABLE_FILE_EXTENSIONS = Object.assign({}, ...Object.values(categories), categories.VIDEO);
    upload = env.MockFilePicker.upload;
    form = document.createElement("form");
    form.innerHTML = '<input name="target" value="My assets"><input name="file"><input type="file" name="upload">' +
      '<select name="bucket"><option>art</option></select><section data-files><li data-file></li></section>';
    document.body.append(form);
    grid = form.querySelector("section");
    app = new env.MockFilePicker({
      element: form, rendered: true, canUpload: true, activeSource: "data", type: "text",
      target: "My%20assets", source: {}, result: {target: "My%20assets"},
      extensions: Object.keys(CONST.UPLOADABLE_FILE_EXTENSIONS).map(key => "." + key),
      callback: vi.fn(),
      browse: vi.fn(async () => {
        form.elements.file.value = app.request;
        form.querySelector("li").dataset.path = app.request;
      }),
    });
    env.onHandlers.renderFilePicker(app);
    expect(grid.tabIndex).toBe(0);
    grid.focus();
    onTestFinished(() => vi.unstubAllGlobals());
  });

  function paste(files, target = grid, extra = {}) {
    const event = {target, preventDefault: vi.fn(), stopPropagation: vi.fn(),
      clipboardData: createDataTransfer({files}), ...extra};
    return env.api._clipboardOnPaste(event);
  }

  it("preserves a native picker exception", () => {
    env.settingsValues.set("foundry-paste-eater.paste-rules", '{"picker.text":"native"}');
    const preventDefault = vi.fn();
    paste([csv()], grid, {preventDefault});
    expect(preventDefault).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
  });

  it("uploads matching bytes once per gesture, selects and keeps edits staged", async () => {
    const png = file("png", "wrong filter");
    for (let i = 0; i < 2; i++) await expect(paste([png, csv()])).resolves.toBe(true);
    expect(upload).toHaveBeenCalledTimes(2);
    const names = upload.mock.calls.map(([source, target, output, options]) => {
      expect({source, target, options}).toEqual({source: "data", target: "My assets", options: {}});
      expect(output.name).toMatch(/^paste-[a-f0-9]{24}\.csv$/);
      expect(output.size).toBe(csv().size);
      return output.name;
    });
    expect(names[0]).not.toBe(names[1]);
    expect(form.elements.file.value).toBe("My assets/" + names[1]);
    expect(form.querySelector("li").classList.contains("picked")).toBe(true);
    expect(app.browse).toHaveBeenCalledWith("My assets");
    expect(app.callback).not.toHaveBeenCalled();
    expect(env.MockFilePicker.createDirectory).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each([
    ["image", "png", "token"], ["video", "webm", "video"], ["audio", "wav", "audio"], ["text", "pdf", "document"],
  ])("filters and checks an actual %s container before upload", async (type, ext, asset) => {
    onTestFinished(withMockImage());
    onTestFinished(withMockVideo(type === "audio" ? {width: 0, height: 0} : {width: 32, height: 16}));
    const input = file(ext, readFileSync("test/assets/test-" + asset + "." + ext));
    app.type = type;
    await expect(paste([input])).resolves.toBe(true);
    expect(upload).toHaveBeenCalledOnce();
    app.type = type === "image" ? "video" : "image";
    await expect(paste([input])).resolves.toBe(false);
    expect(upload).toHaveBeenCalledOnce();
  });

  it("checks a compressed texture with the client decoder and the matching picker", async () => {
    app.type = "texture";
    const header = new Uint8Array(128);
    header.set([171,75,84,88,32,50,48,187,13,10,26,10]);
    header[20] = 16;
    header[24] = 8;
    header[36] = header[40] = 1;
    foundry.canvas = {KTX2Parser: {parse: vi.fn(async () => ({width: 16, height: 8, destroy: vi.fn()}))}};
    await expect(paste([file("ktx2", header)])).resolves.toBe(true);
    expect(upload.mock.calls[0][2].name).toMatch(/\.ktx2$/);
    app.type = "any";
    await expect(paste([file("ktx2", header)])).resolves.toBe(false);
  });

  it("loads a WOFF2 in isolation and rejects false or undecodable fonts", async () => {
    const load = vi.fn(async () => true);
    vi.stubGlobal("FontFace", class { load = load; });
    app.type = "font";
    const data = Uint8Array.of(119,79,70,50,0,0,0,0,0,0,0,20,0,0,0,0,0,0,0,32);
    await expect(paste([file("woff2", data)])).resolves.toBe(true);
    load.mockRejectedValueOnce(new Error("invalid"));
    await expect(paste([file("woff2", data)])).resolves.toBe(false);
    await expect(paste([file("woff2", "bad")])).resolves.toBe(false);
    expect(upload).toHaveBeenCalledOnce();
  });

  it("only stores self-contained graphics without fetching model resources", async () => {
    app.type = "graphics";
    function glb(info) {
      const json = JSON.stringify({asset: {version: "2.0"}, ...info});
      const size = Math.ceil(json.length / 4) * 4;
      const header = Uint32Array.of(0x46546c67, 2, size + 32, size, 0x4e4f534a);
      return new Blob([header, json.padEnd(size), Uint32Array.of(4, 0x004e4942, 0)]);
    }
    await expect(paste([file("glb", glb({buffers: [{byteLength: 4}]}))])).resolves.toBe(true);
    await expect(paste([file("glb", glb({images: [{uri: "https://example.org"}]}))])).resolves.toBe(false);
    await expect(paste([file("glb", glb({asset: {version: "1.0"}}))])).resolves.toBe(false);
    await expect(paste([file("glb", new Uint8Array(32))])).resolves.toBe(false);
    await expect(paste([file("obj", "mtllib external.mtl\nv 1 2 3\nf 1 2 3")])).resolves.toBe(false);
    expect(upload).toHaveBeenCalledOnce();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("restricts text files to readable data and never runs imports", async () => {
    await expect(paste([file("json", '{"key":1}')])).resolves.toBe(true);
    await expect(paste([file("xml", "<data/>")])).resolves.toBe(true);
    for (const input of [file("json", "{"), file("xml", "<broken>"), file("xml", "<script/>"),
      file("txt", "x\0y"), file("csv", "a,b", "text/html"), file("csv", ""), file("js", "x()")]) {
      await expect(paste([input])).resolves.toBe(false);
    }
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("respects the selected bucket and refuses a stale destination, lifecycle or filter", async () => {
    app.activeSource = "s3";
    app.source.bucket = "art";
    await expect(paste([], grid, {clipboardData: createDataTransfer({
      items: [{kind: "file", getAsFile: csv}],
    })})).resolves.toBe(true);
    expect(upload.mock.calls[0][0]).toBe("s3");
    expect(upload.mock.calls[0][3]).toEqual({bucket: "art"});
    for (const invalidate of [
      () => app.source.bucket = "different",
      () => app.result = {...app.result},
      () => app.extensions = [".pdf"],
      () => app.canUpload = false,
      () => app.rendered = false,
      () => form.click(),
      () => grid.remove(),
    ]) {
      const pending = paste([csv()]);
      invalidate();
      await expect(pending).resolves.toBe(false);
      app.source.bucket = "art";
      app.extensions = [".csv"];
      app.canUpload = app.rendered = true;
    }
    expect(upload).toHaveBeenCalledOnce();
  });

  it("keeps unrelated controls, folder mode, protected sources and denied roles native", () => {
    const preventDefault = vi.fn();
    const input = form.elements.target;
    input.focus();
    paste([csv()], input, {preventDefault});
    grid.focus();
    paste([], grid, {preventDefault, clipboardData: createDataTransfer({data: {"text/plain": "C:\\file.csv"}})});
    paste([csv()], grid, {preventDefault, shiftKey: true});
    for (const changes of [{type: "folder"}, {canUpload: false}, {activeSource: "public"},
      {target: "%", result: {target: "%"}}, {target: "old", result: {target: "old"}}, {options: {allowUpload: false}}]) {
      const before = {...app};
      Object.assign(app, changes);
      paste([csv()], grid, {preventDefault});
      Object.assign(app, before);
    }
    app.options = {};
    game.user.isGM = false;
    game.user.role = 1;
    env.settingsValues.set("core.permissions", {FILES_BROWSE: [1], FILES_UPLOAD: []});
    paste([csv()], grid, {preventDefault});
    expect(preventDefault).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
  });

  it("never retries elsewhere or changes another selection after a failed or late write", async () => {
    upload.mockResolvedValueOnce({error: "denied"});
    await expect(paste([csv()])).resolves.toBe(false);
    upload.mockImplementationOnce(async () => {
      form.elements.file.value = "other";
      return {path: "original"};
    });
    await expect(paste([csv()])).resolves.toBe(false);
    expect(form.elements.file.value).toBe("other");
    expect(app.browse).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledTimes(2);
    await game.settings.set("foundry-paste-eater", "attachment-limits", '{"output":1}');
    await expect(paste([csv()])).resolves.toBe(false);
    expect(upload).toHaveBeenCalledTimes(2);
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("output bytes"));
  });
});
