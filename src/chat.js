const {recordCreated} = require("./paste/created-documents");
const {prepareVisualFile} = require("./paste/svg");
const {_clipboardEscapeHtml, _clipboardLog} = require("./diagnostics");
const {_clipboardGetMediaKind} = require("./media");
const {
  CLIPBOARD_IMAGE_MODULE_ID,
  CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
  CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
  CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
} = require("./constants");
const {_clipboardGetChatMediaDisplayMode} = require("./settings");
const {_clipboardGetChatAudience} = require("./paste/chat-audience");
const {_clipboardGetJournalPageUuid} = require("./notes");
const {
  _clipboardGetUploadDestination,
  _clipboardCreateFolderIfMissing,
  _clipboardUploadBlob,
  _clipboardCreateFreshMediaPath,
} = require("./storage");

const CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG = "playOnceNow";
const CLIPBOARD_IMAGE_CHAT_AUDIO_AUTOPLAY_MAX_AGE_MS = 15000;
const CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY = new Set();
const CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY = new Set();

function _clipboardCreateChatMediaContent(path) {
  const mediaKind = _clipboardGetMediaKind({src: path}) || "image";
  const displayMode = _clipboardGetChatMediaDisplayMode();
  const figure = document.createElement("figure");
  figure.className = "foundry-paste-eater-chat-message";

  const previewClassName = displayMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW
    ? "foundry-paste-eater-chat-full-preview"
    : "foundry-paste-eater-chat-thumbnail";

  if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY && mediaKind === "video") {
    const video = document.createElement("video");
    video.className = previewClassName;
    video.src = path;
    video.controls = true;
    video.loop = true;
    video.preload = "metadata";
    video.playsInline = true;
    figure.append(video);
  } else if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY) {
    const previewLink = document.createElement("a");
    previewLink.className = "foundry-paste-eater-chat-link";
    previewLink.href = path;
    previewLink.target = "_blank";
    previewLink.rel = "noopener noreferrer";

    const image = document.createElement("img");
    image.className = previewClassName;
    image.src = path;
    image.alt = "Pasted chat media";
    previewLink.append(image);
    figure.append(previewLink);
  }

  const caption = document.createElement("figcaption");
  const openLink = document.createElement("a");
  openLink.href = path;
  openLink.target = "_blank";
  openLink.rel = "noopener noreferrer";
  openLink.textContent = "Open full media";
  caption.append(openLink);

  figure.append(caption);
  return figure.outerHTML;
}

function _clipboardGetChatAudioAutoplayFlag(message) {
  return Boolean(message?.flags?.[CLIPBOARD_IMAGE_MODULE_ID]?.[CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG]);
}

function _clipboardQueueChatAudioAutoplay(messageId) {
  if (!messageId) return;
  CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.add(String(messageId));
}

function _clipboardResolveChatHtmlRoot(html) {
  if (!html) return null;
  if (typeof html.querySelector === "function") return html;
  if (html[0] && typeof html[0].querySelector === "function") return html[0];
  if (typeof html.get === "function") {
    const root = html.get(0);
    if (root && typeof root.querySelector === "function") return root;
  }
  return null;
}

function _clipboardShouldAutoplayChatAudio(message) {
  const messageId = String(message?.id || "");
  if (!messageId || message.visible === false || message.isContentVisible === false) return false;
  if (!_clipboardGetChatAudioAutoplayFlag(message)) return false;
  if (CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY.has(messageId)) return false;
  if (CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.has(messageId)) return true;

  const timestamp = Number(message?.timestamp);
  if (!Number.isFinite(timestamp)) return false;

  return Math.abs(Date.now() - timestamp) <= CLIPBOARD_IMAGE_CHAT_AUDIO_AUTOPLAY_MAX_AGE_MS;
}

function _clipboardMarkChatAudioAutoplayAttempted(messageId) {
  if (!messageId) return;
  const normalizedId = String(messageId);
  CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.delete(normalizedId);
  CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY.add(normalizedId);
}

