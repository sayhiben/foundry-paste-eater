import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, onTestFinished, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {flush, withMockImage} from "./spec-helpers.js";

const require = createRequire(import.meta.url);
const route = {source: "vault", bucket: "qa", prefix: "media"};
const config = {mode: "required", bytes: 12000, objects: 4, routes: [route], handouts: ["txt", "csv", "tsv"]};
const path = "/paste-eater/v1/files/46865822-3d1d-4cdb-b1ea-9bdf671ef3cd.txt";
const file = () => new File(["Hello, GM"], 'a"<&.txt', {type: "text/plain"});
describe("Required host policy and explicit handouts", () => {
  let env, service, transfers, downloads, native, approve, requests, form;
  const policy = value => env.settingsValues.set("foundry-paste-eater.host-policy", JSON.stringify(value));
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    game.world = {id: "qa"};
    game.user.role = CONST.USER_ROLES.GAMEMASTER;
    game.user.isGM = true;
    game.users = [game.user];
    game.users.get = id => game.users.find(u => u.id === id);
    requests = [];
    vi.stubGlobal("fetch", vi.fn(async (url, options) => {
      const info = JSON.parse(options.headers["X-Paste-Eater"]);
      requests.push({url, info, body: options.body});
      const data = url.endsWith("capabilities") ? {version: 1, quota: true, paths: ["module"]} :
        {restricted: info.readers !== null, download: info.download, size: info.size, ...info.proposed, path};
      return {ok: true, headers: {get: () => "application/json"}, json: () => data};
    }));
    approve = vi.fn(async () => true);
    foundry.applications.api = {DialogV2: {confirm: approve}};
    service = require("../../src/storage/authority");
    transfers = require("../../src/storage/artifacts");
    downloads = require("../../src/paste/downloads");
    native = vi.fn();
    form = document.createElement("form");
    document.body.append(form);
    policy(config);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps coverage conservative and rejects absent, ambiguous and changed authority", async () => {
    expect(await service.coverage()).toMatchObject({module: "required service reachable", nativePicker: "unknown"});
    policy({});
    expect((await service.coverage()).module).toBe("advisory");
    policy({mode: "required"});
    expect((await service.coverage()).module).toBe("blocked");
    policy({...config, routes: [route, route]});
    const blob = file();
    const op = {};
    await expect(service.authorize(blob, {field: "chat"}, {})).rejects.toThrow(/unique/);
    policy(config);
    await expect(service.write(blob, op, native)).rejects.toThrow(/approval/);
    await expect(service.authorize(blob, {picker: true}, op)).rejects.toThrow(/approval/);
    await service.authorize(blob, {field: "chat"}, op);
    const final = file();
    service.transferApproval(blob, final);
    policy({...config, bytes: 800});
    await expect(service.write(final, op, native)).rejects.toThrow(/approval/);
    policy(config);
    expect(await service.write(final, op, native)).toEqual({path, vault: true});
    expect(native).not.toHaveBeenCalled();
    vi.mocked(fetch).mockRejectedValue(new Error("private"));
    await service.finish(op.host);
    expect((await service.coverage()).module).toBe("blocked");
  });

  it("round-trips a restricted file through the host and rechecks reader access on retrieval", async () => {
    const {createAuthority} = require("../../host/authority.cjs");
    const origin = "https://qa.invalid";
    const readers = [game.user.id];
    const user = {user: game.user.id, world: "qa", role: "GAMEMASTER", backend: "qa"};
    const server = createAuthority({
      database: ":memory:", origin, authenticate: () => user,
      authorize: () => ({source: "vault", bucket: "qa", target: "media", readers, maxBytes: 100,
        verified: true, download: true}),
      authorizeRead: () => true,
      inspect: bytes => bytes.toString() === "Hello, GM" && {type: "text/plain", extension: "txt"},
      quotas: {world: {bytes: 12000, objects: 4, starts: 1, jobs: 1, transfer: 12000, windowMs: 10000}},
    });
    env.settingsValues.set("foundry-paste-eater.upload-path-organization", "flat");
    vi.mocked(fetch).mockImplementation(async (url, options) => {
      const body = options.body && await require("../../src/storage/media-response").readBytes(options.body);
      const headers = {...options.headers, origin, "content-length": String(body?.length || 0)};
      return server.handle(new Request(origin + url, {method: options.method, headers, body}));
    });
    try {
      const op = {}, blob = file();
      await service.authorize(blob, {field: "chat", readers, download: true}, op);
      const saved = await service.write(blob, op, native);
      await service.finish(op.host);
      const read = () => server.handle(new Request(origin + saved.path));
      const result = await read();
      expect(result.headers.get("content-disposition")).toContain("attachment");
      expect(await result.text()).toBe("Hello, GM");
      user.user = "other";
      expect((await read()).status).toBe(403);
      expect(native).not.toHaveBeenCalled();
    } finally {
      server.close();
    }
  });

  it("uses a distinct route for each allowed target and audience, with no fallback on a role change", async () => {
    policy({...config, routes: [
      {...route, field: "chat", audience: "public", bucket: "shared"},
      {...route, field: "chat", audience: "restricted", bucket: "private"},
      {...route, field: "portrait", type: "image/png", bucket: "actors"},
      {...route, field: "map", role: "GAMEMASTER", bucket: "maps"},
    ]});
    const picture = new File(["abc"], "image.png", {type: "image/png"});
    const op = {};
    for (const context of [{field: "chat"}, {field: "chat", readers: ["recipient"]}, {field: "portrait"}, {field: "map"}]) {
      await service.authorize(picture, context, op);
    }
    expect(requests.map(r => r.info.proposed.bucket)).toEqual(["shared", "private", "actors", "maps"]);
    expect(requests[1].info.readers).toEqual(["recipient", game.user.id].sort());
    game.user.role = CONST.USER_ROLES.PLAYER;
    await expect(service.write(picture, op, native)).rejects.toThrow(/approval/);
    await expect(service.authorize(picture, {field: "map"}, {})).rejects.toThrow(/unique/);
    expect(requests).toHaveLength(4);
    expect(native).not.toHaveBeenCalled();
  });

  it.each([
    ["Tile", "tile", "canvas"], ["Token", "token", "canvas"], ["Actor art", "token", "document-art"],
    ["chat image", "chat", "chat"], ["chat PDF", "chat", "pdf"], ["chat audio", "chat", "audio"],
    ["editor PDF", "editor", "pdf"], ["editor audio", "editor", "audio"],
    ["adapter art", "adapter", "document-art", "slideshows"],
    ["adapter audio", "adapter", "audio", "sequencer-audio"],
    ["flat adapter", "adapter", null, "slideshows"],
  ])("keeps the %s upload folder independent of the vault policy field", async (target, field, context, subfolder = "") => {
    vi.useFakeTimers({toFake: ["Date"]});
    vi.setSystemTime(new Date(2026, 3, 15));
    onTestFinished(() => vi.useRealTimers());
    onTestFinished(withMockImage());
    env.settingsValues.set("foundry-paste-eater.upload-path-organization", context ? "context-user-month" : "flat");
    policy({...config, routes: [{...route, field}]});
    const picture = new File(["x"], "banner.png", {type: "image/png"});
    const pdf = new File(["x"], "notes.pdf", {type: "application/pdf"});
    const audio = new File(["x"], "clip.wav", {type: "audio/wav"});
    transfers.startUploads();
    try {
      if (field === "tile" || field === "token") {
        if (field === "token") {
          const actor = env.createActor({id: "selected"});
          canvas.activeLayer = canvas.tokens;
          canvas.tokens.controlled = [env.createControlledPlaceable("Token", {actor, actorId: actor.id, actorLink: true})];
          canvas.scene.tokens.contents = [canvas.tokens.controlled[0].document];
          env.settingsValues.set("foundry-paste-eater.selected-token-paste-mode", target === "Token" ? "scene-only" : "actor-art");
          env.settingsValues.set("foundry-paste-eater.paste-rules", '{"Token.image":"full"}');
        } else canvas.activeLayer = canvas.tiles;
        await env.api._clipboardHandleImageBlob(picture, {contextOptions: {fallbackToCenter: true}});
      } else if (target === "chat image") await env.api._clipboardHandleChatImageBlob(picture);
      else if (target === "chat PDF") await env.api._clipboardResolvePdfResource({blob: pdf}, {chat: true, preview: false});
      else if (target === "chat audio") await env.api._clipboardResolveAudioResource({blob: audio}, {chat: true});
      else {
        const {uploadDocumentFile} = require("../../src/paste/document-files");
        const item = context === "pdf" ? {kind: "pdf", blob: pdf} :
          context === "audio" ? {kind: "audio", blob: audio} : {kind: "image", blob: picture};
        await uploadDocumentFile(item, () => true, field, subfolder);
      }
      const folder = context ? ["media", context, game.user.id, "2026-04", subfolder].filter(Boolean).join("/") : "media";
      expect(requests.map(r => r.url.split("/").pop())).toEqual(["quote", "upload"]);
      expect(requests[0].info).toMatchObject({field, proposed: {target: folder}});
      expect(requests[1].info).toMatchObject({field, approved: {target: folder}});
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    } finally {
      transfers.finishUploads(true);
    }
  });

  it("declines invalid adapter subfolders before asking the service to reserve them", async () => {
    env.settingsValues.set("foundry-paste-eater.upload-path-organization", "context-user-month");
    await expect(service.authorize(file(), {field: "adapter", subfolder: "../other"}, {})).rejects.toThrow(/subfolder/);
    expect(requests).toEqual([]);
  });

  it("rejects binary, active content, formulas and renamed archives before storage", async () => {
    for (const [content, name] of [["PKdata", "map.txt"], ["<script>", "table.txt"], ["=cmd,3", "cost.csv"],
      ["bad", "bad.rtf"], [new Uint8Array([255, 254]), "notes.txt"]]) {
      await expect(downloads.validate(new File([content], name))).rejects.toThrow(/PDF/);
    }
    for (const extension of ["docx", "xlsx", "pptx", "odt", "epub", "pdf"]) {
      await expect(downloads.validate(new File(["data"], "book." + extension))).rejects.toThrow(/PDF/);
    }
    expect((await downloads.validate(new File(["a,b"], "people.csv"))).type).toBe("text/csv");
    expect((await downloads.validate(new File(["a\tb"], "people.tsv"))).type).toBe("text/tab-separated-values");
    expect(requests).toEqual([]);
  });

  it("updates existing chat controls when handouts change without removing Journal actions", () => {
    form.id = "chat-form";
    form.innerHTML = '<textarea id="chat-message"></textarea>';
    const journal = document.createElement("button");
    journal.className = "pe-download";
    document.body.append(journal);
    const sync = () => env.api._clipboardAttachChatUploadButton(form);
    policy({});
    sync();
    expect(form.querySelector(".pe-download")).toBeNull();
    policy(config);
    sync();
    sync();
    expect(form.querySelectorAll(".pe-download")).toHaveLength(1);
    policy({});
    sync();
    expect(form.querySelector(".pe-download")).toBeNull();
    policy(config);
    sync();
    env.settingsValues.set("foundry-paste-eater.enable-chat-upload-button", false);
    sync();
    expect(form.querySelector(".pe-download")).toBeNull();
    expect(journal.isConnected).toBe(true);
  });

  it("authorizes one separate chat download, escaping the name and preserving the draft on cancel", async () => {
    form.id = "chat-form";
    form.innerHTML = '<textarea id="chat-message"></textarea>';
    let picker;
    vi.spyOn(window.HTMLInputElement.prototype, "click").mockImplementation(function() { picker = this; });
    const button = downloads.chatDownload(form);
    const choose = async () => {
      button.click();
      Object.defineProperty(picker, "files", {value: [file()]});
      picker.onchange();
      for (let i = 0; i < 6; i++) await flush();
    };
    approve.mockResolvedValueOnce(false);
    await choose();
    expect(requests).toEqual([]);
    await choose();
    expect(requests.map(r => r.url.split("/").pop())).toEqual(["quote", "upload", "finish"]);
    const message = foundry.documents.ChatMessage.create.mock.calls[0][0];
    expect(message.content).toContain("download");
    expect(message.content).toContain("&lt;&amp;");
    expect(requests[1].info).toMatchObject({download: true, field: "chat", readers: null});
    form.querySelector("textarea").value = "/w Someone unfinished";
    button.click();
    expect(requests).toHaveLength(3);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("binds Journal links to a live selection and restricts delivery to the named readers", async () => {
    form.dataset.appid = "notes";
    form.innerHTML = '<prose-mirror name="text.content"><div class="editor-menu"></div><div id="view"></div></prose-mirror>';
    const page = {id: "P", uuid: "JournalEntry.1.JournalEntryPage.P", documentName: "JournalEntryPage", type: "text",
      isOwner: true, canUserModify: () => true, testUserPermission: () => true};
    page.parent = {documentName: "JournalEntry", id: "1", pages: new Map([["P", page]]), isOwner: true, canUserModify: () => true};
    env.journalEntries.set(page.parent.id, page.parent);
    ui.windows.notes = {element: form, isEditable: true, document: page};
    const tr = {replaceSelectionWith: vi.fn().mockReturnThis(), setMeta: vi.fn().mockReturnThis(), scrollIntoView: vi.fn().mockReturnThis()};
    const selection = {eq: () => true, $from: {sameParent: () => true, parent: {type: {allowsMarkType: () => true, spec: {}}}}};
    const link = {create: vi.fn(value => value)};
    const view = {dom: form.querySelector("#view"), editable: true, dispatch: vi.fn(),
      state: {selection, tr, schema: {marks: {link}, text: name => name}}};
    let picker;
    vi.spyOn(window.HTMLInputElement.prototype, "click").mockImplementation(function() { picker = this; });
    const plugins = {};
    foundry.prosemirror = {Plugin: class {constructor(options) { this.view = options.view; }}};
    env.onHandlers.createProseMirrorEditor(page.uuid, plugins);
    const plugin = plugins.pasteEater.view(view);
    form.querySelector(".pe-download").click();
    Object.defineProperty(picker, "files", {value: [file()]});
    picker.onchange();
    for (let i = 0; i < 6; i++) await flush();
    expect(requests[0].info).toMatchObject({owner: page.uuid, readers: [game.user.id], audience: "restricted"});
    expect(link.create).toHaveBeenCalledWith({href: path});
    expect(view.dispatch).toHaveBeenCalledExactlyOnceWith(tr);
    plugin.destroy();
    expect(form.querySelector(".pe-download")).toBeNull();
  });

  it("ignores a changed audience after review and never falls back to native storage", async () => {
    transfers.startUploads();
    const publish = vi.fn();
    const target = {element: form, current: vi.fn().mockReturnValueOnce(true).mockReturnValue(false), publish, readers: null};
    expect(await downloads.send(file(), target)).toBe(false);
    transfers.finishUploads(false);
    expect(publish).not.toHaveBeenCalled();
    expect(requests).toEqual([]);
  });

  it("does not send a TXT after the GM leaves only CSV enabled during review", async () => {
    transfers.startUploads();
    const publish = vi.fn();
    const target = {element: form, field: "chat", current: () => true, publish, readers: null};
    approve.mockImplementationOnce(() => {
      policy({...config, handouts: ["csv"]});
      return true;
    });
    expect(await downloads.send(file(), target)).toBe(false);
    transfers.finishUploads(false);
    expect(publish).not.toHaveBeenCalled();
    expect(requests).toEqual([]);
  });
});
