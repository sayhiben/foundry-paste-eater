const {
  CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
  CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
  CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
  CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
} = require("../constants");
const {_clipboardGetTokenActorArtEligibility} = require("../context");
const {_clipboardGetSelectedTokenPasteMode} = require("../settings");

function _clipboardGetDefaultTokenReplacementBehavior() {
  return {
    mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
    uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
    eligibility: null,
  };
}

function _clipboardDescribeTokenArtScope(eligibility, actorOnly = false) {
  if (!eligibility?.eligible) return "";
  const selected = eligibility.documents.length;
  const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  const here = eligibility.byScene.get(eligibility.currentScene).size - selected;
  let elsewhere = 0;
  for (const [scene, tokens] of eligibility.byScene) {
    if (scene !== eligibility.currentScene) elsewhere += tokens.size;
  }
  const otherScenes = elsewhere ? ` and <strong>${count(elsewhere, "linked Token")}</strong> on other scenes` : "";
  if (actorOnly) {
    return `<p>Update the portrait and prototype for ${count(eligibility.actors.length, "Actor")}, plus
      ${count(selected, "selected Token")} and ${count(here, "additional linked Token")} on this scene${otherScenes}.</p>`;
  }
  return `
    <p><strong>Scene token only</strong> changes ${count(selected, "selected Token")} on this scene.</p>
    <p><strong>Actor portrait + linked token art</strong> also changes the portrait and prototype for
      ${count(eligibility.actors.length, "Actor")}.</p>
    <p>The Actor choice updates <strong>${count(here, "additional linked Token")}</strong> on this scene${otherScenes}.</p>
  `;
}

function _clipboardPromptSelectedTokenPasteMode(eligibility, frame) {
  if (frame) {
    return frame.choose({
      title: "Replace Selected Token Art", scope: _clipboardDescribeTokenArtScope(eligibility),
      choices: {sceneOnly: "Scene token only", actorArt: "Actor portrait + linked token art"}, selected: "sceneOnly",
    }).then(key => key === "actorArt" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART
      : key === "sceneOnly" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY : null);
  }
  return new Promise(resolve => {
    let settled = false;
    const settle = mode => {
      document.querySelector(".game")?.focus?.({preventScroll: true});
      if (settled) return;
      settled = true;
      resolve(mode);
    };

    const dialog = new globalThis.Dialog({
      title: "Replace Selected Token Art",
      content: _clipboardDescribeTokenArtScope(eligibility),
      buttons: {
        sceneOnly: {
          label: "Scene token only",
          callback: () => settle(CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY),
        },
        actorArt: {
          label: "Actor portrait + linked token art",
          callback: () => settle(CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART),
        },
        cancel: {label: "Cancel", callback: () => settle(null)},
      },
      default: "sceneOnly",
      close: () => settle(null),
    }, {
      classes: ["foundry-paste-eater-token-mode-dialog"],
      width: 760,
    });
    dialog.render(true);
  });
}

async function _clipboardResolveTokenReplacementBehavior(context, mediaKind, frame) {
  if (context?.replacementTarget?.documentName !== "Token" || !context?.replacementTarget?.documents?.length) {
    return _clipboardGetDefaultTokenReplacementBehavior();
  }

  if (mediaKind !== "image") {
    return _clipboardGetDefaultTokenReplacementBehavior();
  }

  const configuredMode = context.pasteAction === "local" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY :
    context.pasteAction === "ask" ? "prompt" : _clipboardGetSelectedTokenPasteMode();
  if (configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY) {
    return _clipboardGetDefaultTokenReplacementBehavior();
  }

  const eligibility = _clipboardGetTokenActorArtEligibility(context.replacementTarget, {mediaKind});
  if (configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
    if (!eligibility.eligible) {
      throw new Error(eligibility.reason || "Actor portrait + linked token art is unavailable for the current token selection.");
    }

    return {
      mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
      uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
      eligibility,
    };
  }

  if (!eligibility.eligible) {
    return {
      ..._clipboardGetDefaultTokenReplacementBehavior(),
      eligibility,
    };
  }

  const selectedMode = await _clipboardPromptSelectedTokenPasteMode(eligibility, frame);
  if (!selectedMode) return null;
  if (selectedMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
    return {
      mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
      uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
      eligibility,
    };
  }

  return {
    ..._clipboardGetDefaultTokenReplacementBehavior(),
    eligibility,
  };
}

module.exports = {
  _clipboardDescribeTokenArtScope,
  _clipboardGetDefaultTokenReplacementBehavior,
  _clipboardPromptSelectedTokenPasteMode,
  _clipboardResolveTokenReplacementBehavior,
};
