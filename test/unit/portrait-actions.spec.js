import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("Portrait and icon actions (AR02–04, AR10, CT02–03, DI08, DI11, FILE03, FILE05)", () => {
  let env, api, confirm;
  class Sheet {}
  class Exporter extends Sheet {}
  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
    confirm = vi.fn(async () => true);
    globalThis.foundry.applications.api = {DocumentSheetV2: Sheet, DialogV2: {confirm}};
    globalThis.foundry.applications.sheets = {AdventureExporter: Exporter};
    onTestFinished(withMockImage());
  });

  function open(type, {picker = false, immediate = false, doc = {}, sheet = Sheet} = {}) {
    const form = document.createElement("form");
    form.dataset.appid = "portrait";
    form.innerHTML = picker
      ? `<file-picker type="image" name="${type === "User" ? "avatar" : "img"}"><input></file-picker>`
      : '<header class="sheet-header"><img data-action="editImage" data-edit="img" src="old.png"></header>';
    document.body.append(form);
    const owner = {id: "owner", documentName: type, img: "old.png", name: "<hero>", isOwner: true, update: vi.fn(async () => {}), ...doc};
    const app = Object.assign(new sheet(), {form, element: form, document: owner, isEditable: true, options: {form: {submitOnChange: immediate}}});
    globalThis.ui.windows.portrait = app;
    api._clipboardOnRenderPortrait(app);
    const field = form.querySelector("img, input");
    return {app, owner, field, target: () => api._clipboardGetFocusedArtFieldTarget(field)};
  }

  it.each(["Actor", "Item", "ActiveEffect", "Macro"])("stages a GIF for %s, preserving click and never submitting the sheet", async type => {
    const {owner, field, app} = open(type);
    const clicked = vi.fn();
    const submit = vi.fn();
    app.form.addEventListener("submit", submit);
    field.addEventListener("click", clicked);
    field.click();
    expect(clicked).toHaveBeenCalledOnce();
    expect(field.tabIndex).toBe(0);
    field.focus();
    expect(api._clipboardResolvePasteTarget({target: field})?.artFieldTarget?.document).toBe(owner);
    const blob = await downloadFixture("test-animated.gif", "image/gif").blob();
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(field.getAttribute("src")).toMatch(/\.gif\?/);
    expect(owner.update).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
  });

  it.each(["core.svg", "system.svg", "custom.png"])("preserves %s during portrait-only saves", async src => {
    const actor = {
      documentName: "Actor", prototypeToken: {texture: {src}}, update: vi.fn(),
      constructor: {DEFAULT_ICON: "core.svg", getDefaultArtwork: () => ({texture: {src: "system.svg"}})},
      toObject: () => ({img: "old.png"}),
    };
    await require("../../src/paste/portraits").savePortrait(actor, "new.png");
    if (src !== "custom.png") {
      expect(actor.update).toHaveBeenCalledExactlyOnceWith({img: "new.png", "prototypeToken.texture.src": src}, {diff: false});
    } else expect(actor.update).toHaveBeenCalledExactlyOnceWith({img: "new.png"});
  });

  it.each(["Actor", "Item"])("confirms only the current %s before an immediate change", async type => {
    const parent = {update: vi.fn()};
    const {owner, field} = open(type, {immediate: true, doc: {parent}});
    if (type === "Actor") Object.assign(owner, {isToken: true, token: {actor: owner}});
    Object.assign(globalThis.game.user, {isGM: false, role: 1});
    const blob = await downloadFixture("test-token.png", "image/png").blob();
    confirm.mockResolvedValueOnce(false);
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(false);
    expect(confirm.mock.calls[0][0].content).toContain("&lt;hero&gt;");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(owner.update).not.toHaveBeenCalled();
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(owner.update.mock.calls).toEqual([[{img: expect.stringMatching(/\.png\?/)}]]);
    expect(parent.update).not.toHaveBeenCalled();
    expect(globalThis.canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["User", "Combatant", "CombatantGroup", "Macro", "ActiveEffect"])("limits %s to its own enabled image picker", type => {
    const {owner, field, app, target} = open(type, {picker: true});
    expect(target()?.mediaKinds).toEqual(["image"]);
    field.disabled = true;
    expect(target()).toBeNull();
    field.disabled = false;
    expect(api._clipboardPopulateArtFieldTarget(target(), "new.png")).toBe(true);
    expect(field.value).toBe("new.png");
    expect(owner.update).not.toHaveBeenCalled();
    app.isEditable = false;
    expect(target()).toBeNull();
  });

  it("requires the matching user or GM and a writable Adventure exporter", () => {
    const avatar = open("User", {picker: true});
    globalThis.game.user.isGM = false;
    expect(avatar.target()).toBeNull();
    avatar.owner.id = globalThis.game.user.id;
    expect(avatar.target()).toBeTruthy();
    globalThis.game.user.isGM = true;
    const doc = {pack: "world.example", compendium: {locked: false}};
    expect(open("Adventure", {doc, picker: true}).target()).toBeNull();
    const {target} = open("Adventure", {picker: true, sheet: Exporter, doc});
    expect(target()).toBeTruthy();
    doc.compendium.locked = true;
    expect(target()).toBeNull();
  });

  it("rejects incompatible links, replaced owners, stale pictures and lost permissions before writes", async () => {
    const {owner, app, field, target} = open("Actor", {immediate: true});
    await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.org/movie.webm"}, field)).rejects.toThrow("video");
    expect(confirm).not.toHaveBeenCalled();
    const initial = target();
    confirm.mockImplementationOnce(() => { owner.img = "another.png"; return true; });
    await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.org/file.png"}, initial)).rejects.toThrow("no longer editable");
    owner.isOwner = false;
    expect(target()).toBeNull();
    owner.isOwner = true;
    app.document = {...owner, img: initial.originalPortrait};
    expect(api._clipboardPopulateArtFieldTarget(initial, "other.png")).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });
});
