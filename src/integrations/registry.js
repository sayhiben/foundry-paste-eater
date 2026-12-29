const {validUploadRoute} = require("../storage/gesture-uploads");

const targets = new Set(["canvas", "sheet", "chat", "playlist", "directory", "row"]);
const kinds = new Set(["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"]);
const hooks = ["onInit", "onReady", "isAvailable", "shouldYield", "resolveActions", "onDocumentsCreated"];
const systemSurfaces = {
  canvas: ["empty"],
  directory: ["actors", "items", "journal"],
  sheet: ["editor", "rules", "pilot", "card", "inventory"],
};

function declared(list, allowed) {
  return Array.isArray(list) && list.length && list.every(value => allowed.has(value));
}

function packageId(value) {
  return typeof value === "string" && /^[\w.-]{1,100}$/.test(value);
}

// Snapshot the gates once. Mutating a declaration must never widen its scope
// or allow its teardown to remove a newer registration.
function identity({id, moduleId, systemId}, builtIn = false) {
  const systems = Array.isArray(systemId) ? Array.from(systemId) : [];
  if (typeof systemId === "string") systems.push(systemId);
  if ((moduleId !== undefined && !packageId(moduleId)) ||
      (systemId !== undefined && (!systems.length || !systems.every(packageId))) ||
      (!moduleId && (!builtIn || !systems.length))) {
    throw new TypeError("An integration needs a valid module or system scope.");
  }
  if (id === undefined && !systems.length) id = "module:" + moduleId;
  if (typeof id !== "string" || !/^(module|system):[\w.-]{1,100}$/.test(id) ||
      (!builtIn && id !== "module:" + moduleId)) {
    throw new TypeError("Invalid integration ID for this package.");
  }
  return Object.freeze({id, moduleId, systems: Object.freeze(systems)});
}

function matchesEnvironment({moduleId, systems}, environment) {
  return (!systems.length || systems.includes(environment.system?.id)) &&
    (!moduleId || environment.modules?.get(moduleId)?.active === true);
}

function isSystemAdapter(entry) {
  return entry.builtIn && entry.identity.systems.length > 0;
}

function inspection(entry, metadata, internal) {
  if (!entry.builtIn) return metadata;
  if (!isSystemAdapter(entry)) return internal ?? metadata;
  if (!systemSurfaces[metadata.target]?.includes(internal?.surface) ||
      (internal.receiverId != null && internal.receiverId !== entry.identity.id)) return null;
  if (metadata.target === "canvas" && (metadata.controlledTokens?.length || metadata.controlledTiles?.length)) return null;

  // Only the router can provide a verified receiver. Keep raw events, file
  // bytes and alternate representations out of a system recognizer's view.
  const text = metadata.files?.length ? null : internal.text ?? null;
  return Object.freeze({...metadata, surface: internal.surface, text, folder: internal.folder ?? null});
}

function warn(entry, phase) {
  // Adapter errors can contain the entire clipboard, an upload path or a signed URL.
  console.warn("[foundry-paste-eater] Integration hook failed", entry.identity.moduleId ?? entry.identity.id, phase);
}

function validAction(action) {
  return typeof action?.id === "string" && /^(?!core:)[\w.-]+:[\w.-]+$/.test(action.id) &&
    typeof action.label === "string" && action.label.trim() && Number.isFinite(action.priority) &&
    typeof action.icon === "string" && /^fa-[\w-]+(?: fa-[\w-]+)*$/.test(action.icon) &&
    typeof action.execute === "function";
}

/** One registration per identity. Only bundled integrations get internal views. */
class IntegrationRegistry {
  entries = new Map();
  initialized = false;
  ready = false;
  inspecting = false;

