import {beforeEach, describe, expect, it, vi} from "vitest";

import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";
import behaviorScenarios from "../shared/behavior-scenarios.js";

const {
  NATIVE_PASTE_ROUTE_SCENARIOS,
  SCENE_PASTE_TOOL_PLAN_SCENARIOS,
} = behaviorScenarios;

describe("paste routing decision helpers", () => {
  let env;
  let api;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
  });

  describe("_clipboardResolveScenePasteToolPlan", () => {
    it.each(SCENE_PASTE_TOOL_PLAN_SCENARIOS)("$name", ({input, expected}) => {
      expect(api._clipboardResolveScenePasteToolPlan(input)).toEqual(expected);
    });
  });

  describe("WI01–03 and EX04–07 focus ownership", () => {
    it.each([
      '<input type="search">', '<input type="password">', '<input type="number">', '<input type="color">',
      '<input class="keybinding-input">', '<input name="img" readonly>', '<input name="img" disabled>',
      '<a href="#">Link</a>', '<button>Button</button>', '<textarea class="source-editor"></textarea>',
      '<div id="hotbar" tabindex="0"></div>', '<div id="camera-views" tabindex="0"></div>',
      '<div role="toolbar" tabindex="0"></div>', '<div class="window-header" tabindex="0"></div>',
    ])("keeps %s native even in a bound chat form", html => {
      const root = document.createElement("form");
      root.dataset.appid = "actor";
      root.setAttribute("data-foundry-paste-eater-chat-root", "true");
      root.innerHTML = html;
      document.body.append(root);
      globalThis.ui.windows.actor = {object: {documentName: "Actor"}};
      const target = root.firstElementChild;
      target.focus();
      const event = {target, preventDefault: vi.fn(), get clipboardData() { throw new Error("Read protected data"); }};
      api._clipboardOnPaste(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    });

    it("lets a sibling editor keep focus beside a nonmodal dialog but respects a modal", () => {
      const target = document.createElement("textarea");
      target.id = "chat-message";
      document.body.append(target);
      api._clipboardBindChatRoot(target);
      const dialog = document.createElement("dialog");
      dialog.open = true;
      document.body.append(dialog);
      target.focus();
      expect(api._clipboardResolvePasteTarget({target})).toMatchObject({target, isChatTarget: true});
      dialog.setAttribute("aria-modal", "true");
      expect(api._clipboardResolvePasteTarget({target})).toBeNull();
      dialog.append(target);
      target.focus();
      expect(api._clipboardResolvePasteTarget({target})).toMatchObject({target, isChatTarget: true});
    });

    it("defers page-root paste to composition, handled events and non-game views", () => {
      const target = document.activeElement;
      target.dispatchEvent(new Event("compositionstart", {bubbles: true}));
      expect(api._clipboardResolvePasteTarget({target})).toBeNull();
      target.dispatchEvent(new Event("compositionend", {bubbles: true}));
      expect(api._clipboardResolvePasteTarget({target})).toMatchObject({isCanvasTarget: true});
      expect(api._clipboardResolvePasteTarget({target, defaultPrevented: true})).toBeNull();
      for (const view of ["join", "setup", "stream"]) {
        globalThis.game.view = view;
        expect(api._clipboardResolvePasteTarget({target})).toBeNull();
      }
    });

    it("uses the composed path and never falls through an unrelated shadow control", () => {
      const target = document.querySelector(".game");
      const shadow = target.attachShadow({mode: "open"});
      const password = document.createElement("input");
      password.type = "password";
      shadow.append(password);
      password.focus();
      expect(api._clipboardResolvePasteTarget({target, composedPath: () => [password, shadow, target]})).toBeNull();
    });

    it("recognizes the actual chat editor from a menu event and drops a detached editor", () => {
      const root = document.createElement("form");
      root.innerHTML = '<div id="chat-message"><div contenteditable="true"></div></div>';
      document.body.append(root);
      api._clipboardBindChatRoot(root);
      const editor = root.querySelector("[contenteditable]");
      editor.focus();
      expect(api._clipboardResolvePasteTarget({target: document.body})).toMatchObject({target: editor, isChatTarget: true});
      editor.remove();
      expect(api._clipboardResolvePasteTarget({target: editor})).toBeNull();
    });

    it.each(["textarea", "div"])("keeps a secondary %s in a chat form native", async tag => {
      const root = document.createElement("form");
      root.id = "chat-form";
      root.innerHTML = '<textarea id="chat-message"></textarea>';
      const target = document.createElement(tag);
      if (tag === "div") target.setAttribute("contenteditable", "true");
      target.textContent = "unfinished";
      root.append(target);
      document.body.append(root);
      api._clipboardBindChatRoot(root);
      target.focus();
      const files = [new File(["image"], "photo.png", {type: "image/png"})];
      const event = {target, clipboardData: createDataTransfer({files}), preventDefault: vi.fn(), stopPropagation: vi.fn()};
      api._clipboardOnPaste(event);
      await flush();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(game.messages.contents).toHaveLength(0);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(target.textContent).toBe("unfinished");
    });

    it("checks the live ProseMirror draft even when a hidden textarea precedes the editor", async () => {
      const root = document.createElement("prose-mirror");
      root.id = "chat-message";
      root.innerHTML = '<textarea hidden></textarea><div class="ProseMirror" contenteditable="true">unfinished</div>';
      document.body.append(root);
      api._clipboardBindChatRoot(root);
      const target = root.querySelector(".ProseMirror");
      target.focus();
      const files = [new File(["image"], "photo.png", {type: "image/png"})];
      api._clipboardOnPaste({target, clipboardData: createDataTransfer({files}), preventDefault: vi.fn(), stopPropagation: vi.fn()});
      await flush();
      expect(api._clipboardGetChatDraft(target)).toBe("unfinished");
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(game.messages.contents).toHaveLength(0);
    });

    it.each([false, true])("routes a focused PlaylistSound sheet outside the directory (path %s)", async path => {
      const playlist = env.createPlaylist({sounds: [{path: "before.wav"}]});
      const sound = playlist.sounds.contents[0];
      const sheet = document.createElement("form");
      sheet.dataset.appid = "sound";
      sheet.tabIndex = 0;
      sheet.innerHTML = '<input name="path" value="before.wav">';
      document.body.append(sheet);
      ui.windows.sound = {document: sound, element: sheet};
      const field = sheet.querySelector("input");
      const target = path ? field : sheet;
      target.focus();
      const files = [new File(["audio"], "track.wav", {type: "audio/wav"})];
      api._clipboardOnPaste({target, clipboardData: createDataTransfer({files}), preventDefault: vi.fn(), stopPropagation: vi.fn()});
      await flush();
      if (!path) {
        expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
        env.dialogInstances[0].data.buttons.replace.callback();
        await flush();
      }
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(playlist.createEmbeddedDocuments).not.toHaveBeenCalled();
      expect(sound.update).toHaveBeenCalledTimes(path ? 0 : 1);
      expect(path ? field.value : sound.path).toContain("track-");
      expect(path ? sound.path : field.value).toBe("before.wav");
    });

    it("keeps the originating chat editor when ProseMirror focuses its paste helper", async () => {
      const frame = document.createElement("iframe");
      document.body.append(frame);
      const owner = frame.contentDocument;
      api._clipboardBindEventDocument(owner);
      const root = owner.createElement("form");
      root.innerHTML = '<div id="chat-message"><div class="ProseMirror" contenteditable="true"></div></div>';
      owner.body.append(root);
      root.setAttribute("data-foundry-paste-eater-chat-root", "true");
      const editor = root.querySelector(".ProseMirror");
      const helper = owner.createElement("div");
      helper.setAttribute("contenteditable", "true");
      editor.after(helper);
      editor.addEventListener("paste", () => helper.focus());
      const file = new File(["image"], "photo.png", {type: "image/png"});
      const paste = () => {
        const event = new frame.contentWindow.Event("paste", {bubbles: true, cancelable: true});
        Object.defineProperty(event, "clipboardData", {value: createDataTransfer({files: [file]})});
        editor.dispatchEvent(event);
        return event.defaultPrevented;
      };
      editor.focus();
      expect(paste()).toBe(true);
      await flush();
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
      expect(game.messages.contents).toHaveLength(1);
      expect(paste()).toBe(false);
      editor.focus();
      editor.addEventListener("paste", event => event.preventDefault(), {once: true});
      paste();
      await flush();
      expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    });

    it("binds a Foundry detached PDF sheet once, respects its window and releases it on close", async () => {
      env.onceHandlers.init();
      // The iframe provides a separate DOM realm. Only the Foundry hook grants ownership.
      const frame = document.createElement("iframe");
      document.body.append(frame);
      const win = frame.contentWindow;
      const owner = win.document;
      owner.body.innerHTML = '<form data-appid="page"><input name="src"></form>';
      const field = owner.querySelector("input");
      const input = vi.fn();
      field.addEventListener("input", input);
      globalThis.ui.windows.page = {object: {documentName: "JournalEntryPage", type: "pdf"}};
      field.focus();
      const blob = new File(["pdf"], "page.pdf", {type: "application/pdf"});
      function paste() {
        const event = new win.Event("paste", {bubbles: true, cancelable: true});
        Object.defineProperty(event, "clipboardData", {value: createDataTransfer({files: [blob]})});
        field.dispatchEvent(event);
        return event.defaultPrevented;
      }
      expect(paste()).toBe(false);
      env.onHandlers.openDetachedWindow("sheet", win);
      env.onHandlers.openDetachedWindow("sheet", win);
      expect(paste()).toBe(true);
      await flush();
      expect(input).toHaveBeenCalledOnce();
      expect(field.value).toContain(".pdf");
      expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
      expect(globalThis.game.messages.contents).toHaveLength(0);
      const captured = api._clipboardGetFocusedPdfFieldTarget(field);
      document.body.append(owner.querySelector("form"));
      expect(api._clipboardPopulatePdfFieldTarget(captured, "moved.pdf")).toBe(false);
      owner.body.append(field.closest("form"));
      field.focus();
      env.onHandlers.closeDetachedWindow("sheet", win);
      expect(paste()).toBe(false);
    });
  });

  describe("_clipboardResolveNativePasteRoute", () => {
    it.each(NATIVE_PASTE_ROUTE_SCENARIOS)("$name", ({input, expected}) => {
      expect(api._clipboardResolveNativePasteRoute(input)).toEqual({route: expected});
    });
  });
});
