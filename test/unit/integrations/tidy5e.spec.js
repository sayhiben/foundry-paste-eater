import {beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "../runtime-env.js";
import {createDataTransfer, withMockImage} from "../spec-helpers.js";

const ID = "tidy5e-sheet";
const image = () => new File(["image"], "private.png", {type: "image/png"});

describe("AR02 AR03 ED01 ED03 EX01 • Tidy 5e Sheets", () => {
  let env, root, app, doc, ready, confirm, wait, launch, read, upload;
  function paste(target = document.activeElement, files = [image()], data = {}) {
    const event = {target, preventDefault: vi.fn(), stopPropagation: vi.fn(), clipboardData: createDataTransfer({files, data})};
    return {event, result: env.api._clipboardOnPaste(event)};
  }
  function header() {
    const registerActorHeaderControls = vi.fn();
    ready({registerActorHeaderControls});
    ready({registerActorHeaderControls});
    expect(registerActorHeaderControls).toHaveBeenCalledOnce();
    const [control] = registerActorHeaderControls.mock.calls[0][0].controls;
    expect(control.label).toBe("Paste Image from Clipboard");
    expect(control.ownership).toBe(3);
    return () => control.onClickAction.call(app);
  }

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    onTestFinished(withMockImage());
    game.system = {id: "dnd5e", version: "6.1.2"};
    game.modules.set(ID, {active: true});
    launch = vi.fn();
    game.modules.set("vtta-tokenizer", {active: true, api: {launch}});
    foundry.utils.randomID = () => "unique";
    env.onceHandlers.init();
    root = document.body.appendChild(document.createElement("form"));
    root.id = "sheet";
    root.className = "application";
    root.tabIndex = 0;
    root.focus();
    doc = Object.assign(env.createActor({img: "before.webp", name: "Owner", type: "character"}), {
      documentName: "Actor", uuid: "Actor.test", canUserModify: () => true, isOwner: true,
    });
    app = {id: root.id, element: root, rendered: true, isEditable: true, document: doc,
      options: {classes: [ID, "sheet"]}, sheetMode: 2, _context: {data: {unlocked: true}}};
    foundry.applications.instances = new Map([[app.id, app]]);
    ready = methods => env.onceHandlers["tidy5e-sheet.ready"]({isTidy5eSheet: candidate => candidate === app, ...methods});
    confirm = vi.fn(async () => true);
    wait = vi.fn(async ({buttons}) => buttons[0].callback());
    foundry.applications.api = {DialogV2: {confirm, wait}};
    upload = env.MockFilePicker.upload;
    read = vi.fn(async () => [{types: ["image/png"], getType: async () => image()}]);
    const previous = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", {configurable: true, value: {read}});
    onTestFinished(() => {
      if (previous) Object.defineProperty(navigator, "clipboard", previous);
      else delete navigator.clipboard;
    });
  });

  it.each(["character", "npc", "vehicle", "group"])("offers the two actions once and saves only the %s Actor portrait", async type => {
    ready({});
    doc.type = type;
    canvas.tokens.controlled = [env.createControlledPlaceable("Token")];
    wait.mockResolvedValueOnce(null);
    await paste().result;
    expect(upload).not.toHaveBeenCalled();
    expect(wait.mock.calls[0][0].buttons.map(button => button.action))
      .toEqual(["tidy5e:set-artwork", "tokenizer:open-with-image", "cancel"]);
    await paste().result;
    expect(doc.update).toHaveBeenCalledExactlyOnceWith({img: expect.stringContaining("/portraits/")});
    expect(doc.prototypeToken.texture.src).toBe("before.webp");
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(upload).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledOnce();
    expect(read).not.toHaveBeenCalled();
    expect(launch).not.toHaveBeenCalled();
  });

  it("confirms immediate Item writes without updating its parent", async () => {
    ready({});
    const parent = env.createActor();
    Object.assign(doc, {documentName: "Item", uuid: "Actor.a.Item.b", parent, type: "weapon"});
    confirm.mockResolvedValueOnce(false);
    await paste().result;
    expect(upload).not.toHaveBeenCalled();
    await paste().result;
    expect(upload).toHaveBeenCalledOnce();
    expect(wait).not.toHaveBeenCalled();
    expect(doc.update).toHaveBeenCalledExactlyOnceWith({img: expect.any(String)});
    expect(parent.update).not.toHaveBeenCalled();
  });

  it("offers portrait choices on a Svelte portrait, leaving displayed token art alone", async () => {
    ready({});
    root.innerHTML = '<img tabindex="0" data-action="editImage" data-edit="prototypeToken.texture.src">';
    root.firstElementChild.focus();
    expect(paste().event.preventDefault).not.toHaveBeenCalled();
    root.firstElementChild.dataset.edit = "img";
    wait.mockResolvedValueOnce(null);
    await paste().result;
    expect(wait.mock.calls[0][0].buttons.map(button => button.action))
      .toEqual(["tidy5e:set-artwork", "tokenizer:open-with-image", "cancel"]);
    expect(upload).not.toHaveBeenCalled();
  });

  it("keeps keyboard fallback after a rejected command registration", async () => {
    await ready({registerActorHeaderControls: vi.fn().mockRejectedValue(new Error("private"))});
    game.modules.get("vtta-tokenizer").active = false;
    await paste().result;
    expect(wait).not.toHaveBeenCalled();
    expect(doc.update).toHaveBeenCalledOnce();
  });

  it("leaves protected editors, links, videos and explicit file fields native", () => {
    ready({});
    for (const html of ["<textarea></textarea>", "<input>", '<div tabindex="0" contenteditable="true"></div>',
      '<div tabindex="0" class="editor-content"></div>', '<prose-mirror tabindex="0"></prose-mirror>']) {
      root.innerHTML = html;
      root.firstElementChild.focus();
      expect(paste().event.preventDefault).not.toHaveBeenCalled();
    }
    root.focus();
    expect(paste(root, [], {"text/plain": "https://example.test/a.png"}).event.preventDefault).not.toHaveBeenCalled();
    expect(paste(root, [new File(["x"], "video.webm", {type: "video/webm"})]).event.preventDefault).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(wait).not.toHaveBeenCalled();
  });

  it.each(["play", "locked", "readonly", "denied", "other owner"])("blocks both actions on a %s sheet", state => {
    ready({});
    if (state === "play") app.sheetMode = 1;
    if (state === "locked") app._context.data.unlocked = false;
    if (state === "readonly") app.isEditable = false;
    if (state === "denied") doc.canUserModify = () => false;
    if (state === "other owner") doc.isOwner = false;
    expect(paste().event.preventDefault).not.toHaveBeenCalled();
    expect(wait).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
  });

  it.each(["focus", "rerender", "rights", "uuid", "change"])("revalidates %s during upload", async failure => {
    ready({});
    upload.mockImplementationOnce(async () => {
      if (failure === "focus") document.querySelector(".game").focus();
      if (failure === "rerender") root.replaceWith(root.cloneNode(true));
      if (failure === "rights") doc.isOwner = false;
      if (failure === "uuid") doc.uuid = "Actor.other";
      if (failure === "change") doc.img = "new.webp";
      return {path: "uploaded.png"};
    });
    await paste().result;
    expect(upload).toHaveBeenCalledOnce();
    expect(doc.update).not.toHaveBeenCalled();
    expect(launch).not.toHaveBeenCalled();
  });

  it("registers from the module API at Foundry ready when Tidy loaded first", async () => {
    const registerActorHeaderControls = vi.fn();
    game.modules.get(ID).api = {registerActorHeaderControls, isTidy5eSheet: candidate => candidate === app};
    await env.onceHandlers.ready();
    await ready({registerActorHeaderControls});
    expect(registerActorHeaderControls).toHaveBeenCalledOnce();
  });

  it("registers only the supported command, reading once and sharing confirmation and upload", async () => {
    const registerActorPortraitCommands = vi.fn(), registerActorHeaderControls = vi.fn();
    ready({registerActorPortraitCommands, registerActorHeaderControls});
    expect(registerActorHeaderControls).not.toHaveBeenCalled();
    const [control] = registerActorPortraitCommands.mock.calls[0][0];
    expect(control.enabled({actor: doc})).toBe(true);
    await control.execute({actor: doc});
    expect(read).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledOnce();
    expect(doc.update).toHaveBeenCalledExactlyOnceWith({img: expect.stringContaining("/portraits/")});
  });

  it("uses the 15.3 Actor header and keeps denied, empty, and expired reads distinct", async () => {
    const run = header();
    read.mockRejectedValueOnce(new Error("private")).mockResolvedValueOnce([]).mockImplementationOnce(() => new Promise(() => {}));
    await run();
    expect(ui.notifications.info).toHaveBeenLastCalledWith(expect.stringContaining("Ctrl+V"));
    await run();
    expect(ui.notifications.info).toHaveBeenLastCalledWith(expect.stringContaining("Copy one"));
    const pending = run();
    window.dispatchEvent(new Event("blur"));
    await pending;
    expect(ui.notifications.info).toHaveBeenLastCalledWith(expect.stringContaining("expired"));
    expect(upload).not.toHaveBeenCalled();
    await run();
    expect(upload).toHaveBeenCalledOnce();
    expect(doc.update).toHaveBeenCalledOnce();
    expect(wait).not.toHaveBeenCalled();
  });

  it.each([
    '<section class="editor-content"><div class="ProseMirror" contenteditable="true" tabindex="0"></div></section>',
    '<input name="name">',
    '<textarea name="description"></textarea>',
    '<prose-mirror tabindex="0"></prose-mirror>',
  ])("abandons a pending header read after focus enters %s, even if it returns", async html => {
    const run = header();
    root.innerHTML = html;
    const {promise, resolve} = Promise.withResolvers();
    read.mockReturnValueOnce(promise);
    const pending = run();
    expect(read).toHaveBeenCalledOnce();
    root.querySelector("[tabindex], input, textarea").focus();
    root.focus();
    const getType = vi.fn(async () => image());
    resolve([{types: ["image/png"], getType}]);
    await pending;
    expect(getType).not.toHaveBeenCalled();
    expect(confirm).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(doc.update).not.toHaveBeenCalled();
    expect(env.api._clipboardGetLocked()).toBe(false);
  });

  it("expires a pending image representation when a shadow input takes focus", async () => {
    const run = header();
    const host = root.appendChild(document.createElement("div"));
    const field = host.attachShadow({mode: "open"}).appendChild(document.createElement("input"));
    const {promise, resolve} = Promise.withResolvers();
    const started = Promise.withResolvers();
    read.mockResolvedValueOnce([{types: ["image/png"], getType: () => {
      started.resolve();
      return promise;
    }}]);
    const pending = run();
    await started.promise;
    field.focus();
    resolve(image());
    await pending;
    expect(confirm).not.toHaveBeenCalled();
    expect(upload).not.toHaveBeenCalled();
    expect(doc.update).not.toHaveBeenCalled();
  });

  it("accepts the header button returning to the sheet, then a confirmation dialog taking and releasing focus", async () => {
    const run = header();
    const button = root.appendChild(document.createElement("button"));
    button.focus();
    const {promise, resolve} = Promise.withResolvers();
    read.mockReturnValueOnce(promise);
    confirm.mockImplementationOnce(async ({render}) => {
      const dialog = document.body.appendChild(document.createElement("dialog"));
      render(null, dialog);
      dialog.appendChild(document.createElement("button")).focus();
      dialog.remove();
      dialog.dispatchEvent(new Event("close"));
      return true;
    });
    const pending = run();
    root.focus();
    resolve([{types: ["image/png"], getType: async () => image()}]);
    await pending;
    expect(confirm).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledOnce();
    expect(doc.update).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(root);
  });

  it.each(["confirmation", "upload"])("stops a header save when Biography receives focus during %s", async step => {
    const run = header();
    const biography = root.appendChild(document.createElement("textarea"));
    if (step === "confirmation") confirm.mockImplementationOnce(async () => { biography.focus(); return true; });
    else upload.mockImplementationOnce(async () => { biography.focus(); return {path: "uploaded.png"}; });
    await run();
    expect(confirm).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledTimes(step === "confirmation" ? 0 : 1);
    expect(doc.update).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(biography);
  });

  it("distinguishes command upload failure from a failed save and keeps errors private", async () => {
    const run = header();
    upload.mockRejectedValueOnce(new Error("private"));
    await run();
    expect(ui.notifications.error).toHaveBeenLastCalledWith(expect.stringContaining("Could not upload"));
    expect(doc.update).not.toHaveBeenCalled();
    doc.update.mockRejectedValueOnce(new Error("private"));
    await run();
    expect(ui.notifications.error).toHaveBeenLastCalledWith(expect.stringContaining("could not be saved"));
    expect(JSON.stringify(ui.notifications.error.mock.calls)).not.toContain("private");
    expect(launch).not.toHaveBeenCalled();
  });
});
