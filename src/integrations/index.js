const {IntegrationRegistry} = require("./registry");
const {gestureUploads, validUploadRoute} = require("../storage/gesture-uploads");
const {collectCreatedDocuments} = require("../paste/created-documents");

const registry = new IntegrationRegistry();

// Bundled adapters belong here. The public wrapper deliberately never forwards
// the internal registration flag or returns the registry itself.
function initIntegrations() {
  // Wait for the core modules to finish loading before adapters import their helpers.
  const builtIns = [
    require("./adapters/quick-insert").quickInsert,
    require("./adapters/tagger").tagger,
    require("./adapters/sequencer").sequencer,
    require("./adapters/monks-active-tiles").monksActiveTiles,
    require("./adapters/tidy5e").tidy5e,
    require("./adapters/tokenizer").tokenizer,
    require("./systems/shadowdark").shadowdark,
    require("./adapters/dd-import").ddImport,
    require("./systems/dnd5e").dnd5e,
    require("./systems/pf2e").pf2e,
    require("./adapters/tokenmagic").tokenMagic,
    require("./adapters/mass-edit").massEdit,
    require("./adapters/item-piles").itemPiles,
    require("./adapters/monks-enhanced-journal").monksEnhancedJournal,
    require("./systems/coc7").coc7,
    require("./systems/ars").ars,
    require("./systems/swade").swade,
    require("./systems/lancer").lancer,
    require("./systems/daggerheart").daggerheart,
    require("./systems/shadowrun2e").shadowrun2e,
    require("./systems/swords-wizardry").swordsWizardry,
  ];
  for (const adapter of builtIns) {
    // Module enablement reloads the world. The API itself may appear after init.
    if (!adapter.moduleId || game.modules.get(adapter.moduleId)?.active) registry.register(adapter, true);
  }
  registry.initAll();
}

function registerIntegration(adapter) {
  return registry.register(adapter);
}

// Explicit clipboard commands (for example a portrait menu) use the same
// validation, workflow lock and storage accounting as a selected action.
async function uploadFile(file, route = "") {
  const {_clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");
  const {canUpload} = require("../paste/document-files");
  const user = game.user;
  const current = () => game.ready !== false && game.user === user && canUpload();
  if (registry.inspecting || !validUploadRoute(route) || !file?.size || !current()) {
    throw new Error("Upload unavailable.");
  }
  let path;
  const completed = await _clipboardExecutePasteWorkflow(async () => {
    const uploads = gestureUploads([file], [route], current);
    try {
      uploads.start();
      path = await uploads.ensureUploaded(file, route);
      return true;
    } finally {
      await uploads.close();
    }
  }, {respectCopiedObjects: false, privateChat: true, notifyError: false});
  if (!completed || !path) throw new Error("Upload unavailable.");
  return path;
}

// Keep boolean and other legacy return values at the workflow boundary.
// The action itself returns only documents from this successful invocation.
function coreAction(target, kind, label, workflow) {
  return {
    id: "core:" + target + "-" + kind, label, kind, priority: 10, icon: "fa-solid fa-paste",
    async execute() {
      const {result, documents, kind: resolvedKind} = await collectCreatedDocuments(workflow);
      this.result = result;
      this.kind = resolvedKind ?? kind;
      return documents;
    },
  };
}

async function runCoreAction(target, kind, workflow, draft = "") {
  if (!registry.entries.size) return workflow();
  // Explicit drafts may contain a protected URL even when the user elects
  // to save it. Don't forward the resulting Journal or page to observers.
  const links = draft.match(/https?:\/\/[^\s<>"']+/gi);
  if (links?.some(require("../storage/link-policy").isPrivateLink)) return workflow();
  const action = coreAction(target, kind, "Paste", workflow);
  const docs = await action.execute();
  await registry.notifyDocumentsCreated(docs, {target, kind: action.kind});
  return action.result;
}

module.exports = {registry, initIntegrations, registerIntegration, uploadFile, coreAction, runCoreAction};
