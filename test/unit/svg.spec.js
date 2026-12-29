import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const SVG = "image/svg+xml";
const root = '<svg xmlns="http://www.w3.org/2000/svg"';
const portrait = root + ' viewBox="0 0 50 100"><rect width="40" height="80" fill="red"/></svg>';
const svg = text => new File([text], "image.svg", {type: SVG});
const setting = "foundry-paste-eater.svg-upload-mode";

describe("FILE06 · CA04, CA09, SC01 and ED01", () => {
  let env;
  beforeEach(() => {
    env = loadRuntime();
    onTestFinished(withMockImage({width: 50, height: 100}));
  });

  function noWrites() {
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  }

  it.each([
    root + ' width="0" height="12"/>',
    root + ' width="12" height="12" viewBox="0 0 nope 12"/>',
    root + ' viewBox="0 0 120pt 120"/>',
    root + ' viewBox="0 0 1 -1"/>',
    root + ' viewBox="0 0 5000 5000"/>',
    root + ' viewBox="0 0 1 8193"/>',
    root + ' width="24" height="24" style="width: 99999px"/>',
    root + ' width="24" height="24"><image href="https://example.org/path"/></svg>',
    root + ' width="24" height="24"><script/></svg>',
    root + ' width="24" height="24"><use href="#recursive"/></svg>',
    root + ' width="24" height="24"><rect fill="url(https://example.org/img)"/></svg>',
    root + ' width="24" height="24"><rect style="fill: red"/></svg>',
    root + ' width="24" height="24"><rect fill="url(#foo) red"/></svg>',
    root + ' width="24" height="24"><rect onload="example"/></svg>',
    '<svg width="12" height="12"/>',
    '<?xml-stylesheet href="https://example.org/x"?>' + portrait,
    '<!DOCTYPE svg>' + portrait,
    "\u001f\u008b",
  ])("declines unsupported SVG before allocating an image (%#)", async text => {
    await expect(env.api._clipboardHandleImageBlob(svg(text))).rejects.toMatchObject({clipboardFileRejected: true});
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    noWrites();
  });

  it("bounds bytes, nodes, path lengths and nesting", async () => {
    for (const body of [" ".repeat(2 ** 21), "<g/>".repeat(4097), '<path d="' + "M0 0 ".repeat(53000) + '"/>',
      "<g>".repeat(49) + "</g>".repeat(49)]) {
      const file = svg(root + ' viewBox="0 0 10 10">' + body + "</svg>");
      await expect(env.api._clipboardPostChatImage(file)).rejects.toMatchObject({clipboardFileRejected: true});
    }
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    noWrites();
  });

  it.each(["test-token.svg", "test-panorama.svg", "test-portrait.svg"])("retains %s as a vector", async filename => {
    const file = svg(readFileSync("test/assets/" + filename));
    await expect(env.api._clipboardPostChatImage(file)).resolves.toBe(true);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe(SVG);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("keeps viewBox-only SVG bytes intact in chat and the picker when required", async () => {
    env.settingsValues.set(setting, "svg");
    env.settingsValues.set("foundry-paste-eater.upload-rules", JSON.stringify({
      rules: [{field: "chat", keepOriginal: true}, {field: "picker", keepOriginal: true}],
    }));
    const source = svg(portrait);
    const {preparePickerFile} = require("../../src/storage/picker-files.js");
    const {readBytes} = require("../../src/storage/media-response.js");
    const picker = await preparePickerFile(source, "media", env.api._clipboardGetUploadDestination());
    await env.api._clipboardStoreChatImage(source);
    const uploaded = env.MockFilePicker.upload.mock.calls[0][2];
    for (const result of [uploaded, picker]) {
      expect(await readBytes(result)).toEqual(await readBytes(source));
    }
    await expect(env.api._clipboardStoreChatImage(svg(root + ' viewBox="0 0 4 4"><script/></svg>')))
      .rejects.toMatchObject({clipboardFileRejected: true});
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("reviews the final SVG size when dimension normalization is allowed", async () => {
    env.settingsValues.set(setting, "svg");
    env.settingsValues.set("foundry-paste-eater.upload-rules", JSON.stringify({
      rules: [{field: "chat", mode: "review"}],
    }));
    const confirm = vi.fn().mockResolvedValue(true);
    foundry.applications.api = {DialogV2: {confirm}};
    await env.api._clipboardStoreChatImage(svg(portrait));
    const uploaded = env.MockFilePicker.upload.mock.calls[0][2];
    expect(uploaded.size).toBeGreaterThan(svg(portrait).size);
    expect(confirm.mock.calls[0][0].content).toContain(uploaded.size + " bytes out");
  });

  it("checks source bytes on download before any image and suppresses fallback Notes", async () => {
    globalThis.fetch.mockResolvedValueOnce({
      ok: true, status: 200, headers: new Headers({"content-type": SVG}),
      body: new Response(root + ' width="24" height="24"><foreignObject/></svg>').body,
    });
    await expect(env.api._clipboardHandleImageInputWithTextFallback({url: "https://example.org/map.svg"}))
      .rejects.toMatchObject({clipboardFileRejected: true});
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    noWrites();
  });

  it("never stages an unverifiable SVG URL in an image field", async () => {
    const app = document.createElement("section");
    app.dataset.appid = "actor-app";
    app.innerHTML = '<input type="text" name="img" value="old.png">';
    document.body.append(app);
    ui.windows["actor-app"] = {object: {documentName: "Actor"}};
    const field = app.firstElementChild;
    field.focus();
    globalThis.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(env.api._clipboardHandleArtFieldImageInput({url: "https://example.org/map.svg"}, field))
      .rejects.toThrow();
    expect(field.value).toBe("old.png");
    noWrites();
  });

  it("respects disabled SVG and constrained upload extensions", async () => {
    env.settingsValues.set(setting, "disabled");
    await expect(env.api._clipboardPostChatImage(svg(portrait))).rejects.toThrow("disabled");
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    env.settingsValues.set(setting, "svg");
    globalThis.CONST.UPLOADABLE_FILE_EXTENSIONS = {png: "image/png"};
    await expect(env.api._clipboardPostChatImage(svg(portrait))).rejects.toThrow("unavailable");
    await expect(env.api._clipboardUploadBlob(svg(portrait), {source: "data", target: "folder"})).rejects.toThrow("unavailable");
    noWrites();
  });

  it.each(["cancel", "close", "change", "svg", "png"])("handles an explicit format choice once (%s)", async action => {
    env.settingsValues.set(setting, "ask");
    const file = new File([portrait], "map.svg", {type: "image/svg+xml;charset=utf-8"});
    const pending = env.api._clipboardPostChatImage(file);
    await vi.waitFor(() => expect(env.dialogInstances).toHaveLength(1));
    noWrites();
    const dialog = env.dialogInstances[0].data;
    if (action === "change") env.settingsValues.set(setting, "disabled");
    const drawImage = vi.fn();
    const create = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(tag => tag === "canvas" ? {
      getContext: () => ({drawImage}),
      toBlob: done => done(new Blob([readFileSync("test/assets/test-token.png")], {type: "image/png"})),
    } : create(tag));
    if (action !== "close") dialog.buttons[action === "change" ? "svg" : action].callback();
    dialog.close();
    if (action === "change") await expect(pending).rejects.toThrow("unavailable");
    else await expect(pending).resolves.toBe(["svg", "png"].includes(action));
    if (!["svg", "png"].includes(action)) {
      noWrites();
      return;
    }
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe(action === "svg" ? SVG : "image/png");
    if (action === "png") expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 50, 100);
  });

  it("checks actual dimensions before allocating a conversion buffer", async () => {
    env.settingsValues.set(setting, "png");
    onTestFinished(withMockImage({width: 5000, height: 6000}));
    await expect(env.api._clipboardPostChatImage(svg(portrait))).rejects.toThrow("raster size limit");
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
    noWrites();
  });
});