function _clipboardCreateJournalPageContentLink({entry, page, label = "Open PDF"} = {}) {
  const uuid = _clipboardGetJournalPageUuid(entry, page);
  if (!uuid) return "";

  return [
    '<a class="content-link" draggable="true" data-link=""',
    ` data-uuid="${_clipboardEscapeHtml(uuid)}"`,
    page?.id ? ` data-id="${_clipboardEscapeHtml(page.id)}"` : "",
    ' data-type="JournalEntryPage">',
    '<i class="fas fa-file-pdf" aria-hidden="true"></i>',
    _clipboardEscapeHtml(label),
    "</a>",
  ].join("");
}

function _clipboardCreateChatPdfContent({entry, page, pdfData = {}} = {}) {
  const displayMode = _clipboardGetChatMediaDisplayMode();
  const figure = document.createElement("figure");
  figure.className = "foundry-paste-eater-chat-message foundry-paste-eater-chat-pdf-message";

  if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY) {
    const preview = document.createElement("div");
    preview.className = displayMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW
      ? "foundry-paste-eater-chat-pdf-full-preview"
      : "foundry-paste-eater-chat-pdf-thumbnail";

    if (pdfData.previewSrc) {
      const image = document.createElement("img");
      image.src = pdfData.previewSrc;
      image.alt = `PDF preview: ${pdfData.name || "Pasted PDF"}`;
      preview.append(image);
    } else {
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-file-pdf foundry-paste-eater-chat-pdf-icon";
      icon.setAttribute("aria-hidden", "true");
      preview.append(icon);
    }
    figure.append(preview);
  }

  const caption = document.createElement("figcaption");
  caption.className = "foundry-paste-eater-chat-pdf-caption";

  const title = document.createElement("strong");
  title.textContent = pdfData.name || "Pasted PDF";
  caption.append(title);

  const linkContainer = document.createElement("div");
  linkContainer.innerHTML = _clipboardCreateJournalPageContentLink({
    entry,
    page,
    label: "Open PDF",
  });
  caption.append(linkContainer);

  if (pdfData.external) {
    const source = document.createElement("small");
    source.textContent = "External PDF URL";
    caption.append(source);
  }

  figure.append(caption);
  return figure.outerHTML;
}

function _clipboardCreateChatAudioContent(audioData = {}) {
  const figure = document.createElement("figure");
  figure.className = "foundry-paste-eater-chat-message foundry-paste-eater-chat-audio-message";

  const audio = document.createElement("audio");
  audio.className = "foundry-paste-eater-chat-audio";
  audio.src = audioData.src || "";
  audio.controls = true;
  audio.preload = "metadata";
  figure.append(audio);

  const caption = document.createElement("figcaption");
  caption.className = "foundry-paste-eater-chat-audio-caption";

  const title = document.createElement("strong");
  title.textContent = audioData.name || "Pasted Audio";
  caption.append(title);

  const linkContainer = document.createElement("div");
  const openLink = document.createElement("a");
  openLink.href = audioData.src || "";
  openLink.target = "_blank";
  openLink.rel = "noopener noreferrer";
  openLink.textContent = "Open audio";
  linkContainer.append(openLink);
  caption.append(linkContainer);

  if (audioData.external) {
    const source = document.createElement("small");
    source.textContent = "External audio URL";
    caption.append(source);
  }

  figure.append(caption);
  return figure.outerHTML;
}

function _clipboardSendChatCard(card, {options, whisper} = _clipboardGetChatAudience()) {
  const messageData = {...card, user: game.user.id};
  if (whisper) {
    if (!whisper.length) throw new Error("No private media recipients were found.");
    // Native whispers omit the selected token's identity. Public mode would erase the recipients.
    messageData.whisper = whisper;
  } else {
    messageData.speaker = foundry.documents.ChatMessage.getSpeaker();
  }
  const message = !whisper && options
    ? foundry.documents.ChatMessage.create(messageData, options)
    : foundry.documents.ChatMessage.create(messageData);
  return Promise.resolve(message).then(recordCreated);
}

async function _clipboardCreateChatMessage(path, audience) {
  if (!path) {
    throw new Error("Cannot create a chat media message without a usable media path");
  }
  _clipboardLog("info", "Creating chat media message", {
    path,
    mediaKind: _clipboardGetMediaKind({src: path}) || "image",
  });
  return _clipboardSendChatCard({content: _clipboardCreateChatMediaContent(path)}, audience);
}

