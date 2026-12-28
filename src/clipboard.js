const {CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE} = require("./constants");
const {
  _clipboardDescribeClipboardItems,
  _clipboardDescribeDataTransfer,
  _clipboardDescribeImageInput,
  _clipboardLog,
  _clipboardSerializeError,
} = require("./diagnostics");
const {
  _clipboardCoerceAudioFile,
  _clipboardCoerceMediaFile,
  _clipboardCoercePdfFile,
  _clipboardGetAudioKind,
  _clipboardGetFilenameFromUrl,
  _clipboardGetMediaKind,
  _clipboardIsAudioMimeType,
  _clipboardIsMediaFileCandidate,
  _clipboardIsPdfMimeType,
  _clipboardIsSupportedMediaBlob,
  _clipboardLooksLikeAudioFilename,
  _clipboardLooksLikePdfFilename,
  _clipboardParseSupportedUrl,
} = require("./media");
const {
  _clipboardNormalizePastedText,
  _clipboardExtractTextFromHtml,
  _clipboardParseClipboardHtml,
} = require("./text");
const {_clipboardGetTransferFile, _clipboardReadDataTransferText} = require("./transfer-text");

async function _clipboardReadClipboardItems() {
  let clipItems;
  try {
    _clipboardLog("debug", "Reading clipboard items via navigator.clipboard.read()");
    clipItems = await navigator.clipboard.read();
  } catch (error) {
    if (!error) {
      _clipboardLog("warn", "Failed to parse clipboard. Make sure your browser supports navigator.clipboard.");
      return null;
    }

    if (error instanceof DOMException) {
      if (error.name === "NotAllowedError") {
        _clipboardLog("info", "Clipboard access was blocked or dismissed.");
        return null;
      }
      if (error.name === "NotFoundError") {
        _clipboardLog("info", "Clipboard is empty.");
        return null;
      }
    }

    _clipboardLog("error", "Clipboard read failed", {error: _clipboardSerializeError(error)});
    throw error;
  }

  _clipboardLog("debug", "Read clipboard items", {
    itemCount: clipItems?.length || 0,
    items: _clipboardDescribeClipboardItems(clipItems),
  });
  return clipItems;
}

async function _clipboardExtractImageBlob(clipItems) {
  for (const clipItem of clipItems || []) {
    for (const fileType of clipItem.types) {
      if (_clipboardGetMediaKind({mimeType: fileType})) {
        const blob = await clipItem.getType(fileType);
        const file = _clipboardCoerceMediaFile(blob, {mimeType: fileType});
        if (file) return file;
      }
    }
  }

  return null;
}

async function _clipboardExtractPdfBlob(clipItems) {
  for (const clipItem of clipItems || []) {
    for (const fileType of clipItem.types) {
      if (!_clipboardIsPdfMimeType(fileType)) continue;

      const blob = await clipItem.getType(fileType);
      const file = _clipboardCoercePdfFile(blob, {mimeType: fileType});
      if (file) return file;
    }
  }

  return null;
}

async function _clipboardExtractAudioBlob(clipItems, {explicitAudioContext = false} = {}) {
  for (const clipItem of clipItems || []) {
    for (const fileType of clipItem.types) {
      if (!_clipboardIsAudioMimeType(fileType)) continue;

      const blob = await clipItem.getType(fileType);
      const file = _clipboardCoerceAudioFile(blob, {
        mimeType: fileType,
        explicitAudioContext,
      });
      if (file) return file;
    }
  }

  return null;
}

async function _clipboardReadClipboardText(clipItems, mimeType) {
  for (const clipItem of clipItems || []) {
    if (!clipItem.types.includes(mimeType) || _clipboardHasShellMetadata(clipItem)) continue;

    const textBlob = await clipItem.getType(mimeType);
    const text = await textBlob.text();
    if (text?.trim() && !_clipboardIsLocalPath(text)) return text;
  }

  return "";
}

async function _clipboardExtractTextInput(clipItems) {
  return _clipboardExtractTextInputFromValues({
    uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
    plainText: await _clipboardReadClipboardText(clipItems, "text/plain"),
    html: await _clipboardReadClipboardText(clipItems, "text/html"),
  });
}

function _clipboardExtractImageUrlFromUriList(text) {
  for (const line of (text || "").split(/\r?\n/)) {
    const candidate = line.trim();
    if (!candidate || candidate.startsWith("#")) continue;

    const url = _clipboardParseSupportedUrl(candidate);
    if (url) return url;
  }

  return null;
}

