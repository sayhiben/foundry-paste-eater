import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("Scene art on explicit sheets and palettes (SC10 SC12 SC14 CA15 FILE03)", () => {
  let env, api, confirm, blob;
  beforeEach(async () => {
    env = loadRuntime();
    api = env.api;
    confirm = vi.fn(async () => true);
    globalThis.foundry.applications.api = {DialogV2: {confirm}};
    onTestFinished(withMockImage());
    blob = await downloadFixture("test-token.png", "image/png").blob();
  });

  function open(type, scope = "edit") {
    class Config {}
    class Palette extends Config {}
    globalThis.foundry.applications.sheets = {[type + "Config"]: Config, palette: {[type + "Palette"]: Palette}};
    const fieldName = {Note: "icon.custom", Drawing: "texture", Wall: "animation.texture"}[type];
    const form = document.createElement("form");
    form.dataset.appid = "scene-art";
    form.innerHTML = `
      <select name="icon.selected"><option value="">Custom</option><option value="preset.png">Preset</option></select>
      <select name="door"><option value="1">Door</option><option value="0">None</option></select>
      <select name="animation.type"><option value="slide">Slide</option><option value="">None</option></select>
      <details data-sync="details-fill" open>
        <file-picker name="${fieldName}" type="image"><input></file-picker>
      </details>
      <input name="doorSound" value="wood"><input name="text" value="North">`;
    document.body.append(form);
    const changes = vi.fn();
    const field = form.querySelector("file-picker input");
    Object.defineProperty(field.parentElement, "value", {set(value) {field.value = value; changes(value);}});
    const make = id => {
      const doc = {id, documentName: type, parent: globalThis.canvas.scene, update: vi.fn(), isOwner: true};
      doc.collection = new Map([[id, doc]]);
      return doc;
    };
    const doc = make(scope === "edit" ? "one" : null);
    const app = Object.assign(scope === "edit" ? new Config() : new Palette(), {
      isEditable: true, form, element: form, document: doc, layer: globalThis.canvas.activeLayer,
      isSelect: scope === "selection", controlled: [make("one"), make("two")],
      options: {form: {submitOnChange: scope !== "edit"}},
    });
    globalThis.ui.windows["scene-art"] = app;
    globalThis.ui.placeablesPalette = scope === "edit" ? null : app;
    return {app, doc, field, changes, target: () => api._clipboardGetFocusedArtFieldTarget(field)};
  }

  it.each(["Note", "Drawing", "Wall"])("updates only the %s picker until the normal save", async type => {
    const {field, doc, app, changes} = open(type);
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(field.value).toMatch(/\.png\?/);
    expect(changes).toHaveBeenCalledOnce();
    expect(app.form.elements.namedItem("text").value).toBe("North");
    expect(app.form.elements.namedItem("doorSound").value).toBe("wood");
    expect(doc.update).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["Note", "Drawing", "Wall"])("confirms %s palette defaults before any upload", async type => {
    const {field, changes} = open(type, "create");
    confirm.mockResolvedValueOnce(false);
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(false);
    expect(confirm.mock.calls[0][0].yes.label).toBe("Save default");
    expect(changes).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(changes).toHaveBeenCalledOnce();
    expect(globalThis.canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("only focuses the selected Drawing fill and leaves the final Apply to the user", async () => {
    const {field, app, changes} = open("Drawing", "selection");
    field.closest("details").open = false;
    api._clipboardOnRenderDrawingPalette(app);
    api._clipboardOnRenderDrawingPalette(app);
    expect(app.form.querySelectorAll("button")).toHaveLength(1);
    app.form.querySelector("button").click();
    expect(document.activeElement).toBe(field);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(confirm.mock.calls[0][0].content).toContain("2 selected");
    expect(changes).toHaveBeenCalledOnce();
    expect(globalThis.canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    for (const doc of app.controlled) expect(doc.update).not.toHaveBeenCalled();
  });

  it.each(["Note", "Drawing", "Wall"])("invalidates a changed %s selection or tool while waiting", async type => {
    const {field, app, target} = open(type, "selection");
    const initial = target();
    confirm.mockImplementationOnce(() => { app.controlled.pop(); return true; });
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).rejects.toThrow("no longer editable");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(api._clipboardPopulateArtFieldTarget(initial, "new.png")).toBe(false);
    const single = target();
    app.isSelect = false;
    expect(api._clipboardPopulateArtFieldTarget(single, "new.png")).toBe(false);
  });

  it("keeps preset icons, non-doors, inaccessible fields and stale palette controls native", () => {
    const note = open("Note");
    note.app.form.elements.namedItem("icon.selected").value = "preset.png";
    expect(note.target()).toBeNull();
    const wall = open("Wall");
    wall.app.form.elements.namedItem("door").value = "0";
    expect(wall.target()).toBeNull();
    wall.app.form.elements.namedItem("door").value = "1";
    wall.app.form.elements.namedItem("animation.type").value = "";
    expect(wall.target()).toBeNull();
    const drawing = open("Drawing", "selection");
    drawing.app.controlled[0].locked = true;
    expect(drawing.target()).toBeNull();
    drawing.app.controlled[0].locked = false;
    globalThis.game.user.isGM = false;
    drawing.app.controlled[0].isOwner = false;
    expect(drawing.target()).toBeNull();
    drawing.app.controlled[0].isOwner = true;
    globalThis.ui.placeablesPalette = null;
    expect(drawing.target()).toBeNull();
  });

  it("rejects audio, video and PDF before any request or palette confirmation", async () => {
    const {field} = open("Wall", "create");
    for (const ext of ["webm", "pdf", "wav"]) {
      await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.org/x." + ext}, field)).rejects.toThrow();
    }
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });
});
