import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("CA17 FILE01 FILE03 FILE07 FILE08 FILE10 · Paste from the Placeables sidebar", () => {
  let env, row, tab, doc, other, render;
  const chooser = () => document.querySelector(".placeable-row-paste");
  const open = () => row.querySelector("[data-paste-row]").click();
  const apply = () => chooser().querySelector("footer button:last-child");
  const image = () => new File(["image"], "tile.png", {type: "image/png"});
  const pdf = () => new File(["doc"], "handout.pdf", {type: "application/pdf"});
  const sound = () => new File(["sound"], "clip.wav", {type: "audio/wav"});
  const video = () => new File(["movie"], "fx.webm", {type: "video/webm"});

  function mount(type = "Tile", props = {}) {
    const Tab = class {};
    CONFIG[type] = {sidebar: {applicationClass: Tab}};
    const key = {Tile: "tiles", Token: "tokens", Note: "notes", AmbientSound: "sounds"}[type];
    doc = Object.assign(env.createPlaceableDocument(type), {parent: canvas.scene, viewed: true, object: {}}, props);
    canvas.scene[key]?.contents.push(doc);
    canvas.scene.getEmbeddedDocument = (name, id) => name === type && id === doc.id ? doc : null;
    const element = document.createElement("section");
    row = document.createElement("li");
    row.className = "placeable-entry";
    row.dataset.entryId = doc.id;
    element.append(row);
    document.body.append(element);
    tab = Object.assign(new Tab(), {rendered: true, documentClass: {documentName: type}, element,
      isEntryVisible: vi.fn(() => true)});
    tab.options = {directory: {tab}};
    render = () => env.onHandlers.renderPlaceableTab(tab, element);
    render();
  }

  function paste(file, text = "", extra = {}) {
    const event = new Event("paste", {bubbles: true, cancelable: true});
    Object.assign(event, {clipboardData: createDataTransfer({files: file ? [file] : [], data: {"text/plain": text}})}, extra);
    chooser().querySelector("textarea").dispatchEvent(event);
    return event;
  }

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    canvas.level = {id: "ground", parent: canvas.scene};
    other = env.createControlledPlaceable("Tile");
    canvas.tiles.controlled = [other];
    canvas.scene.tiles.contents.push(other.document);
  });
  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
    expect(other.document.update).not.toHaveBeenCalled();
    expect(canvas.tiles.controlled).toEqual([other]);
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([["Token", image], ["Tile", video], ["Note", image]])("changes only the chosen %s artwork", async (type, make) => {
    await game.settings.set("foundry-paste-eater", "selected-token-paste-mode", "actor-art");
    mount(type, {actorLink: true, actor: env.createActor()});
    render();
    expect(row.querySelectorAll("button")).toHaveLength(1);
    const native = vi.fn();
    row.addEventListener("click", native);
    open();
    expect(native).not.toHaveBeenCalled();
    expect(paste(make()).defaultPrevented).toBe(true);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    apply().click();
    await flush();
    expect(doc.update).toHaveBeenCalledOnce();
    expect(doc.texture.src).toContain(type === "Tile" ? ".webm" : ".png");
    expect(doc.actor.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("reuses a single Token handout, ignoring a selected Note", async () => {
    mount("Token");
    const pin = env.createControlledPlaceable("Note");
    canvas.notes.controlled = [pin];
    open();
    paste(null, "The hidden door");
    apply().click();
    await flush();
    expect(doc.setFlag).toHaveBeenCalledOnce();
    open();
    paste(pdf());
    apply().click();
    await flush();
    expect(game.journal.contents).toHaveLength(1);
    expect(game.journal.contents[0].pages.contents.map(page => page.type)).toEqual(["text", "pdf"]);
    expect(canvas.scene.notes.contents).toHaveLength(1);
    expect(pin.document.update).not.toHaveBeenCalled();
  });

  it("rejects Note video, appends text and attaches a PDF to that Note", async () => {
    const entry = env.createJournalEntry({pages: [{type: "text", id: "intro"}]});
    mount("Note", {entryId: entry.id, pageId: "intro"});
    open();
    paste(video());
    expect(apply().disabled).toBe(true);
    paste(null, "Meet here");
    apply().click();
    await flush();
    expect(entry.pages.get("intro").text.content).toContain("Meet here");
    open();
    paste(pdf());
    apply().click();
    await flush();
    expect(entry.pages.get(doc.pageId).type).toBe("pdf");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("updates just one recording path and respects cancellation", async () => {
    mount("AmbientSound");
    open();
    paste(image());
    expect(apply().disabled).toBe(true);
    paste(sound());
    chooser().querySelector("button").click();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    open();
    paste(sound());
    apply().click();
    await flush();
    expect(doc.update).toHaveBeenCalledWith({path: expect.stringContaining(".wav")});
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["id", "level", "remove", "permission", "hide", "filter", "lock", "policy", "disabled"])(
    "declines a stale or blocked %s before upload", async reason => {
      mount();
      open();
      paste(image());
      if (reason === "id") row.dataset.entryId = "different";
      if (reason === "level") canvas.level = {id: "upper"};
      if (reason === "remove") row.remove();
      if (reason === "permission") doc.canUserModify.mockReturnValue(false);
      if (reason === "hide") doc.hidden = true;
      if (reason === "filter") tab.isEntryVisible.mockReturnValue(false);
      if (reason === "lock") doc.locked = true;
      if (reason === "policy") await game.settings.set("foundry-paste-eater", "paste-rules", '{"Tile.image":"native"}');
      if (reason === "disabled") await game.settings.set("foundry-paste-eater", "enable-tile-replacement", false);
      apply().click();
      await flush();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(doc.update).not.toHaveBeenCalled();
      expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    });

  it.each(["Region", "AmbientLight", "Wall"])("leaves an unsupported %s alone", type => {
    mount(type);
    expect(row.querySelector("button")).toBeNull();
  });

  it.each(["Drawing", "Wall"])("opens the exact %s field for native sheet review", async type => {
    mount(type, {door: 1, animation: {type: "slide"}});
    const form = document.createElement("form");
    form.innerHTML = '<file-picker name="' + (type === "Drawing" ? "texture" : "animation.texture") + '"><input></file-picker>';
    document.body.append(form);
    doc.sheet = {form, render: vi.fn(), changeTab: vi.fn(), isEditable: true, document: doc};
    open();
    await flush();
    expect(document.activeElement).toBe(form.querySelector("input"));
    expect(doc.update).not.toHaveBeenCalled();
  });

  it("preserves native modifier and refuses mixed providers and a denied Player", async () => {
    mount();
    open();
    expect(paste(image(), "", {shiftKey: true}).defaultPrevented).toBe(false);
    paste(image(), "https://example.org/clip");
    expect(apply().disabled).toBe(true);
    chooser().querySelector("button").click();
    game.user.isGM = false;
    mount("Tile", {canUserModify: () => false});
    expect(row.querySelector("button")).toBeNull();
  });
});
