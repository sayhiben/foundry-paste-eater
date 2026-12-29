const {addAction} = require("./document-draft");

// Bind only beside a genuine create control on a matching directory. Never use
// the active sidebar tab, a hover target or a fallback world folder.
function eachCreateControl(app, root, bind) {
  if (!root?.querySelectorAll || !app.collection || !app.documentClass) return;
  const {collection, documentName, documentClass} = app;
  const pack = collection.collection || null;
  const writable = () => app.collection === collection && app.documentName === documentName &&
    app.documentClass === documentClass && (pack
      ? game.packs.get(pack) === collection && !collection.locked && collection.testUserPermission(game.user, "OWNER")
      : game.collections.get(documentName) === collection && documentClass.canUserCreate(game.user));
  if (!writable()) return;
  for (const create of root.querySelectorAll('button[data-action="createEntry"]')) {
    const row = create.closest("[data-folder-id]");
    if (!row && !create.closest(".directory-header")) continue;
    const id = row?.dataset.folderId;
    const folder = row && collection.folders.get(id);
    if (row && (!folder || folder.type !== documentName || (folder.pack || null) !== pack)) continue;
    const current = () => writable() && root.contains(create) && !create.disabled && (!row ||
      (row.dataset.folderId === id && row.contains(create) && collection.folders.get(id) === folder && folder.type === documentName));
    const location = [pack ? collection.title : "World", folder?.name || documentName].join(" / ");
    bind(create, {
      location, current, documentClass, documentName, pack, folder: folder?.id || null,
    });
  }
}

function addDirectoryActions(app, root, title, open) {
  eachCreateControl(app, root, (create, destination) => {
    addAction(create.parentElement, title, button => open(button, destination));
  });
}

module.exports = {addDirectoryActions, eachCreateControl};
