const {CLIPBOARD_IMAGE_FILE_PICKER: Picker} = require("../constants");
const {_clipboardGetTransferFile} = require("../transfer-text");
const {_clipboardHasCoreFileUploadPermissions} = require("../storage/permissions");
const {pickerKind, preparePickerFile} = require("../storage/picker-files");
const {artifactKind, writeArtifact} = require("../storage/artifacts");
const {chooseOneFile} = require("../paste/file-choice");
const {_clipboardHasPasteConflict, _clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");

const {explainPasteRule} = require("../settings/paste-rules");
const {_clipboardGetMediaKind} = require("../media");
const grids = new WeakMap();

function directory(app) {
  if (!app?.rendered || !app.canUpload || app.options?.allowUpload === false || app.type === "folder" ||
      !_clipboardHasCoreFileUploadPermissions() || !Array.isArray(app.extensions)) return null;
  const form = app.element?.elements;
  const source = app.activeSource;
  const bucket = app.source?.bucket || "";
  if (!["data", "s3"].includes(source) || typeof app.target !== "string" ||
      (source === "s3" && (!bucket || form?.bucket?.value !== bucket)) ||
      !form?.upload || form.upload.disabled || !form.file || app.result?.target !== app.target) return null;
  let target;
  try {
    target = decodeURIComponent(app.target);
  } catch {
    return null;
  }
  if (target !== form.target?.value || (!target && source === "data") ||
      /(^|\/)\.{1,2}(\/|$)|[\\:\p{Cc}]|%[0-9a-f]{2}/iu.test(target)) return null;
  return {source, bucket, target};
}

function bindFilePicker(app) {
  if (!(app instanceof Picker)) return;
  const grid = app.element?.querySelector?.("[data-files]");
  if (!grid || !directory(app)) return;
  grids.set(grid, app);
  grid.tabIndex = 0;
  grid.setAttribute("aria-label", "Files. Paste a file here to upload to this folder.");
  grid.title = "Paste a file here to upload to this folder";
}

function resolveFilePicker(grid) {
  const app = grids.get(grid);
  const location = directory(app);
  if (!location || !app.element.contains(grid)) return null;
  const selection = app.element.elements.file.value;
  const {type, result} = app;
  // Re-resolve the actual browser destination after choices, decoding and
  // upload. Never read a destination from editable text or use a fallback.
  const current = () => {
    const next = directory(app);
    return grid.isConnected && app.element.contains(grid) && app.result === result && app.type === type &&
      next?.source === location.source && next.target === location.target && next.bucket === location.bucket &&
      app.element.elements.file.value === selection;
  };
  return {app, grid, location, current};
}

function pastePickerFile(event, {app, grid, location, current}) {
  const options = {respectCopiedObjects: false};
  if (_clipboardHasPasteConflict(options)) return;
  const transfer = event.clipboardData;
  const files = Array.from(transfer?.files || []);
  const items = Array.from(transfer?.items || []).filter(item => item.kind === "file");
  for (const item of items.slice(files.length)) files.push(_clipboardGetTransferFile(item));
  if (!files.length) return;
  const choices = files.map(blob => {
    const kind = pickerKind(blob, app);
    const media = kind === "media" ? _clipboardGetMediaKind({blob, filename: blob.name}) : kind?.toLowerCase();
    return {input: {blob}, kind, native: explainPasteRule("picker", media).action === "native"};
  });
  if (choices.every(choice => choice.native)) return;
  event.preventDefault();
  event.stopPropagation();
  return _clipboardExecutePasteWorkflow(async () => {
    // A navigation request can be in flight while the old grid is still visible.
    let moved = false;
    const invalidate = () => { moved = true; };
    const form = app.element;
    form.addEventListener("click", invalidate, true);
    form.addEventListener("input", invalidate, true);
    let uploaded = false;
    try {
      const choice = await chooseOneFile(choices, choices.filter(c => c.kind && !c.native), grid.ownerDocument);
      if (!choice || moved || !current()) return false;
      const file = await preparePickerFile(choice.input.blob, choice.kind, location);
      if (!file || moved || !current() || pickerKind(file, app) !== choice.kind) return false;

      const {source, target, bucket} = location;
      const response = await writeArtifact(file, location, artifactKind(file),
        () => Picker.upload(source, target, file, bucket ? {bucket} : {}, {notify: false}));
      if (!response?.path || response.error) throw new Error();
      uploaded = true;
      if (moved || !current()) {
        ui.notifications.warn("File uploaded to the original folder. Reopen that folder to select it.");
        return false;
      }
      app.request = response.path;
      await app.browse(target);
      const row = Array.from(app.element.querySelectorAll("[data-file]")).find(node => node.dataset.path === response.path);
      row?.classList.add("picked");
      return true;
    } catch (error) {
      if (error?.clipboardBudget) throw error;
      ui.notifications.warn(uploaded ? "File uploaded. Reopen the original folder to select it." :
        "Could not upload this file. Check the folder, file contents, picker type and permissions.");
      return false;
    } finally {
      form.removeEventListener("click", invalidate, true);
      form.removeEventListener("input", invalidate, true);
    }
  }, options);
}

module.exports = {bindFilePicker, resolveFilePicker, pastePickerFile};
