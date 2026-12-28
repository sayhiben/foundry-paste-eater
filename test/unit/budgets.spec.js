import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {downloadFixture} from "./download-fixtures.js";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush, withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const url = "https://media.example.test/map.png";
const png = readFileSync("test/assets/test-token.png");
const file = () => new File([png], "map.png", {type: "image/png"});

describe("ADM02 WI04 WI05 FS01 CH01 attachment budgets", () => {
  let env, budgets, preflight;
  beforeEach(() => {
    env = loadRuntime();
    budgets = require("../../src/storage/budgets.js");
    preflight = require("../../src/storage/preflight.js");
  });
  function set(value) {
    env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify(value));
  }
  function noWrites() {
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  }

  it.each([
    ["source", n => budgets.checkBatch([{size: n}])],
    ["input", n => budgets.checkBatch([{size: 2}, {size: n - 2}])],
    ["files", n => budgets.checkBatch([], n)],
    ["stored", n => budgets.checkOutput({size: n - 2}, {size: 2})],
    ["output", n => budgets.checkOutput({size: n})],
    ["edge", n => budgets.checkDimensions(1, n)],
    ["pixels", n => budgets.checkDimensions(n, 1)],
    ["framePixels", n => budgets.checkDimensions(1, 1, n)],
    ["seconds", n => budgets.checkDuration(n)],
  ])("admits values through the %s cap", (key, run) => {
    set({[key]: 10});
    run(9);
    run(10);
    expect(() => run(11)).toThrow("limit");
  });

  it("counts both RGBA buffers and refuses invalid policy", () => {
    const memory = 4096 * 4096 * 8;
    set({memory: memory - 1});
    expect(() => budgets.checkDimensions(4096, 4096)).toThrow("working memory");
    set({memory});
    budgets.checkDimensions(4096, 4096);
    for (const value of ["{", "null", "[]", '{"other":1}', '{"source":0}', '{"pages":1.5}']) {
      env.settingsValues.set("foundry-paste-eater.attachment-limits", value);
      expect(() => budgets.limits()).toThrow("Attachment limits");
    }
  });

  it("validates page limits locally and destroys the parser task", async () => {
    set({pages: 3});
    await expect(preflight.checkPdfPages(file())).rejects.toThrow("without a PDF reader");
    const destroy = vi.fn();
    vi.stubGlobal("pdfjsLib", {getDocument: ({data}) => ({promise: Promise.resolve({numPages: data}), destroy})});
    onTestFinished(() => vi.unstubAllGlobals());
    for (const count of [2, 3]) await preflight.checkPdfPages(file(), () => count);
    await expect(preflight.checkPdfPages(file(), () => 4)).rejects.toThrow("PDF pages");
    expect(destroy).toHaveBeenCalledTimes(3);
  });

  it("stops an oversized batch from a Player before a dialog or writes", async () => {
    Object.assign(game.user, {isGM: false, role: 1});
    set({files: 1});
    const dataTransfer = createDataTransfer({files: [file()], items: [
      {kind: "file", getAsFile: file}, {kind: "file", getAsFile: file},
    ]});
    const event = {clipboardData: dataTransfer, dataTransfer, target: document.activeElement,
      currentTarget: document.activeElement, preventDefault: vi.fn(), stopPropagation: vi.fn()};
    env.api._clipboardOnPaste({...event, currentTarget: document});
    env.api._clipboardOnChatDrop(event);
    await flush();
    expect(ui.notifications.warn).toHaveBeenCalledTimes(2);
    expect(document.querySelector("dialog")).toBeNull();
    noWrites();
  });

  it("counts alternate MIME representations and inline data before use", async () => {
    set({input: png.length});
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({
      "text/plain": Object.assign(new Blob(["a"]), {text: async () => "a"}), "image/png": file(),
    })]);
    await expect(env.api._clipboardReadSceneInput()).rejects.toThrow("combined input");
    set({source: 5});
    expect(budgets.allowTransfer(createDataTransfer({data: {"text/html": '<img src="data:image/png;base64,ABCD">'}}))).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    noWrites();
  });

  function clipboardText(type, text) {
    return Object.assign(new Blob([text], {type}), {text: async () => text});
  }

  it.each([-1, 0])("shares the scene input cap between clipboard HTML and a PNG download (delta %i)", async delta => {
    onTestFinished(withMockImage());
    const html = clipboardText("text/html", '<img src="' + url + '">');
    const item = createClipboardItem({"text/html": html});
    navigator.clipboard.read.mockResolvedValueOnce([item]);
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    set({input: html.size + png.length + delta});
    const result = env.api._clipboardReadAndPasteImage();
    if (delta < 0) {
      await expect(result).rejects.toThrow("combined input");
      noWrites();
      expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    } else {
      await expect(result).resolves.toBe(true);
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Tile", expect.any(Array));
    }
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    expect(item.getType).toHaveBeenCalledOnce();
  });

  it.each([-1, 0])("counts an alternate raster once alongside its HTML and the selected GIF (delta %i)", async delta => {
    onTestFinished(withMockImage());
    const html = clipboardText("text/html", '<img src="https://media.example.test/map.gif">');
    const item = createClipboardItem({"text/html": html, "image/png": file()});
    const gif = readFileSync("test/assets/test-animated.gif");
    set({input: html.size + png.length + gif.length + delta});
    navigator.clipboard.read.mockResolvedValueOnce([item]);
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-animated.gif", "image/gif"));
    const result = env.api._clipboardReadAndPasteImage({handleImageBlob: blob => blob.type});
    if (delta < 0) await expect(result).rejects.toThrow("combined input");
    else await expect(result).resolves.toBe("image/gif");
    expect(item.getType).toHaveBeenCalledTimes(2);
    noWrites();
  });

  it.each([
    ["pdf", "_clipboardResolvePdfInputBlob"],
    ["wav", "_clipboardResolveAudioInputBlob"],
  ])("includes later clipboard items in the selected %s download budget", async (ext, resolve) => {
    const first = clipboardText("text/plain", "https://media.example.test/map." + ext);
    const second = clipboardText("text/plain", url);
    navigator.clipboard.read.mockResolvedValueOnce([first, second].map(blob => createClipboardItem({"text/plain": blob})));
    const {choices} = await env.api._clipboardReadSceneInput();
    expect(choices).toHaveLength(2);
    set({input: first.size + second.size + 9});
    globalThis.fetch.mockResolvedValueOnce({ok: true, headers: new Headers({"content-length": "10"})});
    await expect(env.api[resolve](choices[0].input)).rejects.toThrow("combined input");
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    noWrites();
  });

  it("checks image headers before decode and the final artifact before folders", async () => {
    set({pixels: 1});
    await expect(env.api._clipboardPostChatImage(file())).rejects.toThrow("pixel count");
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    onTestFinished(withMockImage());
    set({source: png.length, output: png.length - 1});
    await expect(env.api._clipboardPostChatImage(file())).rejects.toThrow("output bytes");
    noWrites();
    set({output: png.length});
    await env.api._clipboardPostChatImage(file());
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("counts real GIF frames, PNG animation metadata and refuses malformed containers", () => {
    const gif = readFileSync("test/assets/test-animated.gif");
    expect(preflight.rasterHeader(gif, "image/gif")[2]).toBeGreaterThan(1);
    expect(() => preflight.rasterHeader(gif.subarray(0, 15), "image/gif")).toThrow("GIF");
    const bytes = Buffer.alloc(48);
    bytes.write("acTL", 12);
    bytes.writeUInt32BE(8, 16);
    bytes.writeUInt32BE(7, 20);
    expect(preflight.rasterHeader(bytes, "image/apng")).toEqual([8, 7, 8]);
    expect(() => budgets.checkDimensions(0, 1)).toThrow("dimensions");
    expect(() => preflight.rasterHeader(bytes.subarray(0, 4), "image/tiff")).toThrow("dimensions");
    bytes.writeUInt16LE(2, 4);
    expect(preflight.rasterHeader(bytes, "image/x-icon")).toEqual([256, 256, 2]);
    bytes.writeInt32LE(15, 18);
    bytes.writeInt32LE(-8, 22);
    expect(preflight.rasterHeader(bytes, "image/bmp")).toEqual([15, 8]);
    const jpeg = Uint8Array.of(255, 216, 255, 224, 0, 2, 255, 255, 192, 0, 8, 8, 0, 7, 0, 8, 1);
    expect(preflight.rasterHeader(jpeg, "image/jpeg")).toEqual([8, 7]);
    const avif = Buffer.alloc(36);
    avif.write("ispe", 12);
    avif.writeUInt32BE(30, 20);
    avif.writeUInt32BE(50, 24);
    expect(preflight.rasterHeader(avif, "image/avif")).toEqual([30, 50]);
  });

  it("reads simple, lossless and animated WebP bounds", () => {
    const data = Buffer.alloc(46);
    data.write("VP8X", 12);
    data.writeUInt32LE(10, 16);
    data[20] = 2;
    data[24] = 31;
    data[27] = 15;
    data.write("ANMF", 30);
    data.write("ANMF", 38);
    expect(preflight.rasterHeader(data, "image/webp")).toEqual([32, 16, 2]);
    data.write("VP8L", 12);
    data.writeUInt32LE(31 + (15 << 14), 21);
    expect(preflight.rasterHeader(data, "image/webp")).toEqual([32, 16]);
    data.write("VP8 ", 12);
    data.writeUInt16LE(32, 26);
    data.writeUInt16LE(16, 28);
    expect(preflight.rasterHeader(data, "image/webp")).toEqual([32, 16]);
  });

  it.each([0, 1, -1])("checks declared and actual stream bytes with delta %i", async delta => {
    onTestFinished(withMockImage());
    set({network: png.length + delta});
    const chunks = [png.subarray(0, 12), png.subarray(12)];
    const releaseLock = vi.fn();
    globalThis.fetch.mockResolvedValueOnce({
      ok: true, headers: new Headers(delta ? {"content-length": "1"} : {}),
      body: {getReader: () => ({read: async () => chunks.length ? {value: chunks.shift()} : {done: true}, releaseLock})},
    });
    const result = env.api._clipboardFetchImageUrl(url);
    if (delta < 0) await expect(result).rejects.toThrow("download limit");
    else await expect(result).resolves.toMatchObject({size: png.length});
    expect(releaseLock).toHaveBeenCalledOnce();
    noWrites();
  });

  it.each(["timeout", "cancel"])("aborts a stalled body on %s without retry or embed", async reason => {
    set({timeoutMs: reason === "timeout" ? 30 : 5000});
    const controller = new AbortController();
    const cancel = vi.fn().mockRejectedValue(new Error("already closed"));
    const read = vi.fn(() => new Promise(() => {}));
    globalThis.fetch.mockResolvedValueOnce({
      ok: true, headers: new Headers(), body: {getReader: () => ({read, cancel, releaseLock: vi.fn()})},
    });
    const result = env.api._clipboardFetchImageUrl(url, {signal: controller.signal});
    if (reason === "cancel") {
      await flush();
      controller.abort();
    }
    await expect(result).rejects.toMatchObject({clipboardBudget: true});
    expect(cancel).toHaveBeenCalledOnce();
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    controller.abort();
    await expect(env.api._clipboardFetchImageUrl(url, {signal: controller.signal})).rejects.toThrow("canceled");
    Object.assign(game.user, {isGM: false, role: 1});
    env.settingsValues.set("core.permissions", {});
    await expect(env.api._clipboardFetchImageUrl(url)).rejects.toThrow("permissions");
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    noWrites();
  });
});
