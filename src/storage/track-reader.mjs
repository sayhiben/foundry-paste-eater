import {Input, BufferSource, MP4, WEBM, OGG, WAVE, FLAC, MP3, ADTS, EncodedPacketSink} from "mediabunny";

// Restrict the demuxer to the expected standalone container. In particular,
// no playlists, URLs or other multi-resource formats can enter this path.
const formats = {mp4: MP4, webm: WEBM, ogg: OGG, opus: OGG, wav: WAVE, flac: FLAC, mpeg: MP3, aac: ADTS};

function peakRate(times, seconds, shortest) {
  // B-frames can arrive out of presentation order. A nominal frame duration
  // can also mask a burst of closer presentation timestamps in a VFR clip.
  times.sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) {
    const gap = times[i] - times[i - 1];
    if (gap > 0) shortest = Math.min(shortest, gap);
  }
  // Avoid failing an exact 25 fps cap on a 0.03999999999999998 second gap.
  return Number(Math.max(times.length / seconds, 1 / shortest).toPrecision(10));
}

// Read packet metadata locally. Never create an output, play a track or send
// the file to a provider. Abort parsing if the caller's work budget expires.
export async function readTracks(bytes, signal, format, memory) {
  signal.throwIfAborted();
  if (!Object.hasOwn(formats, format)) throw new Error("Unsupported container.");
  const input = new Input({formats: [formats[format]], source: new BufferSource(bytes)});
  const dispose = () => input.dispose();
  signal.addEventListener("abort", dispose, {once: true});
  try {
    const tracks = await input.getTracks();
    if (!tracks.length || tracks.length > 16) throw new Error("Unsupported track count.");
    const result = [];
    let packets = 0;
    for (const track of tracks) {
      const video = track.isVideoTrack();
      if (!video && !track.isAudioTrack()) throw new Error("Unsupported track.");
      const codec = await track.getCodec();
      let size = 0, first = Infinity, end = -Infinity, shortest = Infinity, alphaBytes = 0;
      const times = [];
      for await (const packet of new EncodedPacketSink(track).packets(undefined, undefined, {metadataOnly: true})) {
        // Bound work across all tracks. Yield periodically so a metadata-only
        // iterator over memory cannot starve the cancellation timer.
        if (++packets > 500000) throw new Error("Packet budget exceeded.");
        if (packets % 1024 === 0) await new Promise(resolve => globalThis.setTimeout(resolve, 0));
        signal.throwIfAborted();
        if (video) {
          if ((times.length + 1) * 32 > memory) throw new Error("Timing budget exceeded.");
          times.push(packet.timestamp);
          alphaBytes += packet.sideData.alphaByteLength || 0;
        }
        size += packet.byteLength;
        first = Math.min(first, packet.timestamp);
        end = Math.max(end, packet.timestamp + packet.duration);
        if (packet.duration > 0) shortest = Math.min(shortest, packet.duration);
      }
      const seconds = Number((end - first).toPrecision(12));
      if (!codec || !Number.isFinite(seconds) || seconds <= 0 || !size || !Number.isFinite(shortest)) {
        throw new Error("Unknown track.");
      }
      const details = video ? {
        width: await track.getDisplayWidth(), height: await track.getDisplayHeight(),
        codedWidth: await track.getCodedWidth(), codedHeight: await track.getCodedHeight(),
        rotation: await track.getRotation(), alpha: alphaBytes > 0 || await track.canBeTransparent(),
        fps: peakRate(times, seconds, shortest),
      } : {channels: await track.getNumberOfChannels(), sampleRate: await track.getSampleRate()};
      result.push({codec, seconds, bitrate: Math.ceil((size + alphaBytes) * 8 / seconds), first, end, ...details});
    }
    return result;
  } finally {
    signal.removeEventListener("abort", dispose);
    dispose();
  }
}
