import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("CA05, CA10, CA13 • FILE01 canvas text permissions", () => {
  let env;
  let api;

  beforeEach(() => {
    env = loadRuntime();
    api = env.api;
    Object.assign(game.user, {isGM: false, role: 1, hasPermission: vi.fn(() => true)});
  });

  function paste(text = "A field note") {
    const event = {
      target: document.querySelector(".game"),
      clipboardData: createDataTransfer({data: {"text/plain": text}}),
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    };
    api._clipboardOnPaste(event);
    return event;
  }

  it.each([
    ["tokens", "token-creation", null],
    ["tiles", "tile-creation", null],
    ["tokens", "token-replacement", "Token"],
    ["tiles", "tile-replacement", "Tile"],
  ])("accepts text on %s with disabled %s", async (layer, setting, selected) => {
    env.settingsValues.set(`foundry-paste-eater.enable-${setting}`, false);
    canvas.activeLayer = canvas[layer];
    const placeable = selected && env.createControlledPlaceable(selected);
    if (placeable) canvas.activeLayer.controlled = [placeable];

    expect(api._clipboardCanPasteToContext(api._clipboardResolvePasteContext())).toBe(false);
    expect(paste().preventDefault).toHaveBeenCalledOnce();
    await flush();

    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Note", expect.any(Array));
    if (placeable) expect(placeable.document.setFlag).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it.each(["stats.csv", "data.json", "article"])("CA05 URL01 keeps %s as one Note without a download", async path => {
    const url = "https://example.org/" + path;
    expect(paste(url).preventDefault).toHaveBeenCalledOnce();
    await flush();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledExactlyOnceWith("Note", expect.any(Array));
    expect(game.journal.contents[0].pages.contents[0].text.content).toContain(url);
  });

  it("limits the Note fallback to ordinary links with canvas text enabled", async () => {
    const url = "https://example.org/stats.csv";
    await expect(api._clipboardHandleImageInputWithTextFallback({url, explicitMedia: true}))
      .rejects.toMatchObject({clipboardFileRejected: true});
    expect(paste(url + "?token=private").preventDefault).not.toHaveBeenCalled();
    env.settingsValues.set("foundry-paste-eater.canvas-text-paste-mode", "disabled");
    paste(url);
    await flush();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("keeps ordinary URLs as text when media is unavailable without fetching an asset", async () => {
    env.settingsValues.set("foundry-paste-eater.enable-tile-creation", false);
    const target = document.querySelector(".game");
    for (const path of ["article", "image.png"]) {
      const clipboardData = createDataTransfer({data: {"text/plain": "https://example.org/" + path}});
      api._clipboardOnPaste({target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()});
      await flush();
    }
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(game.journal.contents[0].pages.contents[0].text.content).toContain("example.org/article");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it.each(["text/plain", "text/uri-list"])("preserves a lone %s page link without file permission", async format => {
    env.settingsValues.set("core.permissions", {FILES_BROWSE: [1], FILES_UPLOAD: []});
    canvas.activeLayer = canvas.tokens;
    const token = env.createControlledPlaceable("Token");
    canvas.tokens.controlled = [token];
    const target = document.querySelector(".game");
    for (const path of ["article", "asset.png"]) {
      const clipboardData = createDataTransfer({data: {[format]: "https://example.org/" + path}});
      api._clipboardOnPaste({target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()});
      await flush();
    }
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledOnce();
    expect(token.document.setFlag).toHaveBeenCalledOnce();
    const content = game.journal.contents[0].pages.contents[0].text.content;
    expect(content).toContain("example.org/article");
    expect(content).not.toContain("asset.png");
  });

  it.each(["Tile", "associated pin", "mixed selection"])("stops the whole paste for a locked %s even as GM", async target => {
    game.user.isGM = true;
    const entry = env.createJournalEntry({pages: [{id: "p"}]});
    const page = entry.pages.get("p");
    const pin = env.createPlaceableDocument("Note", {entryId: entry.id, pageId: page.id});
    pin.locked = true;
    canvas.scene.notes.contents.push(pin);
    const tile = env.createControlledPlaceable("Tile");
    if (target === "associated pin") {
      tile.document.getFlag.mockReturnValue({noteId: pin.id, entryId: entry.id, pageId: page.id});
    } else {
      tile.document.locked = true;
    }
    canvas.activeLayer = canvas.tiles;
    canvas.tiles.controlled = target === "mixed selection" ? [env.createControlledPlaceable("Tile"), tile] : [tile];

    await expect(api._clipboardHandleTextInput({text: "Locked"})).rejects.toThrow(/editable|permission/);
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(page.update).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(pin.update).not.toHaveBeenCalled();
    for (const selected of canvas.tiles.controlled) expect(selected.document.setFlag).not.toHaveBeenCalled();
  });

  it("appends to an owned Note even without permission to create new Notes, Journals or art", async () => {
    env.settingsValues.set("foundry-paste-eater.minimum-role-canvas-media", "GAMEMASTER");
    game.user.hasPermission.mockReturnValue(false);
    const entry = env.createJournalEntry({pages: [{id: "p"}]});
    const page = entry.pages.get("p");
    page.isOwner = true;
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [env.createControlledPlaceable("Note", {entryId: entry.id, pageId: page.id})];

    expect(paste().preventDefault).toHaveBeenCalledOnce();
    await flush();
    expect(page.update).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["JOURNAL_CREATE", "NOTE_CREATE"])("checks %s before creating either document", async permission => {
    game.user.hasPermission.mockImplementation(key => key !== permission);
    await expect(api._clipboardHandleTextInput({text: "Denied"})).rejects.toThrow("permission");
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["entry", "page", "pin", "selection", "missing entry"])("rejects a restricted %s without fallback", async restriction => {
    const entry = env.createJournalEntry({pages: [{id: "p"}], isOwner: restriction !== "entry"});
    const page = entry.pages.get("p");
    page.isOwner = restriction !== "page";
    const pin = env.createPlaceableDocument("Note", {isOwner: restriction !== "pin"});
    canvas.scene.notes.contents.push(pin);
    const token = env.createControlledPlaceable("Token", {
      isOwner: restriction !== "selection",
      flags: {"foundry-paste-eater": {textNote: {
        noteId: pin.id, entryId: restriction === "missing entry" ? "unknown" : entry.id, pageId: page.id,
      }}},
    });
    canvas.activeLayer = canvas.tokens;
    canvas.tokens.controlled = [env.createControlledPlaceable("Token"), token];

    await expect(api._clipboardHandleTextInput({text: "Denied"})).rejects.toThrow();
    expect(page.update).not.toHaveBeenCalled();
    expect(pin.update).not.toHaveBeenCalled();
    expect(token.document.setFlag).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("defers with disabled text, a denied text role, a stale selection or a copied object", () => {
    env.settingsValues.set("foundry-paste-eater.canvas-text-paste-mode", "disabled");
    expect(paste().preventDefault).not.toHaveBeenCalled();
    env.settingsValues.set("foundry-paste-eater.canvas-text-paste-mode", "scene-notes");
    env.settingsValues.set("foundry-paste-eater.minimum-role-canvas-text", "GAMEMASTER");
    expect(paste().preventDefault).not.toHaveBeenCalled();
    env.settingsValues.set("foundry-paste-eater.minimum-role-canvas-text", "PLAYER");
    canvas.activeLayer.controlled = [{}];
    expect(paste().preventDefault).not.toHaveBeenCalled();
    canvas.activeLayer.controlled = [];
    canvas.activeLayer.clipboard = {objects: [{}]};
    expect(paste().preventDefault).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  });
});
