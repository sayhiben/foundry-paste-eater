const {recordCreated} = require("./created-documents");
const {verifyLocalFile} = require("../storage/media-response");
const {CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO} = require("../constants");
const {
  _clipboardEscapeHtml,
  _clipboardDescribeDestinationForLog,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {
  _clipboardCoerceAudioFile,
  _clipboardGetFilenameExtension,
  _clipboardGetFilenameFromUrl,
  _clipboardNormalizeAudioExtension,
  _clipboardNormalizeMimeType,
} = require("../media");
const {_clipboardLooksLikeAudioUrl} = require("../clipboard");
const {
  _clipboardGetUploadDestination,
  _clipboardHasCoreFileUploadPermissions,
  _clipboardCreateFolderIfMissing,
  _clipboardResolveAudioInputBlob,
  _clipboardUploadAudioBlob,
  _clipboardCreateFreshMediaPath,
} = require("../storage");
const {
  _clipboardCanUserModifyDocument,
  _clipboardGetControlledPlaceables,
  _clipboardIsCurrentCanvasContext,
  _clipboardCanCreateOnScene,
  _clipboardLevelData,
  _clipboardHasCanvasFocus,
  _clipboardIsMouseWithinCanvas,
  _clipboardResolvePasteContext,
} = require("../context");
const {
  _clipboardCanUseCanvasMedia,
  _clipboardCanUseChatMedia,
} = require("../settings");
const {_clipboardGetHiddenMode} = require("../state");
const {runChatAction} = require("./chat-audience");
const {_clipboardCreateAudioChatMessage} = require("../chat");
const {
  _clipboardGetFocusedAudioFieldTarget,
  _clipboardGetPlaylistById,
  _clipboardGetPlaylistTargetFromElement,
  _clipboardPopulateAudioFieldTarget,
} = require("../field-targets");
const {_clipboardAnnotateWorkflowError} = require("./helpers");

const CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME = "Pasted Audio";

function _clipboardDescribeAudioInput(audioInput) {
  if (!audioInput) return null;
  if (audioInput.blob) {
    return {
      source: "blob",
      name: audioInput.blob.name || null,
      type: audioInput.blob.type || null,
      size: audioInput.blob.size ?? null,
    };
  }
  return {
    source: "url",
    url: audioInput.url || null,
  };
}

function _clipboardGetAudioFilename(audioInput = {}, blob = null) {
  const source = blob || audioInput.blob;
  const file = _clipboardCoerceAudioFile(source, {explicitAudioContext: true});
  if (file) return file.name;
  const candidate = blob?.name ||
    audioInput.blob?.name ||
    _clipboardGetFilenameFromUrl(audioInput.url) ||
    "Pasted Audio.mp3";
  const extension = _clipboardNormalizeAudioExtension(_clipboardGetFilenameExtension(candidate));
  if (extension) return candidate.replace(/\.(midi)(?=$|[?#])/i, ".mid");
  return `${candidate.replace(/\.[^./]+$/, "") || "Pasted Audio"}.mp3`;
}

function _clipboardGetAudioDisplayName(audioInput = {}, blob = null) {
  return _clipboardGetAudioFilename(audioInput, blob).replace(/\.[^./]+$/i, "") || "Pasted Audio";
}

function _clipboardIsBlockedDirectAudioUrlDownload(audioInput, error) {
  return Boolean(
    error?.clipboardBlockedDirectAudioUrl ||
    (
      audioInput?.url &&
      error instanceof Error &&
      error.message.startsWith("Failed to download pasted audio URL from ")
    )
  );
}

function _clipboardCanUseExternalAudioUrlFallback(audioInput, error) {
  return Boolean(
    _clipboardIsBlockedDirectAudioUrlDownload(audioInput, error) &&
    _clipboardLooksLikeAudioUrl(audioInput.url, {explicitAudioContext: true}) && !require("../storage/authority").policy()
  );
}

function _clipboardDescribeAttemptedAudioContent({blob, audioInput} = {}) {
  const candidateBlob = blob || audioInput?.blob || null;
  const candidateType = _clipboardNormalizeMimeType(candidateBlob?.type || "");
  if (candidateType) return `audio (${candidateType})`;
  return "audio";
}

async function _clipboardResolveAudioResource(audioInput, {beforeUpload, chat = false, audience} = {}) {
  if (!audioInput) return null;

  let blob = audioInput.blob || null;
  let external = false;
  let src = "";

  try {
    blob = blob || await _clipboardResolveAudioInputBlob(audioInput, {
      explicitAudioContext: true,
    });
  } catch (error) {
    if (audioInput.check || !_clipboardCanUseExternalAudioUrlFallback(audioInput, error)) throw error;

    external = true;
    src = audioInput.url;
    _clipboardLog("warn", "Direct audio URL download failed; falling back to the original audio URL", {
      audioInput: _clipboardDescribeAudioInput(audioInput),
      error: _clipboardSerializeError(error),
    });
  }

  const name = _clipboardGetAudioDisplayName(audioInput, blob);
  if (external) {
    return {
      src,
      name,
      external: true,
    };
  }

  if (!blob) return null;

  const audioFile = _clipboardCoerceAudioFile(blob, {explicitAudioContext: true});
  if (!audioFile || (/codecs\s*=/i.test(blob.type) && !document.createElement("audio").canPlayType(blob.type))) {
    throw new Error("Unsupported audio format. Export the recording as WAV or MP3 and try again.");
  }
  const verified = await verifyLocalFile(audioFile, "audio");
  const destination = _clipboardGetUploadDestination({
    uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
  });
  beforeUpload?.();
  const approved = await require("../storage/upload-policy").prepareUpload(verified, destination, {
    field: "audio", also: chat ? "chat" : null, uploadContext: "audio",
    readers: chat ? require("./chat-audience")._clipboardGetChatJournalReaders(audience) : null,
  });
  beforeUpload?.();
  require("../storage/budgets").checkOutput(approved);
  await _clipboardCreateFolderIfMissing(destination);
  beforeUpload?.();
  const uploadPath = await _clipboardUploadAudioBlob(approved, destination);

  _clipboardLog("info", "Resolved pasted audio resource", {
    name,
    src: uploadPath,
    destination: _clipboardDescribeDestinationForLog(destination),
    audioInput: _clipboardDescribeAudioInput(audioInput),
    mimeType: _clipboardNormalizeMimeType(blob.type) || null,
  });
  return {
    src: _clipboardCreateFreshMediaPath(uploadPath),
    name,
    external: false,
  };
}

function _clipboardPromptChatAudioBehavior() {
  return new Promise(resolve => {
    let settled = false;
    const settle = behavior => {
      if (settled) return;
      settled = true;
      resolve(behavior);
    };

    const defaultBehavior = {playOnceNow: false};
    const DialogConstructor = globalThis.Dialog;
    if (typeof DialogConstructor !== "function") {
      settle(defaultBehavior);
      return;
    }

    new DialogConstructor({
      title: "Post Audio to Chat",
      content: "<p>Choose how this pasted audio should be posted to chat.</p>",
      buttons: {
        card: {
          label: "Audio card only",
          callback: () => settle(defaultBehavior),
        },
        playNow: {
          label: "Audio card + play once now",
          callback: () => settle({playOnceNow: true}),
        },
        cancel: {label: "Cancel", callback: () => settle(null)},
      },
      default: "card",
      close: () => settle(null),
    }).render(true);
  });
}

async function _clipboardHandleChatAudioInput(audioInput, audience) {
  if (!_clipboardCanUseChatMedia()) return false;

  try {
    const behavior = audioInput?.pasteAction === "quiet" ? {playOnceNow: false} : await _clipboardPromptChatAudioBehavior();
    if (!behavior) return false;
    audioInput.check?.();
    const audioData = await _clipboardResolveAudioResource(audioInput, {beforeUpload: audioInput.check, chat: true, audience});
    if (!audioData?.src) return false;
    audioInput.check?.();

    await runChatAction(audience, "audio", () => _clipboardCreateAudioChatMessage({
      audioData,
      playOnceNow: Boolean(behavior?.playOnceNow),
    }, audience));
    return true;
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({audioInput}),
    });
  }
}

function selectedSounds() {
  if (!canvas.sounds || canvas.activeLayer !== canvas.sounds) return [];
  return _clipboardGetControlledPlaceables(canvas.sounds).map(sound => sound.controlled === false ? null : sound.document);
}

function editableSound(sound) {
  return Boolean(sound?.id && sound.documentName === "AmbientSound" && !sound.locked &&
    canvas.scene.sounds.get(sound.id) === sound && _clipboardCanUserModifyDocument(sound));
}

function canPlaceSound(context) {
  return _clipboardIsMouseWithinCanvas(context?.mousePos) && _clipboardCanCreateOnScene("AmbientSound");
}

function _clipboardCanPasteAudioToCanvasContext(context) {
  if (!_clipboardIsCurrentCanvasContext(context, {kind: "audio"}) || !_clipboardHasCoreFileUploadPermissions()) return false;
  if (context?.requireCanvasFocus && !_clipboardHasCanvasFocus()) return false;
  const sounds = selectedSounds();
  return sounds.every(editableSound) && (sounds.length === 1 || canPlaceSound(context));
}

function _clipboardPromptCanvasAudioBehavior(sounds = [], canCreate = true) {
  return new Promise(resolve => {
    let settled = false;
    const settle = behavior => {
      if (settled) return;
      settled = true;
      resolve(behavior);
    };

    const defaultBehavior = {repeat: false};
    const DialogConstructor = globalThis.Dialog;
    if (typeof DialogConstructor !== "function") {
      settle(sounds.length ? null : defaultBehavior);
      return;
    }

    const target = sounds.length === 1 ? sounds[0] : null;
    let content = "<p>Choose how this pasted audio should be added to the scene.</p>";
    if (target) {
      const name = _clipboardEscapeHtml(target.name || "Ambient Sound");
      content = "<p>Replace the recording for <strong>" + name + "</strong> at (" +
        target.x + ", " + target.y + ")? Its placement and playback settings stay the same.</p>";
    } else if (sounds.length) {
      content = "<p>Several sounds are selected. Select just one to replace its recording, or create a separate sound.</p>";
    }
    new DialogConstructor({
      title: sounds.length ? "Paste into Ambient Sounds" : "Create Ambient Sound",
      content,
      buttons: {
        ...(target && {replace: {label: "Replace recording", callback: () => settle({replace: true})}}),
        ...(canCreate && {
          sound: {
            label: sounds.length ? "New sound" : "Ambient sound",
            callback: () => settle(defaultBehavior),
          },
          loop: {
            label: sounds.length ? "New loop" : "Ambient loop",
            callback: () => settle({repeat: true}),
          },
        }),
        cancel: {label: "Cancel", callback: () => settle(null)},
      },
      default: sounds.length ? "cancel" : "sound",
      close: () => settle(null),
    }, sounds.length ? {width: 540} : {}).render(true);
  });
}

function _clipboardGetAmbientSoundFallbackRadius() {
  const gridDistance = Number(canvas?.scene?.grid?.distance || canvas?.dimensions?.distance || canvas?.grid?.distance || 5);
  return Number.isFinite(gridDistance) && gridDistance > 0 ? gridDistance * 3 : 15;
}

function _clipboardClonePaletteData(data) {
  if (!data || typeof data !== "object") return {};
  if (typeof foundry?.utils?.deepClone === "function") return foundry.utils.deepClone(data);
  return {...data};
}

function _clipboardGetAmbientSoundPaletteData(context) {
  const paletteCreateData = canvas?.sounds?.paletteCreateData;
  if (typeof paletteCreateData === "function") {
    try {
      return _clipboardClonePaletteData(paletteCreateData({
        x: context?.mousePos?.x,
        y: context?.mousePos?.y,
      }));
    } catch (error) {
      _clipboardLog("debug", "Failed to read Foundry AmbientSound palette defaults; using module defaults", {
        error: _clipboardSerializeError(error),
      });
      return {};
    }
  }
  return _clipboardClonePaletteData(paletteCreateData);
}

function _clipboardCreateAmbientSoundData(audioData, behavior, context) {
  const fallbackData = {
    radius: _clipboardGetAmbientSoundFallbackRadius(),
    volume: 0.5,
    easing: true,
    walls: true,
  };
  const paletteData = _clipboardGetAmbientSoundPaletteData(context);
  return {
    ...fallbackData,
    ...paletteData,
    ..._clipboardLevelData("AmbientSound"),
    name: audioData.name || "Pasted Audio",
    path: audioData.src,
    x: context.mousePos.x,
    y: context.mousePos.y,
    repeat: Boolean(behavior?.repeat),
    hidden: _clipboardGetHiddenMode(),
  };
}

async function _clipboardCreateAmbientSound(audioData, behavior, context) {
  const createData = [_clipboardCreateAmbientSoundData(audioData, behavior, context)];
  recordCreated(await canvas.scene.createEmbeddedDocuments("AmbientSound", createData));
  _clipboardLog("info", "Created AmbientSound from pasted audio", {
    src: audioData.src || null,
    name: audioData.name || null,
    repeat: Boolean(behavior?.repeat),
    mousePos: context.mousePos,
  });
  return true;
}

async function _clipboardHandleCanvasAudioInput(audioInput, options = {}) {
  if (!canvas?.ready || !canvas.scene) return false;
  if (!_clipboardCanUseCanvasMedia()) return false;

  try {
    const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
    if (!_clipboardCanPasteAudioToCanvasContext(context)) {
      _clipboardLog("info", "Skipping canvas audio paste because the current context is not eligible", {
        context,
      });
      return false;
    }

    const sounds = selectedSounds();
    const target = sounds.length === 1 ? sounds[0] : null;
    const {path, x, y, name} = target || {};
    const behavior = !sounds.length && ["once", "loop"].includes(context.pasteAction)
      ? {repeat: context.pasteAction === "loop"}
      : await _clipboardPromptCanvasAudioBehavior(sounds, canPlaceSound(context));
    if (!behavior) return false;
    const checkScene = () => {
      const current = selectedSounds();
      if (!_clipboardIsCurrentCanvasContext(context, {kind: "audio"}) || !_clipboardCanUseCanvasMedia() ||
          !_clipboardHasCoreFileUploadPermissions() || current.length !== sounds.length ||
          current.some(sound => !sounds.includes(sound) || !editableSound(sound)) ||
          (behavior.replace ? target.path !== path || target.x !== x || target.y !== y || target.name !== name
            : !canPlaceSound(context))) {
        throw new Error("The active Scene, Level, sound or permissions changed. Paste the sound again.");
      }
    };
    checkScene();
    const audioData = await _clipboardResolveAudioResource(audioInput, {beforeUpload: checkScene});
    checkScene();
    if (!audioData?.src) return false;
    if (behavior.replace) {
      await target.update({path: audioData.src});
      return true;
    }
    return _clipboardCreateAmbientSound(audioData, behavior, context);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({audioInput}),
    });
  }
}

