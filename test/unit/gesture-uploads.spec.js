import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {mockImageCanvas, withMockImage, withMockVideo} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const png = readFileSync("test/assets/test-token.png");
const image = () => new File([png], "copy.png", {type: "image/png"});

describe("EX01 EX03 FILE02 ADM10 · per-gesture integration uploads", () => {
  let env, gestureUploads, validUploadRoute, picker, file;
  const set = (key, value) => env.settingsValues.set("foundry-paste-eater." + key, value);

  beforeEach(() => {
    env = loadRuntime();
    ({gestureUploads, validUploadRoute} = require("../../src/storage/gesture-uploads"));
    onTestFinished(withMockImage());
    picker = env.MockFilePicker;
    file = image();
  });

  it("does no work while inspecting, on cancellation or after close", () => {
    const read = vi.spyOn(file, "slice");
    const uploads = gestureUploads([file], new Set([""]), () => true);
    expect(() => uploads.ensureUploaded()).toThrow();
    uploads.close();
    uploads.start();
    expect(() => uploads.ensureUploaded()).toThrow();
    expect(read).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(picker.browse).not.toHaveBeenCalled();
    expect(picker.upload).not.toHaveBeenCalled();
  });

  it("binds allowed files and routes at construction and never accepts a filesystem path", () => {
    const other = image();
    const files = [file];
    const permitted = new Set(["portraits"]);
    const uploads = gestureUploads(files, permitted, () => true);
    files.push(other);
    permitted.add("other");
    uploads.start();
    expect(() => uploads.ensureUploaded(other, "portraits")).toThrow();
    expect(() => uploads.ensureUploaded(file, "other")).toThrow();
    expect(() => uploads.ensureUploaded()).toThrow();
    for (const bad of [null, 1, "../x", "p/x", "p\\x", "a%2fb", " ", "?x", "x#y", "x".repeat(65)]) {
      expect(validUploadRoute(bad)).toBe(false);
    }
    expect(validUploadRoute("art-1_a")).toBe(true);
    expect(picker.upload).not.toHaveBeenCalled();
  });

  it("reuses one promise on rejection without retry until a new gesture", async () => {
    const write = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce("retry.png");
    const create = () => gestureUploads([file], new Set([""]), () => true, write);
    const first = create();
    first.start();
    const pending = first.ensureUploaded();
    expect(first.ensureUploaded(file, "")).toBe(pending);
    await expect(pending).rejects.toThrow("offline");
    expect(first.ensureUploaded()).toBe(pending);
    expect(write).toHaveBeenCalledOnce();
    first.close();
    const second = create();
    second.start();
    await expect(second.ensureUploaded()).resolves.toBe("retry.png");
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("rechecks the target before a deferred writer can start", async () => {
    let valid = true;
    const write = vi.fn();
    const uploads = gestureUploads([file], new Set([""]), () => valid, write);
    uploads.start();
    const pending = uploads.ensureUploaded();
    valid = false;
    await expect(pending).rejects.toThrow("target changed");
    expect(write).not.toHaveBeenCalled();
  });

  it("waits for work started by an adapter before allowing decoration", async () => {
    let finish;
    const write = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    const uploads = gestureUploads([file], new Set(["", "other"]), () => true, write);
    uploads.start();
    void uploads.ensureUploaded();
    const decorated = vi.fn();
    const ready = uploads.decorate().then(decorated);
    await Promise.resolve();
    expect(write).toHaveBeenCalledOnce();
    expect(() => uploads.ensureUploaded(file, "other")).toThrow();
    expect(decorated).not.toHaveBeenCalled();
    finish("result.png");
    await ready;
    expect(decorated).toHaveBeenCalledOnce();
    await expect(uploads.ensureUploaded()).resolves.toBe("result.png");
    await uploads.close();
  });

  it("revokes access immediately but holds the workflow open until sibling writes settle on failure", async () => {
    let finish;
    const write = vi.fn().mockRejectedValueOnce(new Error("failed"))
      .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const uploads = gestureUploads([file], new Set(["", "other"]), () => true, write);
    uploads.start();
    void uploads.ensureUploaded();
    void uploads.ensureUploaded(file, "other");
    await expect(uploads.decorate()).rejects.toThrow("failed");
    const released = vi.fn();
    const closed = uploads.close().then(released);
    expect(() => uploads.ensureUploaded()).toThrow();
    await Promise.resolve();
    expect(released).not.toHaveBeenCalled();
    finish("result.png");
    await closed;
    expect(released).toHaveBeenCalledOnce();
  });

  it("returns the exact existing promise to decorators without starting any new uploads", async () => {
    const uploads = gestureUploads([file], new Set(["", "portraits"]), () => true);
    uploads.start();
    const pending = uploads.ensureUploaded();
    expect(uploads.ensureUploaded(file, "")).toBe(pending);
    await expect(pending).resolves.toMatch(/document-art\/user-1\/\d{4}-\d{2}\/copy-\d+\.png$/);
    await uploads.decorate();
    expect(uploads.ensureUploaded()).toBe(pending);
    expect(() => uploads.ensureUploaded(file, "portraits")).toThrow();
    uploads.close();
    expect(() => uploads.ensureUploaded()).toThrow();
    expect(picker.upload).toHaveBeenCalledOnce();
  });

  it.each([
    ["flat", "retain"], ["context-user-month", "retain"],
    ["flat", "optimize"], ["context-user-month", "optimize"],
  ])("keeps identical names and independent routes distinct with %s S3 storage and %s policy", async (mode, policy) => {
    set("image-location-source", "s3");
    set("image-location-bucket", "art-bucket");
    set("upload-path-organization", mode);
    const rule = {field: "adapter", mode: policy};
    let encoder;
    if (policy === "optimize") {
      ({encoder} = mockImageCanvas(png, {width: 256, height: 256}));
      onTestFinished(() => vi.unstubAllGlobals());
      Object.assign(rule, {codecs: ["png"], stripMetadata: true});
    }
    set("upload-rules", JSON.stringify({rules: [rule]}));
    const now = vi.spyOn(Date, "now").mockReturnValue(123);
    onTestFinished(() => now.mockRestore());
    const other = image();
    const uploads = gestureUploads([file, other], new Set(["portraits", "effects"]), () => true);
    uploads.start();
    const paths = await Promise.all([
      uploads.ensureUploaded(file, "portraits"),
      uploads.ensureUploaded(file, "effects"),
      uploads.ensureUploaded(other, "portraits"),
    ]);
    if (encoder) expect(encoder).toHaveBeenCalledTimes(3);
    expect(new Set(paths).size).toBe(3);
    expect(picker.upload).toHaveBeenCalledTimes(3);
    expect(picker.browse).not.toHaveBeenCalled();
    for (const [source, target, , options] of picker.upload.mock.calls) {
      expect(source).toBe("s3");
      expect(options).toEqual({bucket: "art-bucket"});
      if (mode === "flat") expect(target).toBe("pasted_images");
      else expect(target).toMatch(/^pasted_images\/document-art\/user-1\/\d{4}-\d{2}\/(portraits|effects)$/);
    }
    if (mode !== "flat") expect(paths[1]).toContain("/effects/");
  });

  it("keeps typed PDF and audio uploads in the correct contexts", async () => {
    onTestFinished(withMockVideo({width: 0, height: 0}));
    const pdf = new File([readFileSync("test/assets/test-document.pdf")], "paper.pdf", {type: "application/pdf"});
    const audio = new File([readFileSync("test/assets/test-audio.wav")], "clip.wav", {type: "audio/wav"});
    const uploads = gestureUploads([pdf, audio], new Set([""]), () => true);
    uploads.start();
    await expect(uploads.ensureUploaded(pdf)).resolves.toMatch(/^pasted_images\/pdf\/.*\.pdf$/);
    await expect(uploads.ensureUploaded(audio)).resolves.toMatch(/^pasted_images\/audio\/.*\.wav$/);
    expect(picker.upload.mock.calls.map(call => call[2].type)).toEqual(["application/pdf", "audio/wav"]);
  });

  it.each(["role", "FILES_BROWSE", "FILES_UPLOAD", "policy", "review", "budget", "bytes", "unsupported"])(
    "stops before touching storage on %s rejection", async reason => {
      game.user.role = 1;
      game.user.isGM = false;
      if (reason === "role") set("minimum-role-canvas-media", "GAMEMASTER");
      if (reason.startsWith("FILES_")) env.settingsValues.get("core.permissions")[reason] = [];
      if (reason === "policy") set("upload-rules", JSON.stringify({rules: [{field: "adapter", mode: "deny"}]}));
      if (reason === "review") {
        set("upload-rules", JSON.stringify({rules: [{field: "adapter", mode: "review"}]}));
        foundry.applications.api = {DialogV2: {confirm: vi.fn(async () => false)}};
      }
      if (reason === "budget") set("attachment-limits", JSON.stringify({input: file.size + 1}));
      if (reason === "bytes") file = new File(["broken"], "copy.png", {type: "image/png"});
      if (reason === "unsupported") file = new File(["{}"], "scene.json", {type: "application/json"});
      const uploads = gestureUploads([file, image()], new Set([""]), () => true);
      uploads.start();
      await expect(uploads.ensureUploaded()).rejects.toThrow();
      expect(picker.browse).not.toHaveBeenCalled();
      expect(picker.createDirectory).not.toHaveBeenCalled();
      expect(picker.upload).not.toHaveBeenCalled();
    }
  );

  it("checks rights and destination again around folder creation and storage", async () => {
    const run = () => {
      const uploads = gestureUploads([file], new Set([""]), () => true);
      uploads.start();
      return uploads.ensureUploaded();
    };
    game.user.role = 1;
    game.user.isGM = false;
    picker.browse.mockImplementationOnce(async () => set("minimum-role-canvas-media", "GAMEMASTER"));
    await expect(run()).rejects.toThrow();
    set("minimum-role-canvas-media", "PLAYER");
    picker.browse.mockImplementationOnce(async () => set("image-location", "other"));
    await expect(run()).rejects.toThrow();
    expect(picker.upload).not.toHaveBeenCalled();
    picker.upload.mockImplementationOnce(async () => {
      set("image-location", "changed");
      return {path: "other/test.png"};
    });
    await expect(run()).rejects.toThrow();
    expect(picker.upload).toHaveBeenCalledOnce();
  });

  it("runs a public command under the workflow lock and rejects conflicting or unsafe requests", async () => {
    const api = env.api._clipboardRegisterRuntimeApi();
    await expect(api.uploadFile(file, "../elsewhere")).rejects.toThrow();
    await expect(api.uploadFile(new File([], "empty.png"))).rejects.toThrow();
    expect(picker.browse).not.toHaveBeenCalled();
    const command = api.uploadFile(file, "portraits");
    expect(env.api._clipboardGetLocked()).toBe(true);
    await expect(api.uploadFile(file, "portraits")).rejects.toThrow();
    await expect(command).resolves.toMatch(/document-art\/user-1\/\d{4}-\d{2}\/portraits\/copy-\d+\.png$/);
    expect(picker.upload).toHaveBeenCalledOnce();
    expect(env.api._clipboardGetLocked()).toBe(false);
    expect(require("../../src/storage/artifacts").recentUploads()[0]).toMatchObject({incomplete: false, attempts: 1});
  });

  it("does not let inspection invoke the public command or leak a failed upload path to its caller", async () => {
    const api = env.api._clipboardRegisterRuntimeApi();
    const {registry} = require("../../src/integrations");
    let attempted;
    game.modules.set("external", {active: true});
    api.registerIntegration({
      moduleId: "external", label: "Example", targets: ["canvas"], kinds: ["image"],
      resolveActions() {
        attempted = api.uploadFile(file);
        return [];
      },
    });
    registry.inspect({target: "canvas", kind: "image"});
    await expect(attempted).rejects.toThrow();
    expect(picker.browse).not.toHaveBeenCalled();
    picker.upload.mockRejectedValueOnce(new Error("private/file.png"));
    await expect(api.uploadFile(file)).rejects.toThrow(/^Upload unavailable\.$/);
    expect(picker.upload).toHaveBeenCalledOnce();
    expect(env.api._clipboardGetLocked()).toBe(false);
  });
});
