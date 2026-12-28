const {CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT} = require("../constants");
const {captureDraft, sendDraftAttachment} = require("../paste/draft-attachment");
const {fileChoice, compatible} = require("../paste/file-choice");
const {_clipboardGetTransferFile} = require("../clipboard");
const {protectedTransferLink} = require("../storage/link-policy");
const {personalExtensions, personalKind, personalFiles, hasPersonalTransfer, excerptFields} = require("../paste/personal-excerpt");
const {checkBatch} = require("../storage/budgets");
const {svgMode} = require("../storage/svg");
const {_clipboardExecutePasteWorkflow} = require("../paste/workflow-runner");

function pasteFiles(transfer) {
  if (!transfer) return [];
  const items = Array.from(transfer.items || []).filter(item => item.kind === "file");
  const files = items.length > (transfer.files?.length || 0) ? items.map(_clipboardGetTransferFile) : Array.from(transfer.files || []);
  if (hasPersonalTransfer(transfer)) {
    if (files.length > 1) return [];
    return personalFiles(transfer, files);
  }
  return protectedTransferLink(transfer) ? [] : files;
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
    <label>Paste or choose one media file, PDF, contact, event, email or route.
      <input type="file" autofocus>
    </label>
    <div class="attachment-preview" hidden><span></span><button type="button" name="remove">Remove</button></div>
    <section class="excerpt" hidden></section>
    <small>Files are uploaded only when you send. Anyone with access to storage may still open a private file.</small>
    <div role="status"></div>
    <footer>
      <button type="button" name="cancel">Cancel</button>
      <button type="button" name="send" disabled>Send together</button>
    </footer>`;
  dialog.querySelector("strong").textContent = review.label;
  dialog.querySelector("blockquote").textContent = review.caption || "No caption";
  const picker = dialog.querySelector("input");
  picker.accept = CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT + "," + personalExtensions;
  const excerpt = dialog.querySelector(".excerpt");
  const notice = dialog.querySelector("small");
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

  async function stageExcerpt(file, kind) {
    const choice = {kind: "excerpt"};
    attachment = choice;
    preview.hidden = false;
    preview.querySelector("span").textContent = "Text only · Original stays on your device";
    notice.hidden = true;
    excerpt.hidden = false;
    send.textContent = "Review excerpt";
    const fields = await excerptFields(file, kind);
    if (!dialog.open || attachment !== choice) return;
    const help = owner.createElement("p");
    help.textContent = fields.length
      ? "Choose individual fields or type an excerpt. Check for personal details before sending."
      : "No supported fields to show. Type an excerpt to share.";
    const text = owner.createElement("textarea");
    text.rows = 4;
    text.maxLength = 1000;
    text.placeholder = "Type a short excerpt";
    text.setAttribute("aria-label", "Excerpt");
    const update = () => { send.disabled = !text.value.trim() || text.value.length > text.maxLength; };
    text.addEventListener("input", update);
    excerpt.append(help);
    for (const field of fields) {
      const button = owner.createElement("button");
      button.type = "button";
      button.textContent = "+ " + field.label + " · " + field.value;
      button.addEventListener("click", () => {
        const combined = [text.value, field.value].filter(Boolean).join("\n");
        if (combined.length > text.maxLength) return;
        text.value = combined;
        button.disabled = true;
        update();
      });
      excerpt.append(button);
    }
    excerpt.append(text);
  }

  function clear() {
    revokeThumbnail();
    attachment = null;
    picker.value = "";
    excerpt.hidden = true;
    excerpt.replaceChildren();
    notice.hidden = false;
    send.textContent = "Send together";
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
      const kind = personalKind(file);
      if (kind) return void stageExcerpt(file, kind);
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
    if (event.target.matches("textarea")) return;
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
  send.addEventListener("click", async event => {
    // A double click on Review must not also confirm the resulting preview.
    if (event.detail > 1 || busy || !attachment || attachment.committed) return;
    if (attachment.kind === "excerpt" && !attachment.excerpt) {
      const value = excerpt.querySelector("textarea").value.trim();
      if (!value || value.length > 1000) return;
      attachment.excerpt = value;
      const final = owner.createElement("blockquote");
      final.textContent = value;
      excerpt.replaceChildren(final);
      send.textContent = "Send excerpt";
      return;
    }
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
      : attachment.kind === "excerpt" ? "Could not send this excerpt. Check your draft, recipients and permissions."
        : "Could not send. Check the draft, recipients, permissions and file format. An upload may already exist.";
  });
  owner.body.append(dialog);
  dialog.showModal();
}

module.exports = {openDraftAttachment};
