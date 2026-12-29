import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const original = readFileSync("test/assets/test-document.pdf");
const thumbnail = readFileSync("test/assets/test-token.png");
const input = () => ({blob: new File([original], "handout.pdf", {type: "application/pdf"})});

describe("ADM06 FILE10 CH03 CA13 JO07 retained artifacts", () => {
  let env, artifacts, upload, getDocument, render;
  beforeEach(() => {
    env = loadRuntime();
    artifacts = require("../../src/storage/artifacts.js");
    upload = env.MockFilePicker.upload;
    render = vi.fn(() => ({promise: Promise.resolve()}));
    const page = {render, getViewport: ({scale}) => ({width: 1024 * scale, height: 2048 * scale})};
    getDocument = vi.fn(() => ({promise: Promise.resolve({getPage: async () => page})}));
    vi.stubGlobal("pdfjsLib", {getDocument});
    onTestFinished(() => vi.unstubAllGlobals());
    onTestFinished(withMockImage());
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({});
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(callback =>
      callback(new Blob([thumbnail], {type: "image/png"})));
  });

  function limits(values) {
    env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify(values));
  }

  it.each([
    [{stored: original.length}, false],
    [{stored: original.length + thumbnail.length - 1}, true],
    [{previewBytes: thumbnail.length - 1}, true],
    [{previewPages: 0}, false],
    [{memory: original.length}, false],
  ])("retains exact PDF bytes with a generic icon under %j", async (rules, rendered) => {
    limits(rules);
    const resource = await env.api._clipboardResolvePdfResource(input());
    expect(resource.previewSrc).toBe("");
    expect(render).toHaveBeenCalledTimes(Number(rendered));
    expect(upload).toHaveBeenCalledOnce();
    const bytes = await require("../../src/storage/media-response.js").readBytes(upload.mock.calls[0][2]);
    expect(Buffer.from(bytes)).toEqual(original);
  });

  it.each(["review", "deny"])("skips an optional preview under a %s rule before saving the PDF", async mode => {
    env.settingsValues.set("foundry-paste-eater.upload-rules", JSON.stringify({rules: [{field: "preview", mode}]}));
    const resource = await env.api._clipboardResolvePdfResource(input());
    expect(resource.previewSrc).toBe("");
    expect(upload).toHaveBeenCalledOnce();
    expect(upload.mock.calls[0][2].type).toBe("application/pdf");
  });

  it("stores the first page at the edge and aggregate limits under the same destination", async () => {
    limits({stored: original.length + thumbnail.length, previewEdge: 128, previewBytes: thumbnail.length});
    const resource = await env.api._clipboardExecutePasteWorkflow(() => env.api._clipboardResolvePdfResource(input()));
    expect(resource.previewSrc).toContain("preview");
    expect(getDocument).toHaveBeenCalledWith(expect.objectContaining({isEvalSupported: false, disableAutoFetch: true}));
    expect(render.mock.calls[0][0].viewport).toEqual({width: 64, height: 128});
    const [[source, path, , options], [second, next, , opts]] = upload.mock.calls;
    expect([second, next, opts]).toEqual([source, path, options]);
    expect(artifacts.recentUploads()[0].files.map(item => item.kind)).toEqual(["original", "preview"]);
  });

  it("cancels stalled preview work and falls back locally", async () => {
    limits({previewMs: 100});
    const cancel = vi.fn();
    render.mockReturnValue({promise: new Promise(() => {}), cancel});
    const resource = await env.api._clipboardResolvePdfResource(input());
    expect(resource.previewSrc).toBe("");
    expect(cancel).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledOnce();
  });

  it("does no preview work for a restricted audience or source-only edit", async () => {
    await env.api._clipboardHandleChatPdfInput(input(), {whisper: ["recipient"]});
    await env.api._clipboardResolvePdfResource(input(), {preview: false});
    expect(upload).toHaveBeenCalledTimes(2);
    expect(getDocument).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create.mock.calls[0][0].ownership).toMatchObject({default: 0, recipient: 2});
  });

  it("refuses invalid settings and required outputs beyond the combined budget", () => {
    limits({previewPages: 2});
    expect(() => artifacts.checkArtifacts([])).toThrow("previewPages");
    limits({stored: 10, previewBytes: 3});
    const originalFile = {kind: "original", size: 8};
    expect(() => artifacts.checkArtifacts([originalFile, {kind: "derivative", size: 3}])).toThrow("total stored");
    expect(() => artifacts.checkArtifacts([{kind: "poster", size: 4}])).toThrow("preview bytes");
    expect(upload).not.toHaveBeenCalled();
  });

  it("checks retained and pending bytes and records only acknowledged writes", async () => {
    limits({stored: 10});
    const write = vi.fn(async () => ({path: "root/file?sig=secret"}));
    const target = {source: "data", target: "root"};
    artifacts.startUploads();
    const pending = artifacts.writeArtifact({size: 7}, target, "original", write);
    await expect(artifacts.writeArtifact({size: 4}, target, "derivative", write)).rejects.toThrow("total stored");
    await pending;
    await expect(artifacts.writeArtifact({size: 4}, target, "poster", write)).rejects.toThrow("total stored");
    await artifacts.writeArtifact({size: 3}, target, "preview", async () => ({error: "denied"}));
    artifacts.finishUploads(false);
    expect(write).toHaveBeenCalledOnce();
    const [operation] = artifacts.recentUploads();
    expect(operation).toMatchObject({incomplete: true, attempts: 2, attemptedBytes: 10, files: [{size: 7, path: "root/file"}]});
  });

  it("reports an incomplete upload without publishing after a destination change", async () => {
    upload.mockImplementationOnce(async () => {
      env.settingsValues.set("foundry-paste-eater.image-location", "elsewhere");
      return {path: "pasted_images/handout.pdf"};
    });
    await expect(env.api._clipboardExecutePasteWorkflow(() =>
      env.api._clipboardHandleChatPdfInput(input()))).resolves.toBe(false);
    expect(upload).toHaveBeenCalledOnce();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(artifacts.recentUploads()[0]).toMatchObject({incomplete: true, files: [{size: original.length}]});
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("Upload incomplete"));
  });
});
