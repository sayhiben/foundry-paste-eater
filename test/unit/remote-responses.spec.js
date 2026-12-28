import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";

import {downloadFixture} from "./download-fixtures.js";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage, withMockVideo, withRejectingImage} from "./spec-helpers.js";

const host = "https://files.example.test";
const signedUrl = `${host}/art.png?signature=private-query#private-fragment`;

function response(type, data, overrides = {}) {
  return {
    ok: true,
    status: 200,
    headers: new Headers({"content-type": type}),
    blob: vi.fn(async () => new Blob([data], {type})),
    ...overrides,
  };
}

describe("URL02, URL10, URL11 • direct downloads on CA05, CA07, CH01 and JO07", () => {
  let env, api;

  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
  });

  function expectNoWrites() {
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.createDirectory).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  }

  it.each(["file:///local.png", "https://user:password@files.example.test/art.png", "data:text/html,login"])(
    "rejects unsupported source %s before fetching",
    async url => {
      await expect(api._clipboardFetchImageUrl(url)).rejects.toThrow();
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expectNoWrites();
    }
  );

  it.each([
    ["404", {ok: false, status: 404}],
    ["206", {status: 206}],
    ["partial 200", {headers: new Headers({"content-range": "bytes 0-10/50", "content-type": "image/png"})}],
    ["unsafe redirect", {url: "file:///unexpected.png"}],
    ["HTML login", {url: `${host}/login`, headers: new Headers({"content-type": "text/html; charset=utf-8"})}],
  ])("rejects %s before reading the body and never creates a fallback Note", async (_, overrides) => {
    const result = response("image/png", "invalid", overrides);
    globalThis.fetch.mockResolvedValueOnce(result);
    await expect(api._clipboardHandleImageInputWithTextFallback({url: signedUrl})).rejects.toThrow();
    expect(result.blob).not.toHaveBeenCalled();
    expectNoWrites();
  });

  it.each([
    ["empty body", () => response("image/png", "")],
    ["HTML with image header", () => response("image/png", "<html>Login</html>")],
    ["wrong signature", () => downloadFixture("test-token.png", "image/jpeg")],
    ["conflicting body type", () => ({
      ...downloadFixture("test-token.png", "image/jpeg"),
      headers: new Headers({"content-type": "image/png"}),
    })],
  ])("blocks %s before replacing the selection", async (_, build) => {
    const tile = env.createControlledPlaceable("Tile");
    canvas.tiles.controlled = [tile];
    globalThis.fetch.mockResolvedValueOnce(build());
    await expect(api._clipboardHandleImageInputWithTextFallback({url: signedUrl})).rejects.toThrow();
    expect(tile.document.update).not.toHaveBeenCalled();
    expectNoWrites();
  });

  it("fails closed on a read error", async () => {
    const read = vi.spyOn(FileReader.prototype, "readAsArrayBuffer").mockImplementation(function () {
      this.onerror();
    });
    onTestFinished(() => read.mockRestore());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    await expect(api._clipboardFetchImageUrl(signedUrl)).rejects.toThrow();
    expectNoWrites();
  });

  it("releases a recording that cannot load metadata", async () => {
    const video = {
      set src(_value) { queueMicrotask(() => this.onerror()); },
      removeAttribute: vi.fn(), load: vi.fn(),
    };
    const create = vi.spyOn(document, "createElement").mockReturnValueOnce(video);
    onTestFinished(() => create.mockRestore());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardFetchImageUrl(signedUrl)).rejects.toThrow("Cannot play");
    expect(video.removeAttribute).toHaveBeenCalledWith("src");
    expectNoWrites();
  });

  it("releases the object URL when a plausible image fails to decode", async () => {
    onTestFinished(withRejectingImage());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url: signedUrl})).rejects.toThrow();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(URL.createObjectURL.mock.results[0].value);
    expectNoWrites();
  });

  it("accepts an extensionless redirected PNG, discards the misleading suffix and omits credentials and referrers", async () => {
    onTestFinished(withMockImage());
    const result = downloadFixture("test-token.png", "application/octet-stream");
    globalThis.fetch.mockResolvedValueOnce({...result, url: `${host}/final?name=wrong.jpg`});
    const file = await api._clipboardFetchImageUrl(`${host}/request.jpg`);
    expect(file).toMatchObject({name: "final.png", type: "image/png", size: (await result.blob()).size});
    expect(globalThis.fetch).toHaveBeenCalledExactlyOnceWith(`${host}/request.jpg`, expect.objectContaining({
      credentials: "omit", referrerPolicy: "no-referrer", signal: expect.any(AbortSignal),
    }));
    expect(URL.revokeObjectURL).toHaveBeenCalledOnce();
  });

  it("redacts credentials and queries in URL and error details", () => {
    const link = signedUrl.replace("https://", "https://private-user:private-pass@");
    api._clipboardLog("warn", "Invalid response", {url: new URL(link), error: new Error(link)});
    expect(JSON.stringify(api._clipboardGetLogHistory())).not.toContain("private-");
  });

  it("uses ordinary text behavior once for a page link", async () => {
    const url = `${host}/article`;
    globalThis.fetch.mockResolvedValueOnce(response("text/html", "<p>article</p>"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url})).resolves.toBe(true);
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(game.journal.contents[0].pages.contents[0].text.content).toContain(url);
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Note", expect.any(Array));
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("never converts a denied upload into a text append on the selected Note", async () => {
    onTestFinished(withMockImage());
    const entry = env.createJournalEntry({pages: [{id: "page"}]});
    const note = env.createControlledPlaceable("Note", {entryId: entry.id, pageId: "page"});
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [note];
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    env.MockFilePicker.upload.mockRejectedValueOnce(new Error("Permission denied"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url: signedUrl})).rejects.toMatchObject({
      clipboardStoragePermission: true,
    });
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(entry.pages.get("page").update).not.toHaveBeenCalled();
    expect(note.document.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  });

  it.each([
    ["image", "png", "_clipboardHandleChatImageInput"],
    ["PDF", "pdf", "_clipboardHandleChatPdfInput"],
    ["audio", "wav", "_clipboardHandleChatAudioInput"],
  ])("keeps the original %s link editable after an invalid response and redacts reports", async (_, ext, handler) => {
    globalThis.Dialog = undefined;
    const editor = document.createElement("textarea");
    document.body.append(editor);
    editor.focus();
    const input = {url: signedUrl.replace(".png", `.${ext}`)};
    globalThis.fetch.mockResolvedValueOnce(response("text/html", "<p>login</p>"));
    await expect(api._clipboardWithChatUrlFallback(input, editor, () => api[handler](input))).resolves.toBe(false);
    expect(editor.value).toBe(input.url);
    const history = JSON.stringify(api._clipboardGetLogHistory());
    expect(history).toContain("[redacted]");
    expect(history).not.toMatch(/private-query|private-fragment/);
    expectNoWrites();
  });

  it.each([
    ["truncated", response("application/pdf", "%PDF-1.7 partial")],
    ["missing", response("application/pdf", "", {ok: false, status: 404})],
    ["disguised", response("application/pdf", "<html>login</html>")],
  ])("does not turn a %s PDF response into an external handout", async (_, result) => {
    globalThis.fetch.mockResolvedValueOnce(result);
    await expect(api._clipboardHandleCanvasPdfInput({url: `${host}/page.pdf`})).rejects.toThrow();
    expectNoWrites();
  });

  it("routes an audio-only WebM to a single quiet chat card even under a video header", async () => {
    onTestFinished(withMockVideo({width: 0, height: 0}));
    globalThis.Dialog = undefined;
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardHandleChatImageInput({url: `${host}/clip.webm`})).resolves.toBe(true);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2]).toMatchObject({type: "audio/webm", name: expect.stringMatching(/\.webm$/)});
    expect(game.messages.contents).toHaveLength(1);
    expect(game.messages.contents[0].content).toContain("<audio");
    expect(game.messages.contents[0].content).not.toMatch(/<video|autoplay/i);
    expect(game.messages.contents[0].sound).toBeFalsy();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("rejects an audio-only WebM for a visual target", async () => {
    onTestFinished(withMockVideo({width: 0, height: 0}));
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url: `${host}/clip.webm`})).rejects.toThrow("incompatible");
    expectNoWrites();
  });

  it("identifies the video track despite an audio header and rejects the same file on an audio target", async () => {
    onTestFinished(withMockVideo());
    globalThis.fetch.mockResolvedValue(downloadFixture("test-video.webm", "audio/webm"));
    const url = `${host}/clip.webm`;
    await expect(api._clipboardFetchImageUrl(url)).resolves.toMatchObject({type: "video/webm", name: "clip.webm"});
    await expect(api._clipboardResolveAudioResource({url})).rejects.toThrow("incompatible");
    expectNoWrites();
  });
});
