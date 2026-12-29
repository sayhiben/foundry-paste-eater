const {validUploadRoute} = require("../storage/gesture-uploads");

const targets = new Set(["canvas", "sheet", "chat", "playlist", "directory", "row"]);
const kinds = new Set(["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"]);
const hooks = ["onInit", "onReady", "isAvailable", "shouldYield", "resolveActions", "onDocumentsCreated"];

function declared(list, allowed) {
  return Array.isArray(list) && list.length && list.every(value => allowed.has(value));
}

function warn(entry, phase) {
  // Adapter errors can contain the entire clipboard, an upload path or a signed URL.
  console.warn("[foundry-paste-eater] Integration hook failed", entry.moduleId, phase);
}

function validAction(action) {
  return typeof action?.id === "string" && /^(?!core:)[\w.-]+:[\w.-]+$/.test(action.id) &&
    typeof action.label === "string" && action.label.trim() && Number.isFinite(action.priority) &&
    typeof action.icon === "string" && /^fa-[\w-]+(?: fa-[\w-]+)*$/.test(action.icon) &&
    typeof action.execute === "function";
}

/** One registration per package. Only built-ins may inspect the internal context. */
class IntegrationRegistry {
  entries = new Map();
  initialized = false;
  ready = false;
  inspecting = false;

  register(adapter, builtIn = false) {
    const {moduleId, label, application, subfolders = []} = adapter;
    if (typeof moduleId !== "string" || !/^[\w.-]{1,100}$/.test(moduleId) ||
        typeof label !== "string" || !label.trim() ||
        !declared(adapter.targets, targets) || !declared(adapter.kinds, kinds) ||
        (!builtIn && adapter.targets.includes("sheet") && !application) ||
        !Array.isArray(subfolders) || !subfolders.every(validUploadRoute) ||
        hooks.some(key => adapter[key] != null && typeof adapter[key] !== "function")) {
      throw new TypeError("An integration needs a package ID, label, scoped targets, kinds and valid callbacks.");
    }
    const entry = {
      moduleId, adapter, builtIn, application, subfolders: new Set(["", ...subfolders]),
      targets: new Set(adapter.targets), kinds: new Set(adapter.kinds),
    };
    this.entries.set(moduleId, entry);
    this.initialize(entry);
    return () => {
      if (this.entries.get(moduleId) === entry) this.entries.delete(moduleId);
    };
  }

  // A native event cannot wait for an asynchronous veto or candidate list.
  // Observe rejected promises even for accidental async implementations.
  call(entry, hook, ctx = undefined) {
    const previous = this.inspecting;
    this.inspecting = true;
    try {
      const fn = entry.adapter[hook];
      if (fn == null) return hook === "isAvailable";
      const value = fn.call(entry.adapter, ctx);
      if (typeof value?.then !== "function") return value;
      void Promise.resolve(value).catch(() => warn(entry, hook));
    } catch {
      warn(entry, hook);
    } finally {
      this.inspecting = previous;
    }
  }

  active(entry) {
    return this.entries.get(entry.moduleId) === entry && game.modules.get(entry.moduleId)?.active &&
      this.call(entry, "isAvailable") === true;
  }

  initialize(entry) {
    if (!this.initialized || !game.modules.get(entry.moduleId)?.active) return;
    if (!entry.initialized) {
      entry.initialized = true;
      this.call(entry, "onInit");
    }
    if (this.ready && !entry.ready && this.active(entry)) {
      entry.ready = true;
      this.call(entry, "onReady");
    }
  }

  initAll() {
    this.initialized = true;
    for (const entry of this.entries.values()) this.initialize(entry);
  }

  readyAll() {
    this.ready = true;
    for (const entry of this.entries.values()) this.initialize(entry);
  }

  matches(entry, {target, kind, activeWindow = null}) {
    return entry.targets.has(target) && entry.kinds.has(kind) &&
      (target !== "sheet" || entry.builtIn || entry.application === activeWindow);
  }

  scoped(scope) {
    return Array.from(this.entries.values()).filter(entry => this.matches(entry, scope) && this.active(entry));
  }

  /** null yields the whole event, [] means no adapter action. */
  inspect(metadata, internal) {
    const entries = [];
    for (const entry of Array.from(this.entries.values())) {
      if (!this.matches(entry, metadata) || !this.active(entry)) continue;
      if (this.call(entry, "shouldYield", entry.builtIn ? internal : metadata) === true) return null;
      entries.push(entry);
    }
    const actions = new Map();
    for (const entry of entries) {
      try {
        if (!this.active(entry)) continue;
        const candidates = this.call(entry, "resolveActions", entry.builtIn ? internal : metadata);
        if (!Array.isArray(candidates)) continue;
        for (const action of candidates) {
          if (!validAction(action) || actions.has(action.id)) continue;
          const {id, label, icon, priority, exclusive, execute} = action;
          actions.set(id, {id, label, icon, priority, exclusive: exclusive === true, execute: execute.bind(action), entry});
        }
      } catch {
        warn(entry, "resolveActions");
      }
    }
    return Array.from(actions.values());
  }

  async notifyDocumentsCreated(docs, scope, selected = null, selectedContext = null) {
    if (!docs.length || (scope.target === "chat" && docs.some(doc => doc.blind || doc.whisper?.length))) return;
    const summary = Object.freeze({target: scope.target, kind: scope.kind});
    for (const entry of Array.from(this.entries.values())) {
      try {
        if (!this.matches(entry, scope) || !this.active(entry) || !entry.adapter.onDocumentsCreated) continue;
        await entry.adapter.onDocumentsCreated([...docs], entry === selected ? selectedContext : summary);
      } catch {
        warn(entry, "onDocumentsCreated");
      }
    }
  }
}

module.exports = {IntegrationRegistry, warn};
