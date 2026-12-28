import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {createDataTransfer, flush} from "./spec-helpers.js";

describe("WI04 FILE18 transfer access", () => {
  let env;
  let chat;

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    chat = document.createElement("textarea");
    chat.id = "chat-message";
    document.body.append(chat);
    env.api._clipboardBindChatRoot(chat);
    chat.focus();
  });

  function paste(transfer) {
    env.api._clipboardOnPaste({
      target: chat, clipboardData: transfer, preventDefault: vi.fn(), stopPropagation: vi.fn(),
    });
  }

  function expectNoWrites() {
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  }

  it.each(["text/plain", "text/uri-list"])("protects the remaining share link when %s is denied", async denied => {
    const url = "https://drive.google.com/file/d/example";
    const data = {"text/plain": url, "text/uri-list": url, "text/html": '<img src="https://example.org/thumbnail.png">'};
    const transfer = createDataTransfer({data, files: [new File(["thumb"], "image.png", {type: "image/png"})]});
    transfer.getData.mockImplementation(type => {
      if (type === denied) throw new DOMException("Denied", "NotAllowedError");
      return data[type];
    });
    paste(transfer);
    await flush();
    expect(chat.value).toBe(url);
    expectNoWrites();
  });

  it("does not promote the HTML preview of an unreadable source", async () => {
    const data = {"text/plain": "", "text/html": '<img src="https://example.org/thumbnail.png">'};
    const transfer = createDataTransfer({data});
    transfer.getData.mockImplementation(type => {
      if (type === "text/plain") throw new DOMException("Denied", "NotAllowedError");
      return data[type];
    });
    paste(transfer);
    await flush();
    expectNoWrites();
  });

  it("accepts a readable item without a FileList and preserves an unfinished draft", async () => {
    const file = new File(["bytes"], "handout.pdf", {type: "application/pdf"});
    const transfer = createDataTransfer({items: [{kind: "file", type: file.type, getAsFile: () => file}]});
    transfer.types.push("Files");
    transfer.getData.mockImplementation(() => { throw new DOMException("Denied", "NotAllowedError"); });
    expect(env.api._clipboardExtractPdfInputFromDataTransfer(transfer)).toEqual({blob: file});
    chat.value = "unfinished";
    paste(transfer);
    await flush();
    expect(chat.value).toBe("unfinished");
    expectNoWrites();
    chat.value = "";
    paste(transfer);
    await flush();
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
    expect(foundry.documents.ChatMessage.create).toHaveBeenCalledOnce();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
  });
});
