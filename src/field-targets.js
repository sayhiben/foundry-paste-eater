const {placeableArtTarget, samePalette, _clipboardOnRenderDrawingPalette} = require("./paste/placeable-art");
const {_clipboardOnRenderPortrait, portraitTarget, portraitPicker, savePortrait} = require("./paste/portraits");
const {
  _clipboardDescribeImageInput,
  _clipboardLog,
} = require("./diagnostics");

const CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS = {
  img: new Set(["Actor", "Item", "Macro", "ActiveEffect", "Combatant", "CombatantGroup", "Adventure"]),
  avatar: new Set(["User"]),
  "texture.src": new Set(["Token", "Tile"]),
  "prototypeToken.texture.src": new Set(["Actor", "Token"]),
  "ring.subject.texture": new Set(["Token"]),
  "prototypeToken.ring.subject.texture": new Set(["Actor", "Token"]),
  "background.src": new Set(["Scene", "Level"]),
  "foreground.src": new Set(["Level"]),
  "fog.src": new Set(["Level"]),
  "fog.overlay": new Set(["Scene"]),
};
const CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES = new Set(Object.keys(CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS));
const CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES = new Set(["src"]);
const CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES = new Set(["path", "sound"]);
const CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS = {
  path: new Set(["PlaylistSound", "AmbientSound"]),
  sound: new Set(["ChatMessage"]),
};

function _clipboardGetApplicationRoot(target) {
  return target?.closest?.("[data-appid], .window-app[id], .app[id], .application[id]") || null;
}

function _clipboardIterateApplicationInstances() {
  const candidates = [
    ui?.activeWindow || null,
    ...Object.values(ui?.windows || {}),
  ];
  const instances = foundry?.applications?.instances;
  if (instances?.values) {
    candidates.push(...instances.values());
  }

  const seen = new Set();
  return candidates.filter(candidate => {
    if (!candidate || seen.has(candidate)) return false;
    seen.add(candidate);
    return true;
  });
}

function _clipboardResolveApplicationForRoot(appRoot) {
  if (!appRoot) return null;

  const appId = appRoot.dataset?.appid || null;
  const rootId = appRoot.id || null;

  if (appId && ui?.windows?.[appId]) {
    return ui.windows[appId];
  }

  for (const candidate of _clipboardIterateApplicationInstances()) {
    if (appId && String(candidate?.appId || "") === appId) return candidate;
    if (rootId && candidate?.id === rootId) return candidate;
  }

  return null;
}

function _clipboardGetAppFromElement(target) {
  const appRoot = _clipboardGetApplicationRoot(target);
  const app = _clipboardResolveApplicationForRoot(appRoot);
  const element = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
  if (element?.nodeType === 1 && !element.contains(target)) return {app: null, appRoot};
  return {app, appRoot};
}

function _clipboardGetArtFieldName(target) {
  const picker = target?.closest?.("file-picker[name]") || null;
  const candidates = [
    target?.name,
    target?.dataset?.edit,
    picker?.getAttribute?.("name"),
  ];

  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const normalized = candidate.trim();
    if (!normalized) continue;
    if (CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES.has(normalized)) return normalized;
  }

  return null;
}

function _clipboardGetPdfFieldName(target) {
  const picker = target?.closest?.("file-picker[name]") || null;
  const candidates = [
    target?.name,
    target?.dataset?.edit,
    picker?.getAttribute?.("name"),
  ];

  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const normalized = candidate.trim();
    if (!normalized) continue;
    if (CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES.has(normalized)) return normalized;
  }

  return null;
}

function _clipboardGetAudioFieldName(target) {
  const picker = target?.closest?.("file-picker[name]") || null;
  const candidates = [
    target?.name,
    target?.dataset?.edit,
    picker?.getAttribute?.("name"),
  ];

  for (const candidate of candidates) {
    if (typeof candidate !== "string") continue;
    const normalized = candidate.trim();
    if (!normalized) continue;
    if (CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES.has(normalized)) return normalized;
  }

  return null;
}

