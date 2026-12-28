import {readFileSync} from "node:fs";
import {describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, setInputClickBehavior, withMockImage, withRejectingImage} from "./spec-helpers.js";

const png = readFileSync("test/assets/test-token.png");
const pdf = readFileSync("test/assets/test-document.pdf");

function expectNoWrites(env) {
  expect(globalThis.fetch).not.toHaveBeenCalled();
  expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
  expect(env.MockFilePicker.createDirectory).not.toHaveBeenCalled();
  expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
}

describe("FILE16 and FILE17 · CH01, FS01, WI07 and EX03", () => {
  it.each(["zip", "rar", "7z", "tar", "gz", "docm", "js", "lnk", "exe", "html", "hbs", "glb"])(
    "does not promote .%s or its alternate URL into an attachment or Note", async extension => {
      const env = loadRuntime();
      const file = new File([png], "archive." + extension, {type: "image/png"});
      const clipboardData = createDataTransfer({files: [file], data: {"text/plain": "https://example.org/file.pdf"}});
      env.api._clipboardOnPaste({target: document.activeElement, clipboardData});
      expect(env.api._clipboardExtractImageInputFromDataTransfer(clipboardData)).toBeNull();
      expect(env.api._clipboardExtractPdfInputFromDataTransfer(clipboardData)).toBeNull();
      expect(env.api._clipboardExtractAudioInputFromDataTransfer(clipboardData)).toBeNull();
      expect(env.api._clipboardExtractTextInputFromDataTransfer(clipboardData)).toBeNull();
      await expect(env.api._clipboardUploadBlob(file, {source: "data", target: "folder"}))
        .rejects.toMatchObject({clipboardFileRejected: true});
      expectNoWrites(env);
    }
  );

  it("keeps a rejected picker file private, with one explanation and no retry", async () => {
    const env = loadRuntime();
    const click = vi.fn(input => {
      Object.defineProperty(input, "files", {value: [new File(["private"], "secret.png", {type: "text/html"})]});
      input.dispatchEvent(new Event("change"));
    });
    onTestFinished(setInputClickBehavior(click));
    await expect(env.api._clipboardOpenUploadPicker()).resolves.toBe(false);
    expect(click).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("Choose"));
    expect(JSON.stringify(env.api._clipboardGetLogHistory())).not.toContain("secret.png");
    expectNoWrites(env);
  });

  it("rejects an empty chat drop without discarding the draft or looking up the path", () => {
    const env = loadRuntime();
    const target = document.createElement("textarea");
    target.value = "Draft";
    const event = {
      dataTransfer: createDataTransfer({files: [new File([], "empty.png", {type: "image/png"})]}),
      currentTarget: target, preventDefault: vi.fn(), stopPropagation: vi.fn(),
    };
    env.api._clipboardOnChatDrop(event);
    expect(target.value).toBe("Draft");
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledOnce();
    const path = new File([png], "C:\\private\\file.png");
    expect(env.api._clipboardDescribeFile(path).name).toBeNull();
    expect(env.api._clipboardCoerceMediaFile(path)).toBeNull();
    expectNoWrites(env);
  });

  it.each(["", "application/octet-stream"])("accepts intact .png and .pdf with MIME %j once each", async type => {
    const env = loadRuntime();
    onTestFinished(withMockImage());
    const file = new File([png], "scene.png", {type});
    await expect(env.api._clipboardPostChatImage(file)).resolves.toBe(true);
    await env.api._clipboardResolvePdfResource({blob: new File([pdf], "book.pdf", {type})});
    expect(env.MockFilePicker.upload.mock.calls.map(call => call[2].type)).toEqual(["image/png", "application/pdf"]);
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).toHaveBeenCalledOnce();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("declines a truncated image before creating folders or replacing a selected Tile", async () => {
    const env = loadRuntime();
    onTestFinished(withRejectingImage());
    const tile = env.createControlledPlaceable("Tile");
    canvas.tiles.controlled = [tile];
    const file = new File([png.subarray(0, 32)], "secret.png", {type: "image/png"});
    await expect(env.api._clipboardExecutePasteWorkflow(() => env.api._clipboardHandleImageBlob(file))).resolves.toBe(false);
    expect(ui.notifications.warn).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("Export"));
    expect(ui.notifications.warn.mock.calls[0][0]).not.toContain("secret");
    expect(ui.notifications.error).not.toHaveBeenCalled();
    expect(env.dialogInstances).toHaveLength(0);
    expect(game.socket.emit).not.toHaveBeenCalled();
    expect(tile.document.update).not.toHaveBeenCalled();
    expectNoWrites(env);
  });

  it("stops a denied Player before decoding a valid image or creating folders", async () => {
    const env = loadRuntime();
    game.user.isGM = false;
    game.user.role = 1;
    env.settingsValues.set("core.permissions", {FILES_BROWSE: [4], FILES_UPLOAD: [4]});
    await expect(env.api._clipboardPostChatImage(new File([png], "ok.png", {type: "image/png"})))
      .rejects.toThrow("permissions");
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expectNoWrites(env);
  });

  it("checks both contents and destination before processing a renamed package or wrong file kind", async () => {
    const env = loadRuntime();
    const bad = new File(["PK\u0003\u0004"], "archive.png", {type: "image/png"});
    const wrong = new File([pdf], "book.pdf", {type: "application/pdf"});
    for (const file of [bad, wrong]) {
      await expect(env.api._clipboardPostChatImage(file)).rejects.toMatchObject({clipboardFileRejected: true});
    }
    await expect(env.api._clipboardResolveAudioResource({blob: new File(["PK"], "track.wav", {type: "audio/wav"})}))
      .rejects.toMatchObject({clipboardFileRejected: true});
    await expect(env.api._clipboardResolvePdfResource({blob: new File(["%PDF-1.7"], "book.pdf", {type: "application/pdf"})}))
      .rejects.toMatchObject({clipboardFileRejected: true});
    expectNoWrites(env);
  });
});
