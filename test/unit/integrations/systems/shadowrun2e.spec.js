import {beforeEach, describe, expect, it, vi} from "vitest";
import {systemHarness} from "./import-harness.js";

const metadata = {version: "1.0.30", url: "https://github.com/JaredStowell/foundry-sr2"};
const runner = {
  edition: "SR2", street_name: "Courier", race: "Human", magical: false, cgmethod: "priorities",
  attributes: {Body: 4, Quickness: 5, Strength: 4, Charisma: 3, Intelligence: 4, Willpower: 4, Essence: 5.2, Magic: 6},
  skills: [{name: "Firearms", rating: 4, selectedConcentrations: [{name: "Pistols", selectedSpecializations: ["Whisper"]}]},
    {name: "Etiquette", rating: 3, selectedConcentrations: ["Street"]}, {name: "Stealth", rating: 2}],
  gear: [{Name: "Beacon", Amount: 2}, {Name: "Jacket", Ballistic: "3"}, {Name: "Baton", Damage: "2M"}],
  cyberware: [{Name: "Filter", Essence: 0.8}], bioware: [{Name: "Shield", "Bio Index": "0.3"}],
  spells: [{Name: "Sleep", Rating: 2, Drain: "[(F/2)-1]S"}], powers: [{Name: "Stride", Level: 2}],
  programs: [{Name: "Find", Rating: 2}], contacts: [{Name: "Porter"}], vehicles: [{Name: "Bike"}],
};
const block = "Courier\nB 4 Q 5 S 4 C 3 I 4 W 4 E 5.2 M — R 4 (6)\nInitiative: 4 (6) + 2d6\n" +
  "Skills: Etiquette (Street) 2 (4), Firearms (Pistols) 2 (4) [Whisper] 6\nGear: Beacon";
const posts = ">>>>>[Left & Right]<<<<<\n-- Fox 11:24\n>>>>>[Next]<<<<< -- Raven";
const items = ["skill", "spell", "gear", "weapon", "cyberware", "bioware", "armor", "program", "adeptpower"];

