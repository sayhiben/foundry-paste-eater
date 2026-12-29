// @ts-check

const {
  CLIPBOARD_IMAGE_MODULE_ID,
  CLIPBOARD_IMAGE_TITLE,
} = require("../constants");
const {
  CLIPBOARD_IMAGE_SETTINGS_SCHEMA,
  _clipboardGetSetting,
  _clipboardGetShippedDefaultValue,
} = require("../settings/schema");
const {_clipboardGetLogHistory} = require("../diagnostics");
const {_clipboardGetKnownUploadRoots} = require("./known-roots");
const {
  _clipboardGetBrowserContextSummary,
  _clipboardGetModuleVersion,
  _clipboardGetReadinessReport,
} = require("./readiness");
const {_clipboardGetConfiguredUploadRoot} = require("../storage");
const {_clipboardNormalizeUploadRoot} = require("./known-roots");
const {requireGM, _clipboardStripUrlSecrets, _clipboardRedactSupportSecrets} = require("./privacy");

/**
 * @typedef {import("../contracts").SupportBundle} SupportBundle
 */

function _clipboardGetSupportSettingsSnapshot() {
  requireGM();
  return CLIPBOARD_IMAGE_SETTINGS_SCHEMA.map(setting => {
    const value = _clipboardGetSetting(setting.key);
    const defaultValue = _clipboardGetShippedDefaultValue(setting.key);
    return {
      key: setting.key,
      name: setting.name,
      scope: setting.scope,
      config: setting.config,
      value: ["upload-rules", "host-policy", "track-limits"].includes(setting.key) ? "[Redacted]" : _clipboardRedactSupportSecrets(value),
      defaultValue: _clipboardRedactSupportSecrets(defaultValue),
      differsFromDefault: value !== defaultValue,
    };
  });
}

/**
 * @returns {SupportBundle}
 */
function _clipboardCollectSupportBundle() {
  requireGM();
  const browser = _clipboardGetBrowserContextSummary();
  return {
    generatedAt: new Date().toISOString(),
    module: {
      id: CLIPBOARD_IMAGE_MODULE_ID,
      title: CLIPBOARD_IMAGE_TITLE,
      version: _clipboardGetModuleVersion(),
    },
    foundry: {
      version: game?.release?.version || game?.version || null,
    },
    world: {
      id: game?.world?.id || null,
      title: game?.world?.title || null,
    },
    browser: {
      href: _clipboardStripUrlSecrets(browser.href || ""),
      userAgent: browser.userAgent,
      isSecureContext: browser.isSecureContext,
      clipboardReadAvailable: browser.clipboardReadAvailable,
    },
    readiness: _clipboardRedactSupportSecrets(_clipboardGetReadinessReport()),
    storage: {
      currentDestination: _clipboardRedactSupportSecrets(_clipboardNormalizeUploadRoot(_clipboardGetConfiguredUploadRoot())),
      knownUploadRoots: _clipboardRedactSupportSecrets(_clipboardGetKnownUploadRoots({includeCurrent: true})),
    },
    settings: _clipboardGetSupportSettingsSnapshot(),
    // Filenames, provider errors and pasted text can occur arbitrarily deep in
    // verbose details. Only export the module's fixed event labels.
    logs: _clipboardGetLogHistory().map(({timestamp, level, message}) => ({
      timestamp, level, message: _clipboardRedactSupportSecrets(message), details: "[Redacted]",
    })),
  };
}

function _clipboardCreateSupportBundleFile(bundle = _clipboardCollectSupportBundle()) {
  requireGM();
  const safeTimestamp = bundle.generatedAt.replaceAll(":", "-");
  const filename = `foundry-paste-eater-support-${safeTimestamp}.json`;
  const content = JSON.stringify(bundle, null, 2);
  const url = globalThis.URL?.createObjectURL?.(new Blob([content], {type: "application/json"})) || "";
  return {filename, content, url};
}

function _clipboardDownloadSupportBundle(bundle = _clipboardCollectSupportBundle()) {
  const file = _clipboardCreateSupportBundleFile(bundle);
  if (!file.content) return file;

  if (typeof globalThis.saveDataToFile === "function") {
    globalThis.saveDataToFile(file.content, "application/json", file.filename);
    return file;
  }

  if (file.url && globalThis.document?.body) {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.filename;
    link.rel = "noopener";
    document.body.append(link);
    link.click();
    link.remove();
  }

  return file;
}

module.exports = {
  _clipboardStripUrlSecrets,
  _clipboardRedactSupportSecrets,
  _clipboardGetSupportSettingsSnapshot,
  _clipboardCollectSupportBundle,
  _clipboardCreateSupportBundleFile,
  _clipboardDownloadSupportBundle,
};
