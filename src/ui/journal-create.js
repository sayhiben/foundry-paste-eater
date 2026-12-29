const {recordCreated} = require("../paste/created-documents");
const {addAction, openDraft} = require("./document-draft");
const {addDirectoryActions} = require("./directory");
const {uploadDocumentFile} = require("../paste/document-files");
const {_clipboardCreateTextPageData, _clipboardEscapeHtml} = require("../text");

const title = "Add from clipboard";
const kinds = ["text", "image", "video", "pdf", "audio"];

async function buildPage({name, text, file}, current, entry) {
  if (!file) {
    const page = _clipboardCreateTextPageData(text, name);
    if (/^https?:\/\/[^\s<>"']+$/i.test(text.trim())) {
      const link = _clipboardEscapeHtml(text.trim());
      page.text.content = '<p><a href="' + link + '">' + link + '</a></p>';
    }
    return page;
  }
  const access = require("../paste/journal-access").journalAccess(entry);
  const src = await uploadDocumentFile(file, current, "handout", "", 0, {access});
  access.checkAccess();
  if (!src || !current()) return null;
  if (file.kind === "audio") {
    const page = _clipboardCreateTextPageData("", name);
    page.text.content = '<p><a href="' + _clipboardEscapeHtml(src) + '">Open audio</a></p>';
    return page;
  }
  const page = {name, type: file.kind, src};
  if (file.kind === "video") page.video = {autoplay: false, loop: false, controls: true};
  return page;
}

function journalDirectory(app, root) {
  if (app.documentName !== "JournalEntry") return;
  addDirectoryActions(app, root, title, (button, {location, current, folder, pack, documentClass}) => {
    openDraft(button, {
      title, name: "Handout", kinds, action: "Create Journal", current,
      destination: "New Journal and first page in " + location + ". " +
        (pack ? "Uses existing pack access." : "Only you and GMs have access by default.") +
        " Storage permissions are separate.",
      async save(draft, valid) {
        const page = await buildPage(draft, valid);
        if (!page || !valid()) return false;
        const entry = await documentClass.create({name: draft.name, folder, pages: [page]}, {pack, renderSheet: false});
        recordCreated([entry, entry?.pages?.contents?.[0]]);
        return entry;
      },
    });
  });
}

function journalActions(app, root) {
  const entry = app.document;
  const create = root?.querySelector?.('.journal-sidebar [data-action="createPage"]');
  if (!create || entry?.documentName !== "JournalEntry") return;
  const editable = () => root.contains(create) && !create.disabled && app.document === entry && app.isEditable && !app.locked &&
    entry.canUserModify(game.user, "update") && entry.testUserPermission(game.user, "OWNER") &&
    (entry.pack ? entry.compendium && !entry.compendium.locked && entry.compendium.testUserPermission(game.user, "OWNER")
      : game.journal.get(entry.id) === entry);
  if (!editable()) return;
  const containers = [create.parentElement, ...root.querySelectorAll(".journal-sidebar .category[data-category-id]")];
  for (const container of containers) {
    const id = container.dataset.categoryId;
    const category = id && entry.categories.get(id);
    if (id && !category) continue;
    addAction(container, title, button => {
      const sharing = JSON.stringify(entry.ownership);
      const current = () => editable() && JSON.stringify(entry.ownership) === sharing &&
        (!id || (container.dataset.categoryId === id && entry.categories.get(id) === category));
      openDraft(button, {
        title, kinds, name: "Handout", action: "Add page", current,
        destination: "New page in " + entry.name + " / " + (category?.name || "Uncategorized") +
          ". Inherits this Journal’s readers. Storage permissions are separate.",
        async save(draft, valid) {
          const page = await buildPage(draft, valid, entry);
          if (!page || !valid()) return false;
          page.category = id || null;
          const last = entry.pages.contents.reduce((max, p) => Math.max(max, p.sort || 0), 0);
          page.sort = last + (CONST.SORT_INTEGER_DENSITY || 100000);
          const pages = await entry.createEmbeddedDocuments("JournalEntryPage", [page]);
          recordCreated(pages);
          return pages.length === 1;
        },
      });
    });
  }
}

module.exports = {journalActions, journalDirectory};
