// Only the paste workflow holding the single-client lock may collect results.
// Record the values returned from specific create calls, never world hooks:
// another user (or an unrelated Foundry dialog) can create documents in parallel.
let active;

// A URL's advertised type may change after download or fallback. Keep the
// resolved kind with this action's results, including any backing Actor.
function recordCreationKind(kind) {
  if (active) active.kind = kind;
}

function recordCreated(created) {
  if (!active) return created;
  for (const doc of Array.isArray(created) ? created : [created]) {
    if (!doc?.id) continue;
    const key = doc.uuid || doc;
    if (!active.documents.has(key)) active.documents.set(key, doc);
  }
  return created;
}

async function collectCreatedDocuments(workflow) {
  if (active) throw new Error("A paste is already collecting document results.");
  active = {documents: new Map(), kind: undefined};
  try {
    const result = await workflow();
    if (result === false || result === null) return {result, documents: []};
    // Only a PasteAction's explicit Document[] signifies additional creations.
    // Legacy workflows keep returning booleans or their own result objects.
    if (Array.isArray(result)) {
      recordCreated(result.filter(doc => typeof doc?.uuid === "string" && doc.uuid &&
        typeof doc.documentName === "string" && doc.documentName));
    }
    return {result, documents: Array.from(active.documents.values()), kind: active.kind};
  } finally {
    active = null;
  }
}

module.exports = {collectCreatedDocuments, recordCreated, recordCreationKind};
