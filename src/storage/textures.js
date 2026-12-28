function textureDecoder(extension) {
  return extension === "ktx2" ? foundry?.canvas?.KTX2Parser?.parse : globalThis.PIXI?.BasisParser?.transcode;
}

function textureDimensions(prefix, extension, size) {
  const header = new DataView(prefix.buffer, prefix.byteOffset, prefix.byteLength);
  if (extension === "ktx2") {
    if (prefix.length < 104 || !String.fromCharCode(...prefix.subarray(0, 12)).startsWith("\xabKTX 20\xbb\r\n\x1a\n") ||
        header.getUint32(28, true) || header.getUint32(32, true) || header.getUint32(36, true) !== 1 ||
        header.getUint32(40, true) > 16) return null;
    return {width: header.getUint32(20, true), height: header.getUint32(24, true)};
  }
  // Basis Universal basis_file_header and basis_slice_desc, little endian.
  // https://github.com/BinomialLLC/basis_universal/blob/master/transcoder/basisu_file_headers.h
  // Reject arrays, videos and dependencies on another file's codebook.
  if (prefix.length < 77 || header.getUint16(0, true) !== 0x4273 || header.getUint16(4, true) !== 77 ||
      header.getUint32(8, true) + 77 !== size || (header.getUint32(17, true) & 0xffffff) !== 1 ||
      prefix[21] & 8 || prefix[23]) return null;
  const offset = header.getUint32(65, true);
  const slices = header.getUint32(14, true) & 0xffffff;
  if (!slices || slices > 32 || offset < 77 || offset + 23 * slices > prefix.length) return null;
  const width = header.getUint16(offset + 5, true);
  const height = header.getUint16(offset + 7, true);
  for (let index = offset; index < offset + 23 * slices; index += 23) {
    if (header.getUint16(index + 5, true) > width || header.getUint16(index + 7, true) > height) return null;
  }
  return {width, height};
}

async function validateTexture(blob, prefix, extension, readBytes) {
  const dimensions = textureDimensions(prefix, extension, blob.size);
  const compressedError = new Error("Choose a self-contained 2D texture supported by this client or export PNG.");
  if (!dimensions) throw compressedError;
  const {width, height} = dimensions;
  if (!width || !height || width > 8192 || height > 8192 || width * height > 24e6) throw compressedError;
  require("./budgets").checkDimensions(width, height);
  const bytes = await readBytes(blob);
  const resources = extension === "ktx2" ? [await foundry.canvas.KTX2Parser.parse(bytes)] :
    await globalThis.PIXI.BasisParser.transcode(bytes.buffer);
  try {
    if (resources.length !== 1 || resources[0].width !== width || resources[0].height !== height) throw compressedError;
  } finally {
    for (const resource of resources) resource.destroy();
  }
}

module.exports = {textureDecoder, validateTexture};
