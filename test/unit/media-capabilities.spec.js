import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, withMockImage} from "./spec-helpers.js";

const png = readFileSync("test/assets/test-token.png");

describe("FILE03 FILE07 FILE14 · FS05–07 SC08 CA09", () => {
  let env, api, field, resource, transcode;

  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
    Object.assign(CONST, {
      FILE_CATEGORIES: {
        IMAGE: ["png", "tiff", "jpeg", "jpg", "gif", "avif", "svg", "webp"],
        VIDEO: ["webm", "mp4", "ogv"], AUDIO: ["webm", "mid", "mp3"], TEXT: ["pdf"],
        TEXTURE: ["ktx2", "basis", "png", "webm"],
      },
      UPLOADABLE_FILE_EXTENSIONS: ["png", "tiff", "jpeg", "jpg", "gif", "avif", "svg", "webp", "webm", "mp4", "ogv", "mid", "mp3", "pdf", "ktx2", "basis", "glb", "woff2", "json"],
    });
    const root = document.createElement("section");
    root.dataset.appid = "tile";
    root.innerHTML = '<file-picker type="texture" name="texture.src"><input></file-picker>';
    document.body.append(root);
    field = root.querySelector("input");
    field.focus();
    class TileConfig {}
    foundry.applications.sheets = {TileConfig};
    ui.windows.tile = Object.assign(new TileConfig(), {document: {id: "one", documentName: "Tile", isOwner: true}, element: root});
    resource = {width: 16, height: 8, destroy: vi.fn()};
    foundry.canvas = {KTX2Parser: {parse: vi.fn(async () => resource)}};
    transcode = vi.fn(async () => [resource]);
    vi.stubGlobal("PIXI", {BasisParser: {transcode}});
    onTestFinished(() => vi.unstubAllGlobals());
  });

  function paste(files) {
    const event = {target: field, clipboardData: createDataTransfer({files}), preventDefault: vi.fn(), stopPropagation: vi.fn()};
    api._clipboardOnPaste(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
  }

  function noWrites() {
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  }

  it.each(["ico", "mpg", "mpeg", "woff2", "glb", "fbx", "gltf", "json", "mov", "mkv", "avi", "3gp", "psd", "ktx2", "basis"])(
    "never requests .%s through the general image importer", async ext => {
      await expect(api._clipboardFetchImageUrl("https://example.org/a." + ext, {explicitMedia: true})).rejects.toThrow("supported");
      expect(globalThis.fetch).not.toHaveBeenCalled();
      noWrites();
    });

  it.each(["tif", "avif", "gif", "webp", "svg", "ogv"])("checks the actual texture category before fetching .%s", async ext => {
    await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.org/a." + ext}, field)).rejects.toThrow("supported");
    expect(globalThis.fetch).not.toHaveBeenCalled();
    noWrites();
  });

  it("checks the upload list on URL, inline, chat and file routes including audio-only WebM", async () => {
    CONST.UPLOADABLE_FILE_EXTENSIONS = {};
    for (const url of ["https://example.org/a.png", "data:image/png;base64,aQ=="]) {
      await expect(api._clipboardFetchImageUrl(url)).rejects.toThrow("supported");
    }
    await expect(api._clipboardFetchPdfUrl("https://example.org/a.pdf")).rejects.toThrow("supported");
    await expect(api._clipboardFetchAudioUrl("https://example.org/a.midi")).rejects.toThrow("supported");
    await expect(api._clipboardResolveAudioResource({blob: new File(["a"], "a.webm", {type: "audio/webm"})})).rejects.toThrow("supported");
    await expect(api._clipboardPostChatImage(new File([png], "a.png", {type: "image/png"}))).rejects.toThrow("supported");
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    noWrites();
  });

  it("checks codec parameters before reading a remote body or creating an object URL", async () => {
    const type = "video/webm;codecs=unknown";
    const blob = vi.fn();
    globalThis.fetch.mockResolvedValueOnce({ok: true, headers: new Headers({"content-type": type}), blob});
    await expect(api._clipboardFetchImageUrl("https://example.org/a.webm")).rejects.toThrow("codec");
    await expect(api._clipboardPostChatImage(new File(["x"], "a.webm", {type}))).rejects.toMatchObject({clipboardFileRejected: true});
    expect(blob).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    noWrites();
  });

  it("uses the output name for TIFF aliases and misleading PNG suffixes", async () => {
    onTestFinished(withMockImage());
    await api._clipboardPostChatImage(new File([Uint8Array.of(73, 73, 42, 0, 8, 0, 0, 0, 2, 0,
      0, 1, 3, 0, 1, 0, 0, 0, 32, 0, 0, 0, 1, 1, 4, 0, 1, 0, 0, 0, 16, 0, 0, 0, 0, 0, 0, 0)], "pic.tif", {type: "image/tiff"}));
    await api._clipboardPostChatImage(new File([png], "pic.jpg", {type: "image/png"}));
    expect(env.MockFilePicker.upload.mock.calls.map(call => call[2].name.split(".").pop())).toEqual(["tiff", "png"]);
  });

  // Small simulated headers. Only the real runtime's decoders can establish display support.
  function bytes(extension) {
    const header = new Uint8Array(128);
    if (extension === "basis") {
      header.set([115, 66, 16, 0, 77, 0, 0, 0, 51]);
      header[14] = 1;
      header[17] = 1;
      header[65] = 77;
      header[82] = 16;
      header[84] = 8;
    } else {
      header.set([171, 75, 84, 88, 32, 50, 48, 187, 13, 10, 26, 10]);
      header[20] = 16;
      header[24] = 8;
      header[36] = 1;
      header[40] = 1;
    }
    return header;
  }

  it.each(["basis", "ktx2"])("keeps a self-contained .%s for a texture field after one successful decoder check", async ext => {
    const file = new File([bytes(ext)], "map." + ext, {type: "application/octet-stream"});
    paste(ext === "basis" ? [new File(["x"], "model.fbx"), file] : [file]);
    await vi.waitFor(() => expect(field.value).toContain("." + ext + "?"));
    expect(ext === "basis" ? transcode : foundry.canvas.KTX2Parser.parse).toHaveBeenCalledOnce();
    expect(resource.destroy).toHaveBeenCalledOnce();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe(ext === "basis" ? "application/octet-stream" : "image/ktx2");
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("distinguishes a direct KTX2 link from an image and never writes after a decoder mismatch", async () => {
    const url = "https://example.org/map.ktx2";
    const response = {ok: true, headers: new Headers({"content-type": "image/ktx2"}), body: new Response(bytes("ktx2")).body};
    globalThis.fetch.mockResolvedValueOnce(response);
    resource.width = 1;
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("texture");
    expect(resource.destroy).toHaveBeenCalledOnce();
    expect(field.value).toBe("");
    noWrites();
  });

  it("declines malformed, dependent and mismatched textures before decode", async () => {
    const dependent = bytes("basis");
    dependent[21] = 8;
    const layered = bytes("ktx2");
    layered[32] = 1;
    const oversized = bytes("ktx2");
    oversized[21] = 64;
    for (const file of [
      new File([dependent], "map.basis"), new File([layered], "map.ktx2"), new File([oversized], "map.ktx2"),
      new File([png], "map.ktx2"), new File([png], "map.basis", {type: "image/png"}),
    ]) {
      await expect(api._clipboardHandleArtFieldImageInput({blob: file}, field)).rejects.toMatchObject({clipboardFileRejected: true});
    }
    expect(transcode).not.toHaveBeenCalled();
    expect(foundry.canvas.KTX2Parser.parse).not.toHaveBeenCalled();
    noWrites();
  });

  it("requires both the decoder and the actual texture picker, including before a remote fetch", async () => {
    const url = "https://example.org/map.ktx2";
    ui.windows.tile.document.documentName = "Token";
    field.parentElement.setAttribute("type", "imagevideo");
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("supported");
    ui.windows.tile.document.documentName = "Tile";
    field.parentElement.setAttribute("type", "texture");
    delete foundry.canvas.KTX2Parser;
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("supported");
    expect(globalThis.fetch).not.toHaveBeenCalled();
    noWrites();
  });
});
