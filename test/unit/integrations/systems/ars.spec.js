import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/ars.js";
const compact = "Chime Moth: AC -4; HD 2; hp 8; THAC0 17; Dmg 1d6; MV 9";
const multiline = "Glimmer Beetle\r\nARMOR CLASS: 5\r\nMOVEMENT: 9\r\nHIT DICE: 2+1\r\nNO. OF ATTACKS: 1\r\n" +
  "DAMAGE/ATTACK: 1d4\r\nIts shell glows\r\nin the rain.";

describe("Advanced Roleplaying System native NPC preview", () => {
  let env, parse, render, documentClass, confirm, wait, Sheet;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "ars";
    game.system.version = "2026.12.20";
    game.user.hasPermission = vi.fn(() => true);
    documentClass = {canUserCreate: vi.fn(() => true), create: vi.fn()};
    CONFIG.Actor = {documentClass};
    render = vi.fn();
    Sheet = class {
      constructor({type}) { this.type = type; this.sourceText = ""; this.stage = "input"; }
      render(options) { render(this.type, this.sourceText, options); }
    };
    game.ars = {applications: {ImportSheet: Sheet}};
    foundry.applications.instances = new Map();
    confirm = vi.fn(async () => true);
    wait = vi.fn(async d => d.buttons[0].callback());
    foundry.applications.api = {DialogV2: {confirm, wait}};
    env.onceHandlers.init();
    const {registry} = require("../../../../src/integrations/index.js");
    const {ars, parseArsMonster} = require(source);
    parse = parseArsMonster;
    if (!registry.entries.has(ars.id)) registry.register(ars, true);
  });

  async function paste(text, flags = {}) {
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data: {"text/plain": text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  function directory() {
    const collection = {};
    game.collections = new Map([["Actor", collection]]);
    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>';
    require("../../../../src/integrations/systems/receivers.js").bindDirectory(
      {documentName: "Actor", collection, documentClass}, root);
    root.querySelector("button").focus();
  }

  it("distinguishes complete AD&D blocks, wrapped descriptions and neighboring systems", () => {
    expect(parse(compact.replace("THAC0", "THACO").replace("; Dmg 1d6", "")).type).toBe("statblock");
    expect(parse(compact.replace("HD 2", "HitDice 2+1").replace("; THAC0 17", "")).type).toBe("statblock");
    expect(parse(compact.replace("; THAC0 17", "").replace("Dmg 1d6", "Dmg 4")).type).toBe("statblock");
    expect(parse(compact + "; AC 7")).toBeNull();
    expect(parse(multiline + "\n[[/r 2d6]]")).toBeNull();
    expect(parse("\n" + multiline + "\n").text).toBe("\n" + multiline + "\n");
    expect(parse(multiline.replace("ARMOR CLASS:", "ARMOUR CLASS  ")).type).toBe("npctext");
    for (const raw of ["A creature with AC 5", "{}", compact.replace("HD", "XX"), compact + "\n" + multiline,
      multiline.replace("Glimmer Beetle\r\n", ""), compact.replace("-4", "4 [15]"), multiline.replace("HIT DICE", "LEVEL"),
      "3 Reed Mites (HP 3, 4, 2; HD 1-1; AC 6 [13]; Atk 2 taps (1d4); Move 9; Save 17)."]) expect(parse(raw)).toBeNull();
  });

  it.each([["2026.11.30", "statblock", compact], ["2026.12.20", "npctext", multiline]])(
    "opens the %s %s input with all source text and no submission", async (version, type, raw) => {
      game.system.version = version;
      if (type === "statblock") directory();
      await paste(raw);
      if (type === "npctext") expect(wait.mock.calls[0][0].buttons.length).toBeGreaterThan(1);
      expect(render).toHaveBeenCalledExactlyOnceWith(type, raw, {force: true});
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(documentClass.create).not.toHaveBeenCalled();
      expect(game.journal.contents).toHaveLength(0);
    });

  it("leaves the native importer and other worlds alone, including stale permissions and unsupported APIs", async () => {
    directory();
    foundry.applications.instances.set("other", new Sheet({type: "npctext"}));
    await paste(compact);
    foundry.applications.instances.clear();
    game.ars.applications.ImportSheet = null;
    await paste(compact);
    game.ars.applications.ImportSheet = Sheet;
    game.system.id = "other";
    await paste(compact);
    game.system.id = "ars";
    game.user.isGM = false;
    await paste(compact);
    game.user.isGM = true;
    await paste(compact, {shiftKey: true});
    expect(confirm).not.toHaveBeenCalled();
    confirm.mockResolvedValueOnce(false).mockImplementationOnce(async () => {
      game.user.hasPermission.mockReturnValue(false);
      return true;
    });
    await paste(compact);
    await paste(compact);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(render).not.toHaveBeenCalled();
    const field = document.body.appendChild(document.createElement("textarea"));
    field.focus();
    expect((await paste(compact)).preventDefault).not.toHaveBeenCalled();
  });
});
