const {bounded, check, checkDimensions, limits, refuse} = require("./budgets");
const {rasterHeader} = require("./preflight");
const {readBytes, verifyLocalFile} = require("./media-response");
const {compatibleFormat} = require("./media-capabilities");

// A grid measurement must describe the receiving artwork's actual extent.
// Never borrow the active Scene's grid for an unrelated map or illustration.
function gridBounds(rule, grid) {
  if (!rule.minGrid) return rule;
  if (!grid || ![grid.columns, grid.rows].every(n => Number.isFinite(n) && n > 0)) {
    refuse("Cannot verify the grid for this artwork. Check its scale with the GM before uploading.");
  }
  return {...rule,
    minWidth: Math.max(rule.minWidth || 0, Math.ceil(rule.minGrid * grid.columns)),
    minHeight: Math.max(rule.minHeight || 0, Math.ceil(rule.minGrid * grid.rows)),
  };
}

// Limit retries by both count and the smallest legible dimensions.
// Each size is drawn from the oriented source, never a previous derivative.
function imageSizes(width, height, rule) {
  const edge = rule.edge ?? Infinity;
  const pixels = rule.pixels ?? Infinity;
  const max = Math.min(Math.min(edge, pixels) / Math.max(width, height), Math.sqrt(pixels / (width * height)));
  const min = Math.max((rule.minWidth || 0) / width, (rule.minHeight || 0) / height);
  const allowUp = rule.mode !== "retain" && ["up", "both"].includes(rule.scale);
  const allowDown = rule.mode !== "retain" && ["down", "both"].includes(rule.scale ?? "down") && !rule.pixelArt;
  const requested = rule.pixelArt ? Math.ceil(min) : min;
  if (requested > (allowUp ? rule.maxScale ?? 1 : 1) || max < requested || (!allowDown && max < 1)) {
    refuse("The image cannot meet the required dimensions without losing detail. Check the scale and legibility limits.");
  }
  const sizes = [];
  let factor = Math.max(requested, Math.min(1, max));
  for (let attempt = 0; attempt < 4; attempt++) {
    let w = Math.max(1, Math.round(width * factor));
    let h = Math.max(1, Math.round(height * factor));
    if (w * h > pixels) {
      w = Math.max(1, Math.floor(width * factor));
      h = Math.max(1, Math.floor(height * factor));
    }
    if (w * h <= pixels && w >= (rule.minWidth || 1) && h >= (rule.minHeight || 1) &&
        !sizes.some(([x, y]) => x === w && y === h)) sizes.push([w, h]);
    if (!allowDown || factor <= min || (w === 1 && h === 1)) break;
    factor = Math.max(min, factor * 0.8);
  }
  return sizes;
}

// Only the specified credit crosses the metadata boundary. Encode an
// uncompressed UTF-8 PNG iTXt chunk immediately before the final IEND.
function addCredit(blob, credit) {
  const data = new TextEncoder().encode("iTXtCopyright\0\0\0\0\0" + credit);
  const chunk = new Uint8Array(data.length + 8);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length - 4);
  chunk.set(data, 4);
  let crc = -1;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  view.setUint32(chunk.length - 4, ~crc);
  return new Blob([blob.slice(0, -12), chunk, blob.slice(-12)], {type: blob.type});
}

function surface(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", {willReadFrequently: true});
}

function pixelsOf(bitmap, width, height, pixelArt = false) {
  const ctx = surface(width, height);
  // Browser filtering operates on premultiplied alpha. Do not interpolate
  // unassociated RGB values from transparent pixels into an edge.
  ctx.imageSmoothingEnabled = !pixelArt;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  return {canvas: ctx.canvas, pixels};
}

async function render(source, width, height, rule, signal) {
  if (rule.pixelArt || (width <= source.width && height <= source.height)) {
    return pixelsOf(source, width, height, rule.pixelArt);
  }
  const input = pixelsOf(source, source.width, source.height);
  input.canvas.width = 0;
  const ctx = surface(width, height);
  const output = ctx.createImageData(width, height);
  await require("./enlarge").enlargeBicubic(input.pixels, source.width, source.height, output, signal);
  ctx.putImageData(output, 0, 0);
  return {canvas: ctx.canvas, pixels: ctx.getImageData(0, 0, width, height).data};
}

async function verifyResult(file, canvas, pixels, exact) {
  // Verify signature, extension, decoded content and platform support.
  await verifyLocalFile(file);
  const result = await createImageBitmap(file);
  try {
    const {width, height} = canvas;
    if (result.width !== width || result.height !== height) return false;
    const decoded = pixelsOf(result, width, height);
    decoded.canvas.width = 0;
    for (let i = exact ? 0 : 3; i < pixels.length; i += exact ? 1 : 4) {
      if (pixels[i] !== decoded.pixels[i]) return false;
    }
    return true;
  } finally {
    result.close();
  }
}

async function encode(source, width, height, rule, signal) {
  checkDimensions(width, height);
  const {memory} = limits();
  const enlarging = width > source.width || height > source.height;
  const work = source.width * source.height * (enlarging ? 12 : 4) + width * height * 24;
  check(work + (enlarging ? 48 * (width + height) : 0), memory, "image working memory bytes");
  const {canvas, pixels} = await render(source, width, height, rule, signal);
  try {
    return await encodeCanvas(canvas, pixels, rule, signal);
  } finally {
    canvas.width = 0;
  }
}

