const {_clipboardReadDataTransferText} = require("../../transfer-text");

// Token Magic assigns parameters to live filter instances and uses animType
// as a method name. Restrict both to data-only controls in release 0.8.4.
// Texture loaders, scripts, arbitrary nested records and internal IDs stay out.
const fields = {
  adjustment: "gamma saturation contrast brightness red green blue alpha",
  ascii: "size", dot: "scale angle grayscale", crt: "curvature lineWidth lineContrast verticalLine noise noiseSize seed vignetting",
  oldfilm: "vignetting noise scratch scratchDensity seed",
  glow: "innerStrength outerStrength color quality alpha distance",
  outline: "thickness color knockout quality",
  bevel: "rotation thickness lightColor lightAlpha shadowColor shadowAlpha quality",
  xbloom: "threshold bloomScale brightness blur quality",
  shadow: "rotation distance color alpha shadowOnly blur quality",
  twist: "radiusPercent angle radius", zoomblur: "strength radiusPercent innerRadiusPercent radius innerRadius",
  blur: "blur blurX blurY quality repeatEdgePixels", bulgepinch: "strength radiusPercent anchorX anchorY",
  zapshadow: "alphaTolerance", ray: "time color divisor alpha anchorX anchorY dimX dimY alphaDiscard",
  fog: "time color density dimX dimY", xfog: "time color density dimX dimY",
  electric: "time color blend quality", wave: "time color inward anchorX anchorY frequency strength minIntensity maxIntensity",
  shockwave: "time amplitude wavelength speed brightness radius",
  fire: "time color amplitude intensity fireBlend blend anchorX anchorY alphaDiscard",
  fumes: "time color blend dimX dimY", smoke: "time color blend dimX dimY",
  flood: "time color scale glint billowy tintIntensity shiftX shiftY",
  images: "time alphaImg alphaChr nbImage blend ampX ampY",
  field: "time color blend lightAlpha shieldType posLightX posLightY lightSize scale intensity radius hideRadius discardThreshold alphaDiscard chromatic",
  xray: "time color divisor intensity blend anchorX anchorY dimX dimY",
  liquid: "time scale color intensity blend spectral alphaDiscard",
  xglow: "time scale auraIntensity subAuraIntensity threshold color discard auraType",
  pixel: "sizeX sizeY", web: "time color anchorX anchorY thickness tear amplitude div1 div2 alphaDiscard",
  ripples: "time color amplitude intensity alphaDiscard", globes: "time color scale distortion alphaDiscard",
  transform: "rotation twRadiusPercent twAngle twRotation bpRadiusPercent bpStrength scale scaleX scaleY pivotX pivotY translationX translationY",
  splash: "time color seed spread splashFactor dimX dimY anchorY anchorX blend cut textureAlphaBlend",
  xfire: "time color color1 color2 color3 color4 amplitude dispersion blend scaleX scaleY alphaDiscard discardThreshold chromatic inlay",
  replaceColor: "originalColor newColor epsilon", ddTint: "tint color", rgbSplit: "redX redY greenX greenY blueX blueY",
};
const animations = new Set([
  "move", "moveToward", "rotation", "syncRotation", "randomNumber", "randomNumberPerLoop", "randomColor", "randomColorPerLoop",
  "colorOscillation", "syncColorOscillation", "halfColorOscillation", "cosOscillation", "halfCosOscillation",
  "sinOscillation", "halfSinOscillation", "chaoticOscillation", "syncCosOscillation", "syncSinOscillation", "syncChaoticOscillation",
]);
const record = value => Boolean(value && typeof value === "object" && !Array.isArray(value));

function valueFor(key, value) {
  if (/color|tint/i.test(key)) return Number.isInteger(value) && value >= 0 && value <= 0xffffff;
  if (["enabled", "alphaDiscard", "repeatEdgePixels", "knockout", "grayscale", "verticalLine", "shadowOnly",
    "hideRadius", "chromatic", "spectral", "discard", "inward", "cut", "textureAlphaBlend", "inlay"].includes(key)) {
    return typeof value === "boolean";
  }
  if (!Number.isFinite(value)) return false;
  if (key === "quality") return value > 0 && value <= 32;
  if (["padding", "distance", "thickness", "blur", "blurX", "blurY"].includes(key)) return value >= 0 && value <= 128;
  return Math.abs(value) <= 100000;
}

