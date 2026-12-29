const {prepareVisualFile} = require("./svg");
const {checkFormat, textureExtension} = require("../storage/media-capabilities");
const {verifyLocalFile} = require("../storage/media-response");
const {
  CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
} = require("../constants");
const {
  _clipboardDescribeImageInput,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {
  _clipboardGetMediaKind,
  _clipboardGetFilenameExtension,
  _clipboardGetFilenameFromUrl,
  _clipboardIsGifMedia,
  _clipboardConvertGifToStaticPng,
} = require("../media");
const {
  _clipboardGetUploadDestination,
  _clipboardHasCoreFileUploadPermissions,
  _clipboardWrapStoragePermissionError,
  _clipboardCreateFolderIfMissing,
  _clipboardResolveImageInputBlob,
  _clipboardUploadBlob,
  _clipboardCreateFreshMediaPath,
} = require("../storage");
const {_clipboardCanUserModifyDocument} = require("../context");
const {_clipboardCanUseCanvasMedia} = require("../settings");
const {
  _clipboardGetFocusedArtFieldTarget,
  _clipboardIsCurrentFieldTarget,
  _clipboardPopulateArtFieldTarget,
} = require("../field-targets");
const {
  _clipboardGetBlockedDirectMediaUrlError,
  _clipboardDescribeAttemptedMediaContent,
  _clipboardAnnotateWorkflowError,
} = require("./helpers");

function _clipboardFieldRequiresStaticTexture(fieldName = "") {
  return !["img", "avatar", "src"].includes(fieldName);
}

function _clipboardCheckArtField(target, mediaKind, blob, url) {
  const {fieldName, mediaKinds, document: doc, level, prototypeActor} = target;
  if (!_clipboardIsCurrentFieldTarget(target, _clipboardGetFocusedArtFieldTarget) ||
      !_clipboardCanUseCanvasMedia() || (target.worldSetting ? !game.user.isGM : !target.palette && !_clipboardCanUserModifyDocument(doc)) ||
      (prototypeActor && prototypeActor !== doc && !_clipboardCanUserModifyDocument(prototypeActor)) ||
      (level && !_clipboardCanUserModifyDocument(level))) {
    throw new Error(`The focused ${fieldName} field is no longer editable.`);
  }
  if (target.wildcard) {
    throw new Error("Turn off wildcard images before pasting a single prototype texture.");
  }
  const texture = textureExtension({blob, url});
  if (!texture && mediaKind && !mediaKinds.includes(mediaKind)) {
    throw new Error(`The focused ${fieldName} field does not support pasted ${mediaKind} media.`);
  }
  if (blob || url) checkFormat({blob, url}, texture ? "texture" : "media", target);
}

async function _clipboardHandleArtFieldImageInput(imageInput, target) {
  if (!_clipboardCanUseCanvasMedia()) return false;

  const artFieldTarget = target?.field ? target : _clipboardGetFocusedArtFieldTarget(target);
  if (!artFieldTarget) return false;
  const access = artFieldTarget.document?.documentName === "JournalEntryPage"
    ? require("./journal-access").journalAccess(artFieldTarget.document) : null;

  const destination = _clipboardGetUploadDestination({
    uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
  });
  const texture = textureExtension(imageInput);
  const {frameDestination, asksForFrame, frameImage} = require("../ui/image-framing");
  const frame = !texture && frameDestination(artFieldTarget);
  // Keep the existing consent before retrieving any remote artwork. A
  // local portrait can combine consent with framing in one review.
  const combine = artFieldTarget.immediate && !imageInput.url && imageInput.blob && asksForFrame(imageInput.blob, frame);
  let fieldValue = null;
  let mediaKind = _clipboardGetMediaKind({src: imageInput?.url, filename: imageInput?.blob?.name, mimeType: imageInput?.blob?.type});

  try {
    _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
    if (!_clipboardHasCoreFileUploadPermissions()) {
      throw _clipboardWrapStoragePermissionError(new Error("Upload permission denied"), destination, "upload media");
    }
    if (artFieldTarget.palette) {
      if (!await require("./placeable-art").confirmPalette(artFieldTarget)) return false;
      _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
    }
    if (artFieldTarget.immediate && !combine) {
      if (!await require("./portraits").confirmPortrait(artFieldTarget)) return false;
      _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
    }
    let blob = await _clipboardResolveImageInputBlob(imageInput, {texture});
    if (!blob) return false;
    if (imageInput.actionForBlob?.(blob) === "native") return false;

    mediaKind = _clipboardGetMediaKind({blob, filename: blob.name});
    _clipboardCheckArtField(artFieldTarget, mediaKind, blob);

    const original = blob;
    blob = texture ? await verifyLocalFile(blob, "texture") : await prepareVisualFile(blob);
    if (!blob) return false;
    if (frame && mediaKind === "image") {
      _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
      const name = artFieldTarget.document.name || artFieldTarget.documentName;
      blob = await frameImage(blob, frame, {
        original, doc: artFieldTarget.ownerDocument,
        description: artFieldTarget.immediate ? "This sheet saves the image immediately." :
          `Set ${artFieldTarget.fieldName} for ${name}. Save the form to keep the change.`,
        confirm: combine ? `Replace the portrait for ${name} now.` : null,
      });
      if (!blob) return false;
    }

    const {prepareUpload, artContext} = require("../storage/upload-policy");
    const policy = artContext(artFieldTarget);
    if (_clipboardFieldRequiresStaticTexture(artFieldTarget.fieldName) &&
        _clipboardIsGifMedia({blob, filename: blob?.name, mimeType: blob?.type})) {
      blob = await require("./animated-gif").prepareGif(blob, {
        field: policy.field, video: artFieldTarget.mediaKinds.includes("video"), target: artFieldTarget,
      });
      if (!blob || imageInput.actionForBlob?.(blob) === "native") return false;
      blob = await _clipboardConvertGifToStaticPng(blob);
      mediaKind = _clipboardGetMediaKind({blob, filename: blob.name}) || mediaKind;
    }

    _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
    access?.checkAccess();
    blob = await prepareUpload(blob, destination, {...policy, original, ...access});
    access?.checkAccess();
    _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
    require("../storage/budgets").checkOutput(blob);
    await _clipboardCreateFolderIfMissing(destination);
    access?.checkAccess();
    _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
    const uploadPath = await _clipboardUploadBlob(blob, destination, texture ? {coerceMedia: false, expected: "texture"} : {});
    fieldValue = _clipboardCreateFreshMediaPath(uploadPath);
  } catch (error) {
    const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
    if (!directMediaUrlFailure || !imageInput?.url) {
      throw _clipboardAnnotateWorkflowError(error, {
        clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({imageInput}),
      });
    }

    if (imageInput?.fallbackBlob) {
      _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for a focused art field", {
        fieldName: artFieldTarget.fieldName,
        documentName: artFieldTarget.documentName,
        imageInput: _clipboardDescribeImageInput(imageInput),
        error: _clipboardSerializeError(error),
      });

      return _clipboardHandleArtFieldImageInput({blob: imageInput.fallbackBlob, actionForBlob: imageInput.actionForBlob}, artFieldTarget);
    }

    if (require("../storage/authority").policy() || artFieldTarget.fieldName === "src" ||
        _clipboardGetFilenameExtension(_clipboardGetFilenameFromUrl(imageInput.url)) === "svg") {
      throw directMediaUrlFailure;
    }
    fieldValue = imageInput.url;
    _clipboardLog("warn", "Falling back to the original direct media URL for a focused art field after download failed", {
      fieldName: artFieldTarget.fieldName,
      documentName: artFieldTarget.documentName,
      imageInput: _clipboardDescribeImageInput(imageInput),
      error: _clipboardSerializeError(error),
    });
  }

  try {
    access?.checkAccess();
    _clipboardCheckArtField(artFieldTarget, mediaKind);
    return await _clipboardPopulateArtFieldTarget(artFieldTarget, fieldValue, imageInput);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({imageInput}),
    });
  }
}

module.exports = {
  _clipboardHandleArtFieldImageInput,
};