async function encodeCanvas(canvas, pixels, rule, signal) {
  let transparent = false;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] !== 255) {
      transparent = true;
      break;
    }
  }
  const exact = rule.lossless || rule.pixelArt;
  const qualities = (rule.qualities ?? [0.86, 0.80, 0.72]).filter(q => q >= (rule.quality || 0)).slice(0, 4);
  for (const codec of new Set(rule.codecs ?? ["webp", "png", "jpeg"])) {
    if (!["webp", "png", "jpeg"].includes(codec) || (codec === "jpeg" && transparent) ||
        (codec !== "png" && (exact || rule.attribution))) continue;
    const type = "image/" + codec;
    const name = "pasted_image." + (codec === "jpeg" ? "jpg" : codec);
    if (!compatibleFormat({blob: {type, name}, url: null}, "image")) continue;
    for (const quality of codec === "png" ? [undefined] : qualities) {
      signal.throwIfAborted();
      let blob = await new Promise(resolve => canvas.toBlob(resolve, type, quality));
      // Unsupported encoders can silently return PNG, even for JPEG.
      signal.throwIfAborted();
      if (!blob?.size || blob.type !== type) break;
      if (rule.attribution) blob = addCredit(blob, rule.attribution);
      if (blob.size > rule.output) continue;
      const file = new File([blob], name, {type});
      if (await verifyResult(file, canvas, pixels, exact)) return file;
    }
  }
  return null;
}

async function orientedBitmap(blob, type, signal) {
  try {
    return await createImageBitmap(blob, {imageOrientation: "from-image"});
  } catch (error) {
    // Firefox may reject a rotated JPEG Blob with InvalidStateError while
    // the image element decodes exactly the same bytes in display orientation.
    if (type !== "image/jpeg" || error.name !== "InvalidStateError") throw error;
    const image = new Image();
    const url = URL.createObjectURL(blob);
    try {
      image.src = url;
      await image.decode();
      signal.throwIfAborted();
      return await createImageBitmap(image);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function encodingAttempts(width, height, rule, sizes, {candidates, grid}) {
  if (!candidates) return sizes.map(([x, y]) => [x, y, rule]);
  const attempts = [];
  for (const candidate of candidates.values()) {
    try {
      for (const [x, y] of imageSizes(width, height, gridBounds(candidate, grid))) attempts.push([x, y, candidate]);
    } catch (error) {
      if (!error.clipboardFileRejected) throw error;
    }
  }
  if (!attempts.length) refuse("No encoded format meets the upload rules. Check the format and dimension restrictions.");
  // Prefer the largest compliant size and preserve GM codec order on ties.
  return attempts.sort((a, b) => b[0] * b[1] - a[0] * a[1]);
}

async function transform(blob, rule, signal, context) {
  const type = blob.type.split(";")[0].trim().toLowerCase().replace(/^image\/jpg$/, "image/jpeg");
  check(blob.size, rule.source, "image source bytes");
  check(blob.size, limits().memory, "working memory bytes");
  const allFrames = type === "image/gif" || type === "image/webp";
  const [w, h, frames = 1] = rasterHeader(await readBytes(allFrames ? blob : blob.slice(0, 1024 * 1024)), type);
  signal.throwIfAborted();
  checkDimensions(w, h, frames);
  // Only decode the original for orientation and resizing after preflight.
  // An animated asset never enters the still-image encoder.
  const passthrough = !rule.stripMetadata && !rule.attribution && blob.size <= rule.output &&
    (!rule.codecs || rule.codecs.includes(type.slice(6)));
  if (passthrough && !rule.minWidth && !rule.minHeight && Math.max(w, h) <= (rule.edge ?? Infinity) &&
      w * h <= (rule.pixels ?? Infinity)) return blob;
  const source = frames === 1 ? await orientedBitmap(blob, type, signal) : null;
  try {
    signal.throwIfAborted();
    const {width, height} = source || {width: w, height: h};
    checkDimensions(width, height);
    const sizes = imageSizes(width, height, rule);
    const unscaled = sizes[0]?.[0] === width && sizes[0]?.[1] === height;
    if (unscaled && passthrough) return blob;
    if (!source || rule.mode === "retain") {
      refuse("The original cannot meet the upload rules. Export a compatible file without changing its animation.");
    }
    for (const [x, y, outputRule] of encodingAttempts(width, height, rule, sizes, context)) {
      signal.throwIfAborted();
      const file = await encode(source, x, y, outputRule, signal);
      if (file) return file;
    }
    refuse("No compatible image fits the byte, quality and legibility limits. Export a smaller image or ask the GM.");
  } finally {
    source?.close();
  }
}

// Receives an already verified image and the effective rule from the GM's
// upload policy. Never return an oversized original on a conversion failure.
async function optimizeImage(blob, rule, context = {}) {
  const caps = limits();
  const resolved = {...gridBounds(rule, context.grid), source: Math.min(rule.source ?? Infinity, caps.source),
    output: Math.min(rule.output ?? Infinity, caps.output, caps.stored)};
  try {
    return await bounded(signal => transform(blob, resolved, signal, context), null, context.signal);
  } catch (error) {
    if (error.clipboardFileRejected) throw error;
    refuse("Could not process this image locally. Export a smaller compatible image and try again.");
  }
}

module.exports = {optimizeImage, imageSizes, gridBounds, orientedBitmap};
