import {createRequire} from "node:module";
import {onTestFinished, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer, withMockImage} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);

export function systemHarness(id, adapterKey, actorTypes, itemTypes, metadata = {}) {
  const env = loadRuntime({mockLocalMedia: true});
  onTestFinished(withMockImage());
  game.system = {id, ...metadata};
  class Document {
    static canUserCreate = vi.fn(() => true);
    static create = vi.fn(async data => ({...data, id: "new", documentName: this.name}));
    constructor(data) { Object.assign(this, data); }
    canUserModify() { return true; }
  }
  function config(name, types) {
    const cls = class extends Document {};
    cls.create = vi.fn(async data => ({...data, id: "new", documentName: name}));
    cls.canUserCreate = vi.fn(() => true);
    CONFIG[name] = {documentClass: cls, dataModels: Object.fromEntries(types.map(type => [type, class {}]))};
    return cls;
  }
  const Actor = config("Actor", actorTypes);
  const Item = config("Item", itemTypes);
  const Journal = config("JournalEntry", []);
  const confirm = vi.fn(async () => true);
  const wait = vi.fn(async ({buttons}) => buttons[0].callback());
  foundry.applications.api = {DialogV2: {confirm, wait}};
  foundry.applications.instances = new Map();
  env.onceHandlers.init();
  const {registry} = require("../../../../src/integrations");
  const module = require("../../../../src/integrations/systems/" + id);
  const adapter = module[adapterKey];
  if (!registry.entries.has(adapter.id)) registry.register(adapter, true);
  registry.readyAll();
  function directory(documentName = "Actor") {
    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>';
    const collection = {};
    game.collections = new Map([[documentName, collection]]);
    const {bindDirectory} = require("../../../../src/integrations/systems/receivers");
    bindDirectory({collection, documentName, documentClass: CONFIG[documentName].documentClass}, root);
    root.querySelector("button").focus();
  }
  function sheet(doc, anchor, surface, hook = "renderDocumentSheetV2") {
    const element = document.body.appendChild(document.createElement("form"));
    element.innerHTML = anchor;
    const app = {document: doc, element, rendered: true, isEditable: true};
    const handler = Hooks.on.mock.calls.find(([name, callback]) =>
      name === hook && callback.toString().includes("sheetImport"));
    handler[1](app);
    element.querySelector(".pe-" + surface).focus();
    return app;
  }
  async function paste(value, flags = {}) {
    const transfer = typeof value === "string" ? {data: {"text/plain": value}} : {files: [value]};
    const event = {target: document.activeElement, clipboardData: createDataTransfer(transfer),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }
  return {env, Actor, Item, Journal, confirm, wait, module, adapter, directory, sheet, paste};
}
