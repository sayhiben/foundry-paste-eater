const {_clipboardGetControlledPlaceables, _clipboardHasCopiedObjects} = require("./selection");

// Keep live document references out of logs and preserve them when a workflow
// derives a new context with object spread (for example, a text-only paste).
const CANVAS_OWNER = Symbol("pasteCanvasOwner");

function _clipboardCanvasReady() {
  if (!canvas?.ready || !canvas.scene || canvas.scene.isView === false) return false;
  // Levels were introduced in v14. A blank or transitioning canvas has no Level.
  if (!("level" in canvas)) return true;
  const level = canvas.level;
  return Boolean(level?.id && level.isView !== false &&
    (!level.parent || level.parent === canvas.scene) &&
    (!canvas.scene.levels?.get || canvas.scene.levels.get(level.id) === level));
}

function _clipboardCanHandleCanvasGesture(kind = "media") {
  if (!_clipboardCanvasReady() || _clipboardHasCopiedObjects()) return false;
  const layer = canvas.activeLayer;
  const tool = game.activeTool || ui.controls?.tool?.name;
  if (!layer) return false;
  if (layer === canvas.tokens) return !tool || tool === "select";
  if (layer === canvas.tiles) return !tool || tool === "select" || tool === "tile";
  if (layer === canvas.notes) return !tool || tool === "select" || tool === "journal";
  if (layer === canvas.sounds) {
    return (kind === "unknown" || kind === "audio") && (!tool || tool === "select" || tool === "sound");
  }
  // Regions own every paste, including shapes, cut and templates. Never probe
  // the private shape buffer or repurpose other specialized tools as Tiles.
  return false;
}

function selectedDocuments() {
  const layers = [canvas.tokens, canvas.tiles, canvas.notes];
  if (canvas.activeLayer === canvas.sounds) layers.push(canvas.sounds);
  return layers.flatMap(layer =>
    _clipboardGetControlledPlaceables(layer).map(object => object.document).filter(Boolean));
}

function _clipboardCaptureCanvasOwner() {
  return {
    [CANVAS_OWNER]: {
      scene: canvas?.scene,
      level: canvas?.level,
      layer: canvas?.activeLayer,
      selection: canvas?.ready ? new Set(selectedDocuments()) : new Set(),
    },
  };
}

function _clipboardIsCurrentCanvasContext(context, {kind = "media", checkSelection = true, allowPinned = false} = {}) {
  if (!_clipboardCanvasReady()) return false;
  // A sidebar action is pinned to the live, visible row independently of selection.
  if (context?.rowCurrent && !context.rowCurrent()) return false;
  const owner = context?.[CANVAS_OWNER];
  if (owner && (owner.scene !== canvas.scene || owner.level !== canvas.level)) return false;
  // A deliberate layer activation during creation may already have moved focus.
  if (!checkSelection) return true;
  if (context?.requireCanvasFocus && !_clipboardCanHandleCanvasGesture(kind)) return false;
  if (!owner) return true;
  // Explicit workflows may pin an already resolved target even if a control
  // releases the selection. Never redirect that operation to a different document.
  const pinned = allowPinned && context.requireCanvasFocus === false && context.replacementTarget;
  if (!pinned && owner.layer !== canvas.activeLayer) return false;
  const current = selectedDocuments();
  if ((!pinned || current.length) &&
      (current.length !== owner.selection.size || current.some(doc => !owner.selection.has(doc)))) return false;
  return Array.from(owner.selection).every(doc =>
    (!doc.parent || doc.parent === canvas.scene) &&
    (!canvas.level || doc.includedInLevel?.(canvas.level.id) !== false));
}

function _clipboardCanCreateOnScene(documentName) {
  if (game.user?.isGM) return true;
  const documentClass = CONFIG?.[documentName]?.documentClass;
  if (typeof documentClass?.canUserCreate === "function" &&
      (documentName === "Token" || documentClass.metadata?.permissions?.create != null)) {
    return documentClass.canUserCreate(game.user);
  }
  return canvas.scene.canUserModify?.(game.user, "update") !== false;
}

function _clipboardLevelData(documentName) {
  const id = canvas?.level?.id;
  if (!id) return {};
  return documentName === "Token" ? {level: id} : {levels: [id]};
}

module.exports = {
  _clipboardCanHandleCanvasGesture,
  _clipboardCaptureCanvasOwner,
  _clipboardIsCurrentCanvasContext,
  _clipboardCanCreateOnScene,
  _clipboardLevelData,
};
