import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {downloadFixture} from "./download-fixtures.js";
import {createDataTransfer, flush, withMockVideo} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const me = "foundry-paste-eater";
const link = "https://gazette.example/news/morning";
const html = [
  "<title>Fallback title</title>",
  '<link rel="canonical" href="https://unrelated.example/">',
  '<meta property="og:title" content="رصد القمر">',
  '<meta property="og:site_name" content="Waterfront Gazette">',
  '<meta property="og:description" content="A night on the water.">',
  '<meta property="article:published_time" content="2026-09-18T12:00:00Z">',
  '<meta property="article:modified_time" content="2026-11-19T13:00:00Z">',
  '<meta property="og:image" content="/pixel.png"><meta property="og:image:width" content="1">',
  '<meta property="og:image:height" content="1"><meta property="og:image:alt" content="Tracking image">',
  '<meta property="og:image" content="../pier"><meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="360"><meta property="og:image:height" content="240">',
  '<meta property="og:image:alt" content="The pier"><meta property="og:video" content="https://ads.example/ad.mp4">',
  '<body><img src="https://ads.example/tag.png"><video poster="/poster.png"></video>',
  '<iframe src="https://ads.example/tracker"></iframe><article>Original story text</article>',
].join("");
const review = ".foundry-paste-eater-source-review";

