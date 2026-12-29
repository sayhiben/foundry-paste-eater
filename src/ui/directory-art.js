const {recordCreated} = require("../paste/created-documents");
const {addDirectoryActions} = require("./directory");
const {openDraft} = require("./document-draft");
const {canUpload, uploadDocumentFile} = require("../paste/document-files");
const {verifyLocalFile} = require("../storage/media-response");
const {checkFormat} = require("../storage/media-capabilities");
const {bounded, checkDimensions} = require("../storage/budgets");
const {_clipboardGetPreferredMediaDimensions, _clipboardLoadImageDimensions, _clipboardLoadVideoDimensions} = require("../media");

function availableTypes(cls) {
  // As in Foundry's create dialog, hide the base type when choosing
  // among subtypes. Some systems expose only a valid base Item.
  const types = cls.TYPES || [];
  return types.filter(type => type &&
    (types.length === 1 || type !== CONST.BASE_DOCUMENT_TYPE || cls.metadata?.baseTypeAllowed));
}

async function sceneSize({blob, kind}) {
  checkFormat({blob}, "media", {pickerType: "texture", mediaKinds: ["video", "image"]});
  const file = await verifyLocalFile(blob);
  const size = await _clipboardGetPreferredMediaDimensions(file);
  if (size) return size;
  const url = URL.createObjectURL(file);
  try {
    const load = kind === "video" ? _clipboardLoadVideoDimensions : _clipboardLoadImageDimensions;
    const dimensions = await bounded(() => load(url));
    checkDimensions(dimensions.width, dimensions.height);
    return dimensions;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function artDirectory(app, root) {
  if (!["Actor", "Item", "Scene"].includes(app.documentName) || !canUpload()) return;
  const title = "Paste to create " + app.documentName;
  addDirectoryActions(app, root, title, (button, target) => {
    const {documentName, documentClass: cls, folder, pack, location, current} = target;
    const scene = documentName === "Scene";
    const types = scene ? null : availableTypes(cls);
    if (types && !types.length) return ui.notifications.warn("No supported document types are available.");
    const preferred = CONFIG[documentName]?.defaultType;
    const defaultType = types?.includes(preferred) ? preferred : types?.length === 1 ? types[0] : "";
    openDraft(button, {
      title, current, types, defaultType, action: "Create " + documentName, name: "New " + documentName,
      destination: location + (scene ? ". Creates an inactive Scene outside navigation." : ". Creates a new document with this image.") +
        (pack ? " Uses existing pack access." : ""),
      kinds: scene ? ["image", "video"] : ["image"],
      portrait: documentName === "Actor",
      measure: scene ? sceneSize : null,
      async save({name, type, file}, valid) {
        const allowed = () => valid() && canUpload() && (scene || availableTypes(cls).includes(type));
        const src = await uploadDocumentFile(file, allowed, scene ? "map" : documentName === "Actor" ? "portrait" : "icon");
        if (!src || !allowed()) return false;
        // v14 stores artwork on a Level. Supplying only the legacy Scene
        // background can leave a correctly sized Scene with a blank initial Level.
        const initialLevel = cls.metadata?.defaultLevelId;
        const data = scene ? {
          active: false, navigation: false, ...file.size,
          ...(initialLevel ? {initialLevel, levels: [{_id: initialLevel, name: "Map", background: {src}}]}
            : {background: {src}}),
        } : {type, img: src};
        return recordCreated(await cls.create({name, folder, ...data}, {pack, renderSheet: false}));
      },
    });
  });
}

module.exports = {artDirectory};
