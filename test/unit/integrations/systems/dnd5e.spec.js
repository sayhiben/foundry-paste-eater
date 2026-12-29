import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/dnd5e.js";
const block = [
  "Lantern Finch", "Small beast", "Armor Class 15", "Hit Points 18 (4d8)", "Speed 10 ft., fly 50 ft.",
  "STR DEX CON INT WIS CHA", "8 (-1) 16 (+3) 10 (+0) 6 (-2) 12 (+1) 9 (-1)",
  "Saving Throws Dex +5", "Skills Perception +3, Stealth +5", "Damage Resistances fire, cold",
  "Light & Shadow. Emits dim light.", "Actions",
  "Beak. Melee Weapon Attack: +5 to hit, reach 5 ft. Hit: 7 (1d8 + 3) piercing damage.",
].join("\n");

describe("D&D 5e English prose and creature recognition", () => {
  let parse, enrich;
  beforeEach(() => {
    loadRuntime();
    ({parseDnd5eStatblockToNpc: parse, enrichDnd5eText: enrich} = require(source));
  });

  it("converts saves in both layouts, checks, dice, average damage and healing once", () => {
    const raw = [
      "DC 15 Dexterity saving throw", "Wisdom Saving Throw: DC 12", "DC 14 Strength (Athletics) check",
      "DC 12 Intelligence check", "7 (2d6) fire damage", "2d8 + 3 slashing damage", "regains 2d8 + 4 hit points",
    ].join(". ");
    const result = [
      "[[/save ability=dex dc=15 format=long]]", "[[/save ability=wis dc=12 format=long]]",
      "[[/check ability=str skill=ath dc=14 format=long]]", "[[/check ability=int dc=12 format=long]]",
      "[[/damage 2d6 fire average=7]] damage", "[[/damage 2d8+3 slashing]] damage", "regains [[/heal 2d8+4]] hit points",
    ].join(". ");
    expect(enrich(raw)).toBe(result);
    expect(enrich(result)).toBe(result);
  });

  it("protects code, links, markup, unsupported terms, JSON and unfinished markup", () => {
    const plain = "The floor is prone to flooding. DC 18 Strength (Flying) check. 3d6 rain damage.";
    const code = String.fromCharCode(96);
    const protectedText = "@UUID[Item.foo]{DC 12 Strength check} " + code + "2d6 fire damage" + code +
      " [2d6 fire damage](https://example.test/a(b)) https://example.test/prone";
    expect(enrich(plain)).toBe(plain);
    expect(enrich(protectedText + " 2d6 fire damage", {conditions: true})).toBe(protectedText + " [[/damage 2d6 fire]] damage");
    for (const raw of ["<p>2d6 fire damage</p>", "2d6 fire damage " + code, "[[2d6 fire damage",
      '{"note":"2d6 fire damage"}', "x".repeat(65536) + " 2d6 fire damage"]) expect(enrich(raw)).toBe(raw);
  });

  it("keeps optional condition and award references independent", () => {
    const raw = "Prone. Award 50 gp each.";
    expect(enrich(raw)).toBe(raw);
    expect(enrich(raw, {awards: true})).toBe("Prone. Award [[/award 50gp each]].");
    expect(enrich(raw, {conditions: true})).toBe("&Reference[prone]. Award 50 gp each.");
    expect(enrich("&Reference[prone]", {conditions: true})).toBe("&Reference[prone]");
    expect(enrich("They are prone to falls. 50gp each.", {conditions: true, awards: true}))
      .toBe("They are prone to falls. [[/award 50gp each]].");
    const partial = "1.25 gp each, -20 gp each, 1,250 gp each.";
    expect(enrich(partial, {awards: true})).toBe(partial);
    const json = JSON.stringify({note: "} prone 50 gp each 2d6 fire damage"});
    expect(enrich(json, {conditions: true, awards: true})).toBe(json);
  });

  it("accepts labeled abilities and basic 2024 attacks without guessing complex ones", () => {
    const raw = block.replace(/STR[^]*?Saving Throws/, "STR 8 DEX 16 CON 10 INT 6 WIS 12 CHA 9\nSaving Throws")
      .replace("Melee Weapon Attack:", "Ranged Attack Roll:");
    expect(parse(raw)).toMatchObject({scores: {dex: 16, cha: 9}, attacks: [{type: {value: "ranged"}}]});
    expect(parse(raw + "\nStr 8")).toBeNull();
    expect(parse(raw.replace("piercing damage.", "piercing damage plus 1d6 fire damage.")).attacks).toEqual([]);
    expect(parse(raw.replace("1d8", "1d7")).attacks).toEqual([]);
  });

  it("declines partial, unrelated, ambiguous and out of bounds text", () => {
    for (const raw of [null, "2d6 fire damage", block.replace("9 (-1)", ""), block.replace("16", "32"),
      block.replace("15", "15.5"), block.replace("18", "1,800"), block.replace("Speed 10", "Speed 10.5"),
      block.replace("9 (-1)", "9.5 (-1)"),
      block.replace("Speed 10", "Speed fast"), block + "\nAC 12", block + "\n[[/r 1d20]]", block.repeat(200)]) {
      expect(parse(raw)).toBeNull();
    }
  });
});

