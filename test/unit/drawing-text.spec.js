import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer} from "./spec-helpers.js";

describe("CA15 / SC13 • FILE01 active Drawing label", () => {
  let env;
  let drawing;
  const text = "雪 ⛰️\r\nhttps://example.org/ \n";

  beforeEach(() => {
    env = loadRuntime();
    drawing = {
      document: {id: "label", parent: canvas.scene, text: "Old", update: vi.fn()},
      renderFlags: {set: vi.fn()},
      controlled: true, _pendingText: "Unsaved ", _onkeydown: vi.fn(),
    };
    canvas.scene.drawings = new Map([["label", drawing.document]]);
    canvas.activeLayer = canvas.drawings = {controlled: [drawing]};
    game.activeTool = "text";
  });

  function paste(extra = {}) {
    const event = {
      target: document.body,
      preventDefault: vi.fn(), stopPropagation: vi.fn(),
      clipboardData: createDataTransfer({data: {"text/plain": text}}),
      ...extra,
    };
    env.api._clipboardOnPaste(event);
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    return event;
  }

  function review() {
    expect(paste().preventDefault).toHaveBeenCalledOnce();
    const data = env.dialogInstances[0].data;
    const root = document.createElement("div");
    root.innerHTML = data.content;
    document.body.append(root);
    data.render(root);
    return {editor: root.querySelector("textarea"), apply: () => data.buttons.apply.callback(root)};
  }

  it("keeps unsaved typing, newlines and literal links until a reviewed label is applied", () => {
    const {editor, apply} = review();
    expect(editor.value).toBe("Unsaved 雪 ⛰️\nhttps://example.org/ \n");
    expect(drawing._pendingText).toBe("Unsaved ");
    editor.setRangeText("Revised", 0, 7);
    apply();
    expect(drawing._pendingText).toBe(editor.value);
    expect(drawing.renderFlags.set).toHaveBeenCalledWith({refreshText: true});
    expect(drawing.document.update).not.toHaveBeenCalled();
    expect(drawing._onkeydown).not.toHaveBeenCalled();
  });

  it.each(["locked", "released", "updated", "switched", "denied", "restarted"])("discards a %s session", reason => {
    const {apply} = review();
    if (reason === "locked") drawing.document.locked = true;
    if (reason === "released") drawing.controlled = false;
    if (reason === "updated") drawing._pendingText = "Updated";
    if (reason === "switched") canvas.activeLayer = canvas.tiles;
    if (reason === "denied") game.user.isGM = false;
    if (reason === "restarted") drawing._onkeydown = vi.fn();
    apply();
    expect(drawing.renderFlags.set).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalledOnce();
  });

  it("defers files, native inputs, IME, copied objects, denied text and ambiguous selections", () => {
    const file = new File(["data"], "picture.png", {type: "image/png"});
    paste({clipboardData: createDataTransfer({files: [file], data: {"text/plain": "picture.png"}})});
    paste({isComposing: true});
    paste({clipboardData: createDataTransfer({data: {"text/plain": "file:///local.png"}})});
    const target = document.createElement("textarea");
    document.body.append(target);
    target.focus();
    paste({target});
    document.querySelector(".game").focus();
    canvas.drawings.clipboard = {objects: [drawing]};
    paste();
    canvas.drawings.clipboard = null;
    canvas.drawings.controlled = [drawing, drawing];
    paste();
    canvas.drawings.controlled = [];
    canvas.drawings.hover = drawing;
    paste();
    expect(env.dialogInstances).toHaveLength(0);
  });

  it("points unsupported editors to the sheet and never treats selection as typing", () => {
    drawing._onkeydown = null;
    expect(paste().preventDefault).not.toHaveBeenCalled();
    game.activeTool = "select";
    paste();
    expect(ui.notifications.info).toHaveBeenCalledOnce();
    expect(env.dialogInstances).toHaveLength(0);
  });
});