describe("EX02 • JaredStowell Shadowrun 2e", () => {
  let h;
  beforeEach(() => {
    h = systemHarness("shadowrun2e", "shadowrun2e", ["character", "contact", "vehicle", "cyberdeck"], items, metadata);
    game.packs = new Map();
  });
  it("requires a separate opt-in for additional Actors and links contacts only to the new runner", async () => {
    h.Actor.createDocuments = vi.fn(async sources => sources);
    const data = JSON.stringify({...runner, contacts: [{Name: "Porter", Level: 2, Archtype: "Courier", leaderId: "other"}],
      drones: [{Name: "Gull", ownership: {default: 3}}], decks: [{Name: "Key"}], assets: [{Name: "Unknown"}]});
    h.directory();
    await h.paste(data);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    expect(h.Actor.createDocuments).not.toHaveBeenCalled();
    expect(h.wait.mock.calls[0][0].buttons[0]).toMatchObject({action: "runner", default: true});
    expect(h.confirm.mock.calls[0][0].content).toContain("Omitted assets");
    h.wait.mockImplementationOnce(({buttons}) => buttons[2].callback());
    await h.paste(data);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    h.wait.mockImplementationOnce(({buttons}) => buttons[1].callback());
    await h.paste(data);
    expect(h.Actor.createDocuments).toHaveBeenCalledOnce();
    const [sources] = h.Actor.createDocuments.mock.calls[0];
    expect(sources.map(a => a.type)).toEqual(["contact", "vehicle", "cyberdeck", "vehicle"]);
    expect(sources[0].system.details).toEqual({leaderId: "new", concept: "Courier", contactLevel: 2});
    expect(sources[3].system.vehicleType).toBe("drone");
    expect(sources[3]).not.toHaveProperty("ownership");
    h.wait.mockImplementationOnce(({buttons}) => { delete CONFIG.Actor.dataModels.contact; return buttons[1].callback(); });
    await h.paste(data);
    expect(h.Actor.create).toHaveBeenCalledTimes(2);
    expect(h.Actor.createDocuments).toHaveBeenCalledOnce();
  });
  it("keeps a completed runner if the extra batch fails without replay", async () => {
    h.directory();
    h.Actor.createDocuments = vi.fn().mockRejectedValue(new Error());
    h.wait.mockResolvedValueOnce("include");
    await h.paste(new File([JSON.stringify(runner)], "runner.json", {type: "application/json"}));
    expect(h.Actor.create).toHaveBeenCalledOnce();
    expect(h.Actor.createDocuments).toHaveBeenCalledOnce();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("runner was saved"));
  });
  it("requires SR2, all numeric attributes and supported nested entries", () => {
    const {parseNullSheen: parse} = h.module;
    for (const change of [{edition: "SR3"}, {Edition: "SR3"}, {edition: undefined}, {attributes: {}}, {gear: {}},
      {skills: [{name: "Skill", rating: 4, selectedConcentrations: [null]}]}, {gear: [{}]}, {spells: [{Name: "A", Rating: "x"}]},
      {cyberware: [{Name: "A", Essence: -1}]}, {contacts: [{}]}, {magical: "false"}, {raceBonuses: {Body: "one"}},
      {race: {toLowerCase: "bad"}}, {gear: [{Name: "Bike", Type: {}}]}, {skills: [{name: "Firearms", rating: 4,
        selectedConcentrations: [{name: "Pistols", specialization: 0}]}]}]) {
      expect(parse(JSON.stringify({...runner, ...change}))).toBeNull();
    }
    const model = parse(JSON.stringify({...runner, magicalChoice: "Physical Adept", cgmethod: "pointbuy", raceBonuses: {Body: 2}}));
    expect(model.system.attributes.body.value).toBe(6);
    expect(model.system.magic).toMatchObject({awakened: true, physicalAdept: true});
    expect(model.items[0].system).toMatchObject({baseRating: 2, concentrationRating: 4, specializationRating: 6});
    expect(model.items[1].system).toMatchObject({baseRating: 2, concentrationRating: 4});
    expect(model.items[2].system.baseRating).toBe(2);
    const unarmored = parse(JSON.stringify({...runner, skills: [], gear: [
      {Name: "Shirt", Ballistic: "-", Impact: "-"}, {Name: "Knife", Damage: "(STR)L", Reach: "-"},
    ]}));
    expect(unarmored.items[0].system).toMatchObject({ballistic: 0, impact: 0});
    expect(unarmored.items[1].system).toMatchObject({damage: "(STR)L", reach: 0});
  });
  it("reviews pack matches and omissions, ignores pack permissions and preserves supplied stats", async () => {
    const pack = {metadata: {packageName: "shadowrun2e"}, documentName: "Item", testUserPermission: vi.fn(() => true),
      index: [{name: "Filter", type: "cyberware", _id: "a"}, ...["b", "c"].map(_id => ({name: "Beacon", type: "gear", _id}))],
      getDocument: vi.fn(async () => ({name: "Filter", type: "cyberware", ownership: {default: 3}, system: {rating: 5, essence: 0.2, flags: {}}}))};
    game.packs.set("one", pack);
    h.directory();
    const file = new File([JSON.stringify(runner)], "runner.json", {type: "application/json"});
    h.confirm.mockResolvedValueOnce(false);
    await h.paste(file);
    expect(pack.getDocument).not.toHaveBeenCalled();
    await h.paste(file);
    expect(h.confirm.mock.calls[0][0].content).toMatch(/Ambiguous, custom[\s\S]+Catalog cyberware[\s\S]+Missing, custom[\s\S]+Bike/);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    const data = h.Actor.create.mock.calls[0][0];
    expect(data.system.attributes.essence).toEqual({value: 5.2, max: 6});
    expect(data.system.magic.awakened).toBe(false);
    const byType = type => data.items.find(i => i.type === type);
    expect(byType("cyberware")).toEqual({type: "cyberware", name: "Filter", system: {installed: true, rating: 5, essence: 0.8}});
    expect(byType("bioware").system.bioIndex).toBe(0.3);
    expect(byType("spell").system).toEqual({force: 2, drain: "[(F/2)-1]S"});
    expect(byType("gear").system.quantity).toBe(2);
    h.confirm.mockImplementationOnce(() => { game.packs.clear(); return true; });
    await h.paste(JSON.stringify(runner));
    expect(h.Actor.create).toHaveBeenCalledOnce();
    game.packs.set("one", pack);
    pack.getDocument.mockImplementationOnce(() => { pack.testUserPermission.mockReturnValue(false); });
    await h.paste(JSON.stringify(runner));
    expect(h.Actor.create).toHaveBeenCalledOnce();
  });
  it("preserves printed values including augmented ratings and dodges unrelated packages", async () => {
    const parse = h.module.parseFasaSr2Statblock;
    for (const raw of [block.replace("Q", "W"), block.replace("B 4", "B —"), block.replace("5.2", "5.200"),
      block.replace("2 (4)", "2"), "prose", "3 Mites (AC 6; HD 1)"]) expect(parse(raw)).toBeNull();
    expect(parse(block.replace("M — ", "")).system.magic.awakened).toBe(false);
    expect(parse(block.replace("M —", "M 6")).system.magic.awakened).toBe(true);
    h.directory();
    await h.paste(block, {shiftKey: true});
    game.system.url = "https://example.org";
    await h.paste(block);
    game.system.url = metadata.url;
    CONFIG.Actor.dataModels = {};
    await h.paste(block);
    game.system.documentTypes = {Actor: {character: {}}};
    await h.paste(block);
    expect(h.Actor.create).toHaveBeenCalledOnce();
    const data = h.Actor.create.mock.calls[0][0];
    expect(data.system.initiative).toEqual({base: 4, dice: 2});
    expect(data.system.biography).toContain("R 4 (6)");
    expect(data.items[1].system).toMatchObject({baseRating: 2, concentrationRating: 4, specializationRating: 6});
  });
  it("captures complete, inert Matrix Chatter privately with only Journal permission", async () => {
    const parse = h.module.parseChatter;
    for (const raw of ["stray >>>>>[", posts + " [[1d6]]", posts + " @UUID[a]", posts + "<b>"]) expect(parse(raw)).toBeNull();
    h.Actor.canUserCreate.mockReturnValue(false);
    h.directory("JournalEntry");
    const button = document.activeElement;
    h.confirm.mockImplementationOnce(() => {document.body.appendChild(document.createElement("input")).focus(); return true;});
    await h.paste(posts);
    button.focus();
    await h.paste(posts);
    expect(h.Journal.create).toHaveBeenCalledOnce();
    const handout = h.Journal.create.mock.calls[0][0];
    expect(handout.ownership).toEqual({default: 0, [game.user.id]: 3});
    expect(handout.pages[0].text.content).toMatch(/paste-eater-matrix.+Left &amp; Right[\s\S]+11:24/);
    expect(h.Actor.create).not.toHaveBeenCalled();
  });
});
