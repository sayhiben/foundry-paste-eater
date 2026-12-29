import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";

import {downloadFixture} from "./download-fixtures.js";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage, withMockVideo, withRejectingImage} from "./spec-helpers.js";

const host = "https://files.example.test";
const fileUrl = `${host}/art.png`;

function response(type, data, overrides = {}) {
  return {
    ok: true,
    status: 200,
    body: {getReader: () => new Response(data).body.getReader()},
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

  it.each(["audio/x-mpegurl", "audio/mpegurl", "audio/x-mpeg-url", "application/x-m3u8", "audio/x-cue", "text/vtt", "application/vnd.apple.mpegurl", "audio/x-scpls",
    "application/dash+xml", "application/atom+xml", "application/rss+xml", "video/x-mpegurl"])(
    "URL14 refuses %s even under a recording filename", async type => {
      const file = new File(["#EXTM3U"], "recording.wav", {type});
      expect(api._clipboardGetAudioKind({blob: file})).toBeNull();
      expect(api._clipboardGetMediaKind({blob: file})).toBeNull();
      expect(api._clipboardCoerceAudioFile(file)).toBeNull();
      const result = response(type, "#EXTM3U");
      globalThis.fetch.mockResolvedValueOnce(result);
      await expect(api._clipboardFetchAudioUrl(host + "/recording.wav")).rejects.toThrow("as a link");
      expect(result.blob).not.toHaveBeenCalled();
      expectNoWrites();
    }
  );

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
    await expect(api._clipboardHandleImageInputWithTextFallback({url: fileUrl})).rejects.toThrow();
    expect(result.blob).not.toHaveBeenCalled();
    expectNoWrites();
  });

  it.each([
    ["empty body", () => response("image/png", "")],
    ["HTML with image header", () => response("image/png", "<html>Login</html>")],
    ["wrong signature", () => downloadFixture("test-token.png", "image/jpeg")],
    ["conflicting body type", () => ({
      ...downloadFixture("test-video.webm", "video/webm"),
      headers: new Headers({"content-type": "image/png"}),
    })],
  ])("blocks %s before replacing the selection", async (_, build) => {
    const tile = env.createControlledPlaceable("Tile");
    canvas.tiles.controlled = [tile];
    globalThis.fetch.mockResolvedValueOnce(build());
    await expect(api._clipboardHandleImageInputWithTextFallback({url: fileUrl})).rejects.toThrow();
    expect(tile.document.update).not.toHaveBeenCalled();
    expectNoWrites();
  });

  it("fails closed on a read error", async () => {
    const read = vi.spyOn(FileReader.prototype, "readAsArrayBuffer").mockImplementation(function () {
      this.onerror();
    });
    onTestFinished(() => read.mockRestore());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    await expect(api._clipboardFetchImageUrl(fileUrl)).rejects.toThrow();
    expectNoWrites();
  });

  it("rejects oversized tracks on metadata without waiting for a decoded frame", async () => {
    const video = {
      videoWidth: 20000, videoHeight: 128,
      set src(_value) { queueMicrotask(() => this.onloadedmetadata()); },
      removeAttribute: vi.fn(), load: vi.fn(),
    };
    const create = vi.spyOn(document, "createElement").mockReturnValueOnce(video);
    onTestFinished(() => create.mockRestore());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardFetchImageUrl(fileUrl)).rejects.toThrow("long edge");
    expect(video.preload).toBe("metadata");
    expect(video.removeAttribute).toHaveBeenCalledWith("src");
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
    await expect(api._clipboardFetchImageUrl(fileUrl)).rejects.toThrow("Cannot play");
    expect(video.removeAttribute).toHaveBeenCalledWith("src");
    expectNoWrites();
  });

  it("releases the object URL when a plausible image fails to decode", async () => {
    onTestFinished(withRejectingImage());
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url: fileUrl})).rejects.toThrow();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(URL.createObjectURL.mock.results[0].value);
    expectNoWrites();
  });

  it("accepts a PNG with a mismatched extension, discards the misleading suffix and omits credentials and referrers", async () => {
    onTestFinished(withMockImage());
    const result = downloadFixture("test-token.png", "application/octet-stream");
    globalThis.fetch.mockResolvedValueOnce(result);
    const file = await api._clipboardFetchImageUrl(`${host}/request.jpg`);
    expect(file).toMatchObject({name: "request.png", type: "image/png", size: (await result.blob()).size});
    expect(globalThis.fetch).toHaveBeenCalledExactlyOnceWith(`${host}/request.jpg`, expect.objectContaining({
      redirect: "manual", credentials: "omit", referrerPolicy: "no-referrer", signal: expect.any(AbortSignal),
    }));
    expect(URL.revokeObjectURL).toHaveBeenCalledOnce();
  });

  it.each(["https://127.1/a.png", "https://[::1]/a.png", "http://localhost/a.png", "https://nas/a.png",
    "https://example.test/file.png?signature=private-query", "https://example.test/public.png#token",
    "https://drive.google.com/a.jpg", "https://example.test/join/a.jpg", "https://host.test/share/private.pdf",
  ])("blocks private and local destinations before requesting %s", async url => {
    await expect(api._clipboardFetchImageUrl(url)).rejects.toThrow();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expectNoWrites();
  });

  it("bounds declared, buffered, streamed and inline inputs before decoding", async () => {
    const big = 65 * 1024 * 1024;
    const base = {ok: true, headers: new Headers()};
    const releaseLock = vi.fn();
    const chunks = (...parts) => ({getReader: () => ({
      releaseLock, read: async () => parts.length ? {value: parts.shift()} : {done: true},
    })});
    globalThis.fetch.mockResolvedValueOnce({...base, headers: new Headers({"content-length": String(big)})})
      .mockResolvedValueOnce({...base, blob: async () => ({size: big})})
      .mockResolvedValueOnce({...base, body: chunks({byteLength: big - 1}, {byteLength: 2})})
      .mockResolvedValueOnce({...base, body: chunks(new Uint8Array(0))});
    for (let i = 0; i < 3; i++) {
      await expect(api._clipboardFetchImageUrl(fileUrl)).rejects.toThrow("limit");
      expect(globalThis.fetch.mock.calls[i][1].signal.aborted).toBe(true);
    }
    await expect(api._clipboardFetchImageUrl(fileUrl)).rejects.toThrow("empty");
    expect(releaseLock).toHaveBeenCalledTimes(2);
    await expect(api._clipboardFetchImageUrl("data:image/png;base64," + "A".repeat(23 * 1024 * 1024))).rejects.toThrow("limit");
    expect(globalThis.fetch).toHaveBeenCalledTimes(4);
    expectNoWrites();
  });

  it("stops a public URL post if the audience changes during upload", async () => {
    onTestFinished(withMockImage());
    const editor = document.createElement("textarea");
    editor.id = "chat-message";
    document.body.append(editor);
    editor.focus();
    game.release.version = "14.371";
    env.settingsValues.set("core.messageMode", "public");
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      env.settingsValues.set("core.messageMode", "gm");
      return {path: "file.png"};
    });
    await expect(api._clipboardHandleChatImageInputWithTextFallback({url: fileUrl}, editor)).resolves.toBe(false);
    expect(editor.value).toBe(fileUrl);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it("redacts credentials and queries in URL and error details", () => {
    const link = (fileUrl + "?signature=private-query#private-fragment").replace("https://", "https://private-user:private-pass@");
    api._clipboardLog("warn", "Invalid response", {url: new URL(link), error: new Error(link)});
    expect(JSON.stringify(api._clipboardGetLogHistory())).not.toContain("private-");
  });

  it("uses ordinary text behavior once for a page link", async () => {
    const url = `${host}/article`;
    globalThis.fetch.mockResolvedValueOnce(response("text/html", "<p>article</p>"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url})).resolves.toBe(true);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(game.journal.contents[0].pages.contents[0].text.content).toContain(url);
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Note", expect.any(Array));
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("does not turn an explicit extensionless image into a Journal after a login redirect", async () => {
    const input = api._clipboardExtractImageInputFromValues({html: `<img src="${host}/download?id=123">`});
    globalThis.fetch.mockResolvedValueOnce(response("text/html", "<p>login</p>", {url: `${host}/login`}));
    await expect(api._clipboardHandleImageInputWithTextFallback(input)).rejects.toThrow("Redirects");
    expectNoWrites();
  });

  it.each(["draft", "focus", "replacement"])("preserves a changed chat %s on a late PDF download failure", async change => {
    const editor = document.createElement("textarea");
    editor.id = "chat-message";
    document.body.append(editor);
    editor.focus();
    const input = {url: fileUrl.replace(".png", ".pdf")};
    const pending = Promise.withResolvers();
    globalThis.fetch.mockReturnValueOnce(pending.promise);
    const handled = api._clipboardWithChatUrlFallback(input, editor, () => api._clipboardHandleChatPdfInput(input));
    if (change === "draft") {
      editor.value = "new draft";
      editor.select();
    } else {
      const other = document.createElement("textarea");
      if (change === "replacement") editor.replaceWith(other);
      else document.body.append(other);
      other.focus();
    }
    const active = document.activeElement;
    pending.resolve(response("application/pdf", "", {ok: false, status: 404}));
    await expect(handled).resolves.toBe(false);
    expect(editor.value).toBe(change === "draft" ? "new draft" : "");
    expect(document.activeElement).toBe(active);
    expect(editor.selectionEnd).toBe(editor.value.length);
    const recovery = document.querySelector("dialog.foundry-paste-eater-chat-link");
    expect(recovery.querySelector('input[aria-label="Original chat link"]').value).toBe(input.url);
    recovery.querySelector("input").click();
    expect(recovery.querySelector("input").selectionEnd).toBe(input.url.length);
    recovery.querySelector("button").click();
    expect(recovery.isConnected).toBe(false);
    expect(JSON.stringify(api._clipboardGetLogHistory())).not.toContain("private-query");
    expectNoWrites();
  });

  it.each(["upload", "post"])("surfaces %s failures even when the chat URL can be restored", async stage => {
    onTestFinished(withMockImage());
    const editor = document.createElement("textarea");
    document.body.append(editor);
    editor.focus();
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    const write = stage === "upload" ? env.MockFilePicker.upload : foundry.documents.ChatMessage.create;
    write.mockRejectedValueOnce(new Error(`${stage} failed`));
    await expect(api._clipboardHandleChatImageInputWithTextFallback({url: fileUrl}, editor)).rejects.toThrow(stage);
    expect(editor.value).toBe(fileUrl);
    expect(write).toHaveBeenCalledOnce();
  });

  it("never converts a denied upload into a text append on the selected Note", async () => {
    onTestFinished(withMockImage());
    const entry = env.createJournalEntry({pages: [{id: "page"}]});
    const note = env.createControlledPlaceable("Note", {entryId: entry.id, pageId: "page"});
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [note];
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    env.MockFilePicker.upload.mockRejectedValueOnce(new Error("Permission denied"));
    await expect(api._clipboardHandleImageInputWithTextFallback({url: fileUrl})).rejects.toMatchObject({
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
    const input = {url: fileUrl.replace(".png", `.${ext}?v=123`)};
    globalThis.fetch.mockResolvedValueOnce(response("text/html", "<p>login</p>"));
    await expect(api._clipboardWithChatUrlFallback(input, editor, () => api[handler](input))).resolves.toBe(false);
    expect(editor.value).toBe(input.url);
    const history = JSON.stringify(api._clipboardGetLogHistory());
    expect(history).toContain("[redacted]");
    expect(history).not.toMatch(/private-query|private-fragment/);
    expectNoWrites();
  });

  it.each([
    ["marker-only", response("application/pdf", "%PDF-%%EOF")],
    ["bad cross-reference", response("application/pdf", "%PDF-1.7\n1 0 obj\nendobj\nstartxref\n999\n%%EOF")],
    ["truncated", response("application/pdf", "%PDF-1.7 partial")],
    ["missing", response("application/pdf", "", {ok: false, status: 404})],
    ["disguised", response("application/pdf", "<html>login</html>")],
  ])("does not turn a %s PDF response into an external handout", async (_, result) => {
    globalThis.fetch.mockResolvedValueOnce(result);
    await expect(api._clipboardHandleCanvasPdfInput({url: `${host}/page.pdf`})).rejects.toThrow();
    expectNoWrites();
  });

  // One empty track ending immediately. No notes or playback.
  const midi = new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96,
    77, 84, 114, 107, 0, 0, 0, 4, 0, 255, 47, 0]);
  it.each([4, 14, 25])("rejects a truncated MIDI file of %i bytes before storage", async length => {
    globalThis.fetch.mockResolvedValueOnce(response("audio/midi", midi.slice(0, length)));
    await expect(api._clipboardResolveAudioResource({url: `${host}/sample.mid`})).rejects.toThrow("MIDI");
    expectNoWrites();
  });

  it("accepts a complete empty MIDI track and both PDF index formats", async () => {
    const first = "%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n";
    const stream = `${first}2 0 obj\n<< /Type /XRef /Root 1 0 R /Size 3 /W [1 2 1] /Length 12 >>\n` +
      `stream\n\x00\x00\x00\xff\x01\x00\x09\x00\x01\x00${String.fromCharCode(first.length)}\x00\nendstream\n` +
      `endobj\nstartxref\n${first.length}\n%%EOF\n`;
    globalThis.fetch.mockResolvedValueOnce(response("audio/midi", midi))
      .mockResolvedValueOnce(downloadFixture("test-document.pdf", "application/pdf"))
      .mockResolvedValueOnce(response("application/pdf", Uint8Array.from(stream, c => c.charCodeAt(0))));
    await expect(api._clipboardFetchAudioUrl(`${host}/sample.mid`)).resolves.toMatchObject({type: "audio/midi"});
    await expect(api._clipboardFetchPdfUrl(`${host}/sample.pdf`)).resolves.toMatchObject({type: "application/pdf"});
    await expect(api._clipboardFetchPdfUrl(`${host}/stream.pdf`)).resolves.toMatchObject({type: "application/pdf"});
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
