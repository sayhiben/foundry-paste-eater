const {CLIPBOARD_IMAGE_MODULE_ID} = require("../constants");
const {_clipboardGetReadinessReport} = require("./readiness");
const {_clipboardCollectSupportBundle} = require("./bundle");
const {_clipboardCollectMediaAuditReport} = require("./media-audit");

const {registerIntegration, uploadFile} = require("../integrations");

function _clipboardCreateRuntimeApi() {
  return Object.freeze({
    registerIntegration,
    getUploadCoverage: require("../storage/authority").coverage,
    uploadFile,
    registerPasteTarget: require("../ui/target-registry").registerPasteTarget,
    getReadinessReport: () => _clipboardGetReadinessReport(),
    collectSupportBundle: () => _clipboardCollectSupportBundle(),
    collectMediaAuditReport: filters => _clipboardCollectMediaAuditReport(filters),
  });
}

function _clipboardRegisterRuntimeApi() {
  const moduleRecord = game?.modules?.get?.(CLIPBOARD_IMAGE_MODULE_ID);
  if (!moduleRecord) return null;
  if (moduleRecord.api?.registerIntegration === registerIntegration) return moduleRecord.api;
  const api = _clipboardCreateRuntimeApi();
  moduleRecord.api = api;
  return api;
}

module.exports = {
  _clipboardCreateRuntimeApi,
  _clipboardRegisterRuntimeApi,
};