function _clipboardExtractImageUrlFromText(text) {
  const candidate = text?.trim();
  if (!candidate || /\s/.test(candidate)) return null;
  return _clipboardParseSupportedUrl(candidate);
}

function _clipboardLooksLikePdfUrl(value) {
  const url = _clipboardParseSupportedUrl(value);
  if (!url) return false;
  if (/^data:application\/(?:x-)?pdf\b/i.test(url)) return true;
  return _clipboardLooksLikePdfFilename(_clipboardGetFilenameFromUrl(url) || url);
}

function _clipboardLooksLikeAudioUrl(value, {explicitAudioContext = false} = {}) {
  const url = _clipboardParseSupportedUrl(value);
  if (!url) return false;
  if (/^data:audio\//i.test(url)) return true;
  return _clipboardLooksLikeAudioFilename(_clipboardGetFilenameFromUrl(url) || url, {
    explicitAudioContext,
  });
}

function _clipboardExtractPdfUrlFromUriList(text) {
  for (const line of (text || "").split(/\r?\n/)) {
    const candidate = line.trim();
    if (!candidate || candidate.startsWith("#")) continue;

    const url = _clipboardParseSupportedUrl(candidate);
    if (url && _clipboardLooksLikePdfUrl(url)) return url;
  }

  return null;
}

function _clipboardExtractPdfUrlFromText(text) {
  const candidate = text?.trim();
  if (!candidate || /\s/.test(candidate)) return null;
  const url = _clipboardParseSupportedUrl(candidate);
  return url && _clipboardLooksLikePdfUrl(url) ? url : null;
}

function _clipboardExtractAudioUrlFromUriList(text, {explicitAudioContext = false} = {}) {
  for (const line of (text || "").split(/\r?\n/)) {
    const candidate = line.trim();
    if (!candidate || candidate.startsWith("#")) continue;

    const url = _clipboardParseSupportedUrl(candidate);
    if (url && _clipboardLooksLikeAudioUrl(url, {explicitAudioContext})) return url;
  }

  return null;
}

function _clipboardExtractAudioUrlFromText(text, {explicitAudioContext = false} = {}) {
  const candidate = text?.trim();
  if (!candidate || /\s/.test(candidate)) return null;
  const url = _clipboardParseSupportedUrl(candidate);
  return url && _clipboardLooksLikeAudioUrl(url, {explicitAudioContext}) ? url : null;
}

function visualSourceFromHtml(html) {
  if (!html?.trim()) return null;

  const documentFragment = _clipboardParseClipboardHtml(html);
  // A video poster or page thumbnail is not the supplied recording.
  const video = documentFragment.querySelector("video[src], video source[src]");
  const mediaElement = video || (!documentFragment.querySelector("video, audio") && documentFragment.querySelector("img[src]"));
  if (mediaElement) {
    const url = _clipboardParseSupportedUrl(mediaElement.getAttribute("src")?.trim());
    return video ? {url, video: true} : {url};
  }
  const link = _clipboardParseSupportedUrl(documentFragment.querySelector("a[href]")?.getAttribute("href"));
  return link && _clipboardGetMediaKind({src: link}) ? {url: link} : null;
}

function _clipboardExtractImageUrlFromHtml(html) {
  return visualSourceFromHtml(html)?.url || null;
}

function _clipboardExtractPdfUrlFromHtml(html) {
  if (!html?.trim()) return null;

  const documentFragment = _clipboardParseClipboardHtml(html);
  for (const pdfElement of documentFragment.querySelectorAll("a[href], iframe[src], embed[src], object[data]")) {
    if (pdfElement.querySelector("img, video")) continue;
    const candidate = pdfElement.getAttribute("href") ||
      pdfElement.getAttribute("src") ||
      pdfElement.getAttribute("data") ||
      "";
    const url = _clipboardParseSupportedUrl(candidate.trim());
    if (url && _clipboardLooksLikePdfUrl(url)) return url;
  }

  return null;
}

function _clipboardExtractAudioUrlFromHtml(html, {explicitAudioContext = false} = {}) {
  if (!html?.trim()) return null;

  const documentFragment = _clipboardParseClipboardHtml(html);
  for (const audioElement of documentFragment.querySelectorAll("audio[src], audio source[src], a[href]")) {
    if (audioElement.querySelector("img, video")) continue;
    const candidate = audioElement.getAttribute("src") ||
      audioElement.getAttribute("href") ||
      "";
    const url = _clipboardParseSupportedUrl(candidate.trim());
    if (url && _clipboardLooksLikeAudioUrl(url, {explicitAudioContext: explicitAudioContext || Boolean(audioElement.closest("audio"))})) return url;
  }

  return null;
}

function _clipboardGetUrlBackedImageInputCandidate(
  {uriList = "", html = "", plainText = ""} = {},
  {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
  } = {}
) {
  const fallbackText = plainText || "";
  const trimmedPlainText = fallbackText.trim();
  const htmlSource = visualSourceFromHtml(html);
  const htmlUrl = htmlSource?.url;
  const uriListUrl = !htmlUrl && _clipboardExtractImageUrlFromUriList(uriList);
  if (uriListUrl) {
    return {
      imageInput: {
        url: uriListUrl,
        text: fallbackText || uriListUrl,
      },
      message: uriListMessage,
    };
  }

  if (htmlUrl) {
    return {
      imageInput: {
        ...htmlSource,
        explicitMedia: true,
        text: fallbackText || htmlUrl,
      },
      message: htmlMessage,
    };
  }

  const textUrl = _clipboardExtractImageUrlFromText(trimmedPlainText);
  if (textUrl) {
    return {
      imageInput: {
        url: textUrl,
        text: fallbackText || textUrl,
      },
      message: plainTextMessage,
    };
  }

  return null;
}

function _clipboardGetUrlBackedPdfInputCandidate(
  {uriList = "", html = "", plainText = ""} = {},
  {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
  } = {}
) {
  const fallbackText = plainText || "";
  const uriListUrl = _clipboardExtractPdfUrlFromUriList(uriList);
  if (uriListUrl) {
    return {
      pdfInput: {
        url: uriListUrl,
        text: fallbackText || uriListUrl,
      },
      message: uriListMessage,
    };
  }

  const htmlUrl = _clipboardExtractPdfUrlFromHtml(html);
  if (htmlUrl) {
    return {
      pdfInput: {
        url: htmlUrl,
        text: fallbackText || htmlUrl,
      },
      message: htmlMessage,
    };
  }

  const textUrl = _clipboardExtractPdfUrlFromText(fallbackText);
  if (textUrl) {
    return {
      pdfInput: {
        url: textUrl,
        text: fallbackText || textUrl,
      },
      message: plainTextMessage,
    };
  }

  return null;
}

function _clipboardGetUrlBackedAudioInputCandidate(
  {uriList = "", html = "", plainText = ""} = {},
  {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
    explicitAudioContext = false,
  } = {}
) {
  const fallbackText = plainText || "";
  const uriListUrl = _clipboardExtractAudioUrlFromUriList(uriList, {explicitAudioContext});
  if (uriListUrl) {
    return {
      audioInput: {
        url: uriListUrl,
        text: fallbackText || uriListUrl,
      },
      message: uriListMessage,
    };
  }

  const htmlUrl = _clipboardExtractAudioUrlFromHtml(html, {explicitAudioContext});
  if (htmlUrl) {
    return {
      audioInput: {
        url: htmlUrl,
        text: fallbackText || htmlUrl,
      },
      message: htmlMessage,
    };
  }

  const textUrl = _clipboardExtractAudioUrlFromText(fallbackText, {explicitAudioContext});
  if (textUrl) {
    return {
      audioInput: {
        url: textUrl,
        text: fallbackText || textUrl,
      },
      message: plainTextMessage,
    };
  }

  return null;
}

function _clipboardIsAnimationCapableUrl(url) {
  return Boolean(url && /\.(?:apng|avif|gif|webp|m4v|mp4|mpeg|mpg|ogg|ogv|webm)(?:$|[?#])/i.test(url));
}

function _clipboardIsLikelyRasterizedImageBlob(blob) {
  if (!blob) return false;

  const mimeType = blob.type?.split(";").shift()?.trim()?.toLowerCase() || "";
  if ([
    "image/bmp",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/tif",
    "image/tiff",
    "image/x-icon",
  ].includes(mimeType)) {
    return true;
  }

  const extension = blob.name?.split(".").pop()?.trim()?.toLowerCase() || "";
  return ["bmp", "ico", "jpeg", "jpg", "png", "tif", "tiff"].includes(extension);
}

function _clipboardShouldPreferUrlCandidateOverBlob(blob, imageInput) {
  if (!blob || !imageInput?.url) return false;

  const blobMediaKind = _clipboardGetMediaKind({blob, filename: blob.name});
  const urlMediaKind = _clipboardGetMediaKind({src: imageInput.url});
  if (!urlMediaKind || blobMediaKind === "video") return false;
  if (urlMediaKind === "video") return true;
  if (blobMediaKind !== "image") return false;
  if (!_clipboardIsAnimationCapableUrl(imageInput.url)) return false;
  return _clipboardIsLikelyRasterizedImageBlob(blob);
}

function _clipboardCreateLoggedImageInput(imageInput, message, details = undefined) {
  const logDetails = {
    imageInput: _clipboardDescribeImageInput(imageInput),
  };

  if (details) Object.assign(logDetails, details);
  _clipboardLog("debug", message, logDetails);
  return imageInput;
}

function _clipboardCreateLoggedPdfInput(pdfInput, message, details = undefined) {
  const logDetails = {
    pdfInput: pdfInput
      ? {
        source: pdfInput.blob ? "blob" : "url",
        name: pdfInput.blob?.name || null,
        type: pdfInput.blob?.type || null,
        size: pdfInput.blob?.size ?? null,
        url: pdfInput.url || null,
      }
      : null,
  };

  if (details) Object.assign(logDetails, details);
  _clipboardLog("debug", message, logDetails);
  return pdfInput;
}

function _clipboardCreateLoggedAudioInput(audioInput, message, details = undefined) {
  const logDetails = {
    audioInput: audioInput
      ? {
        source: audioInput.blob ? "blob" : "url",
        name: audioInput.blob?.name || null,
        type: audioInput.blob?.type || null,
        size: audioInput.blob?.size ?? null,
        url: audioInput.url || null,
      }
      : null,
  };

  if (details) Object.assign(logDetails, details);
  _clipboardLog("debug", message, logDetails);
  return audioInput;
}

// A URI list and HTML often describe the same selection. Check for prose
// before any individual extractor can promote one link to media.
function _clipboardIsTextSelection({plainText, html, uriList}) {
  const urls = new Set(_clipboardUriLines(uriList));
  if (urls.size > 1) return true;
  if (!html?.trim() && !urls.size) return false;

  const plain = plainText?.trim();
  if (plain && !_clipboardExtractImageUrlFromText(plain)) return true;
  if (plain) urls.add(plain);
  if (!html?.trim()) return urls.size > 1;

  const fragment = _clipboardParseClipboardHtml(html);
  const visible = fragment.textContent.trim();
  // URL-shaped labels still carry meaning as list entries and captions.
  if (visible && fragment.querySelector("li, figcaption")) return true;
  if (visible && !_clipboardExtractImageUrlFromText(visible)) return true;
  if (visible) urls.add(visible);
  const assets = fragment.querySelectorAll("img[src], video, audio, object[data], embed[src], iframe[src]");
  if (assets.length > 1) return true;
  const asset = assets[0];
  if (asset) {
    // A copied image can carry its enclosing link as another clipboard flavor.
    const wrapper = asset.closest("a[href]");
    if (wrapper && !visible) urls.delete(wrapper.getAttribute("href").trim());
    const source = asset.getAttribute("src") || asset.getAttribute("data") ||
      asset.querySelector("source[src]")?.getAttribute("src");
    if (source?.trim()) urls.add(source.trim());
  }
  for (const link of fragment.querySelectorAll("a[href]")) {
    if (!link.contains(asset || null)) urls.add(link.getAttribute("href").trim());
  }
  return urls.size > 1;
}

function _clipboardUriLines(uriList) {
  return (uriList || "").split(/\r?\n/).map(line => line.trim())
    .filter(line => line && !line.startsWith("#"));
}

function _clipboardExtractTextInputFromValues({plainText = "", html = "", uriList = ""} = {}) {
  if (_clipboardIsLocalPath(plainText) || _clipboardIsLocalPath(uriList)) return null;
  const normalizedPlainText = _clipboardNormalizePastedText(plainText);
  if (normalizedPlainText && !_clipboardExtractImageUrlFromText(normalizedPlainText)) return {text: normalizedPlainText};
  const lines = [...new Set(_clipboardUriLines(uriList))];
  const extractedText = _clipboardExtractTextFromHtml(html) || normalizedPlainText;
  if (_clipboardIsLocalPath(extractedText)) return null;
  // HTML and plain text can describe just the first item in a URL selection.
  if (lines.length > 1 && (!extractedText || lines.includes(extractedText.trim()))) {
    return {text: lines.join("\n")};
  }
  return extractedText ? {text: extractedText} : null;
}

function _clipboardExtractImageInputFromValues(
  {blob = null, uriList = "", html = "", plainText = ""} = {},
  {
    blobMessage,
    uriListMessage,
    htmlMessage,
    plainTextMessage,
    details,
  } = {}
) {
  if (_clipboardIsTextSelection({plainText, html, uriList})) return null;
  const urlCandidate = _clipboardGetUrlBackedImageInputCandidate({
    uriList,
    html,
    plainText,
  }, {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
  });

  if (blob && urlCandidate && _clipboardShouldPreferUrlCandidateOverBlob(blob, urlCandidate.imageInput)) {
    return _clipboardCreateLoggedImageInput({
      ...urlCandidate.imageInput,
      fallbackBlob: blob,
    }, "Preferred a direct animated-media URL over a rasterized pasted blob", details);
  }

  if (blob) return _clipboardCreateLoggedImageInput({blob}, blobMessage, details);

  if (urlCandidate) return _clipboardCreateLoggedImageInput(urlCandidate.imageInput, urlCandidate.message, details);

  return null;
}

function _clipboardExtractPdfInputFromValues(
  {blob = null, uriList = "", html = "", plainText = ""} = {},
  {
    blobMessage,
    uriListMessage,
    htmlMessage,
    plainTextMessage,
    details,
  } = {}
) {
  if (_clipboardIsTextSelection({plainText, html, uriList})) return null;
  const pdfBlob = _clipboardCoercePdfFile(blob, {
    filename: blob?.name,
    mimeType: blob?.type,
  });
  if (pdfBlob) return _clipboardCreateLoggedPdfInput({blob: pdfBlob}, blobMessage, details);

  const urlCandidate = _clipboardGetUrlBackedPdfInputCandidate({
    uriList,
    html,
    plainText,
  }, {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
  });
  if (urlCandidate) return _clipboardCreateLoggedPdfInput(urlCandidate.pdfInput, urlCandidate.message, details);

  return null;
}

function _clipboardExtractAudioInputFromValues(
  {blob = null, uriList = "", html = "", plainText = ""} = {},
  {
    blobMessage,
    uriListMessage,
    htmlMessage,
    plainTextMessage,
    details,
    explicitAudioContext = false,
  } = {}
) {
  if (_clipboardIsTextSelection({plainText, html, uriList})) return null;
  const audioBlob = _clipboardCoerceAudioFile(blob, {
    filename: blob?.name,
    mimeType: blob?.type,
    explicitAudioContext,
  });
  if (audioBlob) return _clipboardCreateLoggedAudioInput({blob: audioBlob}, blobMessage, details);

  const urlCandidate = _clipboardGetUrlBackedAudioInputCandidate({
    uriList,
    html,
    plainText,
  }, {
    uriListMessage,
    htmlMessage,
    plainTextMessage,
    explicitAudioContext,
  });
  if (urlCandidate) return _clipboardCreateLoggedAudioInput(urlCandidate.audioInput, urlCandidate.message, details);

  return null;
}

// A different typed file owns the gesture. An HTML or text representation
// must not route it to a second handler before the file handler sees it.
function _clipboardHasTypedFile(source) {
  // Unreadable or unsupported binary formats also own their text alternatives.
  if (Array.isArray(source)) return source.some(item => item.types.some(type => !/^text\//i.test(type)));
  return Boolean(source?.files?.length || Array.from(source?.items || []).some(item => item.kind === "file"));
}

// Single-result helpers can safely return one unambiguous item. Workflows
// which can ask the user to choose call these once per item instead.
async function extractSingleItem(items, extract, options) {
  const typed = items.filter(item => _clipboardHasTypedFile([item]));
  let result = null;
  for (const item of typed.length ? typed : items) {
    const input = await extract([item], options);
    if (result && input) return null;
    if (input) result = input;
  }
  return result;
}

async function _clipboardExtractImageInput(clipItems) {
  if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractImageInput);
  const blob = await _clipboardExtractImageBlob(clipItems);
  if (!blob && _clipboardHasTypedFile(clipItems)) return null;
  return _clipboardExtractImageInputFromValues({
    blob,
    uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
    html: await _clipboardReadClipboardText(clipItems, "text/html"),
    plainText: await _clipboardReadClipboardText(clipItems, "text/plain"),
  }, {
    blobMessage: "Resolved media input from async clipboard file data",
    uriListMessage: "Resolved media input from async clipboard uri-list",
    htmlMessage: "Resolved media input from async clipboard HTML",
    plainTextMessage: "Resolved media input from async clipboard plain text",
  });
}

async function _clipboardExtractAudioInput(clipItems, {explicitAudioContext = false} = {}) {
  if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractAudioInput, {explicitAudioContext});
  const blob = await _clipboardExtractAudioBlob(clipItems, {explicitAudioContext});
  if (!blob && _clipboardHasTypedFile(clipItems)) return null;
  return _clipboardExtractAudioInputFromValues({
    blob,
    uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
    html: await _clipboardReadClipboardText(clipItems, "text/html"),
    plainText: await _clipboardReadClipboardText(clipItems, "text/plain"),
  }, {
    blobMessage: "Resolved audio input from async clipboard file data",
    uriListMessage: "Resolved audio input from async clipboard uri-list",
    htmlMessage: "Resolved audio input from async clipboard HTML",
    plainTextMessage: "Resolved audio input from async clipboard plain text URL",
    explicitAudioContext,
  });
}

async function _clipboardExtractPdfInput(clipItems) {
  if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractPdfInput);
  const blob = await _clipboardExtractPdfBlob(clipItems);
  if (!blob && _clipboardHasTypedFile(clipItems)) return null;
  return _clipboardExtractPdfInputFromValues({
    blob,
    uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
    html: await _clipboardReadClipboardText(clipItems, "text/html"),
    plainText: await _clipboardReadClipboardText(clipItems, "text/plain"),
  }, {
    blobMessage: "Resolved PDF input from async clipboard file data",
    uriListMessage: "Resolved PDF input from async clipboard uri-list",
    htmlMessage: "Resolved PDF input from async clipboard HTML",
    plainTextMessage: "Resolved PDF input from async clipboard plain text",
  });
}


function _clipboardExtractImageBlobFromDataTransfer(dataTransfer) {
  for (const item of dataTransfer?.items || []) {
    if (item.kind !== "file") continue;

    const file = _clipboardGetTransferFile(item);
    const typedFile = _clipboardCoerceMediaFile(file, {
      filename: file?.name,
      mimeType: item.type,
    });
    if (typedFile && _clipboardIsSupportedMediaBlob(typedFile)) return typedFile;
  }

  for (const file of dataTransfer?.files || []) {
    const typedFile = _clipboardCoerceMediaFile(file, {
      filename: file?.name,
      mimeType: file?.type,
    });
    if (typedFile && _clipboardIsSupportedMediaBlob(typedFile)) return typedFile;
  }

  return null;
}

function _clipboardExtractPdfBlobFromDataTransfer(dataTransfer) {
  for (const item of dataTransfer?.items || []) {
    if (item.kind !== "file") continue;

    const file = _clipboardGetTransferFile(item);
    const typedFile = _clipboardCoercePdfFile(file, {
      filename: file?.name,
      mimeType: item.type,
    });
    if (typedFile) return typedFile;
  }

  for (const file of dataTransfer?.files || []) {
    const typedFile = _clipboardCoercePdfFile(file, {
      filename: file?.name,
      mimeType: file?.type,
    });
    if (typedFile) return typedFile;
  }

  return null;
}

function _clipboardExtractAudioBlobFromDataTransfer(dataTransfer, {explicitAudioContext = false} = {}) {
  for (const item of dataTransfer?.items || []) {
    if (item.kind !== "file") continue;

    const file = _clipboardGetTransferFile(item);
    const typedFile = _clipboardCoerceAudioFile(file, {
      filename: file?.name,
      mimeType: item.type,
      explicitAudioContext,
    });
    if (typedFile && _clipboardGetAudioKind({
      blob: typedFile,
      filename: typedFile.name,
      explicitAudioContext,
    })) return typedFile;
  }

  for (const file of dataTransfer?.files || []) {
    const typedFile = _clipboardCoerceAudioFile(file, {
      filename: file?.name,
      mimeType: file?.type,
      explicitAudioContext,
    });
    if (typedFile && _clipboardGetAudioKind({
      blob: typedFile,
      filename: typedFile.name,
      explicitAudioContext,
    })) return typedFile;
  }

  return null;
}

function _clipboardIsLocalPath(text) {
  return /^[ \t]*(?:file:\/|[a-z]:[\\/]|\\\\|~?\/(?:\S+\/|\S+\.\w+\s*$))/im.test(text);
}

function _clipboardHasShellMetadata(source) {
  return Array.from(source?.types || []).some(type => /gnome-copied-files|filepromise|filegroupdescriptor/i.test(type) ||
    (type === "Files" && !source.files?.length));
}

// Shell metadata is neither a URL to fetch nor text to publish on the scene.
// Real files supplied alongside it remain usable through the blob extractors.
function _clipboardTransferText(dataTransfer) {
  const plainText = _clipboardReadDataTransferText(dataTransfer, "text/plain", null);
  const uriList = _clipboardReadDataTransferText(dataTransfer, "text/uri-list", null);
  // A denied source may hide a private link. Never promote its HTML preview.
  if (plainText === null || uriList === null) return {};
  if (_clipboardIsLocalPath(plainText) || _clipboardIsLocalPath(uriList) ||
      _clipboardHasShellMetadata(dataTransfer) ||
      Array.from(dataTransfer?.items || []).some(item => item.kind === "file" && !_clipboardGetTransferFile(item))) return {};
  return {plainText, uriList, html: _clipboardReadDataTransferText(dataTransfer, "text/html")};
}

function _clipboardExtractTextInputFromDataTransfer(dataTransfer) {
  if (require("./paste/personal-excerpt").hasPersonalTransfer(dataTransfer)) return null;
  // Keep real captions, but never turn a rejected file or virtual item into
  // a Note using its alternate path or URL representation.
  if (_clipboardHasTypedFile(dataTransfer) && !Array.from(dataTransfer.files || []).some(_clipboardIsMediaFileCandidate)) return null;
  return _clipboardExtractTextInputFromValues(_clipboardTransferText(dataTransfer));
}

function _clipboardExtractImageInputFromDataTransfer(dataTransfer) {
  const blob = _clipboardExtractImageBlobFromDataTransfer(dataTransfer);
  if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
  const text = _clipboardTransferText(dataTransfer);
  // A bare string beside a file has no source association in DataTransfer.
  // Only an actual HTML media element identifies a rasterized web copy.
  if (blob && !_clipboardIsTextSelection(text) &&
      !/<(?:img|video|source)\b/i.test(text.html || "")) return {blob};
  return _clipboardExtractImageInputFromValues({
    blob,
    ...text,
  }, {
    blobMessage: "Resolved media input from paste/drop file data",
    uriListMessage: "Resolved media input from paste/drop uri-list",
    htmlMessage: "Resolved media input from paste/drop HTML",
    plainTextMessage: "Resolved media input from paste/drop plain text URL",
    details: {
      dataTransfer: _clipboardDescribeDataTransfer(dataTransfer),
    },
  });
}

function _clipboardExtractPdfInputFromDataTransfer(dataTransfer) {
  const blob = _clipboardExtractPdfBlobFromDataTransfer(dataTransfer);
  if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
  return _clipboardExtractPdfInputFromValues({
    blob,
    ..._clipboardTransferText(dataTransfer),
  }, {
    blobMessage: "Resolved PDF input from paste/drop file data",
    uriListMessage: "Resolved PDF input from paste/drop uri-list",
    htmlMessage: "Resolved PDF input from paste/drop HTML",
    plainTextMessage: "Resolved PDF input from paste/drop plain text URL",
    details: {
      dataTransfer: _clipboardDescribeDataTransfer(dataTransfer),
    },
  });
}

function _clipboardExtractAudioInputFromDataTransfer(dataTransfer, {explicitAudioContext = false} = {}) {
  const blob = _clipboardExtractAudioBlobFromDataTransfer(dataTransfer, {explicitAudioContext});
  if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
  return _clipboardExtractAudioInputFromValues({
    blob,
    ..._clipboardTransferText(dataTransfer),
  }, {
    blobMessage: "Resolved audio input from paste/drop file data",
    uriListMessage: "Resolved audio input from paste/drop uri-list",
    htmlMessage: "Resolved audio input from paste/drop HTML",
    plainTextMessage: "Resolved audio input from paste/drop plain text URL",
    explicitAudioContext,
    details: {
      dataTransfer: _clipboardDescribeDataTransfer(dataTransfer),
    },
  });
}

function _clipboardGetChatRootFromTarget(target) {
  return target?.closest?.(`[${CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE}="true"]`) || null;
}

function _clipboardIsEditableTarget(target) {
  return Boolean(
    target?.matches?.("input, textarea, select") ||
    target?.isContentEditable ||
    target?.closest?.('[contenteditable="true"]')
  );
}

function _clipboardResolveInsertionTarget(target) {
  if (target?.matches?.("input, textarea")) {
    return target;
  }

  if (target?.isContentEditable) {
    return target;
  }

  if (target?.querySelector) {
    const editableDescendant = target.querySelector('[contenteditable="true"]');
    if (editableDescendant) return editableDescendant;
  }

  if (target?.closest) {
    return target.closest('[contenteditable="true"]');
  }

  return null;
}

function _clipboardSelectionBelongsToTarget(selection, target) {
  if (!selection?.rangeCount) return false;

  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  return container === target || target?.contains?.(container);
}

function _clipboardCreateCollapsedRangeAtTargetEnd(target) {
  const range = target.ownerDocument.createRange();
  range.setStart(target, target.childNodes.length);
  range.collapse(true);
  return range;
}

function _clipboardInsertTextAtTarget(target, text) {
  if (!text) return false;

  const insertionTarget = _clipboardResolveInsertionTarget(target);

  const ownerWindow = insertionTarget?.ownerDocument?.defaultView || window;
  if (insertionTarget?.matches?.("input, textarea")) {
    const start = Number.isInteger(insertionTarget.selectionStart) ? insertionTarget.selectionStart : insertionTarget.value.length;
    const end = Number.isInteger(insertionTarget.selectionEnd) ? insertionTarget.selectionEnd : start;
    insertionTarget.focus();
    insertionTarget.setRangeText(text, start, end, "end");
    insertionTarget.dispatchEvent(new ownerWindow.Event("input", {bubbles: true}));
    return true;
  }

  if (insertionTarget?.isContentEditable) {
    insertionTarget.focus();
    const selection = ownerWindow.getSelection();
    if (!selection) return false;

    if (!_clipboardSelectionBelongsToTarget(selection, insertionTarget)) {
      const range = _clipboardCreateCollapsedRangeAtTargetEnd(insertionTarget);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const range = selection.getRangeAt(0);
    range.deleteContents();

    const textNode = insertionTarget.ownerDocument.createTextNode(text);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);

    selection.removeAllRanges();
    selection.addRange(range);
    insertionTarget.dispatchEvent(new ownerWindow.Event("input", {bubbles: true}));
    return true;
  }

  return false;
}

module.exports = {
  _clipboardHasTypedFile,
  _clipboardReadClipboardItems,
  _clipboardExtractImageBlob,
  _clipboardExtractPdfBlob,
  _clipboardExtractAudioBlob,
  _clipboardReadClipboardText,
  _clipboardExtractTextInput,
  _clipboardExtractImageUrlFromUriList,
  _clipboardExtractImageUrlFromText,
  _clipboardExtractImageUrlFromHtml,
  _clipboardLooksLikePdfUrl,
  _clipboardLooksLikeAudioUrl,
  _clipboardExtractPdfUrlFromUriList,
  _clipboardExtractPdfUrlFromText,
  _clipboardExtractPdfUrlFromHtml,
  _clipboardExtractAudioUrlFromUriList,
  _clipboardExtractAudioUrlFromText,
  _clipboardExtractAudioUrlFromHtml,
  _clipboardGetUrlBackedImageInputCandidate,
  _clipboardGetUrlBackedPdfInputCandidate,
  _clipboardGetUrlBackedAudioInputCandidate,
  _clipboardIsAnimationCapableUrl,
  _clipboardIsLikelyRasterizedImageBlob,
  _clipboardShouldPreferUrlCandidateOverBlob,
  _clipboardCreateLoggedImageInput,
  _clipboardCreateLoggedPdfInput,
  _clipboardCreateLoggedAudioInput,
  _clipboardExtractTextInputFromValues,
  _clipboardExtractImageInputFromValues,
  _clipboardExtractPdfInputFromValues,
  _clipboardExtractAudioInputFromValues,
  _clipboardExtractImageInput,
  _clipboardExtractPdfInput,
  _clipboardExtractAudioInput,
  _clipboardExtractImageBlobFromDataTransfer,
  _clipboardExtractPdfBlobFromDataTransfer,
  _clipboardExtractAudioBlobFromDataTransfer,
  _clipboardReadDataTransferText,
  _clipboardGetTransferFile,
  _clipboardExtractTextInputFromDataTransfer,
  _clipboardExtractImageInputFromDataTransfer,
  _clipboardExtractPdfInputFromDataTransfer,
  _clipboardExtractAudioInputFromDataTransfer,
  _clipboardGetChatRootFromTarget,
  _clipboardIsEditableTarget,
  _clipboardInsertTextAtTarget,
};
