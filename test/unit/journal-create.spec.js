import {readFileSync} from "node:fs";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("JO01 JO02 JO03 DI07 FILE01 FILE07 FILE08 FILE10 explicit Journal creation", () => {
  let env, root, entry, sheet, directory, render;
  const dialog = () => document.querySelector("dialog.document-draft");
  const create = () => dialog().querySelector("footer button:last-child");
  const field = () => dialog().querySelector("textarea");
  const paste = (files = [], data = {}) => {
    const event = new Event("paste", {bubbles: true, cancelable: true});
    Object.defineProperty(event, "clipboardData", {value: createDataTransfer({files, data})});
    field().dispatchEvent(event);
    return event;
  };
  const action = selector => root.querySelector(selector + " [data-paste-create]").click();
  const file = (name = "clip.wav", type = "audio/wav") => new File(["data"], name, {type});

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    root = document.createElement("section");
    root.innerHTML = '<aside class="journal-sidebar"><footer><button data-action="createPage"></button></footer>' +
      '<li class="category" data-category-id="b"></li><li class="category" data-category-id="bad"></li></aside>' +
      '<div class="directory-header"><button data-action="createEntry"></button></div>' +
      '<div data-folder-id="folder"><button data-action="createEntry"></button></div>';
    document.body.append(root);
    entry = env.createJournalEntry({pages: [{name: "First"}]});
    entry.pages.contents[0].sort = 10;
    entry.documentName = "JournalEntry";
    entry.categories = new Map([["b", {name: "Later"}]]);
    sheet = {document: entry, isEditable: true};
    render = () => env.onHandlers.renderJournalEntrySheet(sheet, root);
    const folders = new Map([["folder", {name: "Atlas", id: "folder", type: "JournalEntry"}]]);
    directory = {collection: {folders}, documentName: "JournalEntry",
      documentClass: {canUserCreate: vi.fn(() => true), create: vi.fn(async () => ({}))}};
    game.collections = new Map([["JournalEntry", directory.collection]]);
  });

  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
  });

  const svg = () => new File([readFileSync("test/assets/test-token.svg")], "test-token.svg", {type: "image/svg+xml"});
  const setMode = mode => game.settings.set("foundry-paste-eater", "svg-upload-mode", mode);

  it.each([".category", ".directory-header"])("FILE06 keeps SVG cancellation and retry available in %s", async selector => {
    render();
    env.onHandlers.renderDocumentDirectory(directory, root);
    await setMode("ask");
    action(selector);
    paste([svg()]);
    expect(create().disabled).toBe(true);
    expect(dialog().querySelector('[role="status"]').textContent).toContain("Export a PNG");
    expect(dialog().dispatchEvent(new Event("cancel", {cancelable: true}))).toBe(true);
    dialog().querySelector("button").click();
    expect(dialog()).toBeNull();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(directory.documentClass.create).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();

    await setMode("svg");
    action(selector);
    paste([svg()]);
    create().click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(env.dialogInstances).toHaveLength(0);
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(directory.documentClass.create).toHaveBeenCalledTimes(selector === ".directory-header" ? 1 : 0);
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledTimes(selector === ".category" ? 1 : 0);
  });

  it("rechecks SVG choice before submission and allows a replacement in the same draft", async () => {
    render();
    action("footer");
    paste([svg()]);
    expect(create().disabled).toBe(false);
    await setMode("ask");
    create().click();
    await flush();
    expect(env.dialogInstances).toHaveLength(0);
    expect(dialog().querySelector("button").disabled).toBe(false);
    expect(dialog().textContent).toContain("Export a PNG");
    expect(create().disabled).toBe(true);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    paste([file("art.png", "image/png")]);
    create().click();
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledTimes(1);
  });

  it("never opens a nested SVG prompt if the mode changes during validation", async () => {
    render();
    action("footer");
    paste([svg()]);
    create().click();
    await setMode("ask");
    await flush();
    expect(env.dialogInstances).toHaveLength(0);
    expect(dialog()).toBeNull();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each([["intro.pdf", "application/pdf", "pdf"], ["still.gif", "image/gif", "image"],
    ["clip.webm", "video/webm", "video"], ["sound.wav", "audio/wav", "text"]])("appends one %s to the chosen category", async (name, type, expected) => {
    render();
    render();
    expect(root.querySelectorAll("[data-paste-create]")).toHaveLength(2);
    action(".category");
    expect(dialog().textContent).toContain("Later");
    expect(paste([file(name, type)]).defaultPrevented).toBe(true);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    create().click();
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    const page = entry.createEmbeddedDocuments.mock.calls[0][1][0];
    expect(page).toMatchObject({type: expected, category: "b", sort: 10 + (CONST.SORT_INTEGER_DENSITY || 100000)});
    if (expected === "text") expect(page.text.content).toContain("Open audio</a>");
    else expect(page.src).toContain(name.split(".")[0]);
    if (expected === "video") expect(page.video.autoplay).toBe(false);
    expect(page.ownership).toBeUndefined();
    expect(entry.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each([true, false])("ADM09 counts draft uploads when page creation succeeds or fails (success %s)", async success => {
    render();
    const api = env.api._clipboardCreateRuntimeApi();
    if (!success) entry.createEmbeddedDocuments.mockRejectedValueOnce(new Error("private detail"));
    action("footer");
    paste([file()]);
    expect(api.collectMediaAuditReport().usage.session.confirmedWrites).toBe(0);
    create().click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(api.collectMediaAuditReport().usage.session).toMatchObject({
      attempts: 1, confirmedWrites: 1, confirmedBytes: 4, incomplete: success ? 0 : 1,
    });
    expect(JSON.stringify(ui.notifications.warn.mock.calls)).not.toContain("private detail");
    if (!success) expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("4 bytes were saved"));
  });

  it("creates one reviewed entry in the selected folder and never fetches the pasted link", async () => {
    env.onHandlers.renderDocumentDirectory(directory, root);
    action("[data-folder-id]");
    expect(dialog().textContent).toContain("Atlas");
    paste([file()], {"text/plain": "https://example.org/map.png"});
    create().click();
    await flush();
    expect(directory.documentClass.create).toHaveBeenCalledWith({name: "Handout", folder: "folder", pages: [
      expect.objectContaining({type: "text", text: expect.objectContaining({content: expect.stringContaining('href="https://example.org/map.png"')})}),
    ]}, {pack: null, renderSheet: false});
    expect(fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("preserves editable text and lets the user cancel without writing", () => {
    render();
    action("footer");
    paste([file(), file()]);
    expect(create().disabled).toBe(true);
    paste([], {"text/html": "<p>Safe</p><script>unsafe</script>"});
    expect(field().value).toBe("Safe");
    field().value = "Changed";
    field().dispatchEvent(new Event("input"));
    dialog().querySelector("input").dispatchEvent(new Event("input"));
    dialog().querySelector("button").click();
    expect(dialog()).toBeNull();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("aborts with no writes on permission, category, audience or folder changes", async () => {
    sheet.isEditable = false;
    render();
    expect(root.querySelector("[data-paste-create]")).toBeNull();
    sheet.isEditable = true;
    render();
    action(".category");
    paste([file()]);
    entry.categories.clear();
    create().click();
    await flush();
    action("footer");
    paste([file()]);
    entry.ownership.default = 2;
    create().click();
    await flush();
    env.onHandlers.renderDocumentDirectory(directory, root);
    action("[data-folder-id]");
    paste([file()]);
    directory.collection.folders.clear();
    create().click();
    await flush();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(directory.documentClass.create).not.toHaveBeenCalled();
  });

  it("guards pack access and handles a failed upload locally", async () => {
    Object.assign(directory.collection, {collection: "world.pack", testUserPermission: () => true, locked: true});
    game.packs = new Map([["world.pack", directory.collection]]);
    env.onHandlers.renderDocumentDirectory(directory, root);
    expect(root.querySelector("[data-paste-create]")).toBeNull();
    directory.collection.locked = false;
    env.onHandlers.renderDocumentDirectory(directory, root);
    action(".directory-header");
    paste([file()]);
    env.MockFilePicker.upload.mockRejectedValueOnce(new Error("private"));
    create().click();
    dialog().dispatchEvent(new Event("cancel"));
    await flush();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("Could not finish"));
    expect(directory.documentClass.create).not.toHaveBeenCalled();
  });

  it("refuses an unavailable destination and a changed owner after upload", async () => {
    render();
    sheet.locked = true;
    action("footer");
    expect(dialog()).toBeNull();
    sheet.locked = false;
    action("footer");
    paste([file()]);
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      sheet.isEditable = false;
      return {path: "file.wav"};
    });
    create().click();
    await flush();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });
});
