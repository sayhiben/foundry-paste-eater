import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush, withMockImage} from "./spec-helpers.js";
import {onTestFinished} from "vitest";

const require = createRequire(import.meta.url);
describe("Exact card, table and setting receivers", () => {
  let env, form, doc, app, api, sheets, uiFields, tables;
  const configure = (name, html) => {
    form.innerHTML = html;
    class Config {}
    sheets[name] = Config;
    app = ui.windows.exact = Object.assign(new Config(), {form, element: form, document: doc,
      rendered: true, isEditable: true, isEditMode: true, options: {}});
    const input = form.querySelector("input, img");
    input.focus();
    return input;
  };
  const lookup = field => api._clipboardGetFocusedArtFieldTarget(field);
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    env.onceHandlers.init();
    sheets = foundry.applications.sheets = {};
    api = require("../../src/field-targets");
    uiFields = require("../../src/ui/typed-fields");
    tables = require("../../src/ui/table-results");
    doc = {id: "d", isOwner: true, canUserModify: () => true};
    form = document.createElement("form");
    form.dataset.appid = "exact";
    document.body.append(form);
  });

  it("pins an indexed face or back and aborts after a reorder, flip or loss of parent permissions", () => {
    Object.assign(doc, {documentName: "Card", faces: [{}, {}], back: {}, face: 0,
      parent: {isOwner: true, canUserModify: () => true, cards: new Map([["d", doc]]), type: "deck"}});
    const input = configure("CardConfig", '<file-picker name="faces.0.img" type="imagevideo"><input type="text"></file-picker>');
    const info = lookup(input);
    expect(info.mediaKinds).toEqual(["image"]);
    expect(api._clipboardIsCurrentFieldTarget(info, lookup)).toBe(true);
    doc.faces.reverse();
    expect(api._clipboardPopulateArtFieldTarget(info, "new.jpg")).toBe(false);
    doc.faces.reverse();
    doc.face = 1;
    expect(api._clipboardPopulateArtFieldTarget(info, "new.jpg")).toBe(false);
    input.parentElement.setAttribute("name", "back.img");
    input.parentElement.setAttribute("type", "image");
    expect(lookup(input).mediaKinds).toEqual(["image"]);
    expect(api._clipboardPopulateArtFieldTarget(lookup(input), "back.png")).toBe(true);
    expect(input.value).toBe("back.png");
    doc.parent.isOwner = false;
    expect(lookup(input)).toBeNull();
  });

  it("refuses video before upload and never targets a concealed face in another player's hand", async () => {
    Object.assign(doc, {documentName: "Card", faces: [{}, {}], back: {}, face: 0,
      parent: {isOwner: true, canUserModify: () => true, cards: new Map([["d", doc]]), type: "hand"}});
    const input = configure("CardConfig", '<file-picker name="faces.1.img" type="imagevideo"><input type="text"></file-picker>');
    const blob = new File(["movie"], "front.webm", {type: "video/webm"});
    await expect(env.api._clipboardHandleArtFieldImageInput({blob}, input)).rejects.toThrow("does not support");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    game.user.isGM = false;
    expect(lookup(input)).toBeNull();
    input.parentElement.setAttribute("name", "faces.0.img");
    expect(lookup(input).side).toBe(doc.faces[0]);
    doc.origin = {};
    expect(lookup(input)).toBeNull();
  });

  it.each(["hand", "pile"])("refuses a %s Card when its source becomes unresolved during paste", type => {
    const stack = {isOwner: true, canUserModify: () => true, cards: new Map([["d", doc]]), type};
    Object.assign(doc, {documentName: "Card", parent: stack, origin: stack, isHome: true, back: {}, face: null});
    const input = configure("CardConfig", '<file-picker name="back.img" type="imagevideo"><input type="text"></file-picker>');
    const info = lookup(input);
    expect(info.side).toBe(doc.back);
    doc.origin = null;
    doc.isHome = false;
    expect(lookup(input)).toBeNull();
    expect(api._clipboardPopulateArtFieldTarget(info, "wrong.png")).toBe(false);
    expect(input.value).toBe("");
  });

  it("targets only the exact result id and stages an icon without changing the document link", () => {
    const result = {...doc, id: "r", parent: doc, documentUuid: "Item.X", documentName: "TableResult"};
    Object.assign(doc, {documentName: "RollTable", results: new Map([["r", result]])});
    const image = configure("RollTableSheet", '<table><tbody><tr data-result-id="r"><td><img data-action="editImage" data-edit="results.0.img"><input type="hidden" name="results.0._id" value="r"></td></tr></tbody></table>');
    uiFields.tableIcons(app);
    image.focus();
    expect(lookup(image).document).toBe(result);
    expect(api._clipboardPopulateArtFieldTarget(lookup(image), "icon.png")).toBe(true);
    expect(image.getAttribute("src")).toBe("icon.png");
    expect(result.documentUuid).toBe("Item.X");
    form.querySelector("input").value = "wrong";
    expect(lookup(image)).toBeNull();
    const field = configure("TableResultConfig", '<file-picker name="img" type="image"><input></file-picker>');
    app.document = result;
    expect(lookup(field).document).toBe(result);
    result.locked = true;
    expect(lookup(field)).toBeNull();
  });

  it("refuses stale document references, name mismatches and type changes in a TableResult editor", () => {
    Object.assign(doc, {documentName: "TableResult", type: "document", documentUuid: "Item.X",
      parent: {isOwner: true, canUserModify: () => true, results: new Map([["d", doc]])}});
    const field = configure("TableResultConfig", '<file-picker name="img" type="image"><input></file-picker>' +
      '<input name="type" value="document"><input name="documentUuid" value="Item.X"><input name="name" value="Coins">');
    foundry.utils.fromUuidSync = vi.fn(() => ({name: "Coins"}));
    const info = lookup(field);
    expect(info.side).toBe("Item.X");
    foundry.utils.fromUuidSync.mockImplementationOnce(() => { throw new Error("Unresolved"); });
    expect(lookup(field)).toBeNull();
    foundry.utils.fromUuidSync.mockReturnValueOnce({name: "Other"});
    expect(lookup(field)).toBeNull();
    form.elements.namedItem("documentUuid").value = "Item.Y";
    expect(lookup(field)).toBeNull();
    form.elements.namedItem("documentUuid").value = "Item.X";
    form.elements.namedItem("type").value = "text";
    expect(lookup(field)).toBeNull();
    doc.type = "text";
    expect(api._clipboardPopulateArtFieldTarget(info, "old.png")).toBe(false);
  });

  it("shows a preview and appends only reviewed plain results with new ranges", async () => {
    const proto = window.HTMLDialogElement.prototype;
    proto.showModal = function() { this.open = true; };
    proto.close = function() { this.open = false; this.dispatchEvent(new Event("close")); };
    onTestFinished(() => { delete proto.showModal; delete proto.close; });
    const create = vi.fn();
    Object.assign(doc, {documentName: "RollTable", formula: "1d6", results: {contents: [{id: "1", range: [1, 6], drawn: true}]},
      createEmbeddedDocuments: create});
    configure("RollTableSheet", '<input><button type="button" data-action="createResult"></button>');
    tables.bindResults(app);
    const open = () => {
      form.querySelector(".pe-new-results").click();
      const dialog = document.querySelector(".pe-table-results");
      dialog.querySelector("textarea").value = "Rain\n\nFog";
      dialog.querySelector("textarea").dispatchEvent(new Event("input", {bubbles: true}));
      return dialog;
    };
    const dialog = open();
    expect(dialog.querySelector("pre").textContent).toContain("1 blank");
    expect(create).not.toHaveBeenCalled();
    dialog.querySelector("button:last-child").click();
    expect(create).toHaveBeenCalledExactlyOnceWith("TableResult", [
      expect.objectContaining({type: "text", description: "Rain", range: [7, 7]}),
      expect.objectContaining({type: "text", description: "Fog", range: [8, 8]}),
    ], {renderSheet: false});
    await flush();
    const stale = open();
    doc.formula = "2d6";
    stale.querySelector("button:last-child").click();
    expect(create).toHaveBeenCalledOnce();
    await flush();
    const oversized = open();
    const text = oversized.querySelector("textarea");
    expect(text.hasAttribute("maxlength")).toBe(false);
    text.value = "Fog\n" + "\n".repeat(65532) + "Rain";
    text.dispatchEvent(new Event("input", {bubbles: true}));
    expect(oversized.querySelector("pre").textContent).toContain("65,536");
    expect(oversized.querySelector("button:last-child").disabled).toBe(true);
    oversized.querySelector("button").click();
    expect(create).toHaveBeenCalledOnce();
  });

  it("handles quoted CSV and TSV while declining bad rows, commands and markup as a unit", () => {
    expect(tables.parseResults('x,"Overcast, cool"\ny,"A ""storm"""', "csv", 2, 3).results.map(r => r.name))
      .toEqual(["Overcast, cool", 'A "storm"']);
    expect(tables.parseResults("a\tfog", "tsv", 2, 4).results[0].name).toBe("fog");
    for (const bad of ['x,"open', "x,[[1d4]]", "x, /roll 1d6", "x,<img>", "x,@UUID[Item.1]", "x"]) {
      expect(tables.parseResults("ok,text\n" + bad, "csv", 2, 1)).toBeNull();
    }
  });

  it("keeps quoted record boundaries and literal labels while rejecting inconsistent columns", () => {
    const parsed = tables.parseResults('\uFEFF"x"," Overcast\r\nand rain "\r\nz,\r\ny,"=1+1"\r\n', "csv", 2, 2);
    expect(parsed.blanks).toBe(1);
    expect(parsed.results.map(row => [row.name, row.range])).toEqual([[" Overcast\nand rain ", [2, 2]], ["=1+1", [3, 3]]]);
    expect(tables.parseResults('x\t"Fog\tand ""rain"""', "tsv", 2, 1).results[0].name).toBe('Fog\tand "rain"');
    for (const bad of ['x,a,b', 'x,"bad" tail', 'x,"rain\n/roll 1d4"', 'x,"unfinished\nb,c']) {
      expect(tables.parseResults("a,b\n" + bad, "csv", 2, 1)).toBeNull();
    }
  });

  it("requires a GM in the current world and verifies the font before staging it", async () => {
    game.user.can = () => true;
    game.world = {id: "qa"};
    const background = configure("WorldConfig", '<file-picker name="background" type="image"><input></file-picker>');
    foundry.applications.sidebar = {apps: {WorldConfig: app.constructor}};
    app.world = game.world;
    expect(uiFields.settingTarget(background).owner).toBe(game.world);
    app.world = {};
    expect(uiFields.settingTarget(background)).toBeUndefined();
    const field = configure("FontConfig", '<file-picker name="src" type="font"><input></file-picker>' +
      '<input type="radio" name="type" value="file" checked>');
    foundry.applications.settings = {menus: {FontConfig: app.constructor}};
    const load = vi.fn(async () => true);
    vi.stubGlobal("FontFace", class { load = load; });
    onTestFinished(() => vi.unstubAllGlobals());
    CONST.FILE_CATEGORIES = {FONT: {woff2: "font/woff2"}};
    CONST.UPLOADABLE_FILE_EXTENSIONS = {woff2: "font/woff2"};
    const data = Uint8Array.of(119,79,70,50,0,0,0,0,0,0,0,20,0,0,0,0,0,0,0,32);
    const mislabeled = new File([data], "demo.woff2", {type: "image/png"});
    await env.api._clipboardOnPaste({target: field, clipboardData: createDataTransfer({files: [mislabeled]}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()});
    expect(load).not.toHaveBeenCalled();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(field.value).toBe("");
    const file = new File([data], "demo.woff2", {type: "font/woff2"});
    await env.api._clipboardOnPaste({target: field, clipboardData: createDataTransfer({files: [file]}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()});
    expect(load).toHaveBeenCalledOnce();
    expect(field.value).toContain(".woff2");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    game.user.can = () => false;
    expect(uiFields.settingTarget(field)).toBeUndefined();
  });

  it("stages an explicitly declared image client setting and respects world scope", async () => {
    const field = configure("SettingsConfig", '<file-picker name="tool.art" type="image"><input type="text"></file-picker>');
    const owner = {namespace: "tool", key: "art", scope: "client", filePicker: "image", config: true};
    foundry.applications.settings = {SettingsConfig: app.constructor};
    game.settings.settings = new Map([["tool.art", owner]]);
    game.user.can = () => false;
    const image = new File(["img"], "map.png", {type: "image/png"});
    const event = {target: field, clipboardData: createDataTransfer({files: [image]}), preventDefault: vi.fn(), stopPropagation: vi.fn()};
    expect(uiFields.settingTarget(field)?.owner).toBe(owner);
    field.disabled = true;
    await env.api._clipboardOnPaste(event);
    field.disabled = false;
    field.focus();
    await env.api._clipboardOnPaste({...event, clipboardData: createDataTransfer({
      files: [image], items: [{kind: "file"}, {kind: "file"}],
    })});
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    await env.api._clipboardOnPaste(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(field.value).toContain("pasted_images");
    owner.scope = "world";
    expect(uiFields.settingTarget(field)).toBeUndefined();
    game.user.can = () => true;
    owner.filePicker = "folder";
    expect(uiFields.settingTarget(field)).toBeUndefined();
  });

  it("matches real FilePathField categories including textures and both image/video orders", () => {
    const field = configure("SettingsConfig", '<file-picker name="tool.art" type="texture"><input type="text"></file-picker>');
    class FilePathField { categories = ["TEXTURE"]; }
    foundry.data = {fields: {FilePathField}};
    foundry.applications.settings = {SettingsConfig: app.constructor};
    const owner = {namespace: "tool", key: "art", scope: "user", config: true, type: new FilePathField()};
    game.settings.settings = new Map([["tool.art", owner]]);
    expect(uiFields.settingTarget(field).scope).toBe("user");
    field.parentElement.setAttribute("type", "imagevideo");
    expect(uiFields.settingTarget(field)).toBeUndefined();
    owner.type.categories = ["VIDEO", "IMAGE"];
    expect(uiFields.settingTarget(field).type).toBe("imagevideo");
  });
});
