function _clipboardReadDataTransferText(dataTransfer, mimeType, deniedValue = "") {
  try {
    return dataTransfer?.getData?.(mimeType) || "";
  } catch {
    return deniedValue;
  }
}

function _clipboardParseClipboardHtml(html) {
  // Template contents stay inert, including linked images and embedded frames.
  const template = document.createElement("template");
  template.innerHTML = html;
  for (const node of template.content.querySelectorAll("script, style, noscript, title")) node.remove();
  return template.content;
}

function _clipboardGetTransferFile(item) {
  try {
    return item?.getAsFile?.() || null;
  } catch {
    // A virtual item may describe a file without granting access to its bytes.
    return null;
  }
}

module.exports = {_clipboardGetTransferFile, _clipboardParseClipboardHtml, _clipboardReadDataTransferText};