async function _clipboardCreatePdfChatMessage({entry, page, pdfData = {}} = {}, audience) {
  if (!entry || !page) {
    throw new Error("Cannot create a chat PDF message without a journal PDF page");
  }

  _clipboardLog("info", "Creating chat PDF message", {
    entryId: entry.id || null,
    pageId: page.id || null,
    src: pdfData.src || null,
    external: Boolean(pdfData.external),
  });
  return _clipboardSendChatCard({content: _clipboardCreateChatPdfContent({entry, page, pdfData})}, audience);
}

async function _clipboardCreateAudioChatMessage({audioData = {}, playOnceNow = false} = {}, audience) {
  if (!audioData?.src) {
    throw new Error("Cannot create a chat audio message without a usable audio path");
  }

  _clipboardLog("info", "Creating chat audio message", {
    src: audioData.src || null,
    name: audioData.name || null,
    external: Boolean(audioData.external),
    playOnceNow,
  });
  const messageData = {
    content: _clipboardCreateChatAudioContent(audioData),
    flags: {
      [CLIPBOARD_IMAGE_MODULE_ID]: {
        [CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG]: Boolean(playOnceNow),
      },
    },
  };

  const createdMessage = await _clipboardSendChatCard(messageData, audience);
  if (playOnceNow) {
    _clipboardQueueChatAudioAutoplay(createdMessage?.id);
  }
  return createdMessage;
}

function _clipboardOnRenderChatMessageHTML(message, html) {
  if (message?.flags?.[CLIPBOARD_IMAGE_MODULE_ID]?.sourceCard) {
    require("./ui/chat-article").renderArticlePreview(message, _clipboardResolveChatHtmlRoot(html));
  }
  if (!_clipboardShouldAutoplayChatAudio(message)) return;

  const root = _clipboardResolveChatHtmlRoot(html);
  const audio = root?.querySelector?.(".foundry-paste-eater-chat-audio");
  if (!audio || typeof audio.play !== "function") return;

  _clipboardMarkChatAudioAutoplayAttempted(message.id);
  audio.autoplay = true;

  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(error => {
        _clipboardLog("warn", "Auto-play for a pasted chat audio card was blocked or failed.", {
          messageId: message?.id || null,
          error: error instanceof Error ? error.message : String(error || ""),
        });
      });
    }
  } catch (error) {
    _clipboardLog("warn", "Auto-play for a pasted chat audio card threw synchronously.", {
      messageId: message?.id || null,
      error: error instanceof Error ? error.message : String(error || ""),
    });
  }
}

async function _clipboardStoreChatImage(blob, check, audience) {
  const destination = _clipboardGetUploadDestination({
    uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
  });
  const original = blob;
  blob = await prepareVisualFile(blob);
  if (!blob) return false;
  check?.();
  blob = await require("./storage/upload-policy").prepareUpload(blob, destination, {
    field: "chat", original, readers: require("./paste/chat-audience")._clipboardGetChatJournalReaders(audience),
  });
  check?.();
  require("./storage/budgets").checkOutput(blob);
  await _clipboardCreateFolderIfMissing(destination);
  check?.();
  return _clipboardCreateFreshMediaPath(await _clipboardUploadBlob(blob, destination));
}

async function _clipboardPostChatImage(blob, audience, check) {
  const path = await _clipboardStoreChatImage(blob, check, audience);
  if (!path) return false;
  check?.();
  await _clipboardCreateChatMessage(path, audience);
  return true;
}

module.exports = {
  _clipboardSendChatCard,
  _clipboardStoreChatImage,
  _clipboardCreateChatMediaContent,
  _clipboardCreateJournalPageContentLink,
  _clipboardCreateChatPdfContent,
  _clipboardCreateChatAudioContent,
  _clipboardGetChatAudioAutoplayFlag,
  _clipboardQueueChatAudioAutoplay,
  _clipboardResolveChatHtmlRoot,
  _clipboardShouldAutoplayChatAudio,
  _clipboardMarkChatAudioAutoplayAttempted,
  _clipboardCreateChatMessage,
  _clipboardCreatePdfChatMessage,
  _clipboardCreateAudioChatMessage,
  _clipboardOnRenderChatMessageHTML,
  _clipboardPostChatImage,
};
