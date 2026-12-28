import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createClipboardItem, createDataTransfer, flush} from "./spec-helpers.js";

describe("WI04 WI06 FILE18 clipboard fallback boundaries", () => {
  let env;
  let api;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    env.settingsValues.set("foundry-paste-eater.canvas-text-paste-mode", "scene-notes");
  });

  function writes() {
    return {
      uploads: env.MockFilePicker.upload.mock.calls.length,
      posts: foundry.documents.ChatMessage.create.mock.calls.length,
      journals: foundry.documents.JournalEntry.create.mock.calls.length,
      scene: canvas.scene.createEmbeddedDocuments.mock.calls.map(([kind]) => kind),
    };
  }

  const none = {uploads: 0, posts: 0, journals: 0, scene: []};

  function makeEvent(target, transfer) {
    target.focus();
    return {target, currentTarget: document, clipboardData: transfer, preventDefault: vi.fn(), stopPropagation: vi.fn()};
  }

  it.each(["canvas paste", "chat paste", "chat drop"])("defers inaccessible virtual formats without throwing on %s", async entry => {
    const chat = document.createElement("textarea");
    chat.id = "chat-message";
    chat.value = "unfinished";
    document.body.append(chat);
    api._clipboardBindChatRoot(chat);
    const item = {kind: "file", type: "image/png", getAsFile() { throw new DOMException("denied", "NotAllowedError"); }};
    const data = createDataTransfer({items: [item], data: {"text/plain": "map.png"}});
    data.getData.mockImplementation(() => { throw new DOMException("denied", "NotAllowedError"); });
    const event = makeEvent(entry === "canvas paste" ? document.querySelector(".game") : chat, data);
    expect(() => {
      if (entry === "chat drop") api._clipboardOnChatDrop({...event, currentTarget: chat, dataTransfer: data});
      else api._clipboardOnPaste(event);
    }).not.toThrow();
    await flush();
    expect(chat.value).toBe("unfinished");
    expect(writes()).toEqual(none);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it.each([true, false])("keeps a filename out of a scene only when Files signals inaccessible bytes (Files=%s)", async shell => {
    const data = createDataTransfer({data: {"text/plain": "map.png"}});
    if (shell) data.types.unshift("Files");
    const event = makeEvent(document.querySelector(".game"), data);
    api._clipboardOnPaste(event);
    await flush();
    expect(writes()).toEqual(shell ? none : {...none, journals: 1, scene: ["Note"]});
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("releases the workflow while an expired PDF representation is still pending", async () => {
    vi.useFakeTimers();
    try {
      let finish;
      const item = {
        types: ["application/pdf"],
        getType: vi.fn(() => new Promise(resolve => { finish = resolve; })),
      };
      navigator.clipboard.read.mockResolvedValueOnce([item]);
      api._clipboardHandleScenePasteAction();
      await vi.advanceTimersByTimeAsync(1);
      expect(item.getType).toHaveBeenCalledOnce();
      await vi.advanceTimersByTimeAsync(10000);
      expect(api._clipboardGetLocked()).toBe(false);
      finish(new File(["pdf"], "expired.pdf", {type: "application/pdf"}));
      await vi.advanceTimersByTimeAsync(1);
      expect(writes()).toEqual(none);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the audio confirmation accessible, then restores the paste box on cancel", async () => {
    const file = new File(["audio"], "sound.wav", {type: "audio/wav"});
    navigator.clipboard.read.mockResolvedValueOnce([createClipboardItem({"audio/wav": file})]);
    const prompt = api._clipboardOpenScenePastePrompt();
    const pending = api._clipboardTryScenePastePromptDirectRead(prompt);
    await flush();
    expect(prompt.hidden).toBe(true);
    env.dialogInstances.at(-1).data.buttons.cancel.callback();
    await expect(pending).resolves.toBe(false);
    expect(prompt.hidden).toBe(false);
    expect(document.activeElement).toBe(prompt.querySelector("textarea"));
    expect(writes()).toEqual(none);
    api._clipboardCloseScenePastePrompt(prompt);
  });

  it.each(["immediate", "blur", "timeout"])("Never mode only accepts a current direct read (%s)", async reason => {
    vi.useFakeTimers();
    try {
      env.settingsValues.set("foundry-paste-eater.scene-paste-prompt-mode", "never");
      let finish;
      const item = createClipboardItem({"application/pdf": new File(["pdf"], "direct.pdf", {type: "application/pdf"})});
      navigator.clipboard.read.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      expect(api._clipboardHandleScenePasteToolClick()).toBe(true);
      expect(api._clipboardGetScenePastePrompt()).toBeNull();
      if (reason === "blur") window.dispatchEvent(new Event("blur"));
      if (reason === "timeout") await vi.advanceTimersByTimeAsync(10001);
      finish([item]);
      await vi.advanceTimersByTimeAsync(1);
      expect(navigator.clipboard.read).toHaveBeenCalledOnce();
      expect(writes()).toEqual(reason === "immediate" ? {...none, uploads: 1, journals: 1, scene: ["Note"]} : none);
      expect(item.getType).toHaveBeenCalledTimes(reason === "immediate" ? 1 : 0);
    } finally {
      vi.useRealTimers();
    }
  });
});
