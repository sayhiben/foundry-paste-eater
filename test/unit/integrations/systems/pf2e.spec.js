import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../../runtime-env.js";
import {createDataTransfer} from "../../spec-helpers.js";

const require = createRequire(import.meta.url);
const source = "../../../../src/integrations/systems/pf2e.js";
const modifier = {key: "FlatModifier", selector: "ac", value: 1};
const option = {key: "RollOption", domain: "all", option: "lamp:lit"};
const fence = String.fromCharCode(96).repeat(3);
const fenced = text => fence + "json\n" + text + "\n" + fence;

describe("PF2e rule snippets and prose", () => {
  let parse, enrich;
  beforeEach(() => {
    loadRuntime();
    ({extractPf2eRuleElements: parse, enrichPf2eText: enrich} = require(source));
  });

  it("recognizes complete fences, an object and arrays only with registered keys", () => {
    const known = new Set(["FlatModifier", "RollOption", "fake"]);
    expect(parse(JSON.stringify(modifier), known)).toEqual([modifier]);
    const pair = JSON.stringify([modifier, option]);
    expect(parse(pair, known)).toEqual([modifier, option]);
    expect(parse(fenced(pair), known)).toEqual([modifier, option]);
    for (const invalid of ["unknown", "[]", "null", "{}", '{"key":"LooksValid"}', '{"key":"fake"}',
      '{"key":"FlatModifier","__proto__":{}}', JSON.stringify([modifier, {key: "Missing"}]),
      fenced(pair) + " extra", fenced(pair).slice(0, -1), " ".repeat(65536) + pair,
      JSON.stringify(Array(65).fill(modifier))]) expect(parse(invalid, known)).toBeNull();
  });

  it("converts saves, skills, damage and areas while preserving nested tags and links", () => {
    const raw = "DC 24 basic Reflex save, DC 18 Will saving throw, DC 20 Athletics check. " +
      "5d6 fire damage or 2d6 + 4 cold damage. 30-foot cone, 10-foot burst.";
    const expected = "@Check[reflex|dc:24|basic], @Check[will|dc:18], @Check[athletics|dc:20]. " +
      "@Damage[5d6[fire]] damage or @Damage[(2d6+4)[cold]] damage. " +
      "@Template[type:cone|distance:30], @Template[type:burst|distance:10].";
    const prefix = "@Damage[1d6[fire]]{5d6 fire damage} @UUID[Item.one]{DC 24 basic Reflex save} ";
    expect(enrich(prefix + raw)).toBe(prefix + expected);
    expect(enrich(prefix + expected)).toBe(prefix + expected);
    for (const text of ["DC 4 Flying check", "5d6 water damage", '{"text":"30-foot cone"}', fenced(raw),
      JSON.stringify({note: "} DC 24 basic Reflex save"}), JSON.stringify(["] 10-foot burst"]), JSON.stringify(raw),
      "ordinary prose", "DC 22 basic unknown save"]) expect(enrich(text)).toBe(text);
  });
});

