const {effectiveRule, parseProfile, roles} = require("../settings/upload-rules");
const {_clipboardGetSetting} = require("../settings/schema");
const {_clipboardGetFileExtension, _clipboardNormalizeMimeType, _clipboardNormalizeSvgBlobForUpload} = require("../media");
const {check, checkOutput, refuse} = require("./budgets");
const {canonicalType} = require("./media-response");
const {optimizeImage} = require("./optimize");

const {withDialogFocus} = require("../ui/dialog-focus");

const approvals = new WeakMap();
const stamps = new WeakMap();

function artContext(target) {
  const {fieldName, documentName, document: doc} = target;
  if (fieldName === "avatar") return {field: "avatar"};
  if (documentName === "Actor" && fieldName === "img") return {field: "portrait"};
  if (["Card", "Cards"].includes(documentName)) return {field: "card"};
  if (documentName === "JournalEntryPage") return {field: "handout"};
  if (documentName === "Tile") return {field: "tile"};
  if (["Scene", "Level"].includes(documentName)) {
    const scene = documentName === "Scene" ? doc : doc.parent;
    const size = scene?.grid?.size;
    const transform = (target.level || doc)?.textures;
    const aligned = !transform || ((!transform.fit || transform.fit === "fill") &&
      (transform.scaleX ?? 1) === 1 && (transform.scaleY ?? 1) === 1 && !transform.rotation);
    const grid = aligned && scene?.grid?.type === 1 && size > 0 && scene.width && scene.height
      ? {columns: scene.width / size, rows: scene.height / size} : null;
    return {field: "map", grid};
  }
  if (["texture.src", "prototypeToken.texture.src"].includes(fieldName)) return {field: "token"};
  return {field: fieldName === "img" || /icon|ring|marker/i.test(fieldName) ? "icon" : "art"};
}

function fileContext(blob, destination, context) {
  const mime = canonicalType(blob.type) || _clipboardNormalizeMimeType(blob.type);
  const format = _clipboardGetFileExtension(blob).replace(/^jpg$/, "jpeg");
  const family = context.family || (["basis", "ktx2"].includes(format) ? "texture" :
    format === "pdf" ? "pdf" : mime.split("/")[0]);
  return {...context, family, format, mime, destination: destination.source, user: game.user.id,
    role: roles.find(key => CONST.USER_ROLES[key] === game.user.role) || (game.user.isGM ? "GAMEMASTER" : "PLAYER")};
}

function signature(destination) {
  return JSON.stringify([_clipboardGetSetting("upload-rules"), _clipboardGetSetting("attachment-limits"), _clipboardGetSetting("track-limits"),
    _clipboardGetSetting("host-policy"), _clipboardGetSetting("image-location"), _clipboardGetSetting("image-location-source"),
    _clipboardGetSetting("image-location-bucket"), _clipboardGetSetting("upload-path-organization"),
    game.user.id, game.user.role, destination.source, destination.bucket, destination.target]);
}

function checkResult(file, rule) {
  check(file.size, rule.output, "effective output bytes");
  const format = _clipboardGetFileExtension(file).replace(/^jpg$/, "jpeg");
  if (rule.codecs && !rule.codecs.includes(format)) refuse("This output format is not permitted by the upload rules.");
}

// A derivative must satisfy both the original and encoded format policies.
// Carry the resolved input limits (including any earlier conversion) forward
// as a ceiling, then evaluate each possible encoder in its own MIME context.
function encodingRules(profile, input, rule, sourceSize) {
  if (!profile.rules.some(row => row.format || row.mime)) return null;
  const inherited = {host: {...rule, mode: undefined}, rules: profile.rules};
  const candidates = new Map();
  const encoders = ["webp", "png", "jpeg"];
  for (const format of new Set(rule.codecs ?? encoders)) {
    if (!encoders.includes(format)) continue;
    const mime = "image/" + format;
    const output = {...input, format, mime, originalMime: undefined, originalFormat: undefined};
    let candidate;
    try {
      candidate = effectiveRule(inherited, output).rule;
    } catch (error) {
      // A conflict between the source and this output need not block other codecs.
      if (!error.clipboardFileRejected) throw error;
      continue;
    }
    if (candidate.mode === "deny" || candidate.keepOriginal || sourceSize > candidate.source ||
        (candidate.codecs && !candidate.codecs.includes(format)) ||
        (rule.attribution && candidate.attribution !== rule.attribution)) continue;
    if (candidate.mode !== "review") candidate.mode = rule.mode;
    candidates.set(mime, {...candidate, codecs: [format]});
  }
  return candidates;
}

