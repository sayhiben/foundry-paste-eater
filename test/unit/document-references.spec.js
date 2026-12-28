import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer} from "./spec-helpers.js";

describe("SC05 SC06 SC11 SC15 CT06 AR11 FILE13 · typed document references", () => {
  let env, form, app, resolve, entry, page;
  const record = (documentName, id, parent = null) => ({
    id, documentName, uuid: (parent ? parent.uuid + "." : "") + documentName + "." + id, parent,
    visible: true, testUserPermission: vi.fn(() => true), canUserModify: vi.fn(() => true),
    update: vi.fn(), execute: vi.fn(), play: vi.fn(), roll: vi.fn(),
  });

  function sheet(type, html, subtype) {
    const Sheet = class {};
    foundry.applications.sheets = {[type + "Config"]: Sheet};
    form = document.createElement("form");
    form.innerHTML = html;
    document.body.append(form);
    const doc = {...record(type, "owner"), type: subtype};
    app = Object.assign(new Sheet(), {rendered: true, isEditable: true, document: doc, element: form, form});
    env.onHandlers["render" + type + "Config"](app);
    return form;
  }

  beforeEach(() => {
    env = loadRuntime();
    env.onceHandlers.init();
    entry = record("JournalEntry", "entry");
    page = record("JournalEntryPage", "page", entry);
    game.journal = new Map([[entry.id, entry]]);
    game.packs = new Map();
    resolve = foundry.utils.fromUuid = vi.fn(async () => page);
  });

  function note() {
    sheet("Note", '<select name="entryId"><option>entry</option><option>old</option></select>' +
      '<select name="pageId"><option>old</option><option>page</option></select><input name="label">');
    return form.elements.pageId;
  }

  function paste(target, text, html = "", extra = {}) {
    target.focus();
    const event = {target, preventDefault: vi.fn(), stopPropagation: vi.fn(),
      clipboardData: createDataTransfer({data: {"text/plain": text, "text/html": html}}), ...extra};
    return env.api._clipboardOnPaste(event);
  }

  function checkUntouched() {
    expect(app.document.update).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  }

  it("stages one page per link in the deliberate adjacent control and leaves save to the form", async () => {
    const select = note();
    env.onHandlers.renderNoteConfig(app);
    const buttons = form.querySelectorAll("[data-paste-reference=pageId]");
    expect(buttons).toHaveLength(1);
    const button = buttons[0];
    const changed = vi.fn();
    select.addEventListener("change", changed);
    button.click();
    const box = button.nextElementSibling;
    expect(document.activeElement).toBe(box);
    expect(box.name).toBe("");
    await expect(paste(box, "@UUID[" + page.uuid + "]{Rules}")).resolves.toBe(true);
    expect(select.value).toBe(page.id);
    expect(changed).toHaveBeenCalledOnce();
    expect(box.hidden).toBe(true);
    expect(document.activeElement).toBe(select);
    button.click();
    box.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape"}));
    expect(box.hidden).toBe(true);
    button.click();
    button.click();
    expect(box.hidden).toBe(true);
    checkUntouched();
  });

  it("accepts a single HTML content link, a relative UUID and an exact drag record", async () => {
    const select = note();
    const html = '<a data-uuid="' + page.uuid + '">Rules</a>';
    await expect(paste(select, "Rules", html)).resolves.toBe(true);
    await expect(paste(select, ".JournalEntryPage.page")).resolves.toBe(true);
    expect(resolve).toHaveBeenCalledWith(".JournalEntryPage.page", {relative: entry});
    const data = JSON.stringify({type: "JournalEntryPage", uuid: page.uuid});
    await expect(paste(select, data)).resolves.toBe(true);
    await expect(paste(select, data.replace("JournalEntryPage", "Macro"))).resolves.toBe(false);
    checkUntouched();
  });

  it("avoids lookups for ambiguous prose, files, native controls, incomplete and mismatched payloads", () => {
    const select = note();
    const anchor = '<a data-uuid="' + page.uuid + '">Rules</a>';
    for (const [text, html] of [["visit " + page.uuid], ["https://example.org"], [page.uuid + " " + page.uuid],
      ["Rules", anchor + anchor], ["Rules", "caption" + anchor], ["Macro.other", anchor], ["{"],
      ['{"type":"Actor","uuid":"Actor.one","code":"foo()"}'], ["X".repeat(2049)]]) {
      expect(paste(select, text, html)).toBeUndefined();
    }
    expect(paste(select, page.uuid, "", {clipboardData: createDataTransfer({files: [new File(["x"], "test.txt")]})})).toBeUndefined();
    expect(paste(select, page.uuid, "", {shiftKey: true})).toBeUndefined();
    expect(paste(form.elements.label, page.uuid)).toBeUndefined();
    form.elements.entryId.value = "old";
    expect(paste(select, ".JournalEntryPage.page")).toBeUndefined();
    expect(resolve).not.toHaveBeenCalled();
    checkUntouched();
  });

  it.each(["other-parent", "removed", "unreadable", "hidden", "disabled", "rejected", "wrong-type", "no-access"])(
    "preserves the old selection on %s", async reason => {
      const select = note();
      if (reason === "other-parent") page.parent = record("JournalEntry", "other");
      if (reason === "removed") resolve.mockResolvedValue(null);
      if (reason === "unreadable") page.testUserPermission.mockReturnValue(false);
      if (reason === "hidden") page.visible = false;
      if (reason === "disabled") select.options[1].disabled = true;
      if (reason === "rejected") resolve.mockRejectedValue(new Error("private name"));
      if (reason === "wrong-type") page.documentName = "Actor";
      if (reason === "no-access") entry.visible = false;
      await expect(paste(select, page.uuid)).resolves.toBe(false);
      expect(select.value).toBe("old");
      expect(ui.notifications.warn).toHaveBeenCalledWith(expect.not.stringContaining("private name"));
      checkUntouched();
    });

  it.each(["focus", "parent", "ownership", "closed", "auto-save", "replaced", "edited"])(
    "rechecks %s after resolution", async reason => {
      const select = note();
      const pending = paste(select, page.uuid);
      if (reason === "focus") form.elements.label.focus();
      if (reason === "parent") form.elements.entryId.value = "old";
      if (reason === "ownership") app.document.canUserModify.mockReturnValue(false);
      if (reason === "closed") app.rendered = false;
      if (reason === "auto-save") app.options = {form: {submitOnChange: true}};
      if (reason === "replaced") app.document.collection = new Map();
      if (reason === "edited") select.selectedIndex = -1;
      await expect(pending).resolves.toBe(false);
      expect(select.value).not.toBe("page");
      checkUntouched();
    });

  it("changes the Scene Journal, page, Playlist and sound selectors without playing a track", async () => {
    const playlist = record("Playlist", "list");
    const sound = record("PlaylistSound", "track", playlist);
    game.playlists = new Map([[playlist.id, playlist]]);
    const cases = {journal: entry, journalEntryPage: page, playlist, playlistSound: sound};
    sheet("Scene", Object.entries(cases).map(([name, ref]) =>
      '<select name="' + name + '"><option></option><option>' + ref.id + "</option></select>").join(""));
    for (const [name, ref] of Object.entries(cases)) {
      resolve.mockResolvedValue(ref);
      const select = form.elements[name];
      await expect(paste(select, ref.uuid)).resolves.toBe(true);
      expect(select.value).toBe(ref.id);
    }
    expect(sound.play).not.toHaveBeenCalled();
    expect(playlist.play).not.toHaveBeenCalled();
    checkUntouched();
  });

  it("leaves locked or ineligible character assignments alone", async () => {
    const actor = record("Actor", "actor");
    resolve.mockResolvedValue(actor);
    sheet("User", '<select name="character"><option></option><option disabled>actor</option></select>');
    await expect(paste(form.elements.character, actor.uuid)).resolves.toBe(false);
    app.isEditable = false;
    expect(paste(form.elements.character, actor.uuid)).toBeUndefined();
    checkUntouched();
  });

  function tags(name, subtype, type, single) {
    const doc = subtype ? "RegionBehavior" : "TableResult";
    sheet(doc, '<select name="type"><option>document</option><option>text</option></select>' +
      '<document-tags name="' + name + '"><input type="text"></document-tags>', subtype);
    const field = form.querySelector("document-tags");
    Object.assign(field, {single, type, max: 2, value: single ? null : ["Existing.value"]});
    return field;
  }

  it.each([
    ["system.uuid", "executeMacro", "Macro", true],
    ["system.effects", "applyActiveEffect", "ActiveEffect", false],
    ["system.destinations", "teleportToken", "Region", false],
  ])("stages the matching %s with no execution or extra changes", async (name, subtype, type, single) => {
    const field = tags(name, subtype, type, single);
    const ref = record(type, "one");
    resolve.mockResolvedValue(ref);
    await expect(paste(field.firstChild, ref.uuid)).resolves.toBe(true);
    expect(field.value).toEqual(single ? ref.uuid : ["Existing.value", ref.uuid]);
    if (!single) await expect(paste(field.firstChild, ref.uuid)).resolves.toBe(false);
    expect(ref.execute).not.toHaveBeenCalled();
    app.document.type = "executeScript";
    expect(paste(field.firstChild, ref.uuid)).toBeUndefined();
    checkUntouched();
  });

  it("checks a pack before resolving a document result and never imports, changes result type or rolls", async () => {
    const field = tags("documentUuid", null, null, true);
    const ref = record("Item", "one");
    Object.assign(ref, {pack: "scope.items", uuid: "Compendium.scope.items.Item.one"});
    resolve.mockResolvedValue(ref);
    await expect(paste(field.firstChild, ref.uuid)).resolves.toBe(false);
    expect(resolve).not.toHaveBeenCalled();
    game.packs.set(ref.pack, {visible: true, testUserPermission: () => true});
    await expect(paste(field.firstChild, ref.uuid)).resolves.toBe(true);
    expect(field.value).toBe(ref.uuid);
    form.elements.type.value = "text";
    expect(paste(field.firstChild, ref.uuid)).toBeUndefined();
    expect(app.document.roll).not.toHaveBeenCalled();
    checkUntouched();
  });
});
