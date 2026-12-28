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
    env = loadRuntime();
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

    it("defers page-root paste to modals, composition, handled events and non-game views", () => {
      const target = document.activeElement;
      const dialog = document.createElement("dialog");
      dialog.open = true;
      document.body.append(dialog);
      expect(api._clipboardResolvePasteTarget({target})).toBeNull();
      dialog.remove();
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
