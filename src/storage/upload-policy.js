const {effectiveRule, parseProfile, roles} = require("../settings/upload-rules");
const {_clipboardGetSetting} = require("../settings/schema");
const {_clipboardGetFileExtension, _clipboardNormalizeMimeType, _clipboardNormalizeSvgBlobForUpload} = require("../media");
const {check, checkOutput, refuse} = require("./budgets");
const {readBytes, canonicalType} = require("./media-response");
const {rasterHeader} = require("./preflight");

const approvals = new WeakMap();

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
  return JSON.stringify([_clipboardGetSetting("upload-rules"), _clipboardGetSetting("attachment-limits"),
    _clipboardGetSetting("image-location"), _clipboardGetSetting("image-location-source"),
    _clipboardGetSetting("image-location-bucket"), _clipboardGetSetting("upload-path-organization"),
    game.user.id, game.user.role, destination.source, destination.bucket, destination.target]);
}

function checkResult(file, rule) {
  check(file.size, rule.output, "effective output bytes");
  const format = _clipboardGetFileExtension(file).replace(/^jpg$/, "jpeg");
  if (rule.codecs && !rule.codecs.includes(format)) refuse("This output format is not permitted by the upload rules.");
}

async function fitImage(blob, rule) {
  if (rule.stripMetadata || rule.attribution || rule.minGrid) refuse("This rule needs a compatible local image processor.");
  const bytes = await readBytes(blob);
  let size;
  try { size = rasterHeader(bytes, blob.type); } catch { refuse("Cannot check image bounds for this format."); }
  const [w, h] = size;
  if (w < (rule.minWidth || 1) || h < (rule.minHeight || 1) || Math.max(w, h) > rule.edge ||
      w * h > rule.pixels) refuse("The image cannot meet the upload dimensions.");
  return blob;
}

async function prepareUpload(blob, destination, context) {
  const profile = parseProfile();
  if (!profile.rules.length && !Object.keys(profile.host).length) return blob;
  const stamp = signature(destination);
  const original = context.original || blob;
  const input = fileContext(blob, destination, context);
  const source = fileContext(original, destination, context);
  input.originalMime = source.mime;
  input.originalFormat = source.format;
  const {rule, matches} = effectiveRule(profile, input);
  if (context.optional && rule.mode === "review") return null;
  if (rule.mode === "deny") refuse("The upload rules do not allow this file or destination.");
  if (rule.keepOriginal && source.format !== input.format) refuse("This rule requires the original format.");
  check(original.size, rule.source, "effective source bytes");
  let output = blob;
  const rows = [profile.host, ...matches.map(index => profile.rules[index - 1])];
  const sizing = rows.some(row => row.edge || row.pixels || row.minWidth || row.minHeight || row.minGrid);
  if (input.family === "image" && (sizing || rule.stripMetadata || rule.attribution)) {
    output = await fitImage(blob, rule);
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
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: {title: "Review upload"},
      content: "<p>Upload this " + input.family + " to " + target + "? " +
        original.size + " bytes in, " + output.size + " bytes out.</p>",
      yes: {label: "Upload"}, no: {label: "Cancel", default: true}, rejectClose: false,
    });
    if (confirmed !== true) refuse("Upload canceled. No file was written.");
  }
  if (signature(destination) !== stamp) refuse("Upload rules changed. Paste again.");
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
  const approval = approvals.get(blob);
  if (!approval) {
    const profile = parseProfile();
    if (!profile.rules.length && !Object.keys(profile.host).length) return;
  }
  if (!approval || approval.stamp !== signature(destination)) refuse("Upload rules changed. Paste again.");
  checkResult(file, approval.rule);
}

module.exports = {prepareUpload, checkPrepared, finalUploadBlob, artContext};