  register(adapter, builtIn = false) {
    const scope = identity(adapter, builtIn);
    const {label, application, subfolders = []} = adapter;
    const previous = this.entries.get(scope.id);
    if (previous && previous.builtIn !== builtIn) {
      throw new TypeError("Bundled and public integrations cannot replace each other.");
    }
    if (typeof label !== "string" || !label.trim() ||
        !declared(adapter.targets, targets) || !declared(adapter.kinds, kinds) ||
        (!builtIn && adapter.targets.includes("sheet") && !application) ||
        !Array.isArray(subfolders) || !subfolders.every(validUploadRoute) ||
        hooks.some(key => adapter[key] != null && typeof adapter[key] !== "function")) {
      throw new TypeError("An integration needs a package ID, label, scoped targets, kinds and valid callbacks.");
    }
    const entry = {
      identity: scope, adapter, builtIn, application, subfolders: new Set(["", ...subfolders]),
      targets: new Set(adapter.targets), kinds: new Set(adapter.kinds),
    };
    this.entries.set(scope.id, entry);
    if (this.ready) this.active(entry);
    else this.initialize(entry);
    return () => {
      if (this.entries.get(scope.id) === entry) this.entries.delete(scope.id);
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

  enabled(entry) {
    return this.entries.get(entry.identity.id) === entry && matchesEnvironment(entry.identity, game);
  }

  initialize(entry) {
    if (!this.initialized || entry.initialized || !this.enabled(entry)) return;
    entry.initialized = true;
    this.call(entry, "onInit");
  }

  active(entry) {
    this.initialize(entry);
    if (!this.enabled(entry) || this.call(entry, "isAvailable") !== true) return false;
    // Foundry only fires ready once. An API that appeared later still needs
    // its ready hook before its first veto, action or document callback.
    if (this.ready && !entry.ready && this.enabled(entry)) {
      entry.ready = true;
      this.call(entry, "onReady");
    }
    return this.enabled(entry);
  }

  initAll() {
    this.initialized = true;
    for (const entry of this.entries.values()) this.initialize(entry);
  }

  readyAll() {
    this.ready = true;
    for (const entry of this.entries.values()) this.active(entry);
  }

  matches(entry, {target, kind, activeWindow = null}, {systemsOnly = false} = {}) {
    return (!systemsOnly || isSystemAdapter(entry)) && entry.targets.has(target) && entry.kinds.has(kind) &&
      (target !== "sheet" || entry.builtIn || entry.application === activeWindow);
  }

  scoped(scope, options) {
    return Array.from(this.entries.values()).filter(entry => this.matches(entry, scope, options) && this.active(entry));
  }

  // File selection needs the same vetoes without resolving actions for
  // files the user may never choose.
  checkVetoes(metadata, internal, options) {
    const entries = [];
    for (const entry of Array.from(this.entries.values())) {
      if (!this.matches(entry, metadata, options)) continue;
      const view = inspection(entry, metadata, internal);
      if (!view || !this.active(entry)) continue;
      if (this.call(entry, "shouldYield", view) === true) return null;
      entries.push({entry, view});
    }
    return entries;
  }

  shouldYield(metadata, internal, options) {
    return this.checkVetoes(metadata, internal, options) === null;
  }

  /** null yields the whole event, [] means no adapter action. */
  inspect(metadata, internal, options) {
    const entries = this.checkVetoes(metadata, internal, options);
    return entries ? this.resolve(entries) : null;
  }

  resolve(entries) {
    const actions = new Map();
    for (const {entry, view} of entries) {
      try {
        if (!this.active(entry)) continue;
        const candidates = this.call(entry, "resolveActions", view);
        if (!Array.isArray(candidates) || !this.enabled(entry)) continue;
        for (const action of candidates) {
          if (!validAction(action) || actions.has(action.id)) continue;
          const {id, label, icon, priority, exclusive, execute} = action;
          actions.set(id, {id, label, icon, priority, exclusive: exclusive === true, entry,
            confirmChoice: entry.builtIn && action.confirmChoice === true,
            isCurrent: entry.builtIn && typeof action.isCurrent === "function" ? action.isCurrent.bind(action) : undefined,
            execute: ctx => this.active(entry) && execute.call(action, ctx)});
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

module.exports = {IntegrationRegistry, identity, matchesEnvironment, warn};
