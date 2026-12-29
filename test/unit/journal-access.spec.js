import {createRequire} from "node:module";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";

const require = createRequire(import.meta.url);
const route = {source: "vault", bucket: "bound-journal", prefix: "restricted-chapter"};
const config = {mode: "required", bytes: 12000, objects: 3, routes: [route]};
const pdf = () => new File(["pdf"], "note.pdf", {type: "application/pdf"});
const path = "/paste-eater/v1/files/cb912eed-4619-4826-800e-792ade9800a4.pdf";

describe("JO04–06 and CA10 protected Journal uploads", () => {
  let env, access, transfers, page, entry, confirm, requests;
  const settings = value => env.settingsValues.set("foundry-paste-eater.host-policy", JSON.stringify(value));

  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    env.onceHandlers.init();
    settings(config);
    game.world = {id: "qa"};
    game.user.role = CONST.USER_ROLES.GAMEMASTER;
    game.user.isGM = true;
    game.users = [{id: "reader"}, {id: "other"}, game.user];
    access = require("../../src/paste/journal-access");
    transfers = require("../../src/storage/artifacts");
    entry = env.createJournalEntry({pages: [{id: "A"}], testUserPermission: u => u.id !== "other"});
    entry.documentName = "JournalEntry";
    page = Object.assign(entry.pages.get("A"), {parent: entry, documentName: "JournalEntryPage",
      testUserPermission: u => u === game.user});
    confirm = vi.fn(() => true);
    foundry.applications.api = {DialogV2: {confirm}};
    requests = [];
    globalThis.fetch.mockImplementation(async (url, options) => {
      const info = JSON.parse(options.headers["X-Paste-Eater"]);
      requests.push({action: url.split("/").pop(), ...info});
      const result = {restricted: true, download: false, size: info.size, ...info.proposed, path};
      return {ok: true, headers: {get: () => "application/json"}, json: () => result};
    });
    transfers.startUploads();
  });

  afterEach(() => {
    transfers.finishUploads(true);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("binds inherited new PDF pages to the readers of their linked entry", async () => {
    canvas.activeLayer = canvas.notes;
    canvas.notes.controlled = [env.createControlledPlaceable("Note", {entryId: entry.id, pageId: page.id})];
    await expect(env.api._clipboardHandleCanvasPdfInput({blob: pdf()})).resolves.toBe(true);
    expect(requests.map(r => r.action)).toEqual(["quote", "upload"]);
    for (const request of requests) expect(request).toMatchObject({
      owner: entry.uuid, readers: ["reader", game.user.id].sort(), audience: "restricted", field: "pdf",
    });
    expect(entry.createEmbeddedDocuments).toHaveBeenCalledOnce();
  });

  it("uses a page's own readers for the editor and stops if they change during approval", async () => {
    const {uploadDocumentFile} = require("../../src/paste/document-files");
    const options = {access: access.journalAccess(page)};
    confirm.mockImplementationOnce(() => {
      page.testUserPermission = () => true;
      return true;
    });
    await expect(uploadDocumentFile({blob: pdf(), kind: "pdf"}, () => true, "editor", "", 0, options)).rejects.toThrow(/readers/);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({action: "quote", field: "editor", readers: [game.user.id], owner: page.uuid});
  });

  it("rejects missing, mixed and changed destinations and keeps unlinked public PDF Notes distinct", () => {
    const note = {documentName: "Note", entryId: entry.id};
    const unlinked = {documentName: "Note"};
    expect(access.linkedJournalAccess([unlinked])).toBeUndefined();
    expect(access.linkedJournalAccess([])).toBeUndefined();
    expect(() => access.linkedJournalAccess([note, unlinked])).toThrow(/one existing/);
    expect(() => access.linkedJournalAccess([note, {...note, entryId: "other"}])).toThrow(/one existing/);
    expect(access.linkedJournalAccess([{documentName: "Token", getFlag: () => note}]).owner).toBe(entry.uuid);
    expect(() => access.journalAccess()).toThrow(/one existing/);
    const staged = access.journalAccess(page);
    entry.pages.set(page.id, {...page});
    expect(staged.checkAccess).toThrow(/one existing/);
    entry.pages.set(page.id, page);
    page.testUserPermission = () => false;
    expect(staged.checkAccess).toThrow(/one existing/);
    settings({});
    expect(staged.checkAccess).toThrow(/one existing/);
    expect(access.journalAccess().checkAccess()).toBeUndefined();
    expect(requests).toEqual([]);
  });

  it("does not turn a failed remote file check into an external reference in required mode", async () => {
    const {api} = env;
    const blocked = type => new Error("Failed to download pasted " + type + " URL from https://example.test/file");
    expect(api._clipboardCanUseExternalPdfUrlFallback({url: "https://example.test/a.pdf"}, blocked("PDF"))).toBe(false);
    expect(api._clipboardCanUseExternalAudioUrlFallback({url: "https://example.test/a.mp3"}, blocked("audio"))).toBe(false);
    const root = document.createElement("form");
    root.dataset.appid = "actor";
    root.innerHTML = '<input type="text" name="img" value="original">';
    document.body.append(root);
    ui.windows.actor = {object: {documentName: "Actor"}};
    globalThis.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(api._clipboardHandleArtFieldImageInput({url: "https://example.test/art.png"}, root.firstChild)).rejects.toThrow(/blocks/);
    expect(root.firstChild.value).toBe("original");
  });

  it("keeps vault buckets, prefixes and private paths out of exported support data and logs", () => {
    const logs = require("../../src/diagnostics/logging");
    logs._clipboardLog("debug", "Vault " + path, {src: path + "?v=1", context: {error: new Error("Failed for " + path)}});
    const history = JSON.stringify(logs._clipboardGetLogHistory());
    expect(history).toContain("[redacted]");
    expect(history).not.toContain("cb912eed");
    const report = require("../../src/support/bundle")._clipboardCollectSupportBundle();
    expect(report.settings.find(row => row.key === "host-policy").value).toBe("[Redacted]");
    expect(JSON.stringify(report)).not.toMatch(/bound-journal|restricted-chapter|cb912eed/);
  });

  it("preserves host routing and track budgets when applying recommended defaults", async () => {
    const tracks = '[{"field":"audio","seconds":90}]';
    env.settingsValues.set("foundry-paste-eater.track-limits", tracks);
    env.settingsValues.set("foundry-paste-eater.enable-chat-media", false);
    expect(await env.api._clipboardApplyShippedDefaults()).toContain("enable-chat-media");
    expect(game.settings.get("foundry-paste-eater", "track-limits")).toBe(tracks);
    expect(game.settings.get("foundry-paste-eater", "host-policy")).toBe(JSON.stringify(config));
  });
});
