const {_clipboardEscapeHtml} = require("../text");

const ACTION = 'header.sheet-header img[data-action="editImage"][data-edit="img"]';
const ACTION_OWNERS = new Set(["Actor", "Item", "Macro", "ActiveEffect", "Cards", "RollTable"]);

function editablePortrait(app, doc) {
  const Sheet = foundry.applications.api?.DocumentSheetV2;
  if (!Sheet || !(app instanceof Sheet) || app.document !== doc || !app.isEditable || app.isView ||
      (doc.pack && doc.compendium?.locked !== false)) return false;
  if (doc.documentName === "User" && !game.user.isGM && doc.id !== game.user.id) return false;
  if (doc.documentName === "Adventure") {
    const Exporter = foundry.applications.sheets?.AdventureExporter;
    if (!Exporter || !(app instanceof Exporter) || !game.user.isGM || !doc.pack) return false;
  } else if (!doc.id) return false;
  if (doc.isToken) {
    if (doc.token?.actor !== doc) return false;
  } else if (doc.id && !doc.pack && doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
  return doc.canUserModify?.(game.user, "update") ?? doc.isOwner === true;
}

function imageAction(app) {
  const doc = app?.document;
  if (!ACTION_OWNERS.has(doc?.documentName) || !editablePortrait(app, doc)) return null;
  if (doc.documentName === "RollTable" && !require("../ui/table-results").tableReady(app, doc)) return null;
  if (doc.documentName === "Cards" && (!require("../integrations/systems/receivers").canEdit(doc) ||
      app.options?.form?.submitOnChange)) return null;
  const images = app.form?.querySelectorAll(ACTION);
  if (images?.length !== 1) return null;
  const image = images[0];
  if (!image.isConnected || image.closest("prose-mirror, .editor, [contenteditable], [disabled], [inert], [aria-disabled=true]")) return null;
  return image;
}

// Keep Foundry's normal click action. Keyboard users can focus the image itself.
function _clipboardOnRenderPortrait(app) {
  const image = imageAction(app);
  if (!image) return;
  image.tabIndex = 0;
  image.setAttribute("aria-keyshortcuts", "Control+V Meta+V");
  image.setAttribute("aria-description", "Paste an image here, or click to browse.");
  image.classList.add("foundry-paste-eater-portrait");
}

function portraitTarget(field, app, appRoot) {
  if (!field?.matches?.("img.foundry-paste-eater-portrait") || imageAction(app) !== field ||
      app.isVisible === false || field.checkVisibility?.({visibilityProperty: true}) === false) return null;
  const doc = app.document;
  return {
    app, appRoot, field, fieldName: "img", document: doc, documentName: doc.documentName,
    mediaKinds: ["image"], pickerType: "image", imageAction: true, initialValue: field.getAttribute("src"),
    originalPortrait: doc.img, ownerDocument: field.ownerDocument,
    immediate: Boolean(app.options?.form?.submitOnChange),
  };
}

function portraitPicker(app, doc, picker, field) {
  return editablePortrait(app, doc) && picker?.getAttribute("type") === "image" &&
    picker.getAttribute("name") === (doc.documentName === "User" ? "avatar" : "img") &&
    picker.querySelector("input") === field && app.form?.contains(picker);
}

async function confirmPortrait(target, render) {
  const doc = target.document;
  return await foundry.applications.api.DialogV2.confirm({
    ...(render && {render}),
    window: {title: "Replace artwork now?"},
    content: `<p>This sheet saves immediately. Replace the ${doc.documentName} image for <strong>${_clipboardEscapeHtml(doc.name)}</strong>?</p>
      <p>Only this image will change. Cancel to keep the current artwork without uploading.</p>`,
    yes: {label: "Replace image"},
    no: {label: "Cancel", default: true},
    rejectClose: false,
  }) === true;
}

function savePortrait(doc, img) {
  const src = doc.documentName === "Actor" && doc.prototypeToken?.texture?.src;
  // Foundry 14 Actor._preUpdate copies a new portrait to the prototype
  // for default art. The server uses the base icon even when a system
  // supplies a different client default. Keep either in the same update.
  if (src && (src === doc.constructor.DEFAULT_ICON || src === globalThis.CONST?.DEFAULT_TOKEN ||
      doc.constructor.getDefaultArtwork?.({...doc.toObject(), img})?.texture?.src === src)) {
    return doc.update({img, "prototypeToken.texture.src": src}, {diff: false});
  }
  return doc.update({img});
}

module.exports = {_clipboardOnRenderPortrait, portraitTarget, portraitPicker, confirmPortrait, savePortrait};
