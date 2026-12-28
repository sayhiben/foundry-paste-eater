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

  describe("FILE15 personal data stays local", () => {
    const calendar = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nSUMMARY:Game night\r\nDTSTART:20300202T184500Z\r\n" +
      "ATTENDEE:mailto:private@example.invalid\r\nLOCATION:Secret Road\r\nATTACH:https://private.invalid/s.jpg\r\nEND:VEVENT";
    const contact = "BEGIN:VCARD\nFN:Example Sage\nEMAIL:private@example.invalid\nADR:Secret Road\nPHOTO:https://private.invalid/s.jpg\nEND:VCARD";
    const email = "From: private@example.invalid\nSubject: Private item\nContent-Type: text/plain\n\nMeet outside\nSecret Road";
    const route = '<gpx><trk><name>East trail</name><trkpt lat="11.234" lon="51.781"/></trk></gpx>';
    const privateData = /private@example|Secret Road|private.invalid|11\.234|Private item|confidential\./;
    function personalFile(extension, source, type = "") {
      const file = new File([source], "confidential." + extension, {type});
      file.text = vi.fn(async () => source);
      return file;
    }

    it.each([
      ["ics", calendar, "Game night"], ["vcf", contact, "Example Sage"], ["eml", email, "Meet outside"],
      ["gpx", route, "East trail"], ["kml", "<kml><name>East trail</name><coordinates>11.234</coordinates></kml>", "East trail"],
    ])("requires a separate confirmation of an explicit %s field", async (ext, source, value) => {
      await open();
      paste([personalFile(ext, source)]);
      await flush();
      expect(modal.textContent).not.toMatch(privateData);
      expect(modal.querySelector("textarea").value).toBe("");
      expect(control("send").disabled).toBe(true);
      modal.querySelector(".excerpt button").click();
      expect(modal.querySelector("textarea").value).toBe(value);
      await send();
      expect(modal.querySelector(".excerpt blockquote").textContent).toBe(value);
      expect(control("send").textContent).toBe("Send excerpt");
      control("send").dispatchEvent(new MouseEvent("click", {detail: 2}));
      await flush();
      expect(modal.querySelector("strong").textContent).toBe(user.name);
      expectNoWrites();
      await send();
      expect(chat.create).toHaveBeenCalledTimes(1);
      const [message] = chat.create.mock.calls[0];
      expect(message.content).toBe("<p>Keep this private</p><p>" + value + "</p>");
      expect(message.whisper).toEqual([user.id]);
      expect(JSON.stringify(env.api._clipboardGetLogHistory())).not.toMatch(privateData);
      expect(JSON.stringify(env.api._clipboardGetLogHistory())).not.toContain(value);
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expect(game.socket.emit).not.toHaveBeenCalled();
    });

    it.each([
      ["msg", "Private item"], ["kmz", "compressed"], ["eml", "Content-Type: text/html\n\n<img src='https://private.invalid'>"],
      ["vcf", "BEGIN:VCARD\nFN:https://private.invalid\nEND:VCARD"], ["gpx", "<!DOCTYPE gpx><gpx><name>Private item</name></gpx>"],
      ["ics", "x".repeat(65537)],
    ])("allows only manual text on unreadable or unsupported %s", async (ext, source) => {
      await open("");
      const file = personalFile(ext, source);
      paste([file]);
      await flush();
      if (ext === "msg" || ext === "kmz" || ext === "ics") expect(file.text).not.toHaveBeenCalled();
      expect(modal.querySelectorAll(".excerpt button")).toHaveLength(0);
      expect(modal.textContent).not.toMatch(privateData);
      const manual = modal.querySelector("textarea");
      const event = new Event("paste", {bubbles: true, cancelable: true});
      manual.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      manual.value = "x".repeat(1001);
      manual.dispatchEvent(new Event("input"));
      expect(control("send").disabled).toBe(true);
      manual.value = "<img src=x> [[1d20]]";
      manual.dispatchEvent(new Event("input"));
      await send();
      expectNoWrites();
      await send();
      expect(chat.create.mock.calls[0][0].content).toContain("&lt;img src=x&gt;");
      expect(chat.create.mock.calls[0][0].content).not.toMatch(/<img|\[\[1d20/);
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    });

    it("recognizes a structured MIME beside a PNG, even when reading fails", async () => {
      await open();
      paste([files.image], {"text/calendar": calendar, "text/html": '<img src="https://private.invalid">'});
      await flush();
      expect(modal.querySelector("textarea")).not.toBeNull();
      expect(modal.querySelector("img")).toBeNull();
      control("cancel").click();
      expect(editor.value).toBe(draft);
      expectNoWrites();
    });

    it("discards a late read and keeps subsequent files independent", async () => {
      await open();
      const pending = Promise.withResolvers();
      const file = personalFile("vcf", contact);
      file.text.mockReturnValue(pending.promise);
      paste([file]);
      control("remove").click();
      paste([files.image]);
      pending.resolve(contact);
      await flush();
      expect(modal.querySelector("textarea")).toBeNull();
      expect(modal.textContent).not.toContain("Example Sage");
      expectNoWrites();
    });

    it.each(["denied", "audience", "cancel"])("rechecks the audience and role on %s before sending text", async change => {
      await open();
      paste([personalFile("ics", calendar)]);
      await flush();
      modal.querySelector(".excerpt button").click();
      await send();
      if (change === "audience") chat.getWhisperRecipients.mockReturnValue([]);
      if (change === "denied") chat.canUserCreate = () => false;
      if (change === "cancel") control("cancel").click();
      else await send();
      expectNoWrites();
      expect(editor.value).toBe(draft);
    });

    it("does not read ordinary text for a personal record, or scan a QR image", async () => {
      const qr = new File(["qr"], "qr.png", {type: "image/png"});
      const transfer = createDataTransfer({files: [qr], data: {"text/calendar": calendar, "text/plain": "https://private.invalid"}});
      const event = {target: editor, clipboardData: transfer, preventDefault: vi.fn(), stopPropagation: vi.fn()};
      editor.focus();
      env.api._clipboardOnPaste(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(transfer.getData).not.toHaveBeenCalled();
      env.api._clipboardOnChatDrop({...event, currentTarget: editor, dataTransfer: transfer});
      expect(event.preventDefault).toHaveBeenCalledOnce();
      const search = document.createElement("input");
      search.type = "search";
      document.body.append(search);
      search.focus();
      env.api._clipboardOnPaste({...event, target: search});
      expect(transfer.getData).not.toHaveBeenCalled();
      expectNoWrites();
      await open("Contact code");
      paste([qr]);
      await send();
      expect(chat.create.mock.calls[0][0].content).toContain("Contact code");
      expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    });

    it("ignores personal file previews in both scene tools and on canvas", async () => {
      const item = {types: ["image/png", "text/vcard"], getType: vi.fn()};
      navigator.clipboard.read.mockResolvedValue([item]);
      await env.api._clipboardReadAndPasteClipboardContent();
      expect(item.getType).not.toHaveBeenCalled();
      expect(env.api._clipboardExtractTextInputFromDataTransfer(createDataTransfer({
        data: {"text/plain": "Private event", "text/calendar": calendar},
      }))).toBeNull();
      const transfer = createDataTransfer({files: [personalFile("vcf", contact)], data: {"text/plain": "https://private.invalid"}});
      const event = {clipboardData: transfer, preventDefault: vi.fn(), stopPropagation: vi.fn()};
      env.api._clipboardFocusGameRoot();
      env.api._clipboardOnPaste({...event, target: document.querySelector(".game")});
      env.api._clipboardOpenScenePastePrompt();
      const target = document.getElementById("foundry-paste-eater-scene-paste-target");
      env.api._clipboardOnScenePastePromptPaste({...event, currentTarget: target});
      expect(target.parentElement.textContent).toContain("review a text excerpt");
      env.api._clipboardCloseScenePastePrompt();
      expect(transfer.getData).not.toHaveBeenCalled();
      expect(JSON.stringify(env.api._clipboardGetLogHistory())).not.toMatch(privateData);
      expectNoWrites();
    });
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
