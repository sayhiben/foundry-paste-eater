const {_clipboardEscapeHtml: escapeHtml} = require("../text");
const {policy} = require("../storage/authority");
const {readBytes} = require("../storage/media-response");
const {bounded, check, checkBatch, limits, refuse} = require("../storage/budgets");
const {_clipboardExecutePasteWorkflow} = require("./workflow-runner");
const {canEdit} = require("../integrations/systems/receivers");
const {withDialogFocus} = require("../ui/dialog-focus");

const formats = {txt: "text/plain", csv: "text/csv", tsv: "text/tab-separated-values"};
const fallback = "Choose an approved UTF-8 text file. For other documents, export a PDF locally, paste text or share a link you control.";

function allowed() {
  try { return policy()?.handouts || []; }
  catch { return []; }
}

async function validate(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (!allowed().includes(ext) || !file.size || !file.name.includes(".") ||
      !["", "application/octet-stream", "text/plain", formats[ext]].includes(file.type)) refuse(fallback);
  checkBatch([file]);
  check(file.size, Math.min(4194304, limits().memory / 8), "text handout bytes");
  let text;
  try { text = new TextDecoder("utf-8", {fatal: true}).decode(await bounded(() => readBytes(file))); }
  catch { refuse(fallback); }
  // Keep this initial allowlist deliberately narrow. No archive, executable,
  // HTML or spreadsheet formula should be reinterpreted as a text handout.
  if (!text.trim() || /^(?:PK|%PDF-|MZ)|<\s*[!?/a-z]|[\p{Cc}]/iu.test(text.replace(/[\r\n\t]/g, "")) ||
      ext !== "txt" && (/(?:^|[,\t\r\n])\s*"?[=+@-]/.test(text) || !text.includes(ext === "csv" ? "," : "\t"))) refuse(fallback);
  return new File([file], "attachment." + ext, {type: formats[ext]});
}

function linkName(file) {
  return file.name.replace(/[\p{Cc}\p{Cf}]/gu, "").replaceAll("[", "(").replaceAll("]", ")").slice(0, 120);
}

async function send(file, target) {
  const user = game.user;
  const stamp = JSON.stringify(policy());
  const extension = file.name.split(".").pop().toLowerCase();
  const {audience, readers, owner, field, current, element, publish} = target;
  const valid = () => user === game.user && element.isConnected && current() &&
    allowed().includes(extension) && JSON.stringify(policy()) === stamp &&
    require("../storage/permissions")._clipboardHasCoreFileUploadPermissions();
  const checkAccess = () => {
    if (!valid()) refuse("The download settings, destination or readers changed. Review the file again.");
  };
  if (!valid()) return false;
  const safe = await validate(file);
  if (!valid()) return false;
  const name = linkName(file);
  const label = readers === null ? "All world users" : readers.map(id => game.users.get(id)?.name || "Unknown").join(", ");
  const review = await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
    render, window: {title: "Review download attachment"},
    content: "<p>" + escapeHtml(name) + " · " + safe.type + " · " + safe.size + " bytes</p><p>Readers include " +
      escapeHtml(label) + ".</p><p>This creates a download link. The file is never opened inline.</p>",
    defaultYes: false, rejectClose: false,
  }), element);
  if (!review || !valid()) return false;
  const destination = require("../storage")._clipboardGetUploadDestination({uploadContext: field === "chat" ? "chat" : "document-art"});
  const prepared = await require("../storage/upload-policy").prepareUpload(safe, destination,
    {field, audience, owner, readers, family: "text", download: true, checkAccess});
  if (!valid() || prepared !== safe) return false;
  const result = await require("../storage/artifacts").writeArtifact(safe, destination, "original", () => refuse(fallback));
  if (!valid() || !result?.path) return false;
  return publish(result.path, name);
}

function addButton(mount, resolve) {
  const extensions = allowed();
  if (!extensions.length) return;
  const doc = mount.ownerDocument;
  const button = doc.createElement("button");
  button.type = "button";
  button.className = "ui-control icon fa-solid fa-file-arrow-down pe-download";
  button.title = "Attach a download";
  button.setAttribute("aria-label", button.title);
  button.onclick = () => {
    const target = resolve(button);
    if (!target?.current()) return ui.notifications.warn("Choose an empty chat draft or an editable text page first.");
    const input = doc.createElement("input");
    input.type = "file";
    input.accept = allowed().map(ext => "." + ext).join(",");
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) void _clipboardExecutePasteWorkflow(() => send(file, target), {privateChat: true, respectCopiedObjects: false});
    };
    input.click();
  };
  mount.append(button);
  return button;
}

function chatDownload(mount) {
  const existing = mount.querySelector(".pe-chat-download");
  if (!allowed().length) {
    existing?.remove();
    return;
  }
  if (existing) return existing;
  const button = addButton(mount, element => {
    const chat = require("./chat-audience");
    const audience = chat._clipboardGetChatAudience();
    const readers = chat._clipboardGetChatJournalReaders(audience);
    const editor = chat._clipboardResolveChatComposer(element).editor;
    return {element, field: "chat", audience, readers,
      current: () => require("../settings")._clipboardCanUseChatUploadButton() && editor?.isConnected &&
        chat._clipboardResolveChatComposer(element).editor === editor && chat._clipboardGetChatDraft(element) === "" &&
        JSON.stringify(chat._clipboardGetChatAudience()) === JSON.stringify(audience) &&
        JSON.stringify(chat._clipboardGetChatJournalReaders(audience)) === JSON.stringify(readers),
      publish: (path, name) => require("../chat")._clipboardSendChatCard({
        content: '<a download href="' + escapeHtml(path) + '">Download ' + escapeHtml(name) + "</a>",
      }, audience)};
  });
  button.classList.add("pe-chat-download");
  return button;
}

function journalDownload(view) {
  if (!allowed().length) return;
  const field = view.dom.closest('prose-mirror[name="text.content"]');
  const menu = field?.querySelector(".editor-menu");
  if (!menu) return;
  const button = addButton(menu, element => {
    const {app} = require("../field-targets")._clipboardGetAppFromElement(field);
    const page = app?.document;
    if (page?.documentName !== "JournalEntryPage" || page.type !== "text" || !page.parent) return;
    const {doc, selection, schema} = view.state;
    const link = schema.marks.link;
    let access;
    try { access = require("./journal-access").journalAccess(page); }
    catch { return; }
    if (!access.readers) return;
    const current = () => {
      access.checkAccess();
      return page.parent.pages.get(page.id) === page && app.document === page && app.isEditable && canEdit(page);
    };
    return {element, field: "handout", owner: access.owner, readers: access.readers,
      current: () => link && !selection.node && selection.$from.sameParent(selection.$to) &&
        selection.$from.parent.type.allowsMarkType(link) && !selection.$from.parent.type.spec.code &&
        !view.isDestroyed && view.editable && !view.composing && doc === view.state.doc && selection.eq(view.state.selection) &&
        current() && require("../settings")._clipboardCanUseCanvasMedia(),
      publish(path, name) {
        view.dispatch(view.state.tr.replaceSelectionWith(schema.text("Download " + name, [link.create({href: path})]), false)
          .setMeta("uiEvent", "paste").scrollIntoView());
        return true;
      }};
  });
  if (button) return {destroy: () => button.remove()};
}

module.exports = {chatDownload, journalDownload, send, validate};
