// @vitest-environment node
import {createRequire} from "node:module";
import {mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {afterEach, beforeEach, describe, expect, it} from "vitest";

const {createAuthority} = createRequire(import.meta.url)("../../host/authority.cjs");
const origin = "https://qa.invalid";
const cap = {bytes: 12, objects: 3, starts: 4, jobs: 1, transfer: 18, windowMs: 100};
const common = {world: "qa", job: "one", slot: "A", size: 4, bytes: 8, objects: 2,
  type: "text/plain", download: true, readers: ["gm"], field: "chat"};
describe("Trusted host accounting and delivery", () => {
  let dir, server, second, now, user, config, authorized;
  const send = (action, body = {}, data = "", service = server) => service.handle(new Request(
    origin + "/paste-eater/v1/" + action, {method: "POST", headers: {origin, "content-length": String(data.length),
      "X-Paste-Eater": JSON.stringify({...common, ...body})}, body: data}));
  const read = path => server.handle(new Request(origin + path));
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "paste-eater-qa-"));
    now = 1000;
    user = "gm";
    authorized = true;
    config = {
      database: join(dir, "ledger.sqlite"), origin, ttl: 50, now: () => now,
      authenticate: () => ({world: "qa", backend: "test", role: "GM", user}),
      authorizeRead: () => authorized,
      authorize: (person, body) => person.user === "gm" && body.field === "chat" &&
        {source: "vault", bucket: "QA", target: "files", download: true, maxBytes: 8, verified: true, readers: ["gm"]},
      inspect: bytes => /^[a-z]+$/.test(bytes.toString("utf8")) && {type: "text/plain", extension: "txt"},
      quotas: {user: cap, world: cap, role: cap, backend: cap},
    };
    server = createAuthority(config);
    second = createAuthority(config);
  });
  afterEach(() => {
    server.close();
    second.close();
    rmSync(dir, {recursive: true});
  });

  it("reserves once across two connections, persists one object per slot and counts retry traffic", async () => {
    const results = await Promise.all([send("quote"), send("quote", {job: "two"}, "", second)]);
    expect(results.map(r => r.status)).toEqual([200, 403]);
    const approved = await results[0].json();
    const upload = () => send("upload", {approved}, "test", second);
    const saved = await (await upload()).json();
    expect(saved.restricted).toBe(true);
    expect(await (await upload()).json()).toEqual(saved);
    expect((await send("upload", {approved}, "diff")).ok).toBe(false);
    expect((await send("quote", {slot: "B"}, "", second)).ok).toBe(true);
    expect((await send("quote", {slot: "C"})).ok).toBe(false);
    expect((await send("upload", {approved, slot: "B"}, "also")).ok).toBe(true);
    expect((await send("upload", {approved, slot: "C"}, "more")).ok).toBe(false);
    await send("finish");
    expect((await send("quote", {slot: "C"})).ok).toBe(false);
    expect((await send("quote", {job: "two", objects: 1, bytes: 4})).ok).toBe(true);
    await send("finish", {job: "two"});
    expect((await upload()).ok).toBe(true);
    expect((await upload()).ok).toBe(false);
    const response = await read(saved.path);
    expect(response.headers.get("Content-Disposition")).toContain("attachment");
    expect(await response.text()).toBe("test");
    authorized = false;
    expect((await read(saved.path)).ok).toBe(false);
    authorized = true;
    user = "unrelated";
    expect((await read(saved.path)).ok).toBe(false);
    expect((await read("/paste-eater/v1/files/absent")).status).toBe(403);
  });

  it("admits only one of two 700 KiB jobs under a shared 1 MiB cap, then frees the cancelled reservation", async () => {
    const size = 700 * 1024;
    const first = {job: "first", size, bytes: size};
    const other = {...first, job: "second"};
    const quotas = {world: {...cap, jobs: 2, objects: 4, bytes: 1024 ** 2, transfer: 2 * 1024 ** 2}};
    const serviceFor = user => createAuthority({...config, quotas,
      authenticate: () => ({world: "qa", backend: "test", role: "PLAYER", user}),
      authorize: () => ({source: "vault", bucket: "QA", target: "files", download: true,
        maxBytes: size, verified: true, readers: ["gm"]}),
    });
    const a = serviceFor("playerA"), b = serviceFor("playerB");
    try {
      const results = await Promise.all([send("quote", first, "", a), send("quote", other, "", b)]);
      expect(results.map(r => r.status).sort()).toEqual([200, 403]);
      const [winner, loser, held, retry] = results[0].ok ? [a, b, first, other] : [b, a, other, first];
      await send("finish", held, "", loser);
      expect((await send("quote", retry, "", loser)).status).toBe(403);
      await send("finish", held, "", winner);
      expect((await send("quote", retry, "", loser)).ok).toBe(true);
    } finally {
      a.close();
      b.close();
    }
  });

  it("expires abandoned work, rejects forged contexts and reconciles capacity after restart", async () => {
    const approved = await (await send("quote")).json();
    expect((await send("upload", {approved}, "<b/>")).ok).toBe(false);
    expect((await send("upload", {approved, readers: null}, "test")).ok).toBe(false);
    expect((await send("upload", {approved, field: "portrait"}, "test")).ok).toBe(false);
    expect((await send("upload", {approved, world: "other"}, "test")).ok).toBe(false);
    expect((await send("upload", {approved: {...approved, target: "other"}}, "test")).ok).toBe(false);
    const saved = await (await send("upload", {approved}, "test")).json();
    now += 120;
    server.close();
    server = createAuthority(config);
    expect((await send("upload", {approved, slot: "B"}, "next")).ok).toBe(false);
    expect((await send("quote", {job: "tooBig", bytes: 9})).ok).toBe(false);
    expect((await send("quote", {job: "next"})).ok).toBe(true);
    expect(await (await read(saved.path)).text()).toBe("test");
  });
});
