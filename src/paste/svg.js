const {_clipboardNormalizeMimeType, _clipboardNormalizeSvgBlobForUpload, _clipboardRasterizeImageBlob} = require("../media");
const {allowsOutput, svgError, svgMode} = require("../storage/svg");
const {verifyLocalFile} = require("../storage/media-response");

function chooseSvgOutput() {
  const focus = document.activeElement;
  return new Promise(resolve => {
    const buttons = {};
    if (allowsOutput("svg")) buttons.svg = {label: "Keep SVG", callback: () => resolve("svg")};
    if (allowsOutput("png")) buttons.png = {label: "Transparent PNG", callback: () => resolve("png")};
    buttons.cancel = {label: "Cancel", callback: () => resolve(null)};
    new globalThis.Dialog({
      title: "Choose SVG upload format",
      content: "<p>Keep the scalable artwork or make a PNG at its original size. Only the chosen file will be uploaded.</p>",
      buttons,
      default: "cancel",
      close: () => resolve(null),
    }, {classes: ["foundry-paste-eater-svg-dialog"], width: 520}).render(true);
  }).finally(() => focus?.isConnected && focus.focus({preventScroll: true}));
}

async function prepareVisualFile(file, {allowPrompt = true} = {}) {
  const blob = await require("./photo").photoOrOriginal(file, allowPrompt);
  if (!blob) return null;
  if (_clipboardNormalizeMimeType(blob.type) !== "image/svg+xml") return blob;
  const mode = svgMode();
  // Settings can change while the file is being verified.
  if (mode === "ask" && !allowPrompt) return null;
  const output = mode === "ask" ? await chooseSvgOutput() : mode;
  if (output === null) return null;
  if (!["svg", "png"].includes(output) || !allowsOutput(output) || mode !== svgMode()) {
    throw svgError("The chosen SVG output is unavailable. Check the world setting or export a PNG.");
  }
  if (output === "svg") return blob;
  const normalized = await _clipboardNormalizeSvgBlobForUpload(blob);
  const png = await _clipboardRasterizeImageBlob(normalized, {boundedSvg: true});
  return verifyLocalFile(png);
}

module.exports = {prepareVisualFile};
