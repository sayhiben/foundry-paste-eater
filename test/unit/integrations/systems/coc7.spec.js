import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/coc7.js";
const scores = {STR: 40, CON: "55", SIZ: 70, DEX: 40, APP: 65, INT: 65, POW: 60, EDU: 50};
const json = (changes = {}) => JSON.stringify({Header: {}, Investigator: {
  PersonalDetails: {Name: "Dawn Pike"}, Characteristics: scores, ...changes,
}});
const block = "Shadow on the Wharf\nSTR 45 CON 55 SIZ 70 DEX 40 POW 65\nGleaming eyes.";

describe("Call of Cthulhu 7e native Actor Importer", () => {
  let env, confirm, open, app, form, documentClass, parse, creature, afterRender;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "CoC7";
    game.system.version = "9.2";
    game.user.hasPermission = vi.fn(() => true);
    game.user.can = vi.fn(() => true);
    game.i18n = {lang: "en"};
    documentClass = {canUserCreate: vi.fn(() => true), create: vi.fn()};
    CONFIG.Actor = {documentClass, dataModels: {npc: {}, creature: {}, character: {}}};
    foundry.applications.instances = new Map();
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm, wait: vi.fn(async d => d.buttons[0].callback())}};
    Hooks.off = vi.fn();
    afterRender = () => {};
    open = vi.fn(() => {
      const root = document.body.appendChild(document.createElement("form"));
      root.id = "actor-importer-dialog";
      root.innerHTML = '<select name="coc-entity-type"><option value="npc">NPC</option>' +
        '<option value="creature">Creature</option><option value="dholehouse">Dhole</option></select><textarea name="coc-pasted-character-data"></textarea>';
      form = {id: root.id, element: root, rendered: true};
      foundry.applications.instances.set(root.id, form);
      root.querySelector("textarea").focus();
      afterRender(root);
      env.onceHandlers.renderCoC7ActorImporterDialog(form, root, {}, {isFirstRender: true});
    });
    env.onceHandlers.init();
    const {registry} = require("../../../../src/integrations/index.js");
    const {coc7, isDholesHouseJson, looksLikeCoC7Statblock} = require(source);
    parse = isDholesHouseJson;
    creature = looksLikeCoC7Statblock;
    if (!registry.entries.has(coc7.id)) registry.register(coc7, true);
    const collection = {};
    game.collections = new Map([["Actor", collection]]);
    app = ui.actors = {documentName: "Actor", collection, documentClass, options: {actions: {actorImporter: open}}};
    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>';
    require("../../../../src/integrations/systems/receivers.js").bindDirectory(app, root);
    root.querySelector("button").focus();
  });

  async function paste(text, file = false, flags = {}) {
    const files = file ? [new File([text], "person.json", {type: "application/json"})] : [];
    const event = {target: document.activeElement, clipboardData: createDataTransfer({files, data: file ? {} : {"text/plain": text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  it("requires an investigator with eight numeric scores and valid nested data", () => {
    expect(parse(json({Skills: {Skill: {name: "Listen"}}, Weapons: {weapon: []}, Possessions: null}))).toBeTruthy();
    for (const invalid of [json({PersonalDetails: {Name: " "}}), json({Characteristics: {...scores, STR: true}}),
      json({Characteristics: {...scores, CON: "five"}}), json({Characteristics: {...scores, POW: undefined}}),
      json({Weapons: []}), json({Skills: {Skill: [{}]}}), json({PersonalDetails: {Name: "Pike", Portrait: "http://invalid"}}),
      JSON.stringify({Characteristics: scores}), "thing.json"]) expect(parse(invalid)).toBeNull();
    expect(creature(block)).toBe(true);
    for (const text of ["STR 45 STR 50 CON 25 SIZ 30 POW 45", "News from the wharf", block + "\nSTR 10",
      block.replace("SIZ", "EDU"), block.replace("POW", "APP"), json()]) expect(creature(text)).toBe(false);
  });

  it.each([true, false])("switches the fresh form to native file selection without uploading (file %s)", async file => {
    await paste(json(), file);
    expect(open).toHaveBeenCalledOnce();
    expect(form.element.querySelector("select").value).toBe("dholehouse");
    expect(confirm.mock.calls[0][0].content).toContain("upload a portrait");
    expect(documentClass.create).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("preserves multiline text only in the new form and leaves its native textarea alone", async () => {
    await paste(block);
    expect(open).toHaveBeenCalledOnce();
    expect(form.element.querySelector("textarea").value).toBe(block);
    expect((await paste(block)).preventDefault).not.toHaveBeenCalled();
    document.querySelector(".directory-header button").focus();
    expect((await paste(block)).preventDefault).not.toHaveBeenCalled();
    expect(documentClass.create).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
  });
  it("waits for the same fresh importer to switch to Creature before staging text", async () => {
    foundry.applications.api.DialogV2.wait.mockImplementationOnce(({buttons}) =>
      buttons.find(button => button.action === "coc7:creature").callback());
    afterRender = root => root.querySelector("select").addEventListener("change", () => {
      const next = document.createElement("textarea");
      next.name = "coc-pasted-character-data";
      root.querySelector("textarea").replaceWith(next);
      next.focus();
      env.onceHandlers.renderCoC7ActorImporterDialog(form, root, {}, {isFirstRender: false});
    });
    await paste(block);
    expect(open).toHaveBeenCalledOnce();
    expect(form.element.querySelector("select").value).toBe("creature");
    expect(form.element.querySelector("textarea").value).toBe(block);
    expect(documentClass.create).not.toHaveBeenCalled();
  });

  it("leaves unsupported languages, role loss, invalid files, bypass and cancellation alone", async () => {
    game.i18n.lang = "unsupported";
    await paste(block);
    game.i18n.lang = "en";
    await paste(block, false, {shiftKey: true});
    await paste("{}", true);
    game.user.can.mockReturnValue(false);
    await paste(json());
    await paste(json(), true);
    expect(confirm).not.toHaveBeenCalled();
    confirm.mockResolvedValueOnce(false).mockImplementationOnce(async () => {
      game.user.hasPermission.mockReturnValue(false);
      return true;
    });
    await paste(block);
    await paste(block);
    await paste(block);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(open).not.toHaveBeenCalled();
  });

  it("guides manual selection without using the importer test API", async () => {
    delete app.options.actions.actorImporter;
    game.CoC7 = {actorImporter: vi.fn()};
    await paste(block);
    expect(ui.notifications.info).toHaveBeenCalledWith(expect.stringContaining("Actors"));
    expect(game.CoC7.actorImporter).not.toHaveBeenCalled();
  });

  it.each(["focus", "form", "upload"])("stops when %s changes while opening", async reason => {
    afterRender = root => {
      if (reason === "focus") document.body.appendChild(document.createElement("input")).focus();
      if (reason === "form") root.querySelector("textarea").value = "Other data";
      if (reason === "upload") game.user.can.mockReturnValue(false);
    };
    await paste(reason === "upload" ? json() : block);
    expect(open).toHaveBeenCalledOnce();
    expect(form.element.querySelector("textarea").value).toBe(reason === "form" ? "Other data" : "");
    expect(form.element.querySelector("select").value).toBe("npc");
  });
});
