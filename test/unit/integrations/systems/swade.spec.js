import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/swade.js";
const block = [
  "Lantern Guard",
  "At tr ib utes: Agility d8, Smarts d6, Sp ir it d 6, Strength d 12+1, Vigor d8",
  "Skills: Fighting d 8, Notice d6, Read Maps",
  "Pa c e: 6; Parry: 6; Toughness: 8 (2)",
  "H i nd ra nces: Loyal (Major)", "Edges: Shiny", "Gear: Lamp",
  "", "Special Abilities: Fading flame", "Sp ir it Lane & Fog Gate.",
].join("\n");

describe("Savage Worlds 6.0.4 PDF import", () => {
  let env, Actor, Item, app, doc, root, confirm, parse, normalize, click, input, read;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "swade";
    game.system.version = "6.0.4";
    Actor = class {
      static canUserCreate = vi.fn(() => true);
      static create = vi.fn(async () => ({uuid: "Actor.1", documentName: "Actor", id: "1"}));
    };
    Item = class {
      static canUserCreate = vi.fn(() => true);
      canUserModify() { return true; }
    };
    CONFIG.Actor = {documentClass: Actor, dataModels: {npc: {}}};
    CONFIG.Item = {documentClass: Item, dataModels: {skill: {}, gear: {}, hindrance: {}, edge: {}}};
    foundry.applications.instances = new Map();
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm, wait: vi.fn(async d => d.buttons[0].callback())}};
    read = vi.fn();
    Object.defineProperty(navigator, "clipboard", {value: {readText: read}, configurable: true});
    Hooks.off = vi.fn();
    env.onceHandlers.init();
    const {registry} = require("../../../../src/integrations/index.js");
    const {swade, normalizeSwadeStatblock, parseSwadeNpcFallback} = require(source);
    parse = parseSwadeNpcFallback;
    normalize = normalizeSwadeStatblock;
    if (!registry.entries.has(swade.id)) registry.register(swade, true);
    const collection = {};
    game.collections = new Map([["Actor", collection]]);
    root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>' +
      '<footer class="directory-footer"><button id="StatBlockImporterButton"></button></footer>';
    app = ui.actors = {element: root, documentName: "Actor", collection, documentClass: Actor};
    require("../../../../src/integrations/systems/receivers.js").bindDirectory(app, root);
    root.querySelector("button").focus();
    click = vi.fn(() => {
      doc = document.body.appendChild(document.createElement("div"));
      doc.className = "npc-importer-dialog";
      doc.innerHTML = '<textarea id="statBlock" name="statBlock"></textarea>';
      input = doc.querySelector("textarea");
      input.focus();
      const dialog = {id: "npc", element: doc, rendered: true};
      foundry.applications.instances.set(dialog.id, dialog);
      env.onceHandlers.renderDialogV2(dialog, doc, {}, {isFirstRender: true});
    });
    root.querySelector("#StatBlockImporterButton").addEventListener("click", click);
  });

  async function paste(value = block, flags = {}) {
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data: {"text/plain": value}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  it("repairs spacing only for known labels and dice, retaining descriptions and empty lines", () => {
    const text = normalize(block.replace("Sp ir it", "Sp\u00a0ir\tit"));
    expect(text).toContain("Spirit d6, Strength d12+1");
    expect(text).toContain("Hindrances: Loyal (Major)");
    expect(text).toContain("\n\nSpecial Abilities: Fading flame\nSp ir it Lane & Fog Gate.");
    expect(normalize(text)).toBe(text);
    expect(parse(text)).toMatchObject({pace: 6, parry: 6, toughness: 8, armor: 2,
      dice: {strength: {sides: 12, modifier: 1}, spirit: {sides: 6, modifier: 0}}, uncertain: ["Read Maps"]});
  });

  it("rejects unrelated text, duplicates, extra headings, missing or invalid attributes and unsupported dice", () => {
    for (const raw of [null, "merchant", "{}", block.replace("Agility", "Grace"), block.replace("d 12", "d 14"),
      block.replace("Smarts", "Agility"), block + "\nPace: 7", block.replace("Vigor d8", "Vigor"),
      block.replace("Parry:", "Guard:"), block.replace("8 (2)", "8 (20)"), block.replace("Gear:", "[[/r 1d8]]"),
      block.replace("Parry: 6", "Parry: 6 or 8"), block.replace("e: 6;", "e: 6.5;")]) {
      expect(parse(raw)).toBeNull();
    }
  });
  it("preflights embedded permission on the proposed NPC before saving", async () => {
    vi.spyOn(Item.prototype, "canUserModify").mockReturnValueOnce(false);
    await paste();
    expect(Actor.create).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("embedded Items"));
  });

  it.each([false, true])("creates a single standalone NPC when the tested companion is unavailable (%s)", async active => {
    game.modules.set("swade-npc-importer", {active, version: active ? "0.9" : "1.0.5"});
    await paste();
    expect(confirm.mock.calls[0][0].content).toContain("Repaired");
    expect(Actor.create).toHaveBeenCalledOnce();
    const [npc] = Actor.create.mock.calls[0];
    expect(npc).toMatchObject({type: "npc", name: "Lantern Guard", system: {
      attributes: {strength: {die: {sides: 12, modifier: 1}}}, pace: {ground: 6},
      stats: {parry: {value: 6}, toughness: {value: 8, armor: 2}},
      details: {autoCalcToughness: false, autoCalcParry: false},
    }});
    expect(npc.system.details.biography.value).toContain("Lane &amp; Fog");
    expect(npc.items.map(i => i.type)).toEqual(["skill", "skill", "gear", "hindrance", "edge"]);
    expect(npc.items[0].system.die.sides).toBe(8);
    expect(click).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
  });

  it("hands repaired text to the active importer dialog once without reading or submitting", async () => {
    game.modules.set("swade-npc-importer", {active: true, version: "1.0.5"});
    await paste();
    expect(click).toHaveBeenCalledOnce();
    expect(input.value).toBe(normalize(block));
    expect((await paste()).preventDefault).not.toHaveBeenCalled();
    root.querySelector("button").focus();
    expect((await paste()).preventDefault).not.toHaveBeenCalled();
    expect(Actor.create).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });

  it("stops on cancellation, lost permission, changed handoff, bypass or absence of clipboard text", async () => {
    await paste("");
    await paste(block, {shiftKey: true});
    expect(confirm).not.toHaveBeenCalled();
    confirm.mockResolvedValueOnce(false).mockImplementationOnce(async () => {
      game.modules.set("swade-npc-importer", {active: true, version: "1.0.5"});
      return true;
    }).mockImplementationOnce(async () => {
      Item.canUserCreate.mockReturnValue(false);
      return true;
    });
    await paste();
    await paste();
    await paste();
    expect(confirm).toHaveBeenCalledTimes(3);
    expect(click).not.toHaveBeenCalled();
    expect(Actor.create).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
  });
});
