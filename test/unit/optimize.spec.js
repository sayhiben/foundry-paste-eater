import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const png = readFileSync("test/assets/test-token.png");
const original = () => new File([png], "avatar.png", {type: "image/png"});

describe("ADM03 AR10 AR02 CA07 CT09 JO05 local image optimization", () => {
  let env, optimizeImage, imageSizes, imageProfiles;
  beforeEach(() => {
    env = loadRuntime();
    ({optimizeImage, imageSizes} = require("../../src/storage/optimize"));
    ({imageProfiles} = require("../../src/storage/image-profiles"));
    onTestFinished(() => vi.unstubAllGlobals());
    onTestFinished(withMockImage());
    onTestFinished(() => expect(env.MockFilePicker.upload).not.toHaveBeenCalled());
  });

  function mockCanvas({width = 4000, height = 3000, transparent = true} = {}) {
    const source = {width, height, close: vi.fn()};
    const verified = {close: vi.fn()};
    const context = {
      drawImage: vi.fn(function() { return this.imageSmoothingEnabled; }),
      createImageData: vi.fn((w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)})),
      putImageData: vi.fn(),
      getImageData: vi.fn(() => ({data: [100, 120, 10, transparent ? 0 : 255]})),
    };
    const decode = vi.fn(async (_file, options) => options ? source : verified);
    vi.stubGlobal("createImageBitmap", decode);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function() {
      return {...context, canvas: this,
        set imageSmoothingQuality(level) { context.imageSmoothingQuality = level; },
      };
    });
    const encoder = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function(done) {
      Object.assign(verified, {width: this.width, height: this.height});
      done(new Blob([png], {type: "image/png"}));
    });
    return {source, verified, context, decode, encoder};
  }

  function jpeg(rules) {
    const header = new Uint8Array([255, 216, 255, 192, 0, 8, 8, 0, 80, 0, 100, 1, 2, 3]);
    const raw = JSON.stringify({rules});
    env.api.validateProfile(raw);
    env.settingsValues.set("foundry-paste-eater.upload-rules", raw);
    return new File([header], "photo.jpg", {type: "image/jpeg"});
  }

  const uploadJpeg = rules => env.api._clipboardStoreChatImage(jpeg(rules));

  const convert = {field: "chat", family: "image", mode: "optimize", codecs: ["png"], stripMetadata: true};

  it.each([{format: "png"}, {mime: "image/png"}])("blocks a JPEG converted to a denied %j before writing", async selector => {
    mockCanvas();
    await expect(uploadJpeg([convert, {...selector, mode: "deny"}])).rejects.toMatchObject({clipboardFileRejected: true});
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it.each([
    {format: "jpeg", output: png.length - 1}, {mime: "image/png", output: png.length - 1},
    {format: "png", minWidth: 5000}, {format: "png", source: 10},
    {format: "png", destinations: ["s3"]}, {format: "png", keepOriginal: true},
  ])("keeps both source and output restrictions through conversion %j", async limit => {
    mockCanvas();
    await expect(uploadJpeg([{...convert, stripMetadata: false}, limit])).rejects.toMatchObject({clipboardFileRejected: true});
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
  });

  it.each(["jpeg", "png"])("does not skip %s review when the other format prefers automatic conversion", async format => {
    mockCanvas();
    const confirm = vi.fn().mockResolvedValue(false);
    foundry.applications.api = {DialogV2: {confirm}};
    await expect(uploadJpeg([convert, {field: "chat", format, mode: "review"}])).rejects.toThrow("canceled");
    expect(confirm).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
  });

  it("skips a denied encoder and checks the chosen format's own dimensions and bytes", async () => {
    const {encoder, source, context} = mockCanvas();
    const {prepareUpload, checkPrepared} = require("../../src/storage/upload-policy");
    const blob = jpeg([{...convert, codecs: ["webp", "png"]}, {mime: "image/webp", mode: "deny"},
      {format: "png", edge: 400, output: png.length}, {format: "jpg", edge: 512}]);
    const destination = env.api._clipboardGetUploadDestination();
    const file = await prepareUpload(blob, destination, {field: "chat"});
    expect(file.type).toBe("image/png");
    expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 400, 300);
    expect(encoder).toHaveBeenCalledOnce();
    expect(encoder).toHaveBeenCalledWith(expect.any(Function), "image/png", undefined);
    expect(() => checkPrepared(file, file, destination)).not.toThrow();
    expect(() => checkPrepared(file, new File([file, "x"], file.name, {type: file.type}), destination)).toThrow("output bytes");
  });

  it("provides separate editable examples and fits each without distortion", () => {
    expect(imageProfiles.map(p => [p.field, p.source / 1024 ** 2, p.output / 1024, ...imageSizes(4000, 3000, p)[0]]))
      .toEqual([
        ["avatar", 16, 256, 512, 384], ["portrait", 16, 512, 1024, 768],
        ["token", 16, 512, 1024, 768], ["icon", 8, 96, 256, 192],
        ["card", 24, 2048, 2048, 1536], ["handout", 24, 2048, 2048, 1536],
      ]);
    expect(imageProfiles[0].qualities).not.toBe(imageProfiles[1].qualities);
  });

  it("respects sharp aspect ratios and checks rounded pixels against hard caps", () => {
    expect(imageSizes(4000, 1, {edge: 512})[0]).toEqual([512, 1]);
    expect(imageSizes(400, 300, {pixels: 17})[0]).toEqual([4, 3]);
    expect(() => imageSizes(20, 20, {minWidth: 30})).toThrow("scale");
    expect(() => imageSizes(200, 300, {edge: 250, mode: "retain"})).toThrow("scale");
  });

  it("preserves a compliant original when metadata handling permits it", async () => {
    const blob = original();
    const {encoder} = mockCanvas({width: 32, height: 32});
    await expect(optimizeImage(blob, {mode: "retain", output: blob.size})).resolves.toBe(blob);
    await expect(optimizeImage(blob, {mode: "optimize", minWidth: 32, minHeight: 32})).resolves.toBe(blob);
    await expect(optimizeImage(blob, {mode: "retain", stripMetadata: true})).rejects.toThrow("original");
    expect(encoder).not.toHaveBeenCalled();
  });

  it("does not flatten animation to satisfy a still profile", async () => {
    const blob = new File([readFileSync("test/assets/test-animated.gif")], "a.gif", {type: "image/gif"});
    const {decode} = mockCanvas();
    await expect(optimizeImage(blob, {mode: "optimize"})).resolves.toBe(blob);
    await expect(optimizeImage(blob, imageProfiles[0])).rejects.toThrow("animation");
    expect(decode).not.toHaveBeenCalled();
  });

  it("applies orientation once, fits the rotated pixels and checks a PNG fallback", async () => {
    const blob = original();
    const {source, verified, context, decode, encoder} = mockCanvas({width: 3000, height: 4000});
    const file = await optimizeImage(blob, imageProfiles[0]);
    expect(decode).toHaveBeenNthCalledWith(1, blob, {imageOrientation: "from-image"});
    expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 384, 512);
    expect(context.imageSmoothingQuality).toBe("high");
    expect(encoder.mock.calls.map(call => call[1])).toEqual(["image/webp", "image/png"]);
    expect(file).toMatchObject({type: "image/png", name: "pasted_image.png", size: png.length});
    expect(source.close).toHaveBeenCalledOnce();
    expect(verified.close).toHaveBeenCalledOnce();
  });

  it("uses the oriented image element for the Firefox JPEG Blob failure and revokes its URL", async () => {
    const {decode, source, context} = mockCanvas({width: 80, height: 100});
    const data = new Uint8Array([255, 216, 255, 192, 0, 8, 8, 0, 80, 0, 100, 1, 2, 3]);
    const blob = new File([data], "rotated.jpg", {type: "image/jpeg"});
    const read = vi.fn().mockResolvedValue(undefined);
    Image.prototype.decode = read;
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    decode.mockRejectedValueOnce(new DOMException("Failed", "InvalidStateError")).mockResolvedValueOnce(source);
    await optimizeImage(blob, imageProfiles[0]);
    const image = decode.mock.calls[1][0];
    expect(read.mock.contexts[0]).toBe(image);
    expect(image).toBeInstanceOf(Image);
    expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 80, 100);
    expect(revoke).toHaveBeenCalledWith(image._src);
  });

  it("copies only the configured UTF-8 credit onto the encoded output", async () => {
    const blob = new File([png, "Private EXIF"], "original.png", {type: "image/png"});
    mockCanvas();
    const result = await optimizeImage(blob, {...imageProfiles[0], attribution: "© Artist"});
    const bytes = await require("../../src/storage/media-response").readBytes(result);
    const content = new TextDecoder().decode(bytes);
    expect(content).toContain("iTXtCopyright\0\0\0\0\0© Artist");
    expect(content).not.toContain("Private EXIF");
    expect(content).toContain("IEND");
    expect(bytes.length).toBeGreaterThan(png.length);
  });

  it("retries the selected qualities from the same original, then respects the legibility floor", async () => {
    const {source, context, encoder} = mockCanvas();
    encoder.mockImplementation((done, type) => done(new Blob(["oversize"], {type})));
    const rule = {...imageProfiles[0], minWidth: 480, output: 5, codecs: ["webp"]};
    await expect(optimizeImage(original(), rule)).rejects.toThrow("byte, quality and legibility");
    expect(encoder.mock.calls.map(call => call[2])).toEqual([0.86, 0.8, 0.72, 0.86, 0.8, 0.72]);
    expect(context.drawImage.mock.calls).toEqual([[source, 0, 0, 512, 384], [source, 0, 0, 480, 360]]);
  });

  it("never uses JPEG for alpha or lowers the quality floor to meet a cap", async () => {
    const {encoder} = mockCanvas();
    const options = {...imageProfiles[0], codecs: ["jpeg", "webp"], quality: 0.99};
    await expect(optimizeImage(original(), options)).rejects.toThrow("quality");
    expect(encoder).not.toHaveBeenCalled();
  });

  it("offers JPEG when opaque but refuses mislabeled bytes and unavailable encoders", async () => {
    const {encoder} = mockCanvas({transparent: false});
    const rule = {...imageProfiles[0], codecs: ["jpeg"]};
    encoder.mockImplementationOnce((done, type) => done(new Blob([png], {type})));
    await expect(optimizeImage(original(), rule)).rejects.toMatchObject({clipboardFileRejected: true});
    expect(encoder).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.86);
    encoder.mockImplementation(done => done(null));
    await expect(optimizeImage(original(), rule)).rejects.toThrow("quality");
  });

  it("refuses changed dimensions and alpha, with no fallback to the original", async () => {
    const {context, decode, source} = mockCanvas();
    decode.mockImplementation(async (_file, options) => options ? source : {width: 1, height: 1, close: vi.fn()});
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("quality");
    decode.mockImplementation(async () => source);
    context.getImageData.mockReturnValueOnce({data: [1, 2, 3, 255]});
    await expect(optimizeImage(original(), {stripMetadata: true, scale: "none"})).rejects.toThrow("quality");
  });

  it("respects host format and byte limits as well as local memory bounds", async () => {
    const {encoder} = mockCanvas();
    const opt = caps => env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify(caps));
    opt({source: png.length - 1});
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("source bytes");
    opt({memory: 48000000});
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("memory");
    opt({});
    CONST.UPLOADABLE_FILE_EXTENSIONS = ["gif"];
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("quality");
    expect(encoder).not.toHaveBeenCalled();
    CONST.UPLOADABLE_FILE_EXTENSIONS = ["png"];
    opt({stored: png.length - 1});
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("quality");
    expect(encoder).toHaveBeenCalledTimes(4);
  });

  describe("ADM04 SC01 SC03 CA04 grid and sprite rules", () => {
    const sprite = {mode: "optimize", scale: "up", maxScale: 2, pixelArt: true, minWidth: 32};

    it("resolves portrait, panorama, pixel-count and no-scaling bounds", () => {
      expect(imageSizes(6000, 3000, {edge: 4096})[0]).toEqual([4096, 2048]);
      expect(imageSizes(3000, 6000, {pixels: 8000000})[0]).toEqual([2000, 4000]);
      expect(imageSizes(800, 400, {scale: "none"})).toEqual([[800, 400]]);
      expect(imageSizes(16, 16, {...sprite, minWidth: 20})).toEqual([[32, 32]]);
      expect(imageSizes(16, 16, {...sprite, pixelArt: false, minWidth: 20})).toEqual([[20, 20]]);
      expect(imageSizes(16, 16, {...sprite, minWidth: 8})).toEqual([[16, 16]]);
      expect(imageSizes(16, 16, {...sprite, scale: "both"})).toEqual([[32, 32]]);
    });

    it.each([
      {minWidth: 32}, {minWidth: 32, maxScale: 2}, {minWidth: 32, scale: "up"},
      {...sprite, mode: "retain"}, {...sprite, minWidth: 33}, {...sprite, minWidth: 48},
      {...sprite, edge: 31}, {...sprite, pixels: 1023}, {scale: "up", edge: 8}, {pixelArt: true, edge: 8},
    ])("does not weaken a conflicting size or direction restriction %j", rule => {
      expect(() => imageSizes(16, 16, rule)).toThrow("scale");
    });

    it("applies an encoded format's grid floor to the receiving map", async () => {
      const {prepareUpload} = require("../../src/storage/upload-policy");
      const {encoder} = mockCanvas();
      const file = jpeg([{...convert, field: "map"}, {format: "png", edge: 640, minGrid: 64}]);
      const destination = env.api._clipboardGetUploadDestination();
      const prepare = columns => prepareUpload(file, destination, {field: "map", grid: {columns, rows: 6}});
      await expect(prepare(11)).rejects.toThrow("No encoded format");
      expect(encoder).not.toHaveBeenCalled();
      await expect(prepare(10)).resolves.toMatchObject({type: "image/png"});
    });

    it("requires both grid extents and rejects a map whose grid or labels would become too small", async () => {
      const {gridBounds} = require("../../src/storage/optimize");
      const rule = {minGrid: 64, minHeight: 1200, edge: 2048};
      const grid = {columns: 32, rows: 16.1};
      const resolved = gridBounds(rule, grid);
      expect(resolved).toMatchObject({minWidth: 2048, minHeight: 1200});
      expect(imageSizes(8192, 4800, resolved)).toEqual([[2048, 1200]]);
      expect(() => imageSizes(8192, 4096, resolved)).toThrow("legibility");
      expect(() => gridBounds(rule, {columns: 10})).toThrow("grid");
      await expect(optimizeImage(original(), {minGrid: 10})).rejects.toThrow("grid");
      const {encoder} = mockCanvas({width: 1600, height: 900});
      await expect(optimizeImage(original(), rule, {grid})).rejects.toThrow("scale");
      expect(encoder).not.toHaveBeenCalled();
    });

    it("uses nearest-neighbor integer enlargement and a verified PNG for pixel art", async () => {
      const {source, context, encoder} = mockCanvas({width: 16, height: 16});
      const result = await optimizeImage(original(), {...sprite, codecs: ["webp", "png"]});
      expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0, 32, 32);
      expect(context.drawImage.mock.results[0].value).toBe(false);
      expect(encoder).toHaveBeenCalledOnce();
      expect(result.type).toBe("image/png");
    });

    it("does not accept a supposedly lossless image with changed color samples", async () => {
      const {context} = mockCanvas({width: 16, height: 16, transparent: false});
      context.getImageData.mockReturnValueOnce({data: [128, 120, 10, 255]});
      await expect(optimizeImage(original(), {...sprite, pixelArt: false, lossless: true, minWidth: 16,
        stripMetadata: true})).rejects.toThrow("quality");
    });

    it("performs bounded bicubic enlargement using premultiplied colors", async () => {
      const {enlargeBicubic} = require("../../src/storage/enlarge");
      const controller = new AbortController();
      const colors = [255, 0, 0, 255, 0, 0, 255, 0];
      const output = {width: 4, height: 65, data: new Uint8ClampedArray(4 * 65 * 4)};
      await enlargeBicubic(colors, 2, 1, output, controller.signal);
      const row = [255, 0, 0, 255, 255, 0, 0, 203, 255, 0, 0, 52, 0, 0, 0, 0];
      expect(Array.from(output.data.slice(0, 16))).toEqual(row);
      expect(Array.from(output.data.slice(-16))).toEqual(row);
      controller.abort();
      await expect(enlargeBicubic(colors, 2, 1, output, controller.signal)).rejects.toThrow();
      const {context} = mockCanvas({width: 1, height: 1, transparent: false});
      await optimizeImage(original(), {scale: "up", maxScale: 2, minHeight: 2});
      expect(context.putImageData).toHaveBeenCalledWith(expect.objectContaining({width: 2, height: 2}), 0, 0);
    });
  });

  it("stops on browser failure or cancellation and releases the decoder", async () => {
    const {decode, encoder, source} = mockCanvas();
    decode.mockRejectedValueOnce(new Error("memory failure"));
    await expect(optimizeImage(original(), imageProfiles[0])).rejects.toThrow("locally");
    const controller = new AbortController();
    encoder.mockImplementationOnce(done => {
      controller.abort();
      done(null);
    });
    await expect(optimizeImage(original(), imageProfiles[0], {signal: controller.signal})).rejects.toThrow("canceled");
    expect(source.close).toHaveBeenCalledOnce();
    expect(encoder).toHaveBeenCalledOnce();
  });
});
