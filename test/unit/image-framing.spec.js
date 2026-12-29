import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {downloadFixture} from "./download-fixtures.js";
import {createDataTransfer, withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const moduleId = "foundry-paste-eater";
const fixture = (name = "test-token.png", type = "image/png") =>
  new File([readFileSync("test/assets/" + name)], name, {type});
const dialog = () => document.querySelector("dialog.pe-frame-dialog[open]");
const button = action => document.querySelector('[data-frame-action="' + action + '"]');
const ready = () => vi.waitFor(() => expect(dialog()).toBeTruthy(), {interval: 5});

describe("CA03 CA07–08 CA17 AR01–03 AR05–07 AR10 CT02–03 DI02 • still image framing", () => {
  let env, api, framing, source, draw, encode, upload;
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true, testFraming: true});
    api = env.api;
    upload = env.MockFilePicker.upload;
    framing = require("../../src/ui/image-framing");
    canvas.activeLayer = canvas.tokens;
    source = {width: 320, height: 120, close: vi.fn()};
    vi.stubGlobal("createImageBitmap", vi.fn(async () => source));
    draw = vi.fn();
    vi.spyOn(window.HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({
      drawImage: draw, clearRect: vi.fn(), fillRect: vi.fn(), strokeRect: vi.fn(),
    }));
    encode = vi.spyOn(window.HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation(callback => callback(new Blob(["cropped"], {type: "image/png"})));
    const proto = window.HTMLDialogElement.prototype;
    proto.showModal = function() { this.open = true; };
    proto.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    onTestFinished(withMockImage());
  });
  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function select() {
    const actor = env.createActor({id: "hero"});
    actor.canUserModify = () => true;
    const token = id => env.createControlledPlaceable("Token", {id, actor, actorLink: true});
    canvas.tokens.controlled = [token("one"), token("two")];
    canvas.scene.tokens.contents = [...canvas.tokens.controlled, token("extra")].map(t => t.document);
    return actor;
  }

  it("rounds and clamps every edge in source pixels", () => {
    expect(framing.frameBounds(source, -3, 128, 24.4, 30)).toEqual({x: 0, y: 90, width: 24, height: 30});
    expect(framing.frameBounds(source, 999, -1, 0.1, 350)).toEqual({x: 319, y: 0, width: 1, height: 120});
  });

  it("moves the frame in source pixels while the primary pointer is captured", async () => {
    select();
    const pending = api._clipboardHandleImageBlob(fixture());
    await ready();
    const stage = dialog().querySelector("canvas");
    stage.getBoundingClientRect = () => ({left: 10, top: 10, width: 160, height: 60});
    stage.setPointerCapture = vi.fn();
    stage.hasPointerCapture = id => id === 2;
    const point = {pointerId: 2, isPrimary: true, button: 0, clientX: 90, clientY: 40};
    stage.onpointerdown({...point, isPrimary: false});
    expect(stage.setPointerCapture).not.toHaveBeenCalled();
    stage.onpointerdown(point);
    expect(stage.setPointerCapture).toHaveBeenCalledWith(2);
    stage.onpointermove({...point, clientX: 160});
    stage.onlostpointercapture();
    stage.onpointermove(point);
    button("crop").click();
    await expect(pending).resolves.toBe(true);
    expect(draw).toHaveBeenCalledWith(source, 200, 0, 120, 120, 0, 0, 120, 120);
  });

  it("combines scope counts and one crop for the selection with a scene-only default", async () => {
    const actor = select();
    const file = fixture();
    const pending = api._clipboardHandleImageBlob(file);
    await ready();
    expect(dialog().textContent).toContain("2 selected Tokens");
    expect(dialog().textContent).toContain("1 additional linked Token");
    expect(dialog().querySelector("[data-frame-choice]").value).toBe("sceneOnly");
    expect(env.dialogInstances).toHaveLength(0);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    const stage = dialog().querySelector("canvas");
    stage.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowRight", shiftKey: true}));
    button("crop").click();
    await expect(pending).resolves.toBe(true);
    expect(draw).toHaveBeenLastCalledWith(source, 110, 0, 120, 120, 0, 0, 120, 120);
    expect(encode).toHaveBeenCalledExactlyOnceWith(expect.any(Function), "image/png");
    expect(upload).toHaveBeenCalledOnce();
    expect(upload.mock.calls[0][2]).toMatchObject({size: 7, type: "image/png"});
    expect(canvas.scene.updateEmbeddedDocuments.mock.calls[0][1]).toHaveLength(2);
    expect(actor.update).not.toHaveBeenCalled();
    expect(source.close).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(document.querySelector(".game"));
  });

  it("allows full frame in the actor type chooser and never stores a derivative", async () => {
    const original = fixture();
    const pending = api._clipboardHandleImageBlob(original);
    await ready();
    const scope = dialog().querySelector("[data-frame-choice]");
    expect(scope.value).toBe("systemDefault");
    scope.value = "actorless";
    button("full").click();
    await expect(pending).resolves.toBe(true);
    expect(upload.mock.calls[0][2].size).toBe(original.size);
    expect(encode).not.toHaveBeenCalled();
    expect(game.actors.contents).toHaveLength(0);
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledOnce();
  });

  it("keeps a failed crop open and allows retry, zoom and reset in strict Actor mode", async () => {
    const actor = select();
    await game.settings.set(moduleId, "selected-token-paste-mode", "actor-art");
    encode.mockImplementationOnce(callback => callback(null));
    const pending = api._clipboardHandleImageBlob(fixture());
    await ready();
    expect(dialog().querySelector("[data-frame-choice]")).toBeNull();
    const zoom = dialog().querySelector("[data-frame-zoom]");
    zoom.value = "2";
    zoom.dispatchEvent(new Event("input"));
    expect(dialog().querySelector("output").textContent).toContain("60 × 60");
    button("crop").click();
    await vi.waitFor(() => expect(dialog().querySelector('[role="alert"]').textContent).toContain("try again"));
    expect(upload).not.toHaveBeenCalled();
    dialog().querySelector("[data-frame-reset]").click();
    expect(zoom.value).toBe("1");
    button("crop").click();
    await expect(pending).resolves.toBe(true);
    expect(actor.update).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledOnce();
  });

  it.each(["cancel", "close", "escape", "pagehide", "stale", "lost rights"])("stops before storage on %s", async mode => {
    const actor = select();
    const pending = api._clipboardHandleImageBlob(fixture());
    await ready();
    if (mode === "cancel") button("cancel").click();
    else if (mode === "close") dialog().close();
    else if (mode === "pagehide") window.dispatchEvent(new Event("pagehide"));
    else if (mode === "escape") button("full").dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
    else {
      if (mode === "stale") canvas.tokens.controlled = [];
      else {
        game.user.isGM = false;
        canvas.tokens.controlled[0].document.canUserModify.mockReturnValue(false);
      }
      button("full").click();
    }
    if (["stale", "lost rights"].includes(mode)) await expect(pending).rejects.toThrow();
    else await expect(pending).resolves.toBe(false);
    expect(source.close).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(actor.update).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("uses source proportions and EXIF orientation for a portrait, free framing and explicit consent", async () => {
    const file = new File(["jpeg"], "hero.jpg", {type: "image/jpeg"});
    const pending = framing.frameImage(file, "portrait", {confirm: "Replace <hero> now"});
    await ready();
    expect(globalThis.createImageBitmap).toHaveBeenCalledWith(file, {imageOrientation: "from-image"});
    expect(dialog().querySelector("[data-frame-shape]").value).toBe("free");
    expect(dialog().querySelector("output").textContent).toContain("Crop 320 × 120");
    const slider = dialog().querySelector(".pe-frame-size input");
    slider.value = "50";
    slider.dispatchEvent(new Event("input"));
    expect(dialog().querySelector("output").textContent).toContain("Crop 160 × 120");
    expect(dialog().querySelector("hero")).toBeNull();
    expect(button("full").disabled).toBe(true);
    expect(button("crop").disabled).toBe(true);
    dialog().querySelector("[data-frame-confirm]").click();
    button("crop").click();
    await expect(pending).resolves.toMatchObject({type: "image/png", size: 7});
    expect(draw).toHaveBeenLastCalledWith(source, 80, 0, 160, 120, 0, 0, 160, 120);
  });

  it("skips just the destination until Undo, keeping confirmation for everyone", async () => {
    const confirm = vi.fn(async () => false);
    foundry.applications.api = {DialogV2: {confirm}};
    game.user.isGM = false;
    const file = fixture();
    const pending = framing.frameImage(file, "portrait");
    await ready();
    dialog().querySelector("[data-frame-skip]").click();
    button("full").click();
    await expect(pending).resolves.toBe(file);
    expect(framing.asksForFrame(file, "avatar")).toBe(true);
    expect(framing.asksForFrame(file, "portrait")).toBe(false);
    await expect(framing.frameImage(file, "portrait", {confirm: "Save now?"})).resolves.toBeNull();
    expect(confirm).toHaveBeenCalledOnce();
    document.querySelector('[data-resume="portrait"]').click();
    expect(framing.asksForFrame(file, "portrait")).toBe(true);
    expect(game.settings.set).not.toHaveBeenCalled();
  });

  it("ADM03 FILE03 ignores animations, vectors, videos and fields without a matching document", async () => {
    const target = (documentName, fieldName, prototypeActor) =>
      framing.frameDestination({document: {documentName}, fieldName, prototypeActor});
    expect(target("Token", "ring.subject.texture")).toBe("token");
    expect(target("Actor", "texture.src", {documentName: "Actor"})).toBe("token");
    expect(target("Actor", "img")).toBe("portrait");
    expect(target("User", "avatar")).toBe("avatar");
    expect(target("CombatantGroup", "img")).toBe("combatant");
    expect(target("Item", "img")).toBeNull();
    expect(target("Tile", "texture.src")).toBeNull();
    expect(target("ActiveEffect", "img")).toBeNull();
    for (const file of [fixture("test-animated.gif", "image/gif"), fixture("test-token.svg", "image/svg+xml"),
      new File(["video"], "hero.webm", {type: "video/webm"})]) {
      await expect(framing.frameImage(file, "token")).resolves.toBe(file);
    }
    expect(globalThis.createImageBitmap).not.toHaveBeenCalled();
  });

  it("reviews an Actor draft in its original dialog and carries the original into policy checks", async () => {
    const save = vi.fn(async () => true);
    const trigger = document.createElement("button");
    document.body.append(trigger);
    require("../../src/ui/document-draft").openDraft(trigger, {
      title: "Create Actor", action: "Create", name: "Hero", destination: "Actors", kinds: ["image"],
      current: () => true, save, portrait: true,
    });
    const paste = new Event("paste", {bubbles: true, cancelable: true});
    const file = fixture();
    Object.defineProperty(paste, "clipboardData", {value: createDataTransfer({files: [file]})});
    document.querySelector("dialog textarea").dispatchEvent(paste);
    await vi.waitFor(() => expect(button("crop")).toBeTruthy());
    expect(document.querySelectorAll("dialog")).toHaveLength(1);
    expect(save).not.toHaveBeenCalled();
    button("crop").click();
    await vi.waitFor(() => expect(save).toHaveBeenCalledOnce());
    expect(save.mock.calls[0][0].file).toMatchObject({blob: {size: 7}, original: file});
  });

  it("frames a pinned Token row once while keeping another selection and strict Actor defaults untouched", async () => {
    env.onceHandlers.init();
    await game.settings.set(moduleId, "selected-token-paste-mode", "actor-art");
    const actor = select();
    class Tab {}
    CONFIG.Token = {sidebar: {applicationClass: Tab}};
    canvas.level = {id: "ground", parent: canvas.scene};
    const token = Object.assign(canvas.scene.tokens.contents[2], {parent: canvas.scene, viewed: true, object: {}});
    canvas.scene.getEmbeddedDocument = (type, id) => type === "Token" && id === token.id ? token : null;
    const element = document.createElement("section");
    element.innerHTML = '<li class="placeable-entry" data-entry-id="extra"></li>';
    document.body.append(element);
    const tab = Object.assign(new Tab(), {element, rendered: true, documentClass: {documentName: "Token"},
      isEntryVisible: () => true});
    tab.options = {directory: {tab}};
    env.onHandlers.renderPlaceableTab(tab, element);
    element.querySelector("button").click();
    const paste = new Event("paste", {bubbles: true, cancelable: true});
    Object.defineProperty(paste, "clipboardData", {value: createDataTransfer({files: [fixture()]})});
    document.querySelector("dialog textarea").dispatchEvent(paste);
    await vi.waitFor(() => expect(button("full")).toBeTruthy());
    expect(dialog()).toBeNull();
    button("crop").click();
    await vi.waitFor(() => expect(token.update).toHaveBeenCalledOnce());
    expect(actor.update).not.toHaveBeenCalled();
    for (const other of canvas.tokens.controlled) expect(other.document.update).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledOnce();
    expect(source.close).toHaveBeenCalledOnce();
    expect(globalThis.createImageBitmap).toHaveBeenCalledOnce();
  });

  it("updates only a synthetic Actor after confirming the immediate save in its portrait review", async () => {
    class Sheet {}
    const confirm = vi.fn();
    foundry.applications.api = {DocumentSheetV2: Sheet, DialogV2: {confirm}};
    const form = document.createElement("form");
    form.dataset.appid = "hero";
    form.innerHTML = '<header class="sheet-header"><img data-action="editImage" data-edit="img" src="old.png"></header>';
    document.body.append(form);
    const actor = {documentName: "Actor", name: "Hero", id: "hero", img: "old.png", isOwner: true,
      isToken: true, update: vi.fn(async () => {}), parent: {update: vi.fn()}};
    actor.token = {actor};
    const app = Object.assign(new Sheet(), {document: actor, form, element: form, isEditable: true,
      options: {form: {submitOnChange: true}}});
    ui.windows.hero = app;
    api._clipboardOnRenderPortrait(app);
    const target = form.querySelector("img");
    target.focus();
    const pending = api._clipboardHandleArtFieldImageInput({blob: fixture()}, target);
    await ready();
    expect(button("full").disabled).toBe(true);
    dialog().querySelector("[data-frame-confirm]").click();
    button("full").click();
    await expect(pending).resolves.toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(actor.update).toHaveBeenCalledExactlyOnceWith({img: expect.stringContaining(".png")});
    expect(actor.parent.update).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(target);
    expect(upload).toHaveBeenCalledOnce();
  });

  it("URL10 previews a square avatar from a direct link and respects a changed form before any upload", async () => {
    class Sheet {}
    foundry.applications.api = {DocumentSheetV2: Sheet};
    game.user.isGM = false;
    game.user.role = 1;
    const form = document.createElement("form");
    form.dataset.appid = "avatar";
    form.innerHTML = '<file-picker name="avatar" type="image"><input></file-picker>';
    document.body.append(form);
    const user = {documentName: "User", id: game.user.id, update: vi.fn(), isOwner: true};
    ui.windows.avatar = Object.assign(new Sheet(), {form, element: form, document: user, isEditable: true});
    const field = form.querySelector("input");
    field.focus();
    source.width = source.height;
    globalThis.fetch.mockResolvedValueOnce(downloadFixture("test-token.png", "image/png"));
    const pending = api._clipboardHandleArtFieldImageInput({url: "https://example.org/hero.png"}, field);
    await ready();
    expect(dialog().querySelector("output").textContent).toContain("120 × 120");
    field.value = "another.png";
    button("full").click();
    await expect(pending).rejects.toThrow("no longer editable");
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(user.update).not.toHaveBeenCalled();
    expect(field.value).toBe("another.png");
  });

  it("binds adapter confirmation and framing to the original File, including a cancelled batch", async () => {
    const file = fixture();
    const {gestureUploads} = require("../../src/storage/gesture-uploads");
    const options = {frame: "portrait", confirm: "Save now?"};
    const gesture = gestureUploads([file], ["portraits"], () => true);
    gesture.start();
    const pending = gesture.ensureUploaded(file, "portraits", options);
    await ready();
    expect(button("crop").disabled).toBe(true);
    button("cancel").click();
    await expect(pending).resolves.toBeNull();
    expect(gesture.ensureUploaded(file, "portraits")).toBe(pending);
    await gesture.close();
    expect(upload).not.toHaveBeenCalled();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
  });

  it.each([
    [{keepOriginal: true}, "unchanged original"],
    [{source: 8}, "source bytes"],
    [{output: 5}, "output bytes"],
  ])("keeps both original and cropped PNG subject to upload limits %o", async (rule, message) => {
    select();
    await game.settings.set(moduleId, "upload-rules", JSON.stringify({rules: [{field: "token", ...rule}]}));
    const pending = api._clipboardHandleImageBlob(fixture());
    await ready();
    button("crop").click();
    await expect(pending).rejects.toThrow(message);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
  });
});
