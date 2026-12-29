// Only the paste workflow holding the single-client lock may collect results.
// Record the values returned from specific create calls, never world hooks:
// another user (or an unrelated Foundry dialog) can create documents in parallel.
let active;

function recordCreated(created) {
  if (!active) return created;
  for (const doc of Array.isArray(created) ? created : [created]) {
    if (!doc?.id) continue;
    const key = doc.uuid || doc;
    if (!active.has(key)) active.set(key, doc);
  }
  return created;
}

async function collectCreatedDocuments(workflow) {
  if (active) throw new Error("A paste is already collecting document results.");
  active = new Map();
  try {
    const result = await workflow();
    if (result === false || result === null) return {result, documents: []};
    // Only a PasteAction's explicit Document[] signifies additional creations.
    // Legacy workflows keep returning booleans or their own result objects.
    if (Array.isArray(result)) {
      recordCreated(result.filter(doc => typeof doc?.uuid === "string" && doc.uuid &&
        typeof doc.documentName === "string" && doc.documentName));
    }
    return {result, documents: Array.from(active.values())};
  } finally {
    active = null;
  }
}

module.exports = {collectCreatedDocuments, recordCreated};