function _clipboardGetPlaylistDocumentClass() {
  return foundry?.documents?.Playlist || globalThis.Playlist || CONFIG?.Playlist?.documentClass || null;
}

function _clipboardGetAllPlaylists() {
  const playlists = game?.playlists;
  if (Array.isArray(playlists?.contents)) return playlists.contents.filter(Boolean);
  if (typeof playlists?.values === "function") return Array.from(playlists.values()).filter(Boolean);
  return [];
}

function _clipboardFindDefaultAudioPlaylist() {
  return _clipboardGetAllPlaylists().find(playlist => playlist?.name === CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME) || null;
}

function _clipboardCanCreatePlaylist() {
  if (game.user?.isGM) return true;
  const PlaylistDocument = _clipboardGetPlaylistDocumentClass();
  if (typeof PlaylistDocument?.canUserCreate === "function") {
    return Boolean(PlaylistDocument.canUserCreate(game.user));
  }
  return false;
}

async function _clipboardGetOrCreateDefaultAudioPlaylist() {
  const existingPlaylist = _clipboardFindDefaultAudioPlaylist();
  if (existingPlaylist) {
    if (!_clipboardCanUserModifyDocument(existingPlaylist, "update")) {
      throw new Error(`You do not have permission to add sounds to the ${CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME} playlist.`);
    }
    return existingPlaylist;
  }

  if (!_clipboardCanCreatePlaylist()) {
    throw new Error("You do not have permission to create a playlist for pasted audio.");
  }

  const PlaylistDocument = _clipboardGetPlaylistDocumentClass();
  if (!PlaylistDocument?.create) {
    throw new Error("Playlist creation is unavailable for pasted audio.");
  }

  const playlist = await PlaylistDocument.create({
    name: CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME,
    mode: CONST?.PLAYLIST_MODES?.DISABLED ?? -1,
  });
  return recordCreated(playlist);
}

