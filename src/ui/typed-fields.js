const {canEdit} = require("../integrations/systems/receivers");
const {canUpload, documentFile, uploadDocumentFile} = require("../paste/document-files");
const {pickerKind, preparePickerFile} = require("../storage/picker-files");
const {CLIPBOARD_IMAGE_FILE_PICKER} = require("../constants");
const {writeArtifact} = require("../storage/artifacts");
const {explainPasteRule} = require("../settings/paste-rules");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict} = require("../paste/workflow-runner");
const {tableReady} = require("./table-results");

const icon = 'tr[data-result-id] img[data-action="editImage"][data-edit]';

function tableIcons(app) {
  if (app.document?.documentName !== "RollTable" || !tableReady(app, app.document)) return;
  for (const image of app.element.querySelectorAll(icon)) {
    image.tabIndex = 0;
    image.setAttribute("aria-description", "Paste an image for this result.");
  }
}

function resultPickerReady(result, form) {
  const type = form.elements.namedItem("type");
  if (type && type.value !== result.type) return false;
  if (result.type !== "document") return true;
  const uuid = form.elements.namedItem("documentUuid")?.value;
  const name = form.elements.namedItem("name")?.value;
  if (!uuid || uuid !== result.documentUuid) return false;
  // Foundry's TableResultConfig replaces the staged icon on submit if the
  // source name no longer matches. Do not start an upload in that state.
  try {
    const source = foundry.utils.fromUuidSync(uuid);
    return !!source && source.name === name;
  } catch {
    return false;
  }
}

function documentArt(field, app, picker) {
  const doc = app?.document;
  const sheets = foundry.applications.sheets;
  if (!doc?.id || !app.rendered || !app.isEditable || app.isView || !app.form?.contains(field) ||
      !canEdit(doc) || app.options?.form?.submitOnChange || (doc.collection?.get && doc.collection.get(doc.id) !== doc)) return;
  const name = picker?.getAttribute("name");
  const type = picker?.getAttribute("type");
  if (picker && (picker.querySelector("input") !== field || !["image", "imagevideo", "texture"].includes(type))) return;
  if (doc.documentName === "Card" && sheets?.CardConfig && app instanceof sheets.CardConfig) {
    const stack = doc.parent;
    const face = /^faces\.(\d+)\.img$/.exec(name);
    if (stack?.cards?.get(doc.id) !== doc || doc.isHome === false || (doc.origin && doc.origin !== stack) ||
        (!face && name !== "back.img") || (face && !doc.faces[Number(face[1])])) return;
    // Never reveal another side of a concealed hand or pile.
    if (!game.user.isGM && (stack.type !== "deck" || doc.drawn) && (face ? doc.face !== Number(face[1]) : doc.face != null)) return;
    // 14.371 permits video paths in the schema, but the Card, deck, hand
    // and play dialog all render the face with an image element.
    return {doc, name, side: face ? doc.faces[Number(face[1])] : doc.back, orientation: doc.face};
  }
  if (doc.documentName === "TableResult" && sheets?.TableResultConfig && app instanceof sheets.TableResultConfig &&
      name === "img" && doc.parent?.results?.get(doc.id) === doc && resultPickerReady(doc, app.form)) {
    return {doc, name, side: doc.documentUuid, orientation: doc.type};
  }
  if (doc.documentName === "RollTable" && field.matches(icon) && tableReady(app, doc)) {
    const index = /^results\.(\d+)\.img$/.exec(field.dataset.edit)?.[1];
    const row = field.closest("tr");
    const result = doc.results.get(row.dataset.resultId);
    if (!index || !result || result.parent !== doc || !canEdit(result) ||
        row.querySelector('input[name="results.' + index + '._id"]')?.value !== result.id) return;
    return {doc: result, name: field.dataset.edit, side: result.documentUuid, orientation: result.type, imageAction: true};
  }
}

function exactArt(field, app, appRoot) {
  const picker = field.closest("file-picker");
  const info = documentArt(field, app, picker);
  if (!info) return null;
  return {app, appRoot, field, picker, fieldName: info.name, document: info.doc, documentName: info.doc.documentName,
    ownerDocument: field.ownerDocument, initialValue: info.imageAction ? field.getAttribute("src") : field.value,
    pickerType: picker?.getAttribute("type"), mediaKinds: ["image"], imageAction: info.imageAction,
    side: info.side, orientation: info.orientation, originalPortrait: info.doc.img};
}

