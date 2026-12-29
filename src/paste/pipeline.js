const {registry, coreAction} = require("../integrations");
const {withDialogFocus} = require("../ui/dialog-focus");
const {warn} = require("../integrations/registry");
const {systemInput} = require("../integrations/systems/structured");
const {gestureUploads} = require("../storage/gesture-uploads");
const {collectCreatedDocuments} = require("./created-documents");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict, _clipboardTokenizerOpen} = require("./workflow-runner");
const {
  _clipboardResolvePasteContext, _clipboardCanHandleCanvasGesture, _clipboardGetControlledPlaceables,
  _clipboardIsCurrentCanvasContext, _clipboardIsMouseWithinCanvas,
} = require("../context");
const {_clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText} = require("../settings");
const {explainPasteRule, pasteTarget, readPasteRules} = require("../settings/paste-rules");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage/permissions");
const {_clipboardCheckTextDestination, _clipboardRequireJournalCreation, _clipboardRequireNoteCreation,
  _clipboardJournalSelectionGuard} = require("./journal-targets");
const {compatible} = require("./file-choice");
const {_clipboardVisualKind} = require("./scene-tools");
const {checkHandoutTarget, _clipboardGetControlledSceneNoteDocuments, _clipboardGetEligiblePdfSceneNoteDocuments,
  _clipboardCanPastePdfToCanvasContext} = require("./pdf-workflows");
const {_clipboardGetTransferFile, _clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardEscapeHtml} = require("../text");
const {_clipboardCanStartCanvasMedia} = require("./canvas-media");
const {_clipboardCanPasteAudioToCanvasContext} = require("./audio-workflows");

function coreLabel(kind, context) {
  if (kind === "audio") return "Place or replace ambient sound";
  if (kind === "pdf") return "Add PDF handout";
  if (["text", "json", "html"].includes(kind)) return "Paste as Journal text";
  return context.replacementTarget ? "Replace selected " + context.replacementTarget.documentName + " artwork"
    : "Create " + context.createDocumentName;
}

function snapshot(event, owner, context, kind, files, modifiers, text) {
  const {target: activeElement, app: activeWindow = null, doc: activeDocument = null} = owner;
  const board = owner.isCanvasTarget;
  const metadata = Object.freeze({
    target: board ? "canvas" : owner.directory ? "directory" : "sheet", kind, activeElement, activeWindow, activeDocument,
    modifiers: Object.freeze({
      shift: Boolean(modifiers.shiftKey), alt: Boolean(modifiers.altKey),
      ctrlOrMeta: Boolean(modifiers.ctrlKey || modifiers.metaKey),
    }),
    files: Object.freeze(files.map(file => Object.freeze({
      size: file.size, type: file.type, extension: file.name?.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase(),
    }))),
    scene: board ? canvas.scene : null,
    level: board ? canvas.level ?? null : null,
    canvasCoords: board && _clipboardIsMouseWithinCanvas(context.mousePos) ? Object.freeze({...context.mousePos}) : null,
    controlledTokens: Object.freeze(board ? _clipboardGetControlledPlaceables(canvas.tokens) : []),
    controlledTiles: Object.freeze(board ? _clipboardGetControlledPlaceables(canvas.tiles) : []),
  });
  // A native transfer may already be inaccessible after the listener returns.
  // Pass text only with a text claim. Never disclose alternate file representations.
  const transfer = event.clipboardData || event.dataTransfer;
  let surface = owner.surface;
  if (board && ["text", "json"].includes(kind) && !context.replacementTarget &&
      !metadata.controlledTokens.length && !metadata.controlledTiles.length &&
      !_clipboardGetControlledSceneNoteDocuments().length &&
      systemInput(transfer, transferFiles(transfer), false, text)?.kind === kind) surface = "empty";
  const internal = Object.freeze({...metadata, rawEvent: event, files: Object.freeze(files),
    surface, receiverId: owner.receiverId, folder: owner.folder,
    text: (text === undefined ? _clipboardReadDataTransferText(transfer, "text/plain") : text) || null,
    html: surface ? null : _clipboardReadDataTransferText(transfer, "text/html") || null});
  return {metadata, internal};
}

// A selected Note can keep its identity while its link or readers change.
// Capture the destination once, before any integration or chooser can run.
function journalGuard(context, pdf) {
  if (pdf) {
    const notes = _clipboardGetControlledSceneNoteDocuments();
    if (notes.length) return _clipboardJournalSelectionGuard(notes, note => _clipboardGetEligiblePdfSceneNoteDocuments([note]));
  }
  const selected = context.replacementTarget;
  if (selected) {
    const docs = selected.selectedDocuments ?? selected.documents;
    if (!docs.length || docs.length !== selected.requestedCount) return null;
    return _clipboardJournalSelectionGuard(docs, pdf ? checkHandoutTarget : _clipboardCheckTextDestination);
  }
  return () => {
    _clipboardRequireJournalCreation();
    _clipboardRequireNoteCreation();
  };
}

