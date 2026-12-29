// Optional Node 24 service for a trusted, authenticated host. Never bundle
// this file into the client or expose the database as a public file store.
const {URL} = require("node:url");
const {Buffer} = require("node:buffer");
const {Response} = globalThis;
const {DatabaseSync} = require("node:sqlite");
const {randomUUID} = require("node:crypto");

const names = ["bytes", "objects", "jobs", "starts", "transfer", "windowMs"];
const scopes = ["user", "role", "world", "backend"];
const id = value => typeof value === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value);
const positive = value => Number.isSafeInteger(value) && value > 0;
const check = value => { if (!value) throw new Error("Not authorized."); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// One database contains both reservations and the resulting immutable
// objects. A process crash commits both changes or neither. All writers to
// this backend must share this file on a local filesystem supporting locks.
function createAuthority({database, authenticate, authorize, authorizeRead, inspect, quotas, origin,
  prefix = "/paste-eater/v1", ttl = 300000, now = Date.now}) {
  check(database && positive(ttl) && new URL(origin).origin === origin && /^\/[\w/-]+$/.test(prefix) &&
    [authenticate, authorize, authorizeRead, inspect].every(fn => typeof fn === "function"));
  check(Object.keys(quotas).length && Object.entries(quotas).every(([key, policy]) =>
    scopes.includes(key) && names.every(name => positive(policy[name]))));
  const db = new DatabaseSync(database);
  db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;" +
    "CREATE TABLE IF NOT EXISTS jobs (job TEXT PRIMARY KEY, user TEXT, role TEXT, world TEXT, backend TEXT," +
    " started INTEGER, expires INTEGER, bytes INTEGER, objects INTEGER);" +
    "CREATE TABLE IF NOT EXISTS files (job TEXT, slot TEXT, name TEXT UNIQUE, route TEXT, type TEXT, readers TEXT," +
    " download INTEGER, body BLOB, UNIQUE(job,slot));" +
    "CREATE TABLE IF NOT EXISTS quotes (job TEXT, slot TEXT, size INTEGER, type TEXT, route TEXT, UNIQUE(job,slot));" +
    "CREATE TABLE IF NOT EXISTS traffic (job TEXT, at INTEGER, bytes INTEGER);" +
    "CREATE INDEX IF NOT EXISTS transfers ON traffic(at,job);");
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const atomic = fn => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };
  function reserve(person, body, time) {
    const {job, bytes, objects} = body;
    check(id(job) && positive(bytes) && positive(objects));
    const old = one("SELECT * FROM jobs WHERE job=?", job);
    if (old) {
      check(scopes.every(key => old[key] === person[key]));
      return old;
    }
    for (const [scope, cap] of Object.entries(quotas)) {
      const bind = person[scope];
      const used = one("SELECT COALESCE(SUM(length(body)),0) bytes, count(*) objects FROM files JOIN jobs USING(job) WHERE " +
        scope + "=?", bind);
      const live = one("SELECT COALESCE(SUM(bytes),0) bytes, COALESCE(SUM(objects),0) objects, count(*) jobs FROM jobs " +
        "WHERE expires>? AND " + scope + "=?", time, bind);
      const starts = one("SELECT count(*) n FROM jobs WHERE started>? AND " + scope + "=?", time - cap.windowMs, bind);
      const sent = transferred(scope, bind, time - cap.windowMs);
      check(used.bytes + live.bytes + bytes <= cap.bytes && used.objects + live.objects + objects <= cap.objects &&
        live.jobs < cap.jobs && starts.n < cap.starts && live.bytes + sent + bytes <= cap.transfer);
    }
    run("INSERT INTO jobs VALUES(?,?,?,?,?,?,?,?,?)", job, person.user, person.role, person.world, person.backend,
      time, time + ttl, bytes, objects);
    return one("SELECT * FROM jobs WHERE job=?", job);
  }
  function transferred(scope, bind, since) {
    return one("SELECT COALESCE(SUM(traffic.bytes),0) n FROM traffic JOIN jobs USING(job) WHERE at>? AND " +
      scope + "=?", since, bind).n;
  }
  function quote(person, body, route) {
    const {job, slot, size, type} = body;
    check(id(slot) && typeof type === "string");
    const time = now();
    const held = reserve(person, body, time);
    const prior = one("SELECT * FROM quotes WHERE job=? AND slot=?", job, slot);
    if (prior) {
      check(prior.size === size && prior.type === type && same(route, JSON.parse(prior.route)));
      check(held.expires > time || one("SELECT name FROM files WHERE job=? AND slot=?", job, slot));
      return;
    }
    const queued = one("SELECT COALESCE(SUM(size),0) bytes, count(*) objects FROM quotes LEFT JOIN files USING(job,slot) " +
      "WHERE job=? AND files.name IS NULL", job);
    check(held.expires > time && held.bytes >= queued.bytes + size && held.objects > queued.objects);
    run("INSERT INTO quotes VALUES(?,?,?,?,?)", job, slot, size, type, JSON.stringify(route));
  }
  function account(person, job, bytes, time) {
    for (const [scope, cap] of Object.entries(quotas)) {
      const pending = one("SELECT COALESCE(SUM(bytes),0) n FROM jobs WHERE expires>? AND " + scope + "=?", time, person[scope]);
      check(transferred(scope, person[scope], time - cap.windowMs) + pending.n + bytes <= cap.transfer);
    }
    run("INSERT INTO traffic VALUES(?,?,?)", job, time, bytes);
  }
  function store(person, body, route, data, detected) {
    const {job, slot} = body;
    const time = now();
    const current = one("SELECT * FROM jobs WHERE job=?", job);
    check(current && id(slot) && scopes.every(key => person[key] === current[key]));
    const approval = one("SELECT * FROM quotes WHERE job=? AND slot=?", job, slot);
    check(approval && approval.type === detected.type && approval.size === data.length && same(JSON.parse(approval.route), route));
    const existing = one("SELECT * FROM files WHERE job=? AND slot=?", job, slot);
    if (existing) {
      check(same(route, JSON.parse(existing.route)) && data.equals(existing.body));
      account(person, job, data.length, time);
      return existing.name;
    }
    check(current.expires > time && current.bytes >= data.length && current.objects > 0);
    run("UPDATE jobs SET bytes=bytes-?,objects=objects-1 WHERE job=?", data.length, job);
    account(person, job, data.length, time);
    const name = randomUUID() + "." + detected.extension;
    run("INSERT INTO files VALUES(?,?,?,?,?,?,?,?)", job, slot, name, JSON.stringify(route),
      detected.type, JSON.stringify(route.readers), Number(route.download), data);
    return name;
  }
  async function read(person, name) {
    const file = one("SELECT * FROM files JOIN jobs USING(job) WHERE name=? AND world=? AND backend=?",
      name, person.world, person.backend);
    check(file);
    const readers = JSON.parse(file.readers);
    check(readers === null || readers.includes(person.user));
    check(await authorizeRead(person, JSON.parse(file.route)) === true);
    const headers = {"Content-Type": file.download ? "application/octet-stream" : file.type,
      "Content-Disposition": file.download ? 'attachment; filename="' + file.name + '"' : "inline",
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox"};
    return new Response(file.body, {headers});
  }
  async function handle(request) {
    try {
      const url = new URL(request.url);
      check(url.origin === origin && url.pathname.startsWith(prefix + "/"));
      const person = await authenticate(request);
      check(scopes.every(scope => id(person?.[scope])));
      const action = url.pathname.slice(prefix.length + 1);
      if (request.method === "GET" && action.startsWith("files/")) return await read(person, action.slice(6));
      check(request.method === "POST" && request.headers.get("origin") === origin);
      const header = request.headers.get("X-Paste-Eater");
      check(header && header.length < 8192);
      const body = JSON.parse(header);
      check(person.world === body.world);
      if (action === "capabilities") return Response.json({version: 1, quota: true, restricted: true,
        paths: ["module"], backendInventory: "vault only"});
      check(id(body.job));
      if (action === "finish") {
        run("UPDATE jobs SET expires=0, bytes=0, objects=0 WHERE job=? AND user=? AND world=? AND backend=?",
          body.job, person.user, person.world, person.backend);
        return Response.json({closed: true});
      }
      check(action === "quote" || action === "upload");
      // The integration must resolve the field, ACL and exception from
      // independent host context. Browser hints alone cannot establish them.
      let bytes, detected;
      if (action === "upload") {
        const length = Number(request.headers.get("content-length"));
        const reserved = one("SELECT quotes.size, quotes.type, jobs.* FROM quotes JOIN jobs USING(job) WHERE job=? AND slot=?",
          body.job, body.slot);
        check(reserved && scopes.every(key => person[key] === reserved[key]) &&
          reserved.type === body.type && reserved.size === length &&
          (reserved.expires > now() || one("SELECT name FROM files WHERE job=? AND slot=?", body.job, body.slot)));
        check(positive(length) && length === body.size && length <= Math.min(67108864, body.bytes));
        bytes = Buffer.from(await request.arrayBuffer());
        check(bytes.length === length);
        detected = await inspect(bytes);
        check(detected?.type === body.type && /^[a-z0-9]{1,10}$/.test(detected.extension));
      }
      const route = await authorize(person, body, detected);
      check(route?.verified === true && route.source === "vault" && id(route.bucket) &&
        typeof route.target === "string" && /^[\w-]+(?:\/[\w-]+)*$/.test(route.target) &&
        positive(route.maxBytes) && positive(body.size) && body.size <= route.maxBytes &&
        typeof route.download === "boolean" && route.download === body.download &&
        (route.readers === null || (Array.isArray(route.readers) && route.readers.length && route.readers.every(id))) &&
        same(route.readers, body.readers) && (body.owner === undefined || body.owner === route.owner));
      if (action === "quote") {
        atomic(() => quote(person, body, route));
        return Response.json({source: route.source, bucket: route.bucket, target: route.target,
          restricted: route.readers !== null, download: route.download});
      }
      check(route.bucket === body.approved?.bucket && route.target === body.approved?.target);
      const saved = atomic(() => store(person, body, route, bytes, detected));
      return Response.json({path: prefix + "/files/" + saved, size: bytes.length,
        restricted: route.readers !== null, download: route.download});
    } catch {
      return Response.json({error: "Approval or capacity unavailable."}, {status: 403});
    }
  }
  return {handle, close: () => db.close()};
}

module.exports = {createAuthority};
