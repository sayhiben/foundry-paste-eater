import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";

describe("CA10, CA13 • FILE01 and FILE10 shared Journal destinations", () => {
  let env, entry, pins;

  beforeEach(() => {
    env = loadRuntime();
    canvas.activeLayer = canvas.notes;
    entry = env.createJournalEntry({
      ownership: {default: 0},
      pages: [{id: "a"}, {id: "b"}, {type: "image", id: "picture"}],
    });
    pins = ["a", "a", "b"].map(pageId => env.createControlledPlaceable("Note", {entryId: entry.id, pageId}));
    canvas.notes.controlled = pins;
  });

  function pasteText() {
    return env.api._clipboardHandleTextInput({text: "Repeat"});
  }

  function pastePdf() {
    return env.api._clipboardHandleCanvasPdfInput({blob: new File(["pdf"], "pages.pdf", {type: "application/pdf"})});
  }

  it("appends once per page on each gesture and distinguishes identical page IDs in separate entries", async () => {
    const other = env.createJournalEntry({pages: [{id: "a"}]});
    pins.push(env.createControlledPlaceable("Note", {entryId: other.id, pageId: "a"}));
    pins[0].document.heading = "an-anchor";
    await pasteText();
    await pasteText();
    for (const page of [entry.pages.get("a"), entry.pages.get("b"), other.pages.get("a")]) {
      expect(page.update).toHaveBeenCalledTimes(2);
      expect(page.text.content).toBe("<p>Repeat</p><hr><p>Repeat</p>");
    }
    for (const pin of pins) expect(pin.document.update).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("creates one new text page for missing and non-text links in one entry", async () => {
    pins[0].document.pageId = null;
    pins[1].document.pageId = "missing";
    pins[2].document.pageId = "picture";
    await pasteText();
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledOnce();
    const created = entry.pages.contents.at(-1);
    expect(created.text.content).toBe("<p>Repeat</p>");
    for (const pin of pins) expect(pin.document.pageId).toBe(created.id);
    expect(entry.pages.get("picture").update).not.toHaveBeenCalled();
  });

  it("keeps separate unlinked pins independent", async () => {
    for (const pin of pins) Object.assign(pin.document, {entryId: null, pageId: null});
    await pasteText();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledTimes(3);
    expect(new Set(pins.map(pin => pin.document.entryId)).size).toBe(3);
  });

  it("appends once to a shared Token page while maintaining each associated pin", async () => {
    canvas.notes.controlled = [];
    canvas.activeLayer = canvas.tokens;
    canvas.tokens.controlled = [1, 2].map(() => env.createControlledPlaceable("Token", {
      flags: {"foundry-paste-eater": {textNote: {entryId: entry.id, pageId: "a"}}},
    }));
    await pasteText();
    expect(entry.pages.get("a").update).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledTimes(2);
    for (const token of canvas.tokens.controlled) expect(token.document.setFlag).toHaveBeenCalledOnce();
  });

  it("uploads one PDF per gesture, adds one page per entry and repoints selected pins only", async () => {
    const other = env.createJournalEntry();
    const fourth = env.createControlledPlaceable("Note", {entryId: other.id});
    const untouched = env.createPlaceableDocument("Note", {entryId: entry.id, pageId: "a"});
    canvas.scene.notes.contents.push(untouched);
    canvas.notes.controlled = [...pins, fourth];
    const documents = canvas.notes.controlled.map(pin => pin.document);
    expect(env.api._clipboardGetEligiblePdfSceneNoteDocuments(documents)).toEqual(documents);

    for (const count of [1, 2]) {
      await pastePdf();
      expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(count);
      expect(entry.createEmbeddedDocuments).toHaveBeenCalledTimes(count);
      expect(other.createEmbeddedDocuments).toHaveBeenCalledTimes(count);
      expect(entry.pages.contents.slice(0, 3).map(page => page.id)).toEqual(["a", "b", "picture"]);
      for (const pin of pins) {
        expect(pin.document.pageId).toBe(entry.pages.contents.at(-1).id);
        expect(pin.document.update).toHaveBeenCalledTimes(count);
      }
      expect(fourth.document.pageId).toBe(other.pages.contents.at(-1).id);
      expect(untouched.update).not.toHaveBeenCalled();
      expect(entry.ownership).toEqual({default: 0});
    }
  });

  it.each(["missing", "restricted"])("checks a later %s entry before any text or PDF operation", async kind => {
    game.user.isGM = false;
    for (const page of entry.pages.contents) page.isOwner = true;
    pins[2].document.entryId = kind === "missing" ? "missing" : env.createJournalEntry({isOwner: false}).id;
    await expect(pasteText()).rejects.toThrow("Journal");
    await expect(pastePdf()).rejects.toThrow("Journal");
    expect(entry.pages.get("a").update).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    for (const pin of pins) expect(pin.document.update).not.toHaveBeenCalled();
  });

  it("requires standalone Note and Journal creation rights before any PDF upload", async () => {
    canvas.notes.controlled = [];
    Object.assign(game.user, {isGM: false, hasPermission: key => key !== "NOTE_CREATE"});
    await expect(pastePdf()).rejects.toThrow("scene Note");
    game.user.hasPermission = () => false;
    await expect(pastePdf()).rejects.toThrow("Journal");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("stops on a missing document or a stale scene association before writing any pages", async () => {
    pins.push({});
    await expect(pastePdf()).rejects.toThrow("no longer available");
    pins.pop();
    pins[2].document.parent = {};
    // The canvas owner now rejects the stale Scene before a Journal workflow can begin.
    await expect(pastePdf()).resolves.toBe(false);
    await expect(pasteText()).resolves.toBe(false);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(entry.pages.get("a").update).not.toHaveBeenCalled();
  });

  it("blocks the whole selection if any pin is locked", async () => {
    pins[2].document.locked = true;
    await expect(pastePdf()).rejects.toThrow("editable");
    await expect(pasteText()).rejects.toThrow("editable");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(entry.pages.get("a").update).not.toHaveBeenCalled();
  });

  it("requires file rights for an otherwise eligible PDF upload", async () => {
    game.user.isGM = false;
    env.settingsValues.set("core.permissions", {FILES_UPLOAD: []});
    await expect(pastePdf()).rejects.toThrow("upload permissions");
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("stops before upload if a pin is relinked during a folder check", async () => {
    env.MockFilePicker.browse.mockImplementationOnce(async () => {
      pins[0].document.entryId = env.createJournalEntry().id;
      return {};
    });
    await expect(pastePdf()).rejects.toThrow("changed");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("reports uploaded PDF, page and completed pin counts after a late error without leaking the cause", async () => {
    pins[1].document.update.mockRejectedValueOnce(new Error("private details"));
    await expect(pastePdf()).rejects.toMatchObject({
      message: "Paste stopped at target 2. The PDF was uploaded. 1 Journal page written. 1 of 3 selected targets completed. Check the selection before retrying.",
      clipboardContentSummary: "a PDF",
    });
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledOnce();
    expect(pins[2].document.update).not.toHaveBeenCalled();
  });

  it("reports the completed text targets when the next page fails", async () => {
    entry.pages.get("b").update = vi.fn().mockRejectedValueOnce(new Error("failed write"));
    await expect(pasteText()).rejects.toThrow("1 Journal page written. 2 of 3 selected targets completed.");
    expect(entry.pages.get("a").update).toHaveBeenCalledOnce();
  });
});
