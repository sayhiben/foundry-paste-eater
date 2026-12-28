const {_clipboardDescribeReplacementTarget, _clipboardLog} = require("../diagnostics");
const {_clipboardGetTileVideoData} = require("../media");
const {
  _clipboardCanUpdateArtActor,
  _clipboardCanUpdateLinkedBatch,
  _clipboardRecheckTokenActorArtScope,
} = require("./eligibility");

async function _clipboardReplaceControlledTokenActorArt(path, replacementTarget, options = {}) {
  const eligibility = _clipboardRecheckTokenActorArtScope(replacementTarget, options.eligibility);
  _clipboardLog("info", "Replacing actor portrait and linked token art", {
    actorIds: eligibility.actors.map(actor => actor.id || null),
    replacementTarget: _clipboardDescribeReplacementTarget(replacementTarget),
    path,
  });

  let actorsUpdated = 0;
  let tokensUpdated = 0;
  const changed = () => new Error("The linked Actor or Token scope changed. Check the selection before trying again.");
  try {
    for (const actor of eligibility.actors) {
      if (!_clipboardCanUpdateArtActor(actor)) throw changed();
      await actor.update({
        img: path,
        "prototypeToken.texture.src": path,
      });
      actorsUpdated++;
    }

    // An earlier write may have yielded to a relink. Never expand the approved set.
    for (const [scene, tokens] of eligibility.byScene) {
      if (!_clipboardCanUpdateLinkedBatch(eligibility, scene, tokens)) throw changed();
      const updates = Array.from(tokens.keys(), id => ({_id: id, "texture.src": path}));
      await scene.updateEmbeddedDocuments("Token", updates);
      tokensUpdated += updates.length;
    }
  } catch (error) {
    if (!actorsUpdated && !tokensUpdated) throw error;
    const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
    throw new Error(`${error.message} Already updated ${count(actorsUpdated, "Actor")} and ${count(tokensUpdated, "Token")}.`, {cause: error});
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