const types = {image: ["image"], video: ["video"], imagevideo: ["image", "video"], texture: ["image", "video"],
  audio: ["audio"], font: ["font"]};

function settingTarget(field) {
  const picker = field.closest("file-picker[name]");
  if (!picker || picker.querySelector("input") !== field || picker.disabled || !field.matches("input[type=text], input:not([type]), input[type=url]")) return;
  const {app} = require("../field-targets")._clipboardGetAppFromElement(field);
  const {settings, sidebar} = foundry.applications;
  if (!app?.rendered || app.isEditable === false || !canUpload() || app.options?.form?.submitOnChange) return;
  const name = picker.getAttribute("name"), type = picker.getAttribute("type");
  if (!Object.hasOwn(types, type)) return;
  const admin = game.user.isGM && game.user.can?.("SETTINGS_MODIFY");
  let owner, scope;
  if (sidebar?.apps?.WorldConfig && app instanceof sidebar.apps.WorldConfig) {
    if (!admin || !game.world || app.world !== game.world || name !== "background" || type !== "image") return;
    owner = game.world;
  } else if (settings?.menus?.FontConfig && app instanceof settings.menus.FontConfig) {
    if (!admin || name !== "src" || type !== "font" || !app.element.querySelector('input[name="type"][value="file"]:checked')) return;
    owner = app.element.querySelector(".custom-font.selected") || app;
    scope = app.element.querySelector('input[name="family"]')?.value;
  } else if (settings?.SettingsConfig && app instanceof settings.SettingsConfig) {
    owner = game.settings.settings.get(name);
    if (!owner?.config || owner.namespace + "." + owner.key !== name || !["client", "world", "user"].includes(owner.scope) ||
        (owner.scope === "world" || owner.restricted) && !game.user.can?.("SETTINGS_MODIFY")) return;
    const Field = foundry.data?.fields?.FilePathField;
    const categories = type === "texture" ? ["TEXTURE"] : types[type].map(kind => kind.toUpperCase());
    if (Field && owner.type instanceof Field) {
      if (owner.type.categories?.length !== categories.length || !categories.every(c => owner.type.categories.includes(c))) return;
    } else if (owner.filePicker !== type) return;
    scope = owner.scope;
  } else return;
  return {field, picker, app, owner, scope, type, name, user: game.user, value: field.value};
}

async function font(file, current) {
  const storage = require("../storage");
  const resolve = () => storage._clipboardGetUploadDestination({uploadContext: "document-art"});
  const location = resolve();
  const output = await preparePickerFile(file, "font", location);
  const valid = () => current() && JSON.stringify(resolve()) === JSON.stringify(location);
  if (!output || !valid()) return;
  await storage._clipboardCreateFolderIfMissing(location);
  if (!valid()) return;
  const response = await writeArtifact(output, location, "original", () => CLIPBOARD_IMAGE_FILE_PICKER.upload(
    location.source, location.target, output, storage._clipboardGetFilePickerOptions(location), {notify: false}));
  if (response?.path && !response.error && valid()) return response.path;
}

function pasteSetting(event, info) {
  const {field, type} = info;
  const data = event.clipboardData;
  if (data.files?.length !== 1 || Array.from(data.items || []).filter(item => item.kind === "file").length > 1 ||
      _clipboardHasPasteConflict({respectCopiedObjects: false}) ||
      ["text/html", "text/plain", "text/uri-list"].some(t => data.getData?.(t))) return;
  const blob = data.files[0];
  const input = type === "font" ? {kind: pickerKind(blob, {type, extensions: [".ttf", ".otf", ".woff", ".woff2"]})}
    : documentFile(blob);
  if (!types[type].includes(input?.kind) || explainPasteRule("picker", input.kind).action === "native" ||
      explainPasteRule("field", input.kind).action === "native") return;
  const current = () => {
    const next = require("./paste-events")._clipboardResolvePasteTarget({target: field})?.setting;
    return next && Object.keys(info).every(key => info[key] === next[key]);
  };
  event.preventDefault();
  event.stopPropagation();
  return _clipboardExecutePasteWorkflow(async () => {
    if (!current()) return false;
    const path = type === "font" ? await font(blob, current) : await uploadDocumentFile(input, current, "picker");
    return !!path && current() && require("../field-targets")._clipboardSetFormFieldValue(field, path, {submitOnChange: true});
  }, {respectCopiedObjects: false, privateChat: true});
}

module.exports = {tableIcons, exactArt, settingTarget, pasteSetting};
