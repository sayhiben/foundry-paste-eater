const {check, checkOutput, limits, refuse} = require("./budgets");

// Workflow-runner takes the single-client lock before opening a batch.
// This is transient accounting for that client, never a storage reservation.
const derivatives = new WeakSet();
const recent = [];
let active;

function markDerivative(file) {
  derivatives.add(file);
  return file;
}

function artifactKind(file) {
  return derivatives.has(file) ? "derivative" : "original";
}

function checkArtifacts(artifacts) {
  checkOutput(...artifacts);
  const rules = limits();
  for (const {kind, size} of artifacts) {
    if (kind === "preview" || kind === "poster") check(size, rules.previewBytes, "preview bytes");
    else if (!["derivative", "original"].includes(kind)) refuse("Unknown attachment output.");
  }
}

function startUploads() {
  active = {files: [], pending: new Set(), attempts: 0, attemptedBytes: 0};
}

function finishUploads(completed) {
  const operation = active;
  active = null;
  if (operation?.host) void require("./authority").finish(operation.host);
  if (!operation?.attempts) return;
  const {files, attempts} = operation;
  const incomplete = files.length > 0 && (!completed || attempts > files.length);
  if (game.user.isGM) {
    recent.unshift({files, attempts, attemptedBytes: operation.attemptedBytes, incomplete, measuredAt: Date.now()});
    if (recent.length > 100) recent.pop();
  }
  if (incomplete) {
    const bytes = files.reduce((total, file) => total + file.size, 0);
    ui.notifications.warn("Upload incomplete. " + bytes + " bytes were saved. Review the destination before retrying.");
  }
}

function recentUploads() {
  return game.user.isGM ? recent : [];
}

async function writeArtifact(file, destination, kind, write) {
  const operation = active;
  const artifact = {size: file.size, kind};
  checkArtifacts(operation ? [...operation.files, ...operation.pending, artifact] : [artifact]);
  if (operation) {
    operation.pending.add(artifact);
    operation.attempts++;
    operation.attemptedBytes += file.size;
  }
  try {
    const result = await require("./authority").write(file, operation, write);
    if (operation && result?.path && !result.error) {
      const {source, bucket = "", target} = destination;
      // Match against visible references in memory. Never retain a signed query.
      const path = String(result.path).split(/[?#]/, 1)[0];
      operation.files.push(result.vault ? {...artifact, source: "vault", bucket: "", target: "", path: ""}
        : {...artifact, source, bucket, target, path});
    }
    return result;
  } finally {
    operation?.pending.delete(artifact);
  }
}

function approveStorage(blob, context) {
  return require("./authority").authorize(blob, context, active);
}

module.exports = {startUploads, finishUploads, recentUploads, writeArtifact, checkArtifacts, markDerivative, artifactKind, approveStorage};
