import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {downloadFixture} from "./download-fixtures.js";
import {createDataTransfer, flush, withMockImage, withMockVideo} from "./spec-helpers.js";

describe("JO05 JO06 ED05 ED06 · FILE03 FILE05 FILE07 URL11", () => {
  let env, api;
  class JournalEntryPageImageSheet {}
  class JournalEntryPageVideoSheet {}

  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
    foundry.applications.sheets = {journal: {JournalEntryPageImageSheet, JournalEntryPageVideoSheet}};
  });

  function open(type = "image") {
    const root = document.createElement("form");
    root.dataset.appid = "page";
    root.innerHTML = `<file-picker name="src" type="${type}"><input value="initial"></file-picker>
      <input name="image.caption" value="Caption"><video data-edit="src" src="original.webm"></video>`;
    document.body.append(root);
    const entry = env.createJournalEntry({pages: [{type}]});
    const page = Object.assign(entry.pages.contents[0], {parent: entry, documentName: "JournalEntryPage", isOwner: true});
    const sheet = type === "image" ? new JournalEntryPageImageSheet() : new JournalEntryPageVideoSheet();
    const app = Object.assign(sheet, {document: page, element: root, isEditable: true});
    ui.windows.page = app;
    const picker = root.querySelector("file-picker");
    const field = picker.querySelector("input");
    field.focus();
    return {app, page, root, field, picker};
  }

  function paste(target, fileOrText) {
    const options = typeof fileOrText === "string" ? {data: {"text/plain": fileOrText}} : {files: [fileOrText]};
    const event = {target, clipboardData: createDataTransfer(options), preventDefault: vi.fn(), stopPropagation: vi.fn()};
    api._clipboardOnPaste(event);
    return event;
  }

  function expectNoPublication() {
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  }

  it.each([
    ["image", "test-token.png", "image/png"], ["image", "test-animated.gif", "image/gif"],
    ["video", "test-video.webm", "video/webm"],
  ])("stages one %s page from %s without emitting change or updating a preview", async (type, name, mime) => {
    const {page, root, field} = open(type);
    onTestFinished(type === "image" ? withMockImage() : withMockVideo());
    const events = [];
    root.addEventListener("input", e => events.push(e.type));
    root.addEventListener("change", e => events.push(e.type));
    expect(paste(field, new File([readFileSync("test/assets/" + name)], name, {type: mime})).preventDefault).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(field.value).toContain("." + name.split(".").pop() + "?"));
    expect(events).toEqual(["input"]);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload.mock.calls[0][2].type).toBe(mime);
    expect(page.update).not.toHaveBeenCalled();
    expect(root.querySelector("video").getAttribute("src")).toBe("original.webm");
    expect(root.querySelector('[name="image.caption"]').value).toBe("Caption");
    expectNoPublication();
  });

  it("checks the direct source before upload and never stages an unverified external URL", async () => {
    const {field} = open();
    onTestFinished(withMockImage());
    const url = "https://example.org/map.png";
    globalThis.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("blocks");
    expect(field.value).toBe("initial");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    expect(paste(field, url).preventDefault).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(field.value).toContain(".png?"));
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("leaves hosted video, ordinary links, captions and incompatible sources to the editor", () => {
    const {field, root} = open("video");
    for (const input of [
      "https://www.youtube.com/watch?v=example&t=23", "https://example.org/", "https://example.org/cat.jpg",
      "https://example.org/note.pdf", "https://example.org/clip.wav", "caption https://example.org/movie.webm",
      new File(["x"], "photo.png", {type: "image/png"}), new File(["x"], "sound.wav", {type: "audio/wav"}),
    ]) expect(paste(field, input).preventDefault).not.toHaveBeenCalled();
    const caption = root.querySelector('[name="image.caption"]');
    caption.focus();
    expect(paste(caption, "https://example.org/clip.webm").preventDefault).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expectNoPublication();
  });

  it("refuses a stale, mismatched or read-only source, including a page removed from its entry", () => {
    const {app, picker, page, field} = open();
    for (const change of [{isView: true}, {isEditable: false}, {isVisible: false}]) {
      ui.windows.page = Object.assign(new JournalEntryPageImageSheet(), app, change);
      expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    }
    ui.windows.page = {...app};
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    ui.windows.page = app;
    picker.setAttribute("type", "video");
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    picker.setAttribute("type", "image");
    page.parent.pages.set(page.id, {});
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
  });

  it("rechecks the page after a download or selection change, and requires update rights beforehand", async () => {
    const {page, field, root} = open();
    const url = "https://example.org/map.png";
    Object.assign(game.user, {isGM: false, role: 1});
    page.isOwner = false;
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("editable");
    expect(globalThis.fetch).not.toHaveBeenCalled();
    page.isOwner = true;
    onTestFinished(withMockImage());
    globalThis.fetch.mockImplementationOnce(async () => {
      root.remove();
      return downloadFixture("test-token.png", "image/png");
    });
    await expect(api._clipboardHandleArtFieldImageInput({url}, field)).rejects.toThrow("editable");
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(field.value).toBe("initial");
    expectNoPublication();
  });

  async function insertDialog({unbound = false, overlap = false} = {}) {
    const {page, root} = open("text");
    root.innerHTML = `<prose-mirror data-document-uuid="${page.uuid}">
      <menu class="editor-menu"><button type="button" data-action="image"></button></menu>
      <div class="ProseMirror" tabindex="0" contenteditable="true"></div></prose-mirror>`;
    const editor = root.querySelector("prose-mirror");
    const dialog = document.createElement("dialog");
    dialog.className = "application menu-dialog prosemirror";
    dialog.open = true;
    dialog.innerHTML = `<form><file-picker type="image" name="src"><input></file-picker><input name="alt" value="Keep me">
      <input name="width" value="600"><button type="button" name="save">Insert</button></form>`;
    if (!unbound) root.querySelector("button").click();
    if (overlap) root.querySelector("button").click();
    root.querySelector(".ProseMirror").focus();
    document.body.append(dialog);
    await flush();
    const field = dialog.querySelector("input");
    field.focus();
    return {field, editor, dialog, page};
  }

  it("stages an image only in the dialog opened by the matching editor and leaves Insert to the user", async () => {
    const {field, editor, dialog, page} = await insertDialog();
    const insert = vi.fn();
    dialog.querySelector("button").onclick = insert;
    onTestFinished(withMockImage());
    const blob = await downloadFixture("test-token.png", "image/png").blob();
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(field.value).toContain(".png?");
    expect(dialog.querySelector('[name="alt"]').value).toBe("Keep me");
    expect(dialog.querySelector('[name="width"]').value).toBe("600");
    expect(insert).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(page.update).not.toHaveBeenCalled();
    editor.classList.add("editing-source");
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    editor.classList.remove("editing-source");
    editor.dataset.documentUuid = "other";
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    expectNoPublication();
  });

  it.each([{unbound: true}, {overlap: true}])("ignores unattributed or ambiguous source dialogs (%j)", async options => {
    const {field} = await insertDialog(options);
    expect(api._clipboardGetFocusedArtFieldTarget(field)).toBeNull();
    expect(paste(field, "https://example.org/map.png").preventDefault).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("stops when Insert Image closes during validation", async () => {
    const {field, dialog} = await insertDialog();
    onTestFinished(withMockImage());
    const blob = await downloadFixture("test-token.png", "image/png").blob();
    const pending = api._clipboardHandleArtFieldImageInput({blob}, field);
    dialog.remove();
    await expect(pending).rejects.toThrow("editable");
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expectNoPublication();
  });
});
