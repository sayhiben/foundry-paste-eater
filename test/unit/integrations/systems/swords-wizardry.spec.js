import {beforeEach, describe, expect, it, vi} from "vitest";
import {systemHarness} from "./import-harness.js";

const system = {version: "4.4.2", url: "https://github.com/vonkow/swords-wizardry"};
const block = "3 Reed Mites (HP 3, 4, 2; HD 1-1; AC 6 [13]; Atk 2 taps (1d4), 1 nip (1d6); Move 9 or fly 12; " +
  "Save 17; AL N; CL/XP 1/1,015; Special: Hums in rain; Shy).";
const loot = "Magic Item: Wand of Echoes\nUtter the forgotten word.";
const secret = /Wand|Echoes|forgotten/;

describe("EX02 • vonkow Swords & Wizardry", () => {
  let h, parse, view, scene, token;
  beforeEach(async () => {
    h = systemHarness("swords-wizardry", "swordsWizardry", ["npc"], ["item", "weapon"], system);
    await game.settings.set("swords-wizardry", "useAscendingAC", false);
    parse = h.module.parseSwordsAndWizardryStatblock;
    scene = canvas.scene;
    scene.createEmbeddedDocuments = vi.fn(async (_, docs) => docs.map((doc, i) => ({...doc, id: String(i), documentName: "Token"})));
    canvas.dimensions.sceneX = canvas.dimensions.sceneY = 0;
    token = CONFIG.Token = {documentClass: {canUserCreate: vi.fn(() => true)}};
    document.querySelector(".game").focus();
    view = {kind: "text", surface: "empty", scene, canvasCoords: {x: 150, y: 250}, level: null,
      activeElement: document.activeElement, files: [], text: block};
  });
  it("accepts paired and configured AC and validates HD, HP and independently labeled fields", () => {
    expect(parse(block)).toMatchObject({count: 3, hp: [3, 4, 2], hdDiceFormula: "1d8-1", ascendingAc: 13, descendingAc: 6,
      xp: 1015, move: "9 or fly 12", extra: ["Shy"]});
    const single = "Moth:\nHD 1/2\nAC 15\nMV 9\nSV 14";
    expect(parse(single, "ascending")).toMatchObject({hdDiceFormula: "1d4", descendingAc: 4});
    expect(parse(single.replace("15", "6").replace("1/2", "3+1"), "descending")).toMatchObject({hdDiceFormula: "3d8+1", ascendingAc: 13});
    expect(parse(single.replace("1/2", "4 (18 hp)")).fixedHp).toBe(18);
    for (const raw of [block.replace("13", "14"), block.replace("1d4", "@abilities"), block.replace("HP 3", "HP 0"),
      "Moth (HD 3; AC 6; SV 14)", single + "\nSave 4", "Combat", ">>>>>[text]<<<<<"]) expect(parse(raw)).toBeNull();
    expect(h.module.parseLoot("Magic Item: No text")).toBeNull();
    expect(h.module.parseLoot(loot)).toMatchObject({identified: false, name: "Wand of Echoes"});
  });
  it("imports only one NPC with counted embedded attacks on a default approval", async () => {
    h.directory();
    await h.paste(block, {shiftKey: true});
    h.confirm.mockResolvedValueOnce(false);
    await h.paste(block);
    await h.paste(block);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    const data = h.Actor.create.mock.calls[0][0];
    expect(data.system).toMatchObject({ac: {value: 6}, aac: {value: 13}, hp: {value: 3, max: 3}, hd: "1-1", special: "Hums in rain; Shy"});
    expect(data.items.map(i => [i.type, i.system.damageFormula, i.system.rateOfFire])).toEqual([["weapon", "1d4", 2], ["weapon", "1d6", 1]]);
    expect(scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(h.Item.create).not.toHaveBeenCalled();
  });
  it("places exactly one batch with unlinked individual HP and live positions", async () => {
    h.wait.mockImplementationOnce(({buttons}) => buttons.find(b => b.action === "sw:group").callback());
    await h.paste(block);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    expect(scene.createEmbeddedDocuments).toHaveBeenCalledOnce();
    const [type, data] = scene.createEmbeddedDocuments.mock.calls[0];
    expect(type).toBe("Token");
    expect(data.map(t => t.delta.system.hp.value)).toEqual([3, 4, 2]);
    expect(data.map(t => [t.x, t.y])).toEqual([[100, 200], [200, 200], [100, 300]]);
    expect(data.every(t => t.actorId === "new" && !t.actorLink && !t.hidden)).toBe(true);
  });
  it("revalidates group size, permission, bounds and scene after review", async () => {
    const group = changes => h.adapter.resolveActions({...view, ...changes}).find(a => a.id === "sw:group");
    for (const changes of [{text: block.replace("3 Reed", "25 Reed")}, {text: block.replace("3 Reed", "2 Reed")},
      {canvasCoords: {x: NaN, y: 2}}, {canvasCoords: {x: 850, y: 650}}, {level: {}}]) expect(group(changes)).toBeUndefined();
    token.documentClass.canUserCreate.mockReturnValueOnce(false);
    expect(group({})).toBeUndefined();
    const action = group({});
    h.confirm.mockImplementationOnce(() => { canvas.scene = {}; return true; });
    expect(await action.execute({isCurrent: () => true})).toBe(false);
    expect(h.Actor.create).not.toHaveBeenCalled();
  });
  it("removes group placement for a stale level or denied scene and preserves NPC-only", () => {
    const level = canvas.level = {id: "level", parent: scene};
    const actions = () => h.adapter.resolveActions({...view, level}).map(action => action.id);
    scene.levels = new Map([[level.id, level]]);
    expect(actions()).toEqual(["sw:npc", "sw:group"]);
    scene.levels.clear();
    expect(actions()).toEqual(["sw:npc"]);
    scene.levels.set(level.id, level);
    game.user.isGM = false;
    game.user.hasPermission = () => true;
    scene.canUserModify = () => false;
    expect(actions()).toEqual(["sw:npc"]);
  });
  it("returns created documents after approved rolls and reports partial failure without replay", async () => {
    const evaluate = vi.fn(async () => ({total: 2}));
    vi.stubGlobal("Roll", class {constructor(formula) { expect(formula).toBe("1d8-1"); this.evaluate = evaluate; }});
    const action = h.adapter.resolveActions({...view, text: block.replace("HP 3, 4, 2; ", "")})[1];
    const ctx = {isCurrent: () => true};
    expect(await action.execute(ctx)).toHaveLength(4);
    expect(evaluate).toHaveBeenCalledTimes(3);
    scene.createEmbeddedDocuments.mockRejectedValueOnce(new Error());
    expect(await action.execute(ctx)).toHaveLength(1);
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("NPC was created"));
    expect(h.Actor.create).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
  it("omits hidden lore from world and inventory Item data regardless of Actor creation rights", async () => {
    h.Actor.canUserCreate.mockReturnValue(false);
    h.directory("Item");
    await h.paste(loot);
    const [data] = h.Item.create.mock.calls[0];
    expect(data.system).toMatchObject({identified: false, alias: "Unidentified treasure", gmDescription: ""});
    expect(JSON.stringify(data)).not.toMatch(secret);
    const actor = {documentName: "Actor", type: "character", isOwner: true, canUserModify: () => true,
      createEmbeddedDocuments: vi.fn(async () => [])};
    h.sheet(actor, '<section class="tab" data-tab="items"></section>', "inventory");
    h.Item.canUserCreate.mockReturnValue(false);
    await h.paste(loot);
    actor.isOwner = false;
    await h.paste(loot);
    expect(actor.createEmbeddedDocuments).toHaveBeenCalledOnce();
    expect(JSON.stringify(actor.createEmbeddedDocuments.mock.calls)).not.toMatch(secret);
  });
});
