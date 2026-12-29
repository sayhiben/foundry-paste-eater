import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("ED01–04 JO04 FILE07 FILE08 FILE10 ProseMirror attachments", () => {
  let env, view, handler, page, field, tr, plugins;
  const file = (name = "brief.pdf", type = "application/pdf") => new File(["abc"], name, {type});
  const paste = (files = [file()], data = {}, event = {}) =>
    handler(view, {clipboardData: createDataTransfer({files, data}), ...event});

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    foundry.prosemirror = {Plugin: class {constructor({props}) { this.props = props; }}};
    plugins = {images: {}};
    env.onHandlers.createProseMirrorEditor("editor", plugins);
    handler = plugins.pasteEater.props.handlePaste;
    const root = document.createElement("form");
    root.dataset.appid = "page";
    root.innerHTML = '<prose-mirror name="text.content" data-document-uuid="Page"><div></div></prose-mirror>';
    document.body.append(root);
    field = root.firstElementChild;
    page = {documentName: "JournalEntryPage", uuid: "Page", type: "text", canUserModify: vi.fn(() => true)};
    ui.windows.page = {element: root, document: page};
    tr = {replaceSelectionWith: vi.fn().mockReturnThis(), setMeta: vi.fn().mockReturnThis(), scrollIntoView: vi.fn().mockReturnThis()};
    const pos = {parent: {inlineContent: true, type: {spec: {}, allowsMarkType: () => true}}, marks: () => [], sameParent: () => true};
    const selection = {$from: pos, $to: pos, eq: other => other === selection};
    const schema = {marks: {link: {create: attrs => attrs}}, text: (text, marks) => ({text, marks})};
    view = {dom: field.firstElementChild, editable: true, hasFocus: () => true, dispatch: vi.fn(), state: {doc: {}, tr, selection, schema}};
  });

  it.each([["brief.pdf", "application/pdf", "Open PDF"], ["sound.wav", "audio/wav", "Open audio"],
    ["clip.webm", "video/webm", "Open video"]])("inserts one undoable link for %s before the image handler", async (name, type, text) => {
    expect(Object.keys(plugins)).toEqual(["pasteEater", "images"]);
    expect(paste([file(name, type)])).toBe(true);
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(tr.replaceSelectionWith).toHaveBeenCalledWith({text, marks: [{href: expect.stringContaining(name.split(".")[0])}]}, false);
    expect(view.dispatch).toHaveBeenCalledExactlyOnceWith(tr);
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
  });

  it.each([
    ["dnd5e", "6.1.2", "DC 15 Dexterity saving throw", "[[/save ability=dex dc=15 format=long]]"],
    ["pf2e", "8.7.2", "DC 24 basic Reflex save", "@Check[reflex|dc:24|basic]"],
  ])("requires opt-in, ownership, plain prose and a stable selection in %s", (id, version, source, output) => {
    game.system = {id, version};
    page.isOwner = true;
    const prose = extra => paste([], {"text/plain": source, ...extra});
    expect(prose()).toBe(false);
    env.settingsValues.set("foundry-paste-eater.system-prose", true);
    tr.insertText = vi.fn().mockReturnThis();
    expect(prose({"text/html": "<b>rich</b>"})).toBe(false);
    page.isOwner = false;
    expect(prose()).toBe(false);
    page.isOwner = true;
    const eq = view.state.selection.eq;
    view.state.selection.eq = () => false;
    expect(prose()).toBe(false);
    view.state.selection.eq = eq;
    expect(prose()).toBe(true);
    expect(tr.insertText).toHaveBeenCalledExactlyOnceWith(output);
    expect(view.dispatch).toHaveBeenCalledExactlyOnceWith(tr);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("leaves opted-out editor files to the native plugin", () => {
    env.settingsValues.set("foundry-paste-eater.paste-rules", '{"editor.pdf":"native"}');
    expect(paste()).toBe(false);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("permits opt-in Actor biography prose without rewriting unrelated fields", () => {
    game.system = {id: "pf2e", version: "8.7.2"};
    env.settingsValues.set("foundry-paste-eater.system-prose", true);
    page.documentName = "Actor";
    page.isOwner = true;
    tr.insertText = vi.fn().mockReturnThis();
    const prose = () => paste([], {"text/plain": "DC 24 basic Reflex save"});
    field.setAttribute("name", "system.details.biography.private");
    expect(prose()).toBe(false);
    field.setAttribute("name", "system.details.biography.public");
    expect(prose()).toBe(true);
    expect(tr.insertText).toHaveBeenCalledExactlyOnceWith("@Check[reflex|dc:24|basic]");
    expect(view.dispatch).toHaveBeenCalledExactlyOnceWith(tr);
  });

  it("accepts an unbound editable description but no unknown owner", async () => {
    plugins = {};
    env.onHandlers.createProseMirrorEditor("description", plugins);
    handler = plugins.pasteEater.props.handlePaste;
    field.removeAttribute("data-document-uuid");
    field.setAttribute("name", "description");
    expect(paste()).toBe(false);
    page.documentName = "Item";
    expect(paste()).toBe(true);
    await flush();
    expect(view.dispatch).toHaveBeenCalledTimes(1);
  });

  it("leaves images, rich text, URLs, prose, native bypass and ambiguous lists alone", () => {
    expect(paste([file("a.png", "image/png")])).toBe(false);
    expect(paste([file("raw.dat", "application/octet-stream")])).toBe(false);
    expect(paste([], {"text/plain": "one link"})).toBe(false);
    expect(paste([file()], {"text/plain": "https://example.org"})).toBe(false);
    expect(paste([file()], {"text/html": "<img>"})).toBe(false);
    expect(paste([file(), file()])).toBe(false);
    expect(paste(undefined, {}, {shiftKey: true})).toBe(false);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("requires edit rights, a matching app, a safe selection and a permitted link", () => {
    page.canUserModify.mockReturnValueOnce(false);
    expect(paste()).toBe(false);
    page.uuid = "elsewhere";
    expect(paste()).toBe(false);
    page.uuid = "Page";
    view.state.selection.$from.parent.type.spec.code = true;
    expect(paste()).toBe(false);
    view.state.selection.$from.parent.type.spec.code = false;
    view.state.selection.$from.marks = () => [{type: {spec: {code: true}}}];
    expect(paste()).toBe(false);
    field.id = "chat-message";
    expect(paste()).toBe(false);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("stops before a write after collaborative edits", async () => {
    expect(paste()).toBe(true);
    view.state.doc = {};
    await flush();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(view.dispatch).not.toHaveBeenCalled();
  });

  it("never writes a link into a closed editor after upload", async () => {
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      view.isDestroyed = true;
      return {path: "uploaded.pdf"};
    });
    expect(paste()).toBe(true);
    await flush();
    expect(view.dispatch).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalled();
  });
});
