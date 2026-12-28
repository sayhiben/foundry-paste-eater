const {
  _clipboardCanUseCanvasMedia,
  _clipboardCanCreateTokens,
  _clipboardCanCreateTiles,
  _clipboardCanReplaceTokens,
  _clipboardCanReplaceTiles,
} = require("../settings");

function _clipboardCanUserModifyDocument(document, action = "update") {
  if (!document) return false;
  if (game.user?.isGM) return true;

  if (typeof document.canUserModify === "function") {
    return Boolean(document.canUserModify(game.user, action));
  }

  if (typeof document.testUserPermission === "function") {
    return Boolean(document.testUserPermission(game.user, "OWNER"));
  }

  if (typeof document.isOwner === "boolean") {
    return document.isOwner;
  }

  return false;
}

function _clipboardCanReplaceDocument(documentName, document) {
  if (!document || document.locked) return false;
  if (documentName === "Token") {
    if (!_clipboardCanReplaceTokens()) return false;
    if (game.user?.isGM) return true;

    return _clipboardCanUserModifyDocument(document, "update") ||
      _clipboardCanUserModifyDocument(document?.actor, "update");
  }

  if (documentName === "Tile") {
    return _clipboardCanReplaceTiles() &&
      _clipboardCanUserModifyDocument(document, "update");
  }

  if (documentName === "Note") {
    return _clipboardCanUseCanvasMedia() &&
      _clipboardCanUserModifyDocument(document, "update");
  }

  return false;
}

function _clipboardGetAllScenesForLinkedTokenUpdates() {
  if (Array.isArray(game?.scenes?.contents) && game.scenes.contents.length) {
    return game.scenes.contents.filter(Boolean);
  }
  return canvas?.scene ? [canvas.scene] : [];
}

function _clipboardCanIncludeLinkedToken(scene, token) {
  if (!scene?.updateEmbeddedDocuments || !token?.id || !_clipboardCanReplaceDocument("Token", token)) return false;
  if (game.user?.isGM) return true;
  if (token.hidden || token.object?.visible === false || scene.visible === false) return false;
  if (scene !== canvas.scene && !scene.testUserPermission?.(game.user, "OBSERVER")) return false;
  return _clipboardCanUserModifyDocument(token);
}

function _clipboardCanUpdateArtActor(actor) {
  return actor?.id && game.actors.get(actor.id) === actor &&
    (game.user?.isGM || actor.visible !== false) && _clipboardCanUserModifyDocument(actor);
}

function _clipboardCanUpdateLinkedBatch(eligibility, scene, tokens) {
  if (canvas.scene !== eligibility.currentScene || !_clipboardGetAllScenesForLinkedTokenUpdates().includes(scene)) return false;
  for (const [id, {token, actorId}] of tokens) {
    const current = scene.getEmbeddedDocument
      ? scene.getEmbeddedDocument("Token", id)
      : scene.tokens?.contents?.find(doc => doc.id === id);
    if (current !== token || !token.actorLink || token.actorId !== actorId ||
        !_clipboardCanIncludeLinkedToken(scene, token) ||
        !_clipboardCanUpdateArtActor(eligibility.actors.find(actor => actor.id === actorId))) return false;
  }
  return true;
}

function _clipboardPlanLinkedTokens(selected, actorIds) {
  const byScene = new Map();
  const include = (scene, token) => {
    if (!_clipboardCanIncludeLinkedToken(scene, token)) return false;
    let tokens = byScene.get(scene);
    if (!tokens) {
      tokens = new Map();
      byScene.set(scene, tokens);
    }
    // Save the original Actor link separately. Foundry mutates document objects in place.
    tokens.set(token.id, {token, actorId: token.actorId});
    return true;
  };
  for (const scene of _clipboardGetAllScenesForLinkedTokenUpdates()) {
    for (const token of scene.tokens?.contents || []) {
      if (!token.actorLink || !actorIds.has(token.actorId)) continue;
      if (!include(scene, token)) return null;
    }
  }
  for (const token of selected) {
    if (canvas.scene.getEmbeddedDocument && canvas.scene.getEmbeddedDocument("Token", token.id) !== token) return null;
    if (!include(canvas.scene, token)) return null;
  }
  return byScene;
}

function _clipboardGetTokenActorArtEligibility(replacementTarget, {mediaKind = "image"} = {}) {
  if (!replacementTarget?.documents?.length || replacementTarget.documentName !== "Token") {
    return {
      eligible: false,
      reason: "Actor portrait + linked token art only applies when selected tokens are being replaced.",
      actors: [],
      documents: [],
    };
  }

  if (mediaKind !== "image") {
    return {
      eligible: false,
      reason: "Actor portrait + linked token art only supports pasted images. Video pastes stay scene-only.",
      actors: [],
      documents: replacementTarget.documents,
    };
  }

  if ((replacementTarget.requestedCount ?? replacementTarget.documents.length) > replacementTarget.documents.length) {
    return {
      eligible: false,
      reason: "Actor portrait + linked token art requires every selected token to be editable before anything is changed.",
      actors: [],
      documents: replacementTarget.documents,
    };
  }

  const actors = [];
  const seenActorIds = new Set();
  for (const document of replacementTarget.documents) {
    const actor = document?.actor || null;
    const actorId = actor?.id;
    if (!document?.actorLink || document.actorId !== actorId || !_clipboardCanUpdateArtActor(actor)) {
      return {
        eligible: false,
        reason: "Actor portrait + linked token art requires every selected token to be linked to a base Actor you can update.",
        actors: [],
        documents: replacementTarget.documents,
      };
    }

    if (!seenActorIds.has(actorId)) {
      seenActorIds.add(actorId);
      actors.push(actor);
    }
  }

  const byScene = _clipboardPlanLinkedTokens(replacementTarget.documents, seenActorIds);
  if (!byScene) {
    return {
      eligible: false,
      reason: "Actor art requires access to all affected documents. Choose a scene-only replacement or ask a GM.",
      actors: [],
      documents: replacementTarget.documents,
    };
  }
  return {
    eligible: true,
    byScene,
    currentScene: canvas.scene,
    reason: "",
    actors,
    documents: replacementTarget.documents,
  };
}

function _clipboardRecheckTokenActorArtScope(target, previous) {
  const current = _clipboardGetTokenActorArtEligibility(target);
  if (!current.eligible) throw new Error(current.reason);
  if (!previous) return current;

  const changed = () => new Error("The linked Actor or Token scope changed. Review the selection and paste again.");
  if (previous.currentScene !== current.currentScene || previous.actors.length !== current.actors.length ||
      previous.actors.some(actor => !current.actors.includes(actor)) || previous.byScene.size !== current.byScene.size) {
    throw changed();
  }
  for (const [scene, tokens] of current.byScene) {
    const before = previous.byScene.get(scene);
    if (before?.size !== tokens.size) throw changed();
    for (const [id, {token, actorId}] of tokens) {
      const saved = before.get(id);
      if (saved?.token !== token || saved.actorId !== actorId) throw changed();
    }
  }
  return current;
}

function _clipboardCanCreateDocument(documentName) {
  if (documentName === "Token") return _clipboardCanCreateTokens();
  return _clipboardCanCreateTiles();
}

module.exports = {
  _clipboardCanUserModifyDocument,
  _clipboardCanReplaceDocument,
  _clipboardCanUpdateArtActor,
  _clipboardCanUpdateLinkedBatch,
  _clipboardGetAllScenesForLinkedTokenUpdates,
  _clipboardGetTokenActorArtEligibility,
  _clipboardRecheckTokenActorArtScope,
  _clipboardCanCreateDocument,
};