function _clipboardCanUpdatePlaylistSound(playlistSound) {
  return _clipboardCanUserModifyDocument(playlistSound, "update") &&
    (!playlistSound?.parent || _clipboardCanUserModifyDocument(playlistSound.parent, "update"));
}

async function _clipboardPopulatePlaylistSound(playlistSound, audioData) {
  if (!_clipboardCanUpdatePlaylistSound(playlistSound)) {
    throw new Error("You do not have permission to update that playlist sound.");
  }

  const updateData = {
    path: audioData.src,
  };
  if (!playlistSound.name) updateData.name = audioData.name || "Pasted Audio";
  await playlistSound.update(updateData);
  _clipboardLog("info", "Updated PlaylistSound from pasted audio", {
    playlistSoundId: playlistSound.id || null,
    playlistId: playlistSound.parent?.id || null,
    src: audioData.src || null,
  });
  return true;
}

async function _clipboardAddAudioToPlaylist(playlist, audioData) {
  if (!_clipboardCanUserModifyDocument(playlist, "update")) {
    throw new Error("You do not have permission to add sounds to that playlist.");
  }
  if (typeof playlist?.createEmbeddedDocuments !== "function") {
    throw new Error("Playlist sound creation is unavailable for pasted audio.");
  }

  const created = await playlist.createEmbeddedDocuments("PlaylistSound", [{
    name: audioData.name || "Pasted Audio",
    path: audioData.src,
  }]);
  recordCreated(created);
  _clipboardLog("info", "Added PlaylistSound from pasted audio", {
    playlistId: playlist.id || null,
    src: audioData.src || null,
    name: audioData.name || null,
  });
  return true;
}

