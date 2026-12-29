import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";
import {flush} from "./spec-helpers.js";

describe("ADM01 FS09 AR10 CH01 upload rules", () => {
  let env, api;
  const key = "foundry-paste-eater.upload-rules";
  const set = profile => env.settingsValues.set(key, JSON.stringify(profile));
  const validate = (rules, host = {}) => api.validateProfile(JSON.stringify({rules, host}));
  beforeEach(() => {
    env = loadRuntime({mockLocalMedia: true});
    api = env.api;
    api._clipboardRegisterSettings();
    env.settingsValues.set("foundry-paste-eater.verbose-logging", true);
  });

  it("combines hard bounds across host and world with field-plus-format preferences", () => {
    const profile = validate([
      {mode: "review", source: 10000, output: 3000, scale: "both"},
      {family: "image", mode: "retain", edge: 1024, quality: 0.7, codecs: ["jpeg", "webp"]},
      {field: "avatar", mode: "optimize", edge: 512, pixels: 500000, stripMetadata: true},
      {field: "avatar", format: "jpeg", mode: "review", output: 1500, quality: 0.8, qualities: [0.85]},
      {user: "test", role: "PLAYER", destination: "data", mime: "image/jpeg", destinations: ["data"], scale: "down"},
      {field: "map", role: "GAMEMASTER", mode: "retain", output: 50000},
    ], {output: 2000, codecs: ["webp", "png"], minWidth: 32, minHeight: 16, maxScale: 2});
    const ctx = {family: "image", field: "avatar", format: "jpeg", mime: "image/jpeg",
      user: "test", role: "PLAYER", destination: "data"};
    expect(api.effectiveRule(profile, ctx)).toMatchObject({winner: "Rule 4", matches: [1, 2, 3, 4, 5],
      rule: {mode: "review", quality: 0.8, codecs: ["webp"], edge: 512, minWidth: 32, output: 1500, scale: "down"}});
    const map = api.effectiveRule(profile, {...ctx, field: "map", role: "GAMEMASTER"});
    expect(map.rule).toMatchObject({mode: "retain", output: 2000, scale: "both"});
    expect(api.effectiveRule(validate([{mode: "deny"}, {field: "avatar", mode: "retain"}]), ctx).rule.mode).toBe("deny");
  });

  it.each([
    [{field: "avatar", minHeight: 200}, {role: "PLAYER", edge: 100}],
    [{field: "token", format: "png", mode: "retain"}, {field: "token", mime: "image/png", mode: "review"}],
    [{destinations: ["data", "s3"]}, {destinations: ["s3", "forgevtt"]}, {destinations: ["data", "forgevtt"]}],
    [{edge: 0}], [{quality: 1.1}], [{token: "abc"}], [{keepOriginal: true, attribution: "A"}],
    [{mode: "optimize", lossless: true, codecs: ["jpeg"]}], [{field: "unknown"}],
  ])("rejects an impossible, ambiguous or unknown rule %j", (...rows) => {
    expect(() => validate(rows.filter(row => row && typeof row === "object" && !("task" in row)))).toThrow();
  });

  it("keeps verified aliases and source format restrictions through conversion", () => {
    const profile = validate([{mime: "image/jpg", mode: "deny"}, {format: "gif", mode: "deny"}]);
    expect(api.effectiveRule(profile, {mime: "image/jpeg"}).rule.mode).toBe("deny");
    expect(api.effectiveRule(profile, {format: "png", originalFormat: "gif"}).rule.mode).toBe("deny");
  });

  it("refuses a malformed profile, and a Player cannot relax a host cap", async () => {
    expect(() => api.parseProfile("{")).toThrow();
    expect(() => api.parseProfile('{"rules":null}')).toThrow();
    game.user.role = 1;
    game.user.isGM = false;
    const file = new File(["hello"], "alpha.png", {type: "image/png"});
    for (const host of [{source: 3}, {output: 4}, {destinations: ["s3"]}, {codecs: ["jpeg"]}]) {
      set({host, rules: [{role: "PLAYER", field: "chat", mode: "retain", output: 100}]});
      await expect(api._clipboardStoreChatImage(file)).rejects.toMatchObject({clipboardFileRejected: true});
    }
    expect(env.MockFilePicker.createDirectory).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("applies both the sharing surface and file limits to a single write", async () => {
    set({rules: [{field: "chat", mode: "deny"}, {field: "audio", mode: "review"}]});
    const blob = new File(["sound"], "test.wav", {type: "audio/wav"});
    await expect(api._clipboardResolveAudioResource({blob}, {chat: true})).rejects.toThrow("upload rules");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    const profile = validate([{field: "token", output: 300, mode: "optimize"}, {field: "portrait", output: 200, mode: "review"}]);
    expect(api.effectiveRule(profile, {field: "token", also: "portrait"}).rule).toMatchObject({mode: "review", output: 200});
  });

  it("requires one chat audio review even when the audio preference is more specific", async () => {
    const audio = {family: "audio", field: "audio", mode: "retain", output: 8388608};
    const chat = {field: "chat", mode: "review"};
    const confirm = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    foundry.applications.api = {DialogV2: {confirm}};
    const blob = new File([readFileSync("test/assets/test-audio.wav")], "test.wav", {type: "audio/wav"});
    const send = () => api._clipboardResolveAudioResource({blob}, {chat: true});
    set({rules: [audio, chat]});
    await expect(send()).rejects.toThrow("canceled");
    expect(confirm).toHaveBeenCalledOnce();
    expect(env.MockFilePicker.browse).not.toHaveBeenCalled();
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    set({rules: [chat, audio]});
    await send();
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("resolves each field before combining review, denial and hard limits", () => {
    const context = {field: "audio", also: "chat", family: "audio", format: "wav"};
    const audio = {field: "audio", mode: "review", output: 4000};
    const chat = {field: "chat", format: "wav", mode: "retain", output: 8000};
    const shared = rules => api.effectiveRule(validate(rules), context);
    expect(shared([audio, chat])).toMatchObject({winner: "Rule 1", rule: {mode: "review", output: 4000}});
    expect(shared([{mode: "review"}, chat]).rule.mode).toBe("review");
    expect(shared([audio, chat, {...audio, family: "audio", mode: "retain"}]).rule.mode).toBe("retain");
    expect(shared([audio, chat, {field: "audio", mode: "deny"}]).rule.mode).toBe("deny");
  });

  it("prompts only for requested review and rechecks changes before writing", async () => {
    const file = new File(["hello"], "alpha.png", {type: "image/png"});
    const confirm = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true).mockImplementation(() => {
      set({host: {mode: "deny"}});
      return true;
    });
    foundry.applications.api = {DialogV2: {confirm}};
    set({rules: [{field: "chat", mode: "review"}]});
    await expect(api._clipboardStoreChatImage(file)).rejects.toThrow("canceled");
    await expect(api._clipboardStoreChatImage(file)).resolves.toContain("alpha");
    await expect(api._clipboardStoreChatImage(file)).rejects.toThrow("changed");
    expect(env.MockFilePicker.upload).toHaveBeenCalledOnce();
  });

  it("invalidates approval if a profile is cleared during folder preparation", async () => {
    set({rules: [{field: "chat", mode: "retain"}]});
    env.MockFilePicker.browse.mockImplementationOnce(async () => set({}));
    const file = new File(["hello"], "alpha.png", {type: "image/png"});
    await expect(api._clipboardStoreChatImage(file)).rejects.toThrow("changed");
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("checks retained image bounds and rejects an unprepared write", async () => {
    const file = new File([new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,5,0,0,0,7])],
      "alpha.png", {type: "image/png"});
    set({rules: [{field: "chat", edge: 6}]});
    await expect(api._clipboardStoreChatImage(file)).rejects.toMatchObject({clipboardFileRejected: true});
    set({rules: [{field: "chat", edge: 7}]});
    await expect(api._clipboardStoreChatImage(file)).resolves.toContain("alpha");
    const fresh = new File([file], "next.png", {type: file.type});
    await expect(api._clipboardUploadBlob(fresh, api._clipboardGetUploadDestination())).rejects.toThrow("rules");
  });

  it("filters, previews, resets, exports and checks the world again before saving", async () => {
    const proto = window.HTMLDialogElement.prototype;
    const show = proto.showModal, close = proto.close;
    proto.showModal = vi.fn();
    proto.close = function() { this.onclose(); };
    const anchor = vi.spyOn(window.HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    try {
      const Menu = env.registeredMenus.find(r => r.key === "upload-rules-config").config.type;
      set({rules: [{user: "private-id", mode: "deny"}, {field: "avatar", attribution: "Contributor"}]});
      const dialog = new Menu().render();
      const button = name => [...dialog.querySelectorAll("button")].find(b => b.textContent === name);
      const search = dialog.querySelector("input[type=search]");
      search.value = "avatar";
      search.oninput();
      expect(dialog.querySelectorAll(".pe-upload-rows > div[hidden]")).toHaveLength(2);
      const role = dialog.querySelector("select");
      role.value = "GAMEMASTER";
      role.oninput();
      button("Add rule").click();
      dialog.querySelectorAll(".pe-upload-rows button")[1].click();
      dialog.querySelector(".pe-upload-rows button").click();
      button("Preview examples").click();
      expect(dialog.querySelector("pre").textContent).toContain("Proposed");
      vi.useFakeTimers();
      button("Export").click();
      vi.advanceTimersByTime(1100);
      vi.useRealTimers();
      expect(anchor).toHaveBeenCalledOnce();
      const field = dialog.querySelector("textarea");
      field.value = "{";
      field.oninput();
      expect(button("Save changes").disabled).toBe(true);
      field.value = '{"output":3}';
      field.oninput();
      set({rules: []});
      button("Save changes").click();
      expect(dialog.querySelector("output").textContent).toContain("changed");
      button("Cancel").click();
      const fresh = new Menu().render();
      const buttons = [...fresh.querySelectorAll("button")];
      buttons.find(b => b.textContent === "Preview examples").click();
      buttons.at(-1).click();
      await flush();
      expect(api.parseProfile().rules.length).toBeGreaterThan(0);
      game.user.isGM = false;
      expect(new Menu().render()).toBeUndefined();
    } finally {
      vi.useRealTimers();
      anchor.mockRestore();
      proto.showModal = show;
      proto.close = close;
    }
  });
});
