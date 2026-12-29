const {_clipboardGetTransferFile} = require("../clipboard");
const {compatibleFormat, textureExtension} = require("../storage/media-capabilities");
const {
  _clipboardGetMediaKind, _clipboardGetFilenameFromUrl, _clipboardCoerceAudioFile,
  _clipboardCoercePdfFile, _clipboardCoerceMediaFile,
} = require("../media");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage");
const {_clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText, _clipboardCanUseChatMedia} = require("../settings");
const {_clipboardCanStartCanvasMedia} = require("./canvas-media");
const {_clipboardCanPasteAudioToCanvasContext} = require("./audio-workflows");
const {_clipboardCanPastePdfToCanvasContext, _clipboardGetControlledSceneNoteDocuments} = require("./pdf-workflows");

// The FileList and file items normally describe the same files in the same
// order. Keep slots distinct even when two files have identical names/sizes.
// Capture bytes synchronously while the browser still grants access.
function _clipboardTransferChoices(transfer, {explicitAudioContext = false} = {}) {
  const items = Array.from(transfer?.items || []).filter(item => item.kind === "file");
  const files = Array.from(transfer?.files || []);
  if (Math.max(items.length, files.length) < 2) return null;
  if (files.length > items.length) {
    return files.map(file => fileChoice(file, file.type, explicitAudioContext));
  }
  return items.map((item, index) => {
    const file = _clipboardGetTransferFile(item) || (files.length === items.length && files[index]);
    return fileChoice(file, item.type, explicitAudioContext);
  });
}

function fileChoice(file, type, explicitAudioContext) {
  const unsupported = {name: file?.name, type: file?.type || type};
  if (!file?.size) return unsupported;
  if (textureExtension({blob: file})) return {kind: "texture", input: {blob: file}};
  const metadata = {filename: file.name, mimeType: type, explicitAudioContext};
  const pdf = _clipboardCoercePdfFile(file, metadata);
  if (pdf) return {kind: "pdf", input: {blob: pdf}};
  const audio = _clipboardCoerceAudioFile(file, metadata);
  if (audio) return {kind: "audio", input: {blob: audio}};
  const media = _clipboardCoerceMediaFile(file, metadata);
  return media ? {kind: "media", input: {blob: media}} : unsupported;
}

function compatible({kind, input}, {owner, context}) {
  if (!input || (input.blob && !_clipboardHasCoreFileUploadPermissions())) return false;
  if (kind === "uvtt") return owner?.isCanvasTarget && _clipboardCanUseCanvasMedia() &&
    CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) === true &&
    require("../integrations").registry.scoped({target: "canvas", kind}).length > 0;
  const mediaKind = kind === "media" && _clipboardGetMediaKind({blob: input.blob, filename: input.blob?.name, src: input.url});
  if (kind === "texture") return owner?.artFieldTarget && compatibleFormat(input, kind, owner.artFieldTarget);
  if (!compatibleFormat(input, kind === "pdf" ? "PDF" : kind, kind === "media" ? owner?.artFieldTarget : null)) return false;
  if (owner?.isChatTarget) return _clipboardCanUseChatMedia();
  if (owner?.artFieldTarget) return owner.artFieldTarget.mediaKinds.includes(mediaKind);
  if (owner?.pdfFieldTarget) return kind === "pdf";
  if (owner?.audioFieldTarget || owner?.playlistAudioTarget) return kind === "audio";
  if (kind === "pdf") return _clipboardCanUseCanvasText() &&
    _clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments());
  if (kind === "audio") return _clipboardCanUseCanvasMedia() && _clipboardCanPasteAudioToCanvasContext(context);
  try {
    return _clipboardCanStartCanvasMedia(context, mediaKind);
  } catch {
    // Existing canvas checks throw on unsupported Note video or Actor permissions.
    return false;
  }
}

async function _clipboardChooseFile(choices, destination) {
  const enabled = choices.filter(choice => compatible(choice, destination));
  return chooseOneFile(choices, enabled, destination.owner?.target?.ownerDocument || document);
}

function chooseOneFile(choices, enabled, doc) {
  const still = require("../storage/photo-formats").photoPair(choices);
  if (still) {
    if (enabled.includes(still)) return still;
    ui.notifications.warn("Choose a compatible still image for this target. The paired video was left out.");
    return null;
  }
  if (!enabled.length) {
    ui.notifications.warn("No clipboard file fits this target. Choose a compatible file and try again.");
    return null;
  }
  if (enabled.length === 1 && !choices.some(choice => choice.kind === "uvtt")) return enabled[0];

  // Use the originating window. Keep filenames local and render them as text.
  const dialog = doc.createElement("dialog");
  dialog.className = "foundry-paste-eater-file-choice";
  dialog.setAttribute("aria-label", "Choose one file to paste");
  dialog.innerHTML = "<h2>Choose one file to paste</h2><div></div><button type='button' autofocus>Cancel</button>";
  const list = dialog.querySelector("div");
  const cancel = dialog.querySelector("button");
  return new Promise(resolve => {
    const finish = choice => {
      doc.defaultView.removeEventListener("pagehide", dismiss);
      dialog.removeEventListener("close", dismiss);
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(choice);
    };
    const dismiss = () => finish(null);
    doc.defaultView.addEventListener("pagehide", dismiss, {once: true});
    dialog.addEventListener("cancel", dismiss, {once: true});
    dialog.addEventListener("close", dismiss, {once: true});
    cancel.addEventListener("click", dismiss);
    choices.forEach((choice, index) => {
      const {input, kind} = choice;
      const name = input?.blob?.name || choice.name || _clipboardGetFilenameFromUrl(input?.url) || "File " + (index + 1);
      const type = input?.blob?.type || choice.type || kind || "unknown";
      const button = doc.createElement("button");
      button.type = "button";
      button.disabled = !enabled.includes(choice);
      button.textContent = (index + 1) + ". " + name.split(/[\\/]/).pop() + " · " + type;
      if (button.disabled) button.textContent += input ? " · Incompatible target" : " · Unsupported or empty";
      else button.addEventListener("click", () => finish(choice));
      list.append(button);
    });
    doc.body.append(dialog);
    dialog.showModal();
  });
}

module.exports = {_clipboardTransferChoices, _clipboardChooseFile, fileChoice, compatible, chooseOneFile};