async function _clipboardResolvePlaylistAudioTarget(target) {
  const playlistTarget = target?.inPlaylistUi || target?.playlist || target?.playlistSound
    ? target
    : _clipboardGetPlaylistTargetFromElement(target);
  if (!playlistTarget?.inPlaylistUi && !playlistTarget?.playlist && !playlistTarget?.playlistSound) return null;
  return playlistTarget;
}

function chooseTrackAction(playlist, sound) {
  if (typeof globalThis.Dialog !== "function") return null;
  return new Promise(resolve => {
    new globalThis.Dialog({
      title: "Paste audio into Playlist",
      content: `<p>Replace the recording for <strong>${_clipboardEscapeHtml(sound.name)}</strong>
        or add a new track to <strong>${_clipboardEscapeHtml(playlist.name)}</strong>?</p>`,
      buttons: {
        replace: {label: "Replace recording", callback: () => resolve("replace")},
        add: {label: "Add track", callback: () => resolve("add")},
        cancel: {label: "Cancel", callback: () => resolve(null)},
      },
      default: "cancel",
      close: () => resolve(null),
    }).render(true);
  });
}

async function _clipboardHandlePlaylistAudioInput(audioInput, target) {
  const playlistTarget = await _clipboardResolvePlaylistAudioTarget(target);
  if (!playlistTarget) return false;

  try {
    const sound = playlistTarget.playlistSound;
    const parent = playlistTarget.playlist || sound?.parent;
    const playlist = parent || _clipboardFindDefaultAudioPlaylist();
    function checkTarget() {
      if ((playlist && _clipboardGetPlaylistById(playlist.id) !== playlist) ||
          (sound && (!parent || parent.sounds?.get?.(sound.id) !== sound)) ||
          (!parent && playlist !== _clipboardFindDefaultAudioPlaylist())) {
        throw new Error("The Playlist or track changed. Select it again before pasting.");
      }
      if (sound && !_clipboardCanUpdatePlaylistSound(sound)) {
        throw new Error("You do not have permission to update that playlist sound.");
      }
      if (playlist && !_clipboardCanUserModifyDocument(playlist, "update")) {
        throw new Error(parent ? "You do not have permission to add sounds to that playlist."
          : "You do not have permission to add sounds to the Pasted Audio playlist.");
      }
      if (!playlist && !_clipboardCanCreatePlaylist()) {
        throw new Error("You do not have permission to create a playlist for pasted audio.");
      }
    }

    checkTarget();
    const action = sound ? await chooseTrackAction(playlist, sound) : "add";
    if (!action) return false;
    checkTarget();
    const audioData = await _clipboardResolveAudioResource(audioInput, {beforeUpload: checkTarget});
    if (!audioData?.src) return false;
    checkTarget();
    if (action === "replace") return _clipboardPopulatePlaylistSound(sound, audioData);
    return _clipboardAddAudioToPlaylist(playlist || await _clipboardGetOrCreateDefaultAudioPlaylist(), audioData);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({audioInput}),
    });
  }
}