function animated(key, data) {
  if (!record(data) || !animations.has(data.animType)) return false;
  return Object.entries(data).every(([name, value]) => {
    if (name === "animType") return true;
    if (name === "val1" || name === "val2") return valueFor(key, value);
    if (["active", "sync", "chaos", "clockWise", "wantInteger"].includes(name)) return typeof value === "boolean";
    return ["speed", "loops", "loopDuration", "pauseBetweenDuration", "syncShift"].includes(name) &&
      Number.isFinite(value) && Math.abs(value) <= 3600000;
  });
}

function validFilter(data) {
  if (!record(data) || typeof data.filterType !== "string" || !Object.hasOwn(fields, data.filterType)) return false;
  const allowed = fields[data.filterType].split(" ");
  return Object.entries(data).every(([key, value]) => {
    if (key === "filterType") return true;
    if (key === "filterId") return typeof value === "string" && /^[\p{L}\p{N}_. -]{1,96}$/u.test(value) && !!value.trim();
    if (key === "animated") {
      return record(value) && Object.entries(value).every(([field, animation]) =>
        allowed.includes(field) && animated(field, animation));
    }
    return (allowed.includes(key) || ["enabled", "padding", "zOrder", "blendMode"].includes(key)) && valueFor(key, value);
  });
}

function extractTmfxParams(raw) {
  if (typeof raw !== "string" || raw.length > 65536 || !raw.includes('"filterType"')) return null;
  let text = raw.trim();
  const fence = /^```(?:json|js|javascript)?[ \t]*\r?\n([\s\S]*)\r?\n```$/i.exec(text);
  if (fence) text = fence[1].trim();
  const wrapper = /^let\s+params\s*=\s*([\s\S]+);$/.exec(text);
  if (wrapper) text = wrapper[1].trim();
  try {
    const parsed = JSON.parse(text);
    const filters = Array.isArray(parsed) ? parsed : [parsed];
    return filters.length && filters.length <= 16 && filters.every(validFilter) ? filters : null;
  } catch {
    return null;
  }
}

const editors = "input, textarea, select, [contenteditable], .ProseMirror, prose-mirror, .editor-content, .code-mirror, code-mirror, .cm-editor, .macro-command, #chat";
function editingText(placeable) {
  return typeof placeable._onkeydown === "function" && typeof placeable._pendingText === "string";
}

function targetLayer() {
  const layer = canvas.activeLayer;
  const tool = game.activeTool || ui.controls?.tool?.name;
  if (!layer || (tool && tool !== "select")) return null;
  const name = layer === canvas.tokens ? "Token" : layer === canvas.tiles ? "Tile" : layer === canvas.drawings ? "Drawing" : null;
  // The v14 API switched from Templates to Regions. A Region tool owns its
  // own paste and must never be used as a substitute for a template.
  if (!name || (layer.documentCollection && layer.documentCollection.documentName !== name)) return null;
  return name;
}

function eligible(name) {
  const {_clipboardIsCurrentCanvasContext, _clipboardHasCopiedObjects} = require("../../context");
  const {_clipboardUserMeetsMinimumRole, explainPasteRule} = require("../../settings");
  return _clipboardIsCurrentCanvasContext(null, {checkSelection: false}) && !_clipboardHasCopiedObjects() &&
    _clipboardUserMeetsMinimumRole("minimum-role-canvas-text") &&
    explainPasteRule(name === "Drawing" ? "canvas" : name, "text").action !== "native";
}

