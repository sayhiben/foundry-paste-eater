// Walk GIF87a/89a blocks without decoding pixels or trusting frame delimiters
// inside compressed data. Duration covers a single pass in seconds.
function inspectGif(bytes, onFrame) {
  const size = bytes.length;
  if (size < 14 || !/^GIF8[79]a$/.test(String.fromCharCode(...bytes.subarray(0, 6)))) return null;
  const u16 = offset => bytes[offset] | bytes[offset + 1] << 8;
  const palette = packed => packed & 128 ? 6 << (packed & 7) : 0;
  const width = u16(6), height = u16(8);
  if (!width || !height) return null;
  let index = 13 + palette(bytes[10]);
  let frames = 0, ticks = 0, delay = 0, alpha = false;
  while (index < size) {
    const tag = bytes[index++];
    if (tag === 0x3b) return frames ? {width, height, frames, duration: ticks / 100} : null;
    if (tag === 0x21) {
      const extension = bytes[index++];
      if (extension === 0xf9) {
        if (bytes[index] !== 4 || bytes[index + 5] !== 0) return null;
        alpha = Boolean(bytes[index + 1] & 1);
        delay = u16(index + 2);
      }
    } else if (tag === 0x2c) {
      if (index + 9 >= size || !u16(index + 4) || !u16(index + 6) ||
          u16(index) + u16(index + 4) > width || u16(index + 2) + u16(index + 6) > height) return null;
      index += 9 + palette(bytes[index + 8]);
      if (bytes[index] < 2 || bytes[index++] > 8 || !bytes[index]) return null;
      frames++;
      // Browsers treat delays shorter than two centiseconds as 100 ms.
      const frameTicks = delay < 2 ? 10 : delay;
      ticks += frameTicks;
      onFrame?.(frameTicks, alpha);
      alpha = false;
      delay = 0;
    } else return null;
    while (index < size && bytes[index]) index += 1 + bytes[index];
    index++;
  }
  return null;
}

function chooseRendition(reason) {
  const buttons = [];
  if (!reason) buttons.push({action: "loop", label: "Looping WebM", callback: () => "loop"});
  buttons.push({action: "still", label: "Still PNG", callback: () => "still"},
    {action: "cancel", label: "Cancel", default: true, callback: () => null});
  const explanation = reason || "Make a silent looping video on this device or use the first frame. Video replacement affects only scene tokens.";
  return require("../ui/dialog-focus").withDialogFocus(render => foundry.applications.api.DialogV2.wait({
    render, window: {title: "Animated GIF"}, content: "<p>" + explanation + "</p>", buttons, rejectClose: false,
  }));
}

async function prepareGif(file, {field, video, target}) {
  const {bounded, limits, check, checkDimensions, checkDuration} = require("../storage/budgets");
  const {readBytes, verifyLocalFile} = require("../storage/media-response");
  const {markDerivative} = require("../storage/artifacts");
  await require("../storage/track-limits").checkTracks(file, {field});
  const rules = limits();
  check(file.size, rules.memory, "working memory bytes");
  const bytes = await bounded(() => readBytes(file));
  const info = inspectGif(bytes);
  // The common verifier has already checked the container and decode.
  // A single image follows the usual still-image and framing workflow.
  if (!info || info.frames === 1) return file;
  const {width, height, frames, duration} = info;
  checkDimensions(width, height, frames);
  checkDuration(duration);
  let reason;
  const webm = {blob: {type: "video/webm", name: "animation.webm"}, url: undefined};
  const maxBytes = Math.min(rules.output, rules.stored, Math.floor(rules.memory / 4));
  if (!video || !require("../storage/media-capabilities").compatibleFormat(webm, "video", target)) {
    reason = "This target needs a still image. Use the first frame or cancel.";
  } else if (duration > 60 || frames > 600 || Math.max(width, height) > 4096 ||
      width * height * frames > 64000000 || file.size * 2 + width * height * 32 > rules.memory / 2) {
    reason = "This animation is too large to convert locally. Use the first frame or cancel.";
  } else {
    const supported = await bounded(() => require("./gif-encoder.mjs").supportsGifVideo(info)).catch(() => false);
    if (!supported) reason = "This browser cannot make a looping WebM. Use the first frame or cancel.";
  }
  let choice = await chooseRendition(reason);
  if (!reason && choice === "loop") {
    try {
      const buffer = await bounded(signal => require("./gif-encoder.mjs").encodeGif(bytes, info, signal, maxBytes));
      const name = (file.name || "animation").replace(/\.gif$/i, "") + ".webm";
      return markDerivative(await verifyLocalFile(new File([buffer], name, {type: "video/webm"})));
    } catch {
      choice = await chooseRendition("Video conversion failed. Nothing was uploaded. Use the first frame or cancel.");
    }
  }
  return choice === "still" ? markDerivative(await require("../media")._clipboardConvertGifToStaticPng(file)) : null;
}

module.exports = {inspectGif, prepareGif};
