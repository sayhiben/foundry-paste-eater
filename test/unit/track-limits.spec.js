import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {loadRuntime} from "./runtime-env.js";

const require = createRequire(import.meta.url);

function apng(type = "image/apng", frames = 2) {
  const header = Buffer.alloc(53);
  header.set(Buffer.from("89504e470d0a1a0a0000000d49484452", "hex"));
  header.writeUInt32BE(2, 16);
  header.writeUInt32BE(3, 20);
  header.writeUInt32BE(8, 33);
  header.write("acTL", 37);
  header.writeUInt32BE(frames, 41);
  return new Blob([header], {type});
}

// Remux the local VP9 fixture with uneven timestamps. For the transparency
// case include an extra, real VP9 alpha frame on every color packet.
async function vfr(alpha) {
  const {Input, WEBM, BufferSource, EncodedPacketSink, EncodedVideoPacketSource,
    Output, WebMOutputFormat, BufferTarget} = await import("mediabunny");
  const bytes = readFileSync("test/assets/test-video.webm");
  const input = new Input({formats: [WEBM], source: new BufferSource(bytes)});
  const [track] = await input.getTracks();
  const source = new EncodedVideoPacketSource("vp9");
  const target = new BufferTarget();
  const output = new Output({format: new WebMOutputFormat(), target});
  output.addVideoTrack(source);
  try {
    await output.start();
    let timestamp = 0;
    for await (const packet of new EncodedPacketSink(track).packets()) {
      const duration = timestamp ? 0.08 : 0.02;
      const frame = packet.clone({timestamp, duration, sideData: alpha ? {alpha: packet.data} : {}});
      await source.add(frame, {decoderConfig: await track.getDecoderConfig()});
      timestamp += duration;
    }
    await output.finalize();
    return new Uint8Array(target.buffer);
  } finally { input.dispose(); }
}

describe("ADM05 Track limits", () => {
  let env, checkTracks;
  const rules = rows => env.settingsValues.set("foundry-paste-eater.track-limits", JSON.stringify(rows));
  const sample = (name, type) => new File([readFileSync("test/assets/" + name)], name, {type});
  beforeEach(() => {
    env = loadRuntime();
    env.onceHandlers.init();
    ({checkTracks} = require("../../src/storage/track-limits"));
  });

  it("measures real VP9 and PCM tracks without playing or rewriting them", async () => {
    const video = sample("test-video.webm", "video/webm");
    const audio = sample("test-audio.wav", "audio/wav");
    const chat = {field: "chat"};
    rules([{field: "chat", format: "webm", height: 64, fps: 25, codecs: ["vp9"], seconds: 1},
      {format: "wav", sampleRate: 8000, channels: 1, bitrate: 128000}]);
    await checkTracks(video, chat);
    await checkTracks(audio, chat);
    rules([{field: "chat", fps: 24}]);
    await checkTracks(video, {field: "tile"});
    await expect(checkTracks(video, chat)).rejects.toThrow(/fps/);
    rules([{field: "chat", bitrate: 64000}]);
    await expect(checkTracks(audio, {field: "audio", also: "chat"})).rejects.toThrow(/bitrate/);
    rules([{codecs: ["opus"]}]);
    await expect(checkTracks(audio, chat)).rejects.toThrow(/codec/);
    expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
  });

  it("handles animation timing, event data and unverifiable files conservatively", async () => {
    const gif = sample("test-animated.gif", "image/gif");
    rules([{seconds: 0.001}]);
    await expect(checkTracks(gif, {})).rejects.toThrow(/seconds/);
    await checkTracks(new Blob(["MThd"], {type: "audio/midi"}), {});
    await expect(checkTracks(new Blob(["bad"], {type: "audio/wav"}), {})).rejects.toThrow(/Cannot verify/);
    rules([{watts: 120}]);
    await expect(checkTracks(gif, {})).rejects.toThrow(/JSON/);
  });

  it("checks the fastest frame and includes VP9 alpha bytes in bitrate", async () => {
    const opaque = new Blob([await vfr(false)], {type: "video/webm"});
    const transparent = new Blob([await vfr(true)], {type: "video/webm"});
    rules([{seconds: 1.94, bitrate: 2000, fps: 50}]);
    await checkTracks(opaque, {});
    await expect(checkTracks(transparent, {})).rejects.toThrow(/bitrate/);
    rules([{fps: 30}]);
    await expect(checkTracks(opaque, {})).rejects.toThrow(/fps/);
    await expect(checkTracks(new Blob([opaque], {type: "video/mp4"}), {})).rejects.toThrow(/Cannot verify/);
    await expect(checkTracks(new Blob([opaque], {type: "audio/webm"}), {})).rejects.toThrow(/Cannot verify/);
    env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify({memory: 3 * opaque.size + 10}));
    await expect(checkTracks(opaque, {})).rejects.toThrow(/Cannot verify/);
  });

  it("checks the shortest GIF delay even when the mean rate fits and applies the shared duration cap", async () => {
    const data = readFileSync("test/assets/test-animated.gif");
    const control = data.indexOf(Buffer.from([33, 249, 4]));
    data[control + 3] = 1;
    data.writeUInt16LE(2, control + 4);
    const gif = new Blob([data], {type: "image/gif"});
    const frames = [];
    require("../../src/paste/animated-gif").inspectGif(data, (ticks, alpha) => frames.push([ticks, alpha]));
    expect(frames).toEqual([[2, true], [20, false]]);
    rules([{fps: 10}]);
    await expect(checkTracks(gif, {})).rejects.toThrow(/fps/);
    rules([{fps: 50, seconds: 0.22}]);
    await checkTracks(gif, {});
    rules([]);
    env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify({seconds: 1}));
    data.writeUInt16LE(100, control + 4);
    await expect(checkTracks(new Blob([data], {type: "image/gif"}), {})).rejects.toThrow(/duration/);
  });

  it("reads one local animation frame at a time and releases the decoder", async () => {
    const close = vi.fn();
    vi.stubGlobal("ImageDecoder", class {
      tracks = {selectedTrack: {frameCount: 2}};
      decode() { return {image: {displayWidth: 2, displayHeight: 3, duration: 100000, close}}; }
      close() { close(); }
    });
    try {
      rules([{height: 3, fps: 10}]);
      await checkTracks(apng(), {});
      expect(close).toHaveBeenCalledTimes(3);
      rules([{format: "apng", fps: 9}]);
      await expect(checkTracks(apng("image/png"), {})).rejects.toThrow(/fps/);
      await expect(checkTracks(apng("image/png", 3), {})).rejects.toThrow(/Cannot verify/);
      await expect(checkTracks(apng("image/png", 2049), {})).rejects.toThrow(/animation frames/);
      await checkTracks(sample("test-token.png", "image/png"), {});
    } finally { vi.unstubAllGlobals(); }
  });

  it("closes a stalled animation decoder when its work budget expires", async () => {
    const close = vi.fn();
    vi.stubGlobal("ImageDecoder", class {
      tracks = {selectedTrack: {frameCount: 2}};
      decode() { return new Promise(() => {}); }
      close() { close(); }
    });
    try {
      rules([{seconds: 10}]);
      env.settingsValues.set("foundry-paste-eater.attachment-limits", JSON.stringify({timeoutMs: 100}));
      await expect(checkTracks(apng(), {})).rejects.toThrow(/timed out/);
      expect(close).toHaveBeenCalledOnce();
      expect(env.MockFilePicker.upload).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
});
