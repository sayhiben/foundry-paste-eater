import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const media = (ext, type, input = "source", stem = "photo") => new File([input], stem + "." + ext, {type});
const png = readFileSync("test/assets/test-token.png");

function layered(rle = false) {
  const bytes = Buffer.alloc(46);
  bytes.write("8BPS");
  bytes.writeUInt16BE(1, 4);
  bytes.writeUInt16BE(4, 12);
  bytes.writeUInt32BE(1, 14);
  bytes.writeUInt32BE(2, 18);
  bytes.writeUInt16BE(8, 22);
  bytes.writeUInt16BE(3, 24);
  bytes.writeUInt32BE(6, 34);
  bytes.writeUInt32BE(2, 38);
  bytes.writeInt16BE(-1, 42);
  bytes.writeUInt16BE(Number(rle), 44);
  const pixels = rle ? [0,2,0,2,0,2,0,3,255,75,255,45,255,12,1,128,255] : [75,75,45,45,12,12,128,255];
  return Buffer.concat([bytes, Buffer.from(pixels)]);
}

function box(name, ...chunks) {
  const bytes = Buffer.concat([Buffer.alloc(8), ...chunks]);
  bytes.writeUInt32BE(bytes.length);
  bytes.write(name, 4);
  return bytes;
}

describe("FILE03 FILE04 • phone photos and layered art", () => {
  let env, prepare, choose, choice, bitmap, confirm, encode;
  beforeEach(() => {
    env = loadRuntime();
    onTestFinished(withMockImage());
    onTestFinished(() => vi.unstubAllGlobals());
    prepare = require("../../src/paste/svg").prepareVisualFile;
    const {chooseOneFile, fileChoice} = require("../../src/paste/file-choice");
    choose = files => chooseOneFile(files, files.filter(item => item.input), document);
    choice = file => fileChoice(file, file.type, false);
    bitmap = {width: 4, height: 3, close: vi.fn()};
    vi.stubGlobal("createImageBitmap", vi.fn(async () => bitmap));
    vi.stubGlobal("ImageData", class {constructor(data) { this.data = data; }});
    vi.spyOn(window.HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({drawImage: vi.fn(), putImageData: vi.fn()}));
    encode = vi.spyOn(window.HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation(callback => callback(new Blob([png], {type: "image/png"})));
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm}};
  });
  it("prefers only the compatible still in a phone pair and restores focus on cancel", async () => {
    const still = media("png", "image/png", png);
    const options = [media("heic", "image/heic"), media("MOV", "video/quicktime"), still].map(choice);
    const selected = choose(options);
    expect(selected.input.blob).toBe(still);
    confirm.mockImplementationOnce(async ({content, render}) => {
      const dialog = new EventTarget();
      dialog.element = document.createElement("dialog");
      dialog.element.innerHTML = content;
      const preview = dialog.element.querySelector("img");
      expect(preview.hasAttribute("src")).toBe(false);
      render(new Event("render"), dialog);
      expect(preview.src).toBe(URL.createObjectURL.mock.results.at(-1).value);
      dialog.dispatchEvent(new Event("close"));
      return false;
    });
    expect(await prepare(still)).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(URL.createObjectURL.mock.results.at(-1).value);
    expect(confirm.mock.calls[0][0].content).toContain("Only the still");
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    const pair = require("../../src/storage/photo-formats").photoPair;
    expect(pair([choice(still), choice(media("mp4", "video/mp4", "x", "other"))])).toBeNull();
    expect(pair([choice(still), choice(still)])).toBeNull();
    expect(require("../../src/paste/file-choice").chooseOneFile(options, [], document)).toBeNull();
  });
  it("uses a bounded, locally decoded HEIF still and never relabels the original", async () => {
    const ispe = Buffer.alloc(12);
    ispe.writeUInt32BE(4, 4);
    ispe.writeUInt32BE(3, 8);
    const data = Buffer.concat([box("ftyp", Buffer.from("heic0000")), box("meta", Buffer.alloc(4), box("iprp", box("ipco", box("ispe", ispe))))]);
    const source = media("heif", "image/heif", data);
    expect(choice(source).input.blob).toBe(source);
    const output = await prepare(source);
    expect(globalThis.createImageBitmap).toHaveBeenCalledWith(source, {imageOrientation: "from-image"});
    expect(output).toMatchObject({name: "still.png", type: "image/png", size: png.length});
    expect(require("../../src/storage/artifacts").artifactKind(output)).toBe("derivative");
    globalThis.createImageBitmap.mockRejectedValueOnce(new Error("no codec"));
    await expect(prepare(source)).rejects.toThrow("Export");
    await expect(prepare(source, {allowPrompt: false})).rejects.toThrow("Export");
    await expect(prepare(media("heic", "image/heic", data.subarray(0, -1)))).rejects.toThrow("Export");
    expect(encode).toHaveBeenCalledOnce();
  });
  it("requires a merged PSD, explicit transparency and complete raw or PackBits rows", async () => {
    const {psdComposite} = require("../../src/storage/psd");
    for (const rle of [true, false]) {
      const bytes = layered(rle);
      expect(Array.from(psdComposite(bytes).data)).toEqual([75,45,12,128,75,45,12,255]);
      expect(await prepare(media("psd", "image/vnd.adobe.photoshop", bytes))).toMatchObject({type: "image/png"});
      expect(() => psdComposite(bytes.subarray(0, -1))).toThrow();
      bytes.writeInt16BE(1, 42);
      expect(() => psdComposite(bytes)).toThrow();
    }
    expect(globalThis.createImageBitmap).not.toHaveBeenCalled();
    expect(confirm.mock.calls[0][0].content).toContain("merged artwork");
    await expect(prepare(media("psd", "application/octet-stream", layered()), {allowPrompt: false})).rejects.toThrow("Export");
    encode.mockImplementationOnce(cb => cb(new Blob(["raw"], {type: "image/jpeg"})));
    await expect(prepare(media("psd", "", layered()))).rejects.toThrow("Export");
  });
  it("re-encodes JPEG metadata in display orientation, with no location or motion bytes", async () => {
    const jpg = Buffer.from([255,216,255,225,0,8,69,120,105,102,0,0,255,192,0,8,8,0,4,0,3,1,255,217]);
    const image = media("jpg", "image/jpeg", jpg);
    const still = await prepare(image);
    expect(globalThis.createImageBitmap).toHaveBeenCalledExactlyOnceWith(image, {imageOrientation: "from-image"});
    expect(still.name).toBe("still.png");
    expect(encode.mock.instances[0].width).toBe(0);
    expect(await prepare(media("png", "image/png", png))).toHaveProperty("type", "image/png");
  });
  it("stops before decoding on denied, unsupported, malformed or over-budget sources", async () => {
    expect(choice(media("psd", "image/jpeg")).input).toBeUndefined();
    expect(choice(media("heic", "text/plain")).input).toBeUndefined();
    for (const file of [media("dng", "image/x-adobe-dng"), media("jxl", "image/jxl"), media("heic", "image/heic")]) {
      await expect(prepare(file)).rejects.toThrow("Export");
    }
    const source = media("psd", "", layered());
    const {pickerKind} = require("../../src/storage/picker-files");
    CONST.FILE_CATEGORIES = {IMAGE: {png: "image/png"}};
    CONST.UPLOADABLE_FILE_EXTENSIONS = {png: "image/png"};
    expect(pickerKind(source, {type: "image", extensions: [".png"]})).toBe("media");
    expect(pickerKind(source, {type: "video", extensions: [".mp4"]})).toBeNull();
    await game.settings.set("foundry-paste-eater", "attachment-limits", '{"pixels":1}');
    await expect(prepare(source)).rejects.toThrow("pixel");
    game.user.isGM = false;
    await game.settings.set("core", "permissions", {});
    await expect(prepare(source)).rejects.toThrow("permission");
    expect(encode).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
  });
});
