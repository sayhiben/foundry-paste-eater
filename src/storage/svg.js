const {
  _clipboardGetSvgIntrinsicDimensionsFromText,
  _clipboardParseSvgLength,
  _clipboardWithinSvgLimits,
} = require("../media");
const {_clipboardGetSetting} = require("../settings/schema");

// Intentionally small passive subset. No scripts, animation, links, images,
// filters, embedded stylesheets, foreign elements or recursive references.
const elements = new Set([
  "g", "defs", "title", "desc", "path", "rect", "line", "circle", "ellipse",
  "polygon", "polyline", "linearGradient", "radialGradient", "stop",
]);
const attributes = new Set([
  "id", "class", "viewBox", "preserveAspectRatio", "height", "width", "x", "y", "x1", "y1", "x2", "y2",
  "cx", "cy", "r", "rx", "ry", "fx", "fy", "points", "d", "transform", "opacity", "fill", "fill-rule",
  "fill-opacity", "stroke", "stroke-opacity", "stroke-width", "stroke-linecap", "stroke-linejoin",
  "stroke-miterlimit", "stroke-dasharray", "stroke-dashoffset", "gradientUnits", "gradientTransform",
  "offset", "stop-color", "stop-opacity", "spreadMethod", "color",
]);
const namespace = "http://www.w3.org/2000/svg";

function svgError(message = "Use a self-contained SVG with simple paths, shapes and gradients, or export a PNG.") {
  return Object.assign(new Error(message), {clipboardFileRejected: true});
}

function svgMode() {
  return _clipboardGetSetting("svg-upload-mode");
}

function allowsOutput(extension) {
  return [CONST.IMAGE_FILE_EXTENSIONS, CONST.UPLOADABLE_FILE_EXTENSIONS]
    .every(list => !list || (Array.isArray(list) ? list.includes(extension) : Object.hasOwn(list, extension)));
}

function checkGeometry(root, text) {
  const box = root.getAttribute("viewBox");
  if (box != null) {
    const values = box.trim().split(/\s*,\s*|\s+/);
    if (values.length !== 4 || values.some(value => !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ||
        Math.abs(Number(value)) > 1e6) || Number(values[2]) <= 0 || Number(values[3]) <= 0) throw svgError();
  }
  for (const key of ["width", "height"]) {
    const value = root.getAttribute(key);
    if (value != null && !_clipboardParseSvgLength(value)) throw svgError();
  }
  const dimensions = _clipboardGetSvgIntrinsicDimensionsFromText(text);
  const {width, height} = dimensions || {};
  if (!_clipboardWithinSvgLimits(width, height)) {
    throw svgError("Use an SVG with positive dimensions up to 8,192 pixels per side and 24 million pixels total.");
  }
  return dimensions;
}

function checkAttributes(element, root, dimensions) {
  for (const {name, value} of element.attributes) {
    if (name === "xmlns" && element === root && value === namespace) continue;
    // Browser exports often repeat the intrinsic dimensions in an inline style.
    if (name === "style") {
      for (const part of value.split(";")) {
        if (!part.trim()) continue;
        const match = /^\s*(width|height)\s*:\s*(\d+(?:\.\d+)?)px\s*$/i.exec(part);
        if (element !== root || !match || dimensions[match[1].toLowerCase()] !== Number(match[2])) throw svgError();
      }
      continue;
    }
    if (!attributes.has(name) || !/^[\w., #%()+-]*$/.test(value)) throw svgError();
    if (/url/i.test(value) && !((name === "fill" || name === "stroke") && /^url\(#[\w-]+\)$/.test(value))) throw svgError();
  }
}

async function inspectSvg(blob, readBytes) {
  if (svgMode() === "disabled") throw svgError("SVG paste is disabled in this world. Export a PNG instead.");
  if (blob.size > 2 * 1024 * 1024) throw svgError("Use a self-contained SVG up to 2 MiB or export a PNG.");
  const text = new TextDecoder("utf-8", {fatal: true}).decode(await readBytes(blob));
  const body = text.replace(/^<\?xml\s+version=["']1\.0["'](?:\s+encoding=["']utf-8["'])?(?:\s+standalone=["'](?:yes|no)["'])?\s*\?>/i, "");
  // Reject entities and processing instructions before invoking any XML parser.
  if (/<\?|<!DOCTYPE|<!ENTITY/i.test(body) || (body.match(/</g)?.length || 0) > 8192) throw svgError();
  const root = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  if (root.nodeName !== "svg" || root.namespaceURI !== namespace || root.getElementsByTagName("*").length > 4096) {
    throw svgError();
  }
  const dimensions = checkGeometry(root, text);
  /** @type {Array<[Element, number]>} */
  const stack = [[root, 0]];
  let geometryBytes = 0;
  while (stack.length) {
    const [element, depth] = stack.pop();
    if (depth > 48 || element.namespaceURI !== namespace || (element !== root && !elements.has(element.nodeName))) throw svgError();
    checkAttributes(element, root, dimensions);
    geometryBytes += (element.getAttribute("d") || "").length + (element.getAttribute("points") || "").length;
    if (geometryBytes > 256 * 1024) throw svgError();
    for (const child of element.children) stack.push([child, depth + 1]);
  }
  return dimensions;
}

module.exports = {inspectSvg, svgError, svgMode, allowsOutput};
