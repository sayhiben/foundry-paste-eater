import {beforeEach, describe, expect, it, vi} from "vitest";

import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush, setInputClickBehavior} from "./spec-helpers.js";

describe("chat attachment privacy", () => {
  let env;
  let api;
  let editor;
  let controls;
  let confirmSend;
  let chat;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    env.settingsValues.set("foundry-paste-eater.verbose-logging", true);
    env.settingsValues.set("core.messageMode", "public");
    game.release.version = game.version = "14.371";
    Object.assign(game.user, {name: "Author", isGM: false, role: 1, can: vi.fn(() => true)});
    const users = [
      game.user,
      {id: "user-2", name: "A", isGM: false},
      {id: "user-3", name: "B", isGM: false},
      {id: "user-4", name: "Game Master", isGM: true},
    ];
    game.users = {
      contents: users,
      get: id => users.find(user => user.id === id),
      filter: predicate => users.filter(predicate),
    };
    chat = foundry.documents.ChatMessage;
    chat.getWhisperRecipients = vi.fn(name => {
      if (name.toLowerCase() === "gm") return users.filter(user => user.isGM);
      if (name.toLowerCase() === "players") return users.filter(user => !user.isGM);
      return users.filter(user => user.name === name);
    });
    confirmSend = vi.fn().mockResolvedValue(true);
    foundry.applications.api = {DialogV2: {confirm: confirmSend}};

    document.querySelector("#fixtures").innerHTML = `
      <prose-mirror id="chat-message"><div contenteditable="true"></div></prose-mirror>
      <div id="chat-controls"></div>`;
    editor = document.querySelector("#chat-message [contenteditable]");
    Object.defineProperty(editor, "isContentEditable", {configurable: true, value: true});
    controls = document.querySelector("#chat-controls");
    api._clipboardOnRenderChatInput(ui.chat, {input: editor.parentElement, controls});
  });

  function paste(transfer, target = editor) {
    target.tabIndex = 0;
    target.focus();
    const event = {target, clipboardData: createDataTransfer(transfer), preventDefault: vi.fn(), stopPropagation: vi.fn()};
    api._clipboardOnPaste(event);
    return event;
  }

  it.each(["https://drive.google.com/file/d/secret", "https://calendar.google.com/calendar/event.png",
    "https://discord.gg/invite", "https://public.example/story", "https://example.org/a.pdf?sig=private-query",
    "https://example.org/song.wav?key=private-query", "https://example.org/photo.png?token=private-query",
  ])("URL12 and URL13 leave %s editable without any request", async url => {
    paste({data: {"text/plain": url}});
    await flush();
    expect(editor.textContent).toContain(url);
    expectNoPublication();
    expect(confirmSend).not.toHaveBeenCalled();
    expect(JSON.stringify(api._clipboardGetLogHistory())).not.toContain("private-query");
  });

  it.each([
    "www.reddit.com/comments/thread/id/comment", "redd.it/short", "reddit.com/gallery/12",
    "v.redd.it/clip/DASH_720.mp4", "i.redd.it/photo.png", "x.com/me/status/23",
    "bsky.app/profile/author/post/id", "independent.example/@author/42",
    "social.example/users/name/statuses/42", "threads.net/@me/post/id",
    "www.facebook.com/posts/id", "instagram.com/reel/example", "www.tiktok.com/@x/video/42",
    "pin.it/short", "www.linkedin.com/posts/123", "workspace.slack.com/archives/12",
    "cdn.discordapp.com/attachments/file.png", "discord.com/channels/12/42",
  ])("URL06 URL07 preserve %s over public previews even on approved hosts", async path => {
    const url = "https://" + path;
    env.settingsValues.set("foundry-paste-eater.public-link-checks", "approved");
    env.settingsValues.set("foundry-paste-eater.public-link-hosts", new URL(url).hostname);
    paste({data: {"text/plain": url, "text/html": '<a href="' + url + '"><img src="https://example.org/image.png"></a>'}, files: [image()]});
    await flush();
    expect(editor.textContent).toBe(url);
    expectNoPublication();
    expect(confirmSend).not.toHaveBeenCalled();
  });

  it("keeps HTML-only post links, defers captions and never publishes a companion image on canvas", async () => {
    const url = "https://reddit.com/gallery/42";
    const html = '<a href="' + url + '"><img src="https://example.org/1.png"></a>';
    paste({data: {"text/html": html}, files: [image()]});
    await flush();
    expect(editor.textContent).toBe(url);
    editor.textContent = "/w A ";
    expect(paste({data: {"text/plain": url}}).preventDefault).not.toHaveBeenCalled();
    editor.textContent = "";
    expect(paste({data: {"text/plain": "See " + url, "text/html": html}}).preventDefault).not.toHaveBeenCalled();
    const gameRoot = document.querySelector(".game");
    expect(paste({data: {"text/uri-list": "# comment\n" + url}, files: [image()]}, gameRoot).preventDefault).not.toHaveBeenCalled();
    await flush();
    expectNoPublication();
  });

  it.each([
    "youtube.com/watch?v=abc123&t=2m12s&list=test", "youtu.be/abc?t=49", "www.youtube.com/shorts/abc",
    "www.youtube.com/live/abc", "www.youtube-nocookie.com/embed/xyz", "vimeo.com/42", "player.twitch.tv/abc",
    "music.apple.com/album/song", "open.spotify.com/track/abc", "soundcloud.com/artist/track",
    "podcast.example/feed/rss", "podcast.example/show.atom", "media.example/stream.m3u8", "media.example/file.mpd",
    "media.example/radio.pls", "archive.org/details/show", "sketchfab.com/models/example",
    "www.google.com/maps/place/example", "example.org/tiles/{z}/{x}/{y}.png",
  ])("URL08 URL09 URL14 keep the original player or feed %s", async path => {
    const url = "https://" + path;
    env.settingsValues.set("foundry-paste-eater.public-link-checks", "ask");
    paste({data: {"text/plain": url, "text/html": '<a href="' + url + '"><img src="https://example.org/poster.png"></a>'}});
    await flush();
    expect(editor.textContent).toBe(url);
    expectNoPublication();
    expect(confirmSend).not.toHaveBeenCalled();
  });

  it.each(["giphy.com/search/cats", "gph.is/abc", "media4.giphy.com/media/42/giphy.gif",
    "tenor.com/view/removed-123", "tenor.com/search/test", "media.tenor.com/key/sticker.webp", "tenor.co/abc",
  ])("URL05 protects %s even with an accompanying file or an approved host", async path => {
    const url = "https://" + path;
    env.settingsValues.set("foundry-paste-eater.public-link-checks", "approved");
    env.settingsValues.set("foundry-paste-eater.public-link-hosts", new URL(url).hostname);
    const transfer = {data: {"text/plain": url, "text/html": '<img src="https://example.org/sample.png">'}, files: [image()]};
    paste(transfer);
    await flush();
    expect(editor.textContent).toBe(url);
    editor.textContent = "/w A ";
    expect(paste(transfer).preventDefault).not.toHaveBeenCalled();
    expect(paste(transfer, document.querySelector(".game")).preventDefault).not.toHaveBeenCalled();
    expectNoPublication();
  });

  it.each(["consent", "private", "switch", "reduced", "native", "expired"])("URL05 gates a single transient reaction (%s)", async mode => {
    const id = "abcXYZ123";
    const url = "https://giphy.com/stickers/cats-" + id;
    const media = "https://media.giphy.com/key.gif?t=1";
    const getById = vi.fn().mockResolvedValue(mode === "expired" ? null : {id, images: {fixed_height: {url: media}}});
    game.modules.set("test-gifs", {active: true, api: {giphy: {mark: "logo.png", compliant: true, getById}}});
    const rules = {giphy: "test-gifs", chat: mode === "native" ? "native" : "normal"};
    env.settingsValues.set("foundry-paste-eater.paste-rules", JSON.stringify(rules));
    if (mode === "private") env.settingsValues.set("core.messageMode", "gm");
    vi.stubGlobal("matchMedia", () => ({matches: mode === "reduced"}));
    try {
      const e = paste({data: {"text/plain": url}});
      await flush();
      const dialog = document.querySelector('[aria-label="GIPHY reaction"]');
      expect(getById).not.toHaveBeenCalled();
      if (mode === "native") expect(e.preventDefault).not.toHaveBeenCalled();
      else expect(editor.textContent).toBe(url);
      if (["native", "private", "reduced"].includes(mode)) expect(dialog).toBeNull();
      else {
        if (mode === "switch") env.settingsValues.set("core.messageMode", "gm");
        dialog.querySelector("button").click();
        await flush();
        expect(getById).toHaveBeenCalledTimes(mode === "switch" ? 0 : 1);
        if (mode === "consent") {
          expect(dialog.querySelector('img[alt="GIPHY reaction"]').getAttribute("src")).toBe(media);
          editor.dispatchEvent(new Event("input"));
        }
        expect(dialog.isConnected).toBe(false);
      }
      expectNoPublication();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("URL05 keeps separately supplied GIF files on the local chat route", async () => {
    paste({files: [new File(["gif"], "sample.gif", {type: "image/gif"})]});
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledTimes(1);
    expect(chat.create).toHaveBeenCalledTimes(1);
  });

  it("keeps the original invitation instead of its public thumbnail", async () => {
    const url = "https://discord.gg/secret-code";
    paste({data: {"text/plain": url, "text/html": '<a href="' + url + '"><img src="https://example.org/a.png"></a>'}, files: [image()]});
    await flush();
    expectNoPublication();
    expect(editor.textContent).toBe(url);
    expect(JSON.stringify(api._clipboardGetLogHistory())).not.toContain("secret-code");
  });

  it.each(["gm", "blind", "self"])("CH03 never resolves links for %s audiences", async mode => {
    env.settingsValues.set("core.messageMode", mode);
    const url = "https://public.example/asset.png";
    paste({data: {"text/plain": url}});
    await flush();
    expect(editor.textContent).toContain(url);
    expectNoPublication();
  });

  it.each(["cancel", "change", "allow", "unlisted", "approved"])("checks only eligible public hosts (%s)", async decision => {
    const url = "https://public.example/story";
    const listed = ["unlisted", "approved"].includes(decision);
    env.settingsValues.set("foundry-paste-eater.public-link-checks", listed ? "approved" : "ask");
    env.settingsValues.set("foundry-paste-eater.public-link-hosts", decision === "approved" ? "example.org, PUBLIC.EXAMPLE" : "example");
    confirmSend.mockImplementation(async ({render}) => {
      const dialog = new EventTarget();
      render(null, dialog);
      editor.blur();
      dialog.dispatchEvent(new Event("close"));
      if (decision === "change") env.settingsValues.set("core.messageMode", "gm");
      return decision !== "cancel";
    });
    globalThis.fetch.mockRejectedValue(new TypeError("offline"));
    paste({data: {"text/plain": url}});
    await flush();
    expect(confirmSend).toHaveBeenCalledTimes(listed ? 0 : 1);
    expect(globalThis.fetch).toHaveBeenCalledTimes(["approved", "allow"].includes(decision) ? 1 : 0);
    expect(editor.textContent).toContain(url);
    expect(chat.create).not.toHaveBeenCalled();
  });

  it("aborts a pending public file check when editing starts", async () => {
    const pending = Promise.withResolvers();
    globalThis.fetch.mockReturnValueOnce(pending.promise);
    paste({data: {"text/plain": "https://public.example/photo.png"}});
    await flush();
    editor.textContent = "keep me";
    editor.dispatchEvent(new Event("input"));
    expect(globalThis.fetch.mock.calls[0][1].signal.aborted).toBe(true);
    pending.reject(new Error("canceled"));
    await flush();
    expect(editor.textContent).toBe("keep me");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(chat.create).not.toHaveBeenCalled();
  });

  function image() {
    return new File(["image"], "attachment.png", {type: "image/png"});
  }

  function expectNoPublication() {
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.JournalEntry.create).not.toHaveBeenCalled();
    expect(chat.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  }

  function expectWhisper(ids) {
    expect(chat.create).toHaveBeenCalledTimes(1);
    const [message, options] = chat.create.mock.calls[0];
    expect(message.whisper).toEqual(ids);
    expect(message).not.toHaveProperty("speaker");
    expect(options?.messageMode).toBeUndefined();
    expect(options?.rollMode).toBeUndefined();
    return message;
  }

  it("uses the live ProseMirror content even when paste originates from separate controls", () => {
    editor.parentElement.value = "stale draft";
    editor.innerHTML = "<p><br></p>";
    expect(api._clipboardGetChatDraft(controls)).toBe("");
    editor.innerHTML = '<p><img src="handout.png"></p>';
    expect(api._clipboardGetChatDraft(controls)).toBeTruthy();
    editor.innerHTML = "<p>/w&nbsp;A message</p>";
    expect(api._clipboardGetChatDraft(controls)).toBe("/w A message");
  });

  it.each([
    ["/w [A, B] hold on", ["user-2", "user-3"]],
    ["/w [A, A] hold on", ["user-2"]],
    ["/whisper [Game Master] secret", ["user-4"]],
    ["/gm secret", ["user-4"]],
    ["/players secret", ["user-1", "user-2", "user-3"]],
  ])("resolves the exact Foundry recipients of %s", async (draft, ids) => {
    const users = await api._clipboardResolveWhisperRecipients(draft);
    expect(users.map(user => user.id)).toEqual(ids);
  });

  it("uses Foundry's active reply audience without executing the draft", async () => {
    const handler = vi.fn((_command, _match, data) => { data.whisper = ["user-2", "user-3"]; });
    ui.chat.constructor = {parse: vi.fn(() => ["reply", ["/reply ", "/reply ", ""], handler])};
    const users = await api._clipboardResolveWhisperRecipients("/reply unsent");
    expect(users.map(user => user.id)).toEqual(["user-2", "user-3"]);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(ui.chat.constructor.parse).toHaveBeenCalledWith(expect.not.stringContaining("unsent"));
    expectNoPublication();
  });

  it("rejects an unexpected reply handler or a recipient who no longer exists", async () => {
    const handler = vi.fn((_command, _match, data) => { data.whisper = ["removed"]; });
    ui.chat.constructor = {parse: vi.fn()
      .mockReturnValueOnce(["macro", [], handler])
      .mockReturnValueOnce(["reply", [], handler])};
    await expect(api._clipboardResolveWhisperRecipients("/reply draft")).resolves.toEqual([]);
    expect(handler).not.toHaveBeenCalled();
    await expect(api._clipboardResolveWhisperRecipients("/reply draft")).resolves.toEqual([]);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it.each(["/reply unsent", "/w", "/whisper nobody", "/w [A, nobody] secret", "/w [A, B", "/unknown secret"])(
    "stops before uploading on a missing or invalid audience in %s",
    async draft => {
      editor.textContent = draft;
      paste({files: [image()]});
      await flush();
      expectNoPublication();
      expect(confirmSend).not.toHaveBeenCalled();
      expect(editor.textContent).toBe(draft);
    }
  );

  it("requires whisper permission for players and allows a GM-only whisper", async () => {
    game.user.can.mockImplementation(permission => permission !== "MESSAGE_WHISPER");
    editor.textContent = "/w A secret";
    paste({files: [image()]});
    await flush();
    expect(game.user.can).toHaveBeenCalledWith("MESSAGE_WHISPER");
    expectNoPublication();
    await expect(api._clipboardResolveWhisperRecipients("/gm secret")).resolves.toEqual([game.users.get("user-4")]);
  });

  it("posts a confirmed image to the named recipients while leaving the pending text unsent", async () => {
    editor.innerHTML = "<p>/w [A, B] <em>unfinished note</em></p>";
    const draft = editor.innerHTML;
    const event = paste({files: [image()]});
    await flush();
    expect(event.preventDefault).toHaveBeenCalled();
    expect(confirmSend).toHaveBeenCalledTimes(1);
    expect(confirmSend.mock.calls[0][0].content).toContain("A, B");
    expect(confirmSend.mock.calls[0][0].content).not.toContain("unfinished note");
    const message = expectWhisper(["user-2", "user-3"]);
    expect(message.content).toContain("<img");
    expect(message.content).not.toContain("unfinished note");
    expect(editor.innerHTML).toBe(draft);
  });

  it("rejects an empty explicit audience even if a caller skips confirmation", async () => {
    await expect(api._clipboardCreateChatMessage("pasted_images/clue.png", {whisper: []})).rejects.toThrow();
    expectNoPublication();
  });

  it.each(["visible", "isContentVisible"])("excludes chat audio from playback and audit when %s is false", property => {
    game.user.isGM = true;
    const message = {
      id: "private-audio",
      timestamp: Date.now(),
      flags: {"foundry-paste-eater": {playOnceNow: true}},
      sound: "pasted_images/audio/secret.mp3",
    };
    game.messages.contents.push(message);
    expect(api._clipboardShouldAutoplayChatAudio(message)).toBe(true);
    expect(api._clipboardCollectMediaAuditReport().summary.referenceCount).toBe(1);
    message[property] = false;
    expect(api._clipboardShouldAutoplayChatAudio(message)).toBe(false);
    expect(api._clipboardCollectMediaAuditReport().summary.referenceCount).toBe(0);
  });

  it.each([false, null])("cancels a private file paste when confirmation returns %s", async choice => {
    confirmSend.mockResolvedValue(choice);
    const draft = "/w A unfinished";
    editor.textContent = draft;
    paste({files: [image()]});
    await flush();
    expect(confirmSend).toHaveBeenCalledTimes(1);
    expectNoPublication();
    expect(editor.textContent).toBe(draft);
  });

  it("blocks a file paste into an unfinished public draft", async () => {
    editor.textContent = "unfinished";
    paste({files: [image()]});
    await flush();
    expect(confirmSend).not.toHaveBeenCalled();
    expectNoPublication();
    expect(editor.textContent).toBe("unfinished");
  });

  it("waits for a rebuilding ProseMirror editor before treating the draft as empty", async () => {
    const container = editor.parentElement;
    editor.remove();
    paste({files: [image()]}, container);
    await flush();
    expectNoPublication();
    expect(ui.notifications.warn).toHaveBeenCalledWith(expect.stringContaining("finish loading"));
  });

  it("cancels private audio before upload when the playback prompt is dismissed", async () => {
    editor.textContent = "/gm a clue";
    paste({files: [new File(["sound"], "clue.mp3", {type: "audio/mpeg"})]});
    await flush();
    env.dialogInstances.at(-1).data.close();
    await flush();
    expectNoPublication();
  });

  it("keeps private error details local even when later errors are relayed to GMs", async () => {
    const sensitivePath = "pasted_images/chat/unrevealed-clue.png";
    env.MockFilePicker.upload.mockRejectedValueOnce(new Error(sensitivePath));
    editor.textContent = "/w A unfinished";
    paste({files: [image()]});
    await flush();
    expect(chat.create).not.toHaveBeenCalled();
    const relay = game.socket.emit.mock.calls.at(-1)[1].report;
    expect(relay.summary).toContain("Private chat media");
    expect(JSON.stringify(relay)).not.toContain(sensitivePath);
    const local = api._clipboardReportError(new Error("unrelated"), {autoDownload: false});
    expect(JSON.stringify(local.logs)).toContain(sensitivePath);
    const other = game.socket.emit.mock.calls.at(-1)[1].report;
    expect(other.summary).toBe("unrelated");
    expect(JSON.stringify(other)).not.toContain(sensitivePath);
  });

  it.each([".png", ".pdf", ".mp3"])("leaves %s links for native insertion in a legacy textarea draft", async ext => {
    const textarea = document.createElement("textarea");
    textarea.id = "chat-message";
    editor.parentElement.replaceWith(textarea);
    api._clipboardBindChatRoot(textarea);
    const draft = "/w A see ";
    textarea.value = draft;
    const url = "https://example.com/media" + ext;
    const event = paste({data: {"text/plain": url}}, textarea);
    await flush();
    expectNoPublication();
    expect(confirmSend).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    expect(textarea.value).toBe(draft);
  });

  it("URL05 cancels a companion image drop while leaving ordinary link drops native", () => {
    const data = {"text/plain": "https://tenor.com/view/test"};
    const event = {currentTarget: controls, target: controls, dataTransfer: createDataTransfer({data}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()};
    api._clipboardOnChatDrop(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    event.dataTransfer = createDataTransfer({data, files: [image()]});
    api._clipboardOnChatDrop(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expectNoPublication();
  });

  it("limits dropped PDF journal access to the sender and confirmed recipients", async () => {
    editor.textContent = "/whisper B the clue";
    const pdf = new File(["pdf"], "private.pdf", {type: "application/pdf"});
    api._clipboardOnChatDrop({
      currentTarget: controls,
      target: controls,
      dataTransfer: createDataTransfer({files: [pdf]}),
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    });
    await flush();
    expect(confirmSend).toHaveBeenCalledTimes(1);
    expectWhisper(["user-3"]);
    expect(foundry.documents.JournalEntry.create.mock.calls[0][0].ownership).toEqual({
      default: 0, "user-1": 3, "user-3": 2,
    });
    expect(editor.textContent).toBe("/whisper B the clue");
  });

  it("uses the active whisper for audio selected with the chat upload button", async () => {
    editor.textContent = "/gm sound cue";
    const restoreClick = setInputClickBehavior(input => {
      const audio = new File(["sound"], "cue.mp3", {type: "audio/mpeg"});
      Object.defineProperty(input, "files", {configurable: true, value: [audio]});
      input.dispatchEvent(new Event("change"));
    });
    try {
      controls.querySelector(".foundry-paste-eater-chat-upload").click();
      await flush();
      expect(confirmSend).toHaveBeenCalledTimes(1);
      env.dialogInstances.at(-1).data.buttons.card.callback();
      await flush();
      expect(expectWhisper(["user-4"]).content).toContain("<audio");
      expect(editor.textContent).toBe("/gm sound cue");
    } finally {
      restoreClick();
    }
  });

  it.each(["self", "gm"])("retains the selected %s mode if switched to public during upload", async mode => {
    env.settingsValues.set("core.messageMode", mode);
    env.MockFilePicker.upload.mockImplementationOnce(async () => {
      env.settingsValues.set("core.messageMode", "public");
      return {path: "pasted_images/attachment.png"};
    });
    paste({files: [image()]});
    await flush();
    expect(chat.create).toHaveBeenCalledTimes(1);
    const [message, options] = chat.create.mock.calls[0];
    expect(options?.messageMode).toBe(mode);
    expect(message.content).toContain("<img");
  });

  it.each([
    ["14.371", "gm", "gmroll", ["user-4"]],
    ["14.371", "self", "selfroll", ["user-1"]],
    ["14.371", "blind", "blindroll", ["user-4"]],
    ["14.371", "public", "publicroll", null],
    ["13.351", "gm", "gmroll", ["user-4"]],
    ["13.351", "self", "selfroll", ["user-1"]],
    ["13.351", "blind", "blindroll", ["user-4"]],
  ])("preserves %s %s PDF visibility with a legacy %s setting", (version, mode, rollMode, readers) => {
    game.release.version = game.version = version;
    env.settingsValues.delete("core.messageMode");
    env.settingsValues.set("core.rollMode", rollMode);
    const audience = api._clipboardGetChatAudience();
    expect(audience.options).toEqual(version.startsWith("14") ? {messageMode: mode} : {rollMode});
    expect(api._clipboardGetChatJournalReaders(audience)).toEqual(readers);
  });
});
