const {
  _clipboardDescribePasteContext,
  _clipboardDescribeReplacementTarget,
  _clipboardLog,
} = require("../diagnostics");
const {_clipboardNormalizePastedText} = require("../text");
const {_clipboardResolvePasteContext, _clipboardCanPasteToContext} = require("../context");
const {_clipboardCanUseCanvasText} = require("../settings");
const {
  _clipboardEnsurePlaceableTextNote,
  _clipboardCreateStandaloneTextNote,
  _clipboardAppendTextToSceneNote,
} = require("../notes");
const {_clipboardAnnotateWorkflowError} = require("./helpers");
const {
  _clipboardCheckTextDestination,
  _clipboardRequireJournalCreation,
  _clipboardRequireNoteCreation,
} = require("./journal-targets");

// Keep the gesture's original selection, including documents excluded by art settings.
function _clipboardResolveTextPasteContext(context) {
  const target = context.replacementTarget;
  if (!target?.selectedDocuments) return context;
  return {
    ...context,
    replacementTarget: {
      ...target,
      documents: target.selectedDocuments,
      blocked: target.selectedDocuments.length !== target.requestedCount,
    },
  };
}

function _clipboardCanPasteTextToContext(context) {
  return Boolean(canvas?.ready && canvas.scene && _clipboardCanUseCanvasText() &&
    !context.replacementTarget?.blocked && _clipboardCanPasteToContext(context, {requireCreateStrategy: false}));
}

async function _clipboardHandleTextInput(textInput, options = {}) {
  const text = _clipboardNormalizePastedText(textInput?.text);
  if (!text) return false;
  if (!canvas?.ready || !canvas.scene) return false;
  const context = _clipboardResolveTextPasteContext(options.context || _clipboardResolvePasteContext(options.contextOptions));
  _clipboardLog("debug", "Handling pasted text", {
    textLength: text.length,
    context: _clipboardDescribePasteContext(context),
  });
  if (!_clipboardCanPasteTextToContext(context)) {
    _clipboardLog("info", "Skipping pasted text because the current context is not eligible", {
      context: _clipboardDescribePasteContext(context),
    });
    return false;
  }

  try {
    if (context.replacementTarget?.documents?.length) {
      _clipboardLog("info", "Applying pasted text to controlled placeables", {
        replacementTarget: _clipboardDescribeReplacementTarget(context.replacementTarget),
        textLength: text.length,
      });
      context.replacementTarget.documents.forEach(_clipboardCheckTextDestination);
      for (const document of context.replacementTarget.documents) {
        if (context.replacementTarget.documentName === "Note") {
          await _clipboardAppendTextToSceneNote(document, text);
        } else {
          await _clipboardEnsurePlaceableTextNote(document, text, context.mousePos);
        }
      }
      return true;
    }

    _clipboardLog("info", "Creating a standalone text note from pasted text", {
      textLength: text.length,
      mousePos: context.mousePos,
    });
    _clipboardRequireJournalCreation();
    _clipboardRequireNoteCreation();
    return await _clipboardCreateStandaloneTextNote(text, context);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: "text",
    });
  }
}

module.exports = {
  _clipboardResolveTextPasteContext,
  _clipboardCanPasteTextToContext,
  _clipboardHandleTextInput,
};
