import {readFileSync} from "node:fs";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush, withMockImage, withMockVideo, withRejectingImage} from "./spec-helpers.js";

describe("DI01–07 FILE03 FILE07 directory artwork", () => {
  let env, root, collection, cls, app;
  const dialog = () => document.querySelector("dialog.document-draft");
  const create = () => dialog().querySelector("footer button:last-child");
  const paste = (name = "art.png", type = "image/png", data = {}) => {
    const event = new Event("paste", {bubbles: true, cancelable: true});
    const bytes = name === "test-token.svg" ? readFileSync("test/assets/test-token.svg") : "bytes";
    const files = [new File([bytes], name, {type})];
    Object.defineProperty(event, "clipboardData", {value: createDataTransfer({files, data})});
    dialog().querySelector("textarea").dispatchEvent(event);
  };
  const render = (documentName, folder = false) => {
    app.documentName = documentName;
    collection.folders.get("a").type = documentName;
    game.collections = new Map([[documentName, collection]]);
    env.onHandlers.renderDocumentDirectory(app, root);
    return root.querySelector((folder ? "[data-folder-id]" : ".directory-header") + " [data-paste-create]");
  };

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    root = document.createElement("section");
    root.innerHTML = '<div class="directory-header"><button data-action="createEntry"></button></div>' +
      '<div data-folder-id="a"><button data-action="createEntry"></button></div>' +
      '<li data-entry-id="existing"><a data-action="activateEntry">Existing</a></li>';
    document.body.append(root);
    cls = {canUserCreate: vi.fn(() => true), create: vi.fn(async () => ({})), TYPES: ["a", "b"]};
    const folders = new Map([["a", {name: "Atlas", id: "a"}]]);
    collection = {folders};
    app = {collection, documentClass: cls};
  });

  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
  });

  it.each(["Scene", "Actor", "Item"])("FILE06 permits cancellation and retry of %s SVG drafts", async name => {
    cls.TYPES = ["a"];
    const action = render(name);
    const setMode = mode => game.settings.set("foundry-paste-eater", "svg-upload-mode", mode);
    await setMode("ask");
    action.click();
    paste("test-token.svg", "image/svg+xml");
    expect(dialog().textContent).toContain("Export a PNG");
    expect(create().disabled).toBe(true);
    expect(dialog().dispatchEvent(new Event("cancel", {cancelable: true}))).toBe(true);
    dialog().querySelector("button").click();
    expect(dialog()).toBeNull();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(cls.create).not.toHaveBeenCalled();

    await setMode("svg");
    action.click();
    paste("test-token.svg", "image/svg+xml");
    await vi.waitFor(() => expect(create().disabled).toBe(false));
    await setMode("ask");
    create().click();
    await flush();
    expect(env.dialogInstances).toHaveLength(0);
    expect(dialog().textContent).toContain("Export a PNG");
    expect(dialog().querySelector("button").disabled).toBe(false);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(cls.create).not.toHaveBeenCalled();

    await setMode("svg");
    paste("test-token.svg", "image/svg+xml");
    await vi.waitFor(() => expect(create().disabled).toBe(false));
    create().click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(cls.create).toHaveBeenCalledTimes(1);
    expect(env.dialogInstances).toHaveLength(0);
  });

  it("URL05 refuses a companion PNG when the only reaction link is in HTML", () => {
    cls.TYPES = ["a"];
    render("Actor").click();
    paste("preview.png", "image/png", {"text/html": '<a href="https://giphy.com/gifs/test"><img src="https://example.org/1.png"></a>'});
    expect(create().disabled).toBe(true);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("requires an explicit Actor type when no configured default is valid", async () => {
    render("Actor", true).click();
    expect(dialog().textContent).toContain("Atlas");
    expect(root.querySelector("[data-entry-id] button")).toBeNull();
    paste();
    expect(create().disabled).toBe(true);
    const select = dialog().querySelector("select");
    select.value = "b";
    select.dispatchEvent(new Event("change"));
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    create().click();
    await flush();
    expect(cls.create).toHaveBeenCalledWith({folder: "a", name: "New Actor", type: "b", img: expect.stringContaining("art-")},
      {pack: null, renderSheet: false});
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("keeps the writable Item pack and refuses links, video and incompatible types", async () => {
    Object.assign(collection, {collection: "world.items", title: "Gear", testUserPermission: () => true});
    game.packs = new Map([["world.items", collection]]);
    CONFIG.Item = {defaultType: "b"};
    render("Item").click();
    paste("poster.png", "image/png", {"text/plain": "https://example.org/"});
    expect(create().disabled).toBe(true);
    paste("clip.webm", "video/webm");
    expect(create().disabled).toBe(true);
    paste();
    create().click();
    await flush();
    expect(cls.create).toHaveBeenCalledWith(expect.objectContaining({folder: null, type: "b"}), {pack: "world.items", renderSheet: false});
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
  });

  it("keeps the sole base Item type without offering it alongside configured alternatives", () => {
    CONST.BASE_DOCUMENT_TYPE = "base";
    cls.metadata = {baseTypeAllowed: false};
    cls.TYPES = ["base"];
    render("Item").click();
    expect(dialog().querySelector("select").value).toBe("base");
    dialog().querySelector("footer button").click();
    cls.TYPES = ["base", "gear"];
    render("Item").click();
    expect(dialog().querySelector("select").value).toBe("gear");
    expect(dialog().querySelector('option[value="base"]')).toBeNull();
  });

  it("guards unavailable types, dropped rights and disabled creation", async () => {
    cls.canUserCreate.mockReturnValueOnce(false);
    expect(render("Actor")).toBeNull();
    cls.TYPES = [];
    render("Actor").click();
    expect(dialog()).toBeNull();
    cls.TYPES = ["npc"];
    render("Actor").click();
    paste();
    cls.TYPES = ["other"];
    create().click();
    await flush();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(cls.create).not.toHaveBeenCalled();
  });

  it.each([["art.png", "image/png", withMockImage], ["clip.webm", "video/webm", withMockVideo]])(
    "uses the measured dimensions of %s for an inactive Scene", async (name, type, mock) => {
      const restore = mock({width: 440, height: 220});
      try {
        render("Scene").click();
        paste(name, type);
        expect(create().disabled).toBe(true);
        await flush();
        expect(dialog().textContent).toContain("440 × 220");
        create().click();
        await flush();
        expect(cls.create).toHaveBeenCalledWith({
          name: "New Scene", active: false, navigation: false, folder: null, width: 440, height: 220,
          background: {src: expect.stringContaining(name.split(".")[0])},
        }, {pack: null, renderSheet: false});
        expect(URL.revokeObjectURL).toHaveBeenCalled();
      } finally {
        restore();
      }
    });

  it("sets the initial Level background for Scene classes with Levels", async () => {
    const restore = withMockImage({width: 512, height: 512});
    try {
      cls.metadata = {defaultLevelId: "defaultLevel0000"};
      render("Scene").click();
      paste();
      await flush();
      create().click();
      await flush();
      const [scene] = cls.create.mock.calls[0];
      expect(scene).toMatchObject({initialLevel: cls.metadata.defaultLevelId, levels: [
        {_id: cls.metadata.defaultLevelId, background: {src: expect.stringContaining("art-")}},
      ]});
      expect(scene.background).toBeUndefined();
    } finally {
      restore();
    }
  });

  it("never revives a discarded or invalid Scene preview", async () => {
    const restore = withRejectingImage();
    try {
      render("Scene").click();
      paste();
      paste();
      await flush();
      expect(dialog().textContent).toContain("Cannot verify");
      expect(create().disabled).toBe(true);
      expect(cls.create).not.toHaveBeenCalled();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });
});
