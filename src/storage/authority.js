const {_clipboardGetSetting} = require("../settings/schema");
const {limits, bounded, refuse} = require("./budgets");
const {_clipboardEscapeHtml} = require("../text");

const claims = new WeakMap();
const unavailable = "Storage approval or quota unavailable. Check the trusted host configuration and available capacity.";
const base = "/paste-eater/v1/";
const rawPolicy = () => _clipboardGetSetting("host-policy") ?? "{}";
const types = ["txt", "csv", "tsv"];
const safePath = value => typeof value === "string" && /^[\w-]+(?:\/[\w-]+)*$/.test(value);

function policy() {
  let config;
  try { config = JSON.parse(rawPolicy()); } catch { refuse(unavailable); }
  if (!config || typeof config !== "object" || Array.isArray(config) || rawPolicy().length > 16384) refuse(unavailable);
  if (!Object.keys(config).length || config.mode === "advisory" && Object.keys(config).length === 1) return null;
  if (config.mode !== "required" || Object.keys(config).some(k => !["mode", "bytes", "objects", "routes", "handouts"].includes(k)) ||
      !Array.isArray(config.routes) || !config.routes.length ||
      ![config.bytes, config.objects].every(n => Number.isSafeInteger(n) && n > 0) ||
      !config.routes.every(r => r?.source === "vault" && safePath(r.bucket) && !r.bucket.includes("/") && safePath(r.prefix) &&
        Object.values(r).every(v => typeof v === "string" && v.length > 0) &&
        Object.keys(r).every(k => ["source", "bucket", "prefix", "field", "role", "audience", "type"].includes(k))) ||
      (config.handouts && (!Array.isArray(config.handouts) || !config.handouts.every(ext => types.includes(ext))))) refuse(unavailable);
  return config;
}

async function call(action, info, file) {
  try {
    return await bounded(async signal => {
      const response = await fetch(base + action, {method: "POST", credentials: "same-origin", redirect: "error",
        cache: "no-store", signal, headers: {"X-Paste-Eater": JSON.stringify(info)}, body: file});
      if (response.ok && response.headers.get("content-type")?.startsWith("application/json")) return await response.json();
      throw new Error();
    });
  } catch { refuse(unavailable); }
}

async function coverage() {
  if (!game.user.isGM) return null;
  const result = {module: "advisory", nativePicker: "unknown", nativeEditors: "unknown", systems: "unknown",
    thirdParty: "unknown", directStorage: "unknown", transportLimit: "unknown", backendUsage: "unknown"};
  try {
    if (policy()) {
      const host = await call("capabilities", {world: game.world.id});
      if (host.version !== 1 || host.quota !== true || !host.paths?.includes("module")) refuse(unavailable);
      result.module = "required service reachable";
    }
  } catch { result.module = "blocked"; }
  return result;
}

function route(config, info) {
  const matches = config.routes.filter(r => ["field", "role", "audience", "type"].every(k => !r[k] || r[k] === info[k]));
  if (matches.length !== 1) refuse("No unique approved storage route. Review the audience, role, target and file type.");
  return matches[0];
}

async function authorize(blob, context, operation) {
  const config = policy();
  if (!config) return;
  if (!operation || context.picker || !blob.type) refuse(unavailable);
  const user = game.user, stamp = rawPolicy();
  const readers = context.readers ?? null;
  const restricted = readers !== null;
  if (restricted && (!Array.isArray(readers) || !readers.length)) refuse(unavailable);
  const world = game.world.id;
  operation.host ??= {job: crypto.randomUUID(), world, user, stamp};
  if (operation.host.user !== user || operation.host.stamp !== stamp || operation.host.world !== world) refuse(unavailable);
  const role = Object.keys(CONST.USER_ROLES).find(k => CONST.USER_ROLES[k] === user.role);
  const request = {world, job: operation.host.job, slot: crypto.randomUUID(), role,
    field: context.also === "chat" ? "chat" : context.field, audience: restricted ? "restricted" : "public",
    readers: restricted ? [...new Set([...readers, user.id])].sort() : null, owner: context.owner,
    type: blob.type, size: blob.size, download: context.download === true,
    bytes: Math.min(limits().stored, config.bytes), objects: Math.min(limits().files, config.objects)};
  if (!role || blob.size > request.bytes) refuse(unavailable);
  const rule = route(config, request);
  // Routing policy can target chat while the stored content belongs in
  // the usual audio or PDF folder. Preserve that context for previews too.
  const suggested = require("./destination")._clipboardBuildOrganizedUploadTarget(rule.prefix, {
    uploadContext: context.uploadContext ?? (request.field === "chat" ? "chat" : "document-art"),
    subfolder: context.subfolder,
  });
  context.checkAccess?.();
  const approved = await call("quote", {...request, proposed: {source: rule.source, bucket: rule.bucket, target: suggested}});
  if (approved?.source !== rule.source || approved.bucket !== rule.bucket || approved.target !== suggested ||
      approved.restricted !== restricted || approved.download !== request.download) refuse(unavailable);
  const escaped = _clipboardEscapeHtml(approved.bucket + "/" + approved.target);
  const prompt = await require("../ui/dialog-focus").withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
    render, window: {title: "Review storage approval"},
    content: "<p>Store " + blob.size + " bytes in " + escaped + "?</p><p>Requires host write permission. " +
      (restricted ? "Only the approved readers can retrieve this file." : "Readable by the world.") + "</p>",
    defaultYes: false, rejectClose: false,
  }));
  if (!prompt || stamp !== rawPolicy() || user !== game.user) refuse("Storage review cancelled or changed.");
  claims.set(blob, {request, approved, stamp, user, checkAccess: context.checkAccess});
}

function transferApproval(original, file) {
  if (claims.has(original)) claims.set(file, claims.get(original));
}

async function write(file, operation, native) {
  const claim = claims.get(file);
  if (!claim && !operation?.host && !policy()) return native();
  if (!claim || !operation?.host || claim.request.job !== operation.host.job || claim.stamp !== rawPolicy() ||
      claim.user !== game.user || claim.request.size !== file.size || claim.request.type !== file.type) refuse(unavailable);
  const {request, approved} = claim;
  if (game.world.id !== request.world || CONST.USER_ROLES[request.role] !== game.user.role) refuse(unavailable);
  claim.checkAccess?.();
  const result = await call("upload", {...request, approved}, file);
  claim.checkAccess?.();
  if (typeof result?.path !== "string" || !/^\/paste-eater\/v1\/files\/[a-f0-9-]{36}\.[a-z0-9]{1,10}$/.test(result.path) ||
      result.size !== file.size || result.restricted !== approved.restricted || result.download !== approved.download ||
      claim.stamp !== rawPolicy() || game.user !== claim.user) refuse(unavailable);
  return {path: result.path, vault: true};
}

async function finish({job, world}) {
  try { await call("finish", {job, world}); }
  catch { ui.notifications.warn("The host will release unused capacity when the reservation expires."); }
}

module.exports = {policy, coverage, authorize, transferApproval, write, finish};
