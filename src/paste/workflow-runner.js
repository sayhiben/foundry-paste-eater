const {
  _clipboardLog,
  _clipboardReportError,
} = require("../diagnostics");
const {_clipboardHasCopiedObjects} = require("../context");
const {_clipboardGetLocked, _clipboardSetLocked} = require("../state");
const {startUploads, finishUploads} = require("../storage/artifacts");

function _clipboardTokenizerOpen() {
  return game.modules.get("vtta-tokenizer")?.active &&
    require("../field-targets")._clipboardIterateApplicationInstances().some(app =>
      app.id === "tokenizer-control" && app.rendered !== false &&
      (app.element?.nodeType === 1 ? app.element : app.element?.[0])?.isConnected !== false);
}

function _clipboardHasPasteConflict({respectCopiedObjects = true} = {}) {
  if (respectCopiedObjects && _clipboardHasCopiedObjects()) {
    _clipboardLog("warn", "Priority given to Foundry copied objects.");
    return true;
  }

  if (_clipboardGetLocked()) {
    _clipboardLog("info", "Skipping paste because the module is already handling another paste.");
    return true;
  }

  if (_clipboardTokenizerOpen()) {
    _clipboardLog("info", "Skipping paste because VTTA Tokenizer is active.");
    return true;
  }

  return false;
}

async function _clipboardExecutePasteWorkflow(workflow, options = {}) {
  const {notifyError = true, respectCopiedObjects = true} = options;
  if (_clipboardHasPasteConflict({respectCopiedObjects})) return false;

  _clipboardSetLocked(true);
  startUploads();
  let completed = false;
  _clipboardLog("debug", "Starting paste workflow", {options});
  try {
    const result = await workflow();
    completed = result !== false && result !== null;
    _clipboardLog("debug", "Finished paste workflow", {options, result});
    return result;
  } catch (error) {
    // A rejected attachment needs one local instruction, never a GM relay.
    if (error?.clipboardFileRejected) {
      if (notifyError) ui.notifications.warn(error.message);
      return false;
    }
    _clipboardReportError(error, {
      operation: "execute-paste-workflow",
      details: {options},
      privateChat: options.privateChat,
      notifyLocal: notifyError,
      logMessage: "Failed to handle media input",
    });
    return false;
  } finally {
    _clipboardSetLocked(false);
    finishUploads(completed);
  }
}

module.exports = {
  _clipboardTokenizerOpen,
  _clipboardHasPasteConflict,
  _clipboardExecutePasteWorkflow,
};
