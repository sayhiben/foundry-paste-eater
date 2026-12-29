import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const glow = '{"filterType":"glow"}';

describe("CA01 CA07–10 CA15 CA19 FILE12 FILE13 FILE17 • Token Magic FX", () => {
  let env, parse, apply, event;
  function paste(text = glow, options = {}, type = "text/plain") {
    event = {target: document.activeElement, clipboardData: createDataTransfer({data: {[type]: text}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn(), ...options};
    return env.api._clipboardOnPaste(event);
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    game.modules.set("tokenmagic", {active: true, version: "0.8.4"});
    apply = vi.fn();
    vi.stubGlobal("TokenMagic", {addUpdateFiltersOnSelected: apply});
    env.onceHandlers.init();
    parse = require("../../../src/integrations/adapters/tokenmagic").extractTmfxParams;
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it("requires complete JSON, optionally in an exact params wrapper or code fence", () => {
    const fence = String.fromCharCode(96).repeat(3);
    for (const text of [glow, "[" + glow + "]", "let params = [" + glow + "];",
      fence + "json\n" + glow + "\n" + fence, fence + "js\nlet params = [" + glow + "];\n" + fence]) {
      expect(parse(text)).toEqual([{filterType: "glow"}]);
    }
    const animated = {filterType: "glow", color: 32512, animated: {
      color: {active: true, loopDuration: 3000, animType: "colorOscillation", val1: 360, val2: 1200},
    }};
    expect(parse(JSON.stringify(animated))).toEqual([animated]);
  });

  it("declines prose, executable content, unknown methods and unbounded or malformed presets", () => {
    for (const raw of [null, "", "[]", "{" + glow, "{filterType:'glow'}", "look " + glow, glow + "();",
      "let params = " + glow + "; alert()", "[" + glow + ",null]", '{"filterType":""}', '{"filterType":"unknown"}',
      '{"filterType":"glow","script":"go"}', '{"filterType":"glow","__proto__":{}}', '{"filterType":"glow","color":1e890}',
      '{"filterType":"glow","animated":{"constructor":{"animType":"move"}}}',
      '{"filterType":"glow","animated":{"color":{"animType":"constructor"}}}',
      '{"filterType":"glow","animated":{"color":{"animType":"move","val1":{"a":1}}}}',
      JSON.stringify(Array(17).fill({filterType: "glow"})), glow + " ".repeat(65536)]) expect(parse(raw)).toBeNull();
  });

  it("bounds render costs and boolean filter controls without coercing strings", () => {
    const params = {filterType: "blur", blur: 128, quality: 32, repeatEdgePixels: false};
    expect(parse(JSON.stringify(params))).toEqual([params]);
    for (const change of [{blur: 129}, {blur: -1}, {quality: 33}, {quality: 0}, {repeatEdgePixels: "true"}]) {
      expect(parse(JSON.stringify({...params, ...change}))).toBeNull();
    }
  });

  it.each([["tokens", "Token"], ["tiles", "Tile"], ["drawings", "Drawing"]])(
    "claims the active %s selection exactly once without file, Journal or Note access", async (key, name) => {
      const selection = [env.createControlledPlaceable(name)];
      canvas.activeLayer = canvas[key] = {controlled: selection, documentCollection: {documentName: name}};
      await paste(glow, {}, "application/json");
      expect(event.preventDefault).toHaveBeenCalledOnce();
      expect(apply).toHaveBeenCalledExactlyOnceWith([{filterType: "glow"}]);
      expect(env.dialogInstances).toHaveLength(0);
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(game.journal.contents).toHaveLength(0);
      expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    });

  it("protects native tools, copied objects, editor focus and mixed file payloads", async () => {
    const drawing = env.createControlledPlaceable("Drawing");
    canvas.activeLayer = canvas.drawings = {controlled: [drawing]};
    await paste(glow, {shiftKey: true});
    canvas.drawings.clipboard = {objects: [{}]};
    await paste();
    canvas.drawings.clipboard = null;
    for (const type of ["code-mirror", "textarea"]) {
      const input = document.createElement(type);
      await paste(glow, {composedPath: () => [input, document.activeElement]});
    }
    await paste(glow, {clipboardData: createDataTransfer({files: [new File(["x"], "x.png")], data: {"text/plain": glow}})});
    canvas.activeLayer = canvas.regions = {controlled: [env.createControlledPlaceable("Region")]};
    await paste();
    expect(apply).not.toHaveBeenCalled();
  });

  it("never converts a denied, stale or failed filter to a note", async () => {
    const first = env.createControlledPlaceable("Token");
    const second = env.createControlledPlaceable("Token", {isOwner: false});
    canvas.activeLayer = canvas.tokens;
    canvas.tokens.controlled = [first, second];
    await paste();
    expect(apply).not.toHaveBeenCalled();
    canvas.tokens.controlled = [first];
    await paste(glow, {preventDefault: () => { canvas.tokens.controlled = []; }});
    expect(apply).not.toHaveBeenCalled();
    canvas.tokens.controlled = [first];
    apply.mockRejectedValueOnce(new Error("private preset"));
    await paste();
    expect(apply).toHaveBeenCalledOnce();
    expect(JSON.stringify(ui.notifications.warn.mock.calls)).not.toContain("private preset");
    expect(game.journal.contents).toHaveLength(0);
  });

  it.each(["layer", "drawing text", "released"])("rejects a stale %s before the filter call", async change => {
    const drawing = env.createControlledPlaceable("Drawing");
    canvas.activeLayer = canvas.drawings = {controlled: [drawing]};
    await paste(glow, {preventDefault() {
      if (change === "layer") canvas.activeLayer = canvas.drawings = {controlled: [drawing]};
      if (change === "drawing text") Object.assign(drawing, {_onkeydown: vi.fn(), _pendingText: ""});
      if (change === "released") drawing.controlled = false;
    }});
    expect(apply).not.toHaveBeenCalled();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("editable objects"));
    expect(game.journal.contents).toHaveLength(0);
  });
});
