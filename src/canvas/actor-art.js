const {_clipboardDescribeReplacementTarget, _clipboardLog} = require("../diagnostics");
const {_clipboardGetTileVideoData} = require("../media");
const {_clipboardRecheckTokenActorArtScope} = require("./eligibility");

async function _clipboardReplaceControlledTokenActorArt(path, replacementTarget, options = {}) {
  const eligibility = _clipboardRecheckTokenActorArtScope(replacementTarget, options.eligibility);
  _clipboardLog("info", "Replacing actor portrait and linked token art", {
    actorIds: eligibility.actors.map(actor => actor.id || null),
    replacementTarget: _clipboardDescribeReplacementTarget(replacementTarget),
    path,
  });

  for (const actor of eligibility.actors) {
    await actor.update({
      img: path,
      "prototypeToken.texture.src": path,
    });
  }

  // Update exactly the scope shown to the user, even if another Token appears during Actor.update.
  for (const [scene, tokens] of eligibility.byScene) {
    const updates = Array.from(tokens.keys(), id => ({_id: id, "texture.src": path}));
    await scene.updateEmbeddedDocuments("Token", updates);
  }

  return true;
}

async function _clipboardReplaceControlledMedia(path, replacementTarget, mediaKind, options = {}) {
  if (!replacementTarget) return false;

  if (
    options.mode === "actor-art" &&
    replacementTarget.documentName === "Token" &&
    mediaKind === "image"
  ) {
    return _clipboardReplaceControlledTokenActorArt(path, replacementTarget, options);
  }

  const updates = replacementTarget.documents.map(document => {
    const update = {
      _id: document.id,
      "texture.src": path,
    };

    if (replacementTarget.documentName === "Tile" && mediaKind === "video") {
      update.video = _clipboardGetTileVideoData(mediaKind);
    }

    return update;
  });
  _clipboardLog("info", "Replacing controlled media", {
    replacementTarget: _clipboardDescribeReplacementTarget(replacementTarget),
    mediaKind,
    path,
  });
  await canvas.scene.updateEmbeddedDocuments(replacementTarget.documentName, updates);
  return true;
}

module.exports = {
  _clipboardReplaceControlledTokenActorArt,
  _clipboardReplaceControlledMedia,
};
