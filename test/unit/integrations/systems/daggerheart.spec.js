import {beforeEach, describe, expect, it, vi} from "vitest";
import {systemHarness} from "./import-harness.js";

const adversary = "## Moth\n**Tier 1 Social**\nDifficulty: 10 | Thresholds: 8/15 | HP: 6 | Stress: 3\n" +
  "Motives & Tactics: Hide\nATK: +2 | Tap: Melee | 1d8 phy\nSpark - Passive: Glows\nBite - Action: Bites\nHop - Reaction: Jumps";
const environment = "Party\nTier 2 Social\nDifficulty: 12\nImpulses: Revel\nPotential Adversaries: Moth, Unknown";
const json = {name: "Moth", type: "adversary", _id: "forbidden", flags: {bad: 1}, ownership: {default: 3},
  system: {tier: 2, type: "social", difficulty: 10, damageThresholds: {major: 8, severe: 15},
    resources: {hitPoints: {value: 3, max: 6}, stress: {max: 3}}},
  items: [{name: "Spark", type: "feature", system: {featureForm: "passive", description: "Glows"}}]};

describe("EX01 EX03 • Daggerheart 2.14.2", () => {
  let h;
  beforeEach(() => {
    h = systemHarness("daggerheart", "daggerheart", ["adversary", "environment"], ["feature", "domainCard"]);
    CONFIG.DH = {ACTOR: {standardAttackId: "fixed", allAdversaryTypes: () => ({social: {}}), environmentTypes: {social: {}}},
      ITEM: {featureForm: {passive: 1, action: 1, reaction: 1}}};
    h.env.actors.set("a", {type: "adversary", name: "Moth", uuid: "Actor.a", testUserPermission: () => true});
  });
  it("requires enough information to distinguish both Social roles", () => {
    const parse = h.module.parseDaggerheartBlock;
    expect(parse(environment).type).toBe("environment");
    expect(parse(adversary).features).toHaveLength(3);
    for (const raw of ["Moth\nTier 1 Social\nDifficulty: 15", environment + "\nHP: 3", adversary.replace("8/15", "18/15"),
      adversary.replace("HP: 6", "HP: 0"), adversary.replace("1d8", "1d9")]) expect(parse(raw)).toBeNull();
    expect(h.module.parseDaggerheartJson(JSON.stringify(json)).hp).toBe(6);
    expect(h.module.parseDaggerheartJson(JSON.stringify({...json, items: [{type: "weapon"}]}))).toBeNull();
  });
  it("maps only reviewed fields and genuine embedded features with unmarked resources", async () => {
    h.directory();
    await h.paste(adversary);
    await h.paste(new File([JSON.stringify(json)], "moth.json", {type: "application/json"}));
    expect(h.Actor.create).toHaveBeenCalledTimes(2);
    const [a,b] = h.Actor.create.mock.calls.map(([source]) => source);
    expect(a.system.resources).toEqual({hitPoints: {value: 0, max: 6}, stress: {value: 0, max: 3}});
    expect(a.system.attack).toMatchObject({name: "Tap", roll: {bonus: "2"}, damage: {main: {value: {dice: "d8"}}}});
    expect(a.items.map(i => i.system.featureForm)).toEqual(["passive", "action", "reaction"]);
    expect(h.Item.create).not.toHaveBeenCalled();
    expect(b.system.resources.hitPoints.value).toBe(0);
    for (const key of ["_id", "flags", "ownership"]) expect(b).not.toHaveProperty(key);
  });
  it("validates JSON environment references and the standard attack shape separately", () => {
    const parse = value => h.module.parseDaggerheartJson(JSON.stringify(value));
    const env = {name: "Gala", type: "environment", system: {tier: 1, type: "social", difficulty: 12,
      impulses: "Revel", potentialAdversaries: ["Moth"]}};
    expect(parse(env)).toMatchObject({potential: ["Moth"], impulses: "Revel"});
    for (const invalid of [{resources: {stress: {}}}, {potentialAdversaries: {}}]) {
      expect(parse({...env, system: {...env.system, ...invalid}})).toBeNull();
    }
    const attack = {name: "Tap", range: "Melee", roll: {bonus: "2"},
      damage: {main: {type: ["physical"], value: {flatMultiplier: 2, dice: "d6", bonus: 3}}}};
    const adversary = attack => parse({...json, system: {...json.system, attack}});
    expect(adversary(attack).strike).toMatchObject({formula: "2d6+3", bonus: 2});
    expect(adversary({...attack, range: "planet"})).toBeNull();
    expect(adversary({...attack, range: 1})).toBeNull();
    expect(adversary({...attack, roll: {bonus: null}})).toBeNull();
    expect(parse({...json, name: "@UUID[Actor.secret]"})).toBeNull();
    expect(parse({...json, system: {...json.system, motivesAndTactics: "[[/r 1d6]]"}})).toBeNull();
    expect(adversary({})).toBeNull();
    expect(parse({...json, system: {...json.system, impulses: "Revel"}})).toBeNull();
  });
  it("stops before creating the Actor when one embedded feature cannot be created", async () => {
    h.directory();
    const permission = vi.spyOn(h.Item.prototype, "canUserModify").mockReturnValueOnce(true).mockReturnValueOnce(false);
    await h.paste(adversary);
    expect(permission).toHaveBeenCalledTimes(2);
    expect(h.Actor.create).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("embedded Items"));
  });
  it("shows unresolved opponents, rechecks visible references, and ignores a companion with no supported API", async () => {
    game.modules.set("daggerheart-statblock-importer", {active: true, version: "1.0.0"});
    h.directory();
    h.confirm.mockResolvedValueOnce(false);
    await h.paste(environment);
    expect(h.Actor.create).not.toHaveBeenCalled();
    await h.paste(environment);
    expect(h.confirm.mock.calls[0][0].content).toContain("Unresolved Unknown");
    expect(h.Actor.create.mock.calls[0][0].system.potentialAdversaries.reviewed.adversaries).toEqual(["Actor.a"]);
    h.confirm.mockImplementationOnce(() => { h.env.actors.clear(); return true; });
    await h.paste(environment);
    expect(h.Actor.create).toHaveBeenCalledOnce();
  });
  it("rechecks embedded card permissions, focus and parent ownership, and saves only img", async () => {
    const parent = {isOwner: true, canUserModify: () => true};
    const doc = {documentName: "Item", type: "domainCard", name: "Wind", img: "before.png", isOwner: true,
      canUserModify: () => true, update: vi.fn(), parent};
    const app = h.sheet(doc, '<header class="item-card-header"><img class="profile" data-edit="img"></header>', "card");
    const file = new File(["x"], "art.png", {type: "image/png"});
    h.Actor.canUserCreate.mockReturnValue(false);
    doc.type = "weapon";
    await h.paste(file);
    doc.type = "domainCard";
    game.user.isGM = false;
    const permissions = game.settings.get("core", "permissions");
    await game.settings.set("core", "permissions", {});
    await h.paste(file);
    expect(doc.update).not.toHaveBeenCalled();
    expect(h.env.MockFilePicker.upload).not.toHaveBeenCalled();
    await game.settings.set("core", "permissions", permissions);
    game.user.isGM = true;
    await h.paste(file);
    expect(doc.update).toHaveBeenCalledExactlyOnceWith({img: expect.stringContaining("/document-art/")}, {render: false});
    parent.isOwner = false;
    await h.paste(file);
    parent.isOwner = true;
    h.confirm.mockImplementationOnce(() => { app.rendered = false; return true; });
    await h.paste(file);
    expect(h.env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(doc.update).toHaveBeenCalledOnce();
  });
});
