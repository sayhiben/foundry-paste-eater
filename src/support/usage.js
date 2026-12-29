// @ts-check

const {recentUploads} = require("../storage/artifacts");
const {_clipboardGetConfiguredUploadRoot} = require("../storage/destination");
const {_clipboardCreateUploadRootKey} = require("./known-roots");
const {requireGM} = require("./privacy");

const day = 86400000;
const amount = n => Number.isSafeInteger(n) && n >= 0;
const artifactChoices = {all: "All artifacts", original: "Original", derivative: "Derivative",
  preview: "Preview", poster: "Poster", staging: "Temporary staging", reference: "Unclassified reference"};
const sharingChoices = {all: "All sharing", shared: "Shared", exclusive: "Exclusive", unknown: "Unknown"};

// A host adapter can supply cached root-level measurements. No credential,
// list, object lookup or remote call is needed by the report itself.
function providerUsage(key) {
  const unknown = {measuredAt: null, usedBytes: null, limitBytes: null, remainingBytes: null,
    state: "Unknown", sharing: "unknown", staging: []};
  const snapshots = [];
  try {
    Hooks.callAll?.("foundryPasteEaterUsage", key, value => snapshots.push(value));
    const now = Date.now();
    const [value] = snapshots;
    if (snapshots.length !== 1 || value?.rootKey !== key || !amount(value.measuredAt) ||
        value.measuredAt > now || !amount(value.usedBytes)) return unknown;
    const {measuredAt, usedBytes, shared} = value;
    const stale = now - measuredAt > day;
    const limitBytes = amount(value.limitBytes) ? value.limitBytes : null;
    const remainingBytes = stale || limitBytes === null ? null : Math.max(0, limitBytes - usedBytes);
    const state = stale ? "Stale" : limitBytes === null ? "No reported limit" :
      usedBytes >= limitBytes ? "At limit" : usedBytes >= limitBytes * 0.8 ? "80% warning" : "Below 80%";
    const sharing = shared === true ? "shared" : shared === false ? "exclusive" : "unknown";
    const staging = [];
    if (Array.isArray(value.staging)) {
      // Each group summarizes objects of the same age and sharing status. Keep
      // only counts and age bounds, even if an adapter also provides names.
      for (const item of value.staging.slice(0, 100)) {
        if (!amount(item?.count) || !item.count || !amount(item.bytes) ||
            !amount(item.newestAt) || item.newestAt > measuredAt) continue;
        staging.push({kind: "staging", count: item.count, size: item.bytes, sharing,
          ageDays: Math.floor((now - item.newestAt) / day),
          review: !stale && sharing === "exclusive" && item.isolated === true && item.unreferenced === true});
      }
    }
    return {measuredAt: new Date(measuredAt).toISOString(), usedBytes, limitBytes,
      remainingBytes, state, sharing, staging};
  } catch {
    return unknown;
  }
}

function preview(items, {kind, sharing, days}) {
  const result = {kind, sharing, days, matches: 0, review: 0, reviewBytes: 0, shared: 0, live: 0, uncertain: 0};
  for (const item of items) {
    if (item.ageDays < days || (kind !== "all" && kind !== item.kind) ||
        (sharing !== "all" && sharing !== item.sharing)) continue;
    result.matches += item.count;
    if (item.sharing === "shared") result.shared += item.count;
    else if (item.referenced) result.live += item.count;
    else if (item.review) {
      result.review += item.count;
      result.reviewBytes += item.size;
    } else result.uncertain += item.count;
  }
  return result;
}

/** @param {{rootKey?: string, kind?: string, sharing?: string, days?: number}} [filters] */
function collectUsage(roots, references, normalize, filters = {}) {
  requireGM();
  const now = Date.now();
  const key = filters?.rootKey || _clipboardCreateUploadRootKey(_clipboardGetConfiguredUploadRoot());
  const root = roots.find(item => item.key === key);
  if (!root) throw new Error("Choose a current or previously configured upload root.");
  const kind = typeof filters?.kind === "string" && Object.hasOwn(artifactChoices, filters.kind) ? filters.kind : "all";
  const sharing = typeof filters?.sharing === "string" && Object.hasOwn(sharingChoices, filters.sharing) ? filters.sharing : "all";
  const days = amount(filters?.days) ? filters.days : 0;
  const provider = providerUsage(root.key);
  const paths = new Map();
  for (const ref of references) {
    paths.set(ref.normalizedPath, (paths.get(ref.normalizedPath) || 0) + 1);
  }
  const operations = recentUploads();
  const session = {
    attempts: 0, confirmedBytes: 0, transferEstimate: 0, incomplete: 0, failed: 0,
    outsideRoots: 0, unobserved: 0, confirmedWrites: 0,
    lastAttempt: operations.length ? new Date(operations[0].measuredAt).toISOString() : null,
  };
  const selected = [];
  const observed = new Set();
  for (const {files, attempts, attemptedBytes, incomplete, measuredAt} of operations) {
    session.attempts += attempts;
    session.transferEstimate += attemptedBytes;
    session.failed += attempts - files.length;
    if (incomplete) session.incomplete++;
    for (const file of files) {
      session.confirmedWrites++;
      session.confirmedBytes += file.size;
      const matches = roots.filter(r => r.source === file.source && r.bucket === file.bucket &&
        (file.target === r.target || file.target.startsWith(r.target + "/")));
      const path = normalize(file.path);
      const refs = paths.get(path) || 0;
      if (!refs) session.unobserved++;
      if (matches.length !== 1) session.outsideRoots++;
      else if (root === matches[0]) {
        observed.add(path);
        selected.push({kind: file.kind, count: 1, size: file.size,
          ageDays: Math.floor((now - measuredAt) / day), referenced: Boolean(refs),
          sharing: refs > 1 || provider.sharing === "shared" ? "shared" : "unknown"});
      }
    }
  }
  // A visible reference without a matching upload has unknown age and bytes.
  // Show it once as excluded when the GM has set no age threshold.
  if (!days) {
    const previews = new Set(references.filter(ref => ref.field.endsWith(".pdfPreview")).map(ref => ref.normalizedPath));
    for (const {normalizedPath, uploadRootKey} of references) {
      if (uploadRootKey !== root.key || observed.has(normalizedPath)) continue;
      observed.add(normalizedPath);
      selected.push({kind: previews.has(normalizedPath) ? "preview" : "reference", count: 1,
        referenced: true, sharing: paths.get(normalizedPath) > 1 || provider.sharing === "shared" ? "shared" : "unknown"});
    }
  }
  const {staging, ...measurement} = provider;
  return {
    session,
    rootKey: root.key,
    rootLabel: root.label,
    distinctPaths: paths.size,
    provider: measurement,
    retention: preview([...selected, ...staging], {kind, sharing, days}),
  };
}

module.exports = {collectUsage, artifactChoices, sharingChoices};
