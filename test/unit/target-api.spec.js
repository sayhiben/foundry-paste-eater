import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("EX01 EX02 FILE02 FILE08 • package targets", () => {
  let env, api, config, element;
  function paste(files = [new File(["image"], "art.png", {type: "image/png"})], data = {}) {
    const event = {target: element, clipboardData: createDataTransfer({files, data}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()};
    env.api._clipboardOnPaste(event);
    return event;
  }
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api._clipboardRegisterRuntimeApi();
    globalThis.game.system.id = "example";
    const root = document.getElementById("fixtures");
    root.innerHTML = "<input name='src'>";
    element = root.firstChild;
    element.focus();
    config = {packageId: "example", field: "portrait", element, documentType: "Item", kinds: ["image"],
      application: {element: root, document: {documentName: "Item", canUserModify: vi.fn(() => true)}},
      canEdit: vi.fn(() => true), preview: vi.fn(() => true), apply: vi.fn(), cancel: vi.fn()};
  });

  it("exposes only metadata before confirmation and one staged path after upload", async () => {
    const remove = api.registerPasteTarget(config);
    expect(paste().preventDefault).toHaveBeenCalled();
    await flush();
    expect(config.preview).toHaveBeenCalledWith({kind: "image", type: "image/png", size: 5});
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(config.apply).toHaveBeenCalledWith({kind: "image", path: expect.stringMatching(/art-\d+\.png$/)});
    remove();
    expect(paste().preventDefault).not.toHaveBeenCalled();
  });

  it("supports a deliberate audio link in one custom editor without handling HTML", async () => {
    const root = config.application.element;
    root.innerHTML = '<div contenteditable="true" tabindex="0"></div>';
    element = root.firstChild;
    element.focus();
    const files = [new File(["a"], "news.wav", {type: "audio/wav"})];
    api.registerPasteTarget({...config, element, kinds: ["audio"], field: "description"});
    expect(paste(files, {"text/html": "<p>text</p>"}).preventDefault).not.toHaveBeenCalled();
    expect(paste(files).preventDefault).toHaveBeenCalled();
    await flush();
    expect(config.apply).toHaveBeenCalledWith({kind: "audio", path: expect.stringMatching(/\.wav$/)});
    expect(globalThis.game.messages.contents).toHaveLength(0);
  });

  it("preserves native paste on ambiguity until a GM chooses a package for next time", async () => {
    globalThis.game.modules.set("other", {active: true});
    api.registerPasteTarget(config);
    const other = {...config, packageId: "other", preview: vi.fn(() => true)};
    api.registerPasteTarget(other);
    expect(paste().preventDefault).not.toHaveBeenCalled();
    expect(config.preview).not.toHaveBeenCalled();
    await env.dialogInstances.at(-1).data.buttons.choice1.callback();
    expect(paste().preventDefault).toHaveBeenCalled();
    await flush();
    expect(other.preview).toHaveBeenCalledOnce();
    expect(config.preview).not.toHaveBeenCalled();
  });

  it.each(["disabled", "denied", "stale", "native", "disabled package", "throw"])("ignores %s before reading files", reason => {
    api.registerPasteTarget(config);
    if (reason === "disabled") element.disabled = true;
    if (reason === "denied") config.application.document.canUserModify.mockReturnValue(false);
    if (reason === "stale") config.application.document = null;
    if (reason === "native") element.className = "ProseMirror";
    if (reason === "disabled package") globalThis.game.system.id = "other";
    if (reason === "throw") config.application.document.canUserModify.mockImplementation(() => { throw new Error(); });
    expect(paste().preventDefault).not.toHaveBeenCalled();
    expect(config.preview).not.toHaveBeenCalled();
  });

  it("does not let a stale teardown remove a replacement and cancels before storage on edits", async () => {
    const old = api.registerPasteTarget(config);
    config.preview.mockImplementation(() => { element.value = "edit"; return true; });
    api.registerPasteTarget(config);
    old();
    expect(paste().preventDefault).toHaveBeenCalled();
    await flush();
    expect(config.cancel).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("declines partial contracts and handles a broken permission callback", () => {
    expect(() => api.registerPasteTarget({...config, kinds: ["script"]})).toThrow(TypeError);
    config.canEdit.mockImplementation(() => { throw new Error(); });
    api.registerPasteTarget(config);
    expect(paste().preventDefault).not.toHaveBeenCalled();
  });
});
