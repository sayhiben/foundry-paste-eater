import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("DI10 FILE12 FILE13 · reviewed Import Data", () => {
  let env, doc, dialog, collection, row, form, source;
  beforeEach(() => {
    env = loadRuntime();
    env.onceHandlers.init();
    game.version = "14.371";
    game.system = {id: "simple", version: "1"};
    game.i18n = {localize: () => "Import", format: (_key, {document, name}) => document || name};
    doc = {documentName: "Item", type: "gear", name: "Box", id: "first", isOwner: true, canUserModify: vi.fn(() => true),
      constructor: {schema: {fields: {name: {}, type: {}, _stats: {}}}, fromSource: vi.fn(() => ({}))}};
    collection = new Map([[doc.id, doc]]);
    game.collections = new Map([["Item", collection]]);
    source = {name: "New", type: "gear", _stats: {coreVersion: game.version, exportSource: {
      uuid: "Item.second", systemId: "simple", systemVersion: "1", coreVersion: game.version,
    }}};
    row = document.createElement("div");
    row.dataset.entryId = doc.id;
    form = document.createElement("form");
    form.innerHTML = '<p class="hint">Item</p><p class="hint">Box</p><div class="form-group">' +
      '<input type="file" name="data"></div><button data-action="import" type="button"></button>';
    document.body.append(form);
    dialog = {element: form, options: {buttons: {import: {}}, window: {title: "Import: Box"}}};
    Object.defineProperty(form.elements.data, "files", {writable: true, value: []});
    window.DataTransfer = class {
      files = [];
      items = {add: file => this.files.push(file)};
    };
  });

  const open = () => {
    const action = {label: "SIDEBAR.Import", onClick: () => env.onHandlers.renderDialogV2(dialog)};
    env.onHandlers.getItemContextOptions({collection}, [action]);
    return action.onClick({}, row);
  };

  async function paste(text, files = []) {
    const box = form.querySelector("textarea");
    const event = new Event("paste", {bubbles: true, cancelable: true});
    event.clipboardData = createDataTransfer({data: {"text/plain": text}, files});
    box.focus();
    box.dispatchEvent(event);
    await vi.waitFor(() => expect(form.querySelector('[role="status"]').textContent).not.toEqual(""));
    return form.querySelector("input[type=checkbox]");
  }

  it.each([true, false])("stages only after review and leaves core submission untouched (file %s)", async file => {
    await open();
    const submit = vi.fn();
    form.querySelector("button").addEventListener("click", submit);
    const json = JSON.stringify(source);
    const check = file ? await paste("", [new File([json], "gear.json", {type: "application/json"})]) : await paste(json);
    expect(check.parentElement.hidden).toBe(false);
    expect(form.textContent).toContain("Replace Item");
    expect(form.elements.data.files).toHaveLength(0);
    check.click();
    expect(form.elements.data.files[0].type).toBe("application/json");
    expect(submit).not.toHaveBeenCalled();
    doc.isOwner = false;
    form.querySelector("button").click();
    expect(submit).not.toHaveBeenCalled();
    expect(form.textContent).toContain("changed");
    expect(fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("declines mismatched exports, prose, assignments, oversized content and invalid documents", async () => {
    await open();
    const json = JSON.stringify(source);
    for (const text of ["{", "hello", "x".repeat(2 ** 21 + 1), '{"uuid":"Compendium.example.private"}',
      json.replace("Item", "Actor"), json.replace("simple", "foreign"), json.replace("gear", "other"),
      json.replace("14.371", "15.380"), JSON.stringify({...source, ownership: {default: 3}})]) {
      expect((await paste(text)).parentElement.hidden).toBe(true);
    }
    expect(doc.constructor.fromSource).not.toHaveBeenCalled();
    doc.constructor.fromSource.mockImplementation(() => { throw new Error(); });
    expect((await paste(json)).parentElement.hidden).toBe(true);
    expect(form.elements.data.files).toHaveLength(0);
  });

  it("leaves unrelated, read-only and pack dialogs native", async () => {
    env.onHandlers.renderDialogV2(dialog);
    expect(form.querySelector("textarea")).toBeNull();
    doc.pack = "locked";
    await open();
    doc.pack = null;
    doc.canUserModify.mockReturnValue(false);
    await open();
    await flush();
    expect(form.querySelector("textarea")).toBeNull();
  });
});
