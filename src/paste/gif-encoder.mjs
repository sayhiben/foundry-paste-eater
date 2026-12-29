import {BufferTarget, Output, QUALITY_HIGH, VideoSample, VideoSampleSource, WebMOutputFormat, canEncodeVideo} from "mediabunny";

// WebCodecs timestamps come from decoded frames. Avoid real-time capture,
// which drops frames on slow clients and changes timing in background tabs.
export async function supportsGifVideo({width, height}) {
  return !!globalThis.ImageDecoder && !!globalThis.VideoEncoder &&
    !!globalThis.document.createElement("video").canPlayType('video/webm; codecs="vp9"') &&
    await globalThis.ImageDecoder.isTypeSupported("image/gif") &&
    await canEncodeVideo("vp9", {width, height, quality: QUALITY_HIGH});
}

export async function encodeGif(bytes, info, signal, maxBytes) {
  const target = new BufferTarget();
  let size = 0;
  target.on("write", ({end}) => { size = Math.max(size, end); });
  const output = new Output({format: new WebMOutputFormat(), target});
  const source = new VideoSampleSource({codec: "vp9", quality: QUALITY_HIGH, alpha: "keep"});
  output.addVideoTrack(source);
  const decoder = new globalThis.ImageDecoder({data: bytes, type: "image/gif", preferAnimation: true});
  const close = () => decoder.close();
  signal.addEventListener("abort", close, {once: true});
  try {
    await decoder.tracks.ready;
    if (decoder.tracks.selectedTrack?.frameCount !== info.frames) throw new Error("Incomplete animation.");
    await output.start();
    let timestamp = 0;
    for (let index = 0; index < info.frames; index++) {
      signal.throwIfAborted();
      const {image} = await decoder.decode({frameIndex: index});
      try {
        if (image.displayWidth !== info.width || image.displayHeight !== info.height) throw new Error("Invalid frame.");
        const duration = image.duration >= 20000 ? image.duration / 1e6 : 0.1;
        const sample = new VideoSample(image, {timestamp, duration});
        try {
          await source.add(sample);
        } finally {
          sample.close();
        }
        timestamp += duration;
      } finally {
        image.close();
      }
      if (size > maxBytes) throw new Error("Video too large.");
    }
    signal.throwIfAborted();
    await output.finalize();
    if (!target.buffer?.byteLength || target.buffer.byteLength > maxBytes) throw new Error("Invalid video.");
    return target.buffer;
  } finally {
    signal.removeEventListener("abort", close);
    close();
    if (output.state === "started") await output.cancel();
  }
}
