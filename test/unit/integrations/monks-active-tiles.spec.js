import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

const require = createRequire(import.meta.url);
const ID = "monks-active-tiles";
const file = (type = "image/png") => new File(["content"], "private." + type.split("/")[1], {type});
const picker = '<file-picker name="data.audiofile" typeof="audio" tabindex="0"></file-picker>';

describe("CA09 EX01 FS02 • Monk's Active Tile Triggers 14.01", () => {
  let env, tile, flags, wait, confirm, upload, adapter;
  const paste = (type, target = document.activeElement, data = {}, options = {}) => {
    const event = {
      clipboardData: createDataTransfer({files: type === null ? [] : [file(type)], data}),
      target, preventDefault: vi.fn(), stopPropagation: vi.fn(), ...options,
    };
    return {event, result: env.api._clipboardOnPaste(event)};
  };
  const native = ({event, result}) => {
    expect(result).toBeUndefined();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(tile.setFlag).not.toHaveBeenCalled();
  };
  function sheet(doc = document, html = picker) {
    const element = doc.createElement("form");
    element.id = "trigger-action";
    element.className = "application";
    element.innerHTML = '<select name="action"><option>playsound</option></select><div tabindex="0"></div>' + html;
    doc.body.append(element);
    const parent = {document: tile, rendered: true, element: doc.body.appendChild(doc.createElement("form"))};
    const app = {id: element.id, rendered: true, options: {parent}, element};
    parent.actionconfig = app;
    foundry.applications.instances.set(app.id, app);
    const field = element.querySelector("file-picker, input");
    field.value = "before.ogg";
    field.focus();
    return {app, parent, element, field};
  }

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    game.modules.set(ID, {active: true, version: "14.01"});
    game.MonksActiveTiles = {triggerActions: {playsound: {
      ctrls: [{id: "audiofile", type: "filepicker", subtype: "audio"}, {id: "audiofor", type: "list"},
        {id: "volume", type: "slider"}, {id: "loop", type: "checkbox"}],
      values: {audiofor: {everyone: "all"}},
    }}};
    env.onceHandlers.init();
    adapter = require("../../../src/integrations/adapters/monks-active-tiles").monksActiveTiles;
    flags = {active: true, trigger: ["enter"], files: [{id: "first", name: "first.png", selected: true}],
      actions: [{id: "existing", action: "pause", data: {pause: true}}]};
    canvas.tiles.controlled = [env.createControlledPlaceable("Tile", {flags: {[ID]: flags}, texture: {src: "original.png"}})];
    tile = canvas.tiles.controlled[0].document;
    tile.parent = canvas.scene;
    wait = vi.fn(async ({buttons}) => buttons[0].callback());
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {wait, confirm}};
    foundry.applications.instances = new Map();
    foundry.utils.randomID = () => "unique";
    upload = env.MockFilePicker.upload;
  });

  it.each(["image/png", "image/webp", "video/webm", "video/mp4"])("FILE03 FILE07 appends one %s without changing the active image", async type => {
    const pending = paste(type);
    expect(pending.event.preventDefault).toHaveBeenCalledOnce();
    expect(upload).not.toHaveBeenCalled();
    await pending.result;
    expect(wait.mock.calls[0][0].buttons.map(button => button.action)).toEqual([
      "matt:append-tile-file", "core:canvas-" + type.split("/")[0], "cancel",
    ]);
    expect(upload).toHaveBeenCalledOnce();
    expect(tile.setFlag).toHaveBeenCalledExactlyOnceWith(ID, "files", [
      ...flags.files, {id: "unique", name: expect.stringContaining("/matt-assets/"), selected: false},
    ]);
    expect(flags.files).toHaveLength(1);
    expect(tile.flags[ID].actions).toEqual(flags.actions);
    expect(tile.texture.src).toBe("original.png");
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["audio/ogg", "audio/mpeg", "audio/webm"])("FILE08 adds %s for a later trigger only", async type => {
    await paste(type).result;
    expect(wait.mock.calls[0][0].buttons[0].action).toBe("matt:append-playsound-action");
    expect(confirm).toHaveBeenCalledWith(expect.objectContaining({
      content: expect.stringMatching(/Everyone.*100%.*no loop/), defaultYes: false,
    }));
    expect(upload).toHaveBeenCalledOnce();
    expect(tile.setFlag).toHaveBeenCalledExactlyOnceWith(ID, "actions", [
      ...flags.actions, {id: "unique", action: "playsound", data: {
        audiofile: expect.stringContaining("/matt-audio/"), audiofor: "everyone", volume: 1, loop: false,
      }},
    ]);
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(tile.flags[ID].files).toEqual(flags.files);
  });

  it("keeps both cancellation points and a changed selection free of uploads", async () => {
    wait.mockResolvedValueOnce(null);
    await paste().result;
    confirm.mockResolvedValueOnce(false);
    await paste("audio/ogg").result;
    wait.mockImplementationOnce(async ({buttons}) => {
      canvas.tiles.controlled = [];
      return buttons[0].callback();
    });
    await paste().result;
    expect(wait).toHaveBeenCalledTimes(3);
    expect(confirm).toHaveBeenCalledOnce();
    expect(upload).not.toHaveBeenCalled();
    expect(tile.setFlag).not.toHaveBeenCalled();
  });

  it.each(["denied", "unowned", "unflagged", "locked", "open", "ambiguous", "malformed", "schema", "unknown build"])(
    "suppresses the Tile action for %s targets", failure => {
      if (failure === "denied") tile.canUserModify = () => false;
      if (failure === "unowned") tile.isOwner = false;
      if (failure === "unflagged") tile._source.flags = {};
      if (failure === "locked") tile.locked = true;
      if (failure === "open") foundry.applications.instances.set("tile", {rendered: true, document: tile});
      if (failure === "ambiguous") canvas.tiles.controlled.push(env.createControlledPlaceable("Tile"));
      if (failure === "malformed") flags.files.push({id: "bad"});
      if (failure === "schema") delete game.MonksActiveTiles.triggerActions.playsound.values;
      if (failure === "unknown build") game.modules.get(ID).version = "14.02";
      expect(adapter.resolveActions({files: [file("audio/ogg")], target: "canvas", scene: canvas.scene,
        controlledTiles: canvas.tiles.controlled, controlledTokens: [], kind: "audio"})).toEqual([]);
      expect(upload).not.toHaveBeenCalled();
    });

  it.each(["rights", "list", "config", "selection", "failure"])("does not replay a chosen action after %s changes", async failure => {
    upload.mockImplementationOnce(async () => {
      if (failure === "rights") tile.isOwner = false;
      if (failure === "list") flags.files[0].selected = false;
      if (failure === "config") ui.windows.sheet = {rendered: true, document: tile};
      if (failure === "selection") canvas.tiles.controlled = [];
      if (failure === "failure") throw new Error("private filename");
      return {path: "uploaded.png"};
    });
    await paste().result;
    expect(upload).toHaveBeenCalledOnce();
    expect(tile.setFlag).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it("never retries a failed flag write as a texture replacement", async () => {
    tile.setFlag.mockRejectedValueOnce(new Error("private filename"));
    await paste().result;
    expect(tile.setFlag).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledOnce();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(JSON.stringify(ui.notifications.error.mock.calls)).not.toContain("private filename");
  });

  it("stages the host from a detached shadow input with exactly one composed event of each type", async () => {
    const frame = document.body.appendChild(document.createElement("iframe"));
    const win = frame.contentWindow;
    env.onHandlers.openDetachedWindow(2, win);
    onTestFinished(() => env.onHandlers.closeDetachedWindow(2, win));
    const {field, element} = sheet(win.document);
    const input = field.attachShadow({mode: "open"}).appendChild(win.document.createElement("input"));
    input.focus();
    const events = [];
    for (const type of ["input", "change"]) element.addEventListener(type, event => events.push(event));
    await paste("audio/ogg", field, {}, {composedPath: () => [input, field, element]}).result;
    expect(field.value).toContain("/matt-assets/");
    expect(input.value).toBe("");
    expect(events.map(event => event.type)).toEqual(["input", "change"]);
    expect(events.every(event => event instanceof win.Event && event.composed && event.target === field)).toBe(true);
    expect(upload).toHaveBeenCalledOnce();
    expect(tile.setFlag).not.toHaveBeenCalled();
    expect(wait).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
  });

  it("stages only the named legacy input and rejects unrelated controls and native text", async () => {
    const {field, app, element} = sheet(document, '<input type="text" name="data.audiofile"><input name="label">' +
      '<button class="file-picker" data-type="audio" data-target="data.audiofile"></button>');
    app.element = [element];
    native(paste(null, field, {"text/plain": "https://example.test/media.ogg"}));
    native(paste("audio/ogg", field, {"text/plain": "other"}));
    native(paste("image/png"));
    const label = element.querySelector("[name=label]");
    label.focus();
    native(paste("audio/ogg"));
    field.focus();
    await paste("audio/ogg").result;
    expect(upload).toHaveBeenCalledOnce();
    expect(field.value).toContain("/matt-assets/");
    expect(label.value).toBe("");
    expect(tile.setFlag).not.toHaveBeenCalled();
  });

  it("requires one compatible visible picker on neutral space and an authorized parent", async () => {
    const {field, element, parent} = sheet(document, picker + picker);
    element.querySelector("div").focus();
    native(paste("audio/ogg"));
    field.hidden = true;
    parent.isEditable = false;
    native(paste("audio/ogg"));
    parent.isEditable = true;
    game.user.isGM = false;
    game.user.role = 1;
    env.settingsValues.set("core.permissions", {FILES_BROWSE: [1], FILES_UPLOAD: []});
    native(paste("audio/ogg"));
    game.user.isGM = true;
    await paste("audio/ogg").result;
    expect(field.value).toBe("before.ogg");
    expect(element.lastElementChild.value).toContain("/matt-assets/");
    expect(upload).toHaveBeenCalledOnce();
  });

  it("SC08 ED10 uses only an enabled, active MATT tab on the Tile sheet", async () => {
    const element = document.body.appendChild(document.createElement("form"));
    element.id = "tile";
    element.className = "application monks-active-tiles";
    element.innerHTML = '<div class="tab" data-group="sheet" data-tab="activetile">' +
      '<file-picker tabindex="0" name="flags.monks-active-tiles.image" typeof="imagevideo"></file-picker></div>';
    foundry.applications.instances.set(element.id, {id: element.id, document: tile, rendered: true, element});
    const field = element.querySelector("file-picker");
    field.focus();
    native(paste());
    element.firstElementChild.classList.add("active");
    native(paste("audio/ogg"));
    await paste().result;
    expect(upload).toHaveBeenCalledOnce();
    expect(field.value).toContain("/matt-assets/");
    expect(tile.setFlag).not.toHaveBeenCalled();
  });

  it.each(["edited", "removed", "closed", "denied", "stale"])("leaves a %s picker untouched after upload", async failure => {
    const {app, field} = sheet();
    const change = vi.fn();
    field.addEventListener("change", change);
    upload.mockImplementationOnce(async () => {
      if (failure === "edited") field.value = "another.ogg";
      if (failure === "removed") field.replaceWith(field.cloneNode(true));
      if (failure === "closed") app.rendered = false;
      if (failure === "denied") tile.canUserModify = () => false;
      if (failure === "stale") flags.actions[0].data.pause = false;
      return {path: "uploaded.ogg"};
    });
    await paste("audio/ogg").result;
    expect(upload).toHaveBeenCalledOnce();
    expect(change).not.toHaveBeenCalled();
    expect(field.value).not.toContain("uploaded");
    expect(tile.setFlag).not.toHaveBeenCalled();
  });
});