const tokenMagic = {
  moduleId: "tokenmagic", label: "Token Magic FX", targets: ["canvas"], kinds: ["text", "json"],
  isAvailable: () => typeof globalThis.TokenMagic?.addUpdateFiltersOnSelected === "function",
  resolveActions({filters, selection, name, scene, level, activeElement}) {
    if (!filters || !selection?.length) return [];
    const user = game.user;
    const layer = canvas.activeLayer;
    const api = globalThis.TokenMagic;
    const targets = selection.map(placeable => ({placeable, doc: placeable.document, id: placeable.document?.id}));
    const current = () => {
      if (!game.modules.get("tokenmagic")?.active || api !== globalThis.TokenMagic || !this.isAvailable() ||
          user !== game.user || activeElement !== document.activeElement || scene !== canvas.scene ||
          level !== canvas.level || layer !== canvas.activeLayer || name !== targetLayer() || !eligible(name)) return false;
      const live = Array.from(canvas.activeLayer.controlled || []);
      return live.length === targets.length && targets.every(({placeable, doc, id}) =>
        id && live.includes(placeable) && placeable.controlled !== false && !placeable.destroyed && !editingText(placeable) &&
        placeable.document === doc && doc.id === id &&
        doc.documentName === name && !doc.locked && doc.isOwner && doc.canUserModify?.(user, "update") === true &&
        (!doc.parent || doc.parent === scene) && (!scene.getEmbeddedDocument || scene.getEmbeddedDocument(name, id) === doc) &&
        (!level || doc.includedInLevel?.(level.id) !== false));
    };
    return [{
      id: "tokenmagic:apply-filters", label: "Apply Token Magic filters", priority: 100, exclusive: true, icon: "fa-solid fa-wand-magic-sparkles",
      async execute() {
        if (!current()) {
          ui.notifications.warn("Select only editable objects on the current layer to apply Token Magic filters.");
          return false;
        }
        if (await api.addUpdateFiltersOnSelected(filters) === false) throw new Error("Filter application declined.");
        return true;
      },
    }];
  },
};

// Filter pastes also work on selected Drawings and without Journal creation
// rights. Run the registry vetoes first and never dispatch these as notes.
function tokenMagicPaste(event) {
  if (!game.modules.get("tokenmagic")?.active || !tokenMagic.isAvailable() || event.cancelable === false) return;
  const transfer = event.clipboardData;
  const activeElement = document.activeElement;
  if (!activeElement?.matches(".game") || activeElement.closest(editors) ||
      event.composedPath?.().some(node => node?.matches?.(editors)) ||
      transfer?.files?.length || Array.from(transfer?.types || []).includes("Files") ||
      Array.from(transfer?.items || []).some(item => item.kind === "file")) return;
  const name = targetLayer();
  if (!name || !eligible(name)) return;
  const selection = Array.from(canvas.activeLayer.controlled || []);
  if (!selection.length || selection.some(editingText)) return;
  const text = _clipboardReadDataTransferText(transfer, "text/plain") || _clipboardReadDataTransferText(transfer, "application/json");
  const filters = extractTmfxParams(text);
  if (!filters || !require("../../storage/budgets").allowTransfer(transfer)) return;
  const {registry} = require("../index");
  if (registry.inspecting) return;
  const metadata = Object.freeze({
    target: "canvas", activeElement, kind: /^[[{]/.test(text.trim()) ? "json" : "text", files: Object.freeze([]),
    scene: canvas.scene, level: canvas.level, controlledTokens: Object.freeze(name === "Token" ? selection : []),
    controlledTiles: Object.freeze(name === "Tile" ? selection : []),
  });
  const entries = registry.checkVetoes(metadata, Object.freeze({...metadata, rawEvent: event, text, filters, selection, name}));
  if (!entries) return Promise.resolve(false);
  const [action] = registry.resolve(entries.filter(({entry}) => entry.adapter === tokenMagic));
  if (!action) return;
  event.preventDefault();
  event.stopPropagation();
  return require("../../paste/workflow-runner")._clipboardExecutePasteWorkflow(async () => {
    try {
      return await action.execute() === true;
    } catch {
      ui.notifications.warn("Token Magic could not finish applying the filters. Check the selection before retrying.");
      return false;
    }
  }, {privateChat: true, notifyError: false});
}

module.exports = {tokenMagic, tokenMagicPaste, extractTmfxParams};