function _clipboardGetArtFieldMediaKinds(fieldName) {
  if (["img", "avatar"].includes(fieldName) || fieldName?.endsWith("ring.subject.texture")) return ["image"];
  return ["image", "video"];
}

function _clipboardGetAudioDocumentFromApp(app) {
  return app?.document || app?.object || app?.message || null;
}

function _clipboardCanPopulateArtField(documentName, fieldName) {
  const allowedDocuments = CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS[fieldName];
  if (!allowedDocuments) return false;
  return allowedDocuments.has(documentName);
}

function _clipboardCanPopulateAudioField(documentName, fieldName) {
  const allowedDocuments = CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS[fieldName];
  if (!allowedDocuments) return false;
  return allowedDocuments.has(documentName);
}

function _clipboardIsWritableField(field) {
  return field?.isConnected && field.matches?.("textarea, input") &&
    ["textarea", "text", "url"].includes(field.type) &&
    !field.closest("[hidden], [inert], :disabled, [disabled], [readonly], [aria-disabled='true'], [aria-readonly='true']") &&
    field.checkVisibility?.({visibilityProperty: true}) !== false;
}

function _clipboardIsCurrentFieldTarget(targetInfo, resolve) {
  const current = resolve(targetInfo.field);
  return current && current.app === targetInfo.app && current.appRoot === targetInfo.appRoot &&
    current.document === targetInfo.document && current.fieldName === targetInfo.fieldName &&
    current.ownerDocument === targetInfo.ownerDocument && current.picker === targetInfo.picker &&
    current.initialValue === targetInfo.initialValue && current.level === targetInfo.level &&
    current.prototypeActor === targetInfo.prototypeActor && current.wildcard === targetInfo.wildcard &&
    current.pickerType === targetInfo.pickerType && current.editor === targetInfo.editor &&
    current.placeableArt === targetInfo.placeableArt && samePalette(current.palette, targetInfo.palette) &&
    current.worldSetting === targetInfo.worldSetting && current.marker === targetInfo.marker &&
    current.immediate === targetInfo.immediate && current.originalPortrait === targetInfo.originalPortrait &&
    current.side === targetInfo.side && current.orientation === targetInfo.orientation &&
    current.dialog === targetInfo.dialog;
}

