import {beforeEach, afterEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("CH02–CH06 explicit draft attachments", () => {
  let env;
  let editor;
  let button;
  let modal;
  let chat;
  let files;
  const user = {id: "player", name: "Player A"};
  const draft = "/w [Player A] Keep this private";

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    window.HTMLDialogElement.prototype.showModal = function() { this.open = true; };
    window.HTMLDialogElement.prototype.close = function() {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
    Object.assign(game.user, {can: vi.fn(() => true)});
    game.release.version = "14.371";
    game.users = new Map([[user.id, user], [game.user.id, game.user]]);
    env.settingsValues.set("core.messageMode", "public");
    env.settingsValues.set("foundry-paste-eater.verbose-logging", true);
    chat = foundry.documents.ChatMessage;
    chat.getWhisperRecipients = vi.fn(name => {
      if (name === "gm") return [game.user];
      return name === user.name ? [user] : [];
    });
    files = {
      image: new File(["x"], "token.png", {type: "image/png"}),
      video: new File(["x"], "portal.mp4", {type: "video/mp4"}),
      audio: new File(["x"], "bell.wav", {type: "audio/wav"}),
      pdf: new File(["x"], "clue.pdf", {type: "application/pdf"}),
    };
    document.querySelector("#fixtures").innerHTML = '<textarea id="chat-message"></textarea><div id="chat-controls"></div>';
    editor = document.getElementById("chat-message");
    env.api._clipboardAttachChatUploadButton(editor);
    button = document.querySelector(".foundry-paste-eater-attach");
  });

  afterEach(() => {
    delete window.HTMLDialogElement.prototype.showModal;
    delete window.HTMLDialogElement.prototype.close;
  });

  async function open(text = draft) {
    if (editor.matches("textarea")) editor.value = text;
    else editor.textContent = text;
    button.click();
    await flush();
    modal = document.querySelector(".foundry-paste-eater-draft");
  }

  function paste(files, data = {}, options = {}) {
    const event = new Event("paste", {bubbles: true, cancelable: true});
    Object.assign(event, {clipboardData: createDataTransfer({files, data}), ...options});
    modal.querySelector("input").dispatchEvent(event);
    return event;
  }

  const control = name => modal.querySelector("[name=" + name + "]");
  const send = async () => {
    control("send").click();
    await flush();
  };

  function expectNoWrites() {
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(chat.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  }

  it.each(["image", "audio", "video", "pdf"])("stages and sends one quiet public %s with literal text", async kind => {
    await open("Look <img src=x> [[[1d6]]] @UUID[Macro.1]\n& listen");
    expect(modal.textContent).toContain("Everyone");
    expect(paste([files[kind]]).defaultPrevented).toBe(true);
    expect(modal.querySelector(".attachment-preview").textContent).toContain(files[kind].name);
    expectNoWrites();
    control("send").click();
    await send();
    expect(modal.isConnected).toBe(false);
    expect(editor.value).toBe("");
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(chat.create).toHaveBeenCalledTimes(1);
    const [{content, flags}, options] = chat.create.mock.calls[0];
    expect(options).toEqual({messageMode: "public"});
    expect(content).toContain("Look &lt;img src=x&gt;");
    expect(content).toContain("<br>&amp; listen");
    expect(content).not.toMatch(/\[\[1d6\]\]|@UUID|autoplay/);
    expect(flags).toBeUndefined();
    expect(content).toContain("foundry-paste-eater-chat-message");
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledTimes(kind === "pdf" ? 1 : 0);
  });

  it("moves the existing buttons out of hidden core controls", () => {
    const controls = document.getElementById("chat-controls");
    button.parentElement.classList.remove("foundry-paste-eater-chat-buttons");
    button.parentElement.hidden = true;
    env.api._clipboardAttachChatUploadButton(editor);
    expect(button.parentElement.hidden).toBe(false);
    expect(controls.querySelectorAll(".foundry-paste-eater-attach")).toHaveLength(1);
  });

  it("shows a removable local image preview and releases the object URL", async () => {
    await open();
    paste([files.image]);
    await flush();
    expect(modal.querySelector("img").src).toMatch(/^blob:/);
    control("remove").click();
    expect(modal.querySelector("img")).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expectNoWrites();
  });

  it("keeps the file summary if the preview is unavailable", async () => {
    await open();
    URL.createObjectURL.mockImplementationOnce(() => { throw new Error("denied"); });
    paste([files.image]);
    await flush();
    expect(modal.querySelector("img")).toBeNull();
    expect(modal.textContent).toContain("token.png");
    expectNoWrites();
  });

  it("does not stage a file without upload rights", async () => {
    game.user.isGM = false;
    env.settingsValues.set("core.permissions", {});
    await open();
    paste([files.image]);
    expect(control("send").disabled).toBe(true);
    expectNoWrites();
  });

  it("uses the file input and preserves PDF privacy", async () => {
    await open();
    expect(modal.querySelector("strong").textContent).toBe(user.name);
    expect(modal.querySelector("blockquote").textContent).toBe("Keep this private");
    const picker = modal.querySelector("input");
    Object.defineProperty(picker, "files", {value: [files.pdf]});
    picker.dispatchEvent(new Event("change"));
    expectNoWrites();
    await send();
    expect(chat.create.mock.calls[0][0]).toMatchObject({whisper: [user.id], content: expect.stringContaining("Keep this private")});
    expect(game.journal.contents[0].ownership).toEqual({default: 0, [user.id]: 2, [game.user.id]: 3});
    expect(game.journal.contents[0].pages.contents).toHaveLength(1);
    expect(JSON.stringify(env.api._clipboardGetLogHistory())).not.toContain("Keep this private");
  });

  it.each(["self", "gm", "blind"])("names the %s audience before confirmation", async mode => {
    env.settingsValues.set("core.messageMode", mode);
    await open("");
    expect(modal.querySelector("strong").textContent).toContain(game.user.name);
    paste([files.audio]);
    await send();
    expect(chat.create.mock.calls[0][1]).toEqual({messageMode: mode});
  });

  it("leaves native controls, unsupported formats and removed files unsent", async () => {
    await open();
    button.click();
    await flush();
    expect(document.querySelectorAll(".foundry-paste-eater-draft")).toHaveLength(1);
    expect(paste([files.pdf], {}, {shiftKey: true}).defaultPrevented).toBe(false);
    expect(control("send").disabled).toBe(true);
    paste([files.pdf]);
    control("remove").click();
    expect(control("send").disabled).toBe(true);
    expect(modal.textContent).not.toContain(files.pdf.name);
    paste([files.image, files.pdf]);
    expect(control("send").disabled).toBe(true);
    paste([files.image], {"text/plain": "https://discord.gg/invitation"});
    expect(control("send").disabled).toBe(true);
    paste([new File(["x"], "archive.zip")]);
    expect(control("send").disabled).toBe(true);
    env.settingsValues.set("foundry-paste-eater.svg-upload-mode", "ask");
    paste([new File(["x"], "x.svg", {type: "image/svg+xml"})]);
    expect(control("send").disabled).toBe(true);
    paste([files.pdf]);
    control("cancel").click();
    expect(modal.isConnected).toBe(false);
    expect(editor.value).toBe(draft);
    expectNoWrites();
  });

  it.each(["/roll 1d20", "/w [Missing] hello", "/whisper", "/reply", "/gmystery"])("leaves %s editable", async text => {
    await open(text);
    expect(modal).toBeNull();
    expect(editor.value).toBe(text);
    expectNoWrites();
  });

  it.each(["unknown mode", "unknown user", "resolver failure", "disabled button"])("declines %s", async state => {
    if (state === "unknown mode") env.settingsValues.set("core.messageMode", "unknown");
    if (state === "unknown user") {
      env.settingsValues.set("core.messageMode", "self");
      game.users.clear();
    }
    if (state === "resolver failure") env.settingsValues.delete("core.messageMode");
    if (state === "disabled button") env.settingsValues.set("foundry-paste-eater.enable-chat-upload-button", false);
    await open("caption");
    expect(modal).toBeNull();
    expectNoWrites();
  });

  it.each(["editing", "permissions", "recipient", "mode", "detached", "role", "changed sender", "journal", "changed editor"])(
    "rechecks %s before upload", async state => {
      await open();
      paste([files.pdf]);
      if (state === "editing") editor.value = "new text";
      if (state === "permissions") env.settingsValues.set("core.permissions", {});
      if (state === "recipient") chat.getWhisperRecipients.mockReturnValue([{...user, id: "another"}]);
      if (state === "mode") env.settingsValues.set("core.messageMode", "publicroll");
      if (state === "detached") button.remove();
      if (state === "role") env.settingsValues.set("foundry-paste-eater.enable-chat-media", false);
      if (state === "changed sender") game.user.id = "another";
      if (["journal", "permissions"].includes(state)) game.user.isGM = false;
      if (state === "changed editor") editor.replaceWith(editor.cloneNode());
      await send();
      expectNoWrites();
      expect(modal.isConnected).toBe(true);
    });

  it("does not widen access on a changed private Journal or duplicate it on retry", async () => {
    await open();
    paste([files.pdf]);
    foundry.documents.JournalEntry.create.mockImplementationOnce(async data => env.createJournalEntry({...data, ownership: {default: 2}}));
    await send();
    await send();
    expect(chat.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).toHaveBeenCalledTimes(1);
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(editor.value).toBe(draft);
  });

  it("preserves the draft on a rejected upload and retries only with consent", async () => {
    await open();
    paste([files.image]);
    env.MockFilePicker.upload.mockRejectedValueOnce(new Error("private-filename"));
    await send();
    expect(chat.create).not.toHaveBeenCalled();
    expect(editor.value).toBe(draft);
    expect(modal.textContent).not.toContain("private-filename");
    await send();
    expect(chat.create).toHaveBeenCalledTimes(1);
  });

  it("keeps newer edits and stops posting after a late audience change", async () => {
    await open();
    paste([files.pdf]);
    const pending = Promise.withResolvers();
    env.MockFilePicker.upload.mockReturnValueOnce(pending.promise);
    await send();
    const event = new Event("cancel", {cancelable: true});
    modal.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    editor.value = "new text";
    paste([files.audio]);
    pending.resolve({path: "private.pdf"});
    await flush();
    expect(chat.create).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(editor.value).toBe("new text");
  });

  it("blocks retry when message creation is uncertain", async () => {
    await open();
    paste([files.image]);
    chat.create.mockResolvedValueOnce(null);
    await send();
    await send();
    expect(chat.create).toHaveBeenCalledTimes(1);
    expect(control("send").disabled).toBe(true);
    expect(modal.textContent).toContain("Delivery is uncertain");
    expect(editor.value).toBe(draft);
  });

  it.each([true, false])("resets only an unchanged ProseMirror draft after delivery (changed=%s)", async changed => {
    editor.outerHTML = '<prose-mirror id="chat-message"><div contenteditable="true"></div></prose-mirror>';
    editor = document.querySelector("[contenteditable]");
    await open();
    paste([files.image]);
    chat.create.mockImplementationOnce(async () => {
      if (changed) editor.textContent = "newer";
      return {id: "sent"};
    });
    await send();
    expect(editor.textContent).toBe(changed ? "newer" : "");
  });
});
