import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {withMockImage, withMockVideo} from "./spec-helpers.js";
import {downloadFixture} from "./download-fixtures.js";

describe("Turn marker ownership (AR08 AR09 CT01 FILE03 FILE07)", () => {
  let env, api;
  class TokenConfig {}
  class PrototypeTokenConfig {}
  class Tracker {}
  class Overrides {}
  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
    Object.assign(globalThis.foundry.applications, {
      sheets: {TokenConfig, PrototypeTokenConfig},
      settings: {menus: {PrototypeOverridesConfig: Overrides}},
    });
    globalThis.foundry.applications.apps.CombatTrackerConfig = Tracker;
  });

  function open(Class) {
    const form = document.createElement("form");
    form.dataset.appid = "marker";
    const prefix = Class === Tracker ? "core.combatTrackerConfig." : Class === Overrides ? "hero." : "";
    const name = prefix + "turnMarker.";
    const mode = Class === Tracker ? `<input type="checkbox" name="${name}enabled" checked>` :
      `<select name="${name}mode"><option value="1">Default</option><option value="2" selected>Custom</option></select>`;
    form.innerHTML = `<section class="tab active" data-group="main" data-tab="hero">
      <div class="tab active subtab" data-group="hero" data-tab="${Class === Overrides ? "marker" : "resources"}">
        ${mode}<file-picker name="${name}src" type="imagevideo"><input value="old.png"></file-picker>
      </div></section><input name="texture.src" value="art.png"><input name="other.turnMarker.src" value="other.png">`;
    document.body.append(form);
    const doc = {id: "one", isOwner: true, documentName: Class === PrototypeTokenConfig ? "Actor" : "Token", update: vi.fn()};
    const app = Object.assign(new Class(), {form, element: form, tabGroups: {main: "hero", hero: "marker"}});
    if (Class === TokenConfig) app.document = doc;
    if (Class === PrototypeTokenConfig) app.actor = doc;
    globalThis.ui.windows.marker = app;
    const field = form.querySelector("file-picker input");
    return {app, doc, field, target: () => api._clipboardGetFocusedArtFieldTarget(field)};
  }

  it.each([TokenConfig, PrototypeTokenConfig, Tracker, Overrides])("stages only the active %s source before save", async Class => {
    const {app, field, doc, target} = open(Class);
    const video = [PrototypeTokenConfig, Overrides].includes(Class);
    onTestFinished(video ? withMockVideo() : withMockImage());
    const blob = await downloadFixture(video ? "test-video.webm" : "test-token.png", video ? "video/webm" : "image/png").blob();
    expect(target()?.marker).toBe(true);
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).resolves.toBe(true);
    expect(field.value).toMatch(video ? /\.webm\?/ : /\.png\?/);
    expect(app.form.elements.namedItem("texture.src").value).toBe("art.png");
    expect(app.form.elements.namedItem("other.turnMarker.src").value).toBe("other.png");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(globalThis.game.settings.set).not.toHaveBeenCalled();
    expect(doc.update).not.toHaveBeenCalled();
  });

  it.each([TokenConfig, PrototypeTokenConfig, Overrides])("leaves inherited, disabled and incompatible %s fields alone", Class => {
    const {app, field, target} = open(Class);
    app.form.querySelector("select").value = "1";
    expect(target()).toBeNull();
    app.form.querySelector("select").value = "2";
    field.disabled = true;
    expect(target()).toBeNull();
    field.disabled = false;
    field.parentElement.setAttribute("type", "audio");
    expect(target()).toBeNull();
  });

  it("checks override identity again after browsing and rejects a stale active type", async () => {
    const {app, field} = open(Overrides);
    onTestFinished(withMockImage());
    const blob = await downloadFixture("test-token.png", "image/png").blob();
    env.MockFilePicker.browse.mockImplementationOnce(() => { app.tabGroups.main = "base"; });
    await expect(api._clipboardHandleArtFieldImageInput({blob}, field)).rejects.toThrow("no longer editable");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(field.value).toBe("old.png");
  });

  it("rejects disabled combat markers, unrelated windows, denied Players and unauthorized Tokens", async () => {
    const tracker = open(Tracker);
    tracker.app.form.querySelector("input[type=checkbox]").checked = false;
    expect(tracker.target()).toBeNull();
    expect(open(class Other {}).target()).toBeNull();
    Object.assign(globalThis.game.user, {isGM: false, role: 1});
    expect(open(Tracker).target()).toBeNull();
    expect(open(Overrides).target()).toBeNull();
    const token = open(TokenConfig);
    token.doc.isOwner = false;
    await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.org/x.png"}, token.field))
      .rejects.toThrow("no longer editable");
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
