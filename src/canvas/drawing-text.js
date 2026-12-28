const {
  _clipboardHasTypedFile, _clipboardExtractTextInputFromDataTransfer, _clipboardReadDataTransferText,
} = require("../clipboard");
const {_clipboardCanUseCanvasText} = require("../settings");
const {_clipboardCanUserModifyDocument} = require("./eligibility");
const {_clipboardGetControlledPlaceables} = require("./selection");

// The canvas text tool edits a pending string, with no DOM selection. Only
// recognize the running Foundry editor, never a hover or the tool by itself.
function currentDrawing() {
  if (!canvas.ready || canvas.scene?.isView === false || canvas.activeLayer !== canvas.drawings ||
      !_clipboardCanUseCanvasText()) return null;
  const selected = _clipboardGetControlledPlaceables(canvas.drawings);
  if (selected.length !== 1) return null;
  const drawing = selected[0];
  const doc = drawing.document;
  if (!drawing.controlled || drawing.destroyed || !doc?.id || doc.locked ||
      doc.parent !== canvas.scene || canvas.scene.drawings?.get(doc.id) !== doc ||
      (canvas.level && doc.includedInLevel?.(canvas.level.id) === false) ||
      !_clipboardCanUserModifyDocument(doc)) return null;
  return drawing;
}

function drawingTextPaste(event) {
  const drawing = currentDrawing();
  if (!drawing || _clipboardHasTypedFile(event.clipboardData)) return;
  const listener = drawing._onkeydown;
  const original = drawing._pendingText;
  if (typeof listener !== "function" || typeof original !== "string" || !drawing.renderFlags?.set) {
    if (game.activeTool === "text") ui.notifications.info("Open this Drawing’s Text tab to paste into its label.");
    return;
  }
  // Apply the same local path and file-manager guards as a text Note, then
  // retain literal plain text, including its trailing whitespace and newlines.
  if (!_clipboardExtractTextInputFromDataTransfer(event.clipboardData)) return;
  const text = _clipboardReadDataTransferText(event.clipboardData, "text/plain").replace(/\r\n?/g, "\n");
  if (!text || typeof globalThis.Dialog !== "function") return;
  event.preventDefault();
  event.stopPropagation();

  const level = canvas.level;
  const field = root => root.querySelector("textarea");
  new globalThis.Dialog({
    title: "Edit Drawing text",
    content: '<p>Review the label. Finish editing on the canvas to save it.</p>' +
      '<textarea rows="5" aria-label="Drawing text" autofocus></textarea>',
    render: root => {
      const editor = field(root);
      editor.value = original;
      editor.focus();
      editor.setSelectionRange(original.length, original.length);
      // When supported, insertText gives the native editor one Undo step.
      if (!document.execCommand?.("insertText", false, text)) editor.value = original + text;
    },
    buttons: {
      apply: {
        label: "Use label",
        callback: root => {
          if (currentDrawing() !== drawing || canvas.level !== level ||
              drawing._onkeydown !== listener || drawing._pendingText !== original) {
            ui.notifications.warn("Drawing edit changed. Paste again in the active label.");
            return;
          }
          // Foundry owns the eventual save when the user releases the Drawing.
          drawing._pendingText = field(root).value;
          drawing.renderFlags.set({refreshText: true});
        },
      },
      cancel: {label: "Cancel"},
    },
  }, {jQuery: false, focus: false}).render(true);
}

module.exports = {drawingTextPaste};