function eligible(owner, context, kind, checkJournal, drop) {
  const text = ["text", "html", "json"].includes(kind);
  const ruleKind = text ? "text" : kind;
  // Maps have no per-kind rule. Ordinary paste inherits the canvas default,
  // while an explicit board drop keeps its own handling.
  const rule = kind === "uvtt" ? (drop ? "normal" : readPasteRules().canvas || "normal")
    : explainPasteRule(pasteTarget(owner, context, ruleKind), ruleKind).action;
  if (rule === "native" || (context?.pasteAction && rule !== context.pasteAction)) return false;
  const journal = text || kind === "pdf";
  if (journal ? !_clipboardCanUseCanvasText() : !_clipboardCanUseCanvasMedia()) return false;
  if (!text && !_clipboardHasCoreFileUploadPermissions()) return false;
  if (owner.app) {
    const {app, doc} = owner;
    return app.rendered !== false && app.isEditable !== false && !app.isView &&
      !doc.compendium?.locked && !doc.pack?.locked && !doc.locked && doc.isOwner &&
      doc.canUserModify?.(game.user, "update") === true;
  }
  if (!_clipboardIsCurrentCanvasContext(context, {kind})) return false;
  if (kind === "uvtt") return CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) === true;
  if (kind === "audio") return _clipboardCanPasteAudioToCanvasContext(context);
  if (journal) {
    if (kind === "pdf" && !_clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments())) return false;
    if (!checkJournal) return false;
    checkJournal();
    return true;
  }
  return _clipboardCanStartCanvasMedia(context, kind);
}

