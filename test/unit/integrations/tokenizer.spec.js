import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

const ID = "vtta-tokenizer";
const choice = "tokenizer:open-with-image";
const outputs = {avatarFilename: "actors/new.webp", tokenFilename: "actors/token.webp"};

describe("CA07 CA08 AR02 AR03 • Tokenizer deferred save", () => {
  let env, actor, token, wait, launch, upload;
  function paste(type = "image/png") {
    const files = [new File(["data"], "private." + type.split("/")[1], {type})];
    const event = {target: document.activeElement, preventDefault: vi.fn(), stopPropagation: vi.fn(),
      clipboardData: createDataTransfer({files})};
    return {event, result: env.api._clipboardOnPaste(event)};
  }
  function sheet() {
    const element = document.body.appendChild(document.createElement("form"));
    element.id = "actor";
    element.className = "application";
    element.tabIndex = 0;
    element.focus();
    const app = {element, id: element.id, document: actor, rendered: true, isEditable: true};
    foundry.applications.instances.set(app.id, app);
    return app;
  }
  function unlink() {
    const synthetic = {...actor, uuid: "Scene.s.Token.t.Actor.a", isToken: true, token, update: vi.fn(async data => {
      Object.assign(synthetic, data);
    })};
    token.actor = synthetic;
    token.actorLink = false;
    return synthetic;
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    launch = vi.fn();
    game.modules.set(ID, {active: true, api: {launch}});
    env.onceHandlers.init();
    actor = Object.assign(env.createActor({name: "Rowan", img: "before.webp", type: "character"}), {
      uuid: "Actor.a", documentName: "Actor", isOwner: true, canUserModify: vi.fn(() => true),
    });
    const controlled = env.createControlledPlaceable("Token", {actor, actorLink: true, texture: {src: "initial.png"}});
    token = controlled.document;
    token.parent = canvas.scene;
    canvas.scene.getEmbeddedDocument = vi.fn(() => token);
    canvas.tokens.controlled = [controlled];
    canvas.activeLayer = canvas.tokens;
    wait = vi.fn(async ({buttons}) => buttons.find(button => button.action === choice).callback());
    foundry.applications.api = {DialogV2: {wait}};
    foundry.applications.instances = new Map();
    foundry.utils.randomID = () => "unique";
    upload = env.MockFilePicker.upload;
  });

  it("cancels the initial single-action sheet chooser without upload, then lets Tokenizer cancel after staging", async () => {
    sheet();
    wait.mockResolvedValueOnce(null);
    await paste().result;
    expect(wait.mock.calls[0][0].buttons.map(button => button.action)).toEqual([choice, "cancel"]);
    expect(upload).not.toHaveBeenCalled();
    expect(launch).not.toHaveBeenCalled();
    await paste().result;
    expect(upload).toHaveBeenCalledOnce();
    expect(launch).toHaveBeenCalledOnce();
    const [options] = launch.mock.calls[0];
    expect(options.actor).toBe(actor);
    expect(options.type).toBe("pc");
    expect(options.tokenFilename).toBe(options.avatarFilename);
    expect(options.avatarFilename).toContain("/tokenizer-pasted/");
    expect(actor.update).not.toHaveBeenCalled();
    expect(token.update).not.toHaveBeenCalled();
    expect(env.api._clipboardGetLocked()).toBe(false);
  });

  it("offers one owned linked token alongside core, then applies only confirmed shared fields once", async () => {
    await paste("image/webp").result;
    const buttons = wait.mock.calls[0][0].buttons;
    expect(buttons[0].label).toContain("shared portrait and prototype only");
    expect(buttons.map(button => button.action)).toEqual([choice, "core:canvas-image", "cancel"]);
    const [options, save] = launch.mock.calls[0];
    expect(actor.update).not.toHaveBeenCalled();
    await save(Object.assign(options, outputs));
    await save(outputs);
    expect(actor.update).toHaveBeenCalledExactlyOnceWith({img: outputs.avatarFilename,
      "prototypeToken.texture.src": outputs.tokenFilename});
    expect(token.update).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledOnce();
  });

  it("uses the launch alias, preserves wildcard settings and ignores disabled outputs", async () => {
    actor.type = "npc";
    actor.prototypeToken.randomImg = true;
    actor.prototypeToken.texture.src = "wild/*.webp";
    game.modules.get(ID).api = {launchTokenizer: launch};
    await paste().result;
    const [options, save] = launch.mock.calls[0];
    expect(options.type).toBe("npc");
    await save({...options, tokenFilename: outputs.tokenFilename});
    expect(actor.update).not.toHaveBeenCalled();
    await paste().result;
    await launch.mock.calls[1][1](outputs);
    expect(actor.update).toHaveBeenCalledExactlyOnceWith({img: outputs.avatarFilename});
    expect(actor.prototypeToken.texture.src).toBe("wild/*.webp");
  });

  it.each([true, false])("keeps an unlinked edit local with token-only=%s", async only => {
    const synthetic = unlink();
    await paste().result;
    const [options, save] = launch.mock.calls[0];
    expect(options.actor).toBe(synthetic);
    expect(options.token).toBe(token);
    await save({...outputs, ...(only && {avatarFilename: options.avatarFilename})});
    expect(synthetic.update).toHaveBeenCalledTimes(only ? 0 : 1);
    if (!only) expect(synthetic.update).toHaveBeenCalledWith({img: outputs.avatarFilename});
    expect(token.update).toHaveBeenCalledExactlyOnceWith({"texture.src": outputs.tokenFilename});
    expect(actor.update).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each(["missing", "readonly", "denied", "unsupported", "multi", "open"])("does not launch on %s targets", async failure => {
    const target = sheet();
    if (failure === "missing") game.modules.get(ID).api = {tokenizeActor: vi.fn()};
    if (failure === "readonly") target.isEditable = false;
    if (failure === "denied") actor.canUserModify.mockReturnValue(false);
    if (failure === "multi") {
      document.querySelector(".game").focus();
      canvas.tokens.controlled.push(env.createControlledPlaceable("Token"));
      wait.mockResolvedValueOnce(null);
    }
    if (failure === "open") {
      const frame = document.body.appendChild(document.createElement("iframe"));
      foundry.applications.instances.set("tokenizer-control", {
        id: "tokenizer-control", rendered: true, element: frame.contentDocument.body,
      });
    }
    const {event, result} = paste(failure === "unsupported" ? "video/webm" : "image/png");
    if (failure !== "multi") {
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(upload).not.toHaveBeenCalled();
    }
    await result;
    expect(wait).not.toHaveBeenCalled();
    expect(launch).not.toHaveBeenCalled();
  });

  it.each(["selection", "rights", "launch", "replacement"])("cancels when %s changes before the upload", async failure => {
    wait.mockImplementationOnce(async () => {
      if (failure === "selection") canvas.tokens.controlled = [];
      if (failure === "rights") token.isOwner = false;
      if (failure === "launch") game.modules.get(ID).api = null;
      if (failure === "replacement") game.modules.get(ID).api.launch = vi.fn();
      return choice;
    });
    await paste().result;
    expect(upload).not.toHaveBeenCalled();
    expect(launch).not.toHaveBeenCalled();
  });

  it.each(["stale", "rights", "link", "replaced", "unsafe", "failed"])("protects deferred %s saves", async failure => {
    const synthetic = unlink();
    await paste().result;
    if (failure === "stale") token.texture.src = "changed.png";
    if (failure === "rights") synthetic.isOwner = false;
    if (failure === "link") token.actorLink = true;
    if (failure === "replaced") canvas.scene.getEmbeddedDocument.mockReturnValue({...token});
    if (failure === "failed") synthetic.update.mockRejectedValueOnce(new Error("private filename"));
    await launch.mock.calls[0][1]({...outputs, ...(failure === "unsafe" && {tokenFilename: "data:image/png,private.png"})});
    expect(synthetic.update).toHaveBeenCalledTimes(failure === "failed" ? 1 : 0);
    expect(token.update).not.toHaveBeenCalled();
    expect(actor.update).not.toHaveBeenCalled();
    expect(ui.notifications.error).toHaveBeenCalledOnce();
    expect(JSON.stringify(ui.notifications.error.mock.calls)).not.toContain("private");
    expect(upload).toHaveBeenCalledOnce();
  });
});
