const {recordCreated} = require("../paste/created-documents");
const {openDraft} = require("./document-draft");
const {uploadDocumentFile} = require("../paste/document-files");
const {_clipboardCreateTextPageData} = require("../text");

function available(field) {
  return field?.isConnected && !field.closest("[hidden], [inert], :disabled, [readonly]") &&
    field.checkVisibility?.({visibilityProperty: true}) !== false;
}

function selectCreated(field, record) {
  const owner = field.ownerDocument;
  if (!Array.from(field.options).some(option => option.value === record.id)) {
    field.add(new owner.defaultView.Option(record.name, record.id));
  }
  field.value = record.id;
  for (const type of ["input", "change"]) field.dispatchEvent(new owner.defaultView.Event(type, {bubbles: true}));
}

function addSceneLink({app, doc, rule, field, name}, writable) {
  if (!game.user.isGM || doc.pack || !rule.parent) return;
  const audio = rule.type === "PlaylistSound";
  const title = audio ? "Attach recording" : "Attach handout";
  const parentType = audio ? "Playlist" : "JournalEntry";
  const children = audio ? "sounds" : "pages";
  const button = field.ownerDocument.createElement("button");
  button.type = "button";
  button.className = "icon fa-solid fa-paperclip";
  button.dataset.sceneAttach = name;
  button.title = title;
  button.setAttribute("aria-label", title);
  field.after(button);
  button.addEventListener("click", () => {
    const collection = audio ? game.playlists : game.journal;
    const cls = CONFIG[parentType].documentClass;
    const parentField = app.form.elements[rule.parent];
    if (!parentField) return;
    const parentId = parentField.value;
    const childId = field.value;
    const parent = parentId && collection.get(parentId);
    const child = childId && parent?.[children]?.get(childId);
    const sharing = JSON.stringify(parent?.ownership);
    const modified = doc._stats?.modifiedTime;
    const parentName = parent?.name;
    if (audio && doc.active) {
      ui.notifications.warn("Attach recordings to inactive Scenes. Saving music on the active Scene can start playback.");
      return;
    }
    const current = () => game.user.isGM && writable(app, doc) && !doc.pack && (!audio || !doc.active) &&
      game.scenes.get(doc.id) === doc && doc._stats?.modifiedTime === modified &&
      app.form.elements[rule.parent] === parentField && app.form.elements[name] === field &&
      available(parentField) && available(field) && parentField.value === parentId && field.value === childId &&
      (!childId || (child && parent[children].get(childId) === child)) &&
      (parentId ? parent && parent === collection.get(parentId) && !parent.pack && parent.isOwner &&
        parent.name === parentName && parent.canUserModify(game.user, "update", {}) &&
        JSON.stringify(parent.ownership) === sharing : cls.canUserCreate(game.user));
    const label = audio ? "track" : "page";
    const where = parent ? "In “" + parentName + "”, with its existing permissions." :
      "Also create a " + (audio ? "Playlist" : "Journal") + " of the same name, initially for GMs.";
    openDraft(button, {
      title, name: doc.name + (audio ? " music" : " briefing"), action: "Create " + label + " and select",
      kinds: audio ? ["audio"] : ["text", "pdf"], current,
      destination: where + " Creates the " + label + " immediately. Storage access is separate. Save “" +
        doc.name + "” to keep the link. To reuse an existing " + label + ", use Paste reference instead.",
      textWarning: text => /^(?:@UUID\[|(?:Compendium|JournalEntry|Playlist)\.|\.[\w-]+$|\{.*"uuid")/.test(text.trim())
        ? "Use Paste reference beside the selector for an existing document." : "",
      async save({file, text, name}, valid) {
        if (!valid() || (audio ? file?.kind !== "audio" : file && file.kind !== "pdf")) return false;
        const access = file && !audio ? require("../paste/journal-access").journalAccess(parent) : null;
        const src = file && await uploadDocumentFile(file, valid, audio ? "audio" : "handout", "", 0, {access});
        access?.checkAccess();
        if ((file && !src) || !valid()) return false;
        const data = audio ? {name, path: src, playing: false} :
          file ? {name, type: "pdf", src} : _clipboardCreateTextPageData(text, name);
        let created, linked = parent;
        if (parent) {
          [created] = await parent.createEmbeddedDocuments(rule.type, [data]);
        } else {
          linked = await cls.create({name, ownership: {default: 0}, [children]: [data]}, {renderSheet: false});
          created = linked?.[children].contents[0];
        }
        if (!created?.id || !valid() || collection.get(linked.id) !== linked ||
            linked[children].get(created.id) !== created) return false;
        recordCreated(parent ? created : [linked, created]);
        // Core synchronously rebuilds child choices on a parent change.
        if (!parent) selectCreated(parentField, linked);
        selectCreated(field, created);
        return true;
      },
    });
  });
}

module.exports = {addSceneLink};