async function choose(actions, element) {
  actions.sort((a, b) => b.priority - a.priority || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const winner = actions.find(action => action.exclusive);
  if (winner || (actions.length === 1 && !actions[0].confirmChoice)) return winner || actions[0];
  const Dialog = foundry.applications.api?.DialogV2;
  if (!Dialog?.wait) return null;
  try {
    const buttons = actions.map(({id, label, icon}) => ({
      action: id, label: _clipboardEscapeHtml(label), icon, callback: () => id,
    }));
    const selected = await withDialogFocus(render => Dialog.wait({
      render,
      window: {title: "Paste As…", icon: "fa-solid fa-paste"},
      classes: ["foundry-paste-eater-chooser"],
      content: "<p>Choose how to use this paste.</p>",
      buttons: [...buttons, {action: "cancel", label: "Cancel", default: true, callback: () => null}],
      rejectClose: false,
    }), element);
    return actions.find(action => action.id === selected) || null;
  } catch {
    ui.notifications.warn("Could not open the paste chooser. Paste cancelled.");
    return null;
  }
}

async function executeAdapter(action, plan) {
  const {entry} = action;
  const {metadata, internal, current} = plan;
  const structured = entry.builtIn && entry.identity.systems.length > 0 && ["text", "json"].includes(metadata.kind);
  const handoff = structured || (entry.builtIn && metadata.kind === "uvtt");
  const valid = importer => registry.active(entry) && current(handoff ? importer : undefined) &&
    (!action.isCurrent || action.isCurrent() === true);
  const uploads = gestureUploads(internal.files, entry.subfolders, valid);
  try {
    if (!valid()) return false;
    const ctx = Object.freeze({
      ...metadata, files: internal.files,
      text: internal.files.length ? null : internal.text, html: internal.files.length ? null : internal.html,
      ...(entry.builtIn && !structured && {rawEvent: internal.rawEvent}),
      ...(structured ? {surface: internal.surface, folder: internal.folder ?? null, html: null} :
        {ensureUploaded: entry.builtIn ? uploads.ensureUploaded : (file, route) => uploads.ensureUploaded(file, route)}),
      isCurrent: valid,
    });
    uploads.start();
    const {documents, result} = await collectCreatedDocuments(() => action.execute(ctx));
    await uploads.decorate();
    await registry.notifyDocumentsCreated(documents, metadata, entry, ctx);
    return result !== false && result !== null;
  } catch {
    warn(entry, "execute");
    ui.notifications.error("The chosen paste action failed. Check the target and permissions before retrying.");
    return false;
  } finally {
    await uploads.close();
  }
}

function targetCheck(owner, context, kind, drop = false, systemOnly = false) {
  const user = game.user;
  const {id, version} = game.system || {};
  const scene = globalThis.canvas?.scene;
  const level = globalThis.canvas?.level;
  const element = owner.target;
  const originalDocument = element.ownerDocument;
  let checkJournal;
  return importer => {
    try {
      if (game.user !== user || game.system?.id !== id || game.system?.version !== version ||
          element.ownerDocument !== originalDocument || _clipboardTokenizerOpen()) return false;
      // Reuse the native ownership rules after dialogs and as uploads progress.
      // The original event is already consumed and its composed path may be gone.
      const live = require("../ui/paste-events")._clipboardResolvePasteTarget({target: element}, importer);
      if (owner.surface) return live === owner && globalThis.canvas?.scene === scene && globalThis.canvas?.level === level;
      if (live?.target !== element || live.app !== owner.app || live.doc !== owner.doc ||
          live.isCanvasTarget !== owner.isCanvasTarget) return false;
      if (owner.isCanvasTarget && ["text", "html", "json", "pdf"].includes(kind)) {
        // An empty-canvas system action checks its own destination. Journal
        // and Note creation permissions belong to the separate core choice.
        checkJournal ??= systemOnly ? () => {} : journalGuard(context, kind === "pdf");
      }
      return eligible(owner, context, kind, checkJournal, drop);
    } catch {
      // A closed application or a blocked selection must not disable core diagnostics.
      return false;
    }
  };
}

// Keep the file chooser in charge of selection. Each veto sees only the
// eligible files of its declared kind, before the native event is consumed.
function planCanvasFiles(event, owner, context, choices, modifiers) {
  if (registry.inspecting || event.cancelable === false) return null;
  const groups = new Map();
  for (const choice of choices) {
    if (!registry.entries.size && choice.kind !== "pdf") continue;
    if (!compatible(choice, {owner, context})) continue;
    const kind = choice.kind === "media" ? _clipboardVisualKind(choice.input) : choice.kind;
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind).push(choice.input.blob);
  }
  const plans = new Map();
  for (const [kind, files] of groups) {
    const current = targetCheck(owner, context, kind, event.type === "drop");
    plans.set(kind, {current});
    if (!current() || !registry.entries.size) continue;
    const {metadata, internal} = snapshot(event, owner, context, kind, files, modifiers);
    const entries = registry.checkVetoes(metadata, internal);
    if (!entries) return null;
    plans.set(kind, {current, metadata, internal, entries});
  }
  // Retain the original selection, Journal audience and vetoes. Only bundled
  // media actions receive the chosen file, never any alternate representations.
  return async (choice, runCore) => {
    const {input} = choice;
    const kind = choice.kind === "media" ? _clipboardVisualKind(input) : choice.kind;
    const plan = plans.get(kind);
    if (!plan) return kind !== "uvtt" && runCore();
    const {current, entries} = plan;
    if (!current()) return false;
    if (!entries?.length) return kind !== "uvtt" && runCore();
    const index = plan.internal.files.indexOf(input.blob);
    if (index < 0) return false;
    const metadata = Object.freeze({...plan.metadata, files: Object.freeze([plan.metadata.files[index]])});
    const internal = Object.freeze({...plan.internal, files: Object.freeze([input.blob]), text: null, html: null});
    if (kind === "uvtt") {
      const maps = registry.resolve(entries.map(({entry}) => ({entry, view: entry.builtIn ? internal : metadata})));
      const selected = maps.length && await choose(maps, owner.target);
      return selected ? executeAdapter(selected, {current, metadata, internal}) : false;
    }
    const actions = registry.resolve(entries.filter(({entry}) => entry.builtIn && !entry.identity.systems.length)
      .map(({entry}) => ({entry, view: internal})));
    if (!actions.length) return runCore();
    const core = coreAction("canvas", kind, coreLabel(kind, context), runCore);
    const action = await choose([...actions, core], owner.target);
    if (action === core) return current() && runCore();
    return action ? executeAdapter(action, {current, metadata, internal}) : false;
  };
}

