import {describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("URL01 linked prose (WI04, CH02, ED01, CA05)", () => {
  const link = "https://example.org/map.png?v=1#north";
  const text = "Read page 2\n1. " + link + "\n2. @UUID[Actor.example]";
  const data = {
    "text/plain": text,
    "text/html": '<p>Read page 2<br><a href="' + link + '">map</a></p>',
    "text/uri-list": "# first\r\n" + link,
  };

  it.each(["map.png", "rules.pdf", "voice.ogg"])("keeps prose around %s in chat and editors", async name => {
    const env = loadRuntime();
    for (const chat of [false, true]) {
      const target = document.createElement("textarea");
      if (chat) target.dataset.foundryPasteEaterChatRoot = "true";
      target.value = "draft";
      document.body.append(target);
      target.focus();
      const values = Object.entries(data).map(([key, value]) => [key, value.replace("map.png", name)]);
      const clipboardData = createDataTransfer({data: Object.fromEntries(chat ? values : values.reverse())});
      const event = {target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()};
      env.api._clipboardOnPaste(event);
      await flush();
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(target.value).toBe("draft");
      expect(env.api._clipboardExtractTextInputFromDataTransfer(clipboardData).text).toBe(text.replace("map.png", name));
    }
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(globalThis.foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(globalThis.canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });

  it.each([true, false])("uses the text switch for captioned artwork (enabled %s)", async enabled => {
    const env = loadRuntime();
    env.settingsValues.set("foundry-paste-eater.canvas-text-paste-mode", enabled ? "scene-notes" : "disabled");
    const files = [new File(["png"], "map.png", {type: "image/png"})];
    const target = document.querySelector(".game");
    const clipboardData = createDataTransfer({files, data: {...data, "text/html": '<img src="' + link + '">caption'}});
    env.api._clipboardOnPaste({target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()});
    await flush();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(env.journalEntries.size).toBe(enabled ? 1 : 0);
    if (enabled) expect([...env.journalEntries.values()][0].pages.contents[0].text.content)
      .toBe("<p>" + text.replaceAll("\n", "<br>") + "</p>");
  });

  const article = "https://example.org/article";
  const pdf = "https://example.org/rules.pdf";
  const citation = '<a href="' + article + '">' + article + '</a>';
  it.each([
    ["linked caption", {
      "text/html": '<figure><img src="' + link + '"><figcaption>' + citation + '</figcaption></figure>',
      "text/plain": article,
    }, article],
    ["separate citation", {
      "text/html": '<img src="' + link + '">' + citation,
      "text/plain": article,
    }, article],
    ["numbered PDF link", {
      "text/html": '<ol start="3"><li><a href="' + pdf + '">' + pdf + '</a></li></ol>',
    }, "3. " + pdf],
    ["partial HTML and multiple URIs", {
      "text/uri-list": "# first\r\n" + article + "\r\n" + link + "\r\n" + article,
      "text/html": citation,
      "text/plain": article,
    }, article + "<br>" + link],
  ])("leaves %s in chat and writes its full text to one canvas Note", async (_name, values, expected) => {
    const env = loadRuntime();
    const editor = document.createElement("textarea");
    editor.id = "chat-message";
    editor.dataset.foundryPasteEaterChatRoot = "true";
    document.body.append(editor);
    const paste = async target => {
      target.focus();
      const clipboardData = createDataTransfer({data: values});
      const event = {target, clipboardData, preventDefault: vi.fn(), stopPropagation: vi.fn()};
      env.api._clipboardOnPaste(event);
      await flush();
      return event;
    };
    const chat = await paste(editor);
    expect(chat.preventDefault).not.toHaveBeenCalled();
    expect(env.journalEntries.size).toBe(0);
    await paste(document.querySelector(".game"));
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).toHaveBeenCalledOnce();
    expect(env.journalEntries.size).toBe(1);
    expect([...env.journalEntries.values()][0].pages.contents[0].text.content).toBe("<p>" + expected + "</p>");
  });

  it("keeps labels, numbered lists and multiple URLs but recognizes a single linked image", () => {
    const {api} = loadRuntime();
    const html = '<ol start="3"><li><a href="https://example.org/a.pdf">Rules</a></li></ol>';
    expect(api._clipboardExtractPdfInputFromValues({html})).toBeNull();
    expect(api._clipboardExtractTextInputFromValues({html}).text).toBe("3. Rules");
    const uriList = "# note\n" + link + "\nhttps://example.org/b.ogg";
    expect(api._clipboardExtractAudioInputFromValues({uriList})).toBeNull();
    expect(api._clipboardExtractTextInputFromValues({uriList}).text).toBe(link + "\nhttps://example.org/b.ogg");
    const image = '<a href="https://example.org/"><img src="' + link + '"></a>';
    expect(api._clipboardExtractImageInputFromValues({html: image, uriList: "https://example.org/"}).url).toBe(link);
    expect(api._clipboardExtractImageInputFromValues({html: image, uriList: "https://example.org/", plainText: link}).url).toBe(link);
    expect(api._clipboardExtractImageInputFromValues({plainText: link}).url).toBe(link);
  });
});
