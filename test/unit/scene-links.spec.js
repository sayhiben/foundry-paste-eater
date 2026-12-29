import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("SC05 SC06 FILE01 FILE08 FILE10 · stage a new Scene link", () => {
  let env, scene, form, entry, playlist, sheet;
  const dialog = () => document.querySelector("dialog.document-draft");
  const save = () => dialog().querySelector("footer button:last-child");
  const open = (field = "journalEntryPage") => form.querySelector('[data-scene-attach="' + field + '"]').click();
  function paste(text, ...files) {
    const event = new Event("paste", {bubbles: true, cancelable: true});
    event.clipboardData = createDataTransfer({data: {"text/plain": text}, files});
    dialog().querySelector("textarea").dispatchEvent(event);
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    scene = {id: "s", documentName: "Scene", name: "Caves", canUserModify: () => true, update: vi.fn()};
    game.scenes = new Map([[scene.id, scene]]);
    entry = env.createJournalEntry({id: "e", name: "Atlas", pages: [{id: "p"}]});
    playlist = env.createPlaylist({id: "a", name: "Waves", sounds: [{id: "t"}]});
    CONFIG.Playlist = {documentClass: foundry.documents.Playlist};
    CONFIG.JournalEntry.documentClass = {...foundry.documents.JournalEntry, canUserCreate: vi.fn(() => true)};
    foundry.applications.sheets = {SceneConfig: class {}};
    form = document.createElement("form");
    form.innerHTML = '<select name="journal"><option>e</option><option></option></select>' +
      '<select name="journalEntryPage"><option>p</option><option></option></select>' +
      '<select name="playlist"><option>a</option><option></option></select>' +
      '<select name="playlistSound"><option>t</option><option></option></select>';
    document.body.append(form);
    sheet = Object.assign(new foundry.applications.sheets.SceneConfig(), {document: scene, rendered: true,
      isEditable: true, form, element: form});
    env.onHandlers.renderSceneConfig(sheet);
  });
  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
    expect(scene.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it("prefers the reference control for UUIDs and creates a single text page on confirmation", async () => {
    env.onHandlers.renderSceneConfig(sheet);
    expect(form.querySelectorAll("[data-scene-attach]")).toHaveLength(2);
    open();
    expect(dialog().textContent).toContain("Atlas");
    paste("@UUID[JournalEntry.e.JournalEntryPage.p]");
    expect(save().disabled).toBe(true);
    paste("Look for the <lantern>");
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    save().click();
    await flush();
    expect(entry.pages.contents).toHaveLength(2);
    expect(entry.pages.contents[1].text.content).toContain("&lt;lantern&gt;");
    expect(form.elements.journalEntryPage.value).toBe(entry.pages.contents[1].id);
    expect(form.elements.playlistSound.value).toBe("t");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("adds a PDF to a new GM-only parent when both fields are empty", async () => {
    form.elements.journal.value = form.elements.journalEntryPage.value = "";
    open();
    paste("", new File(["pdf"], "sheet.pdf", {type: "application/pdf"}));
    save().click();
    await flush();
    const added = game.journal.get(form.elements.journal.value);
    expect(added.ownership).toEqual({default: 0});
    expect(added.pages.contents[0].type).toBe("pdf");
    expect(form.elements.journalEntryPage.value).toBe(added.pages.contents[0].id);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("supports a new stopped PlaylistSound without changing the previous track", async () => {
    open("playlistSound");
    paste("", new File(["img"], "pic.png", {type: "image/png"}));
    expect(save().disabled).toBe(true);
    paste("", new File(["audio"], "song.wav", {type: "audio/wav"}));
    save().click();
    await flush();
    expect(playlist.createEmbeddedDocuments.mock.calls[0][1][0]).toMatchObject({name: "Caves music", playing: false});
    expect(playlist.sounds.contents[0].update).not.toHaveBeenCalled();
    expect(form.elements.playlistSound.value).toBe(playlist.sounds.contents[1].id);
    scene.active = true;
    open("playlistSound");
    expect(dialog()).toBeNull();
  });

  it.each(["cancel", "owner", "selection", "sharing", "permission", "removed"])("stops before storage on %s", async reason => {
    open();
    paste("", new File(["pdf"], "sheet.pdf", {type: "application/pdf"}));
    if (reason === "owner") entry.isOwner = false;
    if (reason === "selection") form.elements.journalEntryPage.value = "";
    if (reason === "sharing") entry.ownership.default = 2;
    if (reason === "permission") game.user.isGM = false;
    if (reason === "removed") form.remove();
    if (reason === "cancel") dialog().querySelector("button").click();
    else save().click();
    await flush();
    expect(dialog()).toBeNull();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });
});