// Resolve and consume in the same stack frame. The workflow lock then covers
// the chooser, execution and decorators. Never replay a consumed DOM event.
function dispatchPaste(event, owner, context, kind, input, workflow, modifiers) {
  if (event.defaultPrevented || event.cancelable === false || registry.inspecting ||
      _clipboardHasPasteConflict({respectCopiedObjects: owner.isCanvasTarget === true})) return;
  let text = owner.surface || kind === "uvtt" ? input.text ?? null : undefined;
  if (!owner.surface && kind === "text" && registry.entries.size && !input.url) {
    text = _clipboardReadDataTransferText(event.clipboardData, "text/plain");
    if (!text && _clipboardReadDataTransferText(event.clipboardData, "text/html")) kind = "html";
    else if (text.length <= 65536 && /^\s*[[{]/.test(text)) {
      try {
        JSON.parse(text);
        kind = "json";
      } catch { /* Ordinary prose, including malformed JSON, stays text. */ }
    }
  }
  const element = owner.target;
  const current = targetCheck(owner, context, kind, event.type === "drop");
  const core = workflow && coreAction("canvas", kind, coreLabel(kind, context), workflow);
  let plan;
  let candidates = [];
  // A link stays with core's own fetch, privacy, draft and text fallback rules.
  let includeCore = Boolean(core);
  if (registry.entries.size && !input.url) {
    const files = input.files || (input.blob ? [input.blob] : []);
    const eligibleForCore = current();
    const alternate = !eligibleForCore && owner.isCanvasTarget && ["text", "json"].includes(kind) &&
      !context.replacementTarget && targetCheck(owner, context, kind, false, true);
    if (eligibleForCore || (alternate && alternate())) {
      plan = {...snapshot(event, owner, context, kind, files, modifiers, text), current: alternate || current};
      candidates = registry.inspect(plan.metadata, plan.internal, {systemsOnly: Boolean(owner.surface || alternate)});
      if (!candidates) return;
      if (alternate && candidates.length) includeCore = false;
    }
  }
  if (includeCore) candidates.push(core);
  if (!candidates.length) return;
  event.preventDefault();
  event.stopPropagation();
  return _clipboardExecutePasteWorkflow(async () => {
    const action = candidates.length === 1 && !candidates[0].confirmChoice ? candidates[0] : await choose(candidates, element);
    if (!action) return false;
    if (action !== core) return executeAdapter(action, plan);
    if (candidates.length > 1 && !current()) return false;
    if (!registry.entries.size) return workflow();
    const docs = await core.execute();
    await registry.notifyDocumentsCreated(docs, {target: "canvas", kind: core.kind});
    return core.result;
  }, {respectCopiedObjects: false});
}

function transferFiles(data) {
  const items = Array.from(data?.items || []).filter(item => item.kind === "file");
  const files = Array.from(data?.files || []);
  return items.length > files.length ? items.map(_clipboardGetTransferFile) : files;
}

function systemPaste(event, owner, modifiers) {
  if (owner.surface === "card") return sheetPaste(event, owner, modifiers);
  const data = event.clipboardData;
  const input = systemInput(data, transferFiles(data), owner.surface !== "editor");
  if (input) return dispatchPaste(event, owner, null, input.kind, input, null, modifiers);
}

function sheetPaste(event, owner, modifiers) {
  const {documentFile} = require("./document-files");
  const data = event.clipboardData;
  if (["text/plain", "text/html", "text/uri-list"].some(type => _clipboardReadDataTransferText(data, type, null) !== "")) return;
  const files = transferFiles(data);
  const kind = files[0] && documentFile(files[0])?.kind;
  if (owner.surface === "card" && (files.length !== 1 || kind !== "image")) return;
  if (!kind || files.some(file => !file || documentFile(file)?.kind !== kind)) return;
  return dispatchPaste(event, owner, null, kind, {files}, null, modifiers);
}

function mapFiles(data) {
  const files = transferFiles(data);
  return files.length && files.some(require("../integrations/adapters/dd-import").isUvttFile) ? files : null;
}

// File names may be withheld until drop. Never opt into a Foundry document
// drag or a drop on top of a sheet, chat, a selected control or a modal.
function onMapDrag(event) {
  if (event.defaultPrevented || !registry.entries.size || !game.user || game.ready === false ||
      event.target !== document.getElementById("board")) return;
  const data = event.dataTransfer;
  const root = document.querySelector(".game");
  if (!root || document.activeElement !== root ||
      document.querySelector('dialog[open], [aria-modal="true"]') ||
      !data?.types?.includes("Files") || Array.from(data.types).some(t => t !== "Files") ||
      !_clipboardCanHandleCanvasGesture() || !CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) ||
      !_clipboardCanUseCanvasMedia() || !_clipboardHasCoreFileUploadPermissions() ||
      _clipboardHasPasteConflict() || !registry.scoped({target: "canvas", kind: "uvtt"}).length) return;
  const files = mapFiles(data);
  if (event.type === "dragover") {
    if (files || !data.files?.length) event.preventDefault();
    return;
  }
  if (!files || !require("../storage/budgets").allowTransfer(data)) return;
  const owner = {target: root, isCanvasTarget: true};
  const context = _clipboardResolvePasteContext();
  const {isUvttFile} = require("../integrations/adapters/dd-import");
  if (files.every(isUvttFile)) return dispatchPaste(event, owner, context, "uvtt", {files}, null, event);
  const choices = files.map(file => isUvttFile(file) ? {kind: "uvtt", input: {blob: file}} : {name: file?.name, type: file?.type});
  const apply = planCanvasFiles(event, owner, context, choices, event);
  if (!apply) return;
  event.preventDefault();
  event.stopPropagation();
  return _clipboardExecutePasteWorkflow(async () => {
    const choice = await require("./file-choice")._clipboardChooseFile(choices, {owner, context});
    return choice && apply(choice);
  });
}

module.exports = {dispatchPaste, planCanvasFiles, sheetPaste, systemPaste, mapFiles, onMapDrag};
