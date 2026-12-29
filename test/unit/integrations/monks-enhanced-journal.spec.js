import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const ID = "monks-enhanced-journal";
const image = name => new File(["art"], name + ".png", {type: "image/png"});

describe("JO03 JO04 JO05 JO09 ED01 ED04 • Monk's Enhanced Journal", () => {
  let env, page, owner, api, sheet, root, section, files, app, choose, slides, verify;
  function mount(type, nested = false) {
    page.flags[ID].type = type;
    sheet = {document: page, constructor: {type}, isEditable: true};
    app = nested ? {subsheet: sheet, subsheetElement: section, tabs: {active: () => ({entity: page})}} : sheet;
    if (nested) sheet.enhancedjournal = app;
    Object.assign(app, {element: root, id: root.id, rendered: true, isEditable: true, document: page, render: vi.fn()});
    ui.activeWindow = app;
    owner = () => api.mejSheetTarget(section);
  }
  function paste(text) {
    return env.api._clipboardOnPaste({
      target: document.activeElement, clipboardData: createDataTransfer({files, data: {"text/plain": text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(),
    });
  }
  function getAction() {
    return api.monksEnhancedJournal.resolveActions({
      activeDocument: page, activeWindow: app, activeElement: section, target: "sheet", kind: "image", files,
    })[0];
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    const media = require("../../../src/storage/media-response");
    verify = media.verifyLocalFile = vi.fn(media.verifyLocalFile);
    game.modules.set(ID, {active: true, version: "14.02"});
    env.onceHandlers.init();
    api = require("../../../src/integrations/adapters/monks-enhanced-journal");
    root = document.createElement("form");
    root.className = "application " + ID;
    root.id = "mej";
    root.innerHTML = '<div class="content"><section tabindex="0"></section></div>';
    document.body.append(root);
    section = root.querySelector("section");
    section.focus();
    slides = [{id: "old", img: "old.png", transition: {duration: 7, effect: "slide"}}];
    page = {
      documentName: "JournalEntryPage", uuid: "JournalEntry.A.JournalEntryPage.B", id: "B",
      isOwner: true, src: "old.png", name: 'Inn "<west>"', canUserModify: vi.fn(() => true),
      flags: {[ID]: {slides}}, getFlag: (id, key) => page.flags[id][key], setFlag: vi.fn(), update: vi.fn(),
    };
    page.parent = {documentName: "JournalEntry", pages: {contents: [page], size: 1, get: () => page}};
    files = [image("first")];
    choose = "mej:set-sheet-image";
    foundry.applications.api = {DialogV2: {wait: vi.fn(({buttons}) => buttons.find(b => b.action === choose)?.callback())}};
    let id = 0;
    foundry.utils.randomID = () => "new" + ++id;
    mount("person");
  });

  it.each(["person", "place", "organization", "shop", "poi", "picture"])("confirms %s art and updates only the page src", async type => {
    mount(type, type !== "person");
    await paste();
    expect(foundry.applications.api.DialogV2.wait).toHaveBeenCalledOnce();
    expect(foundry.applications.api.DialogV2.wait.mock.calls[0][0].buttons[0].label).toContain("&lt;west&gt;");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(page.update).toHaveBeenCalledExactlyOnceWith({src: expect.stringContaining("journal-images")});
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("leaves mixed transfers, controls, unsupported pages and canceled choices untouched", async () => {
    choose = "cancel";
    await paste();
    choose = "mej:set-sheet-image";
    await paste("https://example.invalid/a.png");
    files.push(image("two"));
    await paste();
    files = [new File(["no"], "clip.webm", {type: "video/webm"})];
    await paste();
    section.innerHTML = '<input><div class="tab"><span></span></div>';
    expect(api.mejSheetTarget(section.firstChild)).toBeNull();
    expect(api.mejSheetTarget(section.querySelector("span"))).toBeNull();
    mount("quest");
    expect(owner()).toBeNull();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(page.update).not.toHaveBeenCalled();
  });

  it("requires a single editable page and an active browser tab", () => {
    mount("picture", true);
    app.document = page.parent;
    expect(owner().doc).toBe(page);
    page.parent.pages.size = 2;
    expect(owner()).toBeNull();
    app.document = page;
    for (const [obj, key, bad] of [[page, "isOwner", false], [page, "compendium", {locked: true}],
      [page.parent, "compendium", {locked: true}], [page.parent, "collection", new Map()],
      [sheet, "isEditable", false], [app, "subsheetElement", document.createElement("div")],
      [app.tabs, "active", () => ({entity: page.parent})], [page.parent.pages, "get", () => ({...page})]]) {
      const before = obj[key];
      obj[key] = bad;
      expect(owner()).toBeNull();
      obj[key] = before;
    }
    expect(owner().doc).toBe(page);
  });

  it("recognizes only MEJ's bound text editor, never user notes or an editor on another page", () => {
    mount("person", true);
    section.innerHTML = '<prose-mirror name="text.content"><div class="ProseMirror" tabindex="0"></div></prose-mirror>';
    const field = section.firstChild;
    field.firstChild.focus();
    expect(api.mejSheetTarget(field.firstChild)).toBeNull();
    field.setAttribute("document-uuid", page.uuid);
    expect(api.monksEnhancedJournal.editorOwner(field)).toBe(page);
    field.setAttribute("document-uuid", "other");
    expect(api.mejEditorOwner(field)).toBeNull();
    field.setAttribute("document-uuid", page.uuid);
    field.setAttribute("name", "flags.monks-enhanced-journal.user.notes");
    expect(api.mejEditorOwner(field)).toBeNull();
  });

  it("stops on a changed tab, page artwork or update permission", async () => {
    mount("person", true);
    const action = getAction();
    await action.execute({isCurrent: action.isCurrent, ensureUploaded: async () => {
      page.src = "newer.png";
      return "stored.png";
    }});
    expect(page.update).not.toHaveBeenCalled();
    page.src = "old.png";
    page.canUserModify.mockReturnValueOnce(false);
    expect(action.isCurrent()).toBe(false);
    expect(action.isCurrent()).toBe(true);
    app.tabs.active = () => null;
    expect(action.isCurrent()).toBe(false);
  });

  it("validates the full batch and appends ordered 14.02 slides in a single write", async () => {
    mount("slideshow", true);
    files.push(image("second"));
    await paste();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(2);
    expect(page.setFlag).toHaveBeenCalledExactlyOnceWith(ID, "slides", [
      slides[0],
      {id: expect.any(String), img: expect.stringContaining("first"), sizing: "contain", texts: [], font: {},
        background: {color: ""}, transition: {duration: 5, effect: "fade"}},
      expect.objectContaining({img: expect.stringContaining("second")}),
    ]);
    expect(foundry.applications.api.DialogV2.wait).not.toHaveBeenCalled();
    expect(app.render).toHaveBeenCalledOnce();
    expect(slides).toHaveLength(1);
  });

  it("checks every distinct file before transfer and refuses a playing slideshow", async () => {
    mount("slideshow");
    files.push(files[0], image("bad"));
    const ensureUploaded = vi.fn();
    const action = getAction();
    verify.mockResolvedValueOnce(files[0]).mockRejectedValueOnce(new Error("Rejected file"));
    await expect(action.execute({isCurrent: action.isCurrent, ensureUploaded})).rejects.toThrow("Rejected file");
    expect(verify.mock.calls.map(([file]) => file)).toEqual([files[0], files[2]]);
    expect(ensureUploaded).not.toHaveBeenCalled();
    page.flags[ID].playstate = "playing";
    expect(getAction()).toBeUndefined();
  });

  it.each(["fail", "edit"])("keeps the original list after a partial upload or concurrent edit (%s)", async reason => {
    mount("slideshow");
    files.push(image("second"));
    const action = getAction();
    const upload = vi.fn(async file => {
      if (file === files[1]) {
        if (reason === "fail") throw new Error("private");
        slides[0].img = "newer.png";
      }
      return "stored";
    });
    expect(await action.execute({isCurrent: action.isCurrent, ensureUploaded: upload})).toBe(false);
    expect(page.setFlag).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("Uploaded files were kept"));
  });
});