// SceneConfig delegates the displayed paths to its current or initial Level.
// Keep that exact Level through asynchronous downloads and form previews.
function _clipboardIsSceneArtPicker(app, doc, picker, fieldName) {
  const config = foundry.applications.sheets?.[`${doc.documentName}Config`];
  if (!config || !(app instanceof config) || !doc.id ||
      picker?.getAttribute("name") !== fieldName || picker.getAttribute("type") !== "texture") return false;
  if (doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
  if (doc.documentName !== "Scene" || !doc.levels) return true;
  const level = app.defaultLevel;
  return Boolean(level && doc.levels.get(level.id) === level);
}

function _clipboardGetTokenArtOptions(appRoot, doc, fieldName, standalone) {
  const prefix = fieldName.startsWith("prototypeToken.") ? "prototypeToken." : "";
  const prototype = standalone || Boolean(prefix);
  const actor = prototype ? (doc.documentName === "Actor" ? doc : doc.actor) : null;
  if (prototype && actor?.documentName !== "Actor") return null;
  if (actor?.collection?.get && !actor.isToken && actor.collection.get(actor.id) !== actor) return null;
  if (doc.documentName === "Token" && doc.collection?.get && doc.collection.get(doc.id) !== doc) return null;

  // Prefer the unsaved form controls over the last saved document.
  const token = prototype ? actor.prototypeToken : doc;
  const ring = fieldName.endsWith("ring.subject.texture");
  if (ring) {
    const enabled = appRoot.querySelector(`input[name="${prefix}ring.enabled"]`);
    if (!(enabled?.checked ?? token?.ring?.enabled)) return null;
  }
  const random = appRoot.querySelector(`input[name="${prefix}randomImg"]`);
  return {
    prototypeActor: actor,
    wildcard: prototype && !ring && Boolean(random?.checked ?? token?.randomImg),
  };
}

// Core creates its Insert Image dialog under the owning window's body,
// outside the document sheet. Associate only the dialog opened by this
// editor action. Never infer the owner from a nearby or last active sheet.
const imageDialogs = new WeakMap();
const pendingImageDialogs = new WeakMap();

function _clipboardTrackImageDialog(event) {
  const action = event.target?.closest?.(".editor-menu button[data-action='image'], #prosemirror-dropdown [data-action='image']");
  if (!action || action.disabled || event.defaultPrevented) return;
  const owner = action.ownerDocument;
  const pending = pendingImageDialogs.get(owner);
  if (pending) {
    pending(); // Two simultaneous actions cannot be attributed reliably.
    return;
  }
  const source = action.closest("prose-mirror");
  const observer = new owner.defaultView.MutationObserver(records => {
    const added = records.flatMap(record => Array.from(record.addedNodes))
      .filter(node => node.matches?.("dialog.menu-dialog.prosemirror[open]"));
    if (!added.length) return;
    finish();
    // Foundry refocuses the initiating view synchronously on both the
    // toolbar and overflow menu paths before rendering the async dialog.
    const editor = owner.activeElement?.closest("prose-mirror");
    if (!editor || (source && source !== editor) || added.length !== 1) return;
    const {app, appRoot} = _clipboardGetAppFromElement(editor);
    if (app?.document) imageDialogs.set(added[0], {app, appRoot, editor, doc: app.document});
  });
  function finish() {
    observer.disconnect();
    clearTimeout(timeout);
    pendingImageDialogs.delete(owner);
  }
  const timeout = setTimeout(finish, 5000);
  pendingImageDialogs.set(owner, finish);
  observer.observe(owner.body, {childList: true});
}

function currentJournalPage(page) {
  const entry = page.parent;
  return Boolean(page.id && entry?.pages?.get?.(page.id) === page &&
    (entry.pack ? entry.compendium?.locked === false : game.journal?.get?.(entry.id) === entry));
}

function journalMediaSource(field, picker) {
  const pickerType = picker.getAttribute("type");
  if (!["image", "video"].includes(pickerType) || picker.querySelector("input") !== field) return null;
  const dialog = field.closest("dialog");
  const link = imageDialogs.get(dialog);
  const editor = link?.editor;
  const {app, appRoot} = _clipboardGetAppFromElement(editor || field);
  const doc = app?.document;
  if (!doc || app.isEditable === false || app.isVisible === false || app.isView) return null;
  if (doc.documentName === "JournalEntryPage" && !currentJournalPage(doc)) return null;
  if (dialog) {
    if (!link || !dialog.open || link.doc !== doc || link.app !== app || link.appRoot !== appRoot ||
        pickerType !== "image" || !doc.uuid || editor.dataset.documentUuid !== doc.uuid ||
        editor.ownerDocument !== field.ownerDocument || !editor.isConnected ||
        editor.matches("[disabled], .editing-source, #chat-message") ||
        !editor.querySelector('.ProseMirror[contenteditable="true"]') ||
        !field.form?.querySelector('button[name="save"]') || !field.form.querySelector('input[name="alt"]')) return null;
  } else {
    const sheets = foundry.applications.sheets?.journal;
    const Sheet = pickerType === "image" ? sheets?.JournalEntryPageImageSheet : sheets?.JournalEntryPageVideoSheet;
    if (!Sheet || !(app instanceof Sheet) || doc.documentName !== "JournalEntryPage" || doc.type !== pickerType) return null;
  }
  return {
    app, appRoot, document: doc, documentName: doc.documentName, field, picker, pickerType, dialog, editor,
    fieldName: "src", mediaKinds: [pickerType], initialValue: field.value, ownerDocument: field.ownerDocument,
  };
}

function _clipboardGetFocusedArtFieldTarget(target = document.activeElement) {
  if (target?.matches?.('tr[data-result-id] img[data-edit]') ||
      (_clipboardIsWritableField(target) && target.closest('file-picker[name="img"], file-picker[name="back.img"], file-picker[name^="faces."]'))) {
    const {app, appRoot} = _clipboardGetAppFromElement(target);
    const exact = require("./ui/typed-fields").exactArt(target, app, appRoot);
    if (exact) return exact;
  }
  if (target?.matches?.("img.foundry-paste-eater-portrait")) {
    const {app, appRoot} = _clipboardGetAppFromElement(target);
    return portraitTarget(target, app, appRoot);
  }
  if (!_clipboardIsWritableField(target)) return null;
  const placeable = target.closest('file-picker[name="icon.custom"], file-picker[name="texture"], file-picker[name="animation.texture"]');
  if (placeable) {
    const {app, appRoot} = _clipboardGetAppFromElement(target);
    return placeableArtTarget(target, placeable, app, appRoot);
  }
  const marker = target.closest('file-picker[name$="turnMarker.src"]');
  if (marker) {
    const {app, appRoot} = _clipboardGetAppFromElement(target);
    return require("./paste/turn-markers").turnMarkerTarget(target, marker, app, appRoot);
  }
  const source = target.closest('file-picker[name="src"]');
  if (source) return journalMediaSource(target, source);

  const fieldName = _clipboardGetArtFieldName(target);
  if (!fieldName) return null;

  const {app, appRoot} = _clipboardGetAppFromElement(target);
  if (app?.isEditable === false || app?.isVisible === false) return null;
  // The standalone PrototypeTokenConfig owns an Actor and edits a preview.
  // Its fields are relative to the prototype, unlike Actor sheet fields.
  const PrototypeConfig = foundry.applications.sheets?.PrototypeTokenConfig;
  const standalone = Boolean(PrototypeConfig && app instanceof PrototypeConfig);
  const doc = standalone ? app.actor : (app?.document || app?.object);
  const documentName = doc?.documentName;

  const path = standalone ? `prototypeToken.${fieldName}` : fieldName;
  if (!_clipboardCanPopulateArtField(documentName, path)) return null;
  const picker = target.closest("file-picker[name]");
  const pickerType = picker?.getAttribute("type");
  if (["img", "avatar"].includes(fieldName) && !["Actor", "Item"].includes(documentName) &&
      !portraitPicker(app, doc, picker, target)) return null;
  if (fieldName === "img" && pickerType && !["image", "imagevideo"].includes(pickerType)) return null;
  let tokenOptions;
  if (documentName === "Token" || path.startsWith("prototypeToken.")) {
    if (pickerType && !["image", "imagevideo"].includes(pickerType)) return null;
    tokenOptions = _clipboardGetTokenArtOptions(appRoot, doc, fieldName, standalone);
    if (!tokenOptions) return null;
  }
  if (["Scene", "Level", "Tile"].includes(documentName) &&
      !_clipboardIsSceneArtPicker(app, doc, picker, fieldName)) return null;

  return {
    field: target,
    initialValue: target.value,
    ownerDocument: target.ownerDocument,
    document: doc,
    level: documentName === "Scene" ? app.defaultLevel : null,
    fieldName,
    mediaKinds: pickerType === "image" ? ["image"] : _clipboardGetArtFieldMediaKinds(fieldName),
    ...tokenOptions,
    picker,
    pickerType,
    app,
    appRoot,
    documentName,
  };
}

function _clipboardGetFocusedPdfFieldTarget(target = document.activeElement) {
  const field = target?.matches?.("input, textarea")
    ? target
    : target?.closest?.("file-picker[name]")?.querySelector?.("input, textarea") || null;
  if (!_clipboardIsWritableField(field)) return null;

  const fieldName = _clipboardGetPdfFieldName(field) || _clipboardGetPdfFieldName(target);
  if (!fieldName) return null;

  const {app, appRoot} = _clipboardGetAppFromElement(field);
  if (app?.isEditable === false) return null;
  const pageDocument = app?.document || app?.object || null;
  const documentName = pageDocument?.documentName || null;
  if (documentName !== "JournalEntryPage" || pageDocument?.type !== "pdf" || app.isView) return null;
  const pickerType = field.closest("file-picker")?.getAttribute("type");
  if (pickerType && !["text", "pdf"].includes(pickerType)) return null;
  const entry = pageDocument.parent;
  if (entry?.pages?.get && entry.pages.get(pageDocument.id) !== pageDocument) return null;
  if (entry?.id && !entry.pack && game.journal?.get?.(entry.id) !== entry) return null;

  return {
    field,
    initialValue: field.value,
    ownerDocument: field.ownerDocument,
    fieldName,
    picker: field.closest?.("file-picker[name]") || null,
    app,
    appRoot,
    document: pageDocument,
    documentName,
  };
}

function _clipboardGetFocusedAudioFieldTarget(target = document.activeElement) {
  const field = target?.matches?.("input, textarea")
    ? target
    : target?.closest?.("file-picker[name]")?.querySelector?.("input, textarea") || null;
  if (!_clipboardIsWritableField(field)) return null;

  const fieldName = _clipboardGetAudioFieldName(field) || _clipboardGetAudioFieldName(target);
  if (!fieldName) return null;

  const {app, appRoot} = _clipboardGetAppFromElement(field);
  if (app?.isEditable === false) return null;
  const audioDocument = _clipboardGetAudioDocumentFromApp(app);
  const documentName = audioDocument?.documentName || audioDocument?.constructor?.documentName || null;
  if (!_clipboardCanPopulateAudioField(documentName, fieldName)) return null;
  const pickerType = field.closest("file-picker")?.getAttribute("type");
  if (pickerType && pickerType !== "audio") return null;

  return {
    field,
    ownerDocument: field.ownerDocument,
    fieldName,
    picker: field.closest?.("file-picker[name]") || null,
    app,
    appRoot,
    document: audioDocument,
    documentName,
  };
}

function _clipboardGetPlaylistCollection() {
  return game?.playlists || null;
}

function _clipboardGetPlaylistById(id) {
  if (!id) return null;
  const playlists = _clipboardGetPlaylistCollection();
  return playlists?.get?.(id) ||
    playlists?.contents?.find?.(playlist => playlist?.id === id) ||
    null;
}

function _clipboardResolvePlaylistFromDocument(document) {
  const documentName = document?.documentName || document?.constructor?.documentName || null;
  if (documentName === "Playlist") return document;
  if (documentName === "PlaylistSound") {
    return document.parent ||
      _clipboardGetPlaylistById(document.parent?.id || document.playlistId) ||
      null;
  }
  return null;
}

function _clipboardGetPlaylistTargetFromElement(target = document.activeElement, {sheetOnly = false} = {}) {
  const {app, appRoot} = _clipboardGetAppFromElement(target);
  const appDocument = _clipboardGetAudioDocumentFromApp(app);
  const playlistFromApp = _clipboardResolvePlaylistFromDocument(appDocument);
  if (playlistFromApp) {
    return {
      playlist: playlistFromApp,
      playlistSound: (appDocument?.documentName || appDocument?.constructor?.documentName) === "PlaylistSound" ? appDocument : null,
      inPlaylistUi: true,
      app,
      appRoot,
    };
  }

  if (sheetOnly) return null;
  // The playing list can be outside the parent row. Never treat its track ID
  // as a Playlist ID, even if another Playlist happens to share that ID.
  const soundRow = target?.closest?.("[data-sound-id], [data-sound-uuid], .sound, .playlist-sound");
  const parentRow = (soundRow?.parentElement || target)?.closest?.("[data-playlist-id], [data-document-id], [data-entry-id], [data-id]");
  const parent = parentRow?.dataset;
  const parentId = parent?.playlistId || parent?.documentId || parent?.entryId || parent?.id;
  if (soundRow) {
    const {soundUuid, soundId, playlistId, documentId, entryId} = soundRow.dataset;
    const uuid = soundUuid?.match(/^Playlist\.([^.]+)\.PlaylistSound\.([^.]+)$/);
    const id = soundId || documentId || entryId || uuid?.[2];
    const playlist = _clipboardGetPlaylistById(playlistId || parentId || uuid?.[1]);
    const playlistSound = playlist?.sounds?.get?.(id);
    if (!playlistSound || (soundUuid && (uuid?.[1] !== playlist.id || uuid?.[2] !== id)) ||
        (parentId && parentId !== playlist.id)) return null;
    return {playlist, playlistSound, inPlaylistUi: true, app, appRoot};
  }
  if (parentRow) {
    const playlist = _clipboardGetPlaylistById(parentId);
    return playlist ? {playlist, playlistSound: null, inPlaylistUi: true, app, appRoot} : null;
  }

  const inPlaylistUi = Boolean(
    target?.closest?.("#playlists, .directory.playlists, .playlists-sidebar, [data-tab='playlists'], [data-application-part='playlists']") ||
      appRoot?.querySelector?.("#playlists, .directory.playlists, [data-tab='playlists'], [data-application-part='playlists']")
  );
  return inPlaylistUi
    ? {
      playlist: null,
      playlistSound: null,
      inPlaylistUi: true,
      app,
      appRoot,
    }
    : null;
}

function _clipboardReloadMediaPreview(element) {
  if (!element?.load) return;
  if (/jsdom/i.test(globalThis.navigator?.userAgent || "") &&
      element.load === globalThis.HTMLMediaElement?.prototype?.load) {
    return;
  }

  try {
    element.load();
  } catch {
    // jsdom does not implement HTMLMediaElement.load(); browsers do.
  }
}

function _clipboardUpdateAudioFieldPreview(targetInfo, value) {
  const previewSelector = `[data-edit="${targetInfo.fieldName}"]`;
  for (const element of targetInfo.appRoot?.querySelectorAll?.(previewSelector) || []) {
    if (element === targetInfo.field) continue;

    if (element.matches("input, textarea")) {
      element.value = value;
      continue;
    }

    if (element.matches("audio, source")) {
      element.src = value;
      if (element.matches("audio")) {
        _clipboardReloadMediaPreview(element);
        continue;
      }
      if (element.matches("source")) {
        _clipboardReloadMediaPreview(element.parentElement);
      }
    }
  }
}

function _clipboardSetFormFieldValue(field, value, {submitOnChange = false} = {}) {
  if (!_clipboardIsWritableField(field)) return false;
  const FieldEvent = field.ownerDocument.defaultView.Event;

  const picker = field.closest?.("file-picker[name]") || null;
  field.focus({preventScroll: true});
  field.value = value;
  field.dispatchEvent(new FieldEvent("input", {bubbles: true}));
  // Foundry's file-picker synchronizes on input. Both a change event and
  // assigning picker.value would immediately submit a v14 Journal page.
  if (submitOnChange) return true;
  field.dispatchEvent(new FieldEvent("change", {bubbles: true}));

  // A real Foundry picker already emitted its own input and change events.
  if (picker && picker.value !== value) {
    picker.value = value;
    picker.dispatchEvent(new FieldEvent("input", {bubbles: true}));
    picker.dispatchEvent(new FieldEvent("change", {bubbles: true}));
  }
  return true;
}

function _clipboardUpdateArtFieldPreview(targetInfo, value) {
  const previewSelector = `[data-edit="${targetInfo.fieldName}"]`;
  for (const element of targetInfo.appRoot?.querySelectorAll?.(previewSelector) || []) {
    if (element === targetInfo.field) continue;

    if (element.matches("input, textarea")) {
      element.value = value;
      continue;
    }

    if (element.matches("img, video, source")) {
      element.src = value;
      if (element.matches("video")) {
        _clipboardReloadMediaPreview(element);
        continue;
      }
      if (element.matches("source")) {
        _clipboardReloadMediaPreview(element.parentElement);
      }
    }
  }
}

function _clipboardPopulateArtFieldTarget(targetInfo, value, imageInput = null) {
  if (!targetInfo || !value) return false;
  if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedArtFieldTarget)) return false;

  if (targetInfo.placeableArt) {
    // The native picker dispatches exactly one change, including the dirty
    // field tracking used by the palette's Apply button.
    targetInfo.picker.value = value;
    return true;
  }

  if (targetInfo.imageAction) {
    // Never submit another field (especially Macro.command) on the user's behalf.
    if (targetInfo.immediate) return savePortrait(targetInfo.document, value).then(() => true);
    targetInfo.field.setAttribute("src", value);
    return true;
  }

  const source = targetInfo.fieldName === "src";
  const updated = _clipboardSetFormFieldValue(targetInfo.field, value, source ? {submitOnChange: true} : targetInfo.app.options?.form);
  if (!updated) return false;

  if (!source && !targetInfo.marker) _clipboardUpdateArtFieldPreview(targetInfo, value);
  _clipboardLog("info", "Populated a focused document art field from pasted media", {
    documentName: targetInfo.documentName,
    fieldName: targetInfo.fieldName,
    value,
    imageInput: _clipboardDescribeImageInput(imageInput),
  });
  return true;
}

