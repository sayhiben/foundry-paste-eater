const {CLIPBOARD_IMAGE_MODULE_ID} = require("../constants");
const {readPasteRules} = require("../settings/paste-rules");

// Keep registrations tied to rendered controls. A replacement DOM node needs
// fresh ownership evidence and an explicit registration from its sheet.
const bindings = new WeakMap();
const identifier = /^[\w.-]{1,100}$/;
const supported = new Set(["image", "video", "pdf", "audio", "texture", "captions"]);

function registerPasteTarget(config) {
  const {packageId, application, documentType, element, field, kinds} = config;
  const doc = application?.document ?? application?.object;
  if (!element?.ownerDocument || !doc || doc.documentName !== documentType ||
      ![packageId, field, documentType].every(id => typeof id === "string" && identifier.test(id)) ||
      !Array.isArray(kinds) || !kinds.length || !kinds.every(kind => supported.has(kind)) ||
      (kinds.includes("captions") && typeof config.track !== "function") ||
      !["canEdit", "preview", "apply", "cancel"].every(name => typeof config[name] === "function")) {
    throw new TypeError("A paste target requires an exact field, document, supported kinds and lifecycle callbacks.");
  }
  const entries = bindings.get(element) || new Map();
  const key = [documentType, application.constructor.name, field].join("/");
  const entry = {...config, doc, key, kinds: [...kinds]};
  entries.set(packageId, entry);
  bindings.set(element, entries);
  return () => {
    if (entries.get(packageId) === entry) entries.delete(packageId);
  };
}

function active(entry) {
  const {element, application: app, documentType, doc, packageId} = entry;
  const root = app.element?.nodeType === 1 ? app.element : app.element?.[0];
  const control = element.getRootNode()?.host || element;
  return (game.system?.id === packageId || game.modules?.get(packageId)?.active) &&
    root?.isConnected && root.contains(control) && element.isConnected &&
    !element.ownerDocument.defaultView?.closed && !entry.readOnly && app.isEditable !== false &&
    !control.closest("[hidden], [inert], :disabled, [readonly], [aria-disabled=true], [aria-readonly=true]") &&
    !element.matches(":disabled, [readonly]") && (app.document ?? app.object) === doc &&
    doc.documentName === documentType && !doc.compendium?.locked && !doc.pack?.locked &&
    doc.canUserModify?.(game.user, "update") === true;
}

function candidates(element) {
  const entries = bindings.get(element);
  try {
    return entries ? [...entries.values()].filter(active) : [];
  } catch {
    return [];
  }
}

function resolveRegistration(element, kind, {offer = false} = {}) {
  const matches = candidates(element).filter(entry => entry.kinds.includes(kind));
  if (matches.length < 2) return matches[0];
  const {key} = matches[0];
  if (matches.some(entry => entry.key !== key)) return null;
  const pref = "adapter/" + key + "/" + kind;
  const rules = readPasteRules();
  const chosen = matches.find(entry => entry.packageId === rules[pref]);
  if (chosen || !offer || !game.user.isGM) return chosen;
  // Never replay this paste. Only the next deliberate gesture can send a file.
  const buttons = {cancel: {label: "Keep native paste"}};
  matches.forEach(({packageId}, index) => {
    buttons["choice" + index] = {
      label: packageId,
      callback: async () => {
        if (game.user.isGM) await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "paste-rules",
          JSON.stringify({...readPasteRules(), [pref]: packageId}));
      },
    };
  });
  const DialogConstructor = Reflect.get(globalThis, "Dialog");
  new DialogConstructor({
    title: "Choose a paste handler",
    content: "<p>Several packages support this field. Choose a world default for future pastes here, then paste again.</p>",
    buttons, default: "cancel",
  }).render(true);
  return null;
}

module.exports = {registerPasteTarget, candidates, resolveRegistration};
