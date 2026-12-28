function _clipboardReadDataTransferText(dataTransfer, mimeType, deniedValue = "") {
  try {
    return dataTransfer?.getData?.(mimeType) || "";
  } catch {
    return deniedValue;
  }
}

module.exports = {_clipboardReadDataTransferText};