function _clipboardCanPopulateAudioFieldTarget(target) {
  if (!target?.documentName) return false;
  if (target.documentName === "ChatMessage") {
    return _clipboardCanUseChatMedia() && _clipboardCanUserModifyDocument(target.document, "update");
  }
  if (target.documentName === "AmbientSound") {
    return _clipboardCanUseCanvasMedia() && _clipboardCanUserModifyDocument(target.document, "update");
  }
  if (target.documentName === "PlaylistSound") {
    const sound = target.document;
    return _clipboardCanUpdatePlaylistSound(sound) &&
      sound.parent?.sounds?.get?.(sound.id) === sound && _clipboardGetPlaylistById(sound.parent.id) === sound.parent;
  }
  return false;
}

async function _clipboardHandleAudioFieldInput(audioInput, target) {
  const audioFieldTarget = target?.field ? target : _clipboardGetFocusedAudioFieldTarget(target);
  if (!audioFieldTarget) return false;
  if (!_clipboardCanPopulateAudioFieldTarget(audioFieldTarget)) return false;

  try {
    const audioData = await _clipboardResolveAudioResource(audioInput);
    if (!audioData?.src) return false;
    return _clipboardPopulateAudioFieldTarget(audioFieldTarget, audioData.src, audioInput);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({audioInput}),
    });
  }
}

