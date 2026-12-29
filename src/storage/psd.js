const {check, checkDimensions, limits} = require("./budgets");
const {rejectedAttachment} = require("./media-response");

function unsupported() {
  throw rejectedAttachment("Export a flattened, transparent PNG from your artwork editor and paste that still.");
}

// Adobe PSD version 1, 8-bit RGB. Only inspect sizes and the signed layer
// count in the layers section. All pixels come from the merged composite.
function psdComposite(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 40 || view.getUint32(0) !== 0x38425053 || view.getUint16(4) !== 1 ||
      view.getUint16(22) !== 8 || view.getUint16(24) !== 3) unsupported();
  const channels = view.getUint16(12), height = view.getUint32(14), width = view.getUint32(18);
  if (channels !== 3 && channels !== 4) unsupported();
  checkDimensions(width, height);
  check(bytes.length + width * height * 12, limits().memory, "PSD working memory");
  let cursor = 26;
  for (let i = 0; i < 3; i++) {
    if (cursor + 4 > bytes.length) unsupported();
    const length = view.getUint32(cursor);
    cursor += 4;
    if (cursor + length + 2 > bytes.length) unsupported();
    // A fourth channel could be a private mask. Only interpret it as
    // opacity when the file explicitly marks it as merged transparency.
    if (i === 2 && channels === 4 && (length < 6 || view.getUint32(cursor) < 2 ||
        view.getUint32(cursor) > length - 4 || view.getInt16(cursor + 4) >= 0)) unsupported();
    cursor += length;
  }
  const compression = view.getUint16(cursor);
  const counts = cursor + 2;
  cursor = counts + (compression ? channels * height * 2 : 0);
  if (compression > 1 || cursor >= bytes.length ||
      (!compression && cursor + width * height * channels !== bytes.length)) unsupported();
  const result = new Uint8ClampedArray(width * height * 4);
  if (channels === 3) result.fill(255);
  for (let row = 0; row < channels * height; row++) {
    const end = cursor + (compression ? view.getUint16(counts + row * 2) : width);
    if (end > bytes.length) unsupported();
    let offset = Math.floor(row / height) + row % height * width * 4;
    const stop = offset + width * 4;
    while (cursor < end) {
      const code = compression ? view.getInt8(cursor++) : width - 1;
      if (code === -128) continue;
      const n = 1 + Math.abs(code);
      if (offset + n * 4 > stop || cursor + (code < 0 ? 1 : n) > end) unsupported();
      if (code < 0) {
        const value = bytes[cursor++];
        for (let i = 0; i < n; i++, offset += 4) result[offset] = value;
      } else {
        for (let i = 0; i < n; i++, offset += 4) result[offset] = bytes[cursor++];
      }
    }
    if (offset !== stop) unsupported();
  }
  if (cursor !== bytes.length) unsupported();
  return {width, height, data: result};
}

module.exports = {psdComposite};
