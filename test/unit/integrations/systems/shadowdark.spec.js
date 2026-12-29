import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/shadowdark.js";
const player = {
  name: "Rill", class: "Bard (CS6)", ancestry: "Human", alignment: "Neutral", level: 1,
  maxHitPoints: 6, gearSlotsTotal: 10, languages: "Common", background: "Scout", deity: "Ord",
  rolledStats: {STR: 10, DEX: 16, CON: 12, INT: 12, WIS: 10, CHA: 14},
  activeSources: [], gear: [], treasures: [], magicItems: [], bonuses: [],
};
const json = (changes = {}) => JSON.stringify({...player, ...changes});
const monster = [
  "Mist Lizard", "A pale hunter.",
  "AC 12, HP 7, ATK 1 bite +2 (1d4), MV near, S +1, D +2, C +0, I -1, W +1, Ch -2, AL N, LV 1.",
  "Shimmer. Fades in rain.",
].join("\n");

describe("Shadowdark native import formats", () => {
  let isShadowdarklingsJson, isShadowdarkMonsterBlock;
  beforeEach(() => {
    loadRuntime();
    ({isShadowdarklingsJson, isShadowdarkMonsterBlock} = require(source));
  });

  it("retains variant names, slots, full gear and native bonus data", () => {
    expect(isShadowdarklingsJson(json())).toEqual(player);
    const withGear = {...player, class: "Bard", activeSources: ["US"],
      gear: [{type: "sundry", name: "Torch", quantity: 3}],
      magicItems: [{name: "Lantern", magicItemType: "magicLight"}],
      treasures: [{name: "Stone", desc: "Green", slots: 1, currency: "gp", cost: 2}],
      bonuses: [{name: "Spell:Light", bonusName: "Light", sourceName: "Wizard"},
        {name: "Talent", bonusName: "ArmorMastery", sourceCategory: "Class"},
        {name: "ExtraLanguage:Elvish"}, {name: "Knack", bonusName: "Plus1ToCastingSpells"}]};
    expect(isShadowdarklingsJson(JSON.stringify(withGear))).toEqual(withGear);
    expect(isShadowdarklingsJson(json({background: "", deity: ""}))).toMatchObject({background: "", deity: ""});
  });

  it("rejects incomplete scores, unsafe trees, malformed nested values and excessive lookups", () => {
    for (const input of [null, "{}", "broken", "[]", json({class: " "}), json({level: "1"}),
      json({stats: player.rolledStats, rolledStats: undefined}), json({rolledStats: {...player.rolledStats, WIS: undefined}}),
      json({languages: []}), json({background: undefined}), json({deity: null}),
      json({activeSources: [{}]}), json({gear: [null]}),
      json({gear: [{type: "basic", name: "Torch", quantity: 1e9}]}), json({treasures: [{name: "Gem"}]}),
      json({magicItems: [{name: "Wand", magicItemType: "magicSpellWand"}]}),
      json({bonuses: [{name: "Spell:Light"}]}), json({bonuses: [{name: "SetWeaponTypeDamage"}]}),
      json({bonuses: [{name: "Talent", bonusName: "ArmorMastery"}]}),
      json({_stats: {exportSource: {}}}), json({constructor: {}})]) {
      expect(isShadowdarklingsJson(input)).toBeNull();
    }
  });

  it("recognizes one complete block with wrapped stats, flavor and traits", () => {
    expect(isShadowdarkMonsterBlock(monster)).toBe(true);
    expect(isShadowdarkMonsterBlock(monster.replace("12,", "12 (hide),").replace(", MV", ",\r\nMV"))).toBe(true);
    for (const input of [null, "ordinary prose", json(), monster.slice(monster.indexOf("AC ")),
      monster.replace("I -1, ", ""), monster.replace("Ch -2", "C -2"), monster.replace("AL N", "AL X"),
      monster.replace("LV 1", "LV x"), monster.replace("HP 7", "HP seven"), monster.repeat(2),
      monster + "\n" + monster, monster + "<img>", monster + "x".repeat(65536)]) {
      expect(isShadowdarkMonsterBlock(input)).toBe(false);
    }
  });
});

