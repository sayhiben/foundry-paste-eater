const {bounded, check, checkDimensions, limits, refuse} = require("./budgets");

// Count GIF frames by walking data sub-blocks. Compressed pixels can contain
// the same byte as the image descriptor, so a byte search is insufficient.
function gifFrames(data) {
  const table = packed => packed & 128 ? 6 << (packed & 7) : 0;
  let offset = 13 + table(data[10]);
  let frames = 0;
  while (offset < data.length) {
    const marker = data[offset++];
    if (marker === 0x3b) return frames;
    if (marker === 0x21) offset++;
    else if (marker === 0x2c) {
      frames++;
      offset += 10 + table(data[offset + 8]);
    } else break;
    while (data[offset]) offset += data[offset] + 1;
    offset++;
  }
  refuse("Cannot verify GIF frame count. Export the animation again.");
}

function rasterHeader(data, type) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const u16 = offset => view.getUint16(offset, true);
  if (type === "image/gif") return [u16(6), u16(8), gifFrames(data)];
  if (type === "image/png" || type === "image/apng") {
    let frames = 1;
    for (let i = 8; i + 8 <= data.length; i += view.getUint32(i) + 12) {
      const tag = view.getUint32(i + 4);
      if (tag === 0x49444154) break; // IDAT
      if (tag === 0x6163544c) frames = view.getUint32(i + 8); // acTL
    }
    return [view.getUint32(16), view.getUint32(20), frames];
  }
  if (type === "image/jpeg") {
    for (let i = 2; i + 8 < data.length && data[i] === 255;) {
      const marker = data[++i];
      if (marker === 255) continue;
      if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) {
        return [view.getUint16(i + 6), view.getUint16(i + 4)];
      }
      i += 1 + view.getUint16(i + 1);
    }
  }
  if (type === "image/webp") {
    const tag = view.getUint32(12);
    if (tag === 0x56503820) return [u16(26) & 16383, u16(28) & 16383]; // VP8
    if (tag === 0x5650384c) return [1 + (u16(21) & 16383), 1 + ((view.getUint32(21, true) >> 14) & 16383)];
    if (tag === 0x56503858) {
      let frames = 0;
      for (let i = 12; i + 8 <= data.length;) {
        if (view.getUint32(i) === 0x414e4d46) frames++; // ANMF
        const size = view.getUint32(i + 4, true);
        i += 8 + size + (size & 1);
      }
      return [1 + (view.getUint32(24, true) & 0xffffff), 1 + (view.getUint32(26, true) >>> 8), data[20] & 2 ? frames : 1];
    }
  }
  if (type === "image/bmp") return [view.getInt32(18, true), Math.abs(view.getInt32(22, true))];
  if (type === "image/x-icon") return [256, 256, u16(4)];
  if (type === "image/tiff" && data.length >= 12) {
    const le = data[0] === 73;
    const directory = view.getUint32(4, le);
    const count = view.getUint16(directory, le);
    const size = [0, 0];
    for (let i = 0; i < count; i++) {
      const entry = directory + 2 + 12 * i;
      const tag = view.getUint16(entry, le);
      if (tag !== 256 && tag !== 257) continue;
      size[tag - 256] = view.getUint16(entry + 2, le) === 3
        ? view.getUint16(entry + 8, le) : view.getUint32(entry + 8, le);
    }
    if (!view.getUint32(directory + 2 + 12 * count, le)) return size;
  }
  if (type === "image/avif") {
    const prefix = new TextDecoder("latin1").decode(data.subarray(0, 65536));
    const offset = prefix.indexOf("ispe");
    if (offset >= 0 && !prefix.slice(0, 64).includes("avis")) {
      return [view.getUint32(offset + 8), view.getUint32(offset + 12)];
    }
  }
  refuse("Cannot verify image dimensions or animation. Export a PNG or JPEG.");
}

async function preflightImage(blob, type, prefix, readBytes) {
  // GIF and extended WebP can store frames throughout the file. Other
  // formats only need a bounded header. Refuse if the header is incomplete.
  const length = type === "image/gif" || type === "image/webp" ? blob.size : Math.min(blob.size, 1024 * 1024);
  check(length, limits().memory, "working memory bytes");
  const bytes = length > prefix.length ? await readBytes(blob.slice(0, length)) : prefix;
  const [width, height, frames] = rasterHeader(bytes, type);
  checkDimensions(width, height, frames);
}

async function checkPdfPages(blob, readBytes) {
  const {pages, memory} = limits();
  if (!pages) return;
  check(blob.size, memory, "working memory bytes");
  const parser = globalThis.pdfjsLib || globalThis.PDFJS;
  if (!parser?.getDocument) refuse("Cannot verify the page limit without a PDF reader. Ask the GM for help.");
  const task = parser.getDocument({data: await readBytes(blob), isEvalSupported: false, disableAutoFetch: true});
  try {
    const doc = await bounded(() => task.promise);
    check(doc.numPages, pages, "PDF pages");
  } finally {
    await task.destroy();
  }
}

module.exports = {preflightImage, checkPdfPages, rasterHeader};
