import {beforeEach, describe, expect, it} from "vitest";
import {loadRuntime} from "./runtime-env.js";

describe("CA11 • FILE10 linked handouts", () => {
  let env, object;
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    canvas.activeLayer = canvas.tokens;
    object = env.createControlledPlaceable("Token", {x: 50, texture: {src: "original.png"}});
    canvas.tokens.controlled = [object];
  });

  function paste() {
    return env.api._clipboardHandleCanvasPdfInput({blob: new File(["pdf"], "pages.pdf", {type: "application/pdf"})});
  }

  const text = value => env.api._clipboardHandleTextInput({text: value});
  const link = () => object.document.getFlag("foundry-paste-eater", "textNote");
  const prompt = () => env.dialogInstances.at(-1).data;

  it.each(["Token", "Tile"])("keeps the original pin, ownership and text destination on a %s", async kind => {
    if (kind === "Tile") {
      canvas.tokens.controlled = [];
      canvas.activeLayer = canvas.tiles;
      object = env.createControlledPlaceable(kind, {x: 50, texture: {src: "original.png"}});
      canvas.tiles.controlled = [object];
    }
    await text("before");
    const first = link();
    const entry = game.journal.get(first.entryId);
    canvas.mousePosition = null;
    const pending = paste();
    expect(prompt().default).toBe("attach");
    expect(prompt().buttons.separate).toBeUndefined();
    expect(prompt().content).toContain("Existing access");
    prompt().buttons.attach.callback();
    await expect(pending).resolves.toBe(true);
    expect(entry.update).not.toHaveBeenCalled();
    await text("after");
    expect(entry.pages.contents.map(page => page.type)).toEqual(["text", "pdf"]);
    expect(entry.pages.get(first.pageId).text.content).toBe("<p>before</p><hr><p>after</p>");
    expect(link()).toEqual(first);
    expect(canvas.scene.notes.contents).toHaveLength(1);
    expect(object.document).toMatchObject({x: 50, texture: {src: "original.png"}});
  });

  it("creates a disclosed Observer Journal, then reuses the pin and PDF for later text", async () => {
    const pending = paste();
    expect(prompt().content).toContain("Observer");
    expect(prompt().default).toBe("cancel");
    prompt().buttons.attach.callback();
    await expect(pending).resolves.toBe(true);
    const first = link();
    const entry = game.journal.get(first.entryId);
    expect(entry.ownership.default).toBe(2);
    await text("after");
    expect(entry.pages.contents.map(page => page.type)).toEqual(["pdf", "text"]);
    expect(link().pageId).not.toBe(first.pageId);
    expect(link().noteId).toBe(first.noteId);
    expect(canvas.scene.notes.contents).toHaveLength(1);
  });

  it("adds one page to a shared Journal and repairs a missing pin without losing its text page", async () => {
    await text("before");
    const first = link();
    const entry = game.journal.get(first.entryId);
    const other = env.createControlledPlaceable("Token", {
      flags: {"foundry-paste-eater": {textNote: {...first, noteId: "missing"}}},
    });
    canvas.tokens.controlled.push(other);
    const pending = paste();
    expect(prompt().content).toContain("2 selected Tokens");
    expect(prompt().buttons.attach.label).toBe("Attach to all");
    prompt().buttons.attach.callback();
    await expect(pending).resolves.toBe(true);
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledOnce();
    expect(other.document.getFlag("foundry-paste-eater", "textNote").pageId).toBe(first.pageId);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it.each(["close", "cancel", "unavailable"])("cancels with no writes on %s", async method => {
    if (method === "unavailable") globalThis.Dialog = undefined;
    const pending = paste();
    if (method === "close") prompt().close();
    if (method === "cancel") prompt().buttons.cancel.callback();
    await expect(pending).resolves.toBe(false);
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
  });

  it.each(["locked", "missing", "stale", "reshared", "restricted", "pin"])("blocks %s destinations before any upload", async reason => {
    await text("before");
    const entry = game.journal.get(link().entryId);
    if (reason === "locked") object.document.locked = true;
    if (reason === "missing") link().entryId = "missing";
    if (reason === "pin") canvas.scene.notes.get(link().noteId).entryId = "elsewhere";
    if (reason === "restricted") {
      game.user.isGM = false;
      canvas.tokens.controlled.unshift(env.createControlledPlaceable("Token", {isOwner: false}));
    }
    const pending = paste();
    if (reason === "stale" || reason === "reshared") {
      if (reason === "reshared") entry.ownership.default = 2;
      else link().entryId = "relinked";
      prompt().buttons.attach.callback();
    }
    await expect(pending).rejects.toThrow();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(entry.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("gives a selected Note precedence", async () => {
    canvas.notes.controlled = [env.createControlledPlaceable("Note")];
    await expect(paste()).resolves.toBe(true);
    expect(env.dialogInstances).toHaveLength(0);
    expect(object.document.setFlag).not.toHaveBeenCalled();
    expect(canvas.notes.controlled[0].document.update).toHaveBeenCalledOnce();
  });
});