function _clipboardPopulatePdfFieldTarget(targetInfo, value, pdfInput = null) {
  if (!targetInfo || !value) return false;
  if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedPdfFieldTarget)) return false;

  const updated = _clipboardSetFormFieldValue(targetInfo.field, value, targetInfo.app.options?.form);
  if (!updated) return false;

  _clipboardLog("info", "Populated a focused PDF journal page source field", {
    documentName: targetInfo.documentName,
    fieldName: targetInfo.fieldName,
    value,
    pdfInput: pdfInput
      ? {
        source: pdfInput.blob ? "blob" : "url",
        name: pdfInput.blob?.name || null,
        type: pdfInput.blob?.type || null,
        size: pdfInput.blob?.size ?? null,
        url: pdfInput.url || null,
      }
      : null,
  });
  return true;
}

function _clipboardPopulateAudioFieldTarget(targetInfo, value, audioInput = null) {
  if (!targetInfo || !value) return false;
  if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedAudioFieldTarget)) return false;

  const updated = _clipboardSetFormFieldValue(targetInfo.field, value);
  if (!updated) return false;

  _clipboardUpdateAudioFieldPreview(targetInfo, value);
  _clipboardLog("info", "Populated a focused document audio field from pasted audio", {
    documentName: targetInfo.documentName,
    fieldName: targetInfo.fieldName,
    value,
    audioInput: audioInput
      ? {
        source: audioInput.blob ? "blob" : "url",
        name: audioInput.blob?.name || null,
        type: audioInput.blob?.type || null,
        size: audioInput.blob?.size ?? null,
        url: audioInput.url || null,
      }
      : null,
  });
  return true;
}