describe("URL03 URL04 source metadata", () => {
  let parse;
  beforeEach(() => {
    loadRuntime();
    parse = require("../../src/paste/chat-article.js").parseArticle;
  });

  it("uses the original host, ordered groups and the published date only", () => {
    const result = parse(html, link);
    expect(result.card).toEqual({title: "رصد القمر", publisher: "Waterfront Gazette",
      description: "A night on the water.", published: "2026-09-18"});
    expect(result.thumbnail).toEqual({url: "https://gazette.example/pier", alt: "The pier",
      width: 360, height: 240, type: "image/jpeg"});
    expect(parse(html.replace("../pier", "https://ads.example/ad.jpg"), link).thumbnail).toBeNull();
    expect(parse(html.replace("../pier", "https://["), link).thumbnail).toBeNull();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("keeps dimensions and alt text within their own Open Graph media group", () => {
    const first = '<title>Harbor</title><meta property="og:image" content="/one.jpg">' +
      '<meta property="og:image:width" content="420">';
    const height = '<meta property="og:image:height" content="320">';
    for (const separator of ['<meta property="og:video" content="/poster.mp4">', '<meta property="og:image" content="">']) {
      expect(parse(first + separator + height, link).thumbnail).toBeNull();
    }
    const secure = '<meta property="og:image:secure_url" content="/preview.jpg">' +
      '<meta property="og:image:width" content="999"><meta property="og:image:alt" content="Pier">';
    expect(parse(first + secure + height, link).thumbnail).toEqual({
      url: "https://gazette.example/preview.jpg", width: 420, height: 320, type: "", alt: "Pier",
    });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("falls back to social metadata, Article JSON-LD or a bounded title, without body text or HTML", () => {
    const article = {"@type": "NewsArticle", headline: "East Pier", publisher: {name: "Beacon"},
      datePublished: "2026-12-20", articleBody: "Do not share", image: {url: "/dawn.jpg", width: 300, height: 180}};
    const ld = '<script type="application/ld+json">' + JSON.stringify({"@graph": [article]}) + "</script>";
    const social = '<meta name="twitter:title" content="Social title">';
    expect(parse(social + ld, link).card.title).toBe("Social title");
    expect(parse(ld, link)).toMatchObject({card: {title: "East Pier", publisher: "Beacon", published: "2026-12-20"},
      thumbnail: {url: "https://gazette.example/dawn.jpg"}});
    const result = parse('<meta property="og:title" content="&lt;img src=x&gt;">' +
      '<script type="application/ld+json">bad json</script><title>' + "a".repeat(200) + "</title>", link);
    expect(result.card.title).toHaveLength(120);
    expect(parse("<article>Nothing else</article>", link)).toBeNull();
    expect(parse(html, link + "?token=secret")).toBeNull();
  });

  it("rejects access restrictions and oversized structures", () => {
    for (const tag of ['<meta name="robots" content="nosnippet">', '<meta property="article:content_tier" content="locked">',
      '<meta name="robots" content="index,max-snippet: 0">',
      '<script type="application/ld+json">{"isAccessibleForFree":false,"@graph":[]}</script>',
      '<script type="application/ld+json">{"mainEntity":{"hasPart":[{"isAccessibleForFree":"false"}]}}</script>',
      '<script type="application/ld+json">' + JSON.stringify(Array(129).fill({})) + "</script>",
      '<script type="application/ld+json">{"hasPart":{"isAccessibleForFree":false}}</script>',
      '<script type="application/ld+json">' + " ".repeat(32769) + "</script>"]) {
      expect(parse(tag + html, link)).toBeNull();
    }
  });

  it("accepts only same-origin approved structured link fields without following oEmbed discovery", () => {
    const payload = {version: "1.0", type: "link", provider_url: "https://gazette.example", provider_name: "Beacon",
      title: "Tide reports", html: "<iframe src=tracker></iframe>"};
    const embed = '<script type="application/json+oembed">' + JSON.stringify(payload) + "</script>";
    expect(parse(embed, link)).toBeNull();
    expect(parse(embed.replace("gazette.example", "unrelated.example"), link, true)).toBeNull();
    expect(parse(embed, link, true).card).toEqual({title: "Tide reports", publisher: "Beacon", description: "", published: ""});
  });
});

describe("CH01 CH02 source cards on retained public links", () => {
  let env, editor, submit, render, confirm;
  const set = (key, value) => env.settingsValues.set(me + "." + key, value);
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    game.release.version = game.version = "14.371";
    env.settingsValues.set("core.messageMode", "public");
    set("public-link-checks", "approved");
    set("public-link-hosts", "gazette.example");
    document.querySelector("#fixtures").innerHTML = '<prose-mirror id="chat-message"><div contenteditable="true" tabindex="0"></div></prose-mirror>';
    editor = document.querySelector("#chat-message div");
    Object.defineProperty(editor, "isContentEditable", {configurable: true, value: true});
    env.api._clipboardOnRenderChatInput(ui.chat, {input: editor.parentElement});
    render = require("../../src/chat.js")._clipboardOnRenderChatMessageHTML;
    Hooks.on.mockImplementation((name, fn) => {
      if (name === "chatMessage") submit = fn;
      return 17;
    });
    Hooks.off = vi.fn(() => { submit = undefined; });
    confirm = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm}};
    submit = undefined;
  });

  afterEach(() => {
    editor.dispatchEvent(new Event("input"));
    expect(foundry.documents.ChatMessage.create).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.createEmbeddedDocuments).not.toHaveBeenCalled();
    expect(game.journal.contents).toHaveLength(0);
  });

  async function paste(body = html, headers = {}) {
    globalThis.fetch.mockResolvedValue(new Response(body, {headers: {"content-type": "text/html", ...headers}}));
    editor.focus();
    const event = {target: editor, clipboardData: createDataTransfer({data: {"text/plain": link}}),
      preventDefault: vi.fn(), stopPropagation: vi.fn()};
    await env.api._clipboardOnPaste(event);
    await flush();
    await vi.waitFor(() => expect(env.api._clipboardGetLocked()).toBe(false), {interval: 5});
    return document.querySelector(review);
  }

  function pasteInEditor(data = {"text/plain": link}, extra = {}) {
    foundry.prosemirror = {Plugin: class {constructor({props}) { this.props = props; }}};
    const plugins = {};
    require("../../src/paste/editor").configureEditor("chat", plugins);
    editor.focus();
    const view = {dom: editor, editable: true, hasFocus: () => true};
    const event = {clipboardData: createDataTransfer({data}), preventDefault: vi.fn(), stopPropagation: vi.fn(), ...extra};
    return plugins.pasteEater.props.handlePaste(view, event);
  }

  it("takes an approved plain link from the live chat editor before ProseMirror consumes it", async () => {
    globalThis.fetch.mockResolvedValue(new Response(html, {headers: {"content-type": "text/html"}}));
    expect(pasteInEditor()).toBe(true);
    await vi.waitFor(() => expect(document.querySelector(review)).not.toBeNull());
    expect(editor.textContent).toBe(link);
    expect(globalThis.fetch).toHaveBeenCalledOnce();
  });

  it("leaves rich, unapproved, private, active drafts and native chat paste in ProseMirror", () => {
    expect(pasteInEditor({"text/plain": link, "text/html": "<p>News</p>"})).toBe(false);
    expect(pasteInEditor({"text/plain": "https://other.example/"})).toBe(false);
    expect(pasteInEditor({"text/plain": "https://gazette.example/private/report"})).toBe(false);
    expect(pasteInEditor(undefined, {shiftKey: true})).toBe(false);
    editor.textContent = "/w Reader";
    expect(pasteInEditor()).toBe(false);
    editor.textContent = "";
    env.settingsValues.set("core.messageMode", "gm");
    expect(pasteInEditor()).toBe(false);
    env.settingsValues.set("core.messageMode", "public");
    set("paste-rules", '{"chat.image":"native"}');
    expect(pasteInEditor()).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("checks a resolved file's own paste rule when an approved page URL returns a video", async () => {
    onTestFinished(withMockVideo());
    set("paste-rules", '{"chat.video":"native"}');
    globalThis.fetch.mockResolvedValue(downloadFixture("test-video.webm", "video/webm"));
    expect(pasteInEditor()).toBe(true);
    await vi.waitFor(() => expect(editor.textContent).toBe(link));
    expect(document.querySelector(review)).toBeNull();
    expect(globalThis.fetch).toHaveBeenCalledOnce();
  });

  it("leaves a link editable and snapshots text only when the user sends that exact public draft", async () => {
    const dialog = await paste();
    expect(editor.textContent).toBe(link);
    expect(dialog.textContent).toContain("gazette.example");
    expect(dialog.textContent).not.toContain("Original story");
    expect(dialog.querySelector("img, video, iframe, a")).toBeNull();
    expect(submit).toBeUndefined();
    dialog.querySelector("button").click();
    const data = {user: game.user.id, flags: {other: {preserved: true}}};
    submit(ui.chat, "<p>" + link + "</p>", data);
    expect(data.flags.other).toEqual({preserved: true});
    expect(data.flags[me].sourceCard).toMatchObject({link, title: "رصد القمر", published: "2026-09-18"});
    expect(JSON.stringify(data.flags)).not.toContain("/pier");
    expect(Hooks.off).toHaveBeenCalledWith("chatMessage", 17);
    globalThis.fetch.mockResolvedValue(new Response("<title>Changed headline</title>"));
    const message = {...data, content: "<p>" + link + "</p>"};
    for (let i = 0; i < 2; i++) {
      const root = document.createElement("div");
      root.innerHTML = '<div class="message-content"><a href="' + link + '">' + link + "</a></div>";
      render(message, root);
      render(message, root);
      expect(root.querySelectorAll("article")).toHaveLength(1);
      expect(root.querySelector("article").textContent).toContain("رصد القمر");
      expect(root.querySelector("a").getAttribute("href")).toBe(link);
      expect(root.querySelector("img, video, iframe, script")).toBeNull();
    }
    expect(globalThis.fetch).toHaveBeenCalledExactlyOnceWith(link, expect.objectContaining({
      credentials: "omit", redirect: "manual", referrerPolicy: "no-referrer",
    }));
  });

  it.each(["remove", "input", "audience", "policy", "different", "whisper"])("drops the pending card on %s", async reason => {
    const dialog = await paste();
    dialog.querySelector("button").click();
    if (reason === "remove") dialog.querySelector("button").click();
    if (reason === "input") editor.dispatchEvent(new Event("input"));
    if (reason === "audience") env.settingsValues.set("core.messageMode", "gm");
    if (reason === "policy") set("public-link-checks", "link");
    const data = {user: game.user.id, whisper: reason === "whisper" ? ["u2"] : undefined};
    submit?.(ui.chat, reason === "different" ? '<a href="https://other.example/">' + link + "</a>" : link, data);
    expect(data.flags).toBeUndefined();
    expect(dialog.isConnected).toBe(false);
  });

  it.each(["default", "role", "draft", "private", "unapproved", "denied"])("does not contact the source for %s", async reason => {
    if (reason === "default") set("public-link-checks", "link");
    if (reason === "role") {
      Object.assign(game.user, {isGM: false, role: 1});
      set("minimum-role-chat-media", "GAMEMASTER");
    }
    if (reason === "draft") editor.textContent = "/w Friend keep";
    if (reason === "private") env.settingsValues.set("core.messageMode", "gm");
    if (reason === "unapproved") set("public-link-hosts", "other.example");
    if (reason === "denied") {
      set("public-link-checks", "ask");
      confirm.mockResolvedValue(false);
    }
    expect(await paste()).toBeNull();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it.each(["cache", "paywall", "no title", "oversize"])("retains link without a card for %s", async reason => {
    const body = reason === "paywall" ? '<meta name="paywall" content="true">' + html :
      reason === "no title" ? "<body>Story</body>" : reason === "oversize" ? html + "x".repeat(400000) : html;
    expect(await paste(body, reason === "cache" ? {"cache-control": "no-store"} : {})).toBeNull();
    expect(editor.textContent).toBe(link);
    expect(globalThis.fetch).toHaveBeenCalledOnce();
  });
});