describe("D&D 6.1 NPC review", () => {
  let env, confirm, wait, Actor, Item;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "dnd5e";
    game.system.version = "6.1.2";
    Actor = {canUserCreate: vi.fn(() => true), create: vi.fn(async () => ({documentName: "Actor", uuid: "Actor.one", id: "one"}))};
    Item = {canUserCreate: vi.fn(() => true)};
    CONFIG.Actor = {documentClass: Actor, dataModels: {npc: class {}}};
    CONFIG.Item = {documentClass: Item, dataModels: {feat: class {}}};
    CONFIG.DND5E = {skills: {prc: {ability: "wis"}, ste: {ability: "dex"}}, activityTypes: {attack: {documentClass: class {}}}};
    confirm = vi.fn(async () => true);
    wait = vi.fn(async dialog => dialog.buttons[0].callback());
    foundry.applications.api = {DialogV2: {wait, confirm}};
    env.onceHandlers.init();
    const {registry} = require("../../../../src/integrations/index.js");
    if (!registry.entries.has("system:dnd5e")) registry.register(require(source).dnd5e, true);
  });

  function directory() {
    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<div data-folder-id="folder"><button data-action="createEntry"></button></div>';
    game.folders = new Map([["folder", {name: "Birds", id: "folder", type: "Actor"}]]);
    const collection = {folders: game.folders};
    game.collections = new Map([["Actor", collection]]);
    require("../../../../src/integrations/systems/receivers.js").bindDirectory(
      {collection, documentName: "Actor", documentClass: Actor}, root);
    root.querySelector("button").focus();
  }

  async function paste(text = block, flags = {}) {
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data: {"text/plain": text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  it("creates one Actor in the chosen folder with an embedded attack and persisted roll bonuses", async () => {
    directory();
    await paste();
    expect(confirm.mock.calls[0][0].content).toContain("Birds");
    expect(Actor.create).toHaveBeenCalledOnce();
    const [data] = Actor.create.mock.calls[0];
    expect(data).toMatchObject({
      name: "Lantern Finch", type: "npc", folder: "folder",
      system: {
        attributes: {hp: {max: 18, value: 18}, movement: {speeds: {walk: "10", fly: "50"}}},
        abilities: {dex: {value: 16, save: {roll: {bonus: "2"}}}},
        skills: {ste: {ability: "dex", roll: {bonus: "2"}}, prc: {ability: "wis", roll: {bonus: "2"}}},
        traits: {dr: {value: ["fire", "cold"]}},
      },
    });
    expect(data.system.attributes.ac).toEqual({override: 15});
    expect(data.system.details.biography.value).toContain("Light &amp; Shadow");
    expect(data.items).toHaveLength(1);
    expect(data.items[0].system.activities.pasteEaterAttack).toMatchObject({
      type: "attack", attack: {flat: true, bonus: "5", type: {value: "melee"}},
      damage: {parts: [{number: 1, denomination: 8, bonus: "+3", types: ["piercing"]}]},
    });
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
  });

  it("leaves unsupported versions, denied users, native bypass and malformed blocks alone", async () => {
    directory();
    expect((await paste("ordinary prose")).preventDefault).not.toHaveBeenCalled();
    expect((await paste(block, {shiftKey: true})).preventDefault).not.toHaveBeenCalled();
    game.system.version = "5.0.0";
    await paste();
    game.system.version = "6.1.2";
    Item.canUserCreate.mockReturnValue(false);
    await paste();
    Actor.canUserCreate.mockReturnValue(false);
    await paste(block.split("Actions")[0]);
    expect(confirm).not.toHaveBeenCalled();
    expect(Actor.create).not.toHaveBeenCalled();
  });

  it("rechecks focus, Actor and embedded permissions and never falls through on cancellation", async () => {
    directory();
    confirm.mockResolvedValueOnce(false).mockImplementationOnce(async () => {
      Item.canUserCreate.mockReturnValue(false);
      return true;
    }).mockImplementationOnce(async () => {
      document.body.appendChild(document.createElement("input")).focus();
      return true;
    });
    await paste();
    await paste();
    Item.canUserCreate.mockReturnValue(true);
    await paste();
    expect(confirm).toHaveBeenCalledTimes(3);
    expect(Actor.create).not.toHaveBeenCalled();
  });

  it("keeps the Journal choice on the empty canvas and stops when review is declined", async () => {
    confirm.mockResolvedValue(false);
    await paste();
    expect(wait.mock.calls[0][0].buttons.length).toBeGreaterThanOrEqual(2);
    expect(confirm).toHaveBeenCalledOnce();
    expect(game.journal.contents).toHaveLength(0);
    expect(Actor.create).not.toHaveBeenCalled();
  });
});
