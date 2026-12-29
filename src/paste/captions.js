const {resolveRegistration} = require("../ui/target-registry");
const {_clipboardGetTransferFile, _clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardIsManifestMimeType, _clipboardNormalizeMimeType} = require("../media");
const {_clipboardCanUseCanvasMedia, explainPasteRule} = require("../settings");
const {_clipboardExecutePasteWorkflow, _clipboardHasPasteConflict} = require("./workflow-runner");
const {bounded, check, limits, refuse} = require("../storage/budgets");
const {readBytes} = require("../storage/media-response");

function sidecar(file) {
  const type = _clipboardNormalizeMimeType(file?.type);
  const ext = file?.name?.match(/\.([^.]+)$/)?.[1].toLowerCase();
  if (/^(m3u8?|pls|mpd|rss|atom|opml|asx|xspf|f4m)$/.test(ext)) return "manifest";
  if (type === "text/vtt") return "vtt";
  if (/\/(?:x-)?(?:subrip|srt)$/.test(type)) return "srt";
  if (ext === "cue" || /\/(?:x-)?cue(?:-sheet)?$/.test(type)) return "cue";
  if (_clipboardIsManifestMimeType(type)) return "manifest";
  if (["", "text/plain", "application/octet-stream"].includes(type) && ["vtt", "srt", "txt"].includes(ext)) return ext;
  return null;
}

function hasSidecar(transfer) {
  return Array.from(transfer?.types || []).some(_clipboardIsManifestMimeType) ||
    Array.from(transfer?.files || []).some(file => sidecar(file) && sidecar(file) !== "txt");
}

function timestamp(time) {
  const match = /^(?:(\d{2,4}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(time);
  if (!match) refuse("Check the caption timestamps or export plain WebVTT.");
  return ((Number(match[1] || 0) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1000 + Number(match[4]);
}

// Accept a bounded plain-text subset. No markup, styles or fetchable references
// are passed to a player. Overlap is allowed for simultaneous speakers.
function parseCaptions(source, kind) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!text || /[\p{Cc}]/u.test(text.replace(/[\t\n]/g, "")) ||
      /^(?:#EXTM3U|\[playlist\]|<\?xml|<MPD\b|<rss\b|<feed\b)/i.test(text)) refuse("Choose a plain transcript or caption file.");
  if (kind === "txt") return {transcript: text, cues: []};
  const blocks = text.split(/\n[ \t]*\n+/);
  if (kind === "vtt" && !/^WEBVTT(?:[ \t][^\n]*)?$/.test(blocks.shift())) refuse("Expected a WebVTT header.");
  check(blocks.length, 2000, "caption count");
  const cues = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    if (!lines[0].includes("-->")) lines.shift();
    const timing = /^(\S+)\s+-->\s+(\S+)$/.exec(lines.shift() || "");
    const body = lines.join("\n").trim();
    if (!timing || !body || /[<>]/.test(body)) refuse("Export plain captions with one time range per cue.");
    const start = timestamp(timing[1]), end = timestamp(timing[2]);
    if (end <= start || start < (cues.at(-1)?.start || 0)) refuse("Check caption order and duration.");
    cues.push({start, end, text: body});
  }
  if (!cues.length) refuse("No caption cues found.");
  return {cues, transcript: cues.map(cue => cue.text).join("\n")};
}

function trackInfo(entry) {
  const info = entry.track();
  if (info?.canStore !== true || typeof info.clipId !== "string" || !info.clipId.trim() ||
      !Number.isSafeInteger(info.durationMs) || info.durationMs <= 0 ||
      typeof info.language !== "string" || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(info.language)) return null;
  return {clipId: info.clipId, language: info.language, durationMs: info.durationMs};
}

function showTranscript(owner, transcript) {
  const dialog = owner.createElement("dialog");
  dialog.className = "pe-paste-rules";
  dialog.setAttribute("aria-label", "Review transcript");
  dialog.innerHTML = '<h2>Review transcript</h2><p>Copy this text locally. The video and its tracks stay unchanged.</p>' +
    '<textarea aria-label="Transcript" rows="10" readonly></textarea><button type="button">Close</button>';
  dialog.querySelector("textarea").value = transcript;
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  owner.body.append(dialog);
  dialog.showModal();
  dialog.querySelector("textarea").select();
}

async function review(file, kind, owner, entry) {
  const {target, artFieldTarget: art} = owner;
  const original = target.value ?? target.innerHTML;
  const track = entry && trackInfo(entry);
  const current = () => {
    if (!target.isConnected || !_clipboardCanUseCanvasMedia() || (target.value ?? target.innerHTML) !== original ||
        explainPasteRule("field", "video").action === "native") return false;
    if (entry) return resolveRegistration(target, "captions") === entry && entry.canEdit() === true &&
      JSON.stringify(trackInfo(entry)) === JSON.stringify(track);
    const fields = require("../field-targets");
    return fields._clipboardIsCurrentFieldTarget(art, fields._clipboardGetFocusedArtFieldTarget) &&
      art.document.canUserModify?.(game.user, "update") === true;
  };
  let applied = false;
  try {
    if (!current()) return false;
    if (kind === "cue") refuse("A CUE sheet is not a recording. Export a transcript or WebVTT captions locally.");
    check(file.size, Math.min(256 * 1024, limits().memory / 8), "caption bytes");
    const bytes = await bounded(() => readBytes(file));
    let text;
    try { text = new TextDecoder("utf-8", {fatal: true}).decode(bytes); }
    catch { refuse("Export captions as UTF-8 text."); }
    const {cues, transcript} = parseCaptions(text, kind);
    if (!current()) return false;
    if (!track || !cues.length) {
      showTranscript(target.ownerDocument, transcript);
      return false;
    }
    if (cues.some(cue => cue.end > track.durationMs)) refuse("A cue exceeds the selected clip duration.");
    const meta = {kind: "captions", ...track, count: cues.length, size: file.size};
    if (await entry.preview({...meta, transcript}) !== true || !current()) return false;
    applied = await entry.apply({...meta, cues}) !== false;
    return applied;
  } finally {
    if (entry && !applied) await entry.cancel();
  }
}

function handleSidecar(event, owner) {
  const data = event.clipboardData;
  const items = Array.from(data?.items || []).filter(item => item.kind === "file");
  const file = data?.files?.[0] || _clipboardGetTransferFile(items[0]);
  const kind = sidecar(file);
  const blocked = hasSidecar(data) || Boolean(kind && kind !== "txt");
  if (!kind || kind === "manifest" || Math.max(data?.files?.length || 0, items.length) !== 1 ||
      ["text/plain", "text/uri-list", "text/html"].some(type => _clipboardReadDataTransferText(data, type, null) !== "") ||
      _clipboardHasPasteConflict({respectCopiedObjects: false})) return blocked;
  const entry = owner.registered && resolveRegistration(owner.target, "captions", {offer: true});
  const art = owner.artFieldTarget;
  if (!entry && !(art?.documentName === "JournalEntryPage" && art.pickerType === "video")) return blocked;
  if (!_clipboardCanUseCanvasMedia() || explainPasteRule("field", "video").action === "native") return true;
  event.preventDefault();
  event.stopPropagation();
  void _clipboardExecutePasteWorkflow(() => review(file, kind, owner, entry), {respectCopiedObjects: false, privateChat: true});
  return true;
}

module.exports = {handleSidecar, hasSidecar, parseCaptions};
