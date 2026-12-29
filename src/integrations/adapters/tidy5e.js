const {compatibleFormat} = require("../../storage/media-capabilities");
const {gestureUploads} = require("../../storage/gesture-uploads");
const {withDialogFocus} = require("../../ui/dialog-focus");

const ID = "tidy5e-sheet";
const ROUTE = "portraits";
const COMMAND = "Paste Image from Clipboard";
const EDITABLE = "input, textarea, select, [contenteditable], [role=textbox], [role=searchbox], prose-mirror, .ProseMirror, .editor-content, file-picker";
const NATIVE = EDITABLE + ", button, " +
  ".foundry-paste-eater-portrait, [data-edit]:not(img[data-action=editImage][data-edit=img])";
const images = ["image/png", "image/jpeg", "image/webp"];
let api;

function tidy(app) {
  return game.system?.id === "dnd5e" && game.modules.get(ID)?.active && api?.isTidy5eSheet?.(app) === true;
}

function artworkFile(ctx) {
  const [file] = ctx.files;
  return ctx.kind === "image" && ctx.files.length === 1 && images.includes(file.type) && file.size > 0 &&
    compatibleFormat({blob: file}, "image");
}

function nativeControl(ctx) {
  return !!ctx.activeElement?.closest?.(NATIVE) ||
    !!ctx.rawEvent?.composedPath?.().some(element => element?.matches?.(NATIVE));
}

// The header command can return focus from its menu button to the sheet.
// An editor inside that same sheet is a different paste destination.
function artworkFocus(root) {
  const active = root.ownerDocument.activeElement;
  if (!root.contains(active)) return false;
  for (let focus = active; focus; focus = focus.shadowRoot?.activeElement) {
    if (focus.closest(EDITABLE)) return false;
  }
  return true;
}

