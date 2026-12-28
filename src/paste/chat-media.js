const {
  _clipboardDescribeImageInput,
  _clipboardLog,
  _clipboardSerializeError,
} = require("../diagnostics");
const {_clipboardResolveImageInputBlob} = require("../storage");
const {_clipboardCanUseChatMedia} = require("../settings");
const {_clipboardPostChatImage} = require("../chat");
const {
  _clipboardGetBlockedDirectMediaUrlError,
  _clipboardDescribeAttemptedMediaContent,
  _clipboardAnnotateWorkflowError,
} = require("./helpers");
const {_clipboardRunChatWorkflow} = require("./chat-audience");
const {_clipboardOpenChatUploadPicker} = require("./scene-tools");

async function _clipboardHandleChatImageBlob(blob, audience) {
  if (!blob) return false;
  if (!_clipboardCanUseChatMedia()) return false;
  try {
    return await _clipboardPostChatImage(blob, audience);
  } catch (error) {
    throw _clipboardAnnotateWorkflowError(error, {
      clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({blob}),
    });
  }
}

async function _clipboardHandleChatImageInput(imageInput, audience) {
  if (!_clipboardCanUseChatMedia()) return false;
  let blob;
  try {
    blob = await _clipboardResolveImageInputBlob(imageInput, {allowWebmAudio: true});
  } catch (error) {
    const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
    if (directMediaUrlFailure) {
      if (imageInput?.fallbackBlob) {
        _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for chat handling", {
          imageInput: _clipboardDescribeImageInput(imageInput),
          error: _clipboardSerializeError(error),
        });
        return _clipboardHandleChatImageBlob(imageInput.fallbackBlob, audience);
      }

      _clipboardLog("warn", "Direct media URL cannot be posted as chat media after download failed", {
        imageInput: _clipboardDescribeImageInput(imageInput),
        error: _clipboardSerializeError(error),
      });
      throw _clipboardAnnotateWorkflowError(directMediaUrlFailure, {
        clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({imageInput}),
      });
    }
    throw error;
  }
  if (!blob) return false;
  if (blob.type === "audio/webm") return require("./audio-workflows")._clipboardHandleChatAudioInput({blob}, audience);
  return _clipboardHandleChatImageBlob(blob, audience);
}

function _clipboardHandleChatUploadAction(target) {
  if (!_clipboardCanUseChatMedia()) return false;
  _clipboardLog("info", "Invoked chat Upload Media, PDF, or Audio action.");
  void _clipboardRunChatWorkflow(target, _clipboardOpenChatUploadPicker);
  return true;
}

module.exports = {
  _clipboardHandleChatImageBlob,
  _clipboardHandleChatImageInput,
  _clipboardHandleChatUploadAction,
};
