const {_clipboardGetAppFromElement} = require("../../field-targets");
const {verifyLocalFile} = require("../../storage/media-response");
const {checkBatch} = require("../../storage/budgets");
const {journalAccess} = require("../../paste/journal-access");

const ID = "monks-enhanced-journal";
const artwork = new Map([
  ["picture", "Picture"], ["person", "Person"], ["place", "Place"], ["organization", "Organization"],
  ["shop", "Shop"], ["poi", "Point of Interest"],
]);
const images = ["image/png", "image/jpeg", "image/webp"];
const controls = "input, select, textarea, button, a, file-picker, .editor, [contenteditable], .editor-content, .ProseMirror, prose-mirror";

function pageOf(doc) {
  if (doc?.documentName === "JournalEntry") return doc.pages?.size === 1 ? doc.pages.contents[0] : null;
  return doc?.documentName === "JournalEntryPage" ? doc : null;
}

function pageOwner(target) {
  if (!game.modules.get(ID)?.active || !target?.isConnected || target.closest(
    "[inert], [hidden], [disabled], [readonly], [aria-hidden=true], [aria-readonly=true], .tab:not(.active), .secret, .window-header"
  )) return null;
  const {app, appRoot} = _clipboardGetAppFromElement(target);
  if (!appRoot?.classList.contains(ID) || !app?.rendered || !app.isEditable || app.minimized || app.isView ||
      app.element !== appRoot || !appRoot.contains(target.ownerDocument.activeElement)) return null;

  // MEJ 14.02 renders its page sheet into a parent application's content
  // section. Its own tabs.active() points to the current entry or page.
  const sheet = app.subsheet ?? app;
  const doc = pageOf(sheet.document);
  if (!doc || !doc.isOwner || !sheet.isEditable || doc.locked || doc.parent?.locked || doc.compendium?.locked ||
      doc.parent?.compendium?.locked || doc.parent?.pages?.get(doc.id) !== doc ||
      (doc.parent.collection?.get && doc.parent.collection.get(doc.parent.id) !== doc.parent) ||
      doc.canUserModify?.(game.user, "update") !== true) return null;
  if (sheet !== app && (sheet.enhancedjournal !== app || !app.subsheetElement?.contains(target) ||
      pageOf(app.document) !== doc || pageOf(app.tabs?.active?.()?.entity) !== doc)) return null;

  const type = doc.flags?.[ID]?.type ?? doc.parent.flags?.[ID]?.type;
  if (!type || sheet.constructor.type !== type) return null;
  return {target, app, doc, sheet, type};
}

function mejEditorOwner(field) {
  if (!field?.matches('prose-mirror[name="text.content"]')) return null;
  const doc = pageOwner(field)?.doc;
  return doc?.uuid && field.getAttribute("document-uuid") === doc.uuid ? doc : null;
}

function mejSheetTarget(target, event) {
  try {
    if (target.closest(controls) || event?.composedPath?.().some(node => node?.matches?.(controls))) return null;
    const owner = pageOwner(target);
    if (owner && (owner.type === "slideshow" || (artwork.has(owner.type) && "src" in owner.doc))) return owner;
  } catch { /* An optional app can close or change tabs during focus resolution. */ }
  return null;
}

function newSlide(img) {
  return {
    id: foundry.utils.randomID(), img, sizing: "contain", texts: [],
    font: {}, background: {color: ""}, transition: {duration: 5, effect: "fade"},
  };
}

function slideshowAction({app, doc}, files, current) {
  const slides = () => doc.getFlag(ID, "slides") ?? [];
  if (!Array.isArray(slides())) return [];
  const before = JSON.stringify(slides());
  const isCurrent = () => current() && (doc.getFlag(ID, "playstate") ?? "stopped") === "stopped" &&
    JSON.stringify(slides()) === before;
  if (!isCurrent()) return [];
  return [{
    id: "mej:append-slide", label: "Append " + files.length + " slide(s) to " + doc.name,
    icon: "fa-solid fa-images", priority: 100, exclusive: true, isCurrent,
    async execute(c) {
      checkBatch(files);
      const access = journalAccess(doc);
      for (const file of files) {
        if (!c.isCurrent()) return false;
        if (!images.includes((await verifyLocalFile(file)).type)) return false;
      }
      const added = [];
      try {
        for (const file of files) {
          if (!c.isCurrent()) break;
          const path = await c.ensureUploaded(file, "slideshows", {access});
          if (!path) break;
          added.push(newSlide(path));
        }
        if (added.length !== files.length || !c.isCurrent()) throw new Error("Slideshow changed.");
        access.checkAccess();
        await doc.setFlag(ID, "slides", [...slides(), ...added]);
      } catch {
        ui.notifications.warn("Slideshow paste stopped after " + added.length + " confirmed upload(s). Check the slides. Uploaded files were kept.");
        return false;
      }
      if (app.rendered && pageOf(app.document) === doc) await app.render({force: false});
      return true;
    },
  }];
}

const monksEnhancedJournal = {
  moduleId: ID, label: "Monk's Enhanced Journal", targets: ["sheet"], kinds: ["image"],
  editorOwner: mejEditorOwner, subfolders: ["journal-images", "slideshows"],
  resolveActions(ctx) {
    if (ctx.target !== "sheet" || ctx.kind !== "image") return [];
    const files = Array.from(new Set(ctx.files));
    if (!files.length || files.some(file => !images.includes(file?.type))) return [];
    const owner = mejSheetTarget(ctx.activeElement, ctx.rawEvent);
    if (!owner || owner.app !== ctx.activeWindow || owner.doc !== ctx.activeDocument) return [];
    const {doc, type, sheet, app} = owner;
    const current = () => {
      const live = mejSheetTarget(ctx.activeElement);
      return live?.doc === doc && live.type === type && live.sheet === sheet && live.app === app;
    };
    if (type === "slideshow") return slideshowAction(owner, files, current);
    if (files.length !== 1) return [];
    const src = doc.src;
    return [{
      id: "mej:set-sheet-image", label: "Set " + doc.name + " (" + artwork.get(type) + ") Image",
      icon: "fa-solid fa-image", priority: 90, confirmChoice: true, isCurrent: () => current() && doc.src === src,
      async execute(c) {
        if (!c.isCurrent()) return false;
        const access = journalAccess(doc);
        const path = await c.ensureUploaded(files[0], "journal-images", {access});
        access.checkAccess();
        if (!path || !c.isCurrent()) return false;
        return doc.update({src: path});
      },
    }];
  },
};

module.exports = {monksEnhancedJournal, mejSheetTarget, mejEditorOwner};
