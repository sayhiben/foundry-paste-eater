import {createRequire} from "node:module";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";

const require = createRequire(import.meta.url);
const rootKey = "data||archive";
const day = 86400000;
const thumbnail = "archive/pdf/secret-preview.png";

describe("ADM09 FS10 DI07 CH07 usage and retention review", () => {
  let env, api, artifacts;
  beforeEach(() => {
    env = loadRuntime();
    env.api._clipboardRegisterSettings();
    api = env.api._clipboardCreateRuntimeApi();
    artifacts = require("../../src/storage/artifacts.js");
    env.settingsValues.set("foundry-paste-eater.known-upload-roots", JSON.stringify([{
      source: "data", target: "archive", endpoint: "https://storage.example.org/folder?sig=secret",
    }]));
  });

  function measure(values) {
    Hooks.callAll = vi.fn((name, key, accept) => {
      if (name !== "foundryPasteEaterUsage" || key !== rootKey) return;
      accept({rootKey, measuredAt: Date.now(), usedBytes: 800, limitBytes: 1000,
        secret: "provider-token", ...values});
    });
  }

  function report(filters = {}) {
    return api.collectMediaAuditReport({rootKey, ...filters});
  }

  function readOnly() {
    expect(game.settings.set).not.toHaveBeenCalled();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    expect(canvas.scene.updateEmbeddedDocuments).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  }

  it("counts a shared preview once and excludes unavailable packs and invisible content", () => {
    measure({shared: true});
    const getDocuments = vi.fn();
    game.packs = {contents: [true, false].map(visible => ({
      visible, getDocuments, index: {contents: [{img: "archive/secret-pack.png", name: "secret-title"}]},
    }))};
    for (const id of ["one", "two", "hidden"]) {
      game.messages.contents.push({id, isContentVisible: id !== "hidden", speaker: {alias: "secret-user"},
        content: '<figure class="foundry-paste-eater-chat-message"><img src="' + thumbnail + '?sig=' + id + '"></figure>'});
    }
    env.createJournalEntry({pages: [{type: "pdf", src: "archive/secret.pdf", name: "secret-title",
      flags: {"foundry-paste-eater": {pdfPreview: thumbnail}}}]});
    const audit = report();
    expect(audit.summary.referenceCount).toBe(5);
    expect(audit.usage).toMatchObject({
      distinctPaths: 3, retention: {matches: 3, shared: 3, review: 0},
      provider: {state: "80% warning", usedBytes: 800, limitBytes: 1000, remainingBytes: 200},
    });
    expect(report({kind: "preview", sharing: "shared"}).usage.retention.matches).toBe(1);
    expect(report({days: 1}).usage.retention.matches).toBe(0);
    expect(JSON.stringify(audit)).not.toMatch(/secret|provider-token|[?]sig=|hidden/);
    expect(env.api._clipboardCreateMediaAuditFile(audit).content).not.toMatch(/secret|[?]sig=/);
    expect(getDocuments).not.toHaveBeenCalled();
    readOnly();
  });

  it("separates transfer estimates from saved bytes, failures and unobserved files", async () => {
    const target = {source: "data", target: "archive/pdf"};
    const write = (kind, path, size) => artifacts.writeArtifact({size}, target, kind, async () => ({path}));
    artifacts.startUploads();
    await write("original", "archive/pdf/secret.pdf", 80);
    await write("preview", thumbnail, 20);
    artifacts.finishUploads(true);
    artifacts.startUploads();
    await write("derivative", "archive/pdf/lost.png", 40);
    await write("poster", null, 12);
    artifacts.finishUploads(false);
    env.createJournalEntry({pages: [{type: "pdf", src: "archive/pdf/secret.pdf", name: "secret-pdf",
      flags: {"foundry-paste-eater": {pdfPreview: thumbnail}}}]});
    game.messages.contents.push({id: "card",
      content: '<figure class="foundry-paste-eater-chat-message"><img src="' + thumbnail + '"></figure>'});
    const audit = report();
    expect(audit.usage.session).toMatchObject({attempts: 4, failed: 1, incomplete: 1, unobserved: 1,
      confirmedWrites: 3, confirmedBytes: 140, transferEstimate: 152});
    expect(audit.usage.retention).toMatchObject({matches: 3, review: 0, shared: 1, live: 1, uncertain: 1});
    expect(report({kind: "derivative"}).usage.retention).toMatchObject({matches: 1, uncertain: 1});
    expect(report({rootKey: "data||pasted_images"}).usage.retention.matches).toBe(0);
    expect(() => report({rootKey: "data||unapproved"})).toThrow("upload root");
    expect(JSON.stringify(audit)).not.toMatch(/secret|lost.png/);
    readOnly();
  });

  it("allows investigation only for isolated, old enough staging attested by a current host", () => {
    const item = {count: 2, bytes: 50, isolated: true, unreferenced: true, newestAt: Date.now() - 40 * day};
    const staging = [item, {...item, isolated: false}, {...item, unreferenced: false},
      {...item, newestAt: Date.now() - 2 * day}, {...item, count: -1}];
    measure({staging, shared: false});
    const filters = {kind: "staging", days: 30};
    expect(report(filters).usage.retention).toMatchObject({matches: 6, review: 2, reviewBytes: 50, uncertain: 4});
    for (const shared of [true, undefined]) {
      measure({staging, shared});
      expect(report(filters).usage.retention.review).toBe(0);
    }
    measure({staging, shared: false, measuredAt: Date.now() - day * 2});
    expect(report(filters).usage).toMatchObject({
      provider: {state: "Stale", remainingBytes: null}, retention: {matches: 6, review: 0},
    });
    readOnly();
  });

  it("does not infer available storage from partial, conflicting or missing evidence", () => {
    expect(api.collectMediaAuditReport().usage.rootKey).toBe("data||pasted_images");
    for (const values of [{rootKey: "elsewhere"}, {usedBytes: -1}, {measuredAt: Date.now() + day}]) {
      measure(values);
      expect(report().usage.provider).toMatchObject({state: "Unknown", usedBytes: null, remainingBytes: null});
    }
    measure({usedBytes: 1000});
    expect(report().usage.provider).toMatchObject({state: "At limit", remainingBytes: 0});
    measure({limitBytes: undefined});
    expect(report().usage.provider).toMatchObject({state: "No reported limit", remainingBytes: null});
    Hooks.callAll = vi.fn((_name, key, accept) => {
      for (const usedBytes of [123, 456]) accept({rootKey: key, measuredAt: Date.now(), usedBytes});
    });
    expect(report().usage.provider.state).toBe("Unknown");
    Hooks.callAll = vi.fn(() => { throw new Error("offline"); });
    expect(report().usage.provider.state).toBe("Unknown");
    readOnly();
  });

  it("keeps preview filters local to the panel and exports the refreshed selection", () => {
    const app = new env.api.FoundryPasteEaterUploadedMediaAuditConfig();
    const handlers = new Map();
    app.activateListeners({find: selector => ({on: (_event, handler) => handlers.set(selector, handler)})});
    const elements = {rootKey: {value: rootKey}, kind: {value: "preview"},
      sharing: {value: "shared"}, days: {value: "-1"}};
    const event = {currentTarget: {form: {elements}}, preventDefault: vi.fn()};
    const refresh = handlers.get('[data-action="refresh-audit"]');
    refresh(event);
    expect(ui.notifications.warn).toHaveBeenCalled();
    expect(app.getData().usage.retention.days).toBe(0);
    elements.days.value = "30";
    refresh(event);
    const {usage} = app.getData();
    expect(usage.retention).toMatchObject({days: 30, sharing: "shared", kind: "preview"});
    handlers.get('[data-action="download-media-audit"]')(event);
    expect(JSON.parse(globalThis.saveDataToFile.mock.calls[0][0]).usage.retention).toEqual(usage.retention);
    readOnly();
  });

  it("requires a current GM for collection and export even through a previously issued API", () => {
    const audit = report();
    const bundle = api.collectSupportBundle();
    game.user.isGM = false;
    for (const collect of [api.collectSupportBundle, api.getReadinessReport, api.collectMediaAuditReport,
      () => env.api._clipboardDownloadMediaAuditReport(audit), () => env.api._clipboardDownloadSupportBundle(bundle),
      () => new env.api.FoundryPasteEaterUploadedMediaAuditConfig().getData()]) {
      expect(collect).toThrow("Only a GM");
    }
    expect(globalThis.saveDataToFile).not.toHaveBeenCalled();
    readOnly();
  });

  it("omits private log details and strips nested credentials from support and readiness", () => {
    expect(env.api._clipboardRedactSupportSecrets('{"password":"unfinished')).toBe("[Redacted]");
    env.api._clipboardLog("info", "Saved file", {filename: "private.pdf", contents: "secret-notes"});
    env.settingsValues.set("foundry-paste-eater.known-upload-roots",
      JSON.stringify([{source: "data", target: "archive", token: "secret-key",
        endpoint: "https://user:secret@store.example.org/path?sig=secret"}]).replaceAll("/", "\\/"));
    const bundle = api.collectSupportBundle();
    expect(JSON.stringify(bundle)).not.toMatch(/secret|private.pdf|[?]sig=/);
    expect(JSON.stringify(bundle)).toContain("https://store.example.org/path");
    expect(JSON.stringify(api.getReadinessReport())).not.toContain("secret");
    readOnly();
  });
});