module.exports = {
  CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME,
  _clipboardDescribeAudioInput,
  _clipboardGetAudioFilename,
  _clipboardGetAudioDisplayName,
  _clipboardIsBlockedDirectAudioUrlDownload,
  _clipboardCanUseExternalAudioUrlFallback,
  _clipboardDescribeAttemptedAudioContent,
  _clipboardResolveAudioResource,
  _clipboardPromptChatAudioBehavior,
  _clipboardHandleChatAudioInput,
  _clipboardCanPasteAudioToCanvasContext,
  _clipboardPromptCanvasAudioBehavior,
  _clipboardGetAmbientSoundFallbackRadius,
  _clipboardGetAmbientSoundPaletteData,
  _clipboardCreateAmbientSoundData,
  _clipboardCreateAmbientSound,
  _clipboardHandleCanvasAudioInput,
  _clipboardGetPlaylistDocumentClass,
  _clipboardGetAllPlaylists,
  _clipboardFindDefaultAudioPlaylist,
  _clipboardCanCreatePlaylist,
  _clipboardGetOrCreateDefaultAudioPlaylist,
  _clipboardCanUpdatePlaylistSound,
  _clipboardPopulatePlaylistSound,
  _clipboardAddAudioToPlaylist,
  _clipboardResolvePlaylistAudioTarget,
  _clipboardHandlePlaylistAudioInput,
  _clipboardCanPopulateAudioFieldTarget,
  _clipboardHandleAudioFieldInput,
};
