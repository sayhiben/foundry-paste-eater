const FIELDS = {Note: "icon.custom", Drawing: "texture", Wall: "animation.texture"};

function liveDocument(doc, type) {
  return doc?.documentName === type && doc.parent === canvas.scene && doc.id && !doc.locked &&
    doc.collection?.get?.(doc.id) === doc && require("../context")._clipboardCanUserModifyDocument(doc);
}

// A 14.371 palette holds a temporary document. In select mode it represents
// all controlled objects. Otherwise its change event writes creation defaults.
function placeableArtTarget(field, picker, app, appRoot) {
  const doc = app?.document;
  const type = doc?.documentName;
  const fieldName = picker.getAttribute("name");
  const config = foundry.applications.sheets?.[type + "Config"];
  if (!config || !(app instanceof config) || fieldName !== FIELDS[type] ||
      !app.isEditable || app.isVisible === false || !app.form || app.form !== field.form ||
      !canvas?.scene || doc.parent !== canvas.scene || picker.getAttribute("type") !== "image" ||
      picker.querySelector("input") !== field || field.closest(".tab:not(.active), .hidden, details:not([open])")) return null;

  const value = name => {
    const control = app.form.elements.namedItem(name);
    return control?.matches?.("select:enabled") ? control.value : null;
  };
  if (type === "Note" && value("icon.selected") !== "") return null;
  if (type === "Wall" && (!(Number(value("door")) > 0) || !value("animation.type"))) return null;

  const Palette = foundry.applications.sheets.palette?.[type + "Palette"];
  let palette;
  if (Palette && app instanceof Palette) {
    if (ui.placeablesPalette !== app || !app.layer || app.layer !== canvas.activeLayer || doc.locked) return null;
    const selected = app.isSelect ? [...app.controlled] : [];
    if (app.isSelect) {
      if (!selected.length || !selected.every(item => liveDocument(item, type) &&
          (!canvas.level || item.includedInLevel?.(canvas.level.id) !== false))) return null;
    } else if (!game.user.isGM && !app.documentClass?.canUserCreate?.(game.user)) return null;
    palette = {tool: game.activeTool, level: canvas.level, selected};
  } else if (!liveDocument(doc, type) || app.options?.form?.submitOnChange) return null;

  return {
    app, appRoot, field, fieldName, picker, pickerType: "image", mediaKinds: ["image"],
    initialValue: field.value, ownerDocument: field.ownerDocument, document: doc, documentName: type,
    placeableArt: true, palette,
  };
}

function samePalette(a, b) {
  if (!a || !b) return a === b;
  return a.tool === b.tool && a.level === b.level && a.selected.length === b.selected.length &&
    a.selected.every((doc, index) => doc === b.selected[index]);
}

async function confirmPalette({documentName, palette}) {
  const count = palette.selected.length;
  const change = {Note: "custom icon", Drawing: "fill texture", Wall: "door animation texture"}[documentName];
  return await foundry.applications.api.DialogV2.confirm({
    window: {title: "Paste into the " + documentName + " palette?"},
    content: count
      ? `<p>Stage the ${change} for ${count} selected? Review the palette and choose Apply to change the selection.</p>`
      : `<p>Save this ${change} immediately as your default for future creations? Existing objects stay unchanged.</p>`,
    yes: {label: count ? "Stage image" : "Save default"},
    no: {label: "Cancel", default: true},
    rejectClose: false,
  }) === true;
}

function _clipboardOnRenderDrawingPalette(app) {
  const form = app.form;
  const fill = form?.querySelector('details[data-sync="details-fill"]');
  const field = fill?.querySelector('file-picker[type="image"][name="texture"] input');
  if (!field || !app.isSelect || !app.isEditable || !app.controlled?.length ||
      !app.controlled.every(doc => liveDocument(doc, "Drawing")) ||
      form.querySelector(".foundry-paste-eater-fill")) return;
  const button = form.ownerDocument.createElement("button");
  button.type = "button";
  button.textContent = "Focus fill for paste";
  button.className = "foundry-paste-eater-fill";
  button.addEventListener("click", () => {
    fill.open = true;
    field.focus();
    field.select();
  });
  fill.before(button);
}

module.exports = {placeableArtTarget, samePalette, confirmPalette, _clipboardOnRenderDrawingPalette};
