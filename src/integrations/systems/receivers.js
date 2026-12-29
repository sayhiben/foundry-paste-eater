const {eachCreateControl} = require("../../ui/directory");
const {explainPasteRule} = require("../../settings/paste-rules");
const {_clipboardCanUseCanvasText} = require("../../settings");

const permissions = {Actor: "ACTOR_CREATE", Item: "ITEM_CREATE", JournalEntry: "JOURNAL_CREATE"};
const directories = {Actor: "actors", Item: "items", JournalEntry: "journal"};
const receivers = new WeakMap();

function hasDirectoryAdapter() {
  const {registry} = require("../index");
  for (const entry of registry.entries.values()) {
    if (entry.builtIn && entry.identity.systems.length && entry.targets.has("directory") &&
        registry.enabled(entry)) return true;
  }
  return false;
}

function canCreate(type, cls = CONFIG[type]?.documentClass) {
  return Object.hasOwn(permissions, type) &&
    (game.user.isGM || game.user.hasPermission?.(permissions[type]) === true) &&
    cls?.canUserCreate?.(game.user) === true;
}

function canEdit(doc) {
  for (let item = doc; item; item = item.parent) {
    if (!item.isOwner || item.locked || item.compendium?.locked || item.pack?.locked ||
        (item.pack && game.packs?.get(item.pack)?.locked) || item.canUserModify?.(game.user, "update") !== true) return false;
  }
  return Boolean(doc);
}

// Only a live world directory's own create control may opt in. This does
// not depend on upload permissions or the current sidebar tab.
function bindDirectory(app, root) {
  if (!Object.hasOwn(directories, app.documentName) || app.collection?.collection || !hasDirectoryAdapter()) return;
  eachCreateControl(app, root, (element, destination) => {
    const {documentName, documentClass, folder, current} = destination;
    receivers.set(element, {
      target: element, app, surface: directories[documentName], folder, directory: true,
      current: () => app.rendered !== false && current() && canCreate(documentName, documentClass),
    });
  });
}

// Internal only. Bind an exact receiver, never a selector, a sheet root or
// a package-supplied DOM attribute. The adapter owns the schema/type check.
function bindSheet(element, {app, receiverId, surface, accepts}) {
  const {registry} = require("../index");
  const entry = registry.entries.get(receiverId);
  const doc = app.document ?? app.object;
  if (!doc || !entry?.builtIn || !entry.identity.systems.length || !entry.targets.has("sheet") || typeof accepts !== "function" ||
      !["rules", "pilot", "card", "inventory", "editor"].includes(surface)) {
    throw new TypeError("An explicit system receiver is required.");
  }
  const receiver = {
    target: element, app, doc, receiverId, surface,
    current() {
      const root = app.element?.nodeType === 1 ? app.element : app.element?.[0];
      return root?.isConnected && root !== element && root.contains(element) &&
        app.rendered !== false && app.isEditable !== false && !app.isView &&
        (app.document ?? app.object) === doc && canEdit(doc) && registry.active(entry) && accepts(doc, element) === true;
    },
  };
  receivers.set(element, receiver);
  return () => {
    if (receivers.get(element) === receiver) receivers.delete(element);
  };
}

function systemReceiver(target) {
  const receiver = receivers.get(target);
  if (!receiver || target.closest("#chat, #chat-message, .chat-input, .macro-command, .secret, dialog, [aria-modal=true]")) return;
  if (receiver.surface !== "editor" && target.closest("input, textarea, [contenteditable], .ProseMirror, prose-mirror")) return;
  const rule = receiver.surface === "editor" ? "editor" : "system";
  try {
    const allowed = receiver.surface === "card"
      ? require("../../paste/document-files").canUpload() && explainPasteRule("field", "image").action !== "native"
      : _clipboardCanUseCanvasText() && explainPasteRule(rule, "text").action !== "native";
    if ((!receiver.directory || hasDirectoryAdapter()) && allowed &&
        receiver.current()) return receiver;
  } catch {
    // Closed applications and lost permissions stop before reading the paste.
  }
}

module.exports = {canCreate, canEdit, bindDirectory, bindSheet, systemReceiver};
