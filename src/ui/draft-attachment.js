const {CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT} = require("../constants");
const {captureDraft, sendDraftAttachment} = require("../paste/draft-attachment");
const {fileChoice, compatible} = require("../paste/file-choice");
const {_clipboardGetTransferFile} = require("../clipboard");
const {protectedTransferLink} = require("../storage/link-policy");
const {checkBatch} = require("../storage/budgets");
const {svgMode} = require("../storage/svg");
const {_clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");

function pasteFiles(transfer) {
  if (!transfer || protectedTransferLink(transfer)) return [];
  const items = Array.from(transfer.items || []).filter(item => item.kind === "file");
  return items.length > transfer.files.length ? items.map(_clipboardGetTransferFile) : Array.from(transfer.files);
}

async function openDraftAttachment(target) {
  const review = await captureDraft(target).catch(() => null);
  if (!review) {
    ui.notifications.warn("Use a plain caption or a whisper with known recipients. Check chat permissions and try again.");
    return;
  }
  const owner = target.ownerDocument;
  if (owner.querySelector(".foundry-paste-eater-draft")) return;
  const dialog = owner.createElement("dialog");
  dialog.className = "foundry-paste-eater-draft";
  dialog.setAttribute("aria-label", "Attach to draft");
  dialog.innerHTML = `
    <h2>Attach to draft</h2>
    <div>Send to <strong></strong></div>
    <blockquote></blockquote>
    <label>Paste one file here or choose an image, video, PDF or recording.
      <input type="file" autofocus>
    </label>
    <div class="attachment-preview" hidden><span></span><button type="button" name="remove">Remove</button></div>
    <small>Files are uploaded only when you send. Anyone with access to storage may still open a private file.</small>
    <div role="status"></div>
    <footer>
      <button type="button" name="cancel">Cancel</button>
      <button type="button" name="send" disabled>Send together</button>
    </footer>`;
  dialog.querySelector("strong").textContent = review.label;
  dialog.querySelector("blockquote").textContent = review.caption || "No caption";
  const picker = dialog.querySelector("input");
  picker.accept = CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT;
  const preview = dialog.querySelector(".attachment-preview");
  const remove = dialog.querySelector("[name=remove]");
  const cancel = dialog.querySelector("[name=cancel]");
  const send = dialog.querySelector("[name=send]");
  const status = dialog.querySelector("[role=status]");
  let attachment;
  let busy = false;
  let thumbnailURL;
  function revokeThumbnail() {
    if (thumbnailURL) URL.revokeObjectURL(thumbnailURL);
    thumbnailURL = null;
    preview.querySelector("img")?.remove();
  }
  async function previewImage(choice) {
    const {blob} = choice.input;
    if (!/^image\/(png|jpeg|webp|avif)$/i.test(blob.type)) return;
    try {
      review.check();
      const verified = await require("../storage/media-response").verifyLocalFile(blob);
      if (!dialog.open || attachment !== choice) return;
      const image = owner.createElement("img");
      thumbnailURL = image.src = URL.createObjectURL(verified);
      image.alt = "Local attachment preview";
      preview.prepend(image);
    } catch {
      // Keep the name and type visible. Send still requires full verification.
    }
  }

  function clear() {
    revokeThumbnail();
    attachment = null;
    picker.value = "";
    preview.hidden = true;
    preview.querySelector("span").textContent = "";
    status.textContent = "";
    send.disabled = true;
  }
  function stage(files) {
    if (busy) return;
    clear();
    try {
      checkBatch(files);
      if (files.length !== 1 || !files[0]) throw new Error();
      const file = files[0];
      const choice = fileChoice(file, file.type, false);
      if (!compatible(choice, {owner: {isChatTarget: true}})) throw new Error();
      // The legacy format prompt cannot open over a native modal.
      if (choice.input.blob.type === "image/svg+xml" && svgMode() === "ask") {
        status.textContent = "Export a PNG or use the separate upload button to choose an SVG format.";
        return;
      }
      attachment = choice;
      void previewImage(choice);
      preview.querySelector("span").textContent = [file.name, file.type, file.size + " bytes"].filter(Boolean).join(" · ");
      preview.hidden = false;
      send.disabled = false;
    } catch {
      status.textContent = "Choose one supported local file within the upload limits.";
    }
  }
  remove.addEventListener("click", clear);
  picker.addEventListener("change", () => stage(Array.from(picker.files)));
  dialog.addEventListener("paste", event => {
    if (event.defaultPrevented || event.isComposing || require("./paste-events").bypassPaste(owner, event)) return;
    event.preventDefault();
    event.stopPropagation();
    stage(pasteFiles(event.clipboardData));
  });
  cancel.addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", event => {
    if (busy) event.preventDefault();
  });
  dialog.addEventListener("close", () => {
    revokeThumbnail();
    dialog.remove();
  }, {once: true});
  send.addEventListener("click", async () => {
    if (busy || !attachment || attachment.committed) return;
    busy = picker.disabled = send.disabled = remove.disabled = cancel.disabled = true;
    status.textContent = "Checking the audience and sending…";
    const sent = await _clipboardExecutePasteWorkflow(async () => {
      try {
        return await sendDraftAttachment(review, attachment, () => dialog.open && dialog.isConnected);
      } catch {
        // Keep file details, draft and audience out of diagnostics and GM relays.
        return false;
      }
    }, {respectCopiedObjects: false, privateChat: true});
    if (sent) return dialog.close();
    busy = cancel.disabled = false;
    picker.disabled = send.disabled = remove.disabled = Boolean(attachment.committed);
    status.textContent = attachment.committed
      ? "Delivery is uncertain. Check chat before sending again."
      : "Could not send. Check the draft, recipients, permissions and file format. An upload may already exist.";
  });
  owner.body.append(dialog);
  dialog.showModal();
}

module.exports = {openDraftAttachment};