describe("PF2e 8.7 named Item rule append", () => {
  let env, item, app, root, region, tab, confirm, initial, Rule;
  beforeEach(() => {
    env = loadRuntime();
    game.system.id = "pf2e";
    game.system.version = "8.7.2";
    game.user.hasRole = vi.fn(() => true);
    const get = game.settings.get.bind(game.settings);
    game.settings.get = (id, key) => id === "pf2e" && key === "minimumRulesUI" ? 3 : get(id, key);
    Rule = {
      validActorTypes: ["character", "npc"],
      schema: {
        fields: {key: {}, value: {}, type: {}, selector: {}, domain: {}, option: {}, label: {}},
        clean: vi.fn(raw => raw),
        validate: vi.fn(value => value.type === "invented" ? {unresolved: true} : undefined),
      },
      validateJoint: vi.fn(data => {
        if (data.key === "RollOption" && !data.option) throw Error("missing option");
      }),
    };
    const builtin = {FlatModifier: Rule, RollOption: Rule, ChoiceSet: Rule, GrantItem: Rule};
    game.pf2e = {RuleElements: {builtin, all: {...builtin}}};
    initial = [{key: "Note", text: "Original"}];
    item = {name: "Lamp", documentName: "Item", uuid: "Item.lamp", id: "lamp", isOwner: true,
      canUserModify: vi.fn(() => true), update: vi.fn(), toObject: () => ({system: {rules: structuredClone(initial)}})};
    game.items = new Map([[item.id, item]]);
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm, wait: vi.fn(async dialog => dialog.buttons[0].callback())}};
    env.onceHandlers.init();
    const {registry} = require("../../../../src/integrations/index.js");
    if (!registry.entries.has("system:pf2e")) registry.register(require(source).pf2e, true);
    root = document.body.appendChild(document.createElement("form"));
    root.innerHTML = '<section class="tab rules active" data-tab="rules"><textarea></textarea>' +
      '<div class="create-rule-element"><button data-action="add-rule-element"></button></div></section>';
    tab = root.querySelector("section");
    app = {element: [root], object: item, rendered: true, isEditable: true};
    env.onHandlers.renderItemSheet(app, [root]);
    region = root.querySelector(".foundry-paste-eater-rules");
    region.focus();
  });

  async function paste(value, flags = {}) {
    const text = typeof value === "string" ? value : JSON.stringify(value);
    const event = {target: document.activeElement, clipboardData: createDataTransfer({data: {"text/plain": text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...flags};
    await env.api._clipboardOnPaste(event);
    return event;
  }

  function embed() {
    const actor = {documentName: "Actor", id: "actor", name: "Sky", type: "npc", items: game.items,
      isOwner: true, canUserModify: vi.fn(() => true)};
    game.actors = new Map([[actor.id, actor]]);
    item.parent = actor;
    item.uuid = "Actor.actor.Item.lamp";
    return actor;
  }

  it("appends a reviewed effect to a world Item without requiring Item creation", async () => {
    game.user.isGM = false;
    await paste(modifier);
    expect(game.user.hasRole).toHaveBeenCalledWith(3);
    expect(confirm.mock.calls[0][0].content).toContain("Lamp");
    expect(confirm.mock.calls[0][0].content).toContain("FlatModifier");
    expect(item.update).toHaveBeenCalledExactlyOnceWith({"system.rules": [...initial, {...modifier, selector: ["ac"]}]});
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(game.journal.contents).toEqual([]);
  });

  it("appends a complete fenced pair once to the exact embedded Item", async () => {
    embed();
    await paste(fenced(JSON.stringify([option, modifier])));
    expect(confirm.mock.calls[0][0].content).toContain("Sky");
    expect(item.update).toHaveBeenCalledExactlyOnceWith({"system.rules": [...initial, option, {...modifier, selector: ["ac"]}]});
  });

  it("rejects malformed, dynamic, unknown and mixed keys as a unit", async () => {
    for (const entry of [{}, {key: "Unknown"}, {...modifier, selector: ""}, {...modifier, value: "1"},
      {...modifier, value: "@actor.level"}, {...modifier, type: "invented"}, {...modifier, extra: true},
      {...modifier, label: "Compendium.some.entry"}, {...modifier, label: {bad: true}}, {key: "GrantItem"},
      {key: "ChoiceSet"}, {key: "RollOption"}]) {
      expect((await paste([option, entry])).preventDefault).not.toHaveBeenCalled();
    }
    Rule.schema.clean.mockReturnValueOnce({key: "FlatModifier"});
    await paste(modifier);
    game.pf2e.RuleElements.all.FlatModifier = {};
    await paste(modifier);
    expect(confirm).not.toHaveBeenCalled();
    expect(item.update).not.toHaveBeenCalled();
  });

  it("protects neighboring native inputs, inactive tabs, bypass and restricted roles", async () => {
    root.querySelector("textarea").focus();
    expect((await paste(modifier)).preventDefault).not.toHaveBeenCalled();
    region.focus();
    await paste(modifier, {shiftKey: true});
    tab.classList.remove("active");
    await paste(modifier);
    tab.classList.add("active");
    game.user.hasRole.mockReturnValue(false);
    await paste(modifier);
    game.user.hasRole.mockReturnValue(true);
    item.pack = "world.lamps";
    game.packs = new Map([[item.pack, {locked: true}]]);
    await paste(modifier);
    expect(confirm).not.toHaveBeenCalled();
    expect(item.update).not.toHaveBeenCalled();
  });

  it("declines unsupported models and missing update APIs without opening a review", async () => {
    const schema = Rule.schema;
    Rule.schema = undefined;
    await paste(modifier);
    Rule.schema = schema;
    item.update = undefined;
    await paste(option);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("checks the exact synthetic Token is still in its Scene after review", async () => {
    const actor = embed();
    actor.isToken = true;
    const scene = {id: "scene", tokens: new Map()};
    game.scenes = new Map([[scene.id, scene]]);
    actor.token = {id: "token", actor, parent: scene};
    scene.tokens.set(actor.token.id, actor.token);
    confirm.mockImplementationOnce(() => {
      scene.tokens.delete(actor.token.id);
      return true;
    });
    await paste(modifier);
    expect(confirm).toHaveBeenCalledOnce();
    expect(item.update).not.toHaveBeenCalled();
    scene.tokens.set(actor.token.id, actor.token);
    await paste(option);
    expect(item.update).toHaveBeenCalledExactlyOnceWith({"system.rules": [...initial, option]});
  });

  it.each(["cancel", "role", "source", "focus", "permission", "parent", "replaced", "schema"])(
    "stops after review on %s", async reason => {
      const actor = embed();
      confirm.mockImplementationOnce(async () => {
        if (reason === "role") game.user.hasRole.mockReturnValue(false);
        if (reason === "source") initial.push(option);
        if (reason === "focus") root.querySelector("textarea").focus();
        if (reason === "permission") item.isOwner = false;
        if (reason === "parent") actor.isOwner = false;
        if (reason === "replaced") actor.items.set(item.id, {...item});
        if (reason === "schema") Rule.schema.validate.mockReturnValue({invalid: true});
        return reason !== "cancel";
      });
      await paste(modifier);
      expect(confirm).toHaveBeenCalledOnce();
      expect(item.update).not.toHaveBeenCalled();
    });
});