// Tidy 15.3 uses a separate edit/play switch. Its mode hook can additionally
// lock a rendered sheet even for an owner. Respect both for Tokenizer as well.
function editableArtwork(app, doc) {
  if (!app?.rendered || app.document !== doc || !app.element?.isConnected || !app.isEditable ||
      app.minimized || app.isView || !doc?.isOwner || doc.locked || !doc.id || !doc.uuid ||
      (doc.pack && doc.compendium?.locked !== false) || doc.canUserModify?.(game.user, "update") !== true) return false;
  if (doc.isToken ? doc.token?.actor !== doc : doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
  if (tidy(app)) return app.sheetMode === 2 && app._context?.data?.unlocked !== false;
  const Sheet = foundry.applications.sheets?.ActorSheetV2 ?? foundry.applications.api?.DocumentSheetV2;
  return !app.options?.classes?.includes(ID) && (!Sheet || app instanceof Sheet);
}

function target(app, doc) {
  if (!["Actor", "Item"].includes(doc?.documentName) || !tidy(app) || !editableArtwork(app, doc)) return null;
  const {uuid, img, parent} = doc;
  const root = app.element;
  const user = game.user;
  const isCurrent = () => game.user === user && game.ready !== false && tidy(app) &&
    app.element === root && artworkFocus(root) &&
    doc.uuid === uuid && doc.img === img && doc.parent === parent && editableArtwork(app, doc) &&
    require("../../paste/document-files").canUpload() &&
    !require("../../paste/workflow-runner")._clipboardTokenizerOpen();
  return {doc, root, isCurrent};
}

async function save({doc, root, isCurrent}, file, ensureUploaded) {
  if (!isCurrent()) return false;
  let stage = "upload";
  try {
    const options = doc.documentName === "Actor" ? {
      frame: "portrait", doc: root.ownerDocument,
      confirm: "This sheet saves immediately. Replace the Actor image for " + doc.name + "?",
    } : undefined;
    if (!options) {
      const {confirmPortrait} = require("../../paste/portraits");
      const yes = await withDialogFocus(render => confirmPortrait({document: doc}, render), root.ownerDocument.activeElement);
      if (!yes || !isCurrent()) return false;
    }
    const path = await ensureUploaded(file, ROUTE, options);
    if (!path || !isCurrent()) return false;
    stage = "save";
    await require("../../paste/portraits").savePortrait(doc, path);
    return true;
  } catch {
    ui.notifications.error(stage === "upload" ? "Could not upload the image. Check the sheet and upload permissions."
      : "The image uploaded, but the artwork could not be saved. Check update permissions.");
    return false;
  }
}

// Only an explicit command can read the clipboard. Bound both the permission
// prompt and getType(), and never move a late result to a different sheet.
async function readImage(root) {
  const win = root.ownerDocument.defaultView;
  let timer, expire;
  const onFocus = () => { if (!artworkFocus(root)) expire(); };
  const timeout = new Promise(resolve => {
    expire = () => resolve(null);
    timer = win.setTimeout(expire, 10000);
    win.addEventListener("blur", expire, {once: true});
    win.addEventListener("focusin", onFocus, true);
  });
  try {
    const items = await Promise.race([win.navigator.clipboard.read(), timeout]);
    if (!items || !artworkFocus(root)) return null;
    const candidates = Array.from(items).filter(item => item.types.some(type => images.includes(type)));
    if (candidates.length !== 1) return false;
    const [item] = candidates;
    const type = images.find(type => item.types.includes(type));
    const blob = await Promise.race([item.getType(type), timeout]);
    if (!blob) return null;
    return blob.size && blob.type === type && compatibleFormat({blob}, "image")
      ? new win.File([blob], "portrait." + type.split("/")[1], {type}) : false;
  } finally {
    win.clearTimeout(timer);
    win.removeEventListener("blur", expire);
    win.removeEventListener("focusin", onFocus, true);
  }
}

async function command(app) {
  try {
    const plan = target(app, app?.document);
    if (!plan || plan.doc.documentName !== "Actor") return false;
    const {root, isCurrent} = plan;
    if (!root.contains(root.ownerDocument.activeElement)) root.focus({preventScroll: true});
    if (!isCurrent()) return false;
    const {_clipboardExecutePasteWorkflow} = require("../../paste/workflow-runner");
    return await _clipboardExecutePasteWorkflow(async () => {
      let file;
      try {
        file = await readImage(root);
      } catch {
        ui.notifications.info("Clipboard access was blocked. Focus the sheet and press Ctrl+V or Cmd+V.");
        return false;
      }
      if (!file || !isCurrent()) {
        ui.notifications.info(file === false ? "Copy one PNG, JPEG or WebP image first."
          : "The clipboard request expired or the sheet changed. Try again on the intended sheet.");
        return false;
      }
      const uploads = gestureUploads([file], [ROUTE], isCurrent);
      try {
        uploads.start();
        return await save(plan, file, uploads.ensureUploaded);
      } finally {
        await uploads.close();
      }
    }, {respectCopiedObjects: false, privateChat: true, notifyError: false});
  } catch {
    ui.notifications.error("Could not use the clipboard command on this sheet.");
    return false;
  }
}

async function register(readyApi) {
  if (api || !readyApi || !game.modules.get(ID)?.active) return;
  api = readyApi;
  try {
    if (typeof api.registerActorPortraitCommands === "function") {
      await api.registerActorPortraitCommands([{
        label: COMMAND, iconClass: "fa-solid fa-paste",
        enabled: ({actor}) => !!actor?.isOwner,
        execute({actor}) {
          try {
            const apps = require("../../field-targets")._clipboardIterateApplicationInstances()
              .filter(app => app.rendered && app.document === actor && app.element?.contains?.(app.element.ownerDocument.activeElement));
            return apps.length === 1 && command(apps[0]);
          } catch {
            return false;
          }
        },
      }]);
    } else {
      await api.registerActorHeaderControls?.({controls: [{
        label: COMMAND, icon: "fa-solid fa-paste", ownership: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER,
        onClickAction() { return command(this); },
      }]});
    }
  } catch {
    console.warn("[foundry-paste-eater] Tidy 5e could not register its clipboard command.");
  }
}

const tidy5e = {
  moduleId: ID, label: "Tidy 5e Sheets", targets: ["sheet"], kinds: ["image"], subfolders: [ROUTE],
  onInit() { Hooks.once("tidy5e-sheet.ready", register); },
  onReady() { register(game.modules.get(ID)?.api); },
  shouldYield(ctx) { return tidy(ctx.activeWindow) && nativeControl(ctx); },
  resolveActions(ctx) {
    if (!artworkFile(ctx) || nativeControl(ctx)) return [];
    const plan = target(ctx.activeWindow, ctx.activeDocument);
    if (!plan?.isCurrent()) return [];
    return [{
      id: "tidy5e:set-artwork", label: "Set " + plan.doc.name + " Portrait / Artwork",
      icon: "fa-solid fa-image-portrait", priority: 85, isCurrent: plan.isCurrent,
      execute(c) { return save({...plan, isCurrent: c.isCurrent}, c.files[0], c.ensureUploaded); },
    }];
  },
};

module.exports = {tidy5e, artworkFile, editableArtwork, nativeControl};
