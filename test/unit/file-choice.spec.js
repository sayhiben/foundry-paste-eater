import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush, withMockImage} from "./spec-helpers.js";

describe("WI04 WI06 FILE02 FILE18 choose one file", () => {
  const png = name => new File(["image"], name + ".png", {type: "image/png"});
  const wav = new File(["recording"], "sound.wav", {type: "audio/wav"});
  const pdf = new File(["handout"], "rules.pdf", {type: "application/pdf"});
  const video = new File(["loop"], "motion.webm", {type: "video/webm"});
  const dialog = () => document.querySelector(".foundry-paste-eater-file-choice");
  const button = index => dialog()?.querySelectorAll("div button")[index];
  let env;
  let api;
  let restoreImage;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    restoreImage = withMockImage();
    // jsdom has HTMLDialogElement but does not implement the native methods.
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; };
  });

  afterEach(() => {
    restoreImage();
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
  });

  function paste(target, files, data = {}) {
    target.focus();
    const clipboardData = createDataTransfer({files, data});
    const event = {target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()};
    api._clipboardOnPaste(event);
    return event;
  }

  function createChat() {
    const editor = document.createElement("textarea");
    editor.dataset.foundryPasteEaterChatRoot = "true";
    document.body.append(editor);
    editor.focus();
    return editor;
  }

  function createField(doc, name) {
    const root = document.createElement("form");
    root.dataset.appid = "sheet";
    root.innerHTML = '<input type="text">';
    const input = root.querySelector("input");
    input.name = name;
    document.body.append(root);
    ui.windows.sheet = {object: doc, element: root};
    return input;
  }

  function noWrites() {
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  }

  function imageIntegration(veto) {
    const hooks = {shouldYield: vi.fn(() => veto), resolveActions: vi.fn(), onDocumentsCreated: vi.fn()};
    env.onceHandlers.init();
    game.modules.set("paint", {active: true});
    game.modules.get("foundry-paste-eater").api.registerIntegration({
      moduleId: "paint", label: "Paint", targets: ["canvas"], kinds: ["image"], ...hooks,
    });
    return hooks;
  }

  it.each(["image", "unsupported"])("honors a canvas veto before choosing or uploading a PNG with another %s file", async kind => {
    const hooks = imageIntegration(true);
    const other = kind === "image" ? png("two") : new File(["zip"], "extra.zip", {type: "application/zip"});
    const event = paste(document.querySelector(".game"), [png("one"), other]);
    expect(hooks.shouldYield).toHaveBeenCalledOnce();
    expect(hooks.shouldYield.mock.calls[0][0].files).toHaveLength(kind === "image" ? 2 : 1);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    expect(dialog()).toBeNull();
    await flush();
    expect(hooks.resolveActions).not.toHaveBeenCalled();
    expect(hooks.onDocumentsCreated).not.toHaveBeenCalled();
    noWrites();
  });

  it("scopes the veto to matching files and keeps the file chooser when no one yields", async () => {
    const hooks = imageIntegration(false);
    const event = paste(document.querySelector(".game"), [pdf, png("one")]);
    expect(hooks.shouldYield).toHaveBeenCalledOnce();
    expect(hooks.shouldYield.mock.calls[0][0].files).toEqual([{size: 5, type: "image/png", extension: "png"}]);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    button(1).click();
    await flush();
    expect(hooks.resolveActions).not.toHaveBeenCalled();
    expect(hooks.onDocumentsCreated).toHaveBeenCalledExactlyOnceWith(
      [canvas.scene.tiles.contents[0]], {target: "canvas", kind: "image"});
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("excludes native image choices from vetoes while retaining the other file", async () => {
    const hooks = imageIntegration(true);
    env.settingsValues.set("foundry-paste-eater.paste-rules", JSON.stringify({"canvas.image": "native"}));
    paste(document.querySelector(".game"), [png("one"), pdf]);
    await flush();
    expect(hooks.shouldYield).not.toHaveBeenCalled();
    expect(hooks.onDocumentsCreated).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledWith("Note", expect.anything());
  });

  it("CA13 stops a PDF chosen after the selected Note was relinked", async () => {
    const original = env.createJournalEntry({pages: [{id: "first"}]});
    const other = env.createJournalEntry({pages: [{id: "second"}]});
    const note = env.createControlledPlaceable("Note", {entryId: original.id, pageId: "first"});
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [note];
    paste(document.querySelector(".game"), [pdf, png("icon")]);
    Object.assign(note.document, {entryId: other.id, pageId: "second"});
    button(0).click();
    await flush();
    expect(other.pages.contents).toHaveLength(1);
    noWrites();
  });

  it("keeps one GIF URL with only its own PNG representation and skips unrelated text", async () => {
    const url = "https://example.org/motion.gif";
    const item = createClipboardItem({"image/png": png("preview"), "text/plain": url,
      "text/uri-list": url, "text/html": '<img src="' + url + '">'});
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"text/plain": "https://example.org/other.pdf"}), item]);
    const result = await api._clipboardReadAndPasteImage({handleImageInput: input => input});
    expect(result.url).toBe(url);
    expect(result.fallbackBlob.name).toBe("preview.png");
    expect(item.getType).toHaveBeenCalledTimes(4);
    expect(dialog()).toBeNull();
    noWrites();
  });

  it("keeps protected share thumbnails out of manual and direct scene paste", async () => {
    const prompt = api._clipboardOpenScenePastePrompt();
    const data = {"text/plain": "https://drive.google.com/example"};
    const event = new Event("paste", {bubbles: true, cancelable: true});
    Object.defineProperty(event, "clipboardData", {value: createDataTransfer({files: [png("preview")], data})});
    prompt.querySelector("textarea").dispatchEvent(event);
    await flush();
    expect(prompt.textContent).toContain("may be private");
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({...data, "image/png": png("preview")})]);
    await expect(api._clipboardTryScenePastePromptDirectRead(prompt)).resolves.toBe(false);
    expect(prompt.isConnected).toBe(true);
    noWrites();
  });

  it.each(["application/zip", "image/png"])("never promotes a companion URL for unreadable %s", async type => {
    const url = "https://example.org/other.pdf";
    navigator.clipboard.read.mockResolvedValueOnce([
      {types: [type, "text/plain"], getType: vi.fn().mockRejectedValue(new Error("denied"))},
      createClipboardItem({"text/plain": url}),
    ]);
    await expect(api._clipboardReadAndPasteClipboardContent()).resolves.toBe(false);
    const archive = createClipboardItem({"application/zip": new Blob(["zip"]), "text/plain": url});
    await expect(api._clipboardExtractPdfInput([archive])).resolves.toBeNull();
    noWrites();
  });

  it("skips unreadable items and never borrows an adjacent animated link", async () => {
    const broken = {types: ["image/png"], getType: vi.fn().mockRejectedValue(new Error("unavailable"))};
    const file = png("single");
    navigator.clipboard.read.mockResolvedValueOnce([broken, createClipboardItem({"image/png": file}),
      createClipboardItem({"text/plain": "https://example.org/unrelated.gif"})]);
    const result = await api._clipboardReadAndPasteClipboardContent({handleImageInput: input => input});
    expect(result).toEqual({blob: file});
    noWrites();
  });

  it("refuses to collapse independent recordings or PDFs into a single result", async () => {
    const audio = createClipboardItem({"audio/wav": wav});
    const document = createClipboardItem({"application/pdf": pdf});
    await expect(api._clipboardExtractAudioInput([audio, audio])).resolves.toBeNull();
    await expect(api._clipboardExtractPdfInput([document, document])).resolves.toBeNull();
    await expect(api._clipboardExtractPdfInput([audio, document])).resolves.toEqual({blob: pdf});
    await expect(api._clipboardExtractImageInput([audio, document])).resolves.toBeNull();
  });

  it("disables video for a selected scene Note and never creates a Tile on cancel", async () => {
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [env.createControlledPlaceable("Note", {id: "pin"})];
    paste(document.querySelector(".game"), [png("pin"), video, png("alternate")]);
    expect(button(1).disabled).toBe(true);
    dialog().dispatchEvent(new Event("cancel"));
    await flush();
    noWrites();
  });

  it("leaves document-bound rich editors and copied placeables to Foundry", async () => {
    const editor = document.createElement("div");
    editor.tabIndex = 0;
    editor.setAttribute("contenteditable", "true");
    document.body.append(editor);
    const files = [png("one"), png("two")];
    expect(paste(editor, files).preventDefault).not.toHaveBeenCalled();
    canvas.tiles.clipboard = {objects: [{id: "tile"}]};
    expect(paste(document.querySelector(".game"), files).preventDefault).not.toHaveBeenCalled();
    expect(dialog()).toBeNull();
    noWrites();
  });

  it("presents independent async items, closes with no write, then accepts one in a new action", async () => {
    const items = [createClipboardItem({"image/png": png("one")}), createClipboardItem({"application/pdf": pdf})];
    navigator.clipboard.read.mockResolvedValueOnce(items).mockResolvedValueOnce(items);
    const first = api._clipboardReadAndPasteImage();
    await flush();
    expect(button(0).textContent).toContain("one.png");
    expect(button(1).textContent).toContain("rules.pdf");
    dialog().dispatchEvent(new Event("cancel"));
    await expect(first).resolves.toBe(false);
    noWrites();
    const next = api._clipboardReadAndPasteClipboardContent();
    await flush();
    button(1).click();
    await expect(next).resolves.toBe(true);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledWith("Note", expect.anything());
  });

  it("keeps a single compatible field fast and rejects a completely incompatible set", async () => {
    const field = createField({documentName: "Actor"}, "img");
    paste(field, [pdf, video]);
    await flush();
    expect(dialog()).toBeNull();
    noWrites();
    paste(field, [pdf, png("portrait"), video]);
    await flush();
    expect(dialog()).toBeNull();
    expect(field.value).toContain("portrait-");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["choose", "changed", "removed"])("uses the original art field only (%s)", async action => {
    const field = createField({documentName: "Actor"}, "img");
    const files = [png("<b>one"), video, png("two"), new File([], "empty.png")];
    paste(field, files, {"text/plain": "https://example.org/unrelated.pdf"});
    expect(dialog().querySelector("b")).toBeNull();
    expect(button(0).textContent).toContain("<b>one.png");
    expect(button(1).disabled).toBe(true);
    expect(button(1).textContent).toContain("Incompatible");
    expect(button(3).disabled).toBe(true);
    expect(button(3).textContent).toContain("empty");
    if (action === "changed") field.value = "later";
    if (action === "removed") field.remove();
    button(2).click();
    await flush();
    if (action !== "choose") return noWrites();
    expect(field.value).toContain("two-");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["audio", "pdf", "playlist"])("applies %s field compatibility before choosing", async kind => {
    let field;
    if (kind === "pdf") field = createField({documentName: "JournalEntryPage", type: "pdf"}, "src");
    if (kind === "audio") field = createField(env.createPlaceableDocument("AmbientSound", {id: "sound"}), "path");
    if (kind === "playlist") {
      const playlist = env.createPlaylist({id: "pl", name: "Music"});
      const root = document.createElement("section");
      root.id = "playlists";
      root.innerHTML = '<div tabindex="0" data-playlist-id="pl"></div>';
      document.body.append(root);
      field = root.firstElementChild;
      expect(playlist.name).toBe("Music");
    }
    paste(field, [png("picture"), wav, pdf]);
    await flush();
    expect(dialog()).toBeNull();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    if (kind !== "playlist") expect(field.value).toContain(kind === "pdf" ? "rules-" : "sound-");
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["paste", "drop"])("posts one of two identically named files to the original chat audience on %s", async method => {
    const target = createChat();
    env.settingsValues.set("core.messageMode", "self");
    game.release.version = "14.371";
    const files = [png("same"), png("same")];
    const items = files.map(file => ({kind: "file", getAsFile: () => file}));
    const data = createDataTransfer({files, items});
    const event = {target, preventDefault: vi.fn(), stopPropagation: vi.fn()};
    if (method === "paste") api._clipboardOnPaste({...event, clipboardData: data});
    else api._clipboardOnChatDrop({...event, currentTarget: target, dataTransfer: data});
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(dialog().querySelectorAll("div button")).toHaveLength(2);
    env.settingsValues.set("core.messageMode", "public");
    button(1).click();
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(foundry.documents.ChatMessage.create).toHaveBeenCalledWith(expect.anything(), {messageMode: "self"});
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["cancel", "pagehide", "draft", "closed", "disabled"])("preserves chat on %s", async action => {
    const target = createChat();
    if (action === "disabled") env.settingsValues.set("foundry-paste-eater.enable-chat-media", false);
    paste(target, [png("one"), png("two")]);
    if (action === "cancel") dialog().querySelector(":scope > button").click();
    if (action === "pagehide") window.dispatchEvent(new Event("pagehide"));
    if (action === "closed") dialog().dispatchEvent(new Event("close"));
    if (action === "draft") {
      target.value = "new draft";
      button(1).click();
    }
    await flush();
    expect(dialog()).toBeNull();
    noWrites();
  });

  it.each(["audio", "pdf"])("posts the chosen %s to chat with no scene changes", async kind => {
    const target = createChat();
    paste(target, [wav, pdf]);
    button(kind === "audio" ? 0 : 1).click();
    await flush();
    if (kind === "audio") {
      env.dialogInstances.at(-1).data.buttons.card.callback();
      await flush();
    }
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(foundry.documents.ChatMessage.create).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["audio", "media", "pdf", "stale"])("uses the captured canvas selection for %s", async kind => {
    paste(document.querySelector(".game"), [png("tile"), wav, pdf]);
    if (kind === "stale") canvas.activeLayer = canvas.tokens;
    button(kind === "audio" ? 1 : kind === "pdf" ? 2 : 0).click();
    await flush();
    if (kind === "stale") return noWrites();
    if (kind === "audio") {
      env.dialogInstances.at(-1).data.buttons.sound.callback();
      await flush();
    }
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledOnce();
  });

  it("keeps a canceled manual choice open for retry, accepts a later item once", async () => {
    const prompt = api._clipboardOpenScenePastePrompt();
    const target = prompt.querySelector("textarea");
    const items = [png("one"), png("two"), null].map(file => ({kind: "file", getAsFile: () => file}));
    const dispatch = () => {
      const event = new Event("paste", {bubbles: true, cancelable: true});
      Object.defineProperty(event, "clipboardData", {value: createDataTransfer({items})});
      target.dispatchEvent(event);
    };
    dispatch();
    expect(button(2).disabled).toBe(true);
    dialog().querySelector(":scope > button").click();
    await flush();
    expect(prompt.isConnected).toBe(true);
    noWrites();
    dispatch();
    button(1).click();
    await flush();
    expect(prompt.isConnected).toBe(false);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].name).toContain("two-");
  });

  it("does not apply a pending direct choice after the enclosing prompt closes", async () => {
    const prompt = api._clipboardOpenScenePastePrompt();
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"image/png": png("one")}), createClipboardItem({"image/png": png("two")})]);
    const pending = api._clipboardTryScenePastePromptDirectRead(prompt);
    await flush();
    api._clipboardCloseScenePastePrompt(prompt);
    button(0).click();
    await expect(pending).resolves.toBe(false);
    noWrites();
  });
});
