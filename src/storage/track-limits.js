const {limits, check, checkBatch, checkOutput, checkDuration, checkDimensions, bounded, refuse} = require("./budgets");
const {_clipboardGetSetting} = require("../settings/schema");
const {canonicalType, readBytes} = require("./media-response");
const {rasterHeader} = require("./preflight");

const caps = ["seconds", "width", "height", "fps", "bitrate", "sampleRate", "channels", "bytes"];
const fields = ["chat", "tile", "token", "audio", "art", "editor", "adapter", "picker", "handout", "portrait", "icon", "map"];
const unverified = "Cannot verify the configured track limits. Export a compatible file locally.";

function profile() {
  const raw = _clipboardGetSetting("track-limits") ?? "[]";
  if (raw.length <= 16384) {
    try {
      const rules = JSON.parse(raw);
      if (Array.isArray(rules) && rules.length <= 64 && rules.every(row => row && typeof row === "object" &&
          !Array.isArray(row) && Object.entries(row).every(([key, value]) => {
            if (key === "field") return fields.includes(value);
            if (key === "format") return typeof value === "string" && /^[a-z0-9-]+$/.test(value);
            if (key === "codecs") return Array.isArray(value) && value.length && value.every(c => typeof c === "string" && /^[\w-]+$/.test(c));
            return caps.includes(key) && Number.isFinite(value) && value > 0;
          }))) return rules;
    } catch { /* Refuse unknown policy instead of silently disabling checks. */ }
  }
  refuse("Check Audio, video and animation limits. Use the JSON examples in the guide.");
}

function checkTrack(track, rules) {
  if (track.codec !== "midi") checkDuration(track.seconds);
  for (const rule of rules) {
    if (rule.codecs && !rule.codecs.includes(track.codec)) refuse("This track codec is not allowed. Export a compatible file.");
    for (const key of caps) {
      if (rule[key] && Object.hasOwn(track, key)) check(track[key], rule[key], "track " + key);
    }
  }
}

async function inspectAnimation(bytes, type, rows, signal) {
  const [width, height, frames] = rasterHeader(bytes, type);
  if (frames === 1) return;
  checkDimensions(width, height, frames);
  check(frames, 2048, "animation frames");
  check(bytes.length * 3 + width * height * 8, limits().memory, "animation working memory");
  for (const row of rows) if (row.bytes) check(bytes.length, row.bytes, "track bytes");
  const codec = type === "image/png" || type === "image/apng" ? "apng" : "webp";
  const decoder = new globalThis.ImageDecoder({
    data: bytes, type: codec === "apng" ? "image/png" : type, preferAnimation: true,
  });
  const close = () => decoder.close();
  signal.addEventListener("abort", close, {once: true});
  try {
    await decoder.tracks.ready;
    if (decoder.tracks.selectedTrack?.frameCount !== frames) refuse(unverified);
    let micros = 0, fps = 0;
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted();
      const {image} = await decoder.decode({frameIndex: i});
      try {
        if (image.displayWidth !== width || image.displayHeight !== height ||
            !Number.isSafeInteger(image.duration) || image.duration <= 0) refuse(unverified);
        micros += image.duration;
        fps = Math.max(fps, 1e6 / image.duration);
        checkTrack({width, height, fps, seconds: micros / 1e6, codec}, rows);
      } finally { image.close(); }
    }
    const seconds = micros / 1e6;
    checkTrack({seconds, codec, bitrate: Math.ceil(bytes.length * 8 / seconds)}, rows);
  } finally {
    signal.removeEventListener("abort", close);
    if (!signal.aborted) close();
  }
}

async function checkTracks(blob, {field, also = null}) {
  const type = canonicalType(blob.type);
  if (!type || !/^(audio|video)\/|^image\/(gif|apng|webp|avif|png)$/.test(type)) return;
  const format = type.split("/")[1];
  const image = type.startsWith("image/");
  const rows = profile().filter(r => (!r.field || [field, also].includes(r.field)) &&
    (!r.format || r.format === format || (["png", "apng"].includes(format) && ["png", "apng"].includes(r.format))));
  // The common media verifier probes playback duration for video and
  // audio. Animations need their own single-pass measurement.
  if (!rows.length && !(image && limits().seconds)) return;
  checkBatch([blob]);
  checkOutput(blob);
  if (!image) for (const row of rows) if (row.bytes) check(blob.size, row.bytes, "track bytes");
  if (type === "audio/midi") return checkTrack({codec: "midi"}, rows);
  const memory = limits().memory;
  check(blob.size * 3, memory, "track inspection memory");
  try {
    await bounded(async signal => {
      const bytes = await readBytes(blob);
      if (signal.aborted) return;
      if (format === "gif") {
        let fps = 0, alpha = false;
        const info = require("../paste/animated-gif").inspectGif(bytes, (ticks, transparent) => {
          fps = Math.max(fps, 100 / ticks);
          alpha ||= transparent;
        });
        if (!info) refuse(unverified);
        checkDimensions(info.width, info.height, info.frames);
        if (info.frames > 1) checkTrack({codec: format, seconds: info.duration, width: info.width, height: info.height,
          alpha, fps, bytes: blob.size, bitrate: Math.ceil(blob.size * 8 / info.duration)}, rows);
        return;
      }
      if (image) return inspectAnimation(bytes, type, rows, signal);
      const tracks = await require("./track-reader.mjs").readTracks(bytes, signal, format, memory - bytes.length * 3);
      if (tracks.some(t => Object.hasOwn(t, "width")) !== type.startsWith("video/")) refuse(unverified);
      for (const track of tracks) {
        if (Object.hasOwn(track, "width")) {
          checkDimensions(track.width, track.height);
          checkDimensions(track.codedWidth, track.codedHeight);
          if (typeof track.alpha !== "boolean" || !Number.isFinite(track.rotation)) refuse(unverified);
        } else if (!(track.channels > 0 && track.sampleRate > 0)) refuse(unverified);
        checkTrack(track, rows);
      }
      const span = Number((Math.max(...tracks.map(t => t.end)) - Math.min(...tracks.map(t => t.first))).toPrecision(12));
      checkDuration(span);
      for (const row of rows) if (row.seconds) check(span, row.seconds, "presentation duration");
    });
  } catch (error) {
    if (error?.clipboardBudget) throw error;
    refuse(unverified);
  }
}

module.exports = {checkTracks};