describe("CA05 DI02 DI10 EX03 FILE12 • Shadowdark importer handoff", () => {
  let env, confirm, wait, sources, showPlayer, showMonster, apps, documentClass, field, onRender;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "shadowdark";
    game.system.version = "4.1.3";
    documentClass = {canUserCreate: vi.fn(() => true), create: vi.fn()};
    CONFIG.Actor = {documentClass, dataModels: {Player: class {}, NPC: class {}}};
    sources = vi.fn(async () => [{uuid: "core-rules"}]);
    showPlayer = vi.fn();
    showMonster = vi.fn();
    onRender = () => {};
    apps = {
      ShadowdarklingImporterSD: class {
        render(force) { showPlayer(force); }
      },
      MonsterImporterSD: class {
        async render(options) {
          showMonster(options);
          this.rendered = true;
          this.element = document.body.appendChild(document.createElement("form"));
          field = this.element.appendChild(document.createElement("textarea"));
          field.name = "monsterText";
          foundry.applications.instances.set("sd-monster-importer", this);
          field.focus();
          onRender(this);
        }
      },
    };
    vi.stubGlobal("shadowdark", {apps, compendiums: {sources}});
    confirm = vi.fn(async () => true);
    wait = vi.fn(async dialog => dialog.buttons[0].callback());
    foundry.applications.api = {DialogV2: {wait, confirm}};
    foundry.applications.instances = new Map();
    foundry.utils.fetchJsonWithTimeout = vi.fn(async () => ({requiredSources: {US: "unnatural_selection"}}));
    env.onceHandlers.init();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    expect(documentClass.create).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
  });

  function directory() {
    const root = document.body.appendChild(document.createElement("div"));
    root.innerHTML = '<header class="directory-header"><button data-action="createEntry"></button></header>';
    const collection = {};
    game.collections = new Map([["Actor", collection]]);
    const {bindDirectory} = require("../../../../src/integrations/systems/receivers.js");
    bindDirectory({collection, documentName: "Actor", documentClass}, root);
    root.querySelector("button").focus();
  }

  async function paste(text, file = false, flags = {}) {
    const data = file ? {} : {"text/plain": text};
    const files = file ? [new File([text], "hero.json", {type: "application/json"})] : [];
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data, files}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  it.each([false, true])("opens the native player receiver with specific instructions (file %s)", async file => {
    directory();
    if (file) ui.activeWindow = Object.assign(new apps.ShadowdarklingImporterSD(), {rendered: false});
    await paste(json(), file);
    expect(confirm.mock.calls[0][0].content).toContain("Bard (CS6)");
    expect(showPlayer).toHaveBeenCalledExactlyOnceWith(true);
    expect(ui.notifications.info).toHaveBeenCalledWith(expect.stringMatching(file ? /file as text/ : /again/));
    expect(showMonster).not.toHaveBeenCalled();
  });

  it("declines a malformed export or file and leaves native textareas alone", async () => {
    directory();
    expect((await paste(json({rolledStats: {}}))).preventDefault).not.toHaveBeenCalled();
    await paste("invalid", true);
    expect(ui.notifications.warn).toHaveBeenCalledOnce();
    const input = document.body.appendChild(document.createElement("textarea"));
    input.className = "SDImporterJson";
    input.focus();
    expect((await paste(json())).preventDefault).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(showPlayer).not.toHaveBeenCalled();
  });

  it.each([{background: undefined}, {deity: undefined}, {bonuses: [{name: "Talent", bonusName: "ArmorMastery"}]}])(
    "declines malformed native lookups in text and JSON files (%j)", async changes => {
      directory();
      expect((await paste(json(changes))).preventDefault).not.toHaveBeenCalled();
      await paste(json(changes), true);
      expect(ui.notifications.warn).toHaveBeenCalledOnce();
      expect(confirm).not.toHaveBeenCalled();
      expect(showPlayer).not.toHaveBeenCalled();
    });

  it("checks mapped packages and revalidates after native source discovery", async () => {
    directory();
    const data = json({activeSources: ["US"]});
    await paste(data);
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("source"));
    expect(showPlayer).not.toHaveBeenCalled();
    sources.mockResolvedValueOnce([{uuid: "unnatural_selection"}]);
    await paste(data);
    expect(showPlayer).toHaveBeenCalledOnce();
    sources.mockImplementationOnce(async () => {
      documentClass.canUserCreate.mockReturnValue(false);
      return [{uuid: "unnatural_selection"}];
    });
    await paste(data);
    expect(showPlayer).toHaveBeenCalledOnce();
  });

  it("keeps the core Journal choice and stages the full NPC only in the new focused importer", async () => {
    await paste(monster.replace(/\n/g, "\r\n"));
    expect(wait.mock.calls[0][0].buttons.map(button => button.action)).toEqual(["sd:monster", "core:canvas-text", "cancel"]);
    expect(showMonster).toHaveBeenCalledExactlyOnceWith({force: true});
    expect(field.value).toBe(monster);
    expect(document.activeElement).toBe(field);
    expect((await paste(monster)).preventDefault).not.toHaveBeenCalled();
  });

  it("accepts focus transferred from the bound Actors create button to the rendered importer", async () => {
    directory();
    await paste(monster);
    expect(wait).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe(monster);
  });

  it.each(["lost focus", "closed", "busy", "disabled", "other instance", "permissions", "wrong system"])(
    "leaves the NPC unstaged after render for %s", async reason => {
      directory();
      onRender = app => {
        if (reason === "lost focus") document.body.appendChild(document.createElement("input")).focus();
        if (reason === "closed") app.element.remove();
        if (reason === "busy") field.value = "unrelated draft";
        if (reason === "disabled") field.disabled = true;
        if (reason === "other instance") foundry.applications.instances.set("sd-monster-importer", new apps.MonsterImporterSD());
        if (reason === "permissions") documentClass.canUserCreate.mockReturnValue(false);
        if (reason === "wrong system") game.system.id = "other";
      };
      await paste(monster);
      expect(showMonster).toHaveBeenCalledOnce();
      expect(field.value).toBe(reason === "busy" ? "unrelated draft" : "");
    });

  it("preserves native bypass and existing importers, rejects wrong model casing and lost permissions", async () => {
    directory();
    await paste(json(), false, {shiftKey: true});
    ui.windows[3] = new apps.ShadowdarklingImporterSD();
    await paste(json());
    foundry.applications.instances.set("sd-monster-importer", new apps.MonsterImporterSD());
    await paste(monster);
    foundry.applications.instances.clear();
    CONFIG.Actor.dataModels = {npc: class {}};
    await paste(monster);
    CONFIG.Actor.dataModels.NPC = class {};
    game.user.isGM = false;
    game.user.hasPermission = () => false;
    await paste(monster);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("honors cancellation and a changed importer class during review", async () => {
    directory();
    confirm.mockResolvedValueOnce(false);
    await paste(monster);
    confirm.mockImplementationOnce(async () => {
      delete apps.ShadowdarklingImporterSD;
      return true;
    });
    await paste(json());
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(showPlayer).not.toHaveBeenCalled();
    expect(showMonster).not.toHaveBeenCalled();
  });
});