module.exports = {
  _clipboardOnRenderDrawingPalette,
  _clipboardOnRenderPortrait,
  CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES,
  CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS,
  CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES,
  CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES,
  CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS,
  _clipboardGetApplicationRoot,
  _clipboardIterateApplicationInstances,
  _clipboardResolveApplicationForRoot,
  _clipboardGetAppFromElement,
  _clipboardGetArtFieldName,
  _clipboardGetPdfFieldName,
  _clipboardGetAudioFieldName,
  _clipboardGetArtFieldMediaKinds,
  _clipboardGetAudioDocumentFromApp,
  _clipboardCanPopulateArtField,
  _clipboardCanPopulateAudioField,
  _clipboardIsCurrentFieldTarget,
  _clipboardTrackImageDialog,
  _clipboardGetFocusedArtFieldTarget,
  _clipboardGetFocusedPdfFieldTarget,
  _clipboardGetFocusedAudioFieldTarget,
  _clipboardGetPlaylistCollection,
  _clipboardGetPlaylistById,
  _clipboardResolvePlaylistFromDocument,
  _clipboardGetPlaylistTargetFromElement,
  _clipboardReloadMediaPreview,
  _clipboardSetFormFieldValue,
  _clipboardUpdateArtFieldPreview,
  _clipboardUpdateAudioFieldPreview,
  _clipboardPopulateArtFieldTarget,
  _clipboardPopulatePdfFieldTarget,
  _clipboardPopulateAudioFieldTarget,
};