async function prepareUpload(blob, destination, context) {
  const stamp = signature(destination);
  await require("./track-limits").checkTracks(blob, context);
  if (signature(destination) !== stamp) refuse("Upload rules changed. Paste again.");
  const profile = parseProfile();
  if (!profile.rules.length && !Object.keys(profile.host).length) {
    await require("./artifacts").approveStorage(blob, context);
    if (stamp !== signature(destination)) refuse("Upload rules changed. Paste again.");
    stamps.set(blob, stamp);
    return blob;
  }
  const original = context.original || blob;
  const input = fileContext(blob, destination, context);
  const source = fileContext(original, destination, context);
  input.originalMime = source.mime;
  input.originalFormat = source.format;
  let {rule, matches} = effectiveRule(profile, input);
  if (context.optional && rule.mode === "review") return null;
  if (rule.mode === "deny") refuse("The upload rules do not allow this file or destination.");
  if (rule.keepOriginal && source.format !== input.format) refuse("This rule requires the original format.");
  if (rule.keepOriginal && require("./artifacts").artifactKind(blob) === "derivative") {
    refuse("This field requires an unchanged original. Choose Use full image.");
  }
  check(original.size, rule.source, "effective source bytes");
  let output = blob;
  const rows = [profile.host, ...matches.map(index => profile.rules[index - 1])];
  const sizing = rows.some(row => row.edge || row.pixels || row.minWidth || row.minHeight || row.minGrid);
  const conversion = rule.mode !== "retain" && (blob.size > rule.output ||
    (rule.codecs && !rule.codecs.includes(input.format)));
  if (input.family === "image" && (sizing || rule.stripMetadata || rule.attribution || conversion)) {
    if (!["png", "jpeg", "webp", "gif", "apng", "avif", "bmp"].includes(input.format)) {
      refuse("Cannot apply these image rules to this source. Export a compatible still.");
    }
    if (context.optional) return null;
    const candidates = encodingRules(profile, input, rule, Math.max(original.size, blob.size));
    output = await optimizeImage(blob, rule, {...input, candidates});
    if (output !== blob && candidates) {
      rule = candidates.get(canonicalType(output.type));
      if (!rule) refuse("The upload rules do not allow this encoded format.");
    }
    if (output !== blob) require("./artifacts").markDerivative(output);
  } else if (sizing && ["texture", "video"].includes(input.family)) {
    refuse("Cannot verify the requested dimensions on this format.");
  }
  if (!rule.keepOriginal && input.format === "svg") output = await _clipboardNormalizeSvgBlobForUpload(output);
  if (rule.keepOriginal && output !== blob) refuse("This field requires an unchanged original.");
  checkResult(output, rule);
  checkOutput(output);
  if (rule.mode === "review") {
    const target = input.also === "chat" ? "chat" : input.also && input.also !== input.field
      ? input.field + " and " + input.also : input.field;
    const confirmed = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
      render,
      window: {title: "Review upload"},
      content: "<p>Upload this " + input.family + " to " + target + "? " +
        original.size + " bytes in, " + output.size + " bytes out.</p>",
      yes: {label: "Upload"}, no: {label: "Cancel", default: true}, rejectClose: false,
    }));
    if (confirmed !== true) refuse("Upload canceled. No file was written.");
  }
  if (signature(destination) !== stamp) refuse("Upload rules changed. Paste again.");
  await require("./artifacts").approveStorage(output, context);
  if (stamp !== signature(destination)) refuse("Upload rules changed. Paste again.");
  approvals.set(output, {rule, stamp});
  return output;
}

// Approved files already have their final bytes. Unconfigured uploads retain
// the usual SVG dimension normalization, including direct File Picker writes.
function finalUploadBlob(blob) {
  return approvals.has(blob) ? blob : _clipboardNormalizeSvgBlobForUpload(blob);
}

// Bind approval to the exact prepared object through asynchronous folder
// creation. A changed rule, audience role or backend invalidates the write.
function checkPrepared(blob, file, destination) {
  require("./authority").transferApproval(blob, file);
  const approval = approvals.get(blob);
  if (!approval) {
    if (stamps.has(blob) && stamps.get(blob) !== signature(destination)) refuse("Upload rules changed. Paste again.");
    const profile = parseProfile();
    if (!profile.rules.length && !Object.keys(profile.host).length) return;
  }
  if (!approval || approval.stamp !== signature(destination)) refuse("Upload rules changed. Paste again.");
  checkResult(file, approval.rule);
}

module.exports = {prepareUpload, checkPrepared, finalUploadBlob, artContext};
