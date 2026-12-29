import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush, setInputClickBehavior, withMockImage, withMockVideo} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("EX01 CA17 JO02 CH01 CH03 • explicit workflows decorate only confirmed creations", () => {
  let env, api, created, inspect, editor;
  const image = () => new File(["file"], "photo.png", {type: "image/png"});
  const video = () => new File(["file"], "movie.webm", {type: "video/webm"});
  const pdf = () => new File(["file"], "handout.pdf", {type: "application/pdf"});
  const event = (currentTarget, file) => ({
    currentTarget, target: currentTarget, dataTransfer: createDataTransfer({files: [file]}),
    preventDefault: vi.fn(), stopPropagation: vi.fn(),
  });

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    env.onceHandlers.init();
    editor = document.createElement("textarea");
    editor.id = "chat-message";
    document.body.append(editor);
    game.modules.set("test-addon", {active: true});
    created = vi.fn();
    inspect = vi.fn();
    api._clipboardRegisterRuntimeApi().registerIntegration({
      moduleId: "test-addon", label: "Example", targets: ["canvas", "chat", "directory", "row"],
      kinds: ["image", "video", "text", "audio", "pdf"],
      shouldYield: inspect, resolveActions: inspect, onDocumentsCreated: created,
    });
  });

  afterEach(() => {
    expect(inspect).not.toHaveBeenCalled();
  });

  function pick(file) {
    onTestFinished(setInputClickBehavior(input => {
      Object.defineProperty(input, "files", {value: [file]});
      input.dispatchEvent(new Event("change"));
    }));
  }

  function dialogs() {
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    onTestFinished(() => {
      delete window.HTMLDialogElement.prototype.showModal;
      delete window.HTMLDialogElement.prototype.close;
    });
  }

  async function confirmText(text = "A note") {
    const dialog = document.querySelector("dialog[open]");
    const paste = new Event("paste", {bubbles: true, cancelable: true});
    Object.assign(paste, {clipboardData: createDataTransfer({data: {"text/plain": text}})});
    dialog.querySelector("textarea").dispatchEvent(paste);
    expect(created).not.toHaveBeenCalled();
    dialog.querySelector("footer button:last-child").click();
    await flush();
  }

  it("decorates a directly read scene video exactly once under the existing lock", async () => {
    onTestFinished(withMockVideo());
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"video/webm": video()})]);
    created.mockImplementation(() => api._clipboardGetLocked());
    expect(api._clipboardHandleScenePasteAction()).toBe(true);
    await flush();
    expect(created).toHaveReturnedWith(true);
    expect(created).toHaveBeenCalledExactlyOnceWith([canvas.scene.tiles.contents[0]], {target: "canvas", kind: "video"});
  });

  it("notifies only image observers for a pasted WebM link that falls back to a PNG", async () => {
    onTestFinished(withMockImage());
    const observers = {image: vi.fn(), video: vi.fn()};
    for (const [kind, onDocumentsCreated] of Object.entries(observers)) {
      game.modules.set(kind, {active: true});
      api._clipboardRegisterRuntimeApi().registerIntegration({
        moduleId: kind, label: kind, targets: ["canvas"], kinds: [kind], onDocumentsCreated,
      });
    }
    globalThis.fetch.mockRejectedValueOnce(new TypeError("offline"));
    const data = {"text/html": '<video src="https://media.example.test/clip.webm"></video>'};
    await api._clipboardOnPaste({
      target: document.activeElement, clipboardData: createDataTransfer({files: [image()], data}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(),
    });
    expect(globalThis.fetch).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe("image/png");
    expect(canvas.scene.tiles.contents).toHaveLength(1);
    expect(observers.image).toHaveBeenCalledExactlyOnceWith(canvas.scene.tiles.contents, {target: "canvas", kind: "image"});
    expect(observers.video).not.toHaveBeenCalled();
  });

  it("reports a WebM downloaded from a PNG link by the scene paste tool as video", async () => {
    onTestFinished(withMockVideo());
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"text/plain": "https://media.example.test/clip.png"})]);
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-video.webm", "video/webm"));
    await expect(api._clipboardReadAndPasteImage()).resolves.toBe(true);
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe("video/webm");
    expect(created).toHaveBeenCalledExactlyOnceWith([canvas.scene.tiles.contents[0]], {target: "canvas", kind: "video"});
  });

  it("scopes a media link that falls back to a Journal note to text observers", async () => {
    const input = {url: "https://example.org/article"};
    await expect(api._clipboardApplySceneInput({kind: "media", input}, {})).resolves.toBe(true);
    const [entry] = game.journal.contents;
    expect(created).toHaveBeenCalledExactlyOnceWith([entry, entry.pages.contents[0], canvas.scene.notes.contents[0]],
      {target: "canvas", kind: "text"});
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("decorates a manual scene image paste and still closes the prompt", async () => {
    onTestFinished(withMockImage());
    const prompt = api._clipboardOpenScenePastePrompt();
    const transfer = event(prompt.querySelector("textarea"), image());
    await api._clipboardOnScenePastePromptPaste({...transfer, clipboardData: transfer.dataTransfer});
    expect(created).toHaveBeenCalledExactlyOnceWith([canvas.scene.tiles.contents[0]], {target: "canvas", kind: "image"});
    expect(prompt.isConnected).toBe(false);
  });

  it("returns a PDF Journal, page and pin for the scene upload tool", async () => {
    pick(pdf());
    expect(api._clipboardHandleSceneUploadAction()).toBe(true);
    await flush();
    const [entry] = game.journal.contents;
    expect(created).toHaveBeenCalledExactlyOnceWith([entry, entry.pages.contents[0], canvas.scene.notes.contents[0]],
      {target: "canvas", kind: "pdf"});
  });

  it("decorates only the new page on confirming a Journal draft", async () => {
    dialogs();
    const root = document.querySelector("#fixtures");
    root.innerHTML = '<aside class="journal-sidebar"><footer><button data-action="createPage"></button></footer></aside>';
    const entry = env.createJournalEntry({pages: [{name: "First"}]});
    entry.documentName = "JournalEntry";
    env.onHandlers.renderJournalEntrySheet({document: entry, isEditable: true}, root);
    root.querySelector("[data-paste-create]").click();
    await confirmText();
    expect(created).toHaveBeenCalledExactlyOnceWith([entry.pages.contents[1]], {target: "directory", kind: "text"});
    created.mockClear();
    root.querySelector("[data-paste-create]").click();
    await confirmText("Handout https://example.org/draft?signature=private");
    expect(entry.pages.contents).toHaveLength(3);
    expect(created).not.toHaveBeenCalled();
  });

  it("decorates the handout created for a confirmed placeable row", async () => {
    dialogs();
    const Tab = class {};
    CONFIG.Tile = {sidebar: {applicationClass: Tab}};
    canvas.level = {id: "ground", parent: canvas.scene};
    const tile = Object.assign(env.createPlaceableDocument("Tile"), {parent: canvas.scene, viewed: true, object: {}});
    canvas.scene.tiles.contents.push(tile);
    canvas.scene.getEmbeddedDocument = () => tile;
    const element = document.querySelector("#fixtures");
    element.innerHTML = '<li class="placeable-entry"></li>';
    element.firstChild.dataset.entryId = tile.id;
    const tab = Object.assign(new Tab(), {rendered: true, documentClass: {documentName: "Tile"}, element, isEntryVisible: () => true});
    tab.options = {directory: {tab}};
    env.onHandlers.renderPlaceableTab(tab, element);
    element.querySelector("[data-paste-row]").click();
    await confirmText();
    const [entry] = game.journal.contents;
    expect(created).toHaveBeenCalledExactlyOnceWith([entry, entry.pages.contents[0], canvas.scene.notes.contents[0]],
      {target: "row", kind: "text"});
  });

  it("resolves the selected public upload as video", async () => {
    pick(video());
    expect(api._clipboardHandleChatUploadAction(editor)).toBe(true);
    await flush();
    expect(created).toHaveBeenCalledExactlyOnceWith([game.messages.contents[0]], {target: "chat", kind: "video"});
  });

  it("collects the public dropped PDF and chat message together", async () => {
    api._clipboardOnChatDrop(event(editor, pdf()));
    await flush();
    const [entry] = game.journal.contents;
    expect(created).toHaveBeenCalledExactlyOnceWith([entry, entry.pages.contents[0], game.messages.contents[0]],
      {target: "chat", kind: "pdf"});
  });

  it("notifies only after a successful public audio card", async () => {
    const blob = new File(["sound"], "song.wav", {type: "audio/wav"});
    const post = () => api._clipboardRunChatWorkflow(editor, audience =>
      api._clipboardHandleChatAudioInput({blob, pasteAction: "quiet"}, audience));
    await expect(post()).resolves.toBe(true);
    expect(created).toHaveBeenCalledExactlyOnceWith([game.messages.contents[0]], {target: "chat", kind: "audio"});
    foundry.documents.ChatMessage.create.mockRejectedValueOnce(new Error("failed"));
    await expect(post()).resolves.toBe(false);
    expect(created).toHaveBeenCalledOnce();
  });

  it("does not expose a private mode, confirmed whisper or unfinished draft", async () => {
    game.release.version = "14.371";
    env.settingsValues.set("core.messageMode", "self");
    api._clipboardOnChatDrop(event(editor, image()));
    await flush();
    expect(game.messages.contents).toHaveLength(1);
    env.settingsValues.set("core.messageMode", "public");
    foundry.documents.ChatMessage.getWhisperRecipients = () => [{id: "gm", isGM: true, name: "GM"}];
    foundry.applications.api = {DialogV2: {confirm: async () => true}};
    editor.value = "/gm secret";
    api._clipboardOnChatDrop(event(editor, image()));
    await flush();
    expect(game.messages.contents).toHaveLength(2);
    editor.value = "unfinished";
    api._clipboardOnChatDrop(event(editor, image()));
    await flush();
    expect(game.messages.contents).toHaveLength(2);
    expect(created).not.toHaveBeenCalled();
  });
});
