// Generated from src/. Do not edit foundry-paste-eater.js directly.

var FoundryPasteEaterRuntime = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/constants.js
  var require_constants = __commonJS({
    "src/constants.js"(exports, module) {
      var CLIPBOARD_IMAGE_MODULE_ID = "foundry-paste-eater";
      var CLIPBOARD_IMAGE_LEGACY_MODULE_ID = "clipboard-image";
      var CLIPBOARD_IMAGE_TITLE = "Foundry Paste Eater";
      var CLIPBOARD_IMAGE_DEFAULT_FOLDER = "pasted_images";
      var CLIPBOARD_IMAGE_SOURCE_AUTO = "auto";
      var CLIPBOARD_IMAGE_SOURCE_DATA = "data";
      var CLIPBOARD_IMAGE_SOURCE_S3 = "s3";
      var CLIPBOARD_IMAGE_SOURCE_FORGE = "forgevtt";
      var CLIPBOARD_IMAGE_FILE_PICKER = foundry.applications.apps.FilePicker.implementation;
      var CLIPBOARD_IMAGE_KEYBOARD_MANAGER = foundry.helpers.interaction.KeyboardManager;
      var CLIPBOARD_IMAGE_FORM_APPLICATION = foundry.appv1.api.FormApplication;
      var CLIPBOARD_IMAGE_SCENE_CONTROLS = ["tiles", "tokens", "sounds"];
      var CLIPBOARD_IMAGE_TOOL_PASTE = "foundry-paste-eater-paste";
      var CLIPBOARD_IMAGE_TOOL_UPLOAD = "foundry-paste-eater-upload";
      var CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE = "data-foundry-paste-eater-chat-root";
      var CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION = "foundry-paste-eater-chat-upload";
      var CLIPBOARD_IMAGE_TEXT_NOTE_FLAG = "textNote";
      var CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME = "Notes";
      var CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX = "Pasted Note";
      var CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING = "verbose-logging";
      var CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING = "paste-bypass-modifier";
      var CLIPBOARD_IMAGE_PASTE_BYPASS_SHIFT = "shift";
      var CLIPBOARD_IMAGE_PASTE_BYPASS_ALT = "alt";
      var CLIPBOARD_IMAGE_PASTE_BYPASS_NONE = "none";
      var CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING = "minimum-role-canvas-media";
      var CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING = "minimum-role-canvas-text";
      var CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING = "minimum-role-chat-media";
      var CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING = "allow-non-gm-scene-controls";
      var CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING = "enable-chat-media";
      var CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING = "enable-chat-upload-button";
      var CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING = "enable-token-creation";
      var CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING = "enable-tile-creation";
      var CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING = "enable-token-replacement";
      var CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING = "enable-tile-replacement";
      var CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING = "enable-scene-paste-tool";
      var CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING = "enable-scene-upload-tool";
      var CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING = "default-empty-canvas-target";
      var CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING = "create-backing-actors";
      var CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING = "pasted-token-actor-type";
      var CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING = "lock-pasted-token-rotation";
      var CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING = "chat-media-display";
      var CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING = "canvas-text-paste-mode";
      var CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING = "scene-paste-prompt-mode";
      var CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING = "selected-token-paste-mode";
      var CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING = "upload-path-organization";
      var CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING = "known-upload-roots";
      var CLIPBOARD_IMAGE_ROLE_PLAYER = "PLAYER";
      var CLIPBOARD_IMAGE_ROLE_TRUSTED = "TRUSTED";
      var CLIPBOARD_IMAGE_ROLE_ASSISTANT = "ASSISTANT";
      var CLIPBOARD_IMAGE_ROLE_GAMEMASTER = "GAMEMASTER";
      var CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER = "active-layer";
      var CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE = "tile";
      var CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN = "token";
      var CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK = "ask";
      var CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT = "system-default";
      var CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW = "full-preview";
      var CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL = "thumbnail";
      var CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY = "link-only";
      var CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES = "scene-notes";
      var CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED = "disabled";
      var CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO = "auto";
      var CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS = "always";
      var CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER = "never";
      var CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY = "scene-only";
      var CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART = "actor-art";
      var CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT = "prompt";
      var CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT = "flat";
      var CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH = "context-user-month";
      var CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS = "canvas";
      var CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT = "chat";
      var CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART = "document-art";
      var CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF = "pdf";
      var CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO = "audio";
      var CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT = "image/*,video/*,application/pdf,audio/*,.pdf,.aac,.flac,.m4a,.mid,.midi,.mp3,.ogg,.opus,.wav,.webm";
      var CLIPBOARD_IMAGE_IMAGE_EXTENSIONS = /* @__PURE__ */ new Set(["apng", "avif", "bmp", "gif", "ico", "jpeg", "jpg", "png", "svg", "tif", "tiff", "webp"]);
      var CLIPBOARD_IMAGE_VIDEO_EXTENSIONS = /* @__PURE__ */ new Set(["m4v", "mp4", "mpeg", "mpg", "ogv", "webm"]);
      var CLIPBOARD_IMAGE_AUDIO_EXTENSIONS = /* @__PURE__ */ new Set(["aac", "flac", "m4a", "mid", "midi", "mp3", "ogg", "opus", "wav", "webm"]);
      var CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS = Object.freeze({
        fallbackToCenter: true,
        requireCanvasFocus: false
      });
      module.exports = {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
        CLIPBOARD_IMAGE_TITLE,
        CLIPBOARD_IMAGE_DEFAULT_FOLDER,
        CLIPBOARD_IMAGE_SOURCE_AUTO,
        CLIPBOARD_IMAGE_SOURCE_DATA,
        CLIPBOARD_IMAGE_SOURCE_S3,
        CLIPBOARD_IMAGE_SOURCE_FORGE,
        CLIPBOARD_IMAGE_FILE_PICKER,
        CLIPBOARD_IMAGE_KEYBOARD_MANAGER,
        CLIPBOARD_IMAGE_FORM_APPLICATION,
        CLIPBOARD_IMAGE_SCENE_CONTROLS,
        CLIPBOARD_IMAGE_TOOL_PASTE,
        CLIPBOARD_IMAGE_TOOL_UPLOAD,
        CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE,
        CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION,
        CLIPBOARD_IMAGE_TEXT_NOTE_FLAG,
        CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME,
        CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX,
        CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING,
        CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING,
        CLIPBOARD_IMAGE_PASTE_BYPASS_SHIFT,
        CLIPBOARD_IMAGE_PASTE_BYPASS_ALT,
        CLIPBOARD_IMAGE_PASTE_BYPASS_NONE,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
        CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
        CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
        CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
        CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING,
        CLIPBOARD_IMAGE_ROLE_PLAYER,
        CLIPBOARD_IMAGE_ROLE_TRUSTED,
        CLIPBOARD_IMAGE_ROLE_ASSISTANT,
        CLIPBOARD_IMAGE_ROLE_GAMEMASTER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
        CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT,
        CLIPBOARD_IMAGE_IMAGE_EXTENSIONS,
        CLIPBOARD_IMAGE_VIDEO_EXTENSIONS,
        CLIPBOARD_IMAGE_AUDIO_EXTENSIONS,
        CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS
      };
    }
  });

  // src/canvas/actor-types.js
  var require_actor_types = __commonJS({
    "src/canvas/actor-types.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT
      } = require_constants();
      function _clipboardGetAvailableActorTypes() {
        const candidates = [
          game?.system?.documentTypes?.Actor,
          game?.documentTypes?.Actor,
          _clipboardGetActorDocumentClass()?.TYPES
        ];
        const baseDocumentType = CONST?.BASE_DOCUMENT_TYPE;
        for (const candidate of candidates) {
          if (!Array.isArray(candidate) || !candidate.length) continue;
          return candidate.filter((type) => type && type !== baseDocumentType);
        }
        return [];
      }
      function _clipboardGetActorDocumentClass() {
        return foundry?.documents?.Actor || globalThis.Actor || null;
      }
      function _clipboardGetActorTypeDisplayLabel(type) {
        const configuredLabel = CONFIG?.Actor?.typeLabels?.[type];
        if (typeof configuredLabel === "string" && configuredLabel.trim()) {
          const localized = game?.i18n?.localize?.(configuredLabel);
          if (typeof localized === "string" && localized.trim()) return localized;
          return configuredLabel;
        }
        return String(type || "").split(/[-_]+/).filter(Boolean).map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1)).join(" ") || "Actor";
      }
      function _clipboardGetPastedTokenActorTypeChoices() {
        const choices = {
          [CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK]: "Ask each time",
          [CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT]: "System default"
        };
        for (const type of _clipboardGetAvailableActorTypes()) {
          choices[type] = _clipboardGetActorTypeDisplayLabel(type);
        }
        return choices;
      }
      function _clipboardGetSystemDefaultActorTypeLabel() {
        const resolvedType = _clipboardResolvePastedTokenActorType(CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT);
        if (!resolvedType) return "System default";
        return `System default (${_clipboardGetActorTypeDisplayLabel(resolvedType)})`;
      }
      function _clipboardPromptPastedTokenActorType(frame) {
        return new Promise((resolve, reject) => {
          let settled = false;
          const settle = (selection) => {
            const gameRoot = document.querySelector(".game");
            if (gameRoot instanceof HTMLElement) {
              gameRoot.focus({ preventScroll: true });
            }
            if (settled) return;
            settled = true;
            resolve(selection);
          };
          const availableTypes = _clipboardGetAvailableActorTypes();
          const resolvedDefaultType = _clipboardResolvePastedTokenActorType(CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT);
          const defaultSelection = {
            createBackingActor: true,
            actorType: resolvedDefaultType
          };
          const buttons = {
            actorless: {
              label: "Scene token only",
              callback: () => settle({ createBackingActor: false, actorType: null })
            },
            systemDefault: {
              label: _clipboardGetSystemDefaultActorTypeLabel(),
              callback: () => settle(defaultSelection)
            }
          };
          for (const type of availableTypes) {
            if (type === resolvedDefaultType) continue;
            buttons[`type-${type}`] = {
              label: `Create ${_clipboardGetActorTypeDisplayLabel(type)} Actor`,
              callback: () => settle({ createBackingActor: true, actorType: type })
            };
          }
          if (frame) {
            const choices = Object.fromEntries(Object.entries(buttons).map(([key, button]) => [key, button.label]));
            frame.choose({
              title: "Create New Token",
              choices,
              selected: "systemDefault",
              description: "Create a scene-only Token or link it to a new Actor with this same portrait."
            }).then((key) => {
              if (Object.hasOwn(buttons, key)) buttons[key].callback();
              else settle(null);
            }, reject);
            return;
          }
          buttons.cancel = { label: "Cancel", callback: () => settle(null) };
          const DialogConstructor = (
            /** @type {any} */
            globalThis.Dialog
          );
          if (typeof DialogConstructor !== "function") {
            settle(defaultSelection);
            return;
          }
          const dialog = new DialogConstructor({
            title: "Create New Token",
            content: `
        <p>Choose how this new pasted token should be created.</p>
        <p>You can keep it as a scene-only token, or create a linked backing Actor for it.</p>
      `,
            buttons,
            default: "systemDefault",
            close: () => settle(null)
          }, {
            classes: ["foundry-paste-eater-token-create-dialog"],
            width: 760
          });
          dialog.render(true);
        });
      }
      function _clipboardResolvePastedTokenActorType(configuredType = CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT) {
        const availableTypes = _clipboardGetAvailableActorTypes();
        const defaultType = CONFIG?.Actor?.defaultType || null;
        const normalizedConfiguredType = typeof configuredType === "string" ? configuredType.trim() : "";
        if (normalizedConfiguredType && normalizedConfiguredType !== CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK && normalizedConfiguredType !== CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT && (!availableTypes.length || availableTypes.includes(normalizedConfiguredType))) {
          return normalizedConfiguredType;
        }
        if (defaultType && (!availableTypes.length || availableTypes.includes(defaultType))) {
          return defaultType;
        }
        return availableTypes[0] || defaultType || null;
      }
      module.exports = {
        _clipboardGetAvailableActorTypes,
        _clipboardGetActorDocumentClass,
        _clipboardGetActorTypeDisplayLabel,
        _clipboardGetPastedTokenActorTypeChoices,
        _clipboardGetSystemDefaultActorTypeLabel,
        _clipboardPromptPastedTokenActorType,
        _clipboardResolvePastedTokenActorType
      };
    }
  });

  // src/settings/schema.js
  var require_schema = __commonJS({
    "src/settings/schema.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
        CLIPBOARD_IMAGE_DEFAULT_FOLDER,
        CLIPBOARD_IMAGE_SOURCE_DATA,
        CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING,
        CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING,
        CLIPBOARD_IMAGE_PASTE_BYPASS_SHIFT,
        CLIPBOARD_IMAGE_PASTE_BYPASS_ALT,
        CLIPBOARD_IMAGE_PASTE_BYPASS_NONE,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
        CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
        CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
        CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
        CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING,
        CLIPBOARD_IMAGE_ROLE_PLAYER,
        CLIPBOARD_IMAGE_ROLE_TRUSTED,
        CLIPBOARD_IMAGE_ROLE_ASSISTANT,
        CLIPBOARD_IMAGE_ROLE_GAMEMASTER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH
      } = require_constants();
      var { _clipboardGetPastedTokenActorTypeChoices } = require_actor_types();
      var CLIPBOARD_IMAGE_SHIPPED_DEFAULTS = Object.freeze({
        "image-location": Object.freeze({ scope: "world", config: false, value: CLIPBOARD_IMAGE_DEFAULT_FOLDER }),
        "image-location-source": Object.freeze({ scope: "world", config: false, value: CLIPBOARD_IMAGE_SOURCE_DATA }),
        "image-location-bucket": Object.freeze({ scope: "world", config: false, value: "" }),
        [CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING]: Object.freeze({ scope: "client", config: true, value: false }),
        [CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING]: Object.freeze({ scope: "client", config: true, value: CLIPBOARD_IMAGE_PASTE_BYPASS_SHIFT }),
        [CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_ROLE_PLAYER }),
        [CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_ROLE_PLAYER }),
        [CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_ROLE_PLAYER }),
        [CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER }),
        [CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        [CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK }),
        [CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING]: Object.freeze({ scope: "world", config: true, value: true }),
        "public-link-checks": Object.freeze({ scope: "world", config: true, value: "link" }),
        "public-link-hosts": Object.freeze({ scope: "world", config: true, value: "" }),
        "upload-rules": Object.freeze({ scope: "world", config: false, value: "{}" }),
        "paste-rules": Object.freeze({ scope: "world", config: false, value: "{}" }),
        "attachment-limits": Object.freeze({ scope: "world", config: true, value: "{}" }),
        "svg-upload-mode": Object.freeze({ scope: "world", config: true, value: "svg" }),
        [CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL }),
        [CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES }),
        [CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO }),
        [CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT }),
        [CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING]: Object.freeze({ scope: "world", config: true, value: CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH }),
        [CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING]: Object.freeze({ scope: "world", config: false, value: "[]" })
      });
      var CLIPBOARD_IMAGE_SETTINGS_MIGRATION_KEYS = Object.freeze([
        "image-location",
        "image-location-source",
        "image-location-bucket",
        CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
        CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
        CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
        CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
        CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING
      ]);
      function _clipboardGetRoleChoices() {
        return {
          [CLIPBOARD_IMAGE_ROLE_PLAYER]: "Player",
          [CLIPBOARD_IMAGE_ROLE_TRUSTED]: "Trusted Player",
          [CLIPBOARD_IMAGE_ROLE_ASSISTANT]: "Assistant GM",
          [CLIPBOARD_IMAGE_ROLE_GAMEMASTER]: "Gamemaster"
        };
      }
      var CLIPBOARD_IMAGE_SETTINGS_SCHEMA = Object.freeze([
        {
          key: "image-location",
          name: "Pasted media location",
          hint: "Folder where pasted media is saved.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: "image-location-source",
          name: "Pasted media source",
          hint: "File source where pasted media is saved.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: "image-location-bucket",
          name: "Pasted media bucket",
          hint: "Bucket used when pasted media is saved to an S3-compatible provider configured in Foundry.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: "upload-rules",
          name: "Upload rules",
          hint: "World policy for files stored by Paste Eater.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: "paste-rules",
          name: "Paste defaults",
          hint: "World rules for ordinary paste.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING,
          name: "Known upload roots",
          hint: "Internal support setting that records every configured upload root used by this world.",
          scope: "world",
          config: false,
          type: String
        },
        {
          key: CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING,
          name: "Verbose logging",
          hint: "Log detailed foundry-paste-eater diagnostics to the browser console for debugging.",
          scope: "client",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING,
          name: "Native paste modifier",
          hint: "Hold this key while pasting to let Foundry or your browser handle the paste. This applies to the canvas, chat, and fields on this client.",
          scope: "client",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_PASTE_BYPASS_SHIFT]: "Shift",
            [CLIPBOARD_IMAGE_PASTE_BYPASS_ALT]: "Alt / Option",
            [CLIPBOARD_IMAGE_PASTE_BYPASS_NONE]: "Disabled"
          }
        },
        {
          key: CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
          name: "Minimum role for canvas media paste",
          hint: "Lowest Foundry role allowed to create or replace tiles and tokens from pasted media.",
          scope: "world",
          config: true,
          type: String,
          choices: _clipboardGetRoleChoices,
          refreshTargets: ["sceneControls"]
        },
        {
          key: CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
          name: "Minimum role for canvas text paste",
          hint: "Lowest Foundry role allowed to create or update Journal-backed scene notes from pasted text or PDFs.",
          scope: "world",
          config: true,
          type: String,
          choices: _clipboardGetRoleChoices
        },
        {
          key: CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
          name: "Minimum role for chat media paste",
          hint: "Lowest Foundry role allowed to post pasted/uploaded media, PDFs, or audio into chat.",
          scope: "world",
          config: true,
          type: String,
          choices: _clipboardGetRoleChoices,
          refreshTargets: ["chat"]
        },
        {
          key: CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
          name: "Allow non-GMs to use scene controls",
          hint: "Show Foundry Paste Eater scene control buttons to non-GM users who meet the canvas media role requirement.",
          scope: "world",
          config: true,
          type: Boolean,
          refreshTargets: ["sceneControls"]
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
          name: "Enable chat media, PDF, and audio handling",
          hint: "Allow pasted, dropped, and uploaded media, PDFs, or audio in chat.",
          scope: "world",
          config: true,
          type: Boolean,
          refreshTargets: ["chat"]
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
          name: "Enable chat upload button",
          hint: "Show the Upload Chat Media, PDF, or Audio button next to the chat input when chat media handling is enabled.",
          scope: "world",
          config: true,
          type: Boolean,
          refreshTargets: ["chat"]
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
          name: "Allow token creation from pasted media",
          hint: "Create a new token when pasted media targets token creation.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
          name: "Allow tile creation from pasted media",
          hint: "Create a new tile when pasted media targets tile creation.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
          name: "Allow token art replacement",
          hint: "Allow pasted media to replace the selected tokens. Non-GMs are limited to tokens they can update.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
          name: "Allow tile art replacement",
          hint: "Allow pasted media to replace the selected tiles.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
          name: "Enable scene Paste Media, PDF, or Audio tool",
          hint: "Show the Paste Media, PDF, or Audio scene control button.",
          scope: "world",
          config: true,
          type: Boolean,
          refreshTargets: ["sceneControls"]
        },
        {
          key: CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
          name: "Enable scene Upload Media, PDF, or Audio tool",
          hint: "Show the Upload Media, PDF, or Audio scene control button.",
          scope: "world",
          config: true,
          type: Boolean,
          refreshTargets: ["sceneControls"]
        },
        {
          key: CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
          name: "Default empty-canvas paste target",
          hint: "Choose which placeable type should be created when pasted media is not replacing an existing tile or token.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER]: "Active layer",
            [CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE]: "Tile",
            [CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN]: "Token"
          }
        },
        {
          key: CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
          name: "Create backing Actors for pasted tokens",
          hint: "Generate an Actor for each newly pasted token so the token can be opened and edited normally.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
          name: "Backing Actor type for pasted tokens",
          hint: "Choose whether new pasted tokens ask each time, use the system default Actor type, or always create a specific Actor type when backing Actors are enabled.",
          scope: "world",
          config: true,
          type: String,
          choices: _clipboardGetPastedTokenActorTypeChoices
        },
        {
          key: CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
          name: "Lock pasted token rotation by default",
          hint: "When enabled, newly pasted tokens and their backing Actor prototype tokens start with visual rotation locked.",
          scope: "world",
          config: true,
          type: Boolean
        },
        {
          key: "public-link-checks",
          name: "Public chat web links",
          hint: "Check ordinary links for downloadable images or videos only in empty public chat. Private links stay text. Direct files keep their normal handling.",
          scope: "world",
          config: true,
          type: String,
          choices: { link: "Keep links editable", ask: "Ask before checking", approved: "Check approved hosts" }
        },
        {
          key: "public-link-hosts",
          name: "Approved public link hosts",
          hint: "Exact HTTPS hostnames separated by commas, without schemes, paths or wildcards. Only used for Check approved hosts.",
          scope: "world",
          config: true,
          type: String
        },
        {
          key: "attachment-limits",
          name: "Attachment limits",
          hint: 'Set per-paste limits as JSON, for example {"files":4,"source":16777216,"output":262144}. Sizes are bytes. Use {} to restore defaults. See the guide for all keys.',
          scope: "world",
          config: true,
          type: String
        },
        {
          key: "svg-upload-mode",
          name: "SVG upload format",
          hint: "Keep a self-contained SVG or convert it locally to a transparent PNG. Active or external content is always refused.",
          scope: "world",
          config: true,
          type: String,
          choices: { svg: "Keep SVG", png: "Transparent PNG", ask: "Ask each time", disabled: "Disable SVG paste" }
        },
        {
          key: CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
          name: "Chat media display",
          hint: "Choose how pasted media is rendered in chat messages.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW]: "Full preview",
            [CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL]: "Thumbnail",
            [CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY]: "Link only"
          }
        },
        {
          key: CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
          name: "Canvas text paste mode",
          hint: "Choose how pasted plain text behaves on the canvas.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES]: "Scene notes",
            [CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED]: "Disabled"
          }
        },
        {
          key: CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
          name: "Scene Paste Media prompt mode",
          hint: "Control whether the scene Paste Media, PDF, or Audio tool uses direct clipboard reads, the manual paste prompt, or the current browser-dependent auto behavior.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO]: "Auto",
            [CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS]: "Always show prompt",
            [CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER]: "Never show prompt"
          }
        },
        {
          key: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
          name: "Selected token image paste mode",
          hint: "Choose whether pasted images replace only the selected scene token, update the Actor portrait and linked token art, or ask each time for eligible linked tokens.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY]: "Scene token only",
            [CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART]: "Actor portrait + linked token art",
            [CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT]: "Ask each time"
          }
        },
        {
          key: CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
          name: "Upload path organization",
          hint: "Optionally append context, user, and month folders under the configured base destination to separate chat, canvas, document-art, and PDF uploads.",
          scope: "world",
          config: true,
          type: String,
          choices: {
            [CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT]: "Flat",
            [CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH]: "Context / user / month"
          }
        }
      ]);
      function _clipboardGetShippedDefaultValue(key) {
        return CLIPBOARD_IMAGE_SHIPPED_DEFAULTS[key]?.value;
      }
      function _clipboardGetShippedDefaultSettings({ scope = null, config = null } = {}) {
        return Object.fromEntries(
          Object.entries(CLIPBOARD_IMAGE_SHIPPED_DEFAULTS).filter(([, entry]) => {
            if (scope !== null && entry.scope !== scope) return false;
            if (config !== null && entry.config !== config) return false;
            return true;
          }).map(([key, entry]) => [key, entry.value])
        );
      }
      function _clipboardGetRegisteredSettingConfig(moduleId, key) {
        return game?.settings?.settings?.get?.(`${moduleId}.${key}`) || null;
      }
      function _clipboardGetSettingScope(key) {
        return _clipboardGetRegisteredSettingConfig(CLIPBOARD_IMAGE_MODULE_ID, key)?.scope || _clipboardGetRegisteredSettingConfig(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, key)?.scope || "world";
      }
      function _clipboardGetSettingsStorage(scope) {
        return game?.settings?.storage?.get?.(scope) || null;
      }
      function _clipboardGetStoredSettingDocument(moduleId, key) {
        const scope = _clipboardGetSettingScope(key);
        return _clipboardGetSettingsStorage(scope)?.get?.(`${moduleId}.${key}`) || null;
      }
      function _clipboardHasStoredSetting(moduleId, key) {
        return Boolean(_clipboardGetStoredSettingDocument(moduleId, key));
      }
      function _clipboardGetStoredSettingValue(moduleId, key) {
        const document2 = _clipboardGetStoredSettingDocument(moduleId, key);
        if (!document2 || !Object.hasOwn(document2, "value")) return void 0;
        return document2.value;
      }
      function _clipboardGetSetting(key) {
        const hasCurrentValue = _clipboardHasStoredSetting(CLIPBOARD_IMAGE_MODULE_ID, key);
        const legacyValue = _clipboardGetStoredSettingValue(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, key);
        if (!hasCurrentValue && legacyValue !== void 0) return legacyValue;
        return game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, key);
      }
      function _clipboardDescribeSettingValue(key, value) {
        const registeredConfig = _clipboardGetRegisteredSettingConfig(CLIPBOARD_IMAGE_MODULE_ID, key) || _clipboardGetRegisteredSettingConfig(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, key) || null;
        if (registeredConfig?.choices && Object.hasOwn(registeredConfig.choices, value)) {
          return String(registeredConfig.choices[value]);
        }
        if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
        if (value === "") return "(empty)";
        if (value === null || value === void 0) return "(unset)";
        return String(value);
      }
      module.exports = {
        CLIPBOARD_IMAGE_SHIPPED_DEFAULTS,
        CLIPBOARD_IMAGE_SETTINGS_MIGRATION_KEYS,
        CLIPBOARD_IMAGE_SETTINGS_SCHEMA,
        _clipboardGetRoleChoices,
        _clipboardGetShippedDefaultValue,
        _clipboardGetShippedDefaultSettings,
        _clipboardDescribeSettingValue,
        _clipboardGetRegisteredSettingConfig,
        _clipboardGetSettingScope,
        _clipboardGetSettingsStorage,
        _clipboardGetStoredSettingDocument,
        _clipboardHasStoredSetting,
        _clipboardGetStoredSettingValue,
        _clipboardGetSetting
      };
    }
  });

  // src/settings/paste-rules.js
  var require_paste_rules = __commonJS({
    "src/settings/paste-rules.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_FORM_APPLICATION } = require_constants();
      var { _clipboardGetSetting } = require_schema();
      var targets = {
        canvas: ["Empty canvas", ["image", "video", "text", "pdf", "audio"], "Map image, Journal pin or new sound"],
        Token: ["Selected Token", ["image", "video", "text", "pdf"], "Scene texture or associated handout"],
        Tile: ["Selected Tile", ["image", "video", "text", "pdf"], "Tile texture or associated handout"],
        Note: ["Selected Note", ["image", "text", "pdf"], "Icon or linked Journal page"],
        chat: ["Chat composer", ["image", "video", "pdf", "audio"], "Media card with draft and whisper checks"],
        field: ["Focused media field", ["image", "video", "pdf", "audio"], "Compatible editable source only"],
        editor: ["Rich text editor", ["audio", "video", "pdf", "text"], "Attachments or an opted-in system editor"],
        system: ["Game system imports", ["text"], "Text or JSON on a supported directory or sheet control"],
        picker: ["File Picker", ["image", "video", "audio", "pdf", "text", "font", "graphics", "texture"], "Upload to the focused grid"],
        playlist: ["Playlist", ["audio"], "Track changes still need confirmation"]
      };
      var labels = {
        inherit: "Inherit",
        native: "Use native paste",
        recommended: "Recommended",
        ask: "Ask",
        loop: "Ambient loop",
        once: "Non-looping sound",
        quiet: "Quiet audio card",
        local: "Scene Token only",
        normal: "Standard routing"
      };
      var framing = {
        token: "Token art",
        portrait: "Actor portraits",
        avatar: "User avatars",
        combatant: "Combatant portraits"
      };
      var skipped = /* @__PURE__ */ new Set();
      function shouldFrame(destination) {
        return Object.hasOwn(framing, destination) && !skipped.has(destination) && readPasteRules()["frame." + destination] !== "full";
      }
      function skipFraming(destination) {
        if (Object.hasOwn(framing, destination)) skipped.add(destination);
      }
      function resumeFraming(destination) {
        skipped.delete(destination);
      }
      function optionsFor(target, kind) {
        const options = ["inherit", "native", "recommended", "normal"];
        if (kind === "audio" && target === "canvas") options.push("ask", "once", "loop");
        if (kind === "audio" && target === "chat") options.push("ask", "quiet");
        if (kind === "image" && target === "Token") options.push("ask", "local");
        return options;
      }
      function readPasteRules() {
        try {
          const saved = JSON.parse(_clipboardGetSetting("paste-rules") || "{}");
          if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
        } catch {
        }
        return {};
      }
      function explainPasteRule(target, kind, rules = readPasteRules()) {
        if (!Object.hasOwn(targets, target) || !targets[target][1].includes(kind)) {
          return { action: "normal", source: "Standard compatibility checks" };
        }
        const key = target + "." + kind;
        const valid = (key2, kind2) => rules[key2] !== "inherit" && optionsFor(target, kind2).includes(rules[key2]);
        const specific = valid(key, kind);
        const general = valid(target);
        const source = specific ? "Media override" : general ? "Target default" : "World settings";
        let action = specific ? rules[key] : general ? rules[target] : "normal";
        const recommended = action === "recommended";
        if (action === "normal" || recommended) {
          action = "normal";
          if (kind === "audio" && target === "canvas") action = recommended ? "once" : "ask";
          if (kind === "audio" && target === "chat") action = recommended ? "quiet" : "ask";
          if (kind === "image" && target === "Token") {
            const mode = _clipboardGetSetting("selected-token-paste-mode");
            if (recommended || mode === "scene-only") action = "local";
            else action = mode === "actor-art" ? "normal" : "ask";
          }
        }
        return { action, source };
      }
      function pasteTarget(owner, context, kind) {
        if (owner.isChatTarget) return "chat";
        if (owner.playlistAudioTarget) return "playlist";
        if (!owner.isCanvasTarget) return "field";
        return kind === "audio" ? "canvas" : context?.replacementTarget?.documentName || "canvas";
      }
      function renderRules() {
        if (!game.user.isGM) return;
        const original = readPasteRules();
        const draft = { ...original };
        const dialog = document.createElement("dialog");
        dialog.className = "pe-paste-rules";
        dialog.setAttribute("aria-label", "Paste defaults");
        dialog.innerHTML = `<h2>Paste defaults</h2>
    <p>For ordinary paste. Native editing, permissions, draft privacy and confirmation before replacing recordings still apply. Explicit tools keep their own behavior.</p>
    <input type="search" aria-label="Filter rules" placeholder="Find a target or media type">
    <div class="pe-rule-list"></div>
    <label>GIPHY preview module ID (blank keeps links only)
      <input type="text" maxlength="80" data-provider="giphy" autocomplete="off">
    </label>
    <output aria-live="polite"></output>
    <footer><button type="button" data-action="recommend">Preview recommended</button>
    <button type="button" data-action="cancel">Cancel</button>
    <button type="button" data-action="save">Save changes</button></footer>`;
        const list = dialog.querySelector(".pe-rule-list");
        const filter = dialog.querySelector("input");
        const button = (action) => (
          /** @type {HTMLButtonElement} */
          dialog.querySelector('[data-action="' + action + '"]')
        );
        const rows = [];
        const set = (key, value) => {
          if (value === "inherit") delete draft[key];
          else draft[key] = value;
        };
        const provider = (
          /** @type {HTMLInputElement} */
          dialog.querySelector("[data-provider]")
        );
        provider.value = draft.giphy || "";
        provider.oninput = () => {
          const id = provider.value.trim();
          if (id) draft.giphy = id;
          else delete draft.giphy;
          refresh();
        };
        function refresh() {
          const query = filter.value.trim().toLowerCase();
          let changes = Number(original.giphy !== draft.giphy);
          for (const { key, target, kind, row, select, result, search } of rows) {
            if (target === "frame") {
              row.hidden = !search.includes(query);
              select.value = draft[key] === "full" ? "full" : "ask";
              const changed2 = original[key] !== draft[key];
              changes += Number(changed2);
              row.classList.toggle("changed", changed2);
              result.textContent = select.value === "full" ? "Keep every pixel" : "Preview before upload";
              continue;
            }
            row.hidden = !search.includes(query) && (kind || !targets[target][1].some((k) => k.includes(query)));
            select.value = optionsFor(target, kind).includes(draft[key]) ? draft[key] : "inherit";
            const changed = original[key] !== draft[key];
            changes += Number(changed);
            row.classList.toggle("changed", changed);
            const { action, source } = explainPasteRule(target, kind, draft);
            const before = explainPasteRule(target, kind, original);
            const previous = before.action !== action ? labels[before.action] + " \u2192 " : "";
            result.textContent = kind ? previous + labels[action] + " \xB7 " + source : changed ? (labels[original[key]] || "Inherit") + " \u2192 " + labels[select.value] : targets[target][2];
          }
          dialog.querySelector("output").textContent = changes + (changes === 1 ? " pending change" : " pending changes") + " across all targets";
          button("save").disabled = !changes || draft.giphy && !/^[\w-]{1,80}$/.test(draft.giphy);
        }
        for (const [target, [name, kinds, example]] of Object.entries(targets)) {
          for (const kind of [null, ...kinds]) {
            const key = kind ? target + "." + kind : target;
            const row = document.createElement("div");
            row.innerHTML = "<label></label><select></select><span></span><button type='button'>Reset</button>";
            const label = row.querySelector("label");
            const select = row.querySelector("select");
            const result = row.querySelector("span");
            const reset = row.querySelector("button");
            label.textContent = kind || name;
            label.htmlFor = select.id = "pe-rule-" + key;
            select.setAttribute("aria-label", name + " " + (kind || "default"));
            for (const value of optionsFor(target, kind)) select.add(new Option(labels[value], value));
            if (!kind) row.classList.add("target");
            select.onchange = () => {
              set(key, select.value);
              refresh();
            };
            reset.onclick = () => {
              delete draft[key];
              refresh();
            };
            rows.push({ key, target, kind, row, select, result, search: [name, kind, example].join(" ").toLowerCase() });
            list.append(row);
          }
        }
        for (const [destination, name] of Object.entries(framing)) {
          const key = "frame." + destination;
          const row = document.createElement("div");
          row.innerHTML = "<label></label><select></select><span></span><button type='button'>Reset</button>";
          const label = row.querySelector("label");
          const select = row.querySelector("select");
          label.textContent = "Framing \xB7 " + name;
          label.htmlFor = select.id = "pe-rule-" + key;
          select.add(new Option("Ask", "ask"));
          select.add(new Option("Use full image", "full"));
          select.onchange = () => {
            set(key, select.value === "ask" ? "inherit" : "full");
            refresh();
          };
          row.querySelector("button").onclick = () => {
            delete draft[key];
            refresh();
          };
          rows.push({
            key,
            target: "frame",
            kind: destination,
            row,
            select,
            result: row.querySelector("span"),
            search: "framing crop image " + name.toLowerCase()
          });
          list.append(row);
        }
        filter.oninput = refresh;
        button("recommend").onclick = () => {
          for (const { key, kind } of rows) set(key, kind ? "inherit" : "recommended");
          refresh();
        };
        button("cancel").onclick = () => dialog.close();
        button("save").onclick = async () => {
          if (!game.user.isGM || JSON.stringify(readPasteRules()) !== JSON.stringify(original)) {
            ui.notifications.warn("Paste defaults changed. Reopen this panel before saving.");
            return;
          }
          button("save").disabled = true;
          try {
            await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "paste-rules", JSON.stringify(draft));
            dialog.close();
          } catch {
            ui.notifications.warn("Unable to save paste defaults.");
            refresh();
          }
        };
        dialog.onclose = () => dialog.remove();
        refresh();
        document.body.append(dialog);
        dialog.showModal();
        return dialog;
      }
      var PasteRulesConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        render() {
          return renderRules();
        }
      };
      module.exports = { PasteRulesConfig, explainPasteRule, pasteTarget, readPasteRules, shouldFrame, skipFraming, resumeFraming };
    }
  });

  // src/transfer-text.js
  var require_transfer_text = __commonJS({
    "src/transfer-text.js"(exports, module) {
      function _clipboardReadDataTransferText(dataTransfer, mimeType, deniedValue = "") {
        try {
          return dataTransfer?.getData?.(mimeType) || "";
        } catch {
          return deniedValue;
        }
      }
      function _clipboardParseClipboardHtml(html) {
        const template = document.createElement("template");
        template.innerHTML = html;
        for (const node of template.content.querySelectorAll("script, style, noscript, title")) node.remove();
        return template.content;
      }
      function _clipboardGetTransferFile(item) {
        try {
          return item?.getAsFile?.() || null;
        } catch {
          return null;
        }
      }
      module.exports = { _clipboardGetTransferFile, _clipboardParseClipboardHtml, _clipboardReadDataTransferText };
    }
  });

  // src/storage/budgets.js
  var require_budgets = __commonJS({
    "src/storage/budgets.js"(exports, module) {
      var { _clipboardGetSetting } = require_schema();
      var MiB = 1024 * 1024;
      var defaults = Object.freeze({
        files: 32,
        source: 64 * MiB,
        input: 128 * MiB,
        network: 64 * MiB,
        output: 64 * MiB,
        stored: 80 * MiB,
        memory: 512 * MiB,
        edge: 16384,
        pixels: 64e6,
        framePixels: 256e6,
        timeoutMs: 3e4,
        pages: 0,
        seconds: 0,
        previewPages: 1,
        previewEdge: 512,
        previewPixels: 256e3,
        previewBytes: MiB,
        previewMs: 5e3
      });
      function refuse(reason) {
        throw Object.assign(new Error(reason), { clipboardFileRejected: true, clipboardBudget: true });
      }
      function limits() {
        let rules;
        try {
          rules = JSON.parse(_clipboardGetSetting("attachment-limits") ?? "{}");
        } catch {
          rules = null;
        }
        if (!rules || typeof rules !== "object" || Array.isArray(rules) || Object.entries(rules).some(([key, n]) => !Object.hasOwn(defaults, key) || !Number.isSafeInteger(n) || (key === "previewPages" ? n < 0 || n > 1 : n < 1) || ["timeoutMs", "previewMs"].includes(key) && n > 2147483647)) {
          refuse("Check Attachment limits. Use positive whole numbers and set previewPages to 0 or 1.");
        }
        return { ...defaults, ...rules };
      }
      function check(size, cap, name) {
        if (!Number.isFinite(size) || size < 0 || size > cap) {
          refuse("Attachment exceeds the " + name + " limit (" + cap + ") or cannot be measured. Choose a smaller file.");
        }
      }
      function checkBatch(files, count = files.length) {
        const rules = limits();
        check(count, rules.files, "file count");
        let bytes = 0;
        for (const file of files) {
          check(file.size, rules.source, "source bytes");
          bytes += file.size;
        }
        check(bytes, rules.input, "combined input bytes");
        return bytes;
      }
      function allowTransfer(transfer) {
        try {
          const files = Array.from(transfer?.files || []);
          const items = Array.from(transfer?.items || []).filter((item) => item.kind === "file");
          if (items.length > files.length) {
            for (const item of items.slice(files.length)) {
              const file = require_transfer_text()._clipboardGetTransferFile(item);
              if (file) files.push(file);
            }
          }
          const count = Math.max(files.length, items.length);
          const { _clipboardReadDataTransferText } = require_transfer_text();
          for (const type of ["text/html", "text/plain", "text/uri-list"]) {
            const value = _clipboardReadDataTransferText(transfer, type);
            if (type === "text/html" && value) check(value.length, 16 * MiB, "clipboard HTML length");
            if (/data:[^,\s]+[,;]/i.test(value)) files.push(new Blob([value]));
          }
          if (count || files.length) checkBatch(files, count);
          return true;
        } catch (error) {
          ui.notifications.warn(error.message);
          return false;
        }
      }
      function checkOutput(...files) {
        const rules = limits();
        let total = 0;
        for (const file of files) {
          check(file.size, rules.output, "output bytes");
          total += file.size;
        }
        check(total, rules.stored, "total stored bytes");
      }
      function checkDimensions(width, height, frames = 1) {
        const rules = limits();
        if (!(width > 0 && height > 0 && frames >= 1)) refuse("Cannot verify attachment dimensions or frames.");
        check(Math.max(width, height), rules.edge, "long edge");
        const pixels = width * height;
        check(pixels, rules.pixels, "pixel count");
        check(pixels * frames, rules.framePixels, "animation frame pixels");
        check(pixels * 8, rules.memory, "working memory bytes");
      }
      function checkDuration(seconds) {
        const rules = limits();
        if (rules.seconds) check(seconds, rules.seconds, "duration in seconds");
      }
      async function bounded(work, cancel, signal, timeoutMs = Infinity) {
        const controller = new AbortController();
        const stop = () => controller.abort();
        const timer = setTimeout(stop, Math.min(limits().timeoutMs, timeoutMs));
        signal?.addEventListener("abort", stop);
        try {
          const aborted = new Promise((_, reject) => {
            controller.signal.addEventListener("abort", () => {
              cancel?.();
              reject(Object.assign(new Error("Attachment processing timed out or was canceled. Try a smaller file."), {
                clipboardFileRejected: true,
                clipboardBudget: true
              }));
            }, { once: true });
          });
          if (signal?.aborted) {
            stop();
            return await aborted;
          }
          return await Promise.race([work(controller.signal), aborted]);
        } finally {
          clearTimeout(timer);
          signal?.removeEventListener("abort", stop);
        }
      }
      module.exports = { limits, check, refuse, checkBatch, allowTransfer, checkOutput, checkDimensions, checkDuration, bounded };
    }
  });

  // src/storage/preflight.js
  var require_preflight = __commonJS({
    "src/storage/preflight.js"(exports, module) {
      var { bounded, check, checkDimensions, limits, refuse } = require_budgets();
      function gifFrames(data) {
        const table = (packed) => packed & 128 ? 6 << (packed & 7) : 0;
        let offset = 13 + table(data[10]);
        let frames = 0;
        while (offset < data.length) {
          const marker = data[offset++];
          if (marker === 59) return frames;
          if (marker === 33) offset++;
          else if (marker === 44) {
            frames++;
            offset += 10 + table(data[offset + 8]);
          } else break;
          while (data[offset]) offset += data[offset] + 1;
          offset++;
        }
        refuse("Cannot verify GIF frame count. Export the animation again.");
      }
      function rasterHeader(data, type) {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const u16 = (offset) => view.getUint16(offset, true);
        if (type === "image/gif") return [u16(6), u16(8), gifFrames(data)];
        if (type === "image/png" || type === "image/apng") {
          let frames = 1;
          for (let i = 8; i + 8 <= data.length; i += view.getUint32(i) + 12) {
            const tag = view.getUint32(i + 4);
            if (tag === 1229209940) break;
            if (tag === 1633899596) frames = view.getUint32(i + 8);
          }
          return [view.getUint32(16), view.getUint32(20), frames];
        }
        if (type === "image/jpeg") {
          for (let i = 2; i + 8 < data.length && data[i] === 255; ) {
            const marker = data[++i];
            if (marker === 255) continue;
            if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) {
              return [view.getUint16(i + 6), view.getUint16(i + 4)];
            }
            i += 1 + view.getUint16(i + 1);
          }
        }
        if (type === "image/webp") {
          const tag = view.getUint32(12);
          if (tag === 1448097824) return [u16(26) & 16383, u16(28) & 16383];
          if (tag === 1448097868) return [1 + (u16(21) & 16383), 1 + (view.getUint32(21, true) >> 14 & 16383)];
          if (tag === 1448097880) {
            let frames = 0;
            for (let i = 12; i + 8 <= data.length; ) {
              if (view.getUint32(i) === 1095650630) frames++;
              const size = view.getUint32(i + 4, true);
              i += 8 + size + (size & 1);
            }
            return [1 + (view.getUint32(24, true) & 16777215), 1 + (view.getUint32(26, true) >>> 8), data[20] & 2 ? frames : 1];
          }
        }
        if (type === "image/bmp") return [view.getInt32(18, true), Math.abs(view.getInt32(22, true))];
        if (type === "image/x-icon") return [256, 256, u16(4)];
        if (type === "image/tiff" && data.length >= 12) {
          const le = data[0] === 73;
          const directory = view.getUint32(4, le);
          const count = view.getUint16(directory, le);
          const size = [0, 0];
          for (let i = 0; i < count; i++) {
            const entry = directory + 2 + 12 * i;
            const tag = view.getUint16(entry, le);
            if (tag !== 256 && tag !== 257) continue;
            size[tag - 256] = view.getUint16(entry + 2, le) === 3 ? view.getUint16(entry + 8, le) : view.getUint32(entry + 8, le);
          }
          if (!view.getUint32(directory + 2 + 12 * count, le)) return size;
        }
        if (type === "image/avif") {
          const prefix = new TextDecoder("latin1").decode(data.subarray(0, 65536));
          const offset = prefix.indexOf("ispe");
          if (offset >= 0 && !prefix.slice(0, 64).includes("avis")) {
            return [view.getUint32(offset + 8), view.getUint32(offset + 12)];
          }
        }
        refuse("Cannot verify image dimensions or animation. Export a PNG or JPEG.");
      }
      async function preflightImage(blob, type, prefix, readBytes) {
        const length = type === "image/gif" || type === "image/webp" ? blob.size : Math.min(blob.size, 1024 * 1024);
        check(length, limits().memory, "working memory bytes");
        const bytes = length > prefix.length ? await readBytes(blob.slice(0, length)) : prefix;
        const [width, height, frames] = rasterHeader(bytes, type);
        checkDimensions(width, height, frames);
      }
      async function checkPdfPages(blob, readBytes) {
        const { pages, memory } = limits();
        if (!pages) return;
        check(blob.size, memory, "working memory bytes");
        const parser = globalThis.pdfjsLib || globalThis.PDFJS;
        if (!parser?.getDocument) refuse("Cannot verify the page limit without a PDF reader. Ask the GM for help.");
        const task = parser.getDocument({ data: await readBytes(blob), isEvalSupported: false, disableAutoFetch: true });
        try {
          const doc = await bounded(() => task.promise);
          check(doc.numPages, pages, "PDF pages");
        } finally {
          await task.destroy();
        }
      }
      module.exports = { preflightImage, checkPdfPages, rasterHeader };
    }
  });

  // src/storage/artifacts.js
  var require_artifacts = __commonJS({
    "src/storage/artifacts.js"(exports, module) {
      var { check, checkOutput, limits, refuse } = require_budgets();
      var derivatives = /* @__PURE__ */ new WeakSet();
      var recent = [];
      var active;
      function markDerivative(file) {
        derivatives.add(file);
        return file;
      }
      function artifactKind(file) {
        return derivatives.has(file) ? "derivative" : "original";
      }
      function checkArtifacts(artifacts) {
        checkOutput(...artifacts);
        const rules = limits();
        for (const { kind, size } of artifacts) {
          if (kind === "preview" || kind === "poster") check(size, rules.previewBytes, "preview bytes");
          else if (!["derivative", "original"].includes(kind)) refuse("Unknown attachment output.");
        }
      }
      function startUploads() {
        active = { files: [], pending: /* @__PURE__ */ new Set(), attempts: 0, attemptedBytes: 0 };
      }
      function finishUploads(completed) {
        const operation = active;
        active = null;
        if (!operation?.attempts) return;
        const { files, attempts } = operation;
        const incomplete = files.length > 0 && (!completed || attempts > files.length);
        if (game.user.isGM) {
          recent.unshift({ files, attempts, attemptedBytes: operation.attemptedBytes, incomplete, measuredAt: Date.now() });
          if (recent.length > 100) recent.pop();
        }
        if (incomplete) {
          const bytes = files.reduce((total, file) => total + file.size, 0);
          ui.notifications.warn("Upload incomplete. " + bytes + " bytes were saved. Review the destination before retrying.");
        }
      }
      function recentUploads() {
        return game.user.isGM ? recent : [];
      }
      async function writeArtifact(file, destination, kind, write) {
        const operation = active;
        const artifact = { size: file.size, kind };
        checkArtifacts(operation ? [...operation.files, ...operation.pending, artifact] : [artifact]);
        if (operation) {
          operation.pending.add(artifact);
          operation.attempts++;
          operation.attemptedBytes += file.size;
        }
        try {
          const result = await write();
          if (operation && result?.path && !result.error) {
            const { source, bucket = "", target } = destination;
            const path = String(result.path).split(/[?#]/, 1)[0];
            operation.files.push({ ...artifact, source, bucket, target, path });
          }
          return result;
        } finally {
          operation?.pending.delete(artifact);
        }
      }
      module.exports = { startUploads, finishUploads, recentUploads, writeArtifact, checkArtifacts, markDerivative, artifactKind };
    }
  });

  // src/media.js
  var require_media = __commonJS({
    "src/media.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_AUDIO_EXTENSIONS,
        CLIPBOARD_IMAGE_IMAGE_EXTENSIONS,
        CLIPBOARD_IMAGE_VIDEO_EXTENSIONS
      } = require_constants();
      var { _clipboardLog } = require_diagnostics();
      function _clipboardNormalizeMimeType(value) {
        return value?.split(";").shift()?.trim()?.toLowerCase() || "";
      }
      function _clipboardGetFilenameExtension(filename) {
        const value = String(filename || "").split(/[?#]/).shift()?.trim() || "";
        const leaf = value.split("/").pop() || value;
        const dotIndex = leaf.lastIndexOf(".");
        if (dotIndex <= 0 || dotIndex === leaf.length - 1) return "";
        return leaf.slice(dotIndex + 1).trim().toLowerCase();
      }
      function _clipboardNormalizeAudioExtension(extension) {
        const normalized = String(extension || "").trim().toLowerCase().replace(/^\./, "");
        if (normalized === "midi") return "mid";
        return normalized;
      }
      function _clipboardGetFileExtension(blob) {
        const normalizedMimeType = _clipboardNormalizeMimeType(blob?.type);
        const extension = _clipboardGetFilenameExtension(blob?.name);
        if (normalizedMimeType === "image/tiff") return "tiff";
        if (normalizedMimeType === "image/jpg") return "jpg";
        if (_clipboardIsMediaMimeType(normalizedMimeType)) {
          const formats = _clipboardIsVideoMimeType(normalizedMimeType) ? CLIPBOARD_IMAGE_VIDEO_EXTENSIONS : CLIPBOARD_IMAGE_IMAGE_EXTENSIONS;
          if (formats.has(extension) && _clipboardGetMimeTypeFromFilename(blob.name) === normalizedMimeType) return extension;
          if (normalizedMimeType === "video/ogg") return "ogv";
          if (normalizedMimeType === "video/x-m4v") return "m4v";
          if (normalizedMimeType === "image/vnd.microsoft.icon") return "ico";
          const suffix = normalizedMimeType.split("/")[1].replace("jpeg", "jpg").replace("svg+xml", "svg").replace("x-icon", "ico");
          if (formats.has(suffix)) return suffix;
        }
        if (extension) return _clipboardNormalizeAudioExtension(extension);
        const audioExtension = _clipboardGetAudioExtensionFromMimeType(normalizedMimeType);
        if (audioExtension) return audioExtension;
        return normalizedMimeType.split("/").pop()?.split("+")[0] || "png";
      }
      function _clipboardParseSupportedUrl(value) {
        if (!value) return null;
        try {
          const url = new URL(value);
          if (!["http:", "https:", "data:", "blob:"].includes(url.protocol)) return null;
          return url.href;
        } catch (error) {
          return null;
        }
      }
      function _clipboardGetFilenameFromUrl(url) {
        const parsedUrl = _clipboardParseSupportedUrl(url);
        if (!parsedUrl) return "";
        const urlObject = new URL(parsedUrl);
        if (!["http:", "https:"].includes(urlObject.protocol)) return "";
        let filename = urlObject.pathname.split("/").pop() || "";
        try {
          filename = decodeURIComponent(filename);
        } catch (error) {
        }
        return filename === "/" ? "" : filename;
      }
      function _clipboardLooksLikeImageFilename(filename) {
        return CLIPBOARD_IMAGE_IMAGE_EXTENSIONS.has(_clipboardGetFilenameExtension(filename));
      }
      function _clipboardLooksLikeVideoFilename(filename) {
        const extension = _clipboardGetFilenameExtension(filename);
        if (!extension) return false;
        const foundryVideoHelper = globalThis.foundry?.helpers?.media?.VideoHelper;
        if (foundryVideoHelper?.hasVideoExtension?.(filename)) return true;
        return CLIPBOARD_IMAGE_VIDEO_EXTENSIONS.has(extension);
      }
      function _clipboardGetFoundryAudioHelper() {
        return globalThis.foundry?.audio?.AudioHelper || globalThis.AudioHelper || null;
      }
      function _clipboardFoundryAudioHelperHasAudioExtension(filename) {
        const audioHelper = _clipboardGetFoundryAudioHelper();
        if (typeof audioHelper?.hasAudioExtension !== "function") return false;
        try {
          return Boolean(audioHelper.hasAudioExtension(filename));
        } catch {
          return false;
        }
      }
      function _clipboardGetRuntimeAudioExtensions() {
        const runtimeExtensions = globalThis.CONST?.AUDIO_FILE_EXTENSIONS;
        if (!runtimeExtensions) return CLIPBOARD_IMAGE_AUDIO_EXTENSIONS;
        const values = Array.isArray(runtimeExtensions) ? runtimeExtensions : Object.values(runtimeExtensions);
        const normalizedValues = values.map((value) => _clipboardNormalizeAudioExtension(value)).filter(Boolean);
        return normalizedValues.length ? /* @__PURE__ */ new Set([...normalizedValues, "midi"]) : CLIPBOARD_IMAGE_AUDIO_EXTENSIONS;
      }
      function _clipboardLooksLikeAudioFilename(filename, { explicitAudioContext = false } = {}) {
        const extension = _clipboardNormalizeAudioExtension(_clipboardGetFilenameExtension(filename));
        if (!extension) return false;
        if (extension === "webm" && !explicitAudioContext) return false;
        if (_clipboardFoundryAudioHelperHasAudioExtension(filename)) return true;
        return _clipboardGetRuntimeAudioExtensions().has(extension) || CLIPBOARD_IMAGE_AUDIO_EXTENSIONS.has(extension);
      }
      function _clipboardLooksLikePdfFilename(filename) {
        return _clipboardGetFilenameExtension(filename) === "pdf";
      }
      function _clipboardIsImageMimeType(mimeType) {
        return _clipboardNormalizeMimeType(mimeType).startsWith("image/");
      }
      function _clipboardIsManifestMimeType(type) {
        return /^(?:audio|video|application|text)\/(?:x-)?(?:mpeg-?url|m3u8?|scpls|pls|vnd\.apple\.mpegurl|dash\+xml|rss\+xml|atom\+xml|xspf\+xml|ms-asf|asx|vtt|subrip|srt|cue|cue-sheet)$/i.test(_clipboardNormalizeMimeType(type));
      }
      function _clipboardIsVideoMimeType(mimeType) {
        return !_clipboardIsManifestMimeType(mimeType) && _clipboardNormalizeMimeType(mimeType).startsWith("video/");
      }
      function _clipboardIsPdfMimeType(mimeType) {
        const normalized = _clipboardNormalizeMimeType(mimeType);
        return normalized === "application/pdf" || normalized === "application/x-pdf";
      }
      function _clipboardIsAudioMimeType(mimeType) {
        return !_clipboardIsManifestMimeType(mimeType) && _clipboardNormalizeMimeType(mimeType).startsWith("audio/");
      }
      function _clipboardIsMediaMimeType(mimeType) {
        return _clipboardIsImageMimeType(mimeType) || _clipboardIsVideoMimeType(mimeType);
      }
      function _clipboardDeclaredType(blob, hint) {
        const type = _clipboardNormalizeMimeType(blob?.type);
        return type && type !== "application/octet-stream" ? type : _clipboardNormalizeMimeType(hint);
      }
      function _clipboardGetMediaKind({ blob, filename, mimeType, src } = {}) {
        const normalizedMimeType = _clipboardDeclaredType(blob, mimeType);
        if (_clipboardIsManifestMimeType(normalizedMimeType)) return null;
        if (_clipboardIsVideoMimeType(normalizedMimeType)) return "video";
        if (_clipboardIsImageMimeType(normalizedMimeType)) return "image";
        if (_clipboardIsAudioMimeType(normalizedMimeType) || _clipboardIsPdfMimeType(normalizedMimeType)) return null;
        const candidate = filename || (src ? _clipboardGetFilenameFromUrl(src) || src : "");
        if (_clipboardLooksLikeVideoFilename(candidate)) return "video";
        if (_clipboardLooksLikeImageFilename(candidate)) return "image";
        return null;
      }
      function _clipboardGetAudioKind({ blob, filename, mimeType, src, explicitAudioContext = false } = {}) {
        const normalizedMimeType = _clipboardDeclaredType(blob, mimeType);
        if (_clipboardIsManifestMimeType(normalizedMimeType)) return null;
        if (_clipboardIsAudioMimeType(normalizedMimeType)) return "audio";
        if (_clipboardIsMediaMimeType(normalizedMimeType) || _clipboardIsPdfMimeType(normalizedMimeType)) return null;
        const candidate = filename || blob?.name || (src ? _clipboardGetFilenameFromUrl(src) || src : "");
        if (_clipboardLooksLikeAudioFilename(candidate, { explicitAudioContext })) return "audio";
        return null;
      }
      function _clipboardIsSupportedMediaBlob(blob) {
        return Boolean(blob && _clipboardGetMediaKind({ blob, filename: blob.name }));
      }
      function _clipboardIsPdfBlob(blob, { filename = "", mimeType = "" } = {}) {
        if (!blob) return false;
        if (_clipboardIsMediaMimeType(blob.type || mimeType) || _clipboardIsAudioMimeType(blob.type || mimeType)) return false;
        return _clipboardIsPdfMimeType(mimeType || blob.type) || _clipboardLooksLikePdfFilename(filename || blob.name);
      }
      function _clipboardIsAudioBlob(blob, { filename = "", mimeType = "", explicitAudioContext = false } = {}) {
        if (!blob) return false;
        return Boolean(_clipboardGetAudioKind({
          blob,
          filename: filename || blob.name,
          mimeType: mimeType || blob.type,
          explicitAudioContext
        }));
      }
      function _clipboardIsGifMedia({ blob, filename, mimeType, src } = {}) {
        const normalizedMimeType = _clipboardNormalizeMimeType(mimeType || blob?.type);
        if (_clipboardIsMediaMimeType(normalizedMimeType)) return normalizedMimeType === "image/gif";
        const candidate = filename || blob?.name || (src ? _clipboardGetFilenameFromUrl(src) || src : "");
        return _clipboardGetFilenameExtension(candidate) === "gif";
      }
      function _clipboardIsMediaFileCandidate(file) {
        if (!file?.size || /[\\/:?#\p{Cc}]/u.test(file.name || "")) return false;
        const type = _clipboardNormalizeMimeType(file.type);
        const extension = _clipboardGetFilenameExtension(file.name);
        if (type && !["application/octet-stream", "binary/octet-stream", "application/ogg"].includes(type) && !_clipboardIsMediaMimeType(type) && !_clipboardIsPdfMimeType(type) && !_clipboardIsAudioMimeType(type)) return false;
        return !extension || extension === "pdf" || CLIPBOARD_IMAGE_IMAGE_EXTENSIONS.has(extension) || CLIPBOARD_IMAGE_VIDEO_EXTENSIONS.has(extension) || CLIPBOARD_IMAGE_AUDIO_EXTENSIONS.has(extension);
      }
      function _clipboardCoerceMediaFile(blob, { filename = "", mimeType = "" } = {}) {
        if (!_clipboardIsMediaFileCandidate(blob)) return null;
        const candidateFilename = filename || (blob instanceof File ? blob.name : "") || "pasted_image";
        const resolvedMediaKind = _clipboardGetMediaKind({
          blob,
          filename: candidateFilename,
          mimeType
        });
        if (!resolvedMediaKind) return null;
        const normalizedBlobType = _clipboardNormalizeMimeType(blob.type);
        let resolvedMimeType = _clipboardDeclaredType(blob, mimeType);
        if (!_clipboardIsMediaMimeType(resolvedMimeType)) {
          resolvedMimeType = _clipboardGetMimeTypeFromFilename(candidateFilename);
        }
        const typedBlob = normalizedBlobType === resolvedMimeType ? blob : new Blob([blob], { type: resolvedMimeType });
        const resolvedFilename = _clipboardEnsureFilenameExtension(candidateFilename, typedBlob);
        if (blob instanceof File && blob.name === resolvedFilename && normalizedBlobType === resolvedMimeType) {
          return blob;
        }
        return new File([typedBlob], resolvedFilename, { type: typedBlob.type });
      }
      function _clipboardCoercePdfFile(blob, { filename = "", mimeType = "" } = {}) {
        if (!_clipboardIsMediaFileCandidate(blob) || !_clipboardIsPdfBlob(blob, { filename, mimeType })) return null;
        const candidateFilename = filename || (blob instanceof File ? blob.name : "") || "pasted_pdf.pdf";
        const resolvedFilename = _clipboardLooksLikePdfFilename(candidateFilename) ? candidateFilename : `${candidateFilename.replace(/\.[^./]+$/, "") || "pasted_pdf"}.pdf`;
        const normalizedBlobType = _clipboardNormalizeMimeType(blob.type);
        const resolvedMimeType = _clipboardIsPdfMimeType(normalizedBlobType) ? normalizedBlobType : "application/pdf";
        const typedBlob = normalizedBlobType === resolvedMimeType ? blob : new Blob([blob], { type: resolvedMimeType });
        if (blob instanceof File && blob.name === resolvedFilename && normalizedBlobType === resolvedMimeType) {
          return blob;
        }
        return new File([typedBlob], resolvedFilename, { type: resolvedMimeType });
      }
      function _clipboardCoerceAudioFile(blob, { filename = "", mimeType = "", explicitAudioContext = false } = {}) {
        if (!_clipboardIsMediaFileCandidate(blob) || !_clipboardIsAudioBlob(blob, { filename, mimeType, explicitAudioContext })) return null;
        const candidateFilename = filename || (blob instanceof File ? blob.name : "") || "pasted_audio";
        const candidateExtension = _clipboardNormalizeAudioExtension(_clipboardGetFilenameExtension(candidateFilename));
        const normalizedBlobType = _clipboardNormalizeMimeType(blob.type);
        const declared = _clipboardIsAudioMimeType(normalizedBlobType) ? normalizedBlobType : _clipboardNormalizeMimeType(mimeType);
        const extension = _clipboardIsAudioMimeType(declared) ? _clipboardGetAudioExtensionFromMimeType(declared) : candidateExtension;
        if (!CLIPBOARD_IMAGE_AUDIO_EXTENSIONS.has(extension)) return null;
        const resolvedFilename = `${candidateFilename.replace(/\.[^./]+$/, "") || "pasted_audio"}.${extension}`;
        const resolvedMimeType = _clipboardIsAudioMimeType(declared) ? declared : _clipboardGetAudioMimeTypeFromFilename(resolvedFilename);
        const typedBlob = normalizedBlobType === resolvedMimeType ? blob : new Blob([blob], { type: resolvedMimeType });
        if (blob instanceof File && blob.name === resolvedFilename && normalizedBlobType === resolvedMimeType) {
          return blob;
        }
        return new File([typedBlob], resolvedFilename, { type: normalizedBlobType === resolvedMimeType ? blob.type : resolvedMimeType });
      }
      function _clipboardGetAudioExtensionFromMimeType(mimeType) {
        switch (_clipboardNormalizeMimeType(mimeType)) {
          case "audio/aac":
            return "aac";
          case "audio/flac":
          case "audio/x-flac":
            return "flac";
          case "audio/m4a":
          case "audio/mp4":
          case "audio/x-m4a":
            return "m4a";
          case "audio/mid":
          case "audio/midi":
          case "audio/x-midi":
            return "mid";
          case "audio/mp3":
          case "audio/mpeg":
            return "mp3";
          case "audio/ogg":
            return "ogg";
          case "audio/opus":
            return "opus";
          case "audio/wav":
          case "audio/wave":
          case "audio/x-wav":
            return "wav";
          case "audio/webm":
            return "webm";
          default:
            return "";
        }
      }
      function _clipboardGetAudioMimeTypeFromFilename(filename) {
        switch (_clipboardNormalizeAudioExtension(_clipboardGetFilenameExtension(filename))) {
          case "aac":
            return "audio/aac";
          case "flac":
            return "audio/flac";
          case "m4a":
            return "audio/mp4";
          case "mid":
            return "audio/midi";
          case "mp3":
            return "audio/mpeg";
          case "ogg":
            return "audio/ogg";
          case "opus":
            return "audio/opus";
          case "wav":
            return "audio/wav";
          case "webm":
            return "audio/webm";
          default:
            return "audio/mpeg";
        }
      }
      function _clipboardGetMimeTypeFromFilename(filename) {
        switch (_clipboardGetFilenameExtension(filename)) {
          case "apng":
            return "image/apng";
          case "avif":
            return "image/avif";
          case "bmp":
            return "image/bmp";
          case "gif":
            return "image/gif";
          case "ico":
            return "image/x-icon";
          case "jpg":
          case "jpeg":
            return "image/jpeg";
          case "png":
            return "image/png";
          case "tif":
          case "tiff":
            return "image/tiff";
          case "svg":
            return "image/svg+xml";
          case "webp":
            return "image/webp";
          case "m4v":
          case "mp4":
            return "video/mp4";
          case "mpeg":
          case "mpg":
            return "video/mpeg";
          case "ogv":
            return "video/ogg";
          case "webm":
            return "video/webm";
          case "pdf":
            return "application/pdf";
          case "aac":
          case "flac":
          case "m4a":
          case "mid":
          case "midi":
          case "mp3":
          case "ogg":
          case "opus":
          case "wav":
            return _clipboardGetAudioMimeTypeFromFilename(filename);
          default:
            return "image/png";
        }
      }
      function _clipboardEnsureFilenameExtension(filename, blob) {
        const resolvedExtension = _clipboardGetFileExtension(blob);
        const currentExtension = _clipboardGetFilenameExtension(filename);
        if (currentExtension === resolvedExtension && filename) return filename;
        const baseName = filename?.replace(/\.[^./]+$/, "") || `pasted_image_${Date.now()}`;
        return `${baseName}.${resolvedExtension}`;
      }
      function _clipboardGetTileVideoData(mediaKind) {
        if (mediaKind !== "video") return void 0;
        return {
          autoplay: true,
          loop: true,
          volume: 0
        };
      }
      function _clipboardScaleTileDimensions(imgWidth, imgHeight, sceneDimensions) {
        const { sceneWidth, sceneHeight } = sceneDimensions || {};
        if (![imgWidth, imgHeight, sceneWidth, sceneHeight].every((n) => Number.isFinite(n) && n >= 1)) {
          throw new Error("Cannot place a Tile without valid scene and media dimensions.");
        }
        const scale = imgWidth > sceneWidth || imgHeight > sceneHeight ? Math.min(sceneWidth / imgWidth, sceneHeight / imgHeight) / 3 : 1;
        return {
          width: Math.max(1, Math.round(imgWidth * scale)),
          height: Math.max(1, Math.round(imgHeight * scale))
        };
      }
      function _clipboardRoundDimension(value) {
        return Math.round(value * 100) / 100;
      }
      function _clipboardScaleTokenDimensions(imgWidth, imgHeight) {
        if (!imgWidth || !imgHeight) return { width: 1, height: 1 };
        if (imgWidth >= imgHeight) {
          return {
            width: _clipboardRoundDimension(imgWidth / imgHeight),
            height: 1
          };
        }
        return {
          width: 1,
          height: _clipboardRoundDimension(imgHeight / imgWidth)
        };
      }
      function _clipboardWithinSvgLimits(width, height) {
        return width >= 1 && height >= 1 && width <= 8192 && height <= 8192 && width * height <= 24e6;
      }
      function _clipboardParseSvgLength(value) {
        const normalized = String(value || "").trim();
        if (!normalized || normalized.endsWith("%")) return null;
        const match = normalized.match(/^([0-9]*\.?[0-9]+)(px)?$/i);
        if (!match) return null;
        const parsed = Number.parseFloat(match[1]);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
      }
      function _clipboardGetSvgViewBoxDimensions(svgElement) {
        const viewBox = svgElement?.getAttribute?.("viewBox")?.trim();
        if (!viewBox) return null;
        const values = viewBox.split(/[\s,]+/).map(Number.parseFloat);
        if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) return null;
        const [, , width, height] = values;
        if (!(width > 0) || !(height > 0)) return null;
        return { width, height };
      }
      function _clipboardGetSvgElementFromText(svgText) {
        const documentFragment = new DOMParser().parseFromString(svgText, "image/svg+xml");
        return documentFragment.documentElement?.nodeName === "svg" ? documentFragment.documentElement : documentFragment.querySelector?.("svg");
      }
      function _clipboardGetSvgIntrinsicDimensionsFromText(svgText) {
        if (!svgText?.trim()) return null;
        const svgElement = _clipboardGetSvgElementFromText(svgText);
        if (!svgElement) return null;
        const width = _clipboardParseSvgLength(svgElement.getAttribute("width"));
        const height = _clipboardParseSvgLength(svgElement.getAttribute("height"));
        if (width && height) {
          return { width, height };
        }
        const viewBoxDimensions = _clipboardGetSvgViewBoxDimensions(svgElement);
        if (!viewBoxDimensions) return null;
        if (width) {
          return {
            width,
            height: _clipboardRoundDimension(width * (viewBoxDimensions.height / viewBoxDimensions.width))
          };
        }
        if (height) {
          return {
            width: _clipboardRoundDimension(height * (viewBoxDimensions.width / viewBoxDimensions.height)),
            height
          };
        }
        return viewBoxDimensions;
      }
      async function _clipboardReadBlobText(blob) {
        if (typeof blob?.text === "function") {
          return blob.text();
        }
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.onerror = () => reject(reader.error || new Error("Failed to read pasted SVG content"));
          reader.readAsText(blob);
        });
      }
      async function _clipboardGetPreferredMediaDimensions(blob) {
        if (_clipboardGetMediaKind({ blob, filename: blob?.name }) !== "image") return null;
        if (_clipboardNormalizeMimeType(blob?.type) !== "image/svg+xml" && _clipboardGetFileExtension(blob) !== "svg") {
          return null;
        }
        const svgText = await _clipboardReadBlobText(blob);
        const svgDimensions = _clipboardGetSvgIntrinsicDimensionsFromText(svgText);
        if (!svgDimensions) return null;
        _clipboardLog("debug", "Resolved intrinsic SVG dimensions from uploaded media", {
          width: svgDimensions.width,
          height: svgDimensions.height,
          fileName: blob?.name || null,
          mimeType: _clipboardNormalizeMimeType(blob?.type) || null
        });
        return svgDimensions;
      }
      async function _clipboardNormalizeSvgBlobForUpload(blob, svgDimensions = null) {
        if (_clipboardGetMediaKind({ blob, filename: blob?.name }) !== "image") return blob;
        if (_clipboardNormalizeMimeType(blob?.type) !== "image/svg+xml" && _clipboardGetFileExtension(blob) !== "svg") {
          return blob;
        }
        const svgText = await _clipboardReadBlobText(blob);
        const svgElement = _clipboardGetSvgElementFromText(svgText);
        if (!svgElement) return blob;
        const resolvedDimensions = svgDimensions || _clipboardGetSvgIntrinsicDimensionsFromText(svgText);
        if (!resolvedDimensions) return blob;
        const hasExplicitWidth = _clipboardParseSvgLength(svgElement.getAttribute("width"));
        const hasExplicitHeight = _clipboardParseSvgLength(svgElement.getAttribute("height"));
        if (hasExplicitWidth && hasExplicitHeight) return blob;
        svgElement.setAttribute("width", String(resolvedDimensions.width));
        svgElement.setAttribute("height", String(resolvedDimensions.height));
        _clipboardLog("debug", "Normalized uploaded SVG with explicit width and height", {
          width: resolvedDimensions.width,
          height: resolvedDimensions.height,
          fileName: blob?.name || null,
          mimeType: _clipboardNormalizeMimeType(blob?.type) || null
        });
        return new File(
          [new XMLSerializer().serializeToString(svgElement)],
          blob?.name || `pasted_image.${_clipboardGetFileExtension(blob) || "svg"}`,
          { type: _clipboardNormalizeMimeType(blob?.type) || "image/svg+xml" }
        );
      }
      async function _clipboardRasterizeImageBlob(blob, {
        mimeType = "image/png",
        filename = "",
        boundedSvg = false
      } = {}) {
        if (!blob) return null;
        const objectUrl = URL.createObjectURL(blob);
        const image = new Image();
        let canvasElement;
        try {
          return await require_budgets().bounded(async (signal) => {
            await new Promise((resolve, reject) => {
              image.onload = resolve;
              image.onerror = () => reject(new Error("Failed to rasterize pasted media"));
              image.src = objectUrl;
            });
            if (typeof image.decode === "function") {
              try {
                await image.decode();
              } catch (error) {
              }
            }
            signal.throwIfAborted();
            const width = image.naturalWidth || image.width;
            const height = image.naturalHeight || image.height;
            if (!width || !height) {
              throw new Error("Failed to rasterize pasted media");
            }
            if (boundedSvg && !_clipboardWithinSvgLimits(width, height)) {
              throw new Error("The SVG exceeds the raster size limit. Export a smaller PNG.");
            }
            require_budgets().checkDimensions(width, height);
            canvasElement = document.createElement("canvas");
            canvasElement.width = width;
            canvasElement.height = height;
            const context = canvasElement.getContext("2d");
            if (!context) {
              throw new Error("Canvas rasterization is unavailable");
            }
            context.drawImage(image, 0, 0, width, height);
            const rasterizedBlob = await new Promise((resolve, reject) => {
              canvasElement.toBlob((result) => {
                if (result) resolve(result);
                else reject(new Error("Failed to rasterize pasted media"));
              }, mimeType);
            });
            signal.throwIfAborted();
            const baseName = String(filename || blob?.name || "pasted_image").replace(/\.[^./]+$/, "") || "pasted_image";
            const rasterizedFile = new File([rasterizedBlob], `${baseName}.png`, { type: mimeType });
            _clipboardLog("info", "Rasterized pasted image for a canvas-compatible upload", {
              originalName: blob?.name || null,
              originalType: _clipboardNormalizeMimeType(blob?.type) || null,
              rasterizedName: rasterizedFile.name,
              rasterizedType: rasterizedFile.type,
              width,
              height
            });
            return require_artifacts().markDerivative(rasterizedFile);
          });
        } finally {
          image.onload = image.onerror = null;
          if (canvasElement) canvasElement.width = canvasElement.height = 0;
          URL.revokeObjectURL(objectUrl);
        }
      }
      async function _clipboardConvertGifToStaticPng(blob) {
        if (!_clipboardIsGifMedia({ blob, filename: blob?.name, mimeType: blob?.type })) return blob;
        return _clipboardRasterizeImageBlob(blob, {
          mimeType: "image/png",
          filename: blob?.name
        });
      }
      async function _clipboardLoadImageDimensions(path) {
        const image = new Image();
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error("Failed to determine pasted media size"));
          image.src = path;
        });
        if (typeof image.decode === "function") {
          try {
            await image.decode();
          } catch (error) {
          }
        }
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        image.src = "";
        if (!width || !height) {
          throw new Error("Failed to determine pasted media size");
        }
        return { width, height };
      }
      async function _clipboardLoadVideoDimensions(path) {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;
        await new Promise((resolve, reject) => {
          video.onloadedmetadata = resolve;
          video.onerror = () => reject(new Error("Failed to determine pasted media size"));
          video.src = path;
        });
        const width = video.videoWidth;
        const height = video.videoHeight;
        video.pause();
        video.removeAttribute("src");
        video.load();
        if (!width || !height) {
          throw new Error("Failed to determine pasted media size");
        }
        return { width, height };
      }
      async function _clipboardLoadMediaDimensions(path) {
        const mediaKind = _clipboardGetMediaKind({ src: path }) === "video" ? "video" : "image";
        const dimensions = mediaKind === "video" ? await _clipboardLoadVideoDimensions(path) : await _clipboardLoadImageDimensions(path);
        _clipboardLog("debug", "Loaded pasted media dimensions", {
          path,
          mediaKind,
          width: dimensions.width,
          height: dimensions.height
        });
        return dimensions;
      }
      module.exports = {
        _clipboardNormalizeMimeType,
        _clipboardGetFilenameExtension,
        _clipboardGetFileExtension,
        _clipboardParseSupportedUrl,
        _clipboardGetFilenameFromUrl,
        _clipboardNormalizeAudioExtension,
        _clipboardLooksLikeImageFilename,
        _clipboardLooksLikeVideoFilename,
        _clipboardGetFoundryAudioHelper,
        _clipboardFoundryAudioHelperHasAudioExtension,
        _clipboardGetRuntimeAudioExtensions,
        _clipboardLooksLikeAudioFilename,
        _clipboardLooksLikePdfFilename,
        _clipboardIsImageMimeType,
        _clipboardIsVideoMimeType,
        _clipboardIsPdfMimeType,
        _clipboardIsManifestMimeType,
        _clipboardIsAudioMimeType,
        _clipboardIsMediaMimeType,
        _clipboardGetMediaKind,
        _clipboardGetAudioKind,
        _clipboardIsSupportedMediaBlob,
        _clipboardIsPdfBlob,
        _clipboardIsAudioBlob,
        _clipboardIsGifMedia,
        _clipboardIsMediaFileCandidate,
        _clipboardCoerceMediaFile,
        _clipboardCoercePdfFile,
        _clipboardCoerceAudioFile,
        _clipboardGetAudioExtensionFromMimeType,
        _clipboardGetAudioMimeTypeFromFilename,
        _clipboardGetMimeTypeFromFilename,
        _clipboardEnsureFilenameExtension,
        _clipboardGetTileVideoData,
        _clipboardScaleTileDimensions,
        _clipboardRoundDimension,
        _clipboardScaleTokenDimensions,
        _clipboardWithinSvgLimits,
        _clipboardParseSvgLength,
        _clipboardGetSvgViewBoxDimensions,
        _clipboardGetSvgElementFromText,
        _clipboardReadBlobText,
        _clipboardGetSvgIntrinsicDimensionsFromText,
        _clipboardGetPreferredMediaDimensions,
        _clipboardNormalizeSvgBlobForUpload,
        _clipboardRasterizeImageBlob,
        _clipboardConvertGifToStaticPng,
        _clipboardLoadImageDimensions,
        _clipboardLoadVideoDimensions,
        _clipboardLoadMediaDimensions
      };
    }
  });

  // src/storage/svg.js
  var require_svg = __commonJS({
    "src/storage/svg.js"(exports, module) {
      var {
        _clipboardGetSvgIntrinsicDimensionsFromText,
        _clipboardParseSvgLength,
        _clipboardWithinSvgLimits
      } = require_media();
      var { _clipboardGetSetting } = require_schema();
      var elements = /* @__PURE__ */ new Set([
        "g",
        "defs",
        "title",
        "desc",
        "path",
        "rect",
        "line",
        "circle",
        "ellipse",
        "polygon",
        "polyline",
        "linearGradient",
        "radialGradient",
        "stop"
      ]);
      var attributes = /* @__PURE__ */ new Set([
        "id",
        "class",
        "viewBox",
        "preserveAspectRatio",
        "height",
        "width",
        "x",
        "y",
        "x1",
        "y1",
        "x2",
        "y2",
        "cx",
        "cy",
        "r",
        "rx",
        "ry",
        "fx",
        "fy",
        "points",
        "d",
        "transform",
        "opacity",
        "fill",
        "fill-rule",
        "fill-opacity",
        "stroke",
        "stroke-opacity",
        "stroke-width",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "stroke-dasharray",
        "stroke-dashoffset",
        "gradientUnits",
        "gradientTransform",
        "offset",
        "stop-color",
        "stop-opacity",
        "spreadMethod",
        "color"
      ]);
      var namespace = "http://www.w3.org/2000/svg";
      function svgError(message = "Use a self-contained SVG with simple paths, shapes and gradients, or export a PNG.") {
        return Object.assign(new Error(message), { clipboardFileRejected: true });
      }
      function svgMode() {
        return _clipboardGetSetting("svg-upload-mode");
      }
      function allowsOutput(extension) {
        return [CONST.IMAGE_FILE_EXTENSIONS, CONST.UPLOADABLE_FILE_EXTENSIONS].every((list) => !list || (Array.isArray(list) ? list.includes(extension) : Object.hasOwn(list, extension)));
      }
      function checkGeometry(root, text) {
        const box = root.getAttribute("viewBox");
        if (box != null) {
          const values = box.trim().split(/\s*,\s*|\s+/);
          if (values.length !== 4 || values.some((value) => !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || Math.abs(Number(value)) > 1e6) || Number(values[2]) <= 0 || Number(values[3]) <= 0) throw svgError();
        }
        for (const key of ["width", "height"]) {
          const value = root.getAttribute(key);
          if (value != null && !_clipboardParseSvgLength(value)) throw svgError();
        }
        const dimensions = _clipboardGetSvgIntrinsicDimensionsFromText(text);
        const { width, height } = dimensions || {};
        if (!_clipboardWithinSvgLimits(width, height)) {
          throw svgError("Use an SVG with positive dimensions up to 8,192 pixels per side and 24 million pixels total.");
        }
        return dimensions;
      }
      function checkAttributes(element, root, dimensions) {
        for (const { name, value } of element.attributes) {
          if (name === "xmlns" && element === root && value === namespace) continue;
          if (name === "style") {
            for (const part of value.split(";")) {
              if (!part.trim()) continue;
              const match = /^\s*(width|height)\s*:\s*(\d+(?:\.\d+)?)px\s*$/i.exec(part);
              if (element !== root || !match || dimensions[match[1].toLowerCase()] !== Number(match[2])) throw svgError();
            }
            continue;
          }
          if (!attributes.has(name) || !/^[\w., #%()+-]*$/.test(value)) throw svgError();
          if (/url/i.test(value) && !((name === "fill" || name === "stroke") && /^url\(#[\w-]+\)$/.test(value))) throw svgError();
        }
      }
      async function inspectSvg(blob, readBytes) {
        if (svgMode() === "disabled") throw svgError("SVG paste is disabled in this world. Export a PNG instead.");
        if (blob.size > 2 * 1024 * 1024) throw svgError("Use a self-contained SVG up to 2 MiB or export a PNG.");
        const text = new TextDecoder("utf-8", { fatal: true }).decode(await readBytes(blob));
        const body = text.replace(/^<\?xml\s+version=["']1\.0["'](?:\s+encoding=["']utf-8["'])?(?:\s+standalone=["'](?:yes|no)["'])?\s*\?>/i, "");
        if (/<\?|<!DOCTYPE|<!ENTITY/i.test(body) || (body.match(/</g)?.length || 0) > 8192) throw svgError();
        const root = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
        if (root.nodeName !== "svg" || root.namespaceURI !== namespace || root.getElementsByTagName("*").length > 4096) {
          throw svgError();
        }
        const dimensions = checkGeometry(root, text);
        const stack = [[root, 0]];
        let geometryBytes = 0;
        while (stack.length) {
          const [element, depth] = stack.pop();
          if (depth > 48 || element.namespaceURI !== namespace || element !== root && !elements.has(element.nodeName)) throw svgError();
          checkAttributes(element, root, dimensions);
          geometryBytes += (element.getAttribute("d") || "").length + (element.getAttribute("points") || "").length;
          if (geometryBytes > 256 * 1024) throw svgError();
          for (const child of element.children) stack.push([child, depth + 1]);
        }
        return dimensions;
      }
      module.exports = { inspectSvg, svgError, svgMode, allowsOutput };
    }
  });

  // src/storage/textures.js
  var require_textures = __commonJS({
    "src/storage/textures.js"(exports, module) {
      function textureDecoder(extension) {
        return extension === "ktx2" ? foundry?.canvas?.KTX2Parser?.parse : globalThis.PIXI?.BasisParser?.transcode;
      }
      function textureDimensions(prefix, extension, size) {
        const header = new DataView(prefix.buffer, prefix.byteOffset, prefix.byteLength);
        if (extension === "ktx2") {
          if (prefix.length < 104 || !String.fromCharCode(...prefix.subarray(0, 12)).startsWith("\xABKTX 20\xBB\r\n\n") || header.getUint32(28, true) || header.getUint32(32, true) || header.getUint32(36, true) !== 1 || header.getUint32(40, true) > 16) return null;
          return { width: header.getUint32(20, true), height: header.getUint32(24, true) };
        }
        if (prefix.length < 77 || header.getUint16(0, true) !== 17011 || header.getUint16(4, true) !== 77 || header.getUint32(8, true) + 77 !== size || (header.getUint32(17, true) & 16777215) !== 1 || prefix[21] & 8 || prefix[23]) return null;
        const offset = header.getUint32(65, true);
        const slices = header.getUint32(14, true) & 16777215;
        if (!slices || slices > 32 || offset < 77 || offset + 23 * slices > prefix.length) return null;
        const width = header.getUint16(offset + 5, true);
        const height = header.getUint16(offset + 7, true);
        for (let index = offset; index < offset + 23 * slices; index += 23) {
          if (header.getUint16(index + 5, true) > width || header.getUint16(index + 7, true) > height) return null;
        }
        return { width, height };
      }
      async function validateTexture(blob, prefix, extension, readBytes) {
        const dimensions = textureDimensions(prefix, extension, blob.size);
        const compressedError = new Error("Choose a self-contained 2D texture supported by this client or export PNG.");
        if (!dimensions) throw compressedError;
        const { width, height } = dimensions;
        if (!width || !height || width > 8192 || height > 8192 || width * height > 24e6) throw compressedError;
        require_budgets().checkDimensions(width, height);
        const bytes = await readBytes(blob);
        const resources = extension === "ktx2" ? [await foundry.canvas.KTX2Parser.parse(bytes)] : await globalThis.PIXI.BasisParser.transcode(bytes.buffer);
        try {
          if (resources.length !== 1 || resources[0].width !== width || resources[0].height !== height) throw compressedError;
        } finally {
          for (const resource of resources) resource.destroy();
        }
      }
      module.exports = { textureDecoder, validateTexture };
    }
  });

  // src/storage/media-capabilities.js
  var require_media_capabilities = __commonJS({
    "src/storage/media-capabilities.js"(exports, module) {
      var {
        _clipboardGetFilenameExtension,
        _clipboardGetFilenameFromUrl,
        _clipboardGetFileExtension,
        _clipboardGetAudioExtensionFromMimeType,
        _clipboardNormalizeMimeType,
        _clipboardIsPdfMimeType
      } = require_media();
      var {
        CLIPBOARD_IMAGE_IMAGE_EXTENSIONS: images,
        CLIPBOARD_IMAGE_VIDEO_EXTENSIONS: videos,
        CLIPBOARD_IMAGE_AUDIO_EXTENSIONS: sounds
      } = require_constants();
      var { textureDecoder } = require_textures();
      function includesExtension(list, extension) {
        if (!list) return true;
        return Array.isArray(list) ? list.includes(extension) : Object.hasOwn(list, extension);
      }
      function allowed(category, extension) {
        const extensions = CONST.FILE_CATEGORIES?.[category] ?? CONST[category + "_FILE_EXTENSIONS"];
        if (!extensions && ["ico", "mpeg", "mpg"].includes(extension)) return false;
        return includesExtension(extensions, extension);
      }
      function textureExtension({ blob = null, url = null }) {
        const extension = _clipboardGetFilenameExtension(blob?.name || url && _clipboardGetFilenameFromUrl(url));
        return ["ktx2", "basis"].includes(extension) ? extension : null;
      }
      function compatibleFormat({ blob, url }, expected = "media", target = null) {
        const inline = url?.match(/^data:([^;,]+)/i);
        const source = blob || inline && { type: inline[1] };
        const mime = _clipboardNormalizeMimeType(source?.type);
        let extension = source ? _clipboardGetFileExtension(source) : _clipboardGetFilenameExtension(_clipboardGetFilenameFromUrl(url));
        if (mime.startsWith("audio/")) {
          if (expected !== "audio") return false;
          extension = _clipboardGetAudioExtensionFromMimeType(mime);
        }
        if (_clipboardIsPdfMimeType(mime)) extension = "pdf";
        if (extension === "tif") extension = "tiff";
        if (extension === "midi") extension = "mid";
        const compressed = textureExtension({ blob, url });
        if (compressed || expected === "texture") {
          return Boolean(compressed && expected === "texture" && (!target || target.pickerType === "texture") && CONST.FILE_CATEGORIES?.TEXTURE && allowed("TEXTURE", compressed) && includesExtension(CONST.UPLOADABLE_FILE_EXTENSIONS, compressed) && textureDecoder(compressed));
        }
        if (!source && !images.has(extension) && !videos.has(extension) && !sounds.has(extension) && extension !== "pdf") {
          return !/^(?:woff2?|ttf|otf|fbx|glb|gltf|obj|stl|mtl|usdz|json|xml|csv|mov|mkv|avi|3gp|heic|psd)$/.test(extension);
        }
        const kind = extension === "pdf" ? "PDF" : sounds.has(extension) && (extension !== "webm" || expected === "audio") ? "audio" : images.has(extension) ? "image" : videos.has(extension) ? "video" : null;
        if (!kind || (expected === "media" ? !["image", "video"].includes(kind) : kind !== expected)) return false;
        if (!allowed(kind === "PDF" ? "TEXT" : kind.toUpperCase(), extension)) return false;
        if (target && (!target.mediaKinds.includes(kind) || target.pickerType === "texture" && !allowed("TEXTURE", extension))) return false;
        return extension === "svg" || includesExtension(CONST.UPLOADABLE_FILE_EXTENSIONS, extension);
      }
      function checkFormat(input, expected = "media", target = null) {
        if (!compatibleFormat(input, expected, target)) {
          throw Object.assign(new Error("Choose a file supported by this Foundry picker. Export an image as PNG, a video as WebM, a recording as WAV or a document as PDF."), { clipboardFileRejected: true });
        }
      }
      module.exports = { compatibleFormat, checkFormat, textureExtension };
    }
  });

  // src/storage/destination.js
  var require_destination = __commonJS({
    "src/storage/destination.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_DEFAULT_FOLDER,
        CLIPBOARD_IMAGE_SOURCE_AUTO,
        CLIPBOARD_IMAGE_SOURCE_DATA,
        CLIPBOARD_IMAGE_SOURCE_S3,
        CLIPBOARD_IMAGE_SOURCE_FORGE,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO
      } = require_constants();
      function _clipboardUsingTheForge() {
        return typeof ForgeVTT != "undefined" && ForgeVTT.usingTheForge;
      }
      function _clipboardGetStoredSource() {
        return game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, "image-location-source")?.trim() || CLIPBOARD_IMAGE_SOURCE_DATA;
      }
      function _clipboardResolveSource(source) {
        if (!source || source === CLIPBOARD_IMAGE_SOURCE_AUTO) {
          return _clipboardUsingTheForge() ? CLIPBOARD_IMAGE_SOURCE_FORGE : CLIPBOARD_IMAGE_SOURCE_DATA;
        }
        if (source === CLIPBOARD_IMAGE_SOURCE_FORGE && !_clipboardUsingTheForge()) {
          return CLIPBOARD_IMAGE_SOURCE_DATA;
        }
        return source;
      }
      function _clipboardGetSourceLabel(source) {
        switch (source) {
          case CLIPBOARD_IMAGE_SOURCE_AUTO:
            return "Automatic";
          case CLIPBOARD_IMAGE_SOURCE_DATA:
            return "User Data";
          case CLIPBOARD_IMAGE_SOURCE_S3:
            return "S3-Compatible Storage";
          case CLIPBOARD_IMAGE_SOURCE_FORGE:
            return "The Forge";
          default:
            return source;
        }
      }
      function _clipboardGetSourceChoices(currentSource = _clipboardGetStoredSource()) {
        const choices = {
          [CLIPBOARD_IMAGE_SOURCE_AUTO]: `Automatic (${_clipboardGetSourceLabel(_clipboardResolveSource(CLIPBOARD_IMAGE_SOURCE_AUTO))})`,
          [CLIPBOARD_IMAGE_SOURCE_DATA]: _clipboardGetSourceLabel(CLIPBOARD_IMAGE_SOURCE_DATA),
          [CLIPBOARD_IMAGE_SOURCE_S3]: _clipboardGetSourceLabel(CLIPBOARD_IMAGE_SOURCE_S3)
        };
        if (_clipboardUsingTheForge()) {
          choices[CLIPBOARD_IMAGE_SOURCE_FORGE] = _clipboardGetSourceLabel(CLIPBOARD_IMAGE_SOURCE_FORGE);
        }
        if (currentSource && !Object.hasOwn(choices, currentSource)) {
          choices[currentSource] = `Custom (${currentSource})`;
        }
        return choices;
      }
      function _clipboardCanSelectSource(source) {
        return source !== "public";
      }
      function _clipboardGetStoredBucket() {
        return game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, "image-location-bucket")?.trim() || "";
      }
      function _clipboardGetConfiguredS3Endpoint() {
        const endpoint = game?.data?.files?.s3?.endpoint;
        if (!endpoint) return "";
        if (typeof endpoint === "string") return endpoint.trim();
        if (typeof endpoint?.href === "string") return endpoint.href.trim();
        if (typeof endpoint?.url === "string") return endpoint.url.trim();
        return `${endpoint}`.trim();
      }
      function _clipboardGetTargetFolder() {
        return game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, "image-location")?.trim() || CLIPBOARD_IMAGE_DEFAULT_FOLDER;
      }
      function _clipboardGetUploadPathOrganizationSetting() {
        return game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING)?.trim() || CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT;
      }
      function _clipboardGetUploadContextSegment(uploadContext) {
        switch (uploadContext) {
          case CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT:
            return CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT;
          case CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART:
            return CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART;
          case CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF:
            return CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF;
          case CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO:
            return CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO;
          case CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS:
          default:
            return CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS;
        }
      }
      function _clipboardNormalizeUploadPathSegment(value, fallback = "") {
        const normalized = String(value || "").trim().replaceAll("\\", "/").replace(/^\/+|\/+$/g, "").replace(/\/+/g, "/");
        return normalized || fallback;
      }
      function _clipboardBuildOrganizedUploadTarget(baseTarget, {
        organizationMode = _clipboardGetUploadPathOrganizationSetting(),
        uploadContext = CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
        userId = game?.user?.id || "user",
        date = /* @__PURE__ */ new Date()
      } = {}) {
        const normalizedBaseTarget = _clipboardNormalizeUploadPathSegment(baseTarget, CLIPBOARD_IMAGE_DEFAULT_FOLDER);
        if (organizationMode !== CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH) {
          return normalizedBaseTarget;
        }
        const resolvedDate = date instanceof Date && !Number.isNaN(date.valueOf()) ? date : /* @__PURE__ */ new Date();
        const monthSegment = `${resolvedDate.getFullYear()}-${String(resolvedDate.getMonth() + 1).padStart(2, "0")}`;
        return [
          normalizedBaseTarget,
          _clipboardGetUploadContextSegment(uploadContext),
          _clipboardNormalizeUploadPathSegment(userId, "user"),
          monthSegment
        ].join("/");
      }
      function _clipboardGetConfiguredUploadRoot(overrides = {}) {
        const storedSource = overrides.storedSource ?? overrides.source ?? _clipboardGetStoredSource();
        const resolvedSource = _clipboardResolveSource(storedSource);
        const target = _clipboardNormalizeUploadPathSegment(
          Object.hasOwn(overrides, "target") ? overrides.target?.trim() || CLIPBOARD_IMAGE_DEFAULT_FOLDER : _clipboardGetTargetFolder(),
          CLIPBOARD_IMAGE_DEFAULT_FOLDER
        );
        const bucket = resolvedSource === CLIPBOARD_IMAGE_SOURCE_S3 ? Object.hasOwn(overrides, "bucket") ? overrides.bucket?.trim() || "" : _clipboardGetStoredBucket() : "";
        return {
          storedSource,
          source: resolvedSource,
          target,
          bucket,
          endpoint: resolvedSource === CLIPBOARD_IMAGE_SOURCE_S3 ? _clipboardGetConfiguredS3Endpoint() : ""
        };
      }
      function _clipboardGetUploadDestination(overrides = {}) {
        const configuredRoot = _clipboardGetConfiguredUploadRoot(overrides);
        const target = _clipboardBuildOrganizedUploadTarget(configuredRoot.target, {
          organizationMode: overrides.organizationMode ?? _clipboardGetUploadPathOrganizationSetting(),
          uploadContext: overrides.uploadContext ?? CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
          userId: overrides.userId ?? game?.user?.id ?? "user",
          date: overrides.date
        });
        return {
          storedSource: configuredRoot.storedSource,
          source: configuredRoot.source,
          target,
          bucket: configuredRoot.bucket,
          endpoint: configuredRoot.endpoint
        };
      }
      function _clipboardGetFilePickerOptions(destination) {
        const options = {};
        if (destination.source === CLIPBOARD_IMAGE_SOURCE_S3 && destination.bucket) {
          options.bucket = destination.bucket;
        }
        return options;
      }
      function _clipboardDescribeDestination(destination) {
        if (destination.storedSource === CLIPBOARD_IMAGE_SOURCE_AUTO) {
          return `${_clipboardGetSourceLabel(CLIPBOARD_IMAGE_SOURCE_AUTO)} (${_clipboardGetSourceLabel(destination.source)}) / ${destination.target}`;
        }
        if (destination.source === CLIPBOARD_IMAGE_SOURCE_S3) {
          const bucket = destination.bucket || "(select a bucket)";
          return `${_clipboardGetSourceLabel(destination.source)} / ${bucket} / ${destination.target}`;
        }
        return `${_clipboardGetSourceLabel(destination.source)} / ${destination.target}`;
      }
      module.exports = {
        _clipboardUsingTheForge,
        _clipboardGetStoredSource,
        _clipboardResolveSource,
        _clipboardGetSourceLabel,
        _clipboardGetSourceChoices,
        _clipboardCanSelectSource,
        _clipboardGetStoredBucket,
        _clipboardGetConfiguredS3Endpoint,
        _clipboardGetTargetFolder,
        _clipboardGetUploadPathOrganizationSetting,
        _clipboardGetUploadContextSegment,
        _clipboardNormalizeUploadPathSegment,
        _clipboardBuildOrganizedUploadTarget,
        _clipboardGetConfiguredUploadRoot,
        _clipboardGetUploadDestination,
        _clipboardGetFilePickerOptions,
        _clipboardDescribeDestination
      };
    }
  });

  // src/storage/permissions.js
  var require_permissions = __commonJS({
    "src/storage/permissions.js"(exports, module) {
      var { CLIPBOARD_IMAGE_SOURCE_S3 } = require_constants();
      var {
        _clipboardGetSourceLabel
      } = require_destination();
      var { _clipboardDescribeDestinationForLog } = require_diagnostics();
      function _clipboardIsStoragePermissionError(error) {
        const message = String(error?.message || error || "");
        return /(permission|forbidden|access denied|not authorized|not permitted|unauthorized|accessdenied|eacces)/i.test(message);
      }
      function _clipboardGetCurrentUserRole() {
        if (typeof game?.user?.role === "number") return game.user.role;
        if (game?.user?.isGM) return CONST?.USER_ROLES?.GAMEMASTER ?? 4;
        return CONST?.USER_ROLES?.PLAYER ?? 1;
      }
      function _clipboardGetCorePermissionRoles(permission) {
        const permissions = game?.settings?.get?.("core", "permissions") || {};
        const roles = permissions?.[permission];
        return Array.isArray(roles) ? roles : [];
      }
      function _clipboardUserHasCorePermission(permission) {
        if (game?.user?.isGM) return true;
        return _clipboardGetCorePermissionRoles(permission).includes(_clipboardGetCurrentUserRole());
      }
      function _clipboardHasCoreFileUploadPermissions() {
        return _clipboardUserHasCorePermission("FILES_BROWSE") && _clipboardUserHasCorePermission("FILES_UPLOAD");
      }
      function _clipboardBuildStoragePermissionDestinationLabel(destination) {
        return destination.source === CLIPBOARD_IMAGE_SOURCE_S3 ? `the active ${_clipboardGetSourceLabel(destination.source)} destination${destination.bucket ? ` (${destination.bucket})` : ""}` : `the active ${_clipboardGetSourceLabel(destination.source)} destination`;
      }
      function _clipboardBuildStoragePermissionResolution(destination) {
        const destinationLabel = _clipboardBuildStoragePermissionDestinationLabel(destination);
        if (!_clipboardHasCoreFileUploadPermissions()) {
          return `Have a GM open Game Settings -> Configure Permissions and enable Use File Browser plus Upload Files for this player's role. After that, verify ${destinationLabel} is writable for this player.`;
        }
        return `This user's role already has Use File Browser and Upload Files in Game Settings -> Configure Permissions. Verify backend write access for ${destinationLabel}, including any storage credentials, bucket policy, or filesystem permissions.`;
      }
      function _clipboardWrapStoragePermissionError(error, destination, phase) {
        if (!_clipboardIsStoragePermissionError(error)) return error;
        const wrappedError = new Error(`Foundry denied permission to ${phase} in the active storage destination.`);
        wrappedError.cause = error;
        wrappedError.clipboardSummary = `Foundry denied permission to ${phase} in the active storage destination.`;
        wrappedError.clipboardResolution = _clipboardBuildStoragePermissionResolution(destination);
        wrappedError.clipboardStoragePermission = true;
        wrappedError.clipboardStoragePermissionPhase = phase;
        wrappedError.clipboardDestination = _clipboardDescribeDestinationForLog(destination);
        return wrappedError;
      }
      function _clipboardAssertUploadDestination(destination) {
        if (destination.source === CLIPBOARD_IMAGE_SOURCE_S3 && !destination.bucket) {
          const error = new Error("S3-compatible destinations require a bucket selection.");
          error.clipboardSummary = "S3-compatible destinations require a bucket selection.";
          error.clipboardResolution = "A GM can fix this in Foundry Paste Eater's world settings by choosing a bucket for the active S3-compatible destination.";
          throw error;
        }
      }
      module.exports = {
        _clipboardIsStoragePermissionError,
        _clipboardGetCurrentUserRole,
        _clipboardGetCorePermissionRoles,
        _clipboardUserHasCorePermission,
        _clipboardHasCoreFileUploadPermissions,
        _clipboardBuildStoragePermissionDestinationLabel,
        _clipboardBuildStoragePermissionResolution,
        _clipboardAssertUploadDestination,
        _clipboardWrapStoragePermissionError
      };
    }
  });

  // src/storage/media-response.js
  var require_media_response = __commonJS({
    "src/storage/media-response.js"(exports, module) {
      var { bounded, checkBatch, checkDimensions, checkDuration, limits } = require_budgets();
      var { preflightImage, checkPdfPages } = require_preflight();
      var { inspectSvg } = require_svg();
      var { checkFormat, textureExtension } = require_media_capabilities();
      var { validateTexture } = require_textures();
      var { _clipboardHasCoreFileUploadPermissions } = require_permissions();
      var {
        _clipboardNormalizeMimeType,
        _clipboardGetMimeTypeFromFilename,
        _clipboardIsMediaFileCandidate,
        _clipboardIsAudioMimeType,
        _clipboardIsMediaMimeType,
        _clipboardIsPdfMimeType,
        _clipboardLoadImageDimensions
      } = require_media();
      async function readBytes(blob) {
        if (blob.arrayBuffer) return new Uint8Array(await blob.arrayBuffer());
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(new Uint8Array(
            /** @type {ArrayBuffer} */
            reader.result
          ));
          reader.onerror = () => reject(reader.error || new Error("Could not read the downloaded file."));
          reader.readAsArrayBuffer(blob);
        });
      }
      function identifyContainer(bytes) {
        const prefix = String.fromCharCode(...bytes);
        const at = (offset, marker) => prefix.startsWith(marker, offset);
        if (at(0, "\x89PNG\r\n\n")) return ["image/png", "image/apng"];
        if (at(0, "\xFF\xD8\xFF")) return ["image/jpeg"];
        if (/^GIF8[79]a/.test(prefix)) return ["image/gif"];
        if (at(0, "RIFF") && at(8, "WEBP")) return ["image/webp"];
        if (at(0, "BM")) return ["image/bmp"];
        if (at(0, "\0\0\0")) return ["image/x-icon"];
        if (at(0, "II*\0") || at(0, "MM\0*")) return ["image/tiff"];
        if (/^(?:\xef\xbb\xbf)?\s*(?:(?:<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE svg[^>]*>)\s*)*<svg[\s>]/i.test(prefix)) return ["image/svg+xml"];
        if (at(4, "ftyp")) {
          if (/avif|avis/.test(prefix.slice(8, 56))) return ["image/avif"];
          return ["video/mp4", "audio/mp4"];
        }
        if (at(0, "E\xDF\xA3") && prefix.includes("webm")) return ["video/webm", "audio/webm"];
        if (at(0, "\0\0\xBA") || at(0, "\0\0\xB3")) return ["video/mpeg"];
        if (at(0, "%PDF-")) return ["application/pdf"];
        if (at(0, "RIFF") && at(8, "WAVE")) return ["audio/wav"];
        if (at(0, "OggS")) return ["audio/ogg", "audio/opus", "video/ogg"];
        if (at(0, "fLaC")) return ["audio/flac"];
        if (at(0, "MThd")) return ["audio/midi"];
        if (at(0, "ID3")) return ["audio/mpeg", "audio/aac"];
        if (bytes[0] === 255 && (bytes[1] & 224) === 224) return [bytes[1] & 6 ? "audio/mpeg" : "audio/aac"];
        return [];
      }
      function canonicalType(raw) {
        const type = _clipboardNormalizeMimeType(raw);
        if (!type || type === "application/octet-stream" || type === "binary/octet-stream") return "";
        return {
          "image/jpg": "image/jpeg",
          "image/vnd.microsoft.icon": "image/x-icon",
          "audio/x-wav": "audio/wav",
          "audio/wave": "audio/wav",
          "audio/x-flac": "audio/flac",
          "audio/mp3": "audio/mpeg",
          "audio/x-midi": "audio/midi",
          "audio/mid": "audio/midi",
          "audio/x-m4a": "audio/mp4",
          "audio/m4a": "audio/mp4",
          "application/x-pdf": "application/pdf",
          "video/x-m4v": "video/mp4",
          "application/ogg": "audio/ogg"
        }[type] || type;
      }
      async function checkPlayback(url, type) {
        const element = document.createElement("video");
        element.preload = "metadata";
        element.muted = true;
        let timer;
        try {
          await new Promise((resolve, reject) => {
            timer = setTimeout(() => reject(new Error("Timed out reading media tracks.")), Math.min(15e3, limits().timeoutMs));
            element.onloadedmetadata = () => {
              try {
                checkDuration(element.duration);
                if (element.videoWidth || element.videoHeight) checkDimensions(element.videoWidth, element.videoHeight);
                element.preload = "auto";
              } catch (error) {
                reject(error);
              }
            };
            element.onloadeddata = resolve;
            element.onerror = () => reject(new Error("Cannot play this media. Export it in a supported format."));
            element.src = url;
          });
          const video = Boolean(element.videoWidth && element.videoHeight);
          checkDuration(element.duration);
          if (video) checkDimensions(element.videoWidth, element.videoHeight);
          if (type.endsWith("/webm")) return video ? "video/webm" : "audio/webm";
          if (video !== type.startsWith("video/")) throw new Error("The downloaded tracks do not match the media type.");
          return type;
        } finally {
          clearTimeout(timer);
          element.onloadedmetadata = element.onloadeddata = element.onerror = null;
          element.removeAttribute("src");
          element.load();
        }
      }
      async function hasPdfIndex(blob, prefix) {
        if (!/^%PDF-\d\.\d[\r\n]/.test(String.fromCharCode(...prefix))) return false;
        const tail = String.fromCharCode(...await readBytes(blob.slice(-1024)));
        const match = /\bstartxref\s+(\d+)\s+%%EOF\s*$/.exec(tail);
        if (!match) return false;
        const offset = Number(match[1]);
        if (offset < 9 || offset >= blob.size - match[0].length) return false;
        const index = String.fromCharCode(...await readBytes(blob.slice(offset, offset + 4096)));
        return /^xref\s+\d+\s+[1-9]\d*\s+\d{10}\s+\d{5}\s+[nf]\b/.test(index) || /^\d+\s+\d+\s+obj\s*<</.test(index) && /\/Type\s*\/XRef\b/.test(index.split("stream", 1)[0]);
      }
      function hasMidiTracks(bytes) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        if (bytes.length < 14 || view.getUint32(4) < 6 || view.getUint16(8) > 2 || !view.getUint16(12)) return false;
        const count = view.getUint16(10);
        if (!count || view.getUint16(8) === 0 && count !== 1) return false;
        let offset = 8 + view.getUint32(4);
        let tracks = 0;
        while (offset + 8 <= bytes.length) {
          const track = view.getUint32(offset) === 1297379947;
          const length = view.getUint32(offset + 4);
          offset += 8 + length;
          if (offset > bytes.length) return false;
          if (!track) continue;
          if (length < 4 || bytes[offset - 3] !== 255 || bytes[offset - 2] !== 47 || bytes[offset - 1] !== 0) return false;
          tracks++;
        }
        return tracks === count && offset === bytes.length;
      }
      async function validateDownload(blob, declared, expected) {
        checkBatch([blob]);
        const prefix = await readBytes(blob.slice(0, 4096));
        const types = identifyContainer(prefix);
        const header = canonicalType(declared);
        const body = canonicalType(blob.type);
        const type = header || body || types.find((t) => expected === "audio" && _clipboardIsAudioMimeType(t)) || types[0];
        if (!type || !types.includes(type) || body && body !== type) {
          throw new Error("The download is not supported media or its contents disagree with its type. Check the direct file link.");
        }
        if (_clipboardIsPdfMimeType(type)) {
          if (!await hasPdfIndex(blob, prefix)) throw new Error("The downloaded PDF is incomplete.");
          await checkPdfPages(blob, readBytes);
          return type;
        }
        if (type === "audio/midi") {
          checkDuration(NaN);
          if (!hasMidiTracks(blob.size > prefix.length ? await readBytes(blob) : prefix)) {
            throw new Error("The downloaded MIDI file is incomplete.");
          }
          return type;
        }
        if (type === "image/svg+xml") {
          const { width, height } = await inspectSvg(blob, readBytes);
          checkDimensions(width, height);
        } else if (type.startsWith("image/")) await preflightImage(blob, type, prefix, readBytes);
        const url = URL.createObjectURL(blob.slice(0, blob.size, type));
        try {
          if (type.startsWith("image/")) {
            const { width, height } = await bounded(() => _clipboardLoadImageDimensions(url));
            checkDimensions(width, height);
            return type;
          }
          return await checkPlayback(url, type);
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      function acceptsType(expected, type) {
        if (expected === "audio") return _clipboardIsAudioMimeType(type);
        if (expected === "PDF") return _clipboardIsPdfMimeType(type);
        return _clipboardIsMediaMimeType(type);
      }
      var verifiedFiles = /* @__PURE__ */ new WeakSet();
      function rememberVerified(file) {
        verifiedFiles.add(file);
        return file;
      }
      function rejectedAttachment(message = "This attachment is unreadable or its contents disagree with its format. Export a supported image, video, PDF or recording and try again.") {
        return Object.assign(new Error(message), { clipboardFileRejected: true });
      }
      async function verifyLocalFile(file, expected = "media") {
        if (!_clipboardHasCoreFileUploadPermissions()) throw rejectedAttachment("You need file browse and upload permissions. Ask your GM before trying again.");
        checkBatch([file]);
        if (expected === "texture") {
          checkFormat({ blob: file }, expected);
          const extension = textureExtension({ blob: file });
          const type2 = extension === "ktx2" ? "image/ktx2" : "application/octet-stream";
          if (!file.size || /[\\/:?#\p{Cc}]/u.test(file.name) || canonicalType(file.type) && canonicalType(file.type) !== type2) {
            throw rejectedAttachment();
          }
          if (!verifiedFiles.has(file)) {
            try {
              await bounded(async () => validateTexture(file, await readBytes(file.slice(0, 4096)), extension, readBytes));
            } catch (error) {
              if (error?.clipboardBudget) throw error;
              throw rejectedAttachment("Export a self-contained 2D texture or choose PNG instead.");
            }
          }
          return rememberVerified(file.type === type2 ? file : new File([file], file.name, { type: type2 }));
        }
        if (!_clipboardIsMediaFileCandidate(file)) throw rejectedAttachment();
        checkFormat({ blob: file }, expected);
        if (/codecs\s*=/i.test(file.type) && !document.createElement("video").canPlayType(file.type)) throw rejectedAttachment();
        const hint = canonicalType(file.type) || _clipboardGetMimeTypeFromFilename(file.name);
        let type;
        try {
          type = verifiedFiles.has(file) ? hint : await validateDownload(file, hint, expected);
        } catch (error) {
          if (error?.clipboardFileRejected) throw error;
          throw rejectedAttachment();
        }
        if (!acceptsType(expected, type) || type !== hint) throw rejectedAttachment();
        const typed = canonicalType(file.type) ? file : new File([file], file.name, { type });
        return rememberVerified(typed);
      }
      module.exports = { canonicalType, validateDownload, acceptsType, rememberVerified, verifyLocalFile, rejectedAttachment, readBytes };
    }
  });

  // src/settings/upload-rules.js
  var require_upload_rules = __commonJS({
    "src/settings/upload-rules.js"(exports, module) {
      var { _clipboardGetSetting } = require_schema();
      var { limits, refuse } = require_budgets();
      var selectors = ["field", "format", "mime", "family", "destination", "role", "user"];
      var maxima = ["source", "output", "pixels", "edge", "maxScale"];
      var minima = ["minWidth", "minHeight", "minGrid", "quality"];
      var sets = ["destinations", "codecs"];
      var flags = ["stripMetadata", "lossless", "pixelArt", "keepOriginal"];
      var actions = ["retain", "optimize", "review", "deny"];
      var directions = ["none", "down", "up", "both"];
      var roles = ["PLAYER", "TRUSTED", "ASSISTANT", "GAMEMASTER"];
      var sources = ["data", "s3", "forgevtt"];
      var fields = ["avatar", "portrait", "token", "icon", "card", "map", "handout", "tile", "art", "chat", "picker", "adapter", "audio", "pdf", "preview", "editor"];
      var families = ["image", "video", "audio", "pdf", "texture", "font", "text", "graphics"];
      var quality = (n) => Number.isFinite(n) && n > 0 && n <= 1;
      var simple = (s) => typeof s === "string" && /^[\w.+-]{1,80}$/.test(s);
      var object = (value) => value && typeof value === "object" && !Array.isArray(value);
      function valid(key, value, host) {
        if (key === "mode") return (host ? ["deny"] : actions).includes(value);
        if (key === "scale") return directions.includes(value);
        if (key === "quality") return quality(value);
        if (key === "maxScale") return Number.isFinite(value) && value >= 1 && value <= 8;
        if (maxima.includes(key) || minima.includes(key)) return Number.isSafeInteger(value) && value > 0;
        if (flags.includes(key)) return typeof value === "boolean";
        if (sets.includes(key)) return Array.isArray(value) && value.length && value.length <= 32 && value.every((v) => key === "codecs" ? simple(v) && v === v.toLowerCase() : sources.includes(v));
        if (host) return false;
        if (key === "field") return fields.includes(value);
        if (key === "family") return families.includes(value);
        if (key === "destination") return sources.includes(value);
        if (key === "role") return roles.includes(value);
        if (key === "user") return simple(value);
        if (key === "format") return simple(value) && value === value.toLowerCase();
        if (key === "mime") return typeof value === "string" && /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(value);
        if (key === "qualities") return Array.isArray(value) && value.length && value.length <= 4 && value.every(quality);
        if (key === "attribution") return typeof value === "string" && /^[^<>\p{Cc}]{1,180}$/u.test(value);
        return false;
      }
      function parseProfile(raw = _clipboardGetSetting("upload-rules") || "{}") {
        let profile;
        try {
          profile = JSON.parse(raw);
        } catch {
        }
        if (!object(profile) || Object.keys(profile).some((k) => !["rules", "host"].includes(k))) {
          refuse("Use an upload profile with rules and optional host limits.");
        }
        const { rules = [], host = {} } = profile;
        if (!Array.isArray(rules) || rules.length > 64 || !object(host)) refuse("Use up to 64 rules and one host limits object.");
        for (const [i, row] of [host, ...rules].entries()) {
          if (!object(row) || Object.entries(row).some(([k, v]) => !valid(k, v, i === 0))) {
            refuse("Check " + (i ? "upload rule " + i : "host limits") + " for unknown fields or invalid values.");
          }
        }
        for (const rule of rules) {
          if (rule.format === "jpg") rule.format = "jpeg";
          if (rule.mime) rule.mime = require_media_response().canonicalType(rule.mime) || rule.mime;
        }
        return { rules, host };
      }
      function specificity(row) {
        return (row.field ? 32 : 0) + (row.format || row.mime ? 16 : 0) + (row.family ? 8 : 0) + (row.user ? 4 : 0) + (row.role ? 2 : 0) + (row.destination ? 1 : 0);
      }
      function intersect(a, b) {
        const values = a ? a.filter((value) => b.includes(value)) : [...b];
        if (!values.length) refuse("Upload rules have no permitted format or destination in common.");
        return values;
      }
      function fieldMode(matches, field) {
        let best;
        for (const { row, index } of matches) {
          if (!row.mode || row.mode === "deny" || row.field && row.field !== field) continue;
          const rank = specificity(row);
          if (best && best.rank === rank && best.mode !== row.mode) {
            refuse("Ambiguous upload rules " + best.index + " and " + index + ". Add a more precise selector.");
          }
          if (!best || rank > best.rank) best = { mode: row.mode, rank, index };
        }
        return best;
      }
      function sharedMode(matches, { field, also }) {
        const first = fieldMode(matches, field);
        if (!also || also === field) return first;
        const second = fieldMode(matches, also);
        if (!first || second?.mode === "review") return second;
        if (!second || first.mode === "review") return first;
        if (first.rank === second.rank && first.mode !== second.mode) return { mode: "review", index: null };
        return first.rank >= second.rank ? first : second;
      }
      function effectiveRule({ rules, host }, context, caps = limits()) {
        const result = {
          mode: "retain",
          source: caps.source,
          output: Math.min(caps.output, caps.stored),
          edge: caps.edge,
          pixels: caps.pixels
        };
        const matches = rules.map((row, i) => ({ row, index: i + 1 })).filter(({ row }) => selectors.every((key) => row[key] === void 0 || row[key] === context[key] || key === "field" && row[key] === context.also || key === "format" && row[key] === context.originalFormat || key === "mime" && row[key] === context.originalMime));
        const mode = sharedMode(matches, context);
        if (mode) result.mode = mode.mode;
        const winners = {};
        let deny = false;
        let directionsMask = 3;
        for (const { row, index } of [{ row: host, index: 0 }, ...matches]) {
          deny ||= row.mode === "deny";
          for (const key of maxima) if (row[key] != null) result[key] = Math.min(result[key] ?? Infinity, row[key]);
          for (const key of minima) if (row[key] != null) result[key] = Math.max(result[key] || 0, row[key]);
          for (const key of sets) if (row[key]) result[key] = intersect(result[key], row[key]);
          for (const key of flags) if (row[key]) result[key] = true;
          if (row.scale) directionsMask &= directions.indexOf(row.scale);
          for (const key of ["qualities", "attribution"]) {
            if (row[key] === void 0) continue;
            const rank = specificity(row);
            if (winners[key]?.rank === rank && JSON.stringify(row[key]) !== JSON.stringify(result[key])) {
              refuse("Ambiguous upload rules " + winners[key].index + " and " + index + ". Add a more precise selector.");
            }
            if (!winners[key] || rank > winners[key].rank) {
              winners[key] = { rank, index };
              result[key] = row[key];
            }
          }
        }
        if (Math.max(result.minWidth || 1, result.minHeight || 1) > result.edge || (result.minWidth || 1) * (result.minHeight || 1) > result.pixels || result.keepOriginal && (result.stripMetadata || result.attribution) || (result.lossless || result.pixelArt || result.attribution) && result.codecs && !result.codecs.includes("png") && result.mode === "optimize") {
          refuse("Upload bounds conflict. Check image dimensions, permitted formats and original retention.");
        }
        if (host.scale || matches.some(({ row }) => row.scale)) result.scale = directions[directionsMask];
        if (deny || context.destination && result.destinations && !result.destinations.includes(context.destination)) result.mode = "deny";
        return { rule: result, matches: matches.map((m) => m.index), winner: result.mode === "deny" ? "Hard restriction" : mode?.index ? "Rule " + mode.index : mode ? "Shared fields" : "Original file", enforcement: "Module checks only" };
      }
      function validateProfile(raw) {
        const profile = parseProfile(raw);
        const contexts = /* @__PURE__ */ new Map([["", {}]]);
        const caps = limits();
        for (const row of profile.rules) {
          for (const existing of [...contexts.values()]) {
            if (selectors.some((key) => row[key] && existing[key] && row[key] !== existing[key])) continue;
            const combined = {};
            for (const key of selectors) if (row[key] || existing[key]) combined[key] = row[key] || existing[key];
            contexts.set(JSON.stringify(combined), combined);
            if (contexts.size > 1024) refuse("Simplify overlapping upload rules.");
          }
        }
        for (const context of contexts.values()) effectiveRule(profile, context, caps);
        return profile;
      }
      module.exports = { parseProfile, validateProfile, effectiveRule, fields, roles, sources, families };
    }
  });

  // src/settings/recommended-defaults.js
  var require_recommended_defaults = __commonJS({
    "src/settings/recommended-defaults.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_TITLE,
        CLIPBOARD_IMAGE_FORM_APPLICATION
      } = require_constants();
      var {
        _clipboardGetShippedDefaultSettings,
        _clipboardDescribeSettingValue,
        _clipboardGetRegisteredSettingConfig,
        _clipboardGetSetting
      } = require_schema();
      function _clipboardGetSettingsThatDifferFromDefaults({ scope = "world", config = true } = {}) {
        const defaults = _clipboardGetShippedDefaultSettings({ scope, config });
        return Object.entries(defaults).reduce((differences, [key, defaultValue]) => {
          const currentValue = _clipboardGetSetting(key);
          if (currentValue === defaultValue) return differences;
          differences.push({
            key,
            currentValue,
            defaultValue,
            displayName: _clipboardGetRegisteredSettingConfig(CLIPBOARD_IMAGE_MODULE_ID, key)?.name || key
          });
          return differences;
        }, []).sort((left, right) => left.displayName.localeCompare(right.displayName));
      }
      function _clipboardCreateDialogButtonLabel(iconClassName, label) {
        const safeLabel = foundry.utils.escapeHTML(label || "");
        const safeIconClassName = foundry.utils.escapeHTML(iconClassName || "");
        return safeIconClassName ? `<i class="${safeIconClassName}"></i> ${safeLabel}` : safeLabel;
      }
      async function _clipboardApplyShippedDefaults({ scope = "world", config = true } = {}) {
        const differences = _clipboardGetSettingsThatDifferFromDefaults({ scope, config });
        for (const difference of differences) {
          await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, difference.key, difference.defaultValue);
        }
        return differences.map((difference) => difference.key);
      }
      var FoundryPasteEaterRecommendedDefaultsConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        async render(force, options) {
          const differences = _clipboardGetSettingsThatDifferFromDefaults();
          const summary = differences.length ? `<p>This world differs from the current ${CLIPBOARD_IMAGE_TITLE} recommended behavior defaults in <strong>${differences.length}</strong> configurable world setting${differences.length === 1 ? "" : "s"}.</p>` : `<p>This world already matches the current ${CLIPBOARD_IMAGE_TITLE} configurable behavior defaults.</p>`;
          const details = differences.length ? `<ul>${differences.map((difference) => `<li><strong>${foundry.utils.escapeHTML(difference.displayName)}</strong>: ${foundry.utils.escapeHTML(_clipboardDescribeSettingValue(difference.key, difference.currentValue))} -> ${foundry.utils.escapeHTML(_clipboardDescribeSettingValue(difference.key, difference.defaultValue))}</li>`).join("")}</ul>` : "";
          const scopeNote = "<p>Only configurable world behavior settings are changed here. The upload destination and client settings stay untouched.</p>";
          const dialog = new globalThis.Dialog({
            title: `${CLIPBOARD_IMAGE_TITLE}: Apply Recommended Defaults`,
            content: `${summary}${scopeNote}${details}`,
            buttons: differences.length ? {
              apply: {
                label: _clipboardCreateDialogButtonLabel(
                  "fa-solid fa-wand-magic-sparkles",
                  `Apply ${differences.length} Change${differences.length === 1 ? "" : "s"}`
                ),
                callback: async () => {
                  const updatedKeys = await _clipboardApplyShippedDefaults();
                  if (!updatedKeys.length) return;
                  ui.notifications.info(`${CLIPBOARD_IMAGE_TITLE}: Applied ${updatedKeys.length} recommended world setting${updatedKeys.length === 1 ? "" : "s"}.`);
                }
              },
              cancel: {
                label: _clipboardCreateDialogButtonLabel("fa-solid fa-xmark", "Cancel")
              }
            } : {
              close: {
                label: _clipboardCreateDialogButtonLabel("fa-solid fa-check", "Close")
              }
            },
            default: differences.length ? "apply" : "close"
          });
          return dialog.render(force, options);
        }
      };
      module.exports = {
        FoundryPasteEaterRecommendedDefaultsConfig,
        _clipboardCreateDialogButtonLabel,
        _clipboardGetSettingsThatDifferFromDefaults,
        _clipboardApplyShippedDefaults
      };
    }
  });

  // src/settings/policy.js
  var require_policy = __commonJS({
    "src/settings/policy.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING,
        CLIPBOARD_IMAGE_PASTE_BYPASS_ALT,
        CLIPBOARD_IMAGE_PASTE_BYPASS_NONE,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
        CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
        CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
        CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
        CLIPBOARD_IMAGE_ROLE_PLAYER,
        CLIPBOARD_IMAGE_ROLE_GAMEMASTER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN,
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES,
        CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT,
        CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH
      } = require_constants();
      var { _clipboardGetRoleChoices, _clipboardGetSetting } = require_schema();
      var { _clipboardGetPastedTokenActorTypeChoices } = require_actor_types();
      function _clipboardGetRoleValue(roleKey) {
        return CONST?.USER_ROLES?.[roleKey] ?? CONST?.USER_ROLES?.PLAYER ?? 1;
      }
      function _clipboardGetCurrentUserRole() {
        if (typeof game?.user?.role === "number") return game.user.role;
        if (game?.user?.isGM) return _clipboardGetRoleValue(CLIPBOARD_IMAGE_ROLE_GAMEMASTER);
        return _clipboardGetRoleValue(CLIPBOARD_IMAGE_ROLE_PLAYER);
      }
      function _clipboardSettingEnabled(key) {
        return Boolean(_clipboardGetSetting(key));
      }
      function _clipboardShouldBypassPaste({ shiftKey, altKey }) {
        if (!shiftKey && !altKey) return false;
        const modifier = _clipboardGetSetting(CLIPBOARD_IMAGE_PASTE_BYPASS_MODIFIER_SETTING);
        if (modifier === CLIPBOARD_IMAGE_PASTE_BYPASS_NONE) return false;
        return Boolean(modifier === CLIPBOARD_IMAGE_PASTE_BYPASS_ALT ? altKey : shiftKey);
      }
      function _clipboardGetConfiguredMinimumRole(settingKey) {
        const configuredRole = _clipboardGetSetting(settingKey);
        if (typeof configuredRole === "string" && configuredRole.trim()) return configuredRole;
        return CLIPBOARD_IMAGE_ROLE_PLAYER;
      }
      function _clipboardUserMeetsMinimumRole(settingKey) {
        return _clipboardGetCurrentUserRole() >= _clipboardGetRoleValue(_clipboardGetConfiguredMinimumRole(settingKey));
      }
      function _clipboardCanUseCanvasMedia() {
        return _clipboardUserMeetsMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING);
      }
      function _clipboardGetCanvasTextPasteMode() {
        const configuredMode = _clipboardGetSetting(CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING);
        if (configuredMode === CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES || configuredMode === CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED) {
          return configuredMode;
        }
        return CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED;
      }
      function _clipboardCanUseCanvasText() {
        return _clipboardUserMeetsMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING) && _clipboardGetCanvasTextPasteMode() !== CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED;
      }
      function _clipboardCanUseChatMedia() {
        return _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING) && _clipboardUserMeetsMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING);
      }
      function _clipboardCanUseChatUploadButton() {
        return _clipboardCanUseChatMedia() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING);
      }
      function _clipboardCanUseSceneControls() {
        if (game.user?.isGM) return true;
        return _clipboardSettingEnabled(CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING) && _clipboardCanUseCanvasMedia();
      }
      function _clipboardCanUseScenePasteTool() {
        return _clipboardCanUseSceneControls() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING);
      }
      function _clipboardCanUseSceneUploadTool() {
        return _clipboardCanUseSceneControls() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING);
      }
      function _clipboardGetDefaultEmptyCanvasTarget() {
        const configuredTarget = _clipboardGetSetting(CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING);
        if (configuredTarget === CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE || configuredTarget === CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER || configuredTarget === CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN) {
          return configuredTarget;
        }
        return CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE;
      }
      function _clipboardShouldCreateBackingActors() {
        return _clipboardSettingEnabled(CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING);
      }
      function _clipboardGetConfiguredPastedTokenActorType() {
        const configuredType = _clipboardGetSetting(CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING);
        const choices = _clipboardGetPastedTokenActorTypeChoices();
        if (typeof configuredType === "string" && Object.hasOwn(choices, configuredType)) {
          return configuredType;
        }
        return CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK;
      }
      function _clipboardShouldLockPastedTokenRotation() {
        const configuredValue = _clipboardGetSetting(CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING);
        if (typeof configuredValue === "boolean") return configuredValue;
        return true;
      }
      function _clipboardGetChatMediaDisplayMode() {
        const configuredMode = _clipboardGetSetting(CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING);
        if (configuredMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW || configuredMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY) {
          return configuredMode;
        }
        return CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL;
      }
      function _clipboardGetScenePastePromptMode() {
        const configuredMode = _clipboardGetSetting(CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING);
        if (configuredMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS || configuredMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER) {
          return configuredMode;
        }
        return CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO;
      }
      function _clipboardGetSelectedTokenPasteMode() {
        const configuredMode = _clipboardGetSetting(CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING);
        if (configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY || configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART || configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT) {
          return configuredMode;
        }
        return CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT;
      }
      function _clipboardGetUploadPathOrganizationMode() {
        const configuredMode = _clipboardGetSetting(CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING);
        if (configuredMode === CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT || configuredMode === CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH) {
          return configuredMode;
        }
        return CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH;
      }
      function _clipboardCanCreateTokens() {
        return _clipboardCanUseCanvasMedia() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING);
      }
      function _clipboardCanCreateTiles() {
        return _clipboardCanUseCanvasMedia() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING);
      }
      function _clipboardCanReplaceTokens() {
        return _clipboardCanUseCanvasMedia() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING);
      }
      function _clipboardCanReplaceTiles() {
        return _clipboardCanUseCanvasMedia() && _clipboardSettingEnabled(CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING);
      }
      function _clipboardRefreshSceneControlsUi() {
        const activeControl = ui?.controls?.control?.name || canvas?.activeLayer?.options?.name || "tiles";
        ui?.controls?.initialize?.({ control: activeControl });
        ui?.controls?.render?.(true);
      }
      function _clipboardRefreshChatUi() {
        ui?.chat?.render?.(true);
      }
      function _clipboardRefreshUiForSettingsChange({ sceneControls = false, chat = false } = {}) {
        if (sceneControls) _clipboardRefreshSceneControlsUi();
        if (chat) _clipboardRefreshChatUi();
      }
      module.exports = {
        _clipboardGetRoleChoices,
        _clipboardGetRoleValue,
        _clipboardGetCurrentUserRole,
        _clipboardSettingEnabled,
        _clipboardShouldBypassPaste,
        _clipboardGetConfiguredMinimumRole,
        _clipboardUserMeetsMinimumRole,
        _clipboardCanUseCanvasMedia,
        _clipboardCanUseCanvasText,
        _clipboardCanUseChatMedia,
        _clipboardCanUseChatUploadButton,
        _clipboardCanUseSceneControls,
        _clipboardCanUseScenePasteTool,
        _clipboardCanUseSceneUploadTool,
        _clipboardGetDefaultEmptyCanvasTarget,
        _clipboardShouldCreateBackingActors,
        _clipboardGetConfiguredPastedTokenActorType,
        _clipboardShouldLockPastedTokenRotation,
        _clipboardGetChatMediaDisplayMode,
        _clipboardGetCanvasTextPasteMode,
        _clipboardGetScenePastePromptMode,
        _clipboardGetSelectedTokenPasteMode,
        _clipboardGetUploadPathOrganizationMode,
        _clipboardCanCreateTokens,
        _clipboardCanCreateTiles,
        _clipboardCanReplaceTokens,
        _clipboardCanReplaceTiles,
        _clipboardRefreshSceneControlsUi,
        _clipboardRefreshChatUi,
        _clipboardRefreshUiForSettingsChange
      };
    }
  });

  // src/settings/migrations.js
  var require_migrations = __commonJS({
    "src/settings/migrations.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_LEGACY_MODULE_ID
      } = require_constants();
      var { _clipboardLog } = require_diagnostics();
      var {
        CLIPBOARD_IMAGE_SETTINGS_MIGRATION_KEYS,
        _clipboardGetSettingScope,
        _clipboardHasStoredSetting,
        _clipboardGetStoredSettingValue
      } = require_schema();
      async function _clipboardMigrateLegacySettings() {
        if (CLIPBOARD_IMAGE_MODULE_ID === CLIPBOARD_IMAGE_LEGACY_MODULE_ID) return [];
        const migrated = [];
        for (const key of CLIPBOARD_IMAGE_SETTINGS_MIGRATION_KEYS) {
          const scope = _clipboardGetSettingScope(key);
          if (scope === "world" && !game?.user?.isGM) continue;
          if (_clipboardHasStoredSetting(CLIPBOARD_IMAGE_MODULE_ID, key)) continue;
          const legacyValue = _clipboardGetStoredSettingValue(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, key);
          if (legacyValue === void 0) continue;
          await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, key, legacyValue);
          migrated.push(key);
        }
        if (migrated.length) {
          _clipboardLog("info", "Migrated legacy module settings to the new namespace.", {
            legacyModuleId: CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
            moduleId: CLIPBOARD_IMAGE_MODULE_ID,
            settings: migrated
          });
        }
        return migrated;
      }
      module.exports = {
        _clipboardMigrateLegacySettings
      };
    }
  });

  // src/storage/enlarge.js
  var require_enlarge = __commonJS({
    "src/storage/enlarge.js"(exports, module) {
      function samples(input, output) {
        const offsets = new Int32Array(output * 4);
        const weights = new Float64Array(output * 4);
        for (let i = 0; i < output; i++) {
          const position = (i + 0.5) * input / output - 0.5;
          const base = Math.floor(position);
          const t = position - base;
          const t2 = t * t;
          const t3 = t2 * t;
          for (let k = 0; k < 4; k++) offsets[4 * i + k] = Math.max(0, Math.min(input - 1, base + k - 1));
          weights.set([
            -0.5 * t + t2 - 0.5 * t3,
            1 - 2.5 * t2 + 1.5 * t3,
            0.5 * t + 2 * t2 - 1.5 * t3,
            -0.5 * t2 + 0.5 * t3
          ], i * 4);
        }
        return { offsets, weights };
      }
      async function enlargeBicubic(source, width, height, output, signal) {
        const x = samples(width, output.width);
        const y = samples(height, output.height);
        const data = output.data;
        for (let row = 0; row < output.height; row++) {
          if (row && row % 64 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
          signal.throwIfAborted();
          for (let col = 0; col < output.width; col++) {
            let r = 0, g = 0, b = 0, alpha = 0;
            for (let j = 4 * row; j < 4 * row + 4; j++) {
              const start = width * y.offsets[j];
              for (let i = 4 * col; i < 4 * col + 4; i++) {
                const pos = 4 * (start + x.offsets[i]);
                const weight = y.weights[j] * x.weights[i] * source[pos + 3];
                r += weight * source[pos];
                g += weight * source[pos + 1];
                b += weight * source[pos + 2];
                alpha += weight;
              }
            }
            const index = 4 * (row * output.width + col);
            if (alpha > 0) {
              data[index] = r / alpha;
              data[index + 1] = g / alpha;
              data[index + 2] = b / alpha;
              data[index + 3] = alpha;
            }
          }
        }
      }
      module.exports = { enlargeBicubic };
    }
  });

  // src/storage/optimize.js
  var require_optimize = __commonJS({
    "src/storage/optimize.js"(exports, module) {
      var { bounded, check, checkDimensions, limits, refuse } = require_budgets();
      var { rasterHeader } = require_preflight();
      var { readBytes, verifyLocalFile } = require_media_response();
      var { compatibleFormat } = require_media_capabilities();
      function gridBounds(rule, grid) {
        if (!rule.minGrid) return rule;
        if (!grid || ![grid.columns, grid.rows].every((n) => Number.isFinite(n) && n > 0)) {
          refuse("Cannot verify the grid for this artwork. Check its scale with the GM before uploading.");
        }
        return {
          ...rule,
          minWidth: Math.max(rule.minWidth || 0, Math.ceil(rule.minGrid * grid.columns)),
          minHeight: Math.max(rule.minHeight || 0, Math.ceil(rule.minGrid * grid.rows))
        };
      }
      function imageSizes(width, height, rule) {
        const edge = rule.edge ?? Infinity;
        const pixels = rule.pixels ?? Infinity;
        const max = Math.min(Math.min(edge, pixels) / Math.max(width, height), Math.sqrt(pixels / (width * height)));
        const min = Math.max((rule.minWidth || 0) / width, (rule.minHeight || 0) / height);
        const allowUp = rule.mode !== "retain" && ["up", "both"].includes(rule.scale);
        const allowDown = rule.mode !== "retain" && ["down", "both"].includes(rule.scale ?? "down") && !rule.pixelArt;
        const requested = rule.pixelArt ? Math.ceil(min) : min;
        if (requested > (allowUp ? rule.maxScale ?? 1 : 1) || max < requested || !allowDown && max < 1) {
          refuse("The image cannot meet the required dimensions without losing detail. Check the scale and legibility limits.");
        }
        const sizes = [];
        let factor = Math.max(requested, Math.min(1, max));
        for (let attempt = 0; attempt < 4; attempt++) {
          let w = Math.max(1, Math.round(width * factor));
          let h = Math.max(1, Math.round(height * factor));
          if (w * h > pixels) {
            w = Math.max(1, Math.floor(width * factor));
            h = Math.max(1, Math.floor(height * factor));
          }
          if (w * h <= pixels && w >= (rule.minWidth || 1) && h >= (rule.minHeight || 1) && !sizes.some(([x, y]) => x === w && y === h)) sizes.push([w, h]);
          if (!allowDown || factor <= min || w === 1 && h === 1) break;
          factor = Math.max(min, factor * 0.8);
        }
        return sizes;
      }
      function addCredit(blob, credit) {
        const data = new TextEncoder().encode("iTXtCopyright\0\0\0\0\0" + credit);
        const chunk = new Uint8Array(data.length + 8);
        const view = new DataView(chunk.buffer);
        view.setUint32(0, data.length - 4);
        chunk.set(data, 4);
        let crc = -1;
        for (const byte of data) {
          crc ^= byte;
          for (let i = 0; i < 8; i++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
        }
        view.setUint32(chunk.length - 4, ~crc);
        return new Blob([blob.slice(0, -12), chunk, blob.slice(-12)], { type: blob.type });
      }
      function surface(width, height) {
        const canvas2 = document.createElement("canvas");
        canvas2.width = width;
        canvas2.height = height;
        return canvas2.getContext("2d", { willReadFrequently: true });
      }
      function pixelsOf(bitmap, width, height, pixelArt = false) {
        const ctx = surface(width, height);
        ctx.imageSmoothingEnabled = !pixelArt;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, width, height);
        const pixels = ctx.getImageData(0, 0, width, height).data;
        return { canvas: ctx.canvas, pixels };
      }
      async function render(source, width, height, rule, signal) {
        if (rule.pixelArt || width <= source.width && height <= source.height) {
          return pixelsOf(source, width, height, rule.pixelArt);
        }
        const input = pixelsOf(source, source.width, source.height);
        input.canvas.width = 0;
        const ctx = surface(width, height);
        const output = ctx.createImageData(width, height);
        await require_enlarge().enlargeBicubic(input.pixels, source.width, source.height, output, signal);
        ctx.putImageData(output, 0, 0);
        return { canvas: ctx.canvas, pixels: ctx.getImageData(0, 0, width, height).data };
      }
      async function verifyResult(file, canvas2, pixels, exact) {
        await verifyLocalFile(file);
        const result = await createImageBitmap(file);
        try {
          const { width, height } = canvas2;
          if (result.width !== width || result.height !== height) return false;
          const decoded = pixelsOf(result, width, height);
          decoded.canvas.width = 0;
          for (let i = exact ? 0 : 3; i < pixels.length; i += exact ? 1 : 4) {
            if (pixels[i] !== decoded.pixels[i]) return false;
          }
          return true;
        } finally {
          result.close();
        }
      }
      async function encode(source, width, height, rule, signal) {
        checkDimensions(width, height);
        const { memory } = limits();
        const enlarging = width > source.width || height > source.height;
        const work = source.width * source.height * (enlarging ? 12 : 4) + width * height * 24;
        check(work + (enlarging ? 48 * (width + height) : 0), memory, "image working memory bytes");
        const { canvas: canvas2, pixels } = await render(source, width, height, rule, signal);
        try {
          return await encodeCanvas(canvas2, pixels, rule, signal);
        } finally {
          canvas2.width = 0;
        }
      }
      async function encodeCanvas(canvas2, pixels, rule, signal) {
        let transparent = false;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] !== 255) {
            transparent = true;
            break;
          }
        }
        const exact = rule.lossless || rule.pixelArt;
        const qualities = (rule.qualities ?? [0.86, 0.8, 0.72]).filter((q) => q >= (rule.quality || 0)).slice(0, 4);
        for (const codec of new Set(rule.codecs ?? ["webp", "png", "jpeg"])) {
          if (!["webp", "png", "jpeg"].includes(codec) || codec === "jpeg" && transparent || codec !== "png" && (exact || rule.attribution)) continue;
          const type = "image/" + codec;
          const name = "pasted_image." + (codec === "jpeg" ? "jpg" : codec);
          if (!compatibleFormat({ blob: { type, name }, url: null }, "image")) continue;
          for (const quality of codec === "png" ? [void 0] : qualities) {
            signal.throwIfAborted();
            let blob = await new Promise((resolve) => canvas2.toBlob(resolve, type, quality));
            signal.throwIfAborted();
            if (!blob?.size || blob.type !== type) break;
            if (rule.attribution) blob = addCredit(blob, rule.attribution);
            if (blob.size > rule.output) continue;
            const file = new File([blob], name, { type });
            if (await verifyResult(file, canvas2, pixels, exact)) return file;
          }
        }
        return null;
      }
      async function orientedBitmap(blob, type, signal) {
        try {
          return await createImageBitmap(blob, { imageOrientation: "from-image" });
        } catch (error) {
          if (type !== "image/jpeg" || error.name !== "InvalidStateError") throw error;
          const image = new Image();
          const url = URL.createObjectURL(blob);
          try {
            image.src = url;
            await image.decode();
            signal.throwIfAborted();
            return await createImageBitmap(image);
          } finally {
            URL.revokeObjectURL(url);
          }
        }
      }
      function encodingAttempts(width, height, rule, sizes, { candidates, grid }) {
        if (!candidates) return sizes.map(([x, y]) => [x, y, rule]);
        const attempts = [];
        for (const candidate of candidates.values()) {
          try {
            for (const [x, y] of imageSizes(width, height, gridBounds(candidate, grid))) attempts.push([x, y, candidate]);
          } catch (error) {
            if (!error.clipboardFileRejected) throw error;
          }
        }
        if (!attempts.length) refuse("No encoded format meets the upload rules. Check the format and dimension restrictions.");
        return attempts.sort((a, b) => b[0] * b[1] - a[0] * a[1]);
      }
      async function transform(blob, rule, signal, context) {
        const type = blob.type.split(";")[0].trim().toLowerCase().replace(/^image\/jpg$/, "image/jpeg");
        check(blob.size, rule.source, "image source bytes");
        check(blob.size, limits().memory, "working memory bytes");
        const allFrames = type === "image/gif" || type === "image/webp";
        const [w, h, frames = 1] = rasterHeader(await readBytes(allFrames ? blob : blob.slice(0, 1024 * 1024)), type);
        signal.throwIfAborted();
        checkDimensions(w, h, frames);
        const passthrough = !rule.stripMetadata && !rule.attribution && blob.size <= rule.output && (!rule.codecs || rule.codecs.includes(type.slice(6)));
        if (passthrough && !rule.minWidth && !rule.minHeight && Math.max(w, h) <= (rule.edge ?? Infinity) && w * h <= (rule.pixels ?? Infinity)) return blob;
        const source = frames === 1 ? await orientedBitmap(blob, type, signal) : null;
        try {
          signal.throwIfAborted();
          const { width, height } = source || { width: w, height: h };
          checkDimensions(width, height);
          const sizes = imageSizes(width, height, rule);
          const unscaled = sizes[0]?.[0] === width && sizes[0]?.[1] === height;
          if (unscaled && passthrough) return blob;
          if (!source || rule.mode === "retain") {
            refuse("The original cannot meet the upload rules. Export a compatible file without changing its animation.");
          }
          for (const [x, y, outputRule] of encodingAttempts(width, height, rule, sizes, context)) {
            signal.throwIfAborted();
            const file = await encode(source, x, y, outputRule, signal);
            if (file) return file;
          }
          refuse("No compatible image fits the byte, quality and legibility limits. Export a smaller image or ask the GM.");
        } finally {
          source?.close();
        }
      }
      async function optimizeImage(blob, rule, context = {}) {
        const caps = limits();
        const resolved = {
          ...gridBounds(rule, context.grid),
          source: Math.min(rule.source ?? Infinity, caps.source),
          output: Math.min(rule.output ?? Infinity, caps.output, caps.stored)
        };
        try {
          return await bounded((signal) => transform(blob, resolved, signal, context), null, context.signal);
        } catch (error) {
          if (error.clipboardFileRejected) throw error;
          refuse("Could not process this image locally. Export a smaller compatible image and try again.");
        }
      }
      module.exports = { optimizeImage, imageSizes, gridBounds, orientedBitmap };
    }
  });

  // src/ui/dialog-focus.js
  var require_dialog_focus = __commonJS({
    "src/ui/dialog-focus.js"(exports, module) {
      async function withDialogFocus(open, element = document.activeElement) {
        let closed;
        const render = (_event, dialog) => {
          closed = new Promise((resolve) => dialog.addEventListener("close", resolve, { once: true }));
        };
        try {
          const result = await open(render);
          await closed;
          return result;
        } finally {
          const doc = element?.ownerDocument;
          if (element?.isConnected && doc.activeElement === doc.body && "focus" in element && typeof element.focus === "function") {
            element.focus({ preventScroll: true });
          }
        }
      }
      module.exports = { withDialogFocus };
    }
  });

  // src/storage/upload-policy.js
  var require_upload_policy = __commonJS({
    "src/storage/upload-policy.js"(exports, module) {
      var { effectiveRule, parseProfile, roles } = require_upload_rules();
      var { _clipboardGetSetting } = require_schema();
      var { _clipboardGetFileExtension, _clipboardNormalizeMimeType, _clipboardNormalizeSvgBlobForUpload } = require_media();
      var { check, checkOutput, refuse } = require_budgets();
      var { canonicalType } = require_media_response();
      var { optimizeImage } = require_optimize();
      var { withDialogFocus } = require_dialog_focus();
      var approvals = /* @__PURE__ */ new WeakMap();
      function artContext(target) {
        const { fieldName, documentName, document: doc } = target;
        if (fieldName === "avatar") return { field: "avatar" };
        if (documentName === "Actor" && fieldName === "img") return { field: "portrait" };
        if (["Card", "Cards"].includes(documentName)) return { field: "card" };
        if (documentName === "JournalEntryPage") return { field: "handout" };
        if (documentName === "Tile") return { field: "tile" };
        if (["Scene", "Level"].includes(documentName)) {
          const scene = documentName === "Scene" ? doc : doc.parent;
          const size = scene?.grid?.size;
          const transform = (target.level || doc)?.textures;
          const aligned = !transform || (!transform.fit || transform.fit === "fill") && (transform.scaleX ?? 1) === 1 && (transform.scaleY ?? 1) === 1 && !transform.rotation;
          const grid = aligned && scene?.grid?.type === 1 && size > 0 && scene.width && scene.height ? { columns: scene.width / size, rows: scene.height / size } : null;
          return { field: "map", grid };
        }
        if (["texture.src", "prototypeToken.texture.src"].includes(fieldName)) return { field: "token" };
        return { field: fieldName === "img" || /icon|ring|marker/i.test(fieldName) ? "icon" : "art" };
      }
      function fileContext(blob, destination, context) {
        const mime = canonicalType(blob.type) || _clipboardNormalizeMimeType(blob.type);
        const format = _clipboardGetFileExtension(blob).replace(/^jpg$/, "jpeg");
        const family = context.family || (["basis", "ktx2"].includes(format) ? "texture" : format === "pdf" ? "pdf" : mime.split("/")[0]);
        return {
          ...context,
          family,
          format,
          mime,
          destination: destination.source,
          user: game.user.id,
          role: roles.find((key) => CONST.USER_ROLES[key] === game.user.role) || (game.user.isGM ? "GAMEMASTER" : "PLAYER")
        };
      }
      function signature(destination) {
        return JSON.stringify([
          _clipboardGetSetting("upload-rules"),
          _clipboardGetSetting("attachment-limits"),
          _clipboardGetSetting("image-location"),
          _clipboardGetSetting("image-location-source"),
          _clipboardGetSetting("image-location-bucket"),
          _clipboardGetSetting("upload-path-organization"),
          game.user.id,
          game.user.role,
          destination.source,
          destination.bucket,
          destination.target
        ]);
      }
      function checkResult(file, rule) {
        check(file.size, rule.output, "effective output bytes");
        const format = _clipboardGetFileExtension(file).replace(/^jpg$/, "jpeg");
        if (rule.codecs && !rule.codecs.includes(format)) refuse("This output format is not permitted by the upload rules.");
      }
      function encodingRules(profile, input, rule, sourceSize) {
        if (!profile.rules.some((row) => row.format || row.mime)) return null;
        const inherited = { host: { ...rule, mode: void 0 }, rules: profile.rules };
        const candidates = /* @__PURE__ */ new Map();
        const encoders = ["webp", "png", "jpeg"];
        for (const format of new Set(rule.codecs ?? encoders)) {
          if (!encoders.includes(format)) continue;
          const mime = "image/" + format;
          const output = { ...input, format, mime, originalMime: void 0, originalFormat: void 0 };
          let candidate;
          try {
            candidate = effectiveRule(inherited, output).rule;
          } catch (error) {
            if (!error.clipboardFileRejected) throw error;
            continue;
          }
          if (candidate.mode === "deny" || candidate.keepOriginal || sourceSize > candidate.source || candidate.codecs && !candidate.codecs.includes(format) || rule.attribution && candidate.attribution !== rule.attribution) continue;
          if (candidate.mode !== "review") candidate.mode = rule.mode;
          candidates.set(mime, { ...candidate, codecs: [format] });
        }
        return candidates;
      }
      async function prepareUpload(blob, destination, context) {
        const profile = parseProfile();
        if (!profile.rules.length && !Object.keys(profile.host).length) return blob;
        const stamp = signature(destination);
        const original = context.original || blob;
        const input = fileContext(blob, destination, context);
        const source = fileContext(original, destination, context);
        input.originalMime = source.mime;
        input.originalFormat = source.format;
        let { rule, matches } = effectiveRule(profile, input);
        if (context.optional && rule.mode === "review") return null;
        if (rule.mode === "deny") refuse("The upload rules do not allow this file or destination.");
        if (rule.keepOriginal && source.format !== input.format) refuse("This rule requires the original format.");
        if (rule.keepOriginal && require_artifacts().artifactKind(blob) === "derivative") {
          refuse("This field requires an unchanged original. Choose Use full image.");
        }
        check(original.size, rule.source, "effective source bytes");
        let output = blob;
        const rows = [profile.host, ...matches.map((index) => profile.rules[index - 1])];
        const sizing = rows.some((row) => row.edge || row.pixels || row.minWidth || row.minHeight || row.minGrid);
        const conversion = rule.mode !== "retain" && (blob.size > rule.output || rule.codecs && !rule.codecs.includes(input.format));
        if (input.family === "image" && (sizing || rule.stripMetadata || rule.attribution || conversion)) {
          if (!["png", "jpeg", "webp", "gif", "apng", "avif", "bmp"].includes(input.format)) {
            refuse("Cannot apply these image rules to this source. Export a compatible still.");
          }
          if (context.optional) return null;
          const candidates = encodingRules(profile, input, rule, Math.max(original.size, blob.size));
          output = await optimizeImage(blob, rule, { ...input, candidates });
          if (output !== blob && candidates) {
            rule = candidates.get(canonicalType(output.type));
            if (!rule) refuse("The upload rules do not allow this encoded format.");
          }
          if (output !== blob) require_artifacts().markDerivative(output);
        } else if (sizing && ["texture", "video"].includes(input.family)) {
          refuse("Cannot verify the requested dimensions on this format.");
        }
        if (!rule.keepOriginal && input.format === "svg") output = await _clipboardNormalizeSvgBlobForUpload(output);
        if (rule.keepOriginal && output !== blob) refuse("This field requires an unchanged original.");
        checkResult(output, rule);
        checkOutput(output);
        if (rule.mode === "review") {
          const target = input.also === "chat" ? "chat" : input.also && input.also !== input.field ? input.field + " and " + input.also : input.field;
          const confirmed = await withDialogFocus((render) => foundry.applications.api.DialogV2.confirm({
            render,
            window: { title: "Review upload" },
            content: "<p>Upload this " + input.family + " to " + target + "? " + original.size + " bytes in, " + output.size + " bytes out.</p>",
            yes: { label: "Upload" },
            no: { label: "Cancel", default: true },
            rejectClose: false
          }));
          if (confirmed !== true) refuse("Upload canceled. No file was written.");
        }
        if (signature(destination) !== stamp) refuse("Upload rules changed. Paste again.");
        approvals.set(output, { rule, stamp });
        return output;
      }
      function finalUploadBlob(blob) {
        return approvals.has(blob) ? blob : _clipboardNormalizeSvgBlobForUpload(blob);
      }
      function checkPrepared(blob, file, destination) {
        const approval = approvals.get(blob);
        if (!approval) {
          const profile = parseProfile();
          if (!profile.rules.length && !Object.keys(profile.host).length) return;
        }
        if (!approval || approval.stamp !== signature(destination)) refuse("Upload rules changed. Paste again.");
        checkResult(file, approval.rule);
      }
      module.exports = { prepareUpload, checkPrepared, finalUploadBlob, artContext };
    }
  });

  // src/storage/upload.js
  var require_upload = __commonJS({
    "src/storage/upload.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_SOURCE_S3,
        CLIPBOARD_IMAGE_FILE_PICKER
      } = require_constants();
      var {
        _clipboardDescribeDestinationForLog,
        _clipboardDescribeFile,
        _clipboardLog
      } = require_diagnostics();
      var {
        _clipboardCoerceMediaFile,
        _clipboardCoerceAudioFile,
        _clipboardEnsureFilenameExtension,
        _clipboardGetFileExtension,
        _clipboardGetMimeTypeFromFilename,
        _clipboardNormalizeMimeType
      } = require_media();
      var { allowsOutput, svgMode, svgError } = require_svg();
      var { verifyLocalFile } = require_media_response();
      var { artifactKind, writeArtifact } = require_artifacts();
      var { _clipboardGetFilePickerOptions } = require_destination();
      var {
        _clipboardAssertUploadDestination,
        _clipboardIsStoragePermissionError,
        _clipboardWrapStoragePermissionError
      } = require_permissions();
      async function _clipboardCreateFolderIfMissing(destination) {
        const options = _clipboardGetFilePickerOptions(destination);
        _clipboardAssertUploadDestination(destination);
        _clipboardLog("debug", "Ensuring upload destination exists", {
          destination: _clipboardDescribeDestinationForLog(destination)
        });
        if (destination.source === CLIPBOARD_IMAGE_SOURCE_S3) {
          _clipboardLog("debug", "Skipping directory creation for S3-compatible destination", {
            destination: _clipboardDescribeDestinationForLog(destination)
          });
          return;
        }
        try {
          await CLIPBOARD_IMAGE_FILE_PICKER.browse(destination.source, destination.target, options);
        } catch (error) {
          if (_clipboardIsStoragePermissionError(error)) {
            throw _clipboardWrapStoragePermissionError(error, destination, "create or access the upload folder");
          }
          const segments = destination.target.split("/").filter(Boolean);
          let currentPath = "";
          try {
            for (const segment of segments) {
              currentPath = currentPath ? `${currentPath}/${segment}` : segment;
              try {
                await CLIPBOARD_IMAGE_FILE_PICKER.browse(destination.source, currentPath, options);
              } catch (browseError) {
                try {
                  _clipboardLog("debug", "Creating missing upload directory segment", {
                    destination: _clipboardDescribeDestinationForLog(destination),
                    currentPath
                  });
                  await CLIPBOARD_IMAGE_FILE_PICKER.createDirectory(destination.source, currentPath, options);
                } catch (createError) {
                  const message = createError instanceof Error ? createError.message : `${createError}`;
                  if (!/already exists|EEXIST/i.test(message)) throw createError;
                }
              }
            }
          } catch (nestedError) {
            throw _clipboardWrapStoragePermissionError(nestedError, destination, "create or access the upload folder");
          }
        }
        _clipboardLog("debug", "Upload destination is ready", {
          destination: _clipboardDescribeDestinationForLog(destination)
        });
      }
      function _clipboardCreateVersionedFilename(filename, version = Date.now()) {
        const normalizedFilename = String(filename || "").trim() || "pasted_image";
        const extensionMatch = normalizedFilename.match(/\.([^./]+)$/);
        const extension = extensionMatch?.[1] || "";
        const baseName = extension ? normalizedFilename.slice(0, -(extension.length + 1)) : normalizedFilename;
        const suffix = encodeURIComponent(String(version));
        return extension ? `${baseName}-${suffix}.${extension}` : `${baseName}-${suffix}`;
      }
      function _clipboardCreateUploadFile(blob, version = Date.now(), { coerceMedia = true, fallbackBaseName = "pasted_image", sequence = 0 } = {}) {
        const sourceName = blob instanceof File && blob.name ? blob.name : `${fallbackBaseName}.${_clipboardGetFileExtension(blob)}`;
        const normalizedFile = coerceMedia ? _clipboardCoerceMediaFile(blob, {
          filename: sourceName,
          mimeType: blob?.type
        }) : null;
        const resolvedName = normalizedFile?.name || _clipboardEnsureFilenameExtension(sourceName, blob);
        const resolvedType = _clipboardNormalizeMimeType(normalizedFile?.type || blob?.type) || _clipboardGetMimeTypeFromFilename(resolvedName);
        const filename = _clipboardCreateVersionedFilename(sequence ? sequence + "-" + resolvedName : resolvedName, version);
        return new File([normalizedFile || blob], filename, { type: resolvedType });
      }
      function _clipboardCreateFreshMediaPath(path, version = Date.now()) {
        if (!path || /^(data:|blob:)/i.test(path)) return path;
        const [basePath, hash = ""] = String(path).split("#", 2);
        const separator = basePath.includes("?") ? "&" : "?";
        const freshPath = `${basePath}${separator}${encodeURIComponent(CLIPBOARD_IMAGE_MODULE_ID)}=${encodeURIComponent(String(version))}`;
        return hash ? `${freshPath}#${hash}` : freshPath;
      }
      async function _clipboardUploadBlob(blob, targetFolder, options = {}) {
        _clipboardAssertUploadDestination(targetFolder);
        const prepared = blob;
        blob = await verifyLocalFile(blob, options.expected);
        if (_clipboardNormalizeMimeType(blob.type) === "image/svg+xml" && (!allowsOutput("svg") || !["svg", "ask"].includes(svgMode()))) {
          throw svgError("SVG upload is unavailable. Export a PNG instead.");
        }
        const { finalUploadBlob, checkPrepared } = require_upload_policy();
        const normalizedBlob = await finalUploadBlob(blob);
        const file = _clipboardCreateUploadFile(normalizedBlob, Date.now(), options);
        checkPrepared(options.prepared || prepared, file, targetFolder);
        const kind = options.artifact || artifactKind(blob);
        const fileDetails = _clipboardDescribeFile(file);
        _clipboardLog("info", "Uploading pasted media", {
          destination: _clipboardDescribeDestinationForLog(targetFolder),
          ...fileDetails
        });
        const uploadResponse = await writeArtifact(file, targetFolder, kind, () => CLIPBOARD_IMAGE_FILE_PICKER.upload(
          targetFolder.source,
          targetFolder.target,
          file,
          _clipboardGetFilePickerOptions(targetFolder)
        )).catch((error) => {
          throw _clipboardWrapStoragePermissionError(error, targetFolder, "upload pasted media");
        });
        const uploadPath = uploadResponse?.path;
        if (!uploadPath || uploadResponse.error) {
          _clipboardLog("error", "Upload did not return a usable path", {
            destination: _clipboardDescribeDestinationForLog(targetFolder),
            response: uploadResponse || null,
            ...fileDetails
          });
          throw new Error("Upload failed before a usable media path was returned");
        }
        _clipboardLog("info", "Uploaded pasted media", {
          destination: _clipboardDescribeDestinationForLog(targetFolder),
          path: uploadPath
        });
        return uploadPath;
      }
      function _clipboardCreatePdfUploadFile(blob, version = Date.now()) {
        return _clipboardCreateUploadFile(blob, version, {
          coerceMedia: false,
          fallbackBaseName: "pasted_pdf"
        });
      }
      function _clipboardCreateAudioUploadFile(blob, version = Date.now()) {
        const normalizedFile = _clipboardCoerceAudioFile(blob, {
          filename: blob instanceof File ? blob.name : "",
          mimeType: blob?.type,
          explicitAudioContext: true
        });
        return _clipboardCreateUploadFile(normalizedFile || blob, version, {
          coerceMedia: false,
          fallbackBaseName: "pasted_audio"
        });
      }
      async function _clipboardUploadPdfBlob(blob, targetFolder, { sequence = 0 } = {}) {
        return _clipboardUploadBlob(blob, targetFolder, {
          sequence,
          expected: "PDF",
          coerceMedia: false,
          fallbackBaseName: "pasted_pdf"
        });
      }
      async function _clipboardUploadAudioBlob(blob, targetFolder, { sequence = 0 } = {}) {
        const normalizedFile = _clipboardCoerceAudioFile(blob, {
          filename: blob instanceof File ? blob.name : "",
          mimeType: blob?.type,
          explicitAudioContext: true
        });
        return _clipboardUploadBlob(normalizedFile || blob, targetFolder, {
          sequence,
          prepared: blob,
          expected: "audio",
          coerceMedia: false,
          fallbackBaseName: "pasted_audio"
        });
      }
      module.exports = {
        _clipboardCreateFolderIfMissing,
        _clipboardCreateVersionedFilename,
        _clipboardCreateUploadFile,
        _clipboardCreatePdfUploadFile,
        _clipboardCreateAudioUploadFile,
        _clipboardCreateFreshMediaPath,
        _clipboardUploadBlob,
        _clipboardUploadPdfBlob,
        _clipboardUploadAudioBlob
      };
    }
  });

  // src/storage/link-policy.js
  var require_link_policy = __commonJS({
    "src/storage/link-policy.js"(exports, module) {
      var { _clipboardParseClipboardHtml, _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardGetSetting } = require_schema();
      var { _clipboardGetMediaKind } = require_media();
      var SOCIAL_HOSTS = [
        "reddit.com",
        "redd.it",
        "redditmedia.com",
        "redditstatic.com",
        "x.com",
        "twitter.com",
        "twimg.com",
        "bsky.app",
        "bsky.social",
        "bsky.network",
        "mastodon.social",
        "threads.net",
        "threads.com",
        "facebook.com",
        "fb.com",
        "fb.watch",
        "fbcdn.net",
        "instagram.com",
        "cdninstagram.com",
        "tiktok.com",
        "tiktokcdn.com",
        "pinterest.com",
        "pin.it",
        "pinimg.com",
        "linkedin.com",
        "lnkd.in",
        "licdn.com",
        "discord.com",
        "discordapp.com",
        "discordapp.net",
        "slack.com",
        "slack-files.com",
        "slack-edge.com"
      ];
      var REACTION_HOSTS = ["giphy.com", "gph.is", "giphy.app.link", "tenor.com", "tenor.co", "tenor.gif", "riffsy.com"];
      function isReactionLink(value) {
        try {
          return matchesHost(new URL(value).hostname.replace(/\.$/, ""), REACTION_HOSTS);
        } catch {
          return false;
        }
      }
      var SERVICE_HOSTS = [
        ...REACTION_HOSTS,
        "youtube.com",
        "youtu.be",
        "youtube-nocookie.com",
        "ytimg.com",
        "googlevideo.com",
        "vimeo.com",
        "vimeocdn.com",
        "twitch.tv",
        "twitchcdn.net",
        "ttvnw.net",
        "spotify.com",
        "spotify.link",
        "spotifycdn.com",
        "soundcloud.com",
        "sndcdn.com",
        "bandcamp.com",
        "music.apple.com",
        "podcasts.apple.com",
        "deezer.com",
        "tidal.com",
        "mixcloud.com",
        "podbean.com",
        "anchor.fm",
        "feeds.buzzsprout.com",
        "archive.org",
        "sketchfab.com",
        "maps.google.com",
        "openstreetmap.org",
        "mapbox.com"
      ];
      function isService(host, path) {
        return matchesHost(host, SERVICE_HOSTS) || /(?:\.(?:m3u8?|mpd|pls|xspf|asx|ism[cl]?|f4m|rss|atom|xml|opml)|\/(?:feed|feeds|rss|atom|manifest))(?:\/|$)/i.test(path) || host === "www.google.com" && path.startsWith("/maps/") || /\{(?:x|y|z|quadkey)\}/i.test(path);
      }
      function matchesHost(host, domains) {
        return domains.some((domain) => host === domain || host.endsWith("." + domain));
      }
      function isPost(host, path) {
        return matchesHost(host, SOCIAL_HOSTS) || /^\/(?:@[^/]+(?:\/|$)|users\/[^/]+\/statuses\/|(?:notice|notes|objects|statuses)\/[^/]+)/i.test(path);
      }
      var PRIVATE_HOST = /(?:^|\.)(?:localhost|local|internal|lan|home|onion|arpa|drive\.google\.com|docs\.google\.com|calendar\.google\.com|dropbox\.com|sharepoint\.com|onedrive\.live\.com|1drv\.ms|icloud\.com|box\.com|discord\.gg|meet\.google\.com|zoom\.us|teams\.microsoft\.com|mega\.nz|bit\.ly|t\.co|tinyurl\.com)$/i;
      var PRIVATE_PATH = /(?:^|\/)(?:invite|invites|invitation|join|share|shared|private|calendar|login|oauth|authorize|reset|s|scl|wopi)(?:\/|$)/i;
      function isPrivateLink(value) {
        let url;
        let path;
        try {
          url = new URL(value);
          path = decodeURIComponent(url.pathname);
        } catch {
          return true;
        }
        if (url.protocol === "data:" || url.protocol === "blob:") return false;
        if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.hash || PRIVATE_PATH.test(path) || /%[0-9a-f]{2}/i.test(path)) return true;
        for (const [key, val] of url.searchParams) {
          if (!/^(?:v|width|height|w|h|download|id|t|size)$/i.test(key) || !/^\d{1,12}$/.test(val)) return true;
        }
        if (url.origin === globalThis.location?.origin && /^\/(?:modules|systems|icons|sounds)\//.test(path)) return false;
        const host = url.hostname.replace(/\.$/, "");
        return url.protocol !== "https:" || Boolean(url.port) || !host.includes(".") || host.startsWith("[") || /^[0-9.]+$/.test(host) || PRIVATE_HOST.test(host) || isPost(host, path) || isService(host, path);
      }
      function publicLinkAction(input) {
        if (!input?.url || input.blob) return "file";
        if (isPrivateLink(input.url)) return "link";
        if (input.explicitMedia || input.fallbackBlob || !/^https?:/i.test(input.url) || _clipboardGetMediaKind({ src: input.url }) || /\.(?:pdf|aac|flac|m4a|midi?|mp3|oga|ogg|opus|wav)(?:$|\?)/i.test(input.url)) return "file";
        const mode = _clipboardGetSetting("public-link-checks");
        if (mode === "ask") return "ask";
        const approved = String(_clipboardGetSetting("public-link-hosts") || "").toLowerCase().split(/[\s,]+/);
        return mode === "approved" && approved.includes(new URL(input.url).hostname) ? "check" : "link";
      }
      function protectedTransferLink(transfer) {
        const plain = _clipboardReadDataTransferText(transfer, "text/plain").trim();
        const urls = plain.match(/https?:\/\/[^\s<>"']+/gi) || [];
        const uris = _clipboardReadDataTransferText(transfer, "text/uri-list").split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
        const candidates = [...urls, ...uris];
        const html = _clipboardReadDataTransferText(transfer, "text/html");
        let visible;
        if (html && /<(?:a|iframe|video|audio|img|source)\b/i.test(html)) {
          const fragment = _clipboardParseClipboardHtml(html);
          visible = fragment.textContent.trim();
          for (const tag of fragment.querySelectorAll("a[href], iframe[src], video[src], audio[src], img[src], source[src]")) {
            candidates.push((tag.getAttribute("href") ?? tag.getAttribute("src")).trim());
          }
        }
        const link = candidates.find((value) => /^https?:\/\/\S+$/i.test(value) && isPrivateLink(value));
        if (!link) return null;
        if (plain && plain !== link || uris.length > 1 || visible && visible !== link) {
          return isPrivateLink(link.split("#", 1)[0]) || null;
        }
        return link;
      }
      module.exports = { isReactionLink, isPrivateLink, publicLinkAction, protectedTransferLink };
    }
  });

  // src/storage/remote-url.js
  var require_remote_url = __commonJS({
    "src/storage/remote-url.js"(exports, module) {
      var {
        _clipboardNormalizeMimeType,
        _clipboardIsManifestMimeType,
        _clipboardGetMediaKind,
        _clipboardGetFilenameFromUrl,
        _clipboardParseSupportedUrl,
        _clipboardEnsureFilenameExtension
      } = require_media();
      var { validateDownload, acceptsType, rememberVerified, verifyLocalFile } = require_media_response();
      var { checkFormat } = require_media_capabilities();
      function invalidResponse(expected, error, ordinaryLink = false) {
        return Object.assign(error, {
          clipboardPdfUrlNotPdf: expected === "PDF",
          clipboardAudioUrlNotAudio: expected === "audio",
          clipboardOrdinaryLink: ordinaryLink
        });
      }
      var { bounded, check, limits, refuse } = require_budgets();
      var { _clipboardHasCoreFileUploadPermissions } = require_permissions();
      var { isPrivateLink } = require_link_policy();
      async function readLimited(response, controller, limit, declared, limitName) {
        function check2(size) {
          if (size > limit) {
            controller.abort();
            refuse("The linked file exceeds the " + limitName + " limit (" + limit + " bytes available). Choose a smaller file.");
          }
        }
        check2(Number(response.headers.get("content-length")));
        if (!response.body?.getReader) refuse("Cannot verify the download limit. Choose a local file.");
        const reader = response.body.getReader();
        const cancel = () => reader.cancel?.()?.catch(() => void 0);
        controller.signal.addEventListener("abort", cancel, { once: true });
        try {
          const chunks = [];
          let total = 0;
          for (; ; ) {
            const { value, done } = await reader.read();
            if (controller.signal.aborted) refuse("Attachment download canceled.");
            if (done) return new Blob(chunks, { type: declared });
            total += value.byteLength;
            check2(total);
            chunks.push(value);
          }
        } finally {
          controller.signal.removeEventListener("abort", cancel);
          reader.releaseLock();
        }
      }
      function permittedSource(url) {
        const parsed = _clipboardParseSupportedUrl(url);
        if (!parsed || isPrivateLink(parsed)) return false;
        const { protocol, username, password } = new URL(parsed);
        return !username && !password && (protocol !== "data:" || /^data:(?:image|video|audio|application\/pdf)/i.test(parsed));
      }
      async function download(url, expected, options) {
        try {
          if (!_clipboardHasCoreFileUploadPermissions()) refuse("You need file browse and upload permissions before downloading an attachment.");
          return await bounded((signal) => downloadFile(url, expected, { ...options, signal }), null, options?.signal);
        } catch (error) {
          throw Object.assign(error, { clipboardDownloadFailure: true });
        }
      }
      async function downloadFile(url, expected, { allowWebmAudio = false, explicitMedia = false, checkPage = false, signal, companionBytes = 0 } = {}) {
        const inline = /^data:/i.test(url);
        const rules = limits();
        check(companionBytes, rules.input, "combined input bytes");
        const remainingInput = rules.input - companionBytes;
        const limit = Math.min(
          (inline ? 16 : checkPage ? 8 : 64) * 1024 * 1024,
          rules.source,
          Math.floor(rules.memory / 2),
          remainingInput,
          inline ? Infinity : rules.network
        );
        const limitName = limit === remainingInput ? "combined input" : "download";
        if (inline && url.length > limit * 4 / 3 + 128) refuse("The inline file exceeds the " + limitName + " limit.");
        if (!permittedSource(url)) throw new Error("Use a public HTTPS file link without private credentials or an invitation.");
        const ambiguous = !explicitMedia && expected === "media" && !_clipboardGetMediaKind({ src: url }) && /^https?:/i.test(url);
        if (ambiguous && !checkPage) {
          throw invalidResponse(expected, new Error("Keep this link as text or choose a direct link to supported media."), true);
        }
        checkFormat({ url }, expected);
        const controller = new AbortController();
        const abort = () => controller.abort();
        if (signal?.aborted) throw new Error("Paste canceled.");
        signal?.addEventListener("abort", abort);
        let blob;
        let filename;
        let declared;
        try {
          let response;
          try {
            response = await fetch(url, {
              redirect: "manual",
              cache: "no-store",
              credentials: "omit",
              referrerPolicy: "no-referrer",
              signal: controller.signal
            });
          } catch (error) {
            if (controller.signal.aborted) throw new Error("The file download timed out. Try a local upload.");
            if (!/^https?:/i.test(url)) throw new Error("The local clipboard resource is unavailable. Choose a file.");
            throw invalidResponse(expected, new Error(`Failed to download pasted ${expected} URL from the remote host.`), ambiguous);
          }
          if (controller.signal.aborted) refuse("Attachment download canceled.");
          if (response.type === "opaqueredirect" || response.redirected || response.url && response.url !== new URL(url).href) throw new Error("Use the final direct file URL. Redirects are disabled.");
          if (!response.ok || response.status === 206 || response.headers?.has?.("content-range")) {
            throw new Error(`Failed to download pasted ${expected} URL (${response.status}). Check the file link.`);
          }
          filename = _clipboardGetFilenameFromUrl(response.url || url);
          const contentType = response.headers.get("content-type");
          declared = _clipboardNormalizeMimeType(contentType);
          if (/^(?:audio|video)\/.*codecs\s*=/i.test(contentType) && !document.createElement("video").canPlayType(contentType)) {
            throw new Error("Unsupported recording codec. Export WAV or WebM and try again.");
          }
          if (_clipboardIsManifestMimeType(declared)) throw new Error("Keep this stream or feed as a link. Choose a recording to upload.");
          if (declared.startsWith("text/") || declared === "application/xhtml+xml") {
            throw invalidResponse(expected, new Error("The link returned text instead of supported media. Copy a direct file URL."), ambiguous);
          }
          blob = await readLimited(response, controller, limit, declared, limitName);
        } finally {
          if (!blob) controller.abort();
          signal?.removeEventListener("abort", abort);
        }
        if (signal?.aborted) refuse("Attachment download canceled.");
        if (!blob.size) throw new Error("The downloaded file is empty.");
        try {
          if (expected === "texture") {
            return await verifyLocalFile(new File([blob], filename, { type: declared || blob.type }), expected);
          }
          const type = await validateDownload(blob, declared, expected);
          if (!acceptsType(expected, type) && !(allowWebmAudio && type === "audio/webm")) {
            throw new Error("The downloaded file is incompatible with this target. Choose a matching file.");
          }
          if (signal?.aborted) throw new Error("Paste canceled.");
          const data = blob.slice(0, blob.size, type);
          const name = _clipboardEnsureFilenameExtension(filename || "pasted_file", data);
          const file = new File([data], name, { type });
          checkFormat({ blob: file }, type === "audio/webm" ? "audio" : expected);
          return rememberVerified(file);
        } catch (error) {
          throw invalidResponse(expected, error);
        }
      }
      function _clipboardFetchImageUrl(url, options) {
        return download(url, "media", options);
      }
      function _clipboardFetchPdfUrl(url, options) {
        return download(url, "PDF", options);
      }
      function _clipboardFetchAudioUrl(url, options) {
        return download(url, "audio", options);
      }
      async function _clipboardResolveImageInputBlob(input, options) {
        if (input?.blob || !input?.url) return input?.blob || null;
        const companionBytes = input.companionBytes ?? input.fallbackBlob?.size;
        if (options?.texture) return download(input.url, "texture", { signal: input.signal, companionBytes });
        return _clipboardFetchImageUrl(input.url, {
          ...options,
          companionBytes,
          checkPage: input.checkPage,
          signal: input.signal,
          explicitMedia: Boolean(input.explicitMedia || input.fallbackBlob)
        });
      }
      async function _clipboardResolvePdfInputBlob(input) {
        return input?.blob || (input?.url ? _clipboardFetchPdfUrl(input.url, { signal: input.signal, companionBytes: input.companionBytes }) : null);
      }
      async function _clipboardResolveAudioInputBlob(input) {
        return input?.blob || (input?.url ? _clipboardFetchAudioUrl(input.url, { signal: input.signal, companionBytes: input.companionBytes }) : null);
      }
      module.exports = {
        _clipboardFetchImageUrl,
        _clipboardResolveImageInputBlob,
        _clipboardFetchPdfUrl,
        _clipboardResolvePdfInputBlob,
        _clipboardFetchAudioUrl,
        _clipboardResolveAudioInputBlob
      };
    }
  });

  // src/storage.js
  var require_storage = __commonJS({
    "src/storage.js"(exports, module) {
      module.exports = {
        ...require_destination(),
        ...require_permissions(),
        ...require_upload(),
        ...require_remote_url()
      };
    }
  });

  // src/support/known-roots.js
  var require_known_roots = __commonJS({
    "src/support/known-roots.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING
      } = require_constants();
      var {
        _clipboardDescribeDestination,
        _clipboardGetConfiguredUploadRoot,
        _clipboardNormalizeUploadPathSegment
      } = require_storage();
      function _clipboardCreateUploadRootKey(root) {
        const storedSource = String(root?.storedSource || root?.source || "").trim() || "data";
        const bucket = String(root?.bucket || "").trim();
        const target = _clipboardNormalizeUploadPathSegment(root?.target || "", "");
        return [storedSource, bucket, target].join("|");
      }
      function _clipboardNormalizeUploadRoot(root) {
        if (!root) return null;
        const normalizedTarget = _clipboardNormalizeUploadPathSegment(root.target || "", "");
        if (!normalizedTarget) return null;
        const normalizedRoot = {
          storedSource: String(root.storedSource || root.source || "data").trim() || "data",
          source: String(root.source || root.storedSource || "data").trim() || "data",
          target: normalizedTarget,
          bucket: String(root.bucket || "").trim(),
          endpoint: String(root.endpoint || "").trim(),
          key: "",
          label: ""
        };
        normalizedRoot.key = _clipboardCreateUploadRootKey(normalizedRoot);
        normalizedRoot.label = _clipboardDescribeDestination(normalizedRoot);
        return normalizedRoot;
      }
      function _clipboardParseKnownUploadRoots(rawValue) {
        if (!rawValue) return [];
        try {
          const parsed = JSON.parse(String(rawValue));
          if (!Array.isArray(parsed)) return [];
          return parsed.map((entry) => _clipboardNormalizeUploadRoot(entry)).filter(Boolean);
        } catch (_error) {
          return [];
        }
      }
      function _clipboardSerializeKnownUploadRoots(roots) {
        return JSON.stringify(
          (roots || []).map((entry) => _clipboardNormalizeUploadRoot(entry)).filter(Boolean).map((entry) => ({
            storedSource: entry.storedSource,
            source: entry.source,
            target: entry.target,
            bucket: entry.bucket,
            endpoint: entry.endpoint
          }))
        );
      }
      function _clipboardMergeKnownUploadRoots(roots, additions) {
        const merged = /* @__PURE__ */ new Map();
        for (const root of [...roots || [], ...additions || []]) {
          const normalizedRoot = _clipboardNormalizeUploadRoot(root);
          if (!normalizedRoot) continue;
          merged.set(normalizedRoot.key, normalizedRoot);
        }
        return Array.from(merged.values()).sort((left, right) => left.label.localeCompare(right.label));
      }
      function _clipboardGetStoredKnownUploadRoots() {
        return _clipboardParseKnownUploadRoots(
          game?.settings?.get?.(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING) || "[]"
        );
      }
      function _clipboardGetKnownUploadRoots({ includeCurrent = false } = {}) {
        const storedRoots = _clipboardGetStoredKnownUploadRoots();
        if (!includeCurrent) return storedRoots;
        return _clipboardMergeKnownUploadRoots(storedRoots, [_clipboardGetConfiguredUploadRoot()]);
      }
      async function _clipboardSetKnownUploadRoots(roots) {
        const serializedRoots = _clipboardSerializeKnownUploadRoots(roots);
        await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING, serializedRoots);
        return _clipboardParseKnownUploadRoots(serializedRoots);
      }
      async function _clipboardRememberKnownUploadRoots(additions) {
        const nextRoots = _clipboardMergeKnownUploadRoots(_clipboardGetStoredKnownUploadRoots(), additions);
        const currentSerialized = _clipboardSerializeKnownUploadRoots(_clipboardGetStoredKnownUploadRoots());
        const nextSerialized = _clipboardSerializeKnownUploadRoots(nextRoots);
        if (currentSerialized === nextSerialized) return nextRoots;
        return _clipboardSetKnownUploadRoots(nextRoots);
      }
      async function _clipboardRememberKnownUploadRoot(root) {
        return _clipboardRememberKnownUploadRoots([root]);
      }
      module.exports = {
        _clipboardCreateUploadRootKey,
        _clipboardNormalizeUploadRoot,
        _clipboardParseKnownUploadRoots,
        _clipboardSerializeKnownUploadRoots,
        _clipboardMergeKnownUploadRoots,
        _clipboardGetStoredKnownUploadRoots,
        _clipboardGetKnownUploadRoots,
        _clipboardSetKnownUploadRoots,
        _clipboardRememberKnownUploadRoots,
        _clipboardRememberKnownUploadRoot
      };
    }
  });

  // src/config-app.js
  var require_config_app = __commonJS({
    "src/config-app.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_DEFAULT_FOLDER,
        CLIPBOARD_IMAGE_SOURCE_AUTO,
        CLIPBOARD_IMAGE_SOURCE_S3,
        CLIPBOARD_IMAGE_FILE_PICKER,
        CLIPBOARD_IMAGE_FORM_APPLICATION
      } = require_constants();
      var {
        _clipboardResolveSource,
        _clipboardCanSelectSource,
        _clipboardGetStoredSource,
        _clipboardGetTargetFolder,
        _clipboardGetStoredBucket,
        _clipboardGetConfiguredS3Endpoint,
        _clipboardGetConfiguredUploadRoot,
        _clipboardGetUploadDestination,
        _clipboardDescribeDestination,
        _clipboardGetSourceChoices
      } = require_storage();
      var {
        _clipboardCreateUploadRootKey,
        _clipboardRememberKnownUploadRoots
      } = require_known_roots();
      var FoundryPasteEaterDestinationConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        static get defaultOptions() {
          return foundry.utils.mergeObject(super.defaultOptions, {
            id: "foundry-paste-eater-destination-config",
            title: "Foundry Paste Eater: Upload Destination",
            template: "modules/foundry-paste-eater/templates/upload-destination.hbs",
            width: 520,
            closeOnSubmit: true
          });
        }
        getData() {
          const source = _clipboardGetStoredSource();
          const target = _clipboardGetTargetFolder();
          const bucket = _clipboardGetStoredBucket();
          const destination = _clipboardGetUploadDestination({ storedSource: source, target, bucket });
          return {
            bucket,
            destinationSummary: _clipboardDescribeDestination(destination),
            isS3: destination.storedSource === CLIPBOARD_IMAGE_SOURCE_S3,
            s3Endpoint: _clipboardGetConfiguredS3Endpoint(),
            source,
            sourceChoices: _clipboardGetSourceChoices(source),
            target
          };
        }
        activateListeners(html) {
          super.activateListeners(html);
          const sourceField = html.find('[name="source"]');
          const targetField = html.find('[name="target"]');
          const bucketField = html.find('[name="bucket"]');
          sourceField.on("change", () => this._refreshFormState());
          targetField.on("input", () => this._refreshFormState());
          bucketField.on("input", () => this._refreshFormState());
          html.find('[data-action="browse-destination"]').on("click", (event) => this._onBrowseDestination(event));
          this._refreshFormState();
        }
        _ensureSourceOption(source) {
          const sourceField = this.form?.elements?.source;
          if (!sourceField || !source) return;
          const choices = Array.from(sourceField.options).map((option2) => option2.value);
          if (choices.includes(source)) return;
          const option = document.createElement("option");
          option.value = source;
          option.text = `Custom (${source})`;
          sourceField.add(option);
        }
        _refreshFormState() {
          const form = this.form;
          if (!form) return;
          const storedSource = form.elements.source.value || CLIPBOARD_IMAGE_SOURCE_AUTO;
          const target = form.elements.target.value?.trim() || CLIPBOARD_IMAGE_DEFAULT_FOLDER;
          const bucket = storedSource === CLIPBOARD_IMAGE_SOURCE_S3 ? form.elements.bucket.value?.trim() || "" : "";
          const destination = _clipboardGetUploadDestination({ storedSource, target, bucket });
          const summaryField = form.querySelector('[data-role="destination-summary"]');
          const endpointField = form.querySelector('[data-role="s3-endpoint"]');
          const bucketGroup = this.element.find(".foundry-paste-eater-s3-bucket");
          const endpointGroup = this.element.find(".foundry-paste-eater-s3-endpoint");
          if (summaryField) summaryField.value = _clipboardDescribeDestination(destination);
          if (endpointField) endpointField.value = destination.endpoint || "";
          bucketGroup.toggleClass("hidden", storedSource !== CLIPBOARD_IMAGE_SOURCE_S3);
          endpointGroup.toggleClass("hidden", storedSource !== CLIPBOARD_IMAGE_SOURCE_S3);
        }
        _applyPickerSelection(path, picker, previousStoredSource) {
          const form = this.form;
          if (!form) return;
          const selectedSource = picker.activeSource || _clipboardResolveSource(previousStoredSource);
          if (!_clipboardCanSelectSource(selectedSource)) {
            ui.notifications.warn("Foundry Paste Eater: The selected file source does not support pasted uploads.");
            return;
          }
          const keepAutomatic = previousStoredSource === CLIPBOARD_IMAGE_SOURCE_AUTO && selectedSource === _clipboardResolveSource(CLIPBOARD_IMAGE_SOURCE_AUTO);
          const bucket = selectedSource === CLIPBOARD_IMAGE_SOURCE_S3 ? picker.sources?.s3?.bucket || "" : "";
          this._ensureSourceOption(selectedSource);
          form.elements.source.value = keepAutomatic ? CLIPBOARD_IMAGE_SOURCE_AUTO : selectedSource;
          form.elements.target.value = path || picker.target || form.elements.target.value;
          form.elements.bucket.value = bucket;
          this._refreshFormState();
        }
        _onBrowseDestination(event) {
          event.preventDefault();
          const form = this.form;
          if (!form) return;
          const previousStoredSource = form.elements.source.value || CLIPBOARD_IMAGE_SOURCE_AUTO;
          const activeSource = _clipboardResolveSource(previousStoredSource);
          const currentTarget = form.elements.target.value?.trim() || CLIPBOARD_IMAGE_DEFAULT_FOLDER;
          const currentBucket = form.elements.bucket.value?.trim() || "";
          const picker = new CLIPBOARD_IMAGE_FILE_PICKER({
            activeSource,
            button: event.currentTarget,
            callback: (path) => this._applyPickerSelection(path, picker, previousStoredSource),
            current: currentTarget,
            field: form.elements.target,
            type: "folder"
          });
          if (activeSource === CLIPBOARD_IMAGE_SOURCE_S3) {
            picker.sources.s3 = picker.sources.s3 || { target: currentTarget };
            picker.sources.s3.bucket = currentBucket || picker.sources.s3.bucket;
            picker.sources.s3.target = currentTarget;
          }
          void picker.render(true);
        }
        async _updateObject(_event, formData) {
          const previousRoot = _clipboardGetConfiguredUploadRoot();
          const source = formData.source?.trim() || CLIPBOARD_IMAGE_SOURCE_AUTO;
          const target = formData.target?.trim() || CLIPBOARD_IMAGE_DEFAULT_FOLDER;
          const bucket = source === CLIPBOARD_IMAGE_SOURCE_S3 ? formData.bucket?.trim() || "" : "";
          await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "image-location-source", source);
          await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "image-location", target);
          await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "image-location-bucket", bucket);
          const nextRoot = _clipboardGetConfiguredUploadRoot({ storedSource: source, target, bucket });
          const rootsToRemember = _clipboardCreateUploadRootKey(previousRoot) === _clipboardCreateUploadRootKey(nextRoot) ? [nextRoot] : [previousRoot, nextRoot];
          await _clipboardRememberKnownUploadRoots(rootsToRemember);
        }
      };
      module.exports = {
        FoundryPasteEaterDestinationConfig
      };
    }
  });

  // src/support/privacy.js
  var require_privacy = __commonJS({
    "src/support/privacy.js"(exports, module) {
      function requireGM() {
        if (!game?.user?.isGM) throw new Error("Only a GM can view or export this report.");
      }
      var CLIPBOARD_IMAGE_SUPPORT_REDACTED_KEYS = /* @__PURE__ */ new Set([
        "authorization",
        "accesskeyid",
        "apikey",
        "cookie",
        "cookies",
        "password",
        "secret",
        "sessiontoken",
        "secretaccesskey",
        "storagestate",
        "token"
      ]);
      function _clipboardStripUrlSecrets(value) {
        if (typeof value !== "string") return value;
        if (!/^https?:\/\//i.test(value)) return value;
        try {
          const parsedUrl = new URL(value);
          parsedUrl.username = "";
          parsedUrl.password = "";
          parsedUrl.search = "";
          parsedUrl.hash = "";
          return parsedUrl.toString();
        } catch (_error) {
          return /[@?#]/.test(value) ? "[Redacted]" : value;
        }
      }
      function _clipboardRedactSupportSecrets(value, seen = /* @__PURE__ */ new WeakSet()) {
        if (value === null || value === void 0) return value;
        if (typeof value === "string") {
          if (/^\s*[[{]/.test(value)) {
            try {
              return JSON.stringify(_clipboardRedactSupportSecrets(JSON.parse(value), seen));
            } catch {
              return "[Redacted]";
            }
          }
          return value.replace(/https?:\/\/[^\s"'\\]+/gi, (match) => _clipboardStripUrlSecrets(match));
        }
        if (typeof value === "number" || typeof value === "boolean") return value;
        if (typeof value === "bigint") return value.toString();
        if (typeof value !== "object") return String(value);
        if (seen.has(value)) return "[Circular]";
        seen.add(value);
        if (Array.isArray(value)) {
          const entries = value.map((entry) => _clipboardRedactSupportSecrets(entry, seen));
          seen.delete(value);
          return entries;
        }
        const output = {};
        for (const [key, entry] of Object.entries(value)) {
          if (key === "__proto__") continue;
          const normalizedKey = String(key || "").replace(/[^a-z]/gi, "").toLowerCase();
          if (CLIPBOARD_IMAGE_SUPPORT_REDACTED_KEYS.has(normalizedKey)) {
            output[key] = "[Redacted]";
            continue;
          }
          output[key] = _clipboardRedactSupportSecrets(entry, seen);
        }
        seen.delete(value);
        return output;
      }
      module.exports = { requireGM, _clipboardStripUrlSecrets, _clipboardRedactSupportSecrets };
    }
  });

  // src/support/readiness.js
  var require_readiness = __commonJS({
    "src/support/readiness.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
        CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
        CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_SOURCE_S3
      } = require_constants();
      var {
        _clipboardGetConfiguredMinimumRole,
        _clipboardGetRoleChoices,
        _clipboardGetRoleValue
      } = require_policy();
      var {
        _clipboardGetCorePermissionRoles,
        _clipboardGetConfiguredS3Endpoint,
        _clipboardGetConfiguredUploadRoot,
        _clipboardGetUploadPathOrganizationSetting
      } = require_storage();
      var { _clipboardGetSettingsThatDifferFromDefaults } = require_recommended_defaults();
      var { _clipboardNormalizeUploadRoot } = require_known_roots();
      var { requireGM, _clipboardRedactSupportSecrets } = require_privacy();
      function _clipboardCreateReadinessItem(id, label, status, summary, remediation, details = null) {
        return { id, label, status, summary, remediation, details };
      }
      function _clipboardGetModuleVersion() {
        const activeModule = game?.modules?.get?.(CLIPBOARD_IMAGE_MODULE_ID);
        return activeModule?.version || activeModule?.manifest?.version || null;
      }
      function _clipboardGetBrowserContextSummary() {
        return {
          href: globalThis.location?.href || null,
          userAgent: globalThis.navigator?.userAgent || null,
          isSecureContext: Boolean(globalThis.isSecureContext),
          clipboardReadAvailable: Boolean(globalThis.navigator?.clipboard?.read)
        };
      }
      function _clipboardRoleHasPermission(roleKey, permission) {
        const minimumRoleValue = _clipboardGetRoleValue(roleKey);
        return _clipboardGetCorePermissionRoles(permission).some((roleValue) => Number(roleValue) === minimumRoleValue);
      }
      function _clipboardGetRoleLabel(roleKey) {
        return _clipboardGetRoleChoices()[roleKey] || roleKey;
      }
      function _clipboardEvaluateClientCapabilitySection() {
        const browserContext = _clipboardGetBrowserContextSummary();
        const section = {
          id: "client-capability",
          title: "Client capability",
          items: []
        };
        section.items.push(
          _clipboardCreateReadinessItem(
            "clipboard-read",
            "Direct clipboard reads",
            browserContext.clipboardReadAvailable ? "pass" : "warn",
            browserContext.clipboardReadAvailable ? "This browser exposes navigator.clipboard.read for richer scene-paste flows." : "This browser does not expose navigator.clipboard.read here. Native paste events and upload fallbacks still work where enabled.",
            "Use a Chromium-based browser on a secure/trusted origin if you want the scene Paste Media, PDF, or Audio tool to try direct clipboard reads first.",
            browserContext
          )
        );
        section.items.push(
          _clipboardCreateReadinessItem(
            "browser-context",
            "Current browser context",
            browserContext.isSecureContext ? "pass" : "warn",
            browserContext.isSecureContext ? "The current browser context is secure enough for modern clipboard APIs where the browser permits them." : "The current browser context is not marked secure, which can block direct clipboard APIs.",
            "Use the normal Foundry origin over HTTP localhost or HTTPS and avoid embedding the app in contexts that strip browser permissions.",
            browserContext
          )
        );
        return section;
      }
      function _clipboardEvaluateStorageReadinessSection() {
        const uploadRoot = _clipboardNormalizeUploadRoot(_clipboardGetConfiguredUploadRoot());
        const endpoint = _clipboardGetConfiguredS3Endpoint();
        const organizationMode = _clipboardGetUploadPathOrganizationSetting();
        const isS3 = uploadRoot.source === CLIPBOARD_IMAGE_SOURCE_S3;
        const section = {
          id: "storage-readiness",
          title: "Storage readiness",
          items: []
        };
        section.items.push(
          _clipboardCreateReadinessItem(
            "destination",
            "Configured upload destination",
            isS3 && !uploadRoot.bucket ? "fail" : "pass",
            isS3 ? `Uploads target ${uploadRoot.label}.` : `Uploads target ${uploadRoot.label}.`,
            isS3 && !uploadRoot.bucket ? "Open Upload destination and choose the S3-compatible bucket that Foundry should use for pasted media." : "Keep the configured base folder stable if you want uploads and audit reports to stay grouped under the same root.",
            uploadRoot
          )
        );
        section.items.push(
          _clipboardCreateReadinessItem(
            "endpoint-visibility",
            "S3 endpoint visibility",
            isS3 ? endpoint ? "pass" : "warn" : "pass",
            isS3 ? endpoint ? "Foundry exposes an S3 endpoint for this world." : "Foundry is not exposing an S3 endpoint/base URL to the client right now." : "Endpoint visibility only applies when the current source is S3-compatible storage.",
            isS3 ? "If the endpoint is blank unexpectedly, verify Foundry's server-side S3 configuration and the active AWS/session credentials." : "No action is needed unless you switch this module to an S3-compatible destination.",
            { endpointVisible: Boolean(endpoint), endpoint }
          )
        );
        section.items.push(
          _clipboardCreateReadinessItem(
            "upload-organization",
            "Upload path organization",
            organizationMode === "context-user-month" ? "pass" : "warn",
            organizationMode === "context-user-month" ? "Uploads are organized by context, user, and month under the configured base folder." : "Uploads use a flat folder layout under the configured base destination.",
            "Use Context / user / month if you want clearer S3 lifecycle policies and easier audit grouping without changing what the module uploads.",
            { organizationMode }
          )
        );
        return section;
      }
      function _clipboardEvaluatePlayerUploadSection() {
        const canvasRole = _clipboardGetConfiguredMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING);
        const chatRole = _clipboardGetConfiguredMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING);
        const chatEnabled = Boolean(game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING));
        const allowNonGmSceneControls = Boolean(game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING));
        const scenePasteEnabled = Boolean(game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING));
        const sceneUploadEnabled = Boolean(game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING));
        const canvasRoleHasUploadPermissions = _clipboardRoleHasPermission(canvasRole, "FILES_BROWSE") && _clipboardRoleHasPermission(canvasRole, "FILES_UPLOAD");
        const chatRoleHasUploadPermissions = _clipboardRoleHasPermission(chatRole, "FILES_BROWSE") && _clipboardRoleHasPermission(chatRole, "FILES_UPLOAD");
        const section = {
          id: "player-upload-readiness",
          title: "Player upload readiness",
          items: []
        };
        section.items.push(
          _clipboardCreateReadinessItem(
            "canvas-role-gate",
            "Canvas media role gate",
            canvasRoleHasUploadPermissions ? "pass" : "fail",
            `Canvas media requires ${_clipboardGetRoleLabel(canvasRole)} and above. That role ${canvasRoleHasUploadPermissions ? "has" : "does not have"} Use File Browser plus Upload Files in Foundry core permissions.`,
            `Open Game Settings -> Configure Permissions and enable Use File Browser plus Upload Files for ${_clipboardGetRoleLabel(canvasRole)} if players at that role should paste or replace canvas media.`,
            {
              role: canvasRole,
              browseRoles: _clipboardGetCorePermissionRoles("FILES_BROWSE"),
              uploadRoles: _clipboardGetCorePermissionRoles("FILES_UPLOAD")
            }
          )
        );
        section.items.push(
          _clipboardCreateReadinessItem(
            "chat-role-gate",
            "Chat media, PDF, and audio role gate",
            chatEnabled ? chatRoleHasUploadPermissions ? "pass" : "fail" : "warn",
            chatEnabled ? `Chat media, PDF, and audio posting requires ${_clipboardGetRoleLabel(chatRole)} and above. That role ${chatRoleHasUploadPermissions ? "has" : "does not have"} Use File Browser plus Upload Files in Foundry core permissions.` : "Chat media, PDF, and audio handling is disabled in this world, so players will keep normal chat text behavior only.",
            chatEnabled ? `Open Game Settings -> Configure Permissions and enable Use File Browser plus Upload Files for ${_clipboardGetRoleLabel(chatRole)} if players at that role should post pasted media, PDFs, or audio to chat.` : "Enable chat media, PDF, and audio handling if you want players to paste or upload media, PDFs, or audio into chat.",
            {
              role: chatRole,
              chatEnabled
            }
          )
        );
        const sceneControlsEnabledForPlayers = allowNonGmSceneControls && (scenePasteEnabled || sceneUploadEnabled);
        section.items.push(
          _clipboardCreateReadinessItem(
            "scene-controls",
            "Scene control visibility",
            sceneControlsEnabledForPlayers ? canvasRoleHasUploadPermissions ? "pass" : "fail" : "warn",
            sceneControlsEnabledForPlayers ? `Explicit scene tools are visible to non-GM users who meet the ${_clipboardGetRoleLabel(canvasRole)} canvas-media role gate.` : "Non-GM scene controls are hidden or disabled, so players must rely on native paste handling rather than explicit scene tools.",
            sceneControlsEnabledForPlayers ? `If the tools should work for players, make sure ${_clipboardGetRoleLabel(canvasRole)} still has Use File Browser and Upload Files in Game Settings -> Configure Permissions.` : "Enable Allow non-GMs to use scene controls and the scene Paste/Upload tools if players should have explicit fallback buttons on the canvas.",
            {
              allowNonGmSceneControls,
              scenePasteEnabled,
              sceneUploadEnabled,
              role: canvasRole
            }
          )
        );
        return section;
      }
      function _clipboardEvaluateDefaultProfileSection() {
        const differences = _clipboardGetSettingsThatDifferFromDefaults();
        const section = {
          id: "default-profile-drift",
          title: "Default-profile drift",
          items: [
            _clipboardCreateReadinessItem(
              "recommended-defaults",
              "Recommended defaults drift",
              differences.length ? "warn" : "pass",
              differences.length ? `This world differs from the shipped recommended behavior defaults in ${differences.length} configurable world setting${differences.length === 1 ? "" : "s"}.` : "This world matches the shipped recommended configurable behavior defaults.",
              differences.length ? "Use Apply recommended defaults if you want this world to match the currently documented first-run behavior profile." : "No action is needed unless you intentionally want a different world behavior profile.",
              {
                differences: differences.map((difference) => ({
                  key: difference.key,
                  displayName: difference.displayName,
                  currentValue: difference.currentValue,
                  defaultValue: difference.defaultValue
                }))
              }
            )
          ]
        };
        return section;
      }
      function _clipboardGetReadinessReport() {
        requireGM();
        const sections = [
          _clipboardEvaluateClientCapabilitySection(),
          _clipboardEvaluateStorageReadinessSection(),
          _clipboardEvaluatePlayerUploadSection(),
          _clipboardEvaluateDefaultProfileSection()
        ];
        const statusCounts = { pass: 0, warn: 0, fail: 0 };
        for (const section of sections) {
          for (const item of section.items) {
            statusCounts[item.status] += 1;
          }
        }
        return {
          generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          statusCounts,
          sections: _clipboardRedactSupportSecrets(sections)
        };
      }
      module.exports = {
        _clipboardCreateReadinessItem,
        _clipboardGetModuleVersion,
        _clipboardGetBrowserContextSummary,
        _clipboardRoleHasPermission,
        _clipboardGetRoleLabel,
        _clipboardEvaluateClientCapabilitySection,
        _clipboardEvaluateStorageReadinessSection,
        _clipboardEvaluatePlayerUploadSection,
        _clipboardEvaluateDefaultProfileSection,
        _clipboardGetReadinessReport
      };
    }
  });

  // src/support/bundle.js
  var require_bundle = __commonJS({
    "src/support/bundle.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_TITLE
      } = require_constants();
      var {
        CLIPBOARD_IMAGE_SETTINGS_SCHEMA,
        _clipboardGetSetting,
        _clipboardGetShippedDefaultValue
      } = require_schema();
      var { _clipboardGetLogHistory } = require_diagnostics();
      var { _clipboardGetKnownUploadRoots } = require_known_roots();
      var {
        _clipboardGetBrowserContextSummary,
        _clipboardGetModuleVersion,
        _clipboardGetReadinessReport
      } = require_readiness();
      var { _clipboardGetConfiguredUploadRoot } = require_storage();
      var { _clipboardNormalizeUploadRoot } = require_known_roots();
      var { requireGM, _clipboardStripUrlSecrets, _clipboardRedactSupportSecrets } = require_privacy();
      function _clipboardGetSupportSettingsSnapshot() {
        requireGM();
        return CLIPBOARD_IMAGE_SETTINGS_SCHEMA.map((setting) => {
          const value = _clipboardGetSetting(setting.key);
          const defaultValue = _clipboardGetShippedDefaultValue(setting.key);
          return {
            key: setting.key,
            name: setting.name,
            scope: setting.scope,
            config: setting.config,
            value: setting.key === "upload-rules" ? "[Redacted]" : _clipboardRedactSupportSecrets(value),
            defaultValue: _clipboardRedactSupportSecrets(defaultValue),
            differsFromDefault: value !== defaultValue
          };
        });
      }
      function _clipboardCollectSupportBundle() {
        requireGM();
        const browser = _clipboardGetBrowserContextSummary();
        return {
          generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          module: {
            id: CLIPBOARD_IMAGE_MODULE_ID,
            title: CLIPBOARD_IMAGE_TITLE,
            version: _clipboardGetModuleVersion()
          },
          foundry: {
            version: game?.release?.version || game?.version || null
          },
          world: {
            id: game?.world?.id || null,
            title: game?.world?.title || null
          },
          browser: {
            href: _clipboardStripUrlSecrets(browser.href || ""),
            userAgent: browser.userAgent,
            isSecureContext: browser.isSecureContext,
            clipboardReadAvailable: browser.clipboardReadAvailable
          },
          readiness: _clipboardRedactSupportSecrets(_clipboardGetReadinessReport()),
          storage: {
            currentDestination: _clipboardRedactSupportSecrets(_clipboardNormalizeUploadRoot(_clipboardGetConfiguredUploadRoot())),
            knownUploadRoots: _clipboardRedactSupportSecrets(_clipboardGetKnownUploadRoots({ includeCurrent: true }))
          },
          settings: _clipboardGetSupportSettingsSnapshot(),
          // Filenames, provider errors and pasted text can occur arbitrarily deep in
          // verbose details. Only export the module's fixed event labels.
          logs: _clipboardGetLogHistory().map(({ timestamp, level, message }) => ({
            timestamp,
            level,
            message: _clipboardRedactSupportSecrets(message),
            details: "[Redacted]"
          }))
        };
      }
      function _clipboardCreateSupportBundleFile(bundle = _clipboardCollectSupportBundle()) {
        requireGM();
        const safeTimestamp = bundle.generatedAt.replaceAll(":", "-");
        const filename = `foundry-paste-eater-support-${safeTimestamp}.json`;
        const content = JSON.stringify(bundle, null, 2);
        const url = globalThis.URL?.createObjectURL?.(new Blob([content], { type: "application/json" })) || "";
        return { filename, content, url };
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
        _clipboardDownloadSupportBundle
      };
    }
  });

  // src/support/usage.js
  var require_usage = __commonJS({
    "src/support/usage.js"(exports, module) {
      var { recentUploads } = require_artifacts();
      var { _clipboardGetConfiguredUploadRoot } = require_destination();
      var { _clipboardCreateUploadRootKey } = require_known_roots();
      var { requireGM } = require_privacy();
      var day = 864e5;
      var amount = (n) => Number.isSafeInteger(n) && n >= 0;
      var artifactChoices = {
        all: "All artifacts",
        original: "Original",
        derivative: "Derivative",
        preview: "Preview",
        poster: "Poster",
        staging: "Temporary staging",
        reference: "Unclassified reference"
      };
      var sharingChoices = { all: "All sharing", shared: "Shared", exclusive: "Exclusive", unknown: "Unknown" };
      function providerUsage(key) {
        const unknown = {
          measuredAt: null,
          usedBytes: null,
          limitBytes: null,
          remainingBytes: null,
          state: "Unknown",
          sharing: "unknown",
          staging: []
        };
        const snapshots = [];
        try {
          Hooks.callAll?.("foundryPasteEaterUsage", key, (value2) => snapshots.push(value2));
          const now = Date.now();
          const [value] = snapshots;
          if (snapshots.length !== 1 || value?.rootKey !== key || !amount(value.measuredAt) || value.measuredAt > now || !amount(value.usedBytes)) return unknown;
          const { measuredAt, usedBytes, shared } = value;
          const stale = now - measuredAt > day;
          const limitBytes = amount(value.limitBytes) ? value.limitBytes : null;
          const remainingBytes = stale || limitBytes === null ? null : Math.max(0, limitBytes - usedBytes);
          const state = stale ? "Stale" : limitBytes === null ? "No reported limit" : usedBytes >= limitBytes ? "At limit" : usedBytes >= limitBytes * 0.8 ? "80% warning" : "Below 80%";
          const sharing = shared === true ? "shared" : shared === false ? "exclusive" : "unknown";
          const staging = [];
          if (Array.isArray(value.staging)) {
            for (const item of value.staging.slice(0, 100)) {
              if (!amount(item?.count) || !item.count || !amount(item.bytes) || !amount(item.newestAt) || item.newestAt > measuredAt) continue;
              staging.push({
                kind: "staging",
                count: item.count,
                size: item.bytes,
                sharing,
                ageDays: Math.floor((now - item.newestAt) / day),
                review: !stale && sharing === "exclusive" && item.isolated === true && item.unreferenced === true
              });
            }
          }
          return {
            measuredAt: new Date(measuredAt).toISOString(),
            usedBytes,
            limitBytes,
            remainingBytes,
            state,
            sharing,
            staging
          };
        } catch {
          return unknown;
        }
      }
      function preview(items, { kind, sharing, days }) {
        const result = { kind, sharing, days, matches: 0, review: 0, reviewBytes: 0, shared: 0, live: 0, uncertain: 0 };
        for (const item of items) {
          if (item.ageDays < days || kind !== "all" && kind !== item.kind || sharing !== "all" && sharing !== item.sharing) continue;
          result.matches += item.count;
          if (item.sharing === "shared") result.shared += item.count;
          else if (item.referenced) result.live += item.count;
          else if (item.review) {
            result.review += item.count;
            result.reviewBytes += item.size;
          } else result.uncertain += item.count;
        }
        return result;
      }
      function collectUsage(roots, references, normalize, filters = {}) {
        requireGM();
        const now = Date.now();
        const key = filters?.rootKey || _clipboardCreateUploadRootKey(_clipboardGetConfiguredUploadRoot());
        const root = roots.find((item) => item.key === key);
        if (!root) throw new Error("Choose a current or previously configured upload root.");
        const kind = typeof filters?.kind === "string" && Object.hasOwn(artifactChoices, filters.kind) ? filters.kind : "all";
        const sharing = typeof filters?.sharing === "string" && Object.hasOwn(sharingChoices, filters.sharing) ? filters.sharing : "all";
        const days = amount(filters?.days) ? filters.days : 0;
        const provider = providerUsage(root.key);
        const paths = /* @__PURE__ */ new Map();
        for (const ref of references) {
          paths.set(ref.normalizedPath, (paths.get(ref.normalizedPath) || 0) + 1);
        }
        const operations = recentUploads();
        const session = {
          attempts: 0,
          confirmedBytes: 0,
          transferEstimate: 0,
          incomplete: 0,
          failed: 0,
          outsideRoots: 0,
          unobserved: 0,
          confirmedWrites: 0,
          lastAttempt: operations.length ? new Date(operations[0].measuredAt).toISOString() : null
        };
        const selected = [];
        const observed = /* @__PURE__ */ new Set();
        for (const { files, attempts, attemptedBytes, incomplete, measuredAt } of operations) {
          session.attempts += attempts;
          session.transferEstimate += attemptedBytes;
          session.failed += attempts - files.length;
          if (incomplete) session.incomplete++;
          for (const file of files) {
            session.confirmedWrites++;
            session.confirmedBytes += file.size;
            const matches = roots.filter((r) => r.source === file.source && r.bucket === file.bucket && (file.target === r.target || file.target.startsWith(r.target + "/")));
            const path = normalize(file.path);
            const refs = paths.get(path) || 0;
            if (!refs) session.unobserved++;
            if (matches.length !== 1) session.outsideRoots++;
            else if (root === matches[0]) {
              observed.add(path);
              selected.push({
                kind: file.kind,
                count: 1,
                size: file.size,
                ageDays: Math.floor((now - measuredAt) / day),
                referenced: Boolean(refs),
                sharing: refs > 1 || provider.sharing === "shared" ? "shared" : "unknown"
              });
            }
          }
        }
        if (!days) {
          const previews = new Set(references.filter((ref) => ref.field.endsWith(".pdfPreview")).map((ref) => ref.normalizedPath));
          for (const { normalizedPath, uploadRootKey } of references) {
            if (uploadRootKey !== root.key || observed.has(normalizedPath)) continue;
            observed.add(normalizedPath);
            selected.push({
              kind: previews.has(normalizedPath) ? "preview" : "reference",
              count: 1,
              referenced: true,
              sharing: paths.get(normalizedPath) > 1 || provider.sharing === "shared" ? "shared" : "unknown"
            });
          }
        }
        const { staging, ...measurement } = provider;
        return {
          session,
          rootKey: root.key,
          rootLabel: root.label,
          distinctPaths: paths.size,
          provider: measurement,
          retention: preview([...selected, ...staging], { kind, sharing, days })
        };
      }
      module.exports = { collectUsage, artifactChoices, sharingChoices };
    }
  });

  // src/support/media-audit.js
  var require_media_audit = __commonJS({
    "src/support/media-audit.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
        CLIPBOARD_IMAGE_MODULE_ID
      } = require_constants();
      var { _clipboardGetKnownUploadRoots } = require_known_roots();
      var { requireGM, _clipboardRedactSupportSecrets } = require_privacy();
      var { collectUsage } = require_usage();
      function _clipboardNormalizeAuditPath(path) {
        const rawPath = String(path || "").trim();
        if (!rawPath) return "";
        try {
          const parsedUrl = new URL(rawPath, globalThis.location?.origin || "http://localhost");
          return decodeURI(parsedUrl.pathname).replace(/^\/+/, "");
        } catch (_error) {
          return rawPath.replaceAll("\\", "/").replace(/^\/+/, "").replace(/[?#].*$/, "");
        }
      }
      function _clipboardMatchUploadRoot(path, uploadRoots) {
        const normalizedPath = _clipboardNormalizeAuditPath(path);
        if (!normalizedPath) return null;
        return uploadRoots.reduce((match, root) => (!match || match.target.length < root.target.length) && (normalizedPath === root.target || normalizedPath.startsWith(`${root.target}/`)) ? root : match, null);
      }
      function _clipboardInferAuditContext(path, uploadRoot, fallbackContext) {
        const normalizedPath = _clipboardNormalizeAuditPath(path);
        if (!normalizedPath || !uploadRoot) return fallbackContext;
        const relativePath = normalizedPath.slice(uploadRoot.target.length).replace(/^\/+/, "");
        const leadingSegment = relativePath.split("/")[0];
        if (leadingSegment === CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS || leadingSegment === CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT || leadingSegment === CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART || leadingSegment === CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF || leadingSegment === CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO) {
          return leadingSegment;
        }
        return fallbackContext;
      }
      function _clipboardCollectChatMessagePaths(message) {
        const content = String(message?.content || "");
        if (!content.includes("foundry-paste-eater-chat-message")) return [];
        const container = document.createElement("template");
        container.innerHTML = content;
        const elements = Array.from(container.content.querySelectorAll("img[src], video[src], audio[src], source[src], a[href]"));
        const paths = /* @__PURE__ */ new Set();
        for (const element of elements) {
          const value = element.getAttribute("src") || element.getAttribute("href") || "";
          if (!value) continue;
          paths.add(value);
        }
        return Array.from(paths);
      }
      function _clipboardCreateAuditReference({
        path,
        documentType,
        documentId,
        documentName,
        field,
        uploadRoot,
        fallbackContext,
        sceneId = null,
        sceneName = null,
        messageId = null
      }) {
        if (!uploadRoot) return null;
        const normalizedPath = _clipboardNormalizeAuditPath(path);
        if (!normalizedPath) return null;
        return {
          context: _clipboardInferAuditContext(path, uploadRoot, fallbackContext),
          documentType,
          documentId,
          documentName,
          field,
          path,
          normalizedPath,
          uploadRootKey: uploadRoot.key,
          uploadRootLabel: uploadRoot.label,
          sceneId,
          sceneName,
          messageId
        };
      }
      function _clipboardCollectDocumentMediaReferences(document2, uploadRoots, options) {
        if (document2?.visible === false) return [];
        const path = document2?.texture?.src || document2?.img || "";
        const uploadRoot = _clipboardMatchUploadRoot(path, uploadRoots);
        const reference = _clipboardCreateAuditReference({
          path,
          uploadRoot,
          ...options
        });
        return reference ? [reference] : [];
      }
      function _clipboardCollectJournalPdfPageReferences(entry, page, uploadRoots) {
        if (page?.type !== "pdf") return [];
        const references = [];
        const pdfPath = page.src || "";
        const pdfRoot = _clipboardMatchUploadRoot(pdfPath, uploadRoots);
        const pdfReference = _clipboardCreateAuditReference({
          path: pdfPath,
          documentType: "JournalEntryPage",
          documentId: page.id,
          documentName: page.name || entry?.name || page.id,
          field: "src",
          uploadRoot: pdfRoot,
          fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF
        });
        if (pdfReference) references.push(pdfReference);
        const previewPath = page.flags?.[CLIPBOARD_IMAGE_MODULE_ID]?.pdfPreview || "";
        const previewRoot = _clipboardMatchUploadRoot(previewPath, uploadRoots);
        const previewReference = _clipboardCreateAuditReference({
          path: previewPath,
          documentType: "JournalEntryPage",
          documentId: page.id,
          documentName: page.name || entry?.name || page.id,
          field: "flags.foundry-paste-eater.pdfPreview",
          uploadRoot: previewRoot,
          fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF
        });
        if (previewReference) references.push(previewReference);
        return references;
      }
      function _clipboardCollectMediaAuditReport(filters = {}) {
        requireGM();
        const uploadRoots = _clipboardGetKnownUploadRoots({ includeCurrent: true });
        const references = [];
        for (const actor of game?.actors?.contents || []) {
          if (actor.visible === false) continue;
          references.push(..._clipboardCollectDocumentMediaReferences(actor, uploadRoots, {
            documentType: "Actor",
            documentId: actor.id,
            documentName: actor.name || actor.id,
            field: "img",
            fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
          }));
          const prototypePath = actor?.prototypeToken?.texture?.src || "";
          const prototypeRoot = _clipboardMatchUploadRoot(prototypePath, uploadRoots);
          const prototypeReference = _clipboardCreateAuditReference({
            path: prototypePath,
            documentType: "Actor",
            documentId: actor.id,
            documentName: actor.name || actor.id,
            field: "prototypeToken.texture.src",
            uploadRoot: prototypeRoot,
            fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
          });
          if (prototypeReference) references.push(prototypeReference);
        }
        for (const scene of game?.scenes?.contents || []) {
          if (scene.visible === false) continue;
          for (const token of scene?.tokens?.contents || []) {
            references.push(..._clipboardCollectDocumentMediaReferences(token, uploadRoots, {
              documentType: "Token",
              documentId: token.id,
              documentName: token.name || token.id,
              field: "texture.src",
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
              sceneId: scene.id || null,
              sceneName: scene.name || null
            }));
          }
          for (const tile of scene?.tiles?.contents || []) {
            references.push(..._clipboardCollectDocumentMediaReferences(tile, uploadRoots, {
              documentType: "Tile",
              documentId: tile.id,
              documentName: tile.name || tile.id,
              field: "texture.src",
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
              sceneId: scene.id || null,
              sceneName: scene.name || null
            }));
          }
          for (const note of scene?.notes?.contents || []) {
            references.push(..._clipboardCollectDocumentMediaReferences(note, uploadRoots, {
              documentType: "Note",
              documentId: note.id,
              documentName: note.name || note.id,
              field: "texture.src",
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
              sceneId: scene.id || null,
              sceneName: scene.name || null
            }));
          }
          for (const sound of scene?.sounds?.contents || []) {
            if (sound.visible === false) continue;
            const soundPath = sound?.path || "";
            const soundRoot = _clipboardMatchUploadRoot(soundPath, uploadRoots);
            const soundReference = _clipboardCreateAuditReference({
              path: soundPath,
              documentType: "AmbientSound",
              documentId: sound.id,
              documentName: sound.name || sound.id,
              field: "path",
              uploadRoot: soundRoot,
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
              sceneId: scene.id || null,
              sceneName: scene.name || null
            });
            if (soundReference) references.push(soundReference);
          }
        }
        for (const playlist of game?.playlists?.contents || []) {
          if (playlist.visible === false) continue;
          for (const sound of playlist?.sounds?.contents || []) {
            if (sound.visible === false) continue;
            const soundPath = sound?.path || "";
            const soundRoot = _clipboardMatchUploadRoot(soundPath, uploadRoots);
            const soundReference = _clipboardCreateAuditReference({
              path: soundPath,
              documentType: "PlaylistSound",
              documentId: sound.id,
              documentName: sound.name || playlist?.name || sound.id,
              field: "path",
              uploadRoot: soundRoot,
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO
            });
            if (soundReference) references.push(soundReference);
          }
        }
        for (const entry of game?.journal?.contents || []) {
          if (entry.visible === false) continue;
          for (const page of entry?.pages?.contents || []) {
            if (page.visible === false) continue;
            references.push(..._clipboardCollectJournalPdfPageReferences(entry, page, uploadRoots));
          }
        }
        for (const message of game?.messages?.contents || []) {
          if (message.visible === false || message.isContentVisible === false) continue;
          const messageSound = message?.sound || "";
          const messageSoundRoot = _clipboardMatchUploadRoot(messageSound, uploadRoots);
          const messageSoundReference = _clipboardCreateAuditReference({
            path: messageSound,
            documentType: "ChatMessage",
            documentId: message.id,
            documentName: message.speaker?.alias || message.id,
            field: "sound",
            uploadRoot: messageSoundRoot,
            fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
            messageId: message.id
          });
          if (messageSoundReference) references.push(messageSoundReference);
          for (const path of _clipboardCollectChatMessagePaths(message)) {
            const uploadRoot = _clipboardMatchUploadRoot(path, uploadRoots);
            const reference = _clipboardCreateAuditReference({
              path,
              documentType: "ChatMessage",
              documentId: message.id,
              documentName: message.speaker?.alias || message.id,
              field: "content",
              uploadRoot,
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
              messageId: message.id
            });
            if (reference) references.push(reference);
          }
        }
        for (const pack of game?.packs?.contents || []) {
          if (pack.visible !== true) continue;
          for (const row of pack.index?.contents || []) {
            if (row.visible === false) continue;
            const index = references.length + 1;
            references.push(..._clipboardCollectDocumentMediaReferences(row, uploadRoots, {
              documentType: "CompendiumIndex",
              documentId: "row-" + index,
              documentName: "Pack index",
              field: row.texture?.src ? "texture.src" : "img",
              fallbackContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
            }));
          }
        }
        const usage = collectUsage(uploadRoots, references, _clipboardNormalizeAuditPath, filters);
        const groupsMap = /* @__PURE__ */ new Map();
        const aliases = /* @__PURE__ */ new Map();
        for (const reference of references) {
          const normalized = reference.normalizedPath;
          if (!aliases.has(normalized)) aliases.set(normalized, "Asset " + (aliases.size + 1));
          reference.path = reference.normalizedPath = aliases.get(normalized);
          if (["ChatMessage", "JournalEntryPage", "AmbientSound", "PlaylistSound"].includes(reference.documentType) || /[?&#]|https?:\/\/|\.\w{2,5}$/i.test(reference.documentName)) {
            reference.documentName = reference.documentId;
          }
          const groupKey = [reference.uploadRootKey, reference.context, reference.documentType].join("|");
          const existingGroup = groupsMap.get(groupKey) || {
            key: groupKey,
            context: reference.context,
            documentType: reference.documentType,
            uploadRootKey: reference.uploadRootKey,
            uploadRootLabel: reference.uploadRootLabel,
            references: []
          };
          existingGroup.references.push(reference);
          groupsMap.set(groupKey, existingGroup);
        }
        const groups = Array.from(groupsMap.values()).map((group) => ({
          ...group,
          references: group.references.sort((left, right) => left.normalizedPath.localeCompare(right.normalizedPath))
        })).sort((left, right) => left.uploadRootLabel.localeCompare(right.uploadRootLabel) || left.context.localeCompare(right.context) || left.documentType.localeCompare(right.documentType));
        return _clipboardRedactSupportSecrets({
          generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          usage,
          uploadRoots,
          references: references.sort((left, right) => left.normalizedPath.localeCompare(right.normalizedPath)),
          groups,
          summary: {
            referenceCount: references.length,
            groupCount: groups.length,
            rootCount: uploadRoots.length
          }
        });
      }
      function _clipboardCreateMediaAuditFile(report = _clipboardCollectMediaAuditReport()) {
        requireGM();
        const safeTimestamp = report.generatedAt.replaceAll(":", "-");
        const filename = `foundry-paste-eater-media-audit-${safeTimestamp}.json`;
        const content = JSON.stringify(report, (key, value) => ["documentName", "sceneName"].includes(key) ? void 0 : value, 2);
        const url = globalThis.URL?.createObjectURL?.(new Blob([content], { type: "application/json" })) || "";
        return { filename, content, url };
      }
      function _clipboardDownloadMediaAuditReport(report = _clipboardCollectMediaAuditReport()) {
        const file = _clipboardCreateMediaAuditFile(report);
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
        _clipboardNormalizeAuditPath,
        _clipboardMatchUploadRoot,
        _clipboardInferAuditContext,
        _clipboardCollectChatMessagePaths,
        _clipboardCreateAuditReference,
        _clipboardCollectDocumentMediaReferences,
        _clipboardCollectJournalPdfPageReferences,
        _clipboardCollectMediaAuditReport,
        _clipboardCreateMediaAuditFile,
        _clipboardDownloadMediaAuditReport
      };
    }
  });

  // src/canvas/ownership.js
  var require_ownership = __commonJS({
    "src/canvas/ownership.js"(exports, module) {
      var { _clipboardGetControlledPlaceables, _clipboardHasCopiedObjects } = require_selection();
      var CANVAS_OWNER = /* @__PURE__ */ Symbol("pasteCanvasOwner");
      function _clipboardCanvasReady() {
        if (!canvas?.ready || !canvas.scene || canvas.scene.isView === false) return false;
        if (!("level" in canvas)) return true;
        const level = canvas.level;
        return Boolean(level?.id && level.isView !== false && (!level.parent || level.parent === canvas.scene) && (!canvas.scene.levels?.get || canvas.scene.levels.get(level.id) === level));
      }
      function _clipboardCanHandleCanvasGesture(kind = "media") {
        if (!_clipboardCanvasReady() || _clipboardHasCopiedObjects()) return false;
        const layer = canvas.activeLayer;
        const tool = game.activeTool || ui.controls?.tool?.name;
        if (!layer) return false;
        if (layer === canvas.tokens) return !tool || tool === "select";
        if (layer === canvas.tiles) return !tool || tool === "select" || tool === "tile";
        if (layer === canvas.notes) return !tool || tool === "select" || tool === "journal";
        if (layer === canvas.sounds) {
          return (kind === "unknown" || kind === "audio") && (!tool || tool === "select" || tool === "sound");
        }
        return false;
      }
      function selectedDocuments() {
        const layers = [canvas.tokens, canvas.tiles, canvas.notes];
        if (canvas.activeLayer === canvas.sounds) layers.push(canvas.sounds);
        return layers.flatMap((layer) => _clipboardGetControlledPlaceables(layer).map((object) => object.document).filter(Boolean));
      }
      function _clipboardCaptureCanvasOwner() {
        return {
          [CANVAS_OWNER]: {
            scene: canvas?.scene,
            level: canvas?.level,
            layer: canvas?.activeLayer,
            selection: canvas?.ready ? new Set(selectedDocuments()) : /* @__PURE__ */ new Set()
          }
        };
      }
      function _clipboardIsCurrentCanvasContext(context, { kind = "media", checkSelection = true, allowPinned = false } = {}) {
        if (!_clipboardCanvasReady()) return false;
        if (context?.rowCurrent && !context.rowCurrent()) return false;
        const owner = context?.[CANVAS_OWNER];
        if (owner && (owner.scene !== canvas.scene || owner.level !== canvas.level)) return false;
        if (!checkSelection) return true;
        if (context?.requireCanvasFocus && !_clipboardCanHandleCanvasGesture(kind)) return false;
        if (!owner) return true;
        const pinned = allowPinned && context.requireCanvasFocus === false && context.replacementTarget;
        if (!pinned && owner.layer !== canvas.activeLayer) return false;
        const current = selectedDocuments();
        if ((!pinned || current.length) && (current.length !== owner.selection.size || current.some((doc) => !owner.selection.has(doc)))) return false;
        return Array.from(owner.selection).every((doc) => (!doc.parent || doc.parent === canvas.scene) && (!canvas.level || doc.includedInLevel?.(canvas.level.id) !== false));
      }
      function _clipboardCanCreateOnScene(documentName) {
        if (game.user?.isGM) return true;
        const documentClass = CONFIG?.[documentName]?.documentClass;
        if (typeof documentClass?.canUserCreate === "function" && (documentName === "Token" || documentClass.metadata?.permissions?.create != null)) {
          return documentClass.canUserCreate(game.user);
        }
        return canvas.scene.canUserModify?.(game.user, "update") !== false;
      }
      function _clipboardLevelData(documentName) {
        const id = canvas?.level?.id;
        if (!id) return {};
        return documentName === "Token" ? { level: id } : { levels: [id] };
      }
      module.exports = {
        _clipboardCanHandleCanvasGesture,
        _clipboardCaptureCanvasOwner,
        _clipboardIsCurrentCanvasContext,
        _clipboardCanCreateOnScene,
        _clipboardLevelData
      };
    }
  });

  // src/text.js
  var require_text = __commonJS({
    "src/text.js"(exports, module) {
      var { _clipboardLevelData } = require_ownership();
      var {
        CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME,
        CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX
      } = require_constants();
      function _clipboardNormalizePastedText(text) {
        const normalized = text?.replace(/\r\n?/g, "\n") || "";
        if (!normalized.trim()) return "";
        return normalized.trimEnd();
      }
      function _clipboardEscapeHtml(text) {
        return foundry.utils.escapeHTML(text || "");
      }
      var { _clipboardParseClipboardHtml } = require_transfer_text();
      function _clipboardExtractTextFromHtml(html) {
        if (!html?.trim()) return "";
        const body = _clipboardParseClipboardHtml(html);
        const documentFragment = body.ownerDocument;
        for (const list of body.querySelectorAll("ol")) {
          let index = list.start;
          for (const item of list.querySelectorAll(":scope > li")) {
            if (item.hasAttribute("value")) index = item.value;
            item.prepend(String(index++) + ". ");
          }
        }
        for (const lineBreak of body.querySelectorAll("br")) {
          lineBreak.replaceWith(documentFragment.createTextNode("\n"));
        }
        const blockTags = [
          "address",
          "article",
          "aside",
          "blockquote",
          "dd",
          "div",
          "dl",
          "dt",
          "fieldset",
          "figcaption",
          "figure",
          "footer",
          "form",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "header",
          "hr",
          "li",
          "main",
          "nav",
          "ol",
          "p",
          "pre",
          "section",
          "table",
          "tr",
          "ul"
        ];
        for (const block of body.querySelectorAll(blockTags.join(","))) {
          if (block.firstChild?.textContent?.startsWith("\n") !== true) {
            block.prepend(documentFragment.createTextNode("\n"));
          }
          if (block.lastChild?.textContent?.endsWith("\n") !== true) {
            block.append(documentFragment.createTextNode("\n"));
          }
        }
        const extractedText = body.textContent?.replace(/^\n+/, "") || "";
        return _clipboardNormalizePastedText(extractedText);
      }
      function _clipboardConvertTextToHtml(text) {
        const paragraphs = _clipboardNormalizePastedText(text).split(/\n{2,}/).map((paragraph) => paragraph.split("\n").map(_clipboardEscapeHtml).join("<br>")).filter(Boolean);
        return paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("");
      }
      function _clipboardGetTextPreview(text, maxLength = 48) {
        const normalized = _clipboardNormalizePastedText(text);
        if (!normalized) return CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX;
        const firstLine = normalized.split("\n").find((line) => line.trim()) || normalized;
        if (firstLine.length <= maxLength) return firstLine;
        return `${firstLine.slice(0, maxLength - 1).trimEnd()}\u2026`;
      }
      function _clipboardGetTextPageFormat() {
        return CONST?.JOURNAL_ENTRY_PAGE_FORMATS?.HTML ?? 1;
      }
      function _clipboardGetDefaultNoteIcon() {
        return CONFIG?.JournalEntry?.noteIcons?.Book || Object.values(CONFIG?.JournalEntry?.noteIcons || {})[0] || "icons/svg/book.svg";
      }
      function _clipboardGetDocumentCenter(document2) {
        const center = document2?.object?.center;
        if (center) {
          return {
            x: center.x,
            y: center.y
          };
        }
        if (document2?.documentName === "Tile") {
          return {
            x: document2.x + document2.width / 2,
            y: document2.y + document2.height / 2
          };
        }
        const gridSizeX = canvas?.grid?.sizeX || canvas?.dimensions?.size || 100;
        const gridSizeY = canvas?.grid?.sizeY || canvas?.dimensions?.size || 100;
        return {
          x: document2.x + (document2.width || 1) * gridSizeX / 2,
          y: document2.y + (document2.height || 1) * gridSizeY / 2
        };
      }
      function _clipboardGetAssociatedNotePosition(document2, fallbackPosition = null) {
        if (document2) return _clipboardGetDocumentCenter(document2);
        return fallbackPosition;
      }
      function _clipboardCreateTextPageData(text, name = CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME) {
        return {
          name,
          type: "text",
          title: {
            show: true,
            level: 1
          },
          text: {
            content: _clipboardConvertTextToHtml(text),
            format: _clipboardGetTextPageFormat()
          }
        };
      }
      function _clipboardAppendHtmlContent(existingContent, newContent) {
        if (!existingContent?.trim()) return newContent;
        if (!newContent?.trim()) return existingContent;
        return `${existingContent}<hr>${newContent}`;
      }
      function _clipboardCreateSceneNoteData({ entryId, pageId, position, text }) {
        return {
          ..._clipboardLevelData("Note"),
          entryId,
          pageId,
          text,
          x: position.x,
          y: position.y,
          texture: {
            src: _clipboardGetDefaultNoteIcon()
          }
        };
      }
      module.exports = {
        _clipboardNormalizePastedText,
        _clipboardEscapeHtml,
        _clipboardParseClipboardHtml,
        _clipboardExtractTextFromHtml,
        _clipboardConvertTextToHtml,
        _clipboardGetTextPreview,
        _clipboardGetTextPageFormat,
        _clipboardGetDefaultNoteIcon,
        _clipboardGetDocumentCenter,
        _clipboardGetAssociatedNotePosition,
        _clipboardCreateTextPageData,
        _clipboardAppendHtmlContent,
        _clipboardCreateSceneNoteData
      };
    }
  });

  // src/paste/personal-excerpt.js
  var require_personal_excerpt = __commonJS({
    "src/paste/personal-excerpt.js"(exports, module) {
      var { bounded } = require_budgets();
      var { _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardGetTransferFile } = require_transfer_text();
      var personalExtensions = ".ics,.ifb,.vcs,.vcf,.vcard,.eml,.msg,.gpx,.kml,.kmz";
      var maxSource = 64 * 1024;
      var kinds = /* @__PURE__ */ new Map([
        ["text/calendar", "calendar"],
        ["text/x-vcalendar", "calendar"],
        ["application/ics", "calendar"],
        ["text/vcard", "contact"],
        ["text/x-vcard", "contact"],
        ["text/directory", "contact"],
        ["message/rfc822", "email"],
        ["application/vnd.ms-outlook", "message"],
        ["application/gpx+xml", "route"],
        ["application/vnd.google-earth.kml+xml", "route"],
        ["application/vnd.google-earth.kmz", "archive"]
      ]);
      function personalType(type) {
        return kinds.get(String(type).toLowerCase().split(";")[0].trim().replace(/^web /, ""));
      }
      var fileKinds = /* @__PURE__ */ new Map([
        ["ics", "calendar"],
        ["ifb", "calendar"],
        ["vcs", "calendar"],
        ["vcf", "contact"],
        ["vcard", "contact"],
        ["eml", "email"],
        ["msg", "message"],
        ["gpx", "route"],
        ["kml", "route"],
        ["kmz", "archive"]
      ]);
      function personalKind(file) {
        const suffix = file?.name?.match(/\.([^.]+)$/)?.[1].toLowerCase();
        return personalType(file?.type) || fileKinds.get(suffix);
      }
      function hasPersonalTransfer(transfer) {
        return Array.from(transfer?.types || []).some(personalType) || Array.from(transfer?.files || []).some(personalKind) || Array.from(transfer?.items || []).some((item) => personalType(item.type) || item.kind === "file" && !transfer.files?.length && personalKind(_clipboardGetTransferFile(item)));
      }
      function personalFiles(transfer, files) {
        const selected = files.filter(personalKind);
        if (selected.length) return selected;
        return Array.from(transfer.types || []).filter(personalType).map((type) => {
          const text = _clipboardReadDataTransferText(transfer, type);
          return new File([text.length <= maxSource ? text : ""], "excerpt", { type });
        });
      }
      function extractFields(kind, text) {
        const fields = [];
        function add(label, value) {
          const clean = value?.replace(/[\p{Cc}\p{Cf}]/gu, " ").trim();
          if (clean && clean.length <= 160 && !/[<>]|(?:https?|data|mailto):/i.test(clean)) fields.push({ label, value: clean });
        }
        if (kind === "calendar" || kind === "contact") {
          const section = kind === "calendar" ? "VEVENT" : "VCARD";
          const labels = kind === "calendar" ? /* @__PURE__ */ new Map([["SUMMARY", "Title"], ["DTSTART", "Starts"], ["DTEND", "Ends"]]) : /* @__PURE__ */ new Map([["FN", "Name"], ["NICKNAME", "Nickname"], ["TITLE", "Title"]]);
          let inside = false;
          for (const line of text.split(/\r?\n/)) {
            if (!inside) {
              inside = line.toUpperCase() === "BEGIN:" + section;
              continue;
            }
            if (/^(?:BEGIN|END):/i.test(line)) break;
            const match = /^([A-Z]+)(?:;TZID=[\w/+-]+)?:(.*)$/i.exec(line);
            const key = match?.[1].toUpperCase();
            if (!labels.has(key)) continue;
            add(labels.get(key), match[2]);
            labels.delete(key);
          }
        } else if (kind === "email") {
          const parts = text.split(/\r?\n\r?\n/, 2);
          if (/^Content-Type:\s*text\/plain(?:;|$)/im.test(parts[0]) && !/^Content-(?:Transfer-Encoding|Disposition):/im.test(parts[0])) {
            add("Opening line", parts[1]?.split(/\r?\n/)[0]);
          }
        } else if (kind === "route" && !/<!/i.test(text)) {
          add("Route name", /<name>([^<&]{1,160})<\/name>/i.exec(text)?.[1]);
        }
        return fields;
      }
      async function excerptFields(file, kind) {
        if (!file.size || file.size > maxSource || kind === "message" || kind === "archive") return [];
        try {
          return extractFields(kind, await bounded(() => file.text()));
        } catch {
          return [];
        }
      }
      module.exports = { personalExtensions, personalKind, hasPersonalTransfer, personalFiles, excerptFields };
    }
  });

  // src/clipboard.js
  var require_clipboard = __commonJS({
    "src/clipboard.js"(exports, module) {
      var { CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE } = require_constants();
      var {
        _clipboardDescribeClipboardItems,
        _clipboardDescribeDataTransfer,
        _clipboardDescribeImageInput,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardCoerceAudioFile,
        _clipboardCoerceMediaFile,
        _clipboardCoercePdfFile,
        _clipboardGetAudioKind,
        _clipboardGetFilenameFromUrl,
        _clipboardGetMediaKind,
        _clipboardIsAudioMimeType,
        _clipboardIsMediaFileCandidate,
        _clipboardIsPdfMimeType,
        _clipboardIsSupportedMediaBlob,
        _clipboardLooksLikeAudioFilename,
        _clipboardLooksLikePdfFilename,
        _clipboardParseSupportedUrl
      } = require_media();
      var {
        _clipboardNormalizePastedText,
        _clipboardExtractTextFromHtml,
        _clipboardParseClipboardHtml
      } = require_text();
      var { _clipboardGetTransferFile, _clipboardReadDataTransferText } = require_transfer_text();
      async function _clipboardReadClipboardItems() {
        let clipItems;
        try {
          _clipboardLog("debug", "Reading clipboard items via navigator.clipboard.read()");
          clipItems = await navigator.clipboard.read();
        } catch (error) {
          if (!error) {
            _clipboardLog("warn", "Failed to parse clipboard. Make sure your browser supports navigator.clipboard.");
            return null;
          }
          if (error instanceof DOMException) {
            if (error.name === "NotAllowedError") {
              _clipboardLog("info", "Clipboard access was blocked or dismissed.");
              return null;
            }
            if (error.name === "NotFoundError") {
              _clipboardLog("info", "Clipboard is empty.");
              return null;
            }
          }
          _clipboardLog("error", "Clipboard read failed", { error: _clipboardSerializeError(error) });
          throw error;
        }
        _clipboardLog("debug", "Read clipboard items", {
          itemCount: clipItems?.length || 0,
          items: _clipboardDescribeClipboardItems(clipItems)
        });
        return clipItems;
      }
      async function _clipboardExtractImageBlob(clipItems) {
        for (const clipItem of clipItems || []) {
          for (const fileType of clipItem.types) {
            if (_clipboardGetMediaKind({ mimeType: fileType })) {
              const blob = await clipItem.getType(fileType);
              const file = _clipboardCoerceMediaFile(blob, { mimeType: fileType });
              if (file) return file;
            }
          }
        }
        return null;
      }
      async function _clipboardExtractPdfBlob(clipItems) {
        for (const clipItem of clipItems || []) {
          for (const fileType of clipItem.types) {
            if (!_clipboardIsPdfMimeType(fileType)) continue;
            const blob = await clipItem.getType(fileType);
            const file = _clipboardCoercePdfFile(blob, { mimeType: fileType });
            if (file) return file;
          }
        }
        return null;
      }
      async function _clipboardExtractAudioBlob(clipItems, { explicitAudioContext = false } = {}) {
        for (const clipItem of clipItems || []) {
          for (const fileType of clipItem.types) {
            if (!_clipboardIsAudioMimeType(fileType)) continue;
            const blob = await clipItem.getType(fileType);
            const file = _clipboardCoerceAudioFile(blob, {
              mimeType: fileType,
              explicitAudioContext
            });
            if (file) return file;
          }
        }
        return null;
      }
      async function _clipboardReadClipboardText(clipItems, mimeType) {
        for (const clipItem of clipItems || []) {
          if (!clipItem.types.includes(mimeType) || _clipboardHasShellMetadata(clipItem)) continue;
          const textBlob = await clipItem.getType(mimeType);
          const text = await textBlob.text();
          if (text?.trim() && !_clipboardIsLocalPath(text)) return text;
        }
        return "";
      }
      async function _clipboardExtractTextInput(clipItems) {
        return _clipboardExtractTextInputFromValues({
          uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
          plainText: await _clipboardReadClipboardText(clipItems, "text/plain"),
          html: await _clipboardReadClipboardText(clipItems, "text/html")
        });
      }
      function _clipboardExtractImageUrlFromUriList(text) {
        for (const line of (text || "").split(/\r?\n/)) {
          const candidate = line.trim();
          if (!candidate || candidate.startsWith("#")) continue;
          const url = _clipboardParseSupportedUrl(candidate);
          if (url) return url;
        }
        return null;
      }
      function _clipboardExtractImageUrlFromText(text) {
        const candidate = text?.trim();
        if (!candidate || /\s/.test(candidate)) return null;
        return _clipboardParseSupportedUrl(candidate);
      }
      function _clipboardLooksLikePdfUrl(value) {
        const url = _clipboardParseSupportedUrl(value);
        if (!url) return false;
        if (/^data:application\/(?:x-)?pdf\b/i.test(url)) return true;
        return _clipboardLooksLikePdfFilename(_clipboardGetFilenameFromUrl(url) || url);
      }
      function _clipboardLooksLikeAudioUrl(value, { explicitAudioContext = false } = {}) {
        const url = _clipboardParseSupportedUrl(value);
        if (!url) return false;
        if (/^data:audio\//i.test(url)) return true;
        return _clipboardLooksLikeAudioFilename(_clipboardGetFilenameFromUrl(url) || url, {
          explicitAudioContext
        });
      }
      function _clipboardExtractPdfUrlFromUriList(text) {
        for (const line of (text || "").split(/\r?\n/)) {
          const candidate = line.trim();
          if (!candidate || candidate.startsWith("#")) continue;
          const url = _clipboardParseSupportedUrl(candidate);
          if (url && _clipboardLooksLikePdfUrl(url)) return url;
        }
        return null;
      }
      function _clipboardExtractPdfUrlFromText(text) {
        const candidate = text?.trim();
        if (!candidate || /\s/.test(candidate)) return null;
        const url = _clipboardParseSupportedUrl(candidate);
        return url && _clipboardLooksLikePdfUrl(url) ? url : null;
      }
      function _clipboardExtractAudioUrlFromUriList(text, { explicitAudioContext = false } = {}) {
        for (const line of (text || "").split(/\r?\n/)) {
          const candidate = line.trim();
          if (!candidate || candidate.startsWith("#")) continue;
          const url = _clipboardParseSupportedUrl(candidate);
          if (url && _clipboardLooksLikeAudioUrl(url, { explicitAudioContext })) return url;
        }
        return null;
      }
      function _clipboardExtractAudioUrlFromText(text, { explicitAudioContext = false } = {}) {
        const candidate = text?.trim();
        if (!candidate || /\s/.test(candidate)) return null;
        const url = _clipboardParseSupportedUrl(candidate);
        return url && _clipboardLooksLikeAudioUrl(url, { explicitAudioContext }) ? url : null;
      }
      function visualSourceFromHtml(html) {
        if (!html?.trim()) return null;
        const documentFragment = _clipboardParseClipboardHtml(html);
        const video = documentFragment.querySelector("video[src], video source[src]");
        const mediaElement = video || !documentFragment.querySelector("video, audio") && documentFragment.querySelector("img[src]");
        if (mediaElement) {
          const url = _clipboardParseSupportedUrl(mediaElement.getAttribute("src")?.trim());
          return video ? { url, video: true } : { url };
        }
        const link = _clipboardParseSupportedUrl(documentFragment.querySelector("a[href]")?.getAttribute("href"));
        return link && _clipboardGetMediaKind({ src: link }) ? { url: link } : null;
      }
      function _clipboardExtractImageUrlFromHtml(html) {
        return visualSourceFromHtml(html)?.url || null;
      }
      function _clipboardExtractPdfUrlFromHtml(html) {
        if (!html?.trim()) return null;
        const documentFragment = _clipboardParseClipboardHtml(html);
        for (const pdfElement of documentFragment.querySelectorAll("a[href], iframe[src], embed[src], object[data]")) {
          if (pdfElement.querySelector("img, video")) continue;
          const candidate = pdfElement.getAttribute("href") || pdfElement.getAttribute("src") || pdfElement.getAttribute("data") || "";
          const url = _clipboardParseSupportedUrl(candidate.trim());
          if (url && _clipboardLooksLikePdfUrl(url)) return url;
        }
        return null;
      }
      function _clipboardExtractAudioUrlFromHtml(html, { explicitAudioContext = false } = {}) {
        if (!html?.trim()) return null;
        const documentFragment = _clipboardParseClipboardHtml(html);
        for (const audioElement of documentFragment.querySelectorAll("audio[src], audio source[src], a[href]")) {
          if (audioElement.querySelector("img, video")) continue;
          const candidate = audioElement.getAttribute("src") || audioElement.getAttribute("href") || "";
          const url = _clipboardParseSupportedUrl(candidate.trim());
          if (url && _clipboardLooksLikeAudioUrl(url, { explicitAudioContext: explicitAudioContext || Boolean(audioElement.closest("audio")) })) return url;
        }
        return null;
      }
      function _clipboardGetUrlBackedImageInputCandidate({ uriList = "", html = "", plainText = "" } = {}, {
        uriListMessage,
        htmlMessage,
        plainTextMessage
      } = {}) {
        const fallbackText = plainText || "";
        const trimmedPlainText = fallbackText.trim();
        const htmlSource = visualSourceFromHtml(html);
        const htmlUrl = htmlSource?.url;
        const uriListUrl = !htmlUrl && _clipboardExtractImageUrlFromUriList(uriList);
        if (uriListUrl) {
          return {
            imageInput: {
              url: uriListUrl,
              text: fallbackText || uriListUrl
            },
            message: uriListMessage
          };
        }
        if (htmlUrl) {
          return {
            imageInput: {
              ...htmlSource,
              explicitMedia: true,
              text: fallbackText || htmlUrl
            },
            message: htmlMessage
          };
        }
        const textUrl = _clipboardExtractImageUrlFromText(trimmedPlainText);
        if (textUrl) {
          return {
            imageInput: {
              url: textUrl,
              text: fallbackText || textUrl
            },
            message: plainTextMessage
          };
        }
        return null;
      }
      function _clipboardGetUrlBackedPdfInputCandidate({ uriList = "", html = "", plainText = "" } = {}, {
        uriListMessage,
        htmlMessage,
        plainTextMessage
      } = {}) {
        const fallbackText = plainText || "";
        const uriListUrl = _clipboardExtractPdfUrlFromUriList(uriList);
        if (uriListUrl) {
          return {
            pdfInput: {
              url: uriListUrl,
              text: fallbackText || uriListUrl
            },
            message: uriListMessage
          };
        }
        const htmlUrl = _clipboardExtractPdfUrlFromHtml(html);
        if (htmlUrl) {
          return {
            pdfInput: {
              url: htmlUrl,
              text: fallbackText || htmlUrl
            },
            message: htmlMessage
          };
        }
        const textUrl = _clipboardExtractPdfUrlFromText(fallbackText);
        if (textUrl) {
          return {
            pdfInput: {
              url: textUrl,
              text: fallbackText || textUrl
            },
            message: plainTextMessage
          };
        }
        return null;
      }
      function _clipboardGetUrlBackedAudioInputCandidate({ uriList = "", html = "", plainText = "" } = {}, {
        uriListMessage,
        htmlMessage,
        plainTextMessage,
        explicitAudioContext = false
      } = {}) {
        const fallbackText = plainText || "";
        const uriListUrl = _clipboardExtractAudioUrlFromUriList(uriList, { explicitAudioContext });
        if (uriListUrl) {
          return {
            audioInput: {
              url: uriListUrl,
              text: fallbackText || uriListUrl
            },
            message: uriListMessage
          };
        }
        const htmlUrl = _clipboardExtractAudioUrlFromHtml(html, { explicitAudioContext });
        if (htmlUrl) {
          return {
            audioInput: {
              url: htmlUrl,
              text: fallbackText || htmlUrl
            },
            message: htmlMessage
          };
        }
        const textUrl = _clipboardExtractAudioUrlFromText(fallbackText, { explicitAudioContext });
        if (textUrl) {
          return {
            audioInput: {
              url: textUrl,
              text: fallbackText || textUrl
            },
            message: plainTextMessage
          };
        }
        return null;
      }
      function _clipboardIsAnimationCapableUrl(url) {
        return Boolean(url && /\.(?:apng|avif|gif|webp|m4v|mp4|mpeg|mpg|ogg|ogv|webm)(?:$|[?#])/i.test(url));
      }
      function _clipboardIsLikelyRasterizedImageBlob(blob) {
        if (!blob) return false;
        const mimeType = blob.type?.split(";").shift()?.trim()?.toLowerCase() || "";
        if ([
          "image/bmp",
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/tif",
          "image/tiff",
          "image/x-icon"
        ].includes(mimeType)) {
          return true;
        }
        const extension = blob.name?.split(".").pop()?.trim()?.toLowerCase() || "";
        return ["bmp", "ico", "jpeg", "jpg", "png", "tif", "tiff"].includes(extension);
      }
      function _clipboardShouldPreferUrlCandidateOverBlob(blob, imageInput) {
        if (!blob || !imageInput?.url) return false;
        const blobMediaKind = _clipboardGetMediaKind({ blob, filename: blob.name });
        const urlMediaKind = _clipboardGetMediaKind({ src: imageInput.url });
        if (!urlMediaKind || blobMediaKind === "video") return false;
        if (urlMediaKind === "video") return true;
        if (blobMediaKind !== "image") return false;
        if (!_clipboardIsAnimationCapableUrl(imageInput.url)) return false;
        return _clipboardIsLikelyRasterizedImageBlob(blob);
      }
      function _clipboardCreateLoggedImageInput(imageInput, message, details = void 0) {
        const logDetails = {
          imageInput: _clipboardDescribeImageInput(imageInput)
        };
        if (details) Object.assign(logDetails, details);
        _clipboardLog("debug", message, logDetails);
        return imageInput;
      }
      function _clipboardCreateLoggedPdfInput(pdfInput, message, details = void 0) {
        const logDetails = {
          pdfInput: pdfInput ? {
            source: pdfInput.blob ? "blob" : "url",
            name: pdfInput.blob?.name || null,
            type: pdfInput.blob?.type || null,
            size: pdfInput.blob?.size ?? null,
            url: pdfInput.url || null
          } : null
        };
        if (details) Object.assign(logDetails, details);
        _clipboardLog("debug", message, logDetails);
        return pdfInput;
      }
      function _clipboardCreateLoggedAudioInput(audioInput, message, details = void 0) {
        const logDetails = {
          audioInput: audioInput ? {
            source: audioInput.blob ? "blob" : "url",
            name: audioInput.blob?.name || null,
            type: audioInput.blob?.type || null,
            size: audioInput.blob?.size ?? null,
            url: audioInput.url || null
          } : null
        };
        if (details) Object.assign(logDetails, details);
        _clipboardLog("debug", message, logDetails);
        return audioInput;
      }
      function _clipboardIsTextSelection({ plainText, html, uriList }) {
        const urls = new Set(_clipboardUriLines(uriList));
        if (urls.size > 1) return true;
        if (!html?.trim() && !urls.size) return false;
        const plain = plainText?.trim();
        if (plain && !_clipboardExtractImageUrlFromText(plain)) return true;
        if (plain) urls.add(plain);
        if (!html?.trim()) return urls.size > 1;
        const fragment = _clipboardParseClipboardHtml(html);
        const visible = fragment.textContent.trim();
        if (visible && fragment.querySelector("li, figcaption")) return true;
        if (visible && !_clipboardExtractImageUrlFromText(visible)) return true;
        if (visible) urls.add(visible);
        const assets = fragment.querySelectorAll("img[src], video, audio, object[data], embed[src], iframe[src]");
        if (assets.length > 1) return true;
        const asset = assets[0];
        if (asset) {
          const wrapper = asset.closest("a[href]");
          if (wrapper && !visible) urls.delete(wrapper.getAttribute("href").trim());
          const source = asset.getAttribute("src") || asset.getAttribute("data") || asset.querySelector("source[src]")?.getAttribute("src");
          if (source?.trim()) urls.add(source.trim());
        }
        for (const link of fragment.querySelectorAll("a[href]")) {
          if (!link.contains(asset || null)) urls.add(link.getAttribute("href").trim());
        }
        return urls.size > 1;
      }
      function _clipboardUriLines(uriList) {
        return (uriList || "").split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
      }
      function _clipboardExtractTextInputFromValues({ plainText = "", html = "", uriList = "" } = {}) {
        if (_clipboardIsLocalPath(plainText) || _clipboardIsLocalPath(uriList)) return null;
        const normalizedPlainText = _clipboardNormalizePastedText(plainText);
        if (normalizedPlainText && !_clipboardExtractImageUrlFromText(normalizedPlainText)) return { text: normalizedPlainText };
        const lines = [...new Set(_clipboardUriLines(uriList))];
        const extractedText = _clipboardExtractTextFromHtml(html) || normalizedPlainText;
        if (_clipboardIsLocalPath(extractedText)) return null;
        if (lines.length > 1 && (!extractedText || lines.includes(extractedText.trim()))) {
          return { text: lines.join("\n") };
        }
        return extractedText ? { text: extractedText } : null;
      }
      function _clipboardExtractImageInputFromValues({ blob = null, uriList = "", html = "", plainText = "" } = {}, {
        blobMessage,
        uriListMessage,
        htmlMessage,
        plainTextMessage,
        details
      } = {}) {
        if (_clipboardIsTextSelection({ plainText, html, uriList })) return null;
        const urlCandidate = _clipboardGetUrlBackedImageInputCandidate({
          uriList,
          html,
          plainText
        }, {
          uriListMessage,
          htmlMessage,
          plainTextMessage
        });
        if (blob && urlCandidate && _clipboardShouldPreferUrlCandidateOverBlob(blob, urlCandidate.imageInput)) {
          return _clipboardCreateLoggedImageInput({
            ...urlCandidate.imageInput,
            fallbackBlob: blob
          }, "Preferred a direct animated-media URL over a rasterized pasted blob", details);
        }
        if (blob) return _clipboardCreateLoggedImageInput({ blob }, blobMessage, details);
        if (urlCandidate) return _clipboardCreateLoggedImageInput(urlCandidate.imageInput, urlCandidate.message, details);
        return null;
      }
      function _clipboardExtractPdfInputFromValues({ blob = null, uriList = "", html = "", plainText = "" } = {}, {
        blobMessage,
        uriListMessage,
        htmlMessage,
        plainTextMessage,
        details
      } = {}) {
        if (_clipboardIsTextSelection({ plainText, html, uriList })) return null;
        const pdfBlob = _clipboardCoercePdfFile(blob, {
          filename: blob?.name,
          mimeType: blob?.type
        });
        if (pdfBlob) return _clipboardCreateLoggedPdfInput({ blob: pdfBlob }, blobMessage, details);
        const urlCandidate = _clipboardGetUrlBackedPdfInputCandidate({
          uriList,
          html,
          plainText
        }, {
          uriListMessage,
          htmlMessage,
          plainTextMessage
        });
        if (urlCandidate) return _clipboardCreateLoggedPdfInput(urlCandidate.pdfInput, urlCandidate.message, details);
        return null;
      }
      function _clipboardExtractAudioInputFromValues({ blob = null, uriList = "", html = "", plainText = "" } = {}, {
        blobMessage,
        uriListMessage,
        htmlMessage,
        plainTextMessage,
        details,
        explicitAudioContext = false
      } = {}) {
        if (_clipboardIsTextSelection({ plainText, html, uriList })) return null;
        const audioBlob = _clipboardCoerceAudioFile(blob, {
          filename: blob?.name,
          mimeType: blob?.type,
          explicitAudioContext
        });
        if (audioBlob) return _clipboardCreateLoggedAudioInput({ blob: audioBlob }, blobMessage, details);
        const urlCandidate = _clipboardGetUrlBackedAudioInputCandidate({
          uriList,
          html,
          plainText
        }, {
          uriListMessage,
          htmlMessage,
          plainTextMessage,
          explicitAudioContext
        });
        if (urlCandidate) return _clipboardCreateLoggedAudioInput(urlCandidate.audioInput, urlCandidate.message, details);
        return null;
      }
      function _clipboardHasTypedFile(source) {
        if (Array.isArray(source)) return source.some((item) => item.types.some((type) => !/^text\//i.test(type)));
        return Boolean(source?.files?.length || Array.from(source?.items || []).some((item) => item.kind === "file"));
      }
      async function extractSingleItem(items, extract, options) {
        const typed = items.filter((item) => _clipboardHasTypedFile([item]));
        let result = null;
        for (const item of typed.length ? typed : items) {
          const input = await extract([item], options);
          if (result && input) return null;
          if (input) result = input;
        }
        return result;
      }
      async function _clipboardExtractImageInput(clipItems) {
        if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractImageInput);
        const blob = await _clipboardExtractImageBlob(clipItems);
        if (!blob && _clipboardHasTypedFile(clipItems)) return null;
        return _clipboardExtractImageInputFromValues({
          blob,
          uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
          html: await _clipboardReadClipboardText(clipItems, "text/html"),
          plainText: await _clipboardReadClipboardText(clipItems, "text/plain")
        }, {
          blobMessage: "Resolved media input from async clipboard file data",
          uriListMessage: "Resolved media input from async clipboard uri-list",
          htmlMessage: "Resolved media input from async clipboard HTML",
          plainTextMessage: "Resolved media input from async clipboard plain text"
        });
      }
      async function _clipboardExtractAudioInput(clipItems, { explicitAudioContext = false } = {}) {
        if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractAudioInput, { explicitAudioContext });
        const blob = await _clipboardExtractAudioBlob(clipItems, { explicitAudioContext });
        if (!blob && _clipboardHasTypedFile(clipItems)) return null;
        return _clipboardExtractAudioInputFromValues({
          blob,
          uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
          html: await _clipboardReadClipboardText(clipItems, "text/html"),
          plainText: await _clipboardReadClipboardText(clipItems, "text/plain")
        }, {
          blobMessage: "Resolved audio input from async clipboard file data",
          uriListMessage: "Resolved audio input from async clipboard uri-list",
          htmlMessage: "Resolved audio input from async clipboard HTML",
          plainTextMessage: "Resolved audio input from async clipboard plain text URL",
          explicitAudioContext
        });
      }
      async function _clipboardExtractPdfInput(clipItems) {
        if (clipItems?.length > 1) return extractSingleItem(clipItems, _clipboardExtractPdfInput);
        const blob = await _clipboardExtractPdfBlob(clipItems);
        if (!blob && _clipboardHasTypedFile(clipItems)) return null;
        return _clipboardExtractPdfInputFromValues({
          blob,
          uriList: await _clipboardReadClipboardText(clipItems, "text/uri-list"),
          html: await _clipboardReadClipboardText(clipItems, "text/html"),
          plainText: await _clipboardReadClipboardText(clipItems, "text/plain")
        }, {
          blobMessage: "Resolved PDF input from async clipboard file data",
          uriListMessage: "Resolved PDF input from async clipboard uri-list",
          htmlMessage: "Resolved PDF input from async clipboard HTML",
          plainTextMessage: "Resolved PDF input from async clipboard plain text"
        });
      }
      function _clipboardExtractImageBlobFromDataTransfer(dataTransfer) {
        for (const item of dataTransfer?.items || []) {
          if (item.kind !== "file") continue;
          const file = _clipboardGetTransferFile(item);
          const typedFile = _clipboardCoerceMediaFile(file, {
            filename: file?.name,
            mimeType: item.type
          });
          if (typedFile && _clipboardIsSupportedMediaBlob(typedFile)) return typedFile;
        }
        for (const file of dataTransfer?.files || []) {
          const typedFile = _clipboardCoerceMediaFile(file, {
            filename: file?.name,
            mimeType: file?.type
          });
          if (typedFile && _clipboardIsSupportedMediaBlob(typedFile)) return typedFile;
        }
        return null;
      }
      function _clipboardExtractPdfBlobFromDataTransfer(dataTransfer) {
        for (const item of dataTransfer?.items || []) {
          if (item.kind !== "file") continue;
          const file = _clipboardGetTransferFile(item);
          const typedFile = _clipboardCoercePdfFile(file, {
            filename: file?.name,
            mimeType: item.type
          });
          if (typedFile) return typedFile;
        }
        for (const file of dataTransfer?.files || []) {
          const typedFile = _clipboardCoercePdfFile(file, {
            filename: file?.name,
            mimeType: file?.type
          });
          if (typedFile) return typedFile;
        }
        return null;
      }
      function _clipboardExtractAudioBlobFromDataTransfer(dataTransfer, { explicitAudioContext = false } = {}) {
        for (const item of dataTransfer?.items || []) {
          if (item.kind !== "file") continue;
          const file = _clipboardGetTransferFile(item);
          const typedFile = _clipboardCoerceAudioFile(file, {
            filename: file?.name,
            mimeType: item.type,
            explicitAudioContext
          });
          if (typedFile && _clipboardGetAudioKind({
            blob: typedFile,
            filename: typedFile.name,
            explicitAudioContext
          })) return typedFile;
        }
        for (const file of dataTransfer?.files || []) {
          const typedFile = _clipboardCoerceAudioFile(file, {
            filename: file?.name,
            mimeType: file?.type,
            explicitAudioContext
          });
          if (typedFile && _clipboardGetAudioKind({
            blob: typedFile,
            filename: typedFile.name,
            explicitAudioContext
          })) return typedFile;
        }
        return null;
      }
      function _clipboardIsLocalPath(text) {
        return /^[ \t]*(?:file:\/|[a-z]:[\\/]|\\\\|~?\/(?:\S+\/|\S+\.\w+\s*$))/im.test(text);
      }
      function _clipboardHasShellMetadata(source) {
        return Array.from(source?.types || []).some((type) => /gnome-copied-files|filepromise|filegroupdescriptor/i.test(type) || type === "Files" && !source.files?.length);
      }
      function _clipboardTransferText(dataTransfer) {
        const plainText = _clipboardReadDataTransferText(dataTransfer, "text/plain", null);
        const uriList = _clipboardReadDataTransferText(dataTransfer, "text/uri-list", null);
        if (plainText === null || uriList === null) return {};
        if (_clipboardIsLocalPath(plainText) || _clipboardIsLocalPath(uriList) || _clipboardHasShellMetadata(dataTransfer) || Array.from(dataTransfer?.items || []).some((item) => item.kind === "file" && !_clipboardGetTransferFile(item))) return {};
        return { plainText, uriList, html: _clipboardReadDataTransferText(dataTransfer, "text/html") };
      }
      function _clipboardExtractTextInputFromDataTransfer(dataTransfer) {
        if (require_personal_excerpt().hasPersonalTransfer(dataTransfer)) return null;
        if (_clipboardHasTypedFile(dataTransfer) && !Array.from(dataTransfer.files || []).some(_clipboardIsMediaFileCandidate)) return null;
        return _clipboardExtractTextInputFromValues(_clipboardTransferText(dataTransfer));
      }
      function _clipboardExtractImageInputFromDataTransfer(dataTransfer) {
        const blob = _clipboardExtractImageBlobFromDataTransfer(dataTransfer);
        if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
        const text = _clipboardTransferText(dataTransfer);
        if (blob && !_clipboardIsTextSelection(text) && !/<(?:img|video|source)\b/i.test(text.html || "")) return { blob };
        return _clipboardExtractImageInputFromValues({
          blob,
          ...text
        }, {
          blobMessage: "Resolved media input from paste/drop file data",
          uriListMessage: "Resolved media input from paste/drop uri-list",
          htmlMessage: "Resolved media input from paste/drop HTML",
          plainTextMessage: "Resolved media input from paste/drop plain text URL",
          details: {
            dataTransfer: _clipboardDescribeDataTransfer(dataTransfer)
          }
        });
      }
      function _clipboardExtractPdfInputFromDataTransfer(dataTransfer) {
        const blob = _clipboardExtractPdfBlobFromDataTransfer(dataTransfer);
        if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
        return _clipboardExtractPdfInputFromValues({
          blob,
          ..._clipboardTransferText(dataTransfer)
        }, {
          blobMessage: "Resolved PDF input from paste/drop file data",
          uriListMessage: "Resolved PDF input from paste/drop uri-list",
          htmlMessage: "Resolved PDF input from paste/drop HTML",
          plainTextMessage: "Resolved PDF input from paste/drop plain text URL",
          details: {
            dataTransfer: _clipboardDescribeDataTransfer(dataTransfer)
          }
        });
      }
      function _clipboardExtractAudioInputFromDataTransfer(dataTransfer, { explicitAudioContext = false } = {}) {
        const blob = _clipboardExtractAudioBlobFromDataTransfer(dataTransfer, { explicitAudioContext });
        if (!blob && _clipboardHasTypedFile(dataTransfer)) return null;
        return _clipboardExtractAudioInputFromValues({
          blob,
          ..._clipboardTransferText(dataTransfer)
        }, {
          blobMessage: "Resolved audio input from paste/drop file data",
          uriListMessage: "Resolved audio input from paste/drop uri-list",
          htmlMessage: "Resolved audio input from paste/drop HTML",
          plainTextMessage: "Resolved audio input from paste/drop plain text URL",
          explicitAudioContext,
          details: {
            dataTransfer: _clipboardDescribeDataTransfer(dataTransfer)
          }
        });
      }
      function _clipboardGetChatRootFromTarget(target) {
        return target?.closest?.(`[${CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE}="true"]`) || null;
      }
      function _clipboardIsEditableTarget(target) {
        return Boolean(
          target?.matches?.("input, textarea, select") || target?.isContentEditable || target?.closest?.('[contenteditable="true"]')
        );
      }
      function _clipboardResolveInsertionTarget(target) {
        if (target?.matches?.("input, textarea")) {
          return target;
        }
        if (target?.isContentEditable) {
          return target;
        }
        if (target?.querySelector) {
          const editableDescendant = target.querySelector('[contenteditable="true"]');
          if (editableDescendant) return editableDescendant;
        }
        if (target?.closest) {
          return target.closest('[contenteditable="true"]');
        }
        return null;
      }
      function _clipboardSelectionBelongsToTarget(selection, target) {
        if (!selection?.rangeCount) return false;
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        return container === target || target?.contains?.(container);
      }
      function _clipboardCreateCollapsedRangeAtTargetEnd(target) {
        const range = target.ownerDocument.createRange();
        range.setStart(target, target.childNodes.length);
        range.collapse(true);
        return range;
      }
      function _clipboardInsertTextAtTarget(target, text) {
        if (!text) return false;
        const insertionTarget = _clipboardResolveInsertionTarget(target);
        const ownerWindow = insertionTarget?.ownerDocument?.defaultView || window;
        if (insertionTarget?.matches?.("input, textarea")) {
          const start = Number.isInteger(insertionTarget.selectionStart) ? insertionTarget.selectionStart : insertionTarget.value.length;
          const end = Number.isInteger(insertionTarget.selectionEnd) ? insertionTarget.selectionEnd : start;
          insertionTarget.focus();
          insertionTarget.setRangeText(text, start, end, "end");
          insertionTarget.dispatchEvent(new ownerWindow.Event("input", { bubbles: true }));
          return true;
        }
        if (insertionTarget?.isContentEditable) {
          insertionTarget.focus();
          const selection = ownerWindow.getSelection();
          if (!selection) return false;
          if (!_clipboardSelectionBelongsToTarget(selection, insertionTarget)) {
            const range2 = _clipboardCreateCollapsedRangeAtTargetEnd(insertionTarget);
            selection.removeAllRanges();
            selection.addRange(range2);
          }
          const range = selection.getRangeAt(0);
          range.deleteContents();
          const textNode = insertionTarget.ownerDocument.createTextNode(text);
          range.insertNode(textNode);
          range.setStartAfter(textNode);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
          insertionTarget.dispatchEvent(new ownerWindow.Event("input", { bubbles: true }));
          return true;
        }
        return false;
      }
      module.exports = {
        _clipboardHasTypedFile,
        _clipboardReadClipboardItems,
        _clipboardExtractImageBlob,
        _clipboardExtractPdfBlob,
        _clipboardExtractAudioBlob,
        _clipboardReadClipboardText,
        _clipboardExtractTextInput,
        _clipboardExtractImageUrlFromUriList,
        _clipboardExtractImageUrlFromText,
        _clipboardExtractImageUrlFromHtml,
        _clipboardLooksLikePdfUrl,
        _clipboardLooksLikeAudioUrl,
        _clipboardExtractPdfUrlFromUriList,
        _clipboardExtractPdfUrlFromText,
        _clipboardExtractPdfUrlFromHtml,
        _clipboardExtractAudioUrlFromUriList,
        _clipboardExtractAudioUrlFromText,
        _clipboardExtractAudioUrlFromHtml,
        _clipboardGetUrlBackedImageInputCandidate,
        _clipboardGetUrlBackedPdfInputCandidate,
        _clipboardGetUrlBackedAudioInputCandidate,
        _clipboardIsAnimationCapableUrl,
        _clipboardIsLikelyRasterizedImageBlob,
        _clipboardShouldPreferUrlCandidateOverBlob,
        _clipboardCreateLoggedImageInput,
        _clipboardCreateLoggedPdfInput,
        _clipboardCreateLoggedAudioInput,
        _clipboardExtractTextInputFromValues,
        _clipboardExtractImageInputFromValues,
        _clipboardExtractPdfInputFromValues,
        _clipboardExtractAudioInputFromValues,
        _clipboardExtractImageInput,
        _clipboardExtractPdfInput,
        _clipboardExtractAudioInput,
        _clipboardExtractImageBlobFromDataTransfer,
        _clipboardExtractPdfBlobFromDataTransfer,
        _clipboardExtractAudioBlobFromDataTransfer,
        _clipboardReadDataTransferText,
        _clipboardGetTransferFile,
        _clipboardExtractTextInputFromDataTransfer,
        _clipboardExtractImageInputFromDataTransfer,
        _clipboardExtractPdfInputFromDataTransfer,
        _clipboardExtractAudioInputFromDataTransfer,
        _clipboardGetChatRootFromTarget,
        _clipboardIsEditableTarget,
        _clipboardInsertTextAtTarget
      };
    }
  });

  // src/paste/created-documents.js
  var require_created_documents = __commonJS({
    "src/paste/created-documents.js"(exports, module) {
      var active;
      function recordCreationKind(kind) {
        if (active) active.kind = kind;
      }
      function recordCreated(created) {
        if (!active) return created;
        for (const doc of Array.isArray(created) ? created : [created]) {
          if (!doc?.id) continue;
          const key = doc.uuid || doc;
          if (!active.documents.has(key)) active.documents.set(key, doc);
        }
        return created;
      }
      async function collectCreatedDocuments(workflow) {
        if (active) throw new Error("A paste is already collecting document results.");
        active = { documents: /* @__PURE__ */ new Map(), kind: void 0 };
        try {
          const result = await workflow();
          if (result === false || result === null) return { result, documents: [] };
          if (Array.isArray(result)) {
            recordCreated(result.filter((doc) => typeof doc?.uuid === "string" && doc.uuid && typeof doc.documentName === "string" && doc.documentName));
          }
          return { result, documents: Array.from(active.documents.values()), kind: active.kind };
        } finally {
          active = null;
        }
      }
      module.exports = { collectCreatedDocuments, recordCreated, recordCreationKind };
    }
  });

  // src/paste/svg.js
  var require_svg2 = __commonJS({
    "src/paste/svg.js"(exports, module) {
      var { _clipboardNormalizeMimeType, _clipboardNormalizeSvgBlobForUpload, _clipboardRasterizeImageBlob } = require_media();
      var { allowsOutput, svgError, svgMode } = require_svg();
      var { verifyLocalFile } = require_media_response();
      function chooseSvgOutput() {
        const focus = document.activeElement;
        return new Promise((resolve) => {
          const buttons = {};
          if (allowsOutput("svg")) buttons.svg = { label: "Keep SVG", callback: () => resolve("svg") };
          if (allowsOutput("png")) buttons.png = { label: "Transparent PNG", callback: () => resolve("png") };
          buttons.cancel = { label: "Cancel", callback: () => resolve(null) };
          new globalThis.Dialog({
            title: "Choose SVG upload format",
            content: "<p>Keep the scalable artwork or make a PNG at its original size. Only the chosen file will be uploaded.</p>",
            buttons,
            default: "cancel",
            close: () => resolve(null)
          }, { classes: ["foundry-paste-eater-svg-dialog"], width: 520 }).render(true);
        }).finally(() => focus?.isConnected && focus.focus({ preventScroll: true }));
      }
      async function prepareVisualFile(file, { allowPrompt = true } = {}) {
        const blob = await verifyLocalFile(file);
        if (_clipboardNormalizeMimeType(blob.type) !== "image/svg+xml") return blob;
        const mode = svgMode();
        if (mode === "ask" && !allowPrompt) return null;
        const output = mode === "ask" ? await chooseSvgOutput() : mode;
        if (output === null) return null;
        if (!["svg", "png"].includes(output) || !allowsOutput(output) || mode !== svgMode()) {
          throw svgError("The chosen SVG output is unavailable. Check the world setting or export a PNG.");
        }
        if (output === "svg") return blob;
        const normalized = await _clipboardNormalizeSvgBlobForUpload(blob);
        const png = await _clipboardRasterizeImageBlob(normalized, { boundedSvg: true });
        return verifyLocalFile(png);
      }
      module.exports = { prepareVisualFile };
    }
  });

  // src/notes.js
  var require_notes = __commonJS({
    "src/notes.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
        CLIPBOARD_IMAGE_TEXT_NOTE_FLAG,
        CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX,
        CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME
      } = require_constants();
      var { recordCreated } = require_created_documents();
      var { _clipboardLog } = require_diagnostics();
      var { _clipboardCaptureCanvasOwner, _clipboardIsCurrentCanvasContext } = require_ownership();
      var {
        _clipboardGetAssociatedNotePosition,
        _clipboardGetTextPreview,
        _clipboardCreateTextPageData,
        _clipboardAppendHtmlContent,
        _clipboardConvertTextToHtml,
        _clipboardGetTextPageFormat,
        _clipboardCreateSceneNoteData,
        _clipboardGetDefaultNoteIcon
      } = require_text();
      function createdJournal(entry) {
        const page = entry?.pages?.contents?.[0] || null;
        recordCreated([entry, page]);
        return { entry, page };
      }
      async function _clipboardCreateTextJournalEntry(text, name) {
        const journalEntry = await foundry.documents.JournalEntry.create({
          name: name || `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${_clipboardGetTextPreview(text)}`,
          pages: [_clipboardCreateTextPageData(text, _clipboardGetTextPreview(text))]
        });
        return createdJournal(journalEntry);
      }
      function _clipboardGetDocumentOwnershipLevel(level, fallback) {
        return CONST?.DOCUMENT_OWNERSHIP_LEVELS?.[level] ?? fallback;
      }
      function _clipboardCreateSharedJournalOwnership() {
        const observer = _clipboardGetDocumentOwnershipLevel("OBSERVER", 2);
        const owner = _clipboardGetDocumentOwnershipLevel("OWNER", 3);
        return {
          default: observer,
          [game.user.id]: owner
        };
      }
      function _clipboardMergeSharedJournalOwnership(ownership = {}) {
        const sharedOwnership = _clipboardCreateSharedJournalOwnership();
        const currentDefault = Number(ownership.default ?? 0);
        const currentUserLevel = Number(ownership[game.user.id] ?? 0);
        return {
          ...ownership,
          default: Math.max(currentDefault, sharedOwnership.default),
          [game.user.id]: Math.max(currentUserLevel, sharedOwnership[game.user.id])
        };
      }
      async function _clipboardEnsureSharedJournalOwnership(entry) {
        if (!entry) return null;
        const ownership = _clipboardMergeSharedJournalOwnership(entry.ownership || entry._source?.ownership || {});
        const unchanged = entry.ownership && entry.ownership.default === ownership.default && entry.ownership[game.user.id] === ownership[game.user.id];
        if (unchanged) return entry;
        if (typeof entry.update === "function") {
          await entry.update({ ownership });
        } else {
          entry.ownership = ownership;
        }
        return entry;
      }
      function _clipboardCreatePdfPageData({ src, name = "PDF", previewSrc = "", external = false } = {}) {
        return {
          name,
          type: "pdf",
          title: {
            show: true,
            level: 1
          },
          src,
          flags: {
            [CLIPBOARD_IMAGE_MODULE_ID]: {
              pdfPreview: previewSrc || "",
              pdfExternal: Boolean(external)
            }
          }
        };
      }
      function _clipboardGetJournalPageUuid(entry, page) {
        if (page?.uuid) return page.uuid;
        if (entry?.uuid && page?.id) return `${entry.uuid}.JournalEntryPage.${page.id}`;
        if (entry?.id && page?.id) return `JournalEntry.${entry.id}.JournalEntryPage.${page.id}`;
        if (entry?.uuid) return entry.uuid;
        return entry?.id ? `JournalEntry.${entry.id}` : "";
      }
      async function _clipboardCreatePdfJournalEntry({ src, name = "Pasted PDF", previewSrc = "", external = false } = {}, readers = null) {
        const ownership = _clipboardCreateSharedJournalOwnership();
        if (readers) {
          const observer = ownership.default;
          ownership.default = _clipboardGetDocumentOwnershipLevel("NONE", 0);
          for (const id of readers) {
            if (id !== game.user.id) ownership[id] = observer;
          }
        }
        const journalEntry = await foundry.documents.JournalEntry.create({
          name,
          ownership,
          pages: [_clipboardCreatePdfPageData({ src, name, previewSrc, external })]
        });
        return createdJournal(journalEntry);
      }
      function _clipboardCreatePdfSceneNoteData({ entryId, pageId, position, text, previewSrc = "" }) {
        return {
          ..._clipboardCreateSceneNoteData({
            entryId,
            pageId,
            position,
            text
          }),
          texture: {
            src: previewSrc || _clipboardGetDefaultNoteIcon()
          }
        };
      }
      async function _clipboardAppendTextToPage(page, text) {
        if (!page || page.type !== "text") {
          throw new Error("Cannot append pasted text to a non-text journal page");
        }
        const updatedContent = _clipboardAppendHtmlContent(page.text?.content || "", _clipboardConvertTextToHtml(text));
        await page.update({
          "text.content": updatedContent,
          "text.format": _clipboardGetTextPageFormat()
        });
        return page;
      }
      async function _clipboardWritePdfPage(document2, link, pdfData, name, writtenPages) {
        const { entry } = _clipboardGetSceneNoteEntryAndPage(link);
        const key = entry || document2;
        let target = writtenPages.get(key);
        if (!target) {
          if (entry) {
            const [page] = await entry.createEmbeddedDocuments("JournalEntryPage", [
              _clipboardCreatePdfPageData({ ...pdfData, name })
            ]);
            target = { entry, page: recordCreated(page) };
          } else {
            target = await _clipboardCreatePdfJournalEntry({ ...pdfData, name });
          }
          if (!target.entry?.id || !target.page?.id) {
            throw new Error("Failed to create a PDF journal page for the selected scene note");
          }
          writtenPages.set(key, target);
        }
        return target;
      }
      async function _clipboardAttachPlaceablePdf(document2, pdfData, writtenPages, beforePin) {
        const link = _clipboardGetAssociatedTextNoteData(document2);
        const target = await _clipboardWritePdfPage(document2, link, pdfData, pdfData.name, writtenPages);
        beforePin(target);
        if (link?.noteId && canvas.scene.notes.get(link.noteId)) return;
        const { entry, page } = target;
        const pageId = entry.pages.get(link?.pageId)?.id || page.id;
        const [pin] = await canvas.scene.createEmbeddedDocuments("Note", [
          _clipboardCreateSceneNoteData({
            entryId: entry.id,
            pageId,
            position: _clipboardGetAssociatedNotePosition(document2),
            text: (document2.name || document2.documentName) + " Notes"
          })
        ]);
        beforePin(target);
        if (!pin?.id) throw new Error("The linked handout needs a scene Note.");
        recordCreated(pin);
        await document2.setFlag(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG, {
          entryId: entry.id,
          pageId,
          noteId: pin.id
        });
      }
      async function _clipboardAppendPdfPageToSceneNote(noteDocument, pdfData, writtenPages = /* @__PURE__ */ new Map(), beforePin) {
        const name = pdfData.name || noteDocument?.text || noteDocument?.name || "Pasted PDF";
        const target = await _clipboardWritePdfPage(noteDocument, noteDocument, pdfData, name, writtenPages);
        beforePin?.(target);
        await noteDocument.update({
          entryId: target.entry.id,
          pageId: target.page.id,
          text: name,
          "texture.src": pdfData.previewSrc || _clipboardGetDefaultNoteIcon()
        });
        _clipboardLog("info", "Linked a selected scene note to a PDF page", {
          noteId: noteDocument.id,
          entryId: target.entry.id,
          pageId: target.page.id,
          external: Boolean(pdfData.external)
        });
        return target;
      }
      function _clipboardGetAssociatedTextNoteData(document2) {
        const currentValue = document2?.getFlag?.(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG) || null;
        if (currentValue) return currentValue;
        return document2?.flags?.[CLIPBOARD_IMAGE_LEGACY_MODULE_ID]?.[CLIPBOARD_IMAGE_TEXT_NOTE_FLAG] || document2?._source?.flags?.[CLIPBOARD_IMAGE_LEGACY_MODULE_ID]?.[CLIPBOARD_IMAGE_TEXT_NOTE_FLAG] || null;
      }
      async function _clipboardWriteTextPage(document2, link, text, name, writtenPages) {
        const { entry, page } = _clipboardGetSceneNoteEntryAndPage(link);
        const key = page?.type === "text" ? page : entry || document2;
        if (writtenPages.has(key)) return writtenPages.get(key);
        let target;
        if (page?.type === "text") {
          await _clipboardAppendTextToPage(page, text);
          target = { entry, page };
        } else if (entry) {
          const [created] = await entry.createEmbeddedDocuments("JournalEntryPage", [
            _clipboardCreateTextPageData(text, CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME)
          ]);
          target = { entry, page: recordCreated(created) };
        } else {
          target = await _clipboardCreateTextJournalEntry(text, name);
        }
        if (!target.entry?.id || !target.page?.id) {
          throw new Error("Failed to create or update a Journal text page.");
        }
        writtenPages.set(key, target);
        return target;
      }
      async function _clipboardEnsureAssociatedTextPage(document2, text, writtenPages = /* @__PURE__ */ new Map()) {
        const link = _clipboardGetAssociatedTextNoteData(document2);
        const name = `${document2.name || document2.documentName} Notes`;
        const target = await _clipboardWriteTextPage(document2, link, text, name, writtenPages);
        return { ...target, noteId: link?.noteId || null };
      }
      async function _clipboardEnsurePlaceableTextNote(document2, text, fallbackPosition = null, writtenPages = /* @__PURE__ */ new Map(), beforePin) {
        const owner = _clipboardCaptureCanvasOwner();
        const position = _clipboardGetAssociatedNotePosition(document2, fallbackPosition);
        const label = `${document2.name || document2.documentName} Notes`;
        const { entry, page, noteId } = await _clipboardEnsureAssociatedTextPage(document2, text, writtenPages);
        if (!entry || !page || !position) {
          throw new Error("Failed to create or update a note journal for the selected placeable");
        }
        if (!_clipboardIsCurrentCanvasContext(owner)) {
          throw new Error("The Journal was updated, but the Scene or selection changed before the Note could be saved.");
        }
        beforePin?.({ entry, page });
        const existingNote = noteId ? canvas.scene?.notes?.get?.(noteId) : null;
        let note = existingNote;
        if (existingNote?.entryId === entry.id && existingNote.pageId === page.id) {
          if (document2.getFlag?.(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG)) return true;
        } else if (existingNote) {
          await existingNote.update({
            x: position.x,
            y: position.y,
            text: label,
            entryId: entry.id,
            pageId: page.id
          });
        } else {
          const createdNotes = await canvas.scene.createEmbeddedDocuments("Note", [
            _clipboardCreateSceneNoteData({
              entryId: entry.id,
              pageId: page.id,
              position,
              text: label
            })
          ]);
          note = recordCreated(createdNotes[0]);
        }
        await document2.setFlag(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG, {
          entryId: entry.id,
          pageId: page.id,
          noteId: note?.id || null
        });
        const legacyModule = game?.modules?.get?.(CLIPBOARD_IMAGE_LEGACY_MODULE_ID);
        if (typeof document2?.unsetFlag === "function" && legacyModule?.active) {
          try {
            await document2.unsetFlag(CLIPBOARD_IMAGE_LEGACY_MODULE_ID, CLIPBOARD_IMAGE_TEXT_NOTE_FLAG);
          } catch (error) {
            _clipboardLog("debug", "Unable to clear the legacy note flag scope after migration.", {
              documentName: document2.documentName,
              documentId: document2.id,
              legacyModuleId: CLIPBOARD_IMAGE_LEGACY_MODULE_ID,
              error: error instanceof Error ? error.message : `${error}`
            });
          }
        }
        _clipboardLog("info", "Created or updated a placeable text note", {
          documentName: document2.documentName,
          documentId: document2.id,
          entryId: entry.id,
          pageId: page.id,
          noteId: note?.id || null,
          position
        });
        return true;
      }
      function _clipboardGetSceneNoteEntryAndPage(noteDocument) {
        const entry = noteDocument?.entryId ? game.journal?.get?.(noteDocument.entryId) : null;
        const page = noteDocument?.pageId ? entry?.pages?.get?.(noteDocument.pageId) : null;
        return { entry, page };
      }
      async function _clipboardEnsureSceneNoteTextPage(noteDocument, text, writtenPages = /* @__PURE__ */ new Map(), beforePin) {
        const name = noteDocument.text || noteDocument.name || `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${_clipboardGetTextPreview(text)}`;
        const { page } = _clipboardGetSceneNoteEntryAndPage(noteDocument);
        const target = await _clipboardWriteTextPage(noteDocument, noteDocument, text, name, writtenPages);
        if (page === target.page) return target;
        beforePin?.(target);
        if (!noteDocument.entryId) {
          await noteDocument.update({ entryId: target.entry.id, pageId: target.page.id, text: name });
        } else if (noteDocument.pageId !== target.page.id) {
          await noteDocument.update({ pageId: target.page.id });
        }
        return target;
      }
      async function _clipboardAppendTextToSceneNote(noteDocument, text, writtenPages, beforePin) {
        const { entry, page } = await _clipboardEnsureSceneNoteTextPage(noteDocument, text, writtenPages, beforePin);
        _clipboardLog("info", "Created or updated text for a selected scene note", {
          noteId: noteDocument?.id || null,
          entryId: entry.id,
          pageId: page.id
        });
        return true;
      }
      async function _clipboardCreateStandaloneTextNote(text, context) {
        const position = context.mousePos;
        if (!position) return false;
        canvas?.notes?.activate?.();
        const preview = _clipboardGetTextPreview(text);
        const { entry, page } = await _clipboardCreateTextJournalEntry(text, `${CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX}: ${preview}`);
        if (!_clipboardIsCurrentCanvasContext(context, { checkSelection: false })) {
          throw new Error("The Journal was created, but the Scene or Level changed before the Note could be saved.");
        }
        const notes = await canvas.scene.createEmbeddedDocuments("Note", [
          _clipboardCreateSceneNoteData({
            entryId: entry.id,
            pageId: page.id,
            position,
            text: preview
          })
        ]);
        recordCreated(notes);
        _clipboardLog("info", "Created standalone text note", {
          entryId: entry.id,
          pageId: page.id,
          position,
          preview
        });
        return true;
      }
      async function _clipboardCreateStandalonePdfNote(pdfData, context) {
        const position = context.mousePos;
        if (!position) return false;
        canvas?.notes?.activate?.();
        const { entry, page } = await _clipboardCreatePdfJournalEntry(pdfData);
        if (!entry || !page) throw new Error("Failed to create a PDF journal page");
        if (!_clipboardIsCurrentCanvasContext(context, { checkSelection: false })) {
          throw new Error("The Journal was created, but the Scene or Level changed before the Note could be saved.");
        }
        const notes = await canvas.scene.createEmbeddedDocuments("Note", [
          _clipboardCreatePdfSceneNoteData({
            entryId: entry.id,
            pageId: page.id,
            position,
            text: pdfData.name,
            previewSrc: pdfData.previewSrc
          })
        ]);
        recordCreated(notes);
        _clipboardLog("info", "Created standalone PDF note", {
          entryId: entry.id,
          pageId: page.id,
          position,
          external: Boolean(pdfData.external)
        });
        return {
          entry,
          page
        };
      }
      module.exports = {
        _clipboardCreateTextJournalEntry,
        _clipboardGetDocumentOwnershipLevel,
        _clipboardCreateSharedJournalOwnership,
        _clipboardMergeSharedJournalOwnership,
        _clipboardEnsureSharedJournalOwnership,
        _clipboardCreatePdfPageData,
        _clipboardGetJournalPageUuid,
        _clipboardCreatePdfJournalEntry,
        _clipboardCreatePdfSceneNoteData,
        _clipboardAppendTextToPage,
        _clipboardGetAssociatedTextNoteData,
        _clipboardEnsureAssociatedTextPage,
        _clipboardEnsurePlaceableTextNote,
        _clipboardGetSceneNoteEntryAndPage,
        _clipboardEnsureSceneNoteTextPage,
        _clipboardAppendTextToSceneNote,
        _clipboardCreateStandaloneTextNote,
        _clipboardAppendPdfPageToSceneNote,
        _clipboardAttachPlaceablePdf,
        _clipboardCreateStandalonePdfNote
      };
    }
  });

  // src/paste/helpers.js
  var require_helpers = __commonJS({
    "src/paste/helpers.js"(exports, module) {
      var {
        _clipboardGetMediaKind,
        _clipboardNormalizeMimeType,
        _clipboardGetFilenameExtension
      } = {
        ...require_media(),
        ...require_text()
      };
      function _clipboardIsBlockedDirectMediaUrlDownload(imageInput, error) {
        return Boolean(
          error?.clipboardBlockedDirectMediaUrl || imageInput?.url && _clipboardGetMediaKind({ src: imageInput.url }) && error instanceof Error && error.message.startsWith("Failed to download pasted media URL from ")
        );
      }
      function _clipboardGetBlockedDirectMediaUrlError(imageInput, error) {
        if (!_clipboardIsBlockedDirectMediaUrlDownload(imageInput, error)) return null;
        const directMediaUrlError = new Error(
          "The pasted media URL points to a host that blocks browser-side downloads, so Foundry Paste Eater cannot download and re-upload it. Upload the file locally or use a CORS-enabled host."
        );
        directMediaUrlError.clipboardBlockedDirectMediaUrl = true;
        return directMediaUrlError;
      }
      function _clipboardShouldFallbackToText(imageInput, error) {
        return Boolean(imageInput?.url && error?.clipboardOrdinaryLink);
      }
      function _clipboardDescribeAttemptedMediaContent({ blob, imageInput } = {}) {
        const candidateBlob = blob || imageInput?.blob || imageInput?.fallbackBlob || null;
        const candidateName = candidateBlob?.name || imageInput?.url || "";
        const candidateType = _clipboardNormalizeMimeType(candidateBlob?.type || "");
        const extension = _clipboardGetFilenameExtension(candidateName);
        const mediaKind = _clipboardGetMediaKind({
          blob: candidateBlob,
          filename: candidateName,
          mimeType: candidateType,
          src: imageInput?.url || null
        });
        if (mediaKind === "video") return "a video";
        if (mediaKind === "image") {
          if (candidateType === "image/gif" || extension === "gif" || extension === "apng") return "an animation";
          return "an image";
        }
        return "some content";
      }
      function _clipboardAnnotateWorkflowError(error, metadata = {}) {
        if (!(error instanceof Error)) return error;
        for (const [key, value] of Object.entries(metadata)) {
          if (value === void 0 || value === null || value === "") continue;
          if (error[key] === void 0 || error[key] === null || error[key] === "") {
            error[key] = value;
          }
        }
        return error;
      }
      module.exports = {
        _clipboardIsBlockedDirectMediaUrlDownload,
        _clipboardGetBlockedDirectMediaUrlError,
        _clipboardShouldFallbackToText,
        _clipboardDescribeAttemptedMediaContent,
        _clipboardAnnotateWorkflowError
      };
    }
  });

  // src/paste/journal-targets.js
  var require_journal_targets = __commonJS({
    "src/paste/journal-targets.js"(exports, module) {
      var { _clipboardCanUserModifyDocument, _clipboardCaptureCanvasOwner, _clipboardIsCurrentCanvasContext } = require_context();
      var { _clipboardGetAssociatedTextNoteData, _clipboardGetSceneNoteEntryAndPage } = require_notes();
      function _clipboardRequireJournalCreation() {
        const entryClass = CONFIG.JournalEntry?.documentClass || foundry.documents.JournalEntry;
        if (!game.user.isGM && !(entryClass.canUserCreate?.(game.user) ?? game.user.hasPermission?.("JOURNAL_CREATE"))) {
          throw new Error("You need permission to create a Journal entry for this paste.");
        }
      }
      function _clipboardRequireNoteCreation() {
        const noteClass = CONFIG.Note?.documentClass || foundry.documents.NoteDocument;
        if (!game.user.isGM && !(noteClass?.canUserCreate?.(game.user) ?? game.user.hasPermission?.("NOTE_CREATE"))) {
          throw new Error("You need permission to create a scene Note for this paste.");
        }
      }
      function _clipboardCheckTextDestination(document2) {
        if (document2.locked || !_clipboardCanUserModifyDocument(document2)) {
          throw new Error("Every selected Token, Tile or Note must be editable to receive pasted text.");
        }
        const isNote = document2.documentName === "Note";
        const link = isNote ? document2 : _clipboardGetAssociatedTextNoteData(document2);
        const { entry, page } = _clipboardGetSceneNoteEntryAndPage(link);
        if (link?.entryId && !entry) {
          throw new Error("A linked Journal entry is missing or inaccessible. Check the selected documents.");
        }
        if (entry && !_clipboardCanUserModifyDocument(entry)) {
          throw new Error("You need permission to update every linked Journal entry.");
        }
        if (page?.type === "text" && !_clipboardCanUserModifyDocument(page)) {
          throw new Error("You need permission to update every linked text page.");
        }
        if (!entry) _clipboardRequireJournalCreation();
        if (!isNote) {
          const pin = link?.noteId && canvas.scene.notes.get(link.noteId);
          if (!pin) _clipboardRequireNoteCreation();
          else if (pin.locked || !_clipboardCanUserModifyDocument(pin)) {
            throw new Error("Every associated scene Note must be unlocked and editable to receive pasted text.");
          }
        }
      }
      function _clipboardJournalSelectionGuard(documents, checkDocument) {
        const scene = canvas.scene;
        const owner = _clipboardCaptureCanvasOwner();
        const checks = documents.map((document2) => {
          if (!document2) throw new Error("A selected document is no longer available.");
          const link = document2.documentName === "Note" ? document2 : _clipboardGetAssociatedTextNoteData(document2);
          const { entry, page } = _clipboardGetSceneNoteEntryAndPage(link);
          const { entryId, pageId, noteId } = link || {};
          const ownership = JSON.stringify([entry?.ownership, page?.ownership]);
          const parent = document2.parent;
          const pin = noteId && scene.notes.get(noteId);
          const pinEntryId = pin?.entryId;
          const pinPageId = pin?.pageId;
          return () => {
            const current = document2.documentName === "Note" ? document2 : _clipboardGetAssociatedTextNoteData(document2);
            const destination = _clipboardGetSceneNoteEntryAndPage(current);
            if (current?.entryId !== entryId || current?.pageId !== pageId || current?.noteId !== noteId || destination.entry !== entry || destination.page !== page || JSON.stringify([entry?.ownership, page?.ownership]) !== ownership || noteId && scene.notes.get(noteId) !== pin || pin?.entryId !== pinEntryId || pin?.pageId !== pinPageId || document2.parent !== parent || parent && parent !== scene || scene.getEmbeddedDocument && scene.getEmbeddedDocument(document2.documentName, document2.id) !== document2) {
              throw new Error("A selected document or its Journal destination changed during paste.");
            }
            checkDocument(document2);
          };
        });
        return (index) => {
          if (!_clipboardIsCurrentCanvasContext(owner)) {
            throw new Error("The active Scene, Level or selection changed during paste.");
          }
          if (index === void 0) checks.forEach((check) => check());
          else checks[index]();
        };
      }
      async function _clipboardApplyJournalSelection(documents, guard, write, { uploaded = false, beforeWrite } = {}) {
        const writtenPages = /* @__PURE__ */ new Map();
        let completed = 0;
        try {
          beforeWrite?.();
          for (const document2 of documents) {
            guard(completed);
            const beforePin = ({ entry, page }) => {
              guard(completed);
              if (game.journal.get(entry.id) !== entry || entry.pages.get(page.id) !== page) {
                throw new Error("The Journal page changed before the Note could be saved.");
              }
            };
            await write(document2, writtenPages, beforePin);
            completed++;
          }
          return true;
        } catch (cause) {
          const file = uploaded ? " The PDF was uploaded." : "";
          const pages = writtenPages.size === 1 ? "1 Journal page" : `${writtenPages.size} Journal pages`;
          const progress = `${pages} written. ${completed} of ${documents.length} selected targets completed.`;
          throw new Error(`Paste stopped at target ${completed + 1}.${file} ${progress} Check the selection before retrying.`, { cause });
        }
      }
      module.exports = {
        _clipboardJournalSelectionGuard,
        _clipboardApplyJournalSelection,
        _clipboardRequireJournalCreation,
        _clipboardRequireNoteCreation,
        _clipboardCheckTextDestination
      };
    }
  });

  // src/paste/text-workflows.js
  var require_text_workflows = __commonJS({
    "src/paste/text-workflows.js"(exports, module) {
      var {
        _clipboardDescribePasteContext,
        _clipboardDescribeReplacementTarget,
        _clipboardLog
      } = require_diagnostics();
      var { _clipboardNormalizePastedText } = require_text();
      var { _clipboardResolvePasteContext, _clipboardCanPasteToContext } = require_context();
      var { _clipboardCanUseCanvasText } = require_settings();
      var {
        _clipboardEnsurePlaceableTextNote,
        _clipboardCreateStandaloneTextNote,
        _clipboardAppendTextToSceneNote
      } = require_notes();
      var { _clipboardAnnotateWorkflowError } = require_helpers();
      var {
        _clipboardApplyJournalSelection,
        _clipboardJournalSelectionGuard,
        _clipboardCheckTextDestination,
        _clipboardRequireJournalCreation,
        _clipboardRequireNoteCreation
      } = require_journal_targets();
      function _clipboardResolveTextPasteContext(context) {
        const target = context.replacementTarget;
        if (!target?.selectedDocuments) return context;
        return {
          ...context,
          replacementTarget: {
            ...target,
            documents: target.selectedDocuments,
            blocked: target.selectedDocuments.length !== target.requestedCount
          }
        };
      }
      function _clipboardCanPasteTextToContext(context) {
        return Boolean(canvas?.ready && canvas.scene && _clipboardCanUseCanvasText() && !context.replacementTarget?.blocked && _clipboardCanPasteToContext(context, { requireCreateStrategy: false }));
      }
      async function _clipboardHandleTextInput(textInput, options = {}) {
        const text = _clipboardNormalizePastedText(textInput?.text);
        if (!text) return false;
        if (!canvas?.ready || !canvas.scene) return false;
        const context = _clipboardResolveTextPasteContext(options.context || _clipboardResolvePasteContext(options.contextOptions));
        _clipboardLog("debug", "Handling pasted text", {
          textLength: text.length,
          context: _clipboardDescribePasteContext(context)
        });
        if (!_clipboardCanPasteTextToContext(context)) {
          _clipboardLog("info", "Skipping pasted text because the current context is not eligible", {
            context: _clipboardDescribePasteContext(context)
          });
          return false;
        }
        try {
          if (context.replacementTarget?.documents?.length) {
            _clipboardLog("info", "Applying pasted text to controlled placeables", {
              replacementTarget: _clipboardDescribeReplacementTarget(context.replacementTarget),
              textLength: text.length
            });
            const { documents } = context.replacementTarget;
            const guard = _clipboardJournalSelectionGuard(documents, _clipboardCheckTextDestination);
            guard();
            return await _clipboardApplyJournalSelection(documents, guard, (document2, writtenPages, beforePin) => {
              return document2.documentName === "Note" ? _clipboardAppendTextToSceneNote(document2, text, writtenPages, beforePin) : _clipboardEnsurePlaceableTextNote(document2, text, context.mousePos, writtenPages, beforePin);
            });
          }
          _clipboardLog("info", "Creating a standalone text note from pasted text", {
            textLength: text.length,
            mousePos: context.mousePos
          });
          _clipboardRequireJournalCreation();
          _clipboardRequireNoteCreation();
          return await _clipboardCreateStandaloneTextNote(text, context);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: "text"
          });
        }
      }
      module.exports = {
        _clipboardResolveTextPasteContext,
        _clipboardCanPasteTextToContext,
        _clipboardHandleTextInput
      };
    }
  });

  // src/paste/token-modes.js
  var require_token_modes = __commonJS({
    "src/paste/token-modes.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
      } = require_constants();
      var { _clipboardGetTokenActorArtEligibility } = require_context();
      var { _clipboardGetSelectedTokenPasteMode } = require_settings();
      function _clipboardGetDefaultTokenReplacementBehavior() {
        return {
          mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
          uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
          eligibility: null
        };
      }
      function _clipboardDescribeTokenArtScope(eligibility, actorOnly = false) {
        if (!eligibility?.eligible) return "";
        const selected = eligibility.documents.length;
        const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
        const here = eligibility.byScene.get(eligibility.currentScene).size - selected;
        let elsewhere = 0;
        for (const [scene, tokens] of eligibility.byScene) {
          if (scene !== eligibility.currentScene) elsewhere += tokens.size;
        }
        const otherScenes = elsewhere ? ` and <strong>${count(elsewhere, "linked Token")}</strong> on other scenes` : "";
        if (actorOnly) {
          return `<p>Update the portrait and prototype for ${count(eligibility.actors.length, "Actor")}, plus
      ${count(selected, "selected Token")} and ${count(here, "additional linked Token")} on this scene${otherScenes}.</p>`;
        }
        return `
    <p><strong>Scene token only</strong> changes ${count(selected, "selected Token")} on this scene.</p>
    <p><strong>Actor portrait + linked token art</strong> also changes the portrait and prototype for
      ${count(eligibility.actors.length, "Actor")}.</p>
    <p>The Actor choice updates <strong>${count(here, "additional linked Token")}</strong> on this scene${otherScenes}.</p>
  `;
      }
      function _clipboardPromptSelectedTokenPasteMode(eligibility, frame) {
        if (frame) {
          return frame.choose({
            title: "Replace Selected Token Art",
            scope: _clipboardDescribeTokenArtScope(eligibility),
            choices: { sceneOnly: "Scene token only", actorArt: "Actor portrait + linked token art" },
            selected: "sceneOnly"
          }).then((key) => key === "actorArt" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART : key === "sceneOnly" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY : null);
        }
        return new Promise((resolve) => {
          let settled = false;
          const settle = (mode) => {
            document.querySelector(".game")?.focus?.({ preventScroll: true });
            if (settled) return;
            settled = true;
            resolve(mode);
          };
          const dialog = new globalThis.Dialog({
            title: "Replace Selected Token Art",
            content: _clipboardDescribeTokenArtScope(eligibility),
            buttons: {
              sceneOnly: {
                label: "Scene token only",
                callback: () => settle(CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY)
              },
              actorArt: {
                label: "Actor portrait + linked token art",
                callback: () => settle(CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART)
              },
              cancel: { label: "Cancel", callback: () => settle(null) }
            },
            default: "sceneOnly",
            close: () => settle(null)
          }, {
            classes: ["foundry-paste-eater-token-mode-dialog"],
            width: 760
          });
          dialog.render(true);
        });
      }
      async function _clipboardResolveTokenReplacementBehavior(context, mediaKind, frame) {
        if (context?.replacementTarget?.documentName !== "Token" || !context?.replacementTarget?.documents?.length) {
          return _clipboardGetDefaultTokenReplacementBehavior();
        }
        if (mediaKind !== "image") {
          return _clipboardGetDefaultTokenReplacementBehavior();
        }
        const configuredMode = context.pasteAction === "local" ? CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY : context.pasteAction === "ask" ? "prompt" : _clipboardGetSelectedTokenPasteMode();
        if (configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY) {
          return _clipboardGetDefaultTokenReplacementBehavior();
        }
        const eligibility = _clipboardGetTokenActorArtEligibility(context.replacementTarget, { mediaKind });
        if (configuredMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
          if (!eligibility.eligible) {
            throw new Error(eligibility.reason || "Actor portrait + linked token art is unavailable for the current token selection.");
          }
          return {
            mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
            uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
            eligibility
          };
        }
        if (!eligibility.eligible) {
          return {
            ..._clipboardGetDefaultTokenReplacementBehavior(),
            eligibility
          };
        }
        const selectedMode = await _clipboardPromptSelectedTokenPasteMode(eligibility, frame);
        if (!selectedMode) return null;
        if (selectedMode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
          return {
            mode: CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
            uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
            eligibility
          };
        }
        return {
          ..._clipboardGetDefaultTokenReplacementBehavior(),
          eligibility
        };
      }
      module.exports = {
        _clipboardDescribeTokenArtScope,
        _clipboardGetDefaultTokenReplacementBehavior,
        _clipboardPromptSelectedTokenPasteMode,
        _clipboardResolveTokenReplacementBehavior
      };
    }
  });

  // src/ui/image-framing.js
  var require_image_framing = __commonJS({
    "src/ui/image-framing.js"(exports, module) {
      var { _clipboardGetMimeTypeFromFilename } = require_media();
      var { _clipboardEscapeHtml } = require_text();
      var { shouldFrame, skipFraming, resumeFraming } = require_paste_rules();
      var { markDerivative } = require_artifacts();
      var { bounded, check, checkDimensions, limits } = require_budgets();
      var { canonicalType, readBytes, verifyLocalFile } = require_media_response();
      var { orientedBitmap } = require_optimize();
      var { rasterHeader } = require_preflight();
      var { withDialogFocus } = require_dialog_focus();
      var names = { token: "Token art", portrait: "Actor portrait", avatar: "user avatar", combatant: "Combatant portrait" };
      function startBatch(destination) {
        skipFraming(destination);
        const tray = document.querySelector(".pe-frame-batches") || document.createElement("div");
        tray.className = "pe-frame-batches";
        if (tray.querySelector('[data-resume="' + destination + '"]')) return;
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.resume = destination;
        button.textContent = "Resume framing \xB7 " + names[destination];
        button.onclick = () => {
          resumeFraming(destination);
          button.remove();
          if (!tray.childElementCount) tray.remove();
        };
        tray.append(button);
        if (!tray.isConnected) document.body.append(tray);
      }
      function frameDestination({ document: doc, fieldName, prototypeActor }) {
        if (doc?.documentName === "Actor" && fieldName === "img") return "portrait";
        if (doc?.documentName === "User" && fieldName === "avatar") return "avatar";
        if (["Combatant", "CombatantGroup"].includes(doc?.documentName) && fieldName === "img") return "combatant";
        if ((doc?.documentName === "Token" || prototypeActor?.documentName === "Actor") && /^(prototypeToken\.)?(texture\.src|ring\.subject\.texture)$/.test(fieldName)) return "token";
        return null;
      }
      function asksForFrame(file, destination) {
        const type = canonicalType(file.type) || _clipboardGetMimeTypeFromFilename(file.name);
        return destination && shouldFrame(destination) && /^image\/(png|apng|jpeg|gif|webp|bmp|avif|tiff|x-icon)$/.test(type);
      }
      async function stillImage(file) {
        const verified = await verifyLocalFile(file);
        const type = canonicalType(verified.type);
        if (!["image/png", "image/apng", "image/gif", "image/webp", "image/x-icon"].includes(type)) return verified;
        const all = type === "image/gif" || type === "image/webp";
        const header = all ? verified : verified.slice(0, 1024 * 1024);
        check(header.size, limits().memory, "working memory bytes");
        const [, , frames = 1] = rasterHeader(await bounded(() => readBytes(header)), type);
        return frames === 1 ? verified : null;
      }
      function frameBounds(source, cx, cy, width, height) {
        const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(v)));
        width = clamp(width, 1, source.width);
        height = clamp(height, 1, source.height);
        return {
          x: clamp(cx - width / 2, 0, source.width - width),
          y: clamp(cy - height / 2, 0, source.height - height),
          width,
          height
        };
      }
      async function crop(source, { x, y, width, height }) {
        checkDimensions(width, height);
        check(source.width * source.height * 4 + width * height * 8, limits().memory, "image working memory bytes");
        const output = document.createElement("canvas");
        output.width = width;
        output.height = height;
        try {
          output.getContext("2d").drawImage(source, x, y, width, height, 0, 0, width, height);
          const png = await bounded(() => new Promise((resolve) => output.toBlob(resolve, "image/png")));
          if (!png?.size || png.type !== "image/png") throw new Error("PNG encoding failed.");
          const file = new File([png], "pasted_crop.png", { type: png.type });
          return markDerivative(await verifyLocalFile(file));
        } finally {
          output.width = 0;
        }
      }
      async function createEditor(file, destination, doc) {
        const source = await bounded(async (signal) => {
          const bitmap = await orientedBitmap(file, canonicalType(file.type), signal);
          if (signal.aborted) bitmap.close();
          signal.throwIfAborted();
          return bitmap;
        });
        try {
          checkDimensions(source.width, source.height);
          return controls(file, source, destination, doc);
        } catch (error) {
          source.close();
          throw error;
        }
      }
      function controls(file, source, destination, doc) {
        const element = doc.createElement("section");
        element.className = "pe-frame-editor";
        element.innerHTML = `
    <div class="pe-frame-stage">
      <canvas tabindex="0" aria-label="Move the frame by dragging or using arrow keys"></canvas>
      <div class="pe-frame-preview"><canvas aria-label="Preview with circular guide"></canvas></div>
    </div>
    <div class="pe-frame-tools">
      <select data-frame-shape aria-label="Frame shape"><option value="square">Square</option><option value="free">Free</option></select>
      <label>Zoom <input data-frame-zoom type="range" min="1" max="8" step=".05" value="1"></label>
      <button type="button" data-frame-reset>Reset</button>
    </div>
    <div class="pe-frame-size">
      <label>Width <input type="range" min="1" max="100" value="100"></label>
      <label>Height <input type="range" min="1" max="100" value="100"></label>
    </div>
    <output></output>
    <small>Drag or use arrow keys to move. The circle is a guide only.</small>
    <label><input type="checkbox" data-frame-skip> Use full image for <span></span> until reload</label>
    <div role="alert"></div>`;
        const [stage, preview] = element.querySelectorAll("canvas");
        const shape = element.querySelector("select");
        const size = element.querySelector(".pe-frame-size");
        const [zoom, wide, high, skip] = element.querySelectorAll("input");
        element.querySelector("span").textContent = names[destination];
        const { width, height } = source;
        const scale = Math.min(500 / width, 260 / height);
        stage.width = Math.max(1, Math.round(width * scale));
        stage.height = Math.max(1, Math.round(height * scale));
        const sx = stage.width / width;
        const sy = stage.height / height;
        const ctx = stage.getContext("2d");
        const result = preview.getContext("2d");
        let frame;
        function paint(cx, cy) {
          const square = shape.value === "square";
          size.hidden = square;
          const w = square ? Math.min(width, height) : width * wide.valueAsNumber / 100;
          const h = square ? w : height * high.valueAsNumber / 100;
          frame = frameBounds(source, cx, cy, w / zoom.valueAsNumber, h / zoom.valueAsNumber);
          const { x, y, width: fw, height: fh } = frame;
          ctx.clearRect(0, 0, stage.width, stage.height);
          ctx.drawImage(source, 0, 0, stage.width, stage.height);
          ctx.fillStyle = "#000a";
          ctx.fillRect(0, 0, stage.width, stage.height);
          ctx.clearRect(x * sx, y * sy, fw * sx, fh * sy);
          ctx.drawImage(source, x, y, fw, fh, x * sx, y * sy, fw * sx, fh * sy);
          ctx.strokeStyle = "#ffcd7c";
          ctx.lineWidth = 2;
          ctx.strokeRect(x * sx, y * sy, fw * sx, fh * sy);
          const ratio = 160 / Math.max(fw, fh);
          preview.width = Math.max(1, Math.round(fw * ratio));
          preview.height = Math.max(1, Math.round(fh * ratio));
          result.drawImage(source, x, y, fw, fh, 0, 0, preview.width, preview.height);
          element.querySelector("output").textContent = `Crop ${fw} \xD7 ${fh} px \xB7 Full image ${width} \xD7 ${height} px`;
        }
        function reset() {
          shape.value = destination === "portrait" ? "free" : "square";
          zoom.value = "1";
          wide.value = high.value = "100";
          paint(width / 2, height / 2);
        }
        function move(dx, dy) {
          paint(frame.x + frame.width / 2 + dx, frame.y + frame.height / 2 + dy);
        }
        element.querySelector("button").onclick = reset;
        for (const control of [shape, zoom, wide, high]) control.oninput = () => move(0, 0);
        stage.onkeydown = (event) => {
          const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
          if (!delta) return;
          event.preventDefault();
          event.stopPropagation();
          const step = event.shiftKey ? 10 : 1;
          move(delta[0] * step, delta[1] * step);
        };
        let drag;
        const point = (event) => {
          const rect = stage.getBoundingClientRect();
          return { x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height };
        };
        stage.onpointerdown = (event) => {
          if (!event.isPrimary || event.button !== 0) return;
          stage.setPointerCapture(event.pointerId);
          const { x, y } = point(event);
          if (x < frame.x || y < frame.y || x > frame.x + frame.width || y > frame.y + frame.height) paint(x, y);
          drag = { dx: frame.x + frame.width / 2 - x, dy: frame.y + frame.height / 2 - y };
        };
        stage.onpointermove = (event) => {
          if (!drag || !stage.hasPointerCapture(event.pointerId)) return;
          const { x, y } = point(event);
          paint(x + drag.dx, y + drag.dy);
        };
        stage.onlostpointercapture = () => {
          drag = null;
        };
        reset();
        return {
          element,
          async apply(useCrop) {
            try {
              const value = useCrop ? await crop(source, frame) : file;
              if (skip.checked && element.closest("dialog")?.open) startBatch(destination);
              return value;
            } catch (error) {
              element.querySelector('[role="alert"]').textContent = error.clipboardBudget ? error.message : "Could not crop this image. Adjust the frame and try again, use the full image or cancel.";
              return null;
            }
          },
          dispose() {
            source.close();
            stage.width = preview.width = 0;
            element.remove();
          }
        };
      }
      async function review(editor, { title, description, scope, choices, selected, confirm }) {
        const doc = editor.element.ownerDocument;
        const focus = doc.activeElement;
        const dialog = doc.createElement("dialog");
        dialog.className = "pe-frame-dialog";
        dialog.setAttribute("aria-label", title);
        dialog.innerHTML = `<h2></h2><div></div>
    <label>Apply to <select data-frame-choice></select></label>
    <label><input type="checkbox" data-frame-confirm> <span></span></label>
    <footer><button type="button" data-frame-action="cancel">Cancel</button>
      <button type="button" data-frame-action="full">Use full image</button>
      <button type="button" data-frame-action="crop">Apply crop</button></footer>`;
        dialog.querySelector("h2").textContent = title;
        const info = dialog.querySelector("div");
        if (scope) info.innerHTML = scope;
        else info.textContent = description || "";
        const select = dialog.querySelector("select");
        if (choices) {
          for (const [key, label] of Object.entries(choices)) {
            const option = doc.createElement("option");
            option.value = key;
            option.textContent = label;
            select.append(option);
          }
          select.value = selected;
        } else select.parentElement.remove();
        const consent = dialog.querySelector("input");
        const [cancel, full, apply] = dialog.querySelectorAll("button");
        if (confirm) {
          dialog.querySelector("span").textContent = confirm;
          consent.onchange = () => {
            apply.disabled = full.disabled = !consent.checked;
          };
          apply.disabled = full.disabled = true;
        } else consent.parentElement.remove();
        dialog.querySelector("footer").before(editor.element);
        let decision = null;
        cancel.onclick = () => dialog.close();
        dialog.addEventListener("keydown", (event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          dialog.close();
        });
        full.onclick = apply.onclick = async (event) => {
          if (!dialog.open || confirm && !consent.checked) return;
          const choice = select.value;
          apply.disabled = full.disabled = select.disabled = consent.disabled = editor.element.inert = true;
          const file = await editor.apply(event.currentTarget === apply);
          if (!dialog.open) return;
          if (!file) {
            apply.disabled = full.disabled = select.disabled = consent.disabled = editor.element.inert = false;
            return;
          }
          decision = { file, choice };
          dialog.close();
        };
        doc.body.append(dialog);
        const win = doc.defaultView;
        let dismiss;
        try {
          const closed = new Promise((resolve) => {
            dismiss = () => {
              decision = null;
              resolve();
            };
            win?.addEventListener("pagehide", dismiss, { once: true });
            dialog.addEventListener("close", resolve, { once: true });
          });
          dialog.showModal();
          (confirm ? consent : full).focus({ preventScroll: true });
          await closed;
          return decision;
        } finally {
          win?.removeEventListener("pagehide", dismiss);
          dialog.remove();
          editor.dispose();
          if (focus?.isConnected && doc.activeElement === doc.body) focus.focus({ preventScroll: true });
        }
      }
      async function canvasFrame(file) {
        const still = await stillImage(file);
        if (!still) return null;
        return {
          async choose(options) {
            const editor = await createEditor(still, "token", document);
            const result = await review(editor, options);
            this.file = result?.file;
            return result?.choice;
          }
        };
      }
      async function draftFrame(file, destination, doc) {
        const still = await stillImage(file);
        if (!still) return null;
        const editor = await createEditor(still, destination, doc);
        const crop2 = doc.createElement("button");
        crop2.type = "button";
        crop2.textContent = "Apply crop";
        crop2.dataset.frameAction = "crop";
        let restore;
        return {
          ...editor,
          crop: crop2,
          mount(full, cancel, submit) {
            const label = full.textContent;
            full.closest("footer").before(editor.element);
            full.after(crop2);
            full.textContent = "Use full image";
            cancel.dataset.frameAction = "cancel";
            full.dataset.frameAction = "full";
            crop2.addEventListener("click", submit);
            restore = () => {
              crop2.remove();
              full.textContent = label;
              delete full.dataset.frameAction;
              delete cancel.dataset.frameAction;
            };
          },
          dispose() {
            editor.dispose();
            restore?.();
          }
        };
      }
      async function frameImage(file, destination, { original = file, doc = document, confirm, description } = {}) {
        const still = asksForFrame(original, destination) && await stillImage(file);
        if (still) {
          const editor = await createEditor(still, destination, doc);
          const result = await review(editor, { title: "Frame " + names[destination], description, confirm });
          return result?.file ?? null;
        }
        if (confirm && await withDialogFocus((render) => foundry.applications.api.DialogV2.confirm({
          render,
          window: { title: "Replace artwork now?" },
          content: "<p>" + _clipboardEscapeHtml(confirm) + "</p>",
          yes: { label: "Replace image" },
          no: { label: "Cancel", default: true },
          rejectClose: false
        }), doc.activeElement) !== true) return null;
        return file;
      }
      module.exports = { frameDestination, asksForFrame, canvasFrame, draftFrame, frameImage, frameBounds };
    }
  });

  // src/paste/canvas-media.js
  var require_canvas_media = __commonJS({
    "src/paste/canvas-media.js"(exports, module) {
      var { recordCreated, recordCreationKind } = require_created_documents();
      var { prepareVisualFile } = require_svg2();
      var {
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
        CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART
      } = require_constants();
      var {
        _clipboardDescribeImageInput,
        _clipboardDescribePasteContext,
        _clipboardDescribeReplacementTarget,
        _clipboardDescribeDestinationForLog,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardGetMediaKind,
        _clipboardIsGifMedia,
        _clipboardNormalizePastedText,
        _clipboardLoadMediaDimensions,
        _clipboardGetPreferredMediaDimensions,
        _clipboardConvertGifToStaticPng
      } = {
        ...require_media(),
        ...require_text()
      };
      var {
        _clipboardGetUploadDestination,
        _clipboardHasCoreFileUploadPermissions,
        _clipboardWrapStoragePermissionError,
        _clipboardCreateFolderIfMissing,
        _clipboardResolveImageInputBlob,
        _clipboardUploadBlob,
        _clipboardCreateFreshMediaPath
      } = require_storage();
      var {
        _clipboardResolvePasteContext,
        _clipboardCanPasteToContext,
        _clipboardCanReplaceDocument,
        _clipboardCanCreateDocument,
        _clipboardGetActorDocumentClass,
        _clipboardGetReplacementTarget,
        _clipboardGetTokenActorArtEligibility,
        _clipboardRecheckTokenActorArtScope,
        _clipboardIsCurrentCanvasContext,
        _clipboardLevelData,
        _clipboardPrepareCreateLayer,
        _clipboardResolvePastedTokenCreationChoice,
        _clipboardReplaceControlledMedia
      } = require_context();
      var { _clipboardCanUseCanvasMedia, _clipboardGetSelectedTokenPasteMode } = require_settings();
      var { _clipboardHandleTextInput } = require_text_workflows();
      var {
        _clipboardShouldFallbackToText,
        _clipboardGetBlockedDirectMediaUrlError,
        _clipboardIsBlockedDirectMediaUrlDownload,
        _clipboardDescribeAttemptedMediaContent,
        _clipboardAnnotateWorkflowError
      } = require_helpers();
      var { _clipboardResolveTokenReplacementBehavior, _clipboardDescribeTokenArtScope } = require_token_modes();
      function _clipboardAssertCompatibleMedia(target, mediaKind) {
        if (target?.documentName === "Note" && mediaKind === "video") {
          throw new Error("Selected note targets do not support pasted video media. Paste an image for the icon instead.");
        }
      }
      function _clipboardCanStartCanvasMedia(context, mediaKind, { beforeDecision = true } = {}) {
        if (!canvas?.ready || !canvas.scene || !_clipboardCanUseCanvasMedia() || !_clipboardCanPasteToContext(context)) return false;
        const target = context.replacementTarget;
        _clipboardAssertCompatibleMedia(target, mediaKind);
        if (target) {
          const { documentName, documents, requestedCount = documents.length } = target;
          const scene = canvas.scene;
          if (requestedCount !== documents.length || documents.some(
            (doc) => !_clipboardCanReplaceDocument(documentName, doc) || scene.getEmbeddedDocument && scene.getEmbeddedDocument(documentName, doc.id) !== doc
          )) {
            throw new Error(`A selected ${documentName} is missing, locked or no longer editable. Check the selection and try again.`);
          }
          if (beforeDecision && !["local", "ask"].includes(context.pasteAction) && documentName === "Token" && mediaKind === "image" && _clipboardGetSelectedTokenPasteMode() === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART) {
            const eligibility = _clipboardGetTokenActorArtEligibility(target, { mediaKind });
            if (!eligibility.eligible) throw new Error(eligibility.reason);
          }
        } else if (!_clipboardCanCreateDocument(context.createDocumentName)) {
          return false;
        }
        if (!_clipboardHasCoreFileUploadPermissions()) {
          throw _clipboardWrapStoragePermissionError(new Error("Upload permission denied"), _clipboardGetUploadDestination(), "upload media");
        }
        return true;
      }
      function _clipboardCheckCanvasDecision(context, mediaKind, creationChoice, replacementBehavior) {
        const target = context.replacementTarget;
        if (!_clipboardCanStartCanvasMedia(context, mediaKind, { beforeDecision: false })) {
          throw new Error("The target, access or selection changed. Check the canvas and try again.");
        }
        if (creationChoice?.createBackingActor && _clipboardGetActorDocumentClass()?.canUserCreate?.(game.user) === false) {
          throw new Error("You do not have permission to create a backing Actor. Choose a scene-only Token.");
        }
        if (creationChoice || replacementBehavior.eligibility?.eligible) {
          const current = _clipboardGetReplacementTarget();
          if (current?.documentName !== target?.documentName || current?.requestedCount !== target?.requestedCount || current?.documents.length !== target?.documents.length || current?.documents.some((doc) => !target.documents.includes(doc))) {
            throw new Error("The Token selection changed. Check the selection and paste again.");
          }
        }
        if (replacementBehavior.eligibility?.eligible) {
          _clipboardRecheckTokenActorArtScope(target, replacementBehavior.eligibility);
        }
      }
      async function _clipboardNormalizeCanvasBlob(blob) {
        if (!_clipboardIsGifMedia({ blob, filename: blob?.name, mimeType: blob?.type })) return blob;
        return _clipboardConvertGifToStaticPng(blob);
      }
      async function _clipboardApplyPasteResult(path, context, preferredDimensions = null, options = {}) {
        if (!_clipboardIsCurrentCanvasContext(context, { checkSelection: Boolean(context.replacementTarget), allowPinned: true })) return false;
        const mediaKind = _clipboardGetMediaKind({ src: path }) || "image";
        _clipboardAssertCompatibleMedia(context.replacementTarget, mediaKind);
        if (await _clipboardReplaceControlledMedia(path, context.replacementTarget, mediaKind, options.replacementBehavior)) {
          _clipboardLog("info", "Applied pasted media by replacing controlled documents", {
            path,
            mediaKind,
            replacementTarget: _clipboardDescribeReplacementTarget(context.replacementTarget),
            replacementMode: options.replacementBehavior?.mode || CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY
          });
          return true;
        }
        const { width: imgWidth, height: imgHeight } = preferredDimensions || await _clipboardLoadMediaDimensions(path);
        if (!_clipboardIsCurrentCanvasContext(context, { checkSelection: false })) return false;
        const createData = await context.createStrategy.createData({
          path,
          imgWidth,
          imgHeight,
          mediaKind,
          mousePos: context.mousePos,
          creationChoice: options.creationChoice
        });
        if (!createData || !_clipboardIsCurrentCanvasContext(context, { checkSelection: false })) return false;
        const documentName = context.createStrategy.documentName;
        const created = await canvas.scene.createEmbeddedDocuments(documentName, createData.map((data) => ({
          ...data,
          ..._clipboardLevelData(documentName)
        })));
        recordCreated(created);
        _clipboardLog("info", "Applied pasted media by creating new documents", {
          path,
          mediaKind,
          documentName: context.createStrategy.documentName,
          createCount: createData.length,
          mousePos: context.mousePos
        });
        return true;
      }
      async function _clipboardPasteBlob(blob, targetFolder, { contextOptions = {}, context = null, replacementBehavior = null, framed } = {}) {
        if (!canvas?.ready || !canvas.scene) return false;
        if (!_clipboardCanUseCanvasMedia()) return false;
        const resolvedContext = context || _clipboardResolvePasteContext(contextOptions);
        const mediaKind = _clipboardGetMediaKind({ blob, filename: blob?.name }) || "image";
        if (!_clipboardCanStartCanvasMedia(resolvedContext, mediaKind)) return false;
        const type = resolvedContext.replacementTarget?.documentName || resolvedContext.createStrategy?.documentName;
        const { asksForFrame, canvasFrame } = require_image_framing();
        const frame = !framed && type === "Token" && mediaKind === "image" && asksForFrame(blob, "token") ? await canvasFrame(blob) : null;
        const resolvedReplacementBehavior = replacementBehavior || await _clipboardResolveTokenReplacementBehavior(resolvedContext, mediaKind, frame);
        if (!resolvedReplacementBehavior) return false;
        const destination = targetFolder || _clipboardGetUploadDestination({
          uploadContext: resolvedReplacementBehavior.uploadContext
        });
        _clipboardLog("debug", "Resolved canvas paste context", {
          context: _clipboardDescribePasteContext(resolvedContext),
          destination: _clipboardDescribeDestinationForLog(destination),
          blob: _clipboardDescribeImageInput({ blob }),
          replacementMode: resolvedReplacementBehavior.mode
        });
        let creationChoice;
        if (!resolvedContext.replacementTarget && resolvedContext.createStrategy?.documentName === "Token") {
          creationChoice = await _clipboardResolvePastedTokenCreationChoice(frame);
          if (!creationChoice) return false;
        }
        const checkDecision = () => _clipboardCheckCanvasDecision(resolvedContext, mediaKind, creationChoice, resolvedReplacementBehavior);
        checkDecision();
        const original = blob;
        if (frame && !frame.file) {
          const count = resolvedContext.replacementTarget?.documents.length;
          const actorArt = resolvedReplacementBehavior.mode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART;
          await frame.choose({
            title: creationChoice ? "Create New Token" : actorArt ? "Replace Actor and Linked Token Art" : "Replace Scene Token Art",
            scope: actorArt && _clipboardDescribeTokenArtScope(resolvedReplacementBehavior.eligibility, true),
            description: creationChoice ? creationChoice.createBackingActor ? "Use this image for the new Token and its linked Actor." : "Use this image for the new scene-only Token." : `Change only ${count} Token${count === 1 ? "" : "s"} on this scene.`
          });
          if (!frame.file) return false;
          checkDecision();
        }
        blob = frame?.file || await prepareVisualFile(framed || blob);
        if (!blob) return false;
        const field = type === "Token" ? "token" : type === "Note" ? "icon" : "tile";
        const sharedPortrait = field === "token" && mediaKind === "image" && (creationChoice?.createBackingActor || resolvedReplacementBehavior.mode === CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART);
        const normalizedBlob = await require_upload_policy().prepareUpload(
          await _clipboardNormalizeCanvasBlob(blob),
          destination,
          { field, original, also: sharedPortrait ? "portrait" : null }
        );
        const preferredDimensions = await _clipboardGetPreferredMediaDimensions(normalizedBlob);
        checkDecision();
        require_budgets().checkOutput(normalizedBlob);
        if (!targetFolder) await _clipboardCreateFolderIfMissing(destination);
        checkDecision();
        const uploadPath = await _clipboardUploadBlob(normalizedBlob, destination);
        checkDecision();
        recordCreationKind(mediaKind);
        _clipboardPrepareCreateLayer(resolvedContext);
        return _clipboardApplyPasteResult(_clipboardCreateFreshMediaPath(uploadPath), resolvedContext, preferredDimensions, {
          replacementBehavior: resolvedReplacementBehavior,
          creationChoice
        });
      }
      async function _clipboardPasteMediaPath(path, contextOptions = {}) {
        if (!canvas?.ready || !canvas.scene) return false;
        if (!_clipboardCanUseCanvasMedia()) return false;
        const context = _clipboardResolvePasteContext(contextOptions);
        _clipboardLog("debug", "Resolved direct media URL paste context", {
          context: _clipboardDescribePasteContext(context),
          path,
          mediaKind: _clipboardGetMediaKind({ src: path }) || null
        });
        if (!_clipboardCanPasteToContext(context)) {
          _clipboardLog("info", "Skipping direct media URL paste because the current context is not eligible", {
            context: _clipboardDescribePasteContext(context),
            path
          });
          return false;
        }
        _clipboardPrepareCreateLayer(context);
        return _clipboardApplyPasteResult(path, context);
      }
      async function _clipboardHandleImageBlob(blob, options = {}) {
        if (!blob) return false;
        try {
          return await _clipboardPasteBlob(blob, null, options);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardMediaTargetFailure: true,
            clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ blob })
          });
        }
      }
      async function _clipboardHandleImageInput(imageInput, options = {}) {
        if (!imageInput || !canvas?.ready || !canvas.scene) return false;
        _clipboardLog("debug", "Handling media input", {
          imageInput: _clipboardDescribeImageInput(imageInput)
        });
        const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
        const mediaKind = _clipboardGetMediaKind({ blob: imageInput?.blob, filename: imageInput?.blob?.name, src: imageInput?.url });
        try {
          if (!_clipboardCanStartCanvasMedia(context, mediaKind)) return false;
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardMediaTargetFailure: true,
            clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ imageInput })
          });
        }
        let blob;
        try {
          blob = await _clipboardResolveImageInputBlob(imageInput);
        } catch (error) {
          const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
          if (!directMediaUrlFailure) throw error;
          if (imageInput?.fallbackBlob) {
            _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for canvas handling", {
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
            blob = imageInput.fallbackBlob;
          } else {
            _clipboardLog("warn", "Direct media URL cannot be used on the canvas after download failed", {
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
            throw _clipboardAnnotateWorkflowError(directMediaUrlFailure, {
              clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ imageInput })
            });
          }
        }
        if (!blob) return false;
        if (imageInput.actionForBlob) {
          context.pasteAction = imageInput.actionForBlob(blob);
          if (context.pasteAction === "native") return false;
        }
        return _clipboardHandleImageBlob(blob, { ...options, context });
      }
      async function _clipboardHandleImageInputWithTextFallback(imageInput, options = {}) {
        try {
          return await _clipboardHandleImageInput(imageInput, options);
        } catch (error) {
          if (error?.clipboardMediaTargetFailure || !_clipboardShouldFallbackToText(imageInput, error)) throw error;
          const fallbackText = _clipboardNormalizePastedText(imageInput?.text || imageInput?.url || "");
          if (!fallbackText) throw error;
          _clipboardLog("info", "Falling back to pasted text after media handling failed.", {
            imageInput: _clipboardDescribeImageInput(imageInput),
            error: _clipboardSerializeError(error)
          });
          if (options.context?.pasteAction) {
            const { pasteTarget, explainPasteRule } = require_paste_rules();
            const target = pasteTarget({ isCanvasTarget: true }, options.context, "text");
            if (explainPasteRule(target, "text").action === "native") return false;
          }
          recordCreationKind("text");
          return _clipboardHandleTextInput({ text: fallbackText }, options);
        }
      }
      module.exports = {
        _clipboardCanStartCanvasMedia,
        _clipboardApplyPasteResult,
        _clipboardPasteBlob,
        _clipboardPasteMediaPath,
        _clipboardIsBlockedDirectMediaUrlDownload,
        _clipboardGetBlockedDirectMediaUrlError,
        _clipboardShouldFallbackToText,
        _clipboardHandleImageBlob,
        _clipboardHandleImageInput,
        _clipboardHandleImageInputWithTextFallback
      };
    }
  });

  // src/state.js
  var require_state = __commonJS({
    "src/state.js"(exports, module) {
      var CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS = /* @__PURE__ */ new WeakSet();
      var CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS = /* @__PURE__ */ new WeakSet();
      var CLIPBOARD_IMAGE_LOCKED = false;
      var CLIPBOARD_HIDDEN_MODE = false;
      function _clipboardGetRuntimeState() {
        return {
          locked: CLIPBOARD_IMAGE_LOCKED,
          hiddenMode: CLIPBOARD_HIDDEN_MODE
        };
      }
      function _clipboardSetRuntimeState({ locked, hiddenMode } = {}) {
        if (typeof locked === "boolean") CLIPBOARD_IMAGE_LOCKED = locked;
        if (typeof hiddenMode === "boolean") CLIPBOARD_HIDDEN_MODE = hiddenMode;
      }
      function _clipboardGetLocked() {
        return CLIPBOARD_IMAGE_LOCKED;
      }
      function _clipboardSetLocked(locked) {
        if (typeof locked === "boolean") CLIPBOARD_IMAGE_LOCKED = locked;
      }
      function _clipboardGetHiddenMode() {
        return CLIPBOARD_HIDDEN_MODE;
      }
      function _clipboardSetHiddenMode(hiddenMode) {
        if (typeof hiddenMode === "boolean") CLIPBOARD_HIDDEN_MODE = hiddenMode;
      }
      module.exports = {
        CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS,
        CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS,
        _clipboardGetRuntimeState,
        _clipboardSetRuntimeState,
        _clipboardGetLocked,
        _clipboardSetLocked,
        _clipboardGetHiddenMode,
        _clipboardSetHiddenMode
      };
    }
  });

  // src/paste/placeable-art.js
  var require_placeable_art = __commonJS({
    "src/paste/placeable-art.js"(exports, module) {
      var FIELDS = { Note: "icon.custom", Drawing: "texture", Wall: "animation.texture" };
      function liveDocument(doc, type) {
        return doc?.documentName === type && doc.parent === canvas.scene && doc.id && !doc.locked && doc.collection?.get?.(doc.id) === doc && require_context()._clipboardCanUserModifyDocument(doc);
      }
      function placeableArtTarget(field, picker, app, appRoot) {
        const doc = app?.document;
        const type = doc?.documentName;
        const fieldName = picker.getAttribute("name");
        const config = foundry.applications.sheets?.[type + "Config"];
        if (!config || !(app instanceof config) || fieldName !== FIELDS[type] || !app.isEditable || app.isVisible === false || !app.form || app.form !== field.form || !canvas?.scene || doc.parent !== canvas.scene || picker.getAttribute("type") !== "image" || picker.querySelector("input") !== field || field.closest(".tab:not(.active), .hidden, details:not([open])")) return null;
        const value = (name) => {
          const control = app.form.elements.namedItem(name);
          return control?.matches?.("select:enabled") ? control.value : null;
        };
        if (type === "Note" && value("icon.selected") !== "") return null;
        if (type === "Wall" && (!(Number(value("door")) > 0) || !value("animation.type"))) return null;
        const Palette = foundry.applications.sheets.palette?.[type + "Palette"];
        let palette;
        if (Palette && app instanceof Palette) {
          if (ui.placeablesPalette !== app || !app.layer || app.layer !== canvas.activeLayer || doc.locked) return null;
          const selected = app.isSelect ? [...app.controlled] : [];
          if (app.isSelect) {
            if (!selected.length || !selected.every((item) => liveDocument(item, type) && (!canvas.level || item.includedInLevel?.(canvas.level.id) !== false))) return null;
          } else if (!game.user.isGM && !app.documentClass?.canUserCreate?.(game.user)) return null;
          palette = { tool: game.activeTool, level: canvas.level, selected };
        } else if (!liveDocument(doc, type) || app.options?.form?.submitOnChange) return null;
        return {
          app,
          appRoot,
          field,
          fieldName,
          picker,
          pickerType: "image",
          mediaKinds: ["image"],
          initialValue: field.value,
          ownerDocument: field.ownerDocument,
          document: doc,
          documentName: type,
          placeableArt: true,
          palette
        };
      }
      function samePalette(a, b) {
        if (!a || !b) return a === b;
        return a.tool === b.tool && a.level === b.level && a.selected.length === b.selected.length && a.selected.every((doc, index) => doc === b.selected[index]);
      }
      async function confirmPalette({ documentName, palette }) {
        const count = palette.selected.length;
        const change = { Note: "custom icon", Drawing: "fill texture", Wall: "door animation texture" }[documentName];
        return await foundry.applications.api.DialogV2.confirm({
          window: { title: "Paste into the " + documentName + " palette?" },
          content: count ? `<p>Stage the ${change} for ${count} selected? Review the palette and choose Apply to change the selection.</p>` : `<p>Save this ${change} immediately as your default for future creations? Existing objects stay unchanged.</p>`,
          yes: { label: count ? "Stage image" : "Save default" },
          no: { label: "Cancel", default: true },
          rejectClose: false
        }) === true;
      }
      function _clipboardOnRenderDrawingPalette(app) {
        const form = app.form;
        const fill = form?.querySelector('details[data-sync="details-fill"]');
        const field = fill?.querySelector('file-picker[type="image"][name="texture"] input');
        if (!field || !app.isSelect || !app.isEditable || !app.controlled?.length || !app.controlled.every((doc) => liveDocument(doc, "Drawing")) || form.querySelector(".foundry-paste-eater-fill")) return;
        const button = form.ownerDocument.createElement("button");
        button.type = "button";
        button.textContent = "Focus fill for paste";
        button.className = "foundry-paste-eater-fill";
        button.addEventListener("click", () => {
          fill.open = true;
          field.focus();
          field.select();
        });
        fill.before(button);
      }
      module.exports = { placeableArtTarget, samePalette, confirmPalette, _clipboardOnRenderDrawingPalette };
    }
  });

  // src/paste/portraits.js
  var require_portraits = __commonJS({
    "src/paste/portraits.js"(exports, module) {
      var { _clipboardEscapeHtml } = require_text();
      var ACTION = 'header.sheet-header img[data-action="editImage"][data-edit="img"]';
      var ACTION_OWNERS = /* @__PURE__ */ new Set(["Actor", "Item", "Macro", "ActiveEffect"]);
      function editablePortrait(app, doc) {
        const Sheet = foundry.applications.api?.DocumentSheetV2;
        if (!Sheet || !(app instanceof Sheet) || app.document !== doc || !app.isEditable || app.isView || doc.pack && doc.compendium?.locked !== false) return false;
        if (doc.documentName === "User" && !game.user.isGM && doc.id !== game.user.id) return false;
        if (doc.documentName === "Adventure") {
          const Exporter = foundry.applications.sheets?.AdventureExporter;
          if (!Exporter || !(app instanceof Exporter) || !game.user.isGM || !doc.pack) return false;
        } else if (!doc.id) return false;
        if (doc.isToken) {
          if (doc.token?.actor !== doc) return false;
        } else if (doc.id && !doc.pack && doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
        return doc.canUserModify?.(game.user, "update") ?? doc.isOwner === true;
      }
      function imageAction(app) {
        const doc = app?.document;
        if (!ACTION_OWNERS.has(doc?.documentName) || !editablePortrait(app, doc)) return null;
        const images = app.form?.querySelectorAll(ACTION);
        if (images?.length !== 1) return null;
        const image = images[0];
        if (!image.isConnected || image.closest("prose-mirror, .editor, [contenteditable], [disabled], [inert], [aria-disabled=true]")) return null;
        return image;
      }
      function _clipboardOnRenderPortrait(app) {
        const image = imageAction(app);
        if (!image) return;
        image.tabIndex = 0;
        image.setAttribute("aria-keyshortcuts", "Control+V Meta+V");
        image.setAttribute("aria-description", "Paste an image here, or click to browse.");
        image.classList.add("foundry-paste-eater-portrait");
      }
      function portraitTarget(field, app, appRoot) {
        if (!field?.matches?.("img.foundry-paste-eater-portrait") || imageAction(app) !== field || app.isVisible === false || field.checkVisibility?.({ visibilityProperty: true }) === false) return null;
        const doc = app.document;
        return {
          app,
          appRoot,
          field,
          fieldName: "img",
          document: doc,
          documentName: doc.documentName,
          mediaKinds: ["image"],
          pickerType: "image",
          imageAction: true,
          initialValue: field.getAttribute("src"),
          originalPortrait: doc.img,
          ownerDocument: field.ownerDocument,
          immediate: Boolean(app.options?.form?.submitOnChange)
        };
      }
      function portraitPicker(app, doc, picker, field) {
        return editablePortrait(app, doc) && picker?.getAttribute("type") === "image" && picker.getAttribute("name") === (doc.documentName === "User" ? "avatar" : "img") && picker.querySelector("input") === field && app.form?.contains(picker);
      }
      async function confirmPortrait(target, render) {
        const doc = target.document;
        return await foundry.applications.api.DialogV2.confirm({
          ...render && { render },
          window: { title: "Replace artwork now?" },
          content: `<p>This sheet saves immediately. Replace the ${doc.documentName} image for <strong>${_clipboardEscapeHtml(doc.name)}</strong>?</p>
      <p>Only this image will change. Cancel to keep the current artwork without uploading.</p>`,
          yes: { label: "Replace image" },
          no: { label: "Cancel", default: true },
          rejectClose: false
        }) === true;
      }
      function savePortrait(doc, img) {
        const src = doc.documentName === "Actor" && doc.prototypeToken?.texture?.src;
        if (src && (src === doc.constructor.DEFAULT_ICON || src === globalThis.CONST?.DEFAULT_TOKEN || doc.constructor.getDefaultArtwork?.({ ...doc.toObject(), img })?.texture?.src === src)) {
          return doc.update({ img, "prototypeToken.texture.src": src }, { diff: false });
        }
        return doc.update({ img });
      }
      module.exports = { _clipboardOnRenderPortrait, portraitTarget, portraitPicker, confirmPortrait, savePortrait };
    }
  });

  // src/paste/turn-markers.js
  var require_turn_markers = __commonJS({
    "src/paste/turn-markers.js"(exports, module) {
      function turnMarkerTarget(field, picker, app, appRoot) {
        const { apps, sheets, settings } = foundry.applications;
        const fieldName = picker.getAttribute("name");
        const pickerType = picker.getAttribute("type");
        if (!app?.form || app.form !== field.form || picker.querySelector("input") !== field || !["imagevideo", "image"].includes(pickerType) || app.isVisible === false || app.isEditable === false || field.closest(".tab:not(.active)") || app.options?.form?.submitOnChange) return null;
        const tracker = apps?.CombatTrackerConfig;
        const overrides = settings?.menus?.PrototypeOverridesConfig;
        const mode = (name) => {
          const input = app.form.elements.namedItem(name);
          return input?.matches?.("select:enabled") && input.value === String(CONST.TOKEN_TURN_MARKER_MODES?.CUSTOM ?? 2);
        };
        let doc = null;
        let worldSetting;
        if (tracker && app instanceof tracker) {
          const enabled = app.form.elements.namedItem("core.combatTrackerConfig.turnMarker.enabled");
          if (fieldName !== "core.combatTrackerConfig.turnMarker.src" || !enabled?.matches?.("input[type=checkbox]:enabled:checked")) return null;
          worldSetting = "combatTrackerConfig";
        } else if (overrides && app instanceof overrides) {
          const type = app.tabGroups?.main;
          const marker = picker.closest(".subtab[data-tab=marker]");
          if (!type || app.tabGroups[type] !== "marker" || marker?.dataset.group !== type || marker.closest("section[data-group=main]")?.dataset.tab !== type || fieldName !== type + ".turnMarker.src" || !mode(type + ".turnMarker.mode")) return null;
          worldSetting = "prototypeTokenOverrides";
        } else {
          if (fieldName !== "turnMarker.src" || !mode("turnMarker.mode") || !picker.closest(".tab[data-tab=resources]")) return null;
          if (sheets?.PrototypeTokenConfig && app instanceof sheets.PrototypeTokenConfig) doc = app.actor;
          else if (sheets?.TokenConfig && app instanceof sheets.TokenConfig) doc = app.document;
          if (!doc?.id || doc.locked || doc.pack && doc.compendium?.locked !== false || doc.collection?.get && !doc.isToken && doc.collection.get(doc.id) !== doc || game.user.can?.("TOKEN_CONFIGURE") === false) return null;
        }
        if (worldSetting && (!game.user.isGM || game.user.can?.("SETTINGS_MODIFY") === false)) return null;
        return {
          field,
          picker,
          fieldName,
          pickerType,
          app,
          appRoot,
          worldSetting,
          document: doc,
          documentName: doc?.documentName || "Setting",
          marker: true,
          initialValue: field.value,
          ownerDocument: field.ownerDocument,
          mediaKinds: pickerType === "image" ? ["image"] : ["image", "video"]
        };
      }
      module.exports = { turnMarkerTarget };
    }
  });

  // src/field-targets.js
  var require_field_targets = __commonJS({
    "src/field-targets.js"(exports, module) {
      var { placeableArtTarget, samePalette, _clipboardOnRenderDrawingPalette } = require_placeable_art();
      var { _clipboardOnRenderPortrait, portraitTarget, portraitPicker, savePortrait } = require_portraits();
      var {
        _clipboardDescribeImageInput,
        _clipboardLog
      } = require_diagnostics();
      var CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS = {
        img: /* @__PURE__ */ new Set(["Actor", "Item", "Macro", "ActiveEffect", "Combatant", "CombatantGroup", "Adventure"]),
        avatar: /* @__PURE__ */ new Set(["User"]),
        "texture.src": /* @__PURE__ */ new Set(["Token", "Tile"]),
        "prototypeToken.texture.src": /* @__PURE__ */ new Set(["Actor", "Token"]),
        "ring.subject.texture": /* @__PURE__ */ new Set(["Token"]),
        "prototypeToken.ring.subject.texture": /* @__PURE__ */ new Set(["Actor", "Token"]),
        "background.src": /* @__PURE__ */ new Set(["Scene", "Level"]),
        "foreground.src": /* @__PURE__ */ new Set(["Level"]),
        "fog.src": /* @__PURE__ */ new Set(["Level"]),
        "fog.overlay": /* @__PURE__ */ new Set(["Scene"])
      };
      var CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES = new Set(Object.keys(CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS));
      var CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES = /* @__PURE__ */ new Set(["src"]);
      var CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES = /* @__PURE__ */ new Set(["path", "sound"]);
      var CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS = {
        path: /* @__PURE__ */ new Set(["PlaylistSound", "AmbientSound"]),
        sound: /* @__PURE__ */ new Set(["ChatMessage"])
      };
      function _clipboardGetApplicationRoot(target) {
        return target?.closest?.("[data-appid], .window-app[id], .app[id], .application[id]") || null;
      }
      function _clipboardIterateApplicationInstances() {
        const candidates = [
          ui?.activeWindow || null,
          ...Object.values(ui?.windows || {})
        ];
        const instances = foundry?.applications?.instances;
        if (instances?.values) {
          candidates.push(...instances.values());
        }
        const seen = /* @__PURE__ */ new Set();
        return candidates.filter((candidate) => {
          if (!candidate || seen.has(candidate)) return false;
          seen.add(candidate);
          return true;
        });
      }
      function _clipboardResolveApplicationForRoot(appRoot) {
        if (!appRoot) return null;
        const appId = appRoot.dataset?.appid || null;
        const rootId = appRoot.id || null;
        if (appId && ui?.windows?.[appId]) {
          return ui.windows[appId];
        }
        for (const candidate of _clipboardIterateApplicationInstances()) {
          if (appId && String(candidate?.appId || "") === appId) return candidate;
          if (rootId && candidate?.id === rootId) return candidate;
        }
        return null;
      }
      function _clipboardGetAppFromElement(target) {
        const appRoot = _clipboardGetApplicationRoot(target);
        const app = _clipboardResolveApplicationForRoot(appRoot);
        const element = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
        if (element?.nodeType === 1 && !element.contains(target)) return { app: null, appRoot };
        return { app, appRoot };
      }
      function _clipboardGetArtFieldName(target) {
        const picker = target?.closest?.("file-picker[name]") || null;
        const candidates = [
          target?.name,
          target?.dataset?.edit,
          picker?.getAttribute?.("name")
        ];
        for (const candidate of candidates) {
          if (typeof candidate !== "string") continue;
          const normalized = candidate.trim();
          if (!normalized) continue;
          if (CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES.has(normalized)) return normalized;
        }
        return null;
      }
      function _clipboardGetPdfFieldName(target) {
        const picker = target?.closest?.("file-picker[name]") || null;
        const candidates = [
          target?.name,
          target?.dataset?.edit,
          picker?.getAttribute?.("name")
        ];
        for (const candidate of candidates) {
          if (typeof candidate !== "string") continue;
          const normalized = candidate.trim();
          if (!normalized) continue;
          if (CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES.has(normalized)) return normalized;
        }
        return null;
      }
      function _clipboardGetAudioFieldName(target) {
        const picker = target?.closest?.("file-picker[name]") || null;
        const candidates = [
          target?.name,
          target?.dataset?.edit,
          picker?.getAttribute?.("name")
        ];
        for (const candidate of candidates) {
          if (typeof candidate !== "string") continue;
          const normalized = candidate.trim();
          if (!normalized) continue;
          if (CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES.has(normalized)) return normalized;
        }
        return null;
      }
      function _clipboardGetArtFieldMediaKinds(fieldName) {
        if (["img", "avatar"].includes(fieldName) || fieldName?.endsWith("ring.subject.texture")) return ["image"];
        return ["image", "video"];
      }
      function _clipboardGetAudioDocumentFromApp(app) {
        return app?.document || app?.object || app?.message || null;
      }
      function _clipboardCanPopulateArtField(documentName, fieldName) {
        const allowedDocuments = CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS[fieldName];
        if (!allowedDocuments) return false;
        return allowedDocuments.has(documentName);
      }
      function _clipboardCanPopulateAudioField(documentName, fieldName) {
        const allowedDocuments = CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS[fieldName];
        if (!allowedDocuments) return false;
        return allowedDocuments.has(documentName);
      }
      function _clipboardIsWritableField(field) {
        return field?.isConnected && field.matches?.("textarea, input") && ["textarea", "text", "url"].includes(field.type) && !field.closest("[hidden], [inert], :disabled, [disabled], [readonly], [aria-disabled='true'], [aria-readonly='true']") && field.checkVisibility?.({ visibilityProperty: true }) !== false;
      }
      function _clipboardIsCurrentFieldTarget(targetInfo, resolve) {
        const current = resolve(targetInfo.field);
        return current && current.app === targetInfo.app && current.appRoot === targetInfo.appRoot && current.document === targetInfo.document && current.fieldName === targetInfo.fieldName && current.ownerDocument === targetInfo.ownerDocument && current.picker === targetInfo.picker && current.initialValue === targetInfo.initialValue && current.level === targetInfo.level && current.prototypeActor === targetInfo.prototypeActor && current.wildcard === targetInfo.wildcard && current.pickerType === targetInfo.pickerType && current.editor === targetInfo.editor && current.placeableArt === targetInfo.placeableArt && samePalette(current.palette, targetInfo.palette) && current.worldSetting === targetInfo.worldSetting && current.marker === targetInfo.marker && current.immediate === targetInfo.immediate && current.originalPortrait === targetInfo.originalPortrait && current.dialog === targetInfo.dialog;
      }
      function _clipboardIsSceneArtPicker(app, doc, picker, fieldName) {
        const config = foundry.applications.sheets?.[`${doc.documentName}Config`];
        if (!config || !(app instanceof config) || !doc.id || picker?.getAttribute("name") !== fieldName || picker.getAttribute("type") !== "texture") return false;
        if (doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
        if (doc.documentName !== "Scene" || !doc.levels) return true;
        const level = app.defaultLevel;
        return Boolean(level && doc.levels.get(level.id) === level);
      }
      function _clipboardGetTokenArtOptions(appRoot, doc, fieldName, standalone) {
        const prefix = fieldName.startsWith("prototypeToken.") ? "prototypeToken." : "";
        const prototype = standalone || Boolean(prefix);
        const actor = prototype ? doc.documentName === "Actor" ? doc : doc.actor : null;
        if (prototype && actor?.documentName !== "Actor") return null;
        if (actor?.collection?.get && !actor.isToken && actor.collection.get(actor.id) !== actor) return null;
        if (doc.documentName === "Token" && doc.collection?.get && doc.collection.get(doc.id) !== doc) return null;
        const token = prototype ? actor.prototypeToken : doc;
        const ring = fieldName.endsWith("ring.subject.texture");
        if (ring) {
          const enabled = appRoot.querySelector(`input[name="${prefix}ring.enabled"]`);
          if (!(enabled?.checked ?? token?.ring?.enabled)) return null;
        }
        const random = appRoot.querySelector(`input[name="${prefix}randomImg"]`);
        return {
          prototypeActor: actor,
          wildcard: prototype && !ring && Boolean(random?.checked ?? token?.randomImg)
        };
      }
      var imageDialogs = /* @__PURE__ */ new WeakMap();
      var pendingImageDialogs = /* @__PURE__ */ new WeakMap();
      function _clipboardTrackImageDialog(event) {
        const action = event.target?.closest?.(".editor-menu button[data-action='image'], #prosemirror-dropdown [data-action='image']");
        if (!action || action.disabled || event.defaultPrevented) return;
        const owner = action.ownerDocument;
        const pending = pendingImageDialogs.get(owner);
        if (pending) {
          pending();
          return;
        }
        const source = action.closest("prose-mirror");
        const observer = new owner.defaultView.MutationObserver((records) => {
          const added = records.flatMap((record) => Array.from(record.addedNodes)).filter((node) => node.matches?.("dialog.menu-dialog.prosemirror[open]"));
          if (!added.length) return;
          finish();
          const editor = owner.activeElement?.closest("prose-mirror");
          if (!editor || source && source !== editor || added.length !== 1) return;
          const { app, appRoot } = _clipboardGetAppFromElement(editor);
          if (app?.document) imageDialogs.set(added[0], { app, appRoot, editor, doc: app.document });
        });
        function finish() {
          observer.disconnect();
          clearTimeout(timeout);
          pendingImageDialogs.delete(owner);
        }
        const timeout = setTimeout(finish, 5e3);
        pendingImageDialogs.set(owner, finish);
        observer.observe(owner.body, { childList: true });
      }
      function currentJournalPage(page) {
        const entry = page.parent;
        return Boolean(page.id && entry?.pages?.get?.(page.id) === page && (entry.pack ? entry.compendium?.locked === false : game.journal?.get?.(entry.id) === entry));
      }
      function journalMediaSource(field, picker) {
        const pickerType = picker.getAttribute("type");
        if (!["image", "video"].includes(pickerType) || picker.querySelector("input") !== field) return null;
        const dialog = field.closest("dialog");
        const link = imageDialogs.get(dialog);
        const editor = link?.editor;
        const { app, appRoot } = _clipboardGetAppFromElement(editor || field);
        const doc = app?.document;
        if (!doc || app.isEditable === false || app.isVisible === false || app.isView) return null;
        if (doc.documentName === "JournalEntryPage" && !currentJournalPage(doc)) return null;
        if (dialog) {
          if (!link || !dialog.open || link.doc !== doc || link.app !== app || link.appRoot !== appRoot || pickerType !== "image" || !doc.uuid || editor.dataset.documentUuid !== doc.uuid || editor.ownerDocument !== field.ownerDocument || !editor.isConnected || editor.matches("[disabled], .editing-source, #chat-message") || !editor.querySelector('.ProseMirror[contenteditable="true"]') || !field.form?.querySelector('button[name="save"]') || !field.form.querySelector('input[name="alt"]')) return null;
        } else {
          const sheets = foundry.applications.sheets?.journal;
          const Sheet = pickerType === "image" ? sheets?.JournalEntryPageImageSheet : sheets?.JournalEntryPageVideoSheet;
          if (!Sheet || !(app instanceof Sheet) || doc.documentName !== "JournalEntryPage" || doc.type !== pickerType) return null;
        }
        return {
          app,
          appRoot,
          document: doc,
          documentName: doc.documentName,
          field,
          picker,
          pickerType,
          dialog,
          editor,
          fieldName: "src",
          mediaKinds: [pickerType],
          initialValue: field.value,
          ownerDocument: field.ownerDocument
        };
      }
      function _clipboardGetFocusedArtFieldTarget(target = document.activeElement) {
        if (target?.matches?.("img.foundry-paste-eater-portrait")) {
          const { app: app2, appRoot: appRoot2 } = _clipboardGetAppFromElement(target);
          return portraitTarget(target, app2, appRoot2);
        }
        if (!_clipboardIsWritableField(target)) return null;
        const placeable = target.closest('file-picker[name="icon.custom"], file-picker[name="texture"], file-picker[name="animation.texture"]');
        if (placeable) {
          const { app: app2, appRoot: appRoot2 } = _clipboardGetAppFromElement(target);
          return placeableArtTarget(target, placeable, app2, appRoot2);
        }
        const marker = target.closest('file-picker[name$="turnMarker.src"]');
        if (marker) {
          const { app: app2, appRoot: appRoot2 } = _clipboardGetAppFromElement(target);
          return require_turn_markers().turnMarkerTarget(target, marker, app2, appRoot2);
        }
        const source = target.closest('file-picker[name="src"]');
        if (source) return journalMediaSource(target, source);
        const fieldName = _clipboardGetArtFieldName(target);
        if (!fieldName) return null;
        const { app, appRoot } = _clipboardGetAppFromElement(target);
        if (app?.isEditable === false || app?.isVisible === false) return null;
        const PrototypeConfig = foundry.applications.sheets?.PrototypeTokenConfig;
        const standalone = Boolean(PrototypeConfig && app instanceof PrototypeConfig);
        const doc = standalone ? app.actor : app?.document || app?.object;
        const documentName = doc?.documentName;
        const path = standalone ? `prototypeToken.${fieldName}` : fieldName;
        if (!_clipboardCanPopulateArtField(documentName, path)) return null;
        const picker = target.closest("file-picker[name]");
        const pickerType = picker?.getAttribute("type");
        if (["img", "avatar"].includes(fieldName) && !["Actor", "Item"].includes(documentName) && !portraitPicker(app, doc, picker, target)) return null;
        if (fieldName === "img" && pickerType && !["image", "imagevideo"].includes(pickerType)) return null;
        let tokenOptions;
        if (documentName === "Token" || path.startsWith("prototypeToken.")) {
          if (pickerType && !["image", "imagevideo"].includes(pickerType)) return null;
          tokenOptions = _clipboardGetTokenArtOptions(appRoot, doc, fieldName, standalone);
          if (!tokenOptions) return null;
        }
        if (["Scene", "Level", "Tile"].includes(documentName) && !_clipboardIsSceneArtPicker(app, doc, picker, fieldName)) return null;
        return {
          field: target,
          initialValue: target.value,
          ownerDocument: target.ownerDocument,
          document: doc,
          level: documentName === "Scene" ? app.defaultLevel : null,
          fieldName,
          mediaKinds: pickerType === "image" ? ["image"] : _clipboardGetArtFieldMediaKinds(fieldName),
          ...tokenOptions,
          picker,
          pickerType,
          app,
          appRoot,
          documentName
        };
      }
      function _clipboardGetFocusedPdfFieldTarget(target = document.activeElement) {
        const field = target?.matches?.("input, textarea") ? target : target?.closest?.("file-picker[name]")?.querySelector?.("input, textarea") || null;
        if (!_clipboardIsWritableField(field)) return null;
        const fieldName = _clipboardGetPdfFieldName(field) || _clipboardGetPdfFieldName(target);
        if (!fieldName) return null;
        const { app, appRoot } = _clipboardGetAppFromElement(field);
        if (app?.isEditable === false) return null;
        const pageDocument = app?.document || app?.object || null;
        const documentName = pageDocument?.documentName || null;
        if (documentName !== "JournalEntryPage" || pageDocument?.type !== "pdf" || app.isView) return null;
        const pickerType = field.closest("file-picker")?.getAttribute("type");
        if (pickerType && !["text", "pdf"].includes(pickerType)) return null;
        const entry = pageDocument.parent;
        if (entry?.pages?.get && entry.pages.get(pageDocument.id) !== pageDocument) return null;
        if (entry?.id && !entry.pack && game.journal?.get?.(entry.id) !== entry) return null;
        return {
          field,
          initialValue: field.value,
          ownerDocument: field.ownerDocument,
          fieldName,
          picker: field.closest?.("file-picker[name]") || null,
          app,
          appRoot,
          document: pageDocument,
          documentName
        };
      }
      function _clipboardGetFocusedAudioFieldTarget(target = document.activeElement) {
        const field = target?.matches?.("input, textarea") ? target : target?.closest?.("file-picker[name]")?.querySelector?.("input, textarea") || null;
        if (!_clipboardIsWritableField(field)) return null;
        const fieldName = _clipboardGetAudioFieldName(field) || _clipboardGetAudioFieldName(target);
        if (!fieldName) return null;
        const { app, appRoot } = _clipboardGetAppFromElement(field);
        if (app?.isEditable === false) return null;
        const audioDocument = _clipboardGetAudioDocumentFromApp(app);
        const documentName = audioDocument?.documentName || audioDocument?.constructor?.documentName || null;
        if (!_clipboardCanPopulateAudioField(documentName, fieldName)) return null;
        const pickerType = field.closest("file-picker")?.getAttribute("type");
        if (pickerType && pickerType !== "audio") return null;
        return {
          field,
          ownerDocument: field.ownerDocument,
          fieldName,
          picker: field.closest?.("file-picker[name]") || null,
          app,
          appRoot,
          document: audioDocument,
          documentName
        };
      }
      function _clipboardGetPlaylistCollection() {
        return game?.playlists || null;
      }
      function _clipboardGetPlaylistById(id) {
        if (!id) return null;
        const playlists = _clipboardGetPlaylistCollection();
        return playlists?.get?.(id) || playlists?.contents?.find?.((playlist) => playlist?.id === id) || null;
      }
      function _clipboardResolvePlaylistFromDocument(document2) {
        const documentName = document2?.documentName || document2?.constructor?.documentName || null;
        if (documentName === "Playlist") return document2;
        if (documentName === "PlaylistSound") {
          return document2.parent || _clipboardGetPlaylistById(document2.parent?.id || document2.playlistId) || null;
        }
        return null;
      }
      function _clipboardGetPlaylistTargetFromElement(target = document.activeElement, { sheetOnly = false } = {}) {
        const { app, appRoot } = _clipboardGetAppFromElement(target);
        const appDocument = _clipboardGetAudioDocumentFromApp(app);
        const playlistFromApp = _clipboardResolvePlaylistFromDocument(appDocument);
        if (playlistFromApp) {
          return {
            playlist: playlistFromApp,
            playlistSound: (appDocument?.documentName || appDocument?.constructor?.documentName) === "PlaylistSound" ? appDocument : null,
            inPlaylistUi: true,
            app,
            appRoot
          };
        }
        if (sheetOnly) return null;
        const soundRow = target?.closest?.("[data-sound-id], [data-sound-uuid], .sound, .playlist-sound");
        const parentRow = (soundRow?.parentElement || target)?.closest?.("[data-playlist-id], [data-document-id], [data-entry-id], [data-id]");
        const parent = parentRow?.dataset;
        const parentId = parent?.playlistId || parent?.documentId || parent?.entryId || parent?.id;
        if (soundRow) {
          const { soundUuid, soundId, playlistId, documentId, entryId } = soundRow.dataset;
          const uuid = soundUuid?.match(/^Playlist\.([^.]+)\.PlaylistSound\.([^.]+)$/);
          const id = soundId || documentId || entryId || uuid?.[2];
          const playlist = _clipboardGetPlaylistById(playlistId || parentId || uuid?.[1]);
          const playlistSound = playlist?.sounds?.get?.(id);
          if (!playlistSound || soundUuid && (uuid?.[1] !== playlist.id || uuid?.[2] !== id) || parentId && parentId !== playlist.id) return null;
          return { playlist, playlistSound, inPlaylistUi: true, app, appRoot };
        }
        if (parentRow) {
          const playlist = _clipboardGetPlaylistById(parentId);
          return playlist ? { playlist, playlistSound: null, inPlaylistUi: true, app, appRoot } : null;
        }
        const inPlaylistUi = Boolean(
          target?.closest?.("#playlists, .directory.playlists, .playlists-sidebar, [data-tab='playlists'], [data-application-part='playlists']") || appRoot?.querySelector?.("#playlists, .directory.playlists, [data-tab='playlists'], [data-application-part='playlists']")
        );
        return inPlaylistUi ? {
          playlist: null,
          playlistSound: null,
          inPlaylistUi: true,
          app,
          appRoot
        } : null;
      }
      function _clipboardReloadMediaPreview(element) {
        if (!element?.load) return;
        if (/jsdom/i.test(globalThis.navigator?.userAgent || "") && element.load === globalThis.HTMLMediaElement?.prototype?.load) {
          return;
        }
        try {
          element.load();
        } catch {
        }
      }
      function _clipboardUpdateAudioFieldPreview(targetInfo, value) {
        const previewSelector = `[data-edit="${targetInfo.fieldName}"]`;
        for (const element of targetInfo.appRoot?.querySelectorAll?.(previewSelector) || []) {
          if (element === targetInfo.field) continue;
          if (element.matches("input, textarea")) {
            element.value = value;
            continue;
          }
          if (element.matches("audio, source")) {
            element.src = value;
            if (element.matches("audio")) {
              _clipboardReloadMediaPreview(element);
              continue;
            }
            if (element.matches("source")) {
              _clipboardReloadMediaPreview(element.parentElement);
            }
          }
        }
      }
      function _clipboardSetFormFieldValue(field, value, { submitOnChange = false } = {}) {
        if (!_clipboardIsWritableField(field)) return false;
        const FieldEvent = field.ownerDocument.defaultView.Event;
        const picker = field.closest?.("file-picker[name]") || null;
        field.focus({ preventScroll: true });
        field.value = value;
        field.dispatchEvent(new FieldEvent("input", { bubbles: true }));
        if (submitOnChange) return true;
        field.dispatchEvent(new FieldEvent("change", { bubbles: true }));
        if (picker && picker.value !== value) {
          picker.value = value;
          picker.dispatchEvent(new FieldEvent("input", { bubbles: true }));
          picker.dispatchEvent(new FieldEvent("change", { bubbles: true }));
        }
        return true;
      }
      function _clipboardUpdateArtFieldPreview(targetInfo, value) {
        const previewSelector = `[data-edit="${targetInfo.fieldName}"]`;
        for (const element of targetInfo.appRoot?.querySelectorAll?.(previewSelector) || []) {
          if (element === targetInfo.field) continue;
          if (element.matches("input, textarea")) {
            element.value = value;
            continue;
          }
          if (element.matches("img, video, source")) {
            element.src = value;
            if (element.matches("video")) {
              _clipboardReloadMediaPreview(element);
              continue;
            }
            if (element.matches("source")) {
              _clipboardReloadMediaPreview(element.parentElement);
            }
          }
        }
      }
      function _clipboardPopulateArtFieldTarget(targetInfo, value, imageInput = null) {
        if (!targetInfo || !value) return false;
        if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedArtFieldTarget)) return false;
        if (targetInfo.placeableArt) {
          targetInfo.picker.value = value;
          return true;
        }
        if (targetInfo.imageAction) {
          if (targetInfo.immediate) return savePortrait(targetInfo.document, value).then(() => true);
          targetInfo.field.setAttribute("src", value);
          return true;
        }
        const source = targetInfo.fieldName === "src";
        const updated = _clipboardSetFormFieldValue(targetInfo.field, value, source ? { submitOnChange: true } : targetInfo.app.options?.form);
        if (!updated) return false;
        if (!source && !targetInfo.marker) _clipboardUpdateArtFieldPreview(targetInfo, value);
        _clipboardLog("info", "Populated a focused document art field from pasted media", {
          documentName: targetInfo.documentName,
          fieldName: targetInfo.fieldName,
          value,
          imageInput: _clipboardDescribeImageInput(imageInput)
        });
        return true;
      }
      function _clipboardPopulatePdfFieldTarget(targetInfo, value, pdfInput = null) {
        if (!targetInfo || !value) return false;
        if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedPdfFieldTarget)) return false;
        const updated = _clipboardSetFormFieldValue(targetInfo.field, value, targetInfo.app.options?.form);
        if (!updated) return false;
        _clipboardLog("info", "Populated a focused PDF journal page source field", {
          documentName: targetInfo.documentName,
          fieldName: targetInfo.fieldName,
          value,
          pdfInput: pdfInput ? {
            source: pdfInput.blob ? "blob" : "url",
            name: pdfInput.blob?.name || null,
            type: pdfInput.blob?.type || null,
            size: pdfInput.blob?.size ?? null,
            url: pdfInput.url || null
          } : null
        });
        return true;
      }
      function _clipboardPopulateAudioFieldTarget(targetInfo, value, audioInput = null) {
        if (!targetInfo || !value) return false;
        if (!_clipboardIsCurrentFieldTarget(targetInfo, _clipboardGetFocusedAudioFieldTarget)) return false;
        const updated = _clipboardSetFormFieldValue(targetInfo.field, value);
        if (!updated) return false;
        _clipboardUpdateAudioFieldPreview(targetInfo, value);
        _clipboardLog("info", "Populated a focused document audio field from pasted audio", {
          documentName: targetInfo.documentName,
          fieldName: targetInfo.fieldName,
          value,
          audioInput: audioInput ? {
            source: audioInput.blob ? "blob" : "url",
            name: audioInput.blob?.name || null,
            type: audioInput.blob?.type || null,
            size: audioInput.blob?.size ?? null,
            url: audioInput.url || null
          } : null
        });
        return true;
      }
      module.exports = {
        _clipboardOnRenderDrawingPalette,
        _clipboardOnRenderPortrait,
        CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_NAMES,
        CLIPBOARD_IMAGE_SUPPORTED_ART_FIELD_DOCUMENTS,
        CLIPBOARD_IMAGE_SUPPORTED_PDF_FIELD_NAMES,
        CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_NAMES,
        CLIPBOARD_IMAGE_SUPPORTED_AUDIO_FIELD_DOCUMENTS,
        _clipboardGetApplicationRoot,
        _clipboardIterateApplicationInstances,
        _clipboardResolveApplicationForRoot,
        _clipboardGetAppFromElement,
        _clipboardGetArtFieldName,
        _clipboardGetPdfFieldName,
        _clipboardGetAudioFieldName,
        _clipboardGetArtFieldMediaKinds,
        _clipboardGetAudioDocumentFromApp,
        _clipboardCanPopulateArtField,
        _clipboardCanPopulateAudioField,
        _clipboardIsCurrentFieldTarget,
        _clipboardTrackImageDialog,
        _clipboardGetFocusedArtFieldTarget,
        _clipboardGetFocusedPdfFieldTarget,
        _clipboardGetFocusedAudioFieldTarget,
        _clipboardGetPlaylistCollection,
        _clipboardGetPlaylistById,
        _clipboardResolvePlaylistFromDocument,
        _clipboardGetPlaylistTargetFromElement,
        _clipboardReloadMediaPreview,
        _clipboardSetFormFieldValue,
        _clipboardUpdateArtFieldPreview,
        _clipboardUpdateAudioFieldPreview,
        _clipboardPopulateArtFieldTarget,
        _clipboardPopulatePdfFieldTarget,
        _clipboardPopulateAudioFieldTarget
      };
    }
  });

  // src/paste/workflow-runner.js
  var require_workflow_runner = __commonJS({
    "src/paste/workflow-runner.js"(exports, module) {
      var {
        _clipboardLog,
        _clipboardReportError
      } = require_diagnostics();
      var { _clipboardHasCopiedObjects } = require_context();
      var { _clipboardGetLocked, _clipboardSetLocked } = require_state();
      var { startUploads, finishUploads } = require_artifacts();
      function _clipboardTokenizerOpen() {
        return game.modules.get("vtta-tokenizer")?.active && require_field_targets()._clipboardIterateApplicationInstances().some((app) => app.id === "tokenizer-control" && app.rendered !== false && (app.element?.nodeType === 1 ? app.element : app.element?.[0])?.isConnected !== false);
      }
      function _clipboardHasPasteConflict({ respectCopiedObjects = true } = {}) {
        if (respectCopiedObjects && _clipboardHasCopiedObjects()) {
          _clipboardLog("warn", "Priority given to Foundry copied objects.");
          return true;
        }
        if (_clipboardGetLocked()) {
          _clipboardLog("info", "Skipping paste because the module is already handling another paste.");
          return true;
        }
        if (_clipboardTokenizerOpen()) {
          _clipboardLog("info", "Skipping paste because VTTA Tokenizer is active.");
          return true;
        }
        return false;
      }
      async function _clipboardExecutePasteWorkflow(workflow, options = {}) {
        const { notifyError = true, respectCopiedObjects = true } = options;
        if (_clipboardHasPasteConflict({ respectCopiedObjects })) return false;
        _clipboardSetLocked(true);
        startUploads();
        let completed = false;
        _clipboardLog("debug", "Starting paste workflow", { options });
        try {
          const result = await workflow();
          completed = result !== false && result !== null;
          _clipboardLog("debug", "Finished paste workflow", { options, result });
          return result;
        } catch (error) {
          if (error?.clipboardFileRejected) {
            if (notifyError) ui.notifications.warn(error.message);
            return false;
          }
          _clipboardReportError(error, {
            operation: "execute-paste-workflow",
            details: { options },
            privateChat: options.privateChat,
            notifyLocal: notifyError,
            logMessage: "Failed to handle media input"
          });
          return false;
        } finally {
          _clipboardSetLocked(false);
          finishUploads(completed);
        }
      }
      module.exports = {
        _clipboardTokenizerOpen,
        _clipboardHasPasteConflict,
        _clipboardExecutePasteWorkflow
      };
    }
  });

  // src/paste/chat-audience.js
  var require_chat_audience = __commonJS({
    "src/paste/chat-audience.js"(exports, module) {
      var { _clipboardEscapeHtml, _clipboardLog } = require_diagnostics();
      var { _clipboardGetChatRootFromTarget, _clipboardReadDataTransferText } = require_clipboard();
      var { runCoreAction } = require_integrations();
      var { _clipboardExecutePasteWorkflow } = require_workflow_runner();
      function _clipboardResolveChatComposer(target) {
        const form = target?.closest?.("form, .chat-form, #chat-form");
        const container = target?.closest?.("#chat-message") || form?.querySelector("#chat-message") || form?.querySelector("prose-mirror") || (target?.ownerDocument || document).getElementById("chat-message");
        if (container) {
          const editable = '[contenteditable="true"], [contenteditable="plaintext-only"]';
          const editor = container.matches(`textarea, ${editable}`) ? container : container.querySelector('.ProseMirror[contenteditable="true"]') || container.querySelector(editable);
          return { container, editor };
        }
        const root = _clipboardGetChatRootFromTarget(target);
        const fields = root?.querySelectorAll("textarea");
        if (root?.matches("textarea")) return { container: root, editor: root };
        return { container: root, editor: fields?.length === 1 ? fields[0] : null };
      }
      function _clipboardGetChatDraft(target) {
        const { container, editor } = _clipboardResolveChatComposer(target);
        if (!editor) return container?.matches?.("#chat-message, prose-mirror") ? null : "";
        const text = editor.value ?? editor.innerText ?? editor.textContent;
        const draft = text.replaceAll("\xA0", " ").trim();
        if (draft) return draft;
        return editor.querySelector("img, video, audio, hr, [data-uuid], [contenteditable=false]") ? "\uFFFC" : "";
      }
      function _clipboardGetChatAudience() {
        const settings = game.settings;
        const generation = Number.parseInt(game.release?.version || game.version, 10);
        if (generation >= 14) {
          const mode = settings.get("core", "messageMode");
          if (mode?.trim()) return { options: { messageMode: mode } };
        }
        const rollMode = settings.get("core", "rollMode");
        if (!rollMode?.trim()) return { options: null };
        if (generation >= 14) {
          const mode = { gmroll: "gm", blindroll: "blind", selfroll: "self", publicroll: "public" }[rollMode];
          if (mode) return { options: { messageMode: mode } };
        }
        return { options: { rollMode } };
      }
      function _clipboardIsPrivateChatAudience({ options, whisper } = {}) {
        const mode = options?.messageMode || options?.rollMode;
        return Boolean(whisper || mode && !["ic", "public", "publicroll"].includes(mode));
      }
      function _clipboardGetChatJournalReaders(audience) {
        if (!_clipboardIsPrivateChatAudience(audience)) return null;
        const { options, whisper } = audience;
        if (whisper) return whisper;
        const mode = options?.messageMode || options?.rollMode;
        if (["gm", "blind", "gmroll", "blindroll"].includes(mode)) {
          return foundry.documents.ChatMessage.getWhisperRecipients("gm").map((user) => user.id);
        }
        return [game.user.id];
      }
      async function _clipboardResolveWhisperRecipients(draft) {
        const command = draft.match(/^\/(w|whisper|gm|players|reply)(?:\s+|$)/i);
        if (!command) return [];
        const kind = command[1].toLowerCase();
        const users = /* @__PURE__ */ new Map();
        try {
          if (kind === "reply") {
            const chat = ui.chat;
            const [rule, match, resolve] = chat.constructor.parse("/reply media");
            if (rule !== "reply" || typeof resolve !== "function") return [];
            const data = {};
            await resolve.call(chat, rule, match, data);
            for (const id of data.whisper || []) users.set(id, game.users.get(id));
          } else {
            let names = [kind];
            if (kind === "w" || kind === "whisper") {
              const target = draft.slice(command[0].length).match(/^(?:\[([^[\]\n]+)\]|([^\s[\]]+))(?=\s|$)/);
              if (!target) return [];
              names = (target[1] || target[2]).split(",").map((name) => name.trim());
            }
            for (const name of names) {
              const matches = name && foundry.documents.ChatMessage.getWhisperRecipients(name);
              if (!matches.length) return [];
              for (const user of matches) users.set(user.id, user);
            }
          }
          const recipients = [...users.values()];
          if (recipients.some((user) => !user?.id || !user.isGM && !game.user.can("MESSAGE_WHISPER"))) return [];
          return recipients;
        } catch {
          _clipboardLog("warn", "Unable to resolve the private chat audience. No media was sent.");
          return [];
        }
      }
      async function _clipboardConfirmPrivateChat(draft, action) {
        const users = await _clipboardResolveWhisperRecipients(draft);
        if (!users.length) {
          _clipboardLog("info", "Skipped chat media because the draft has no confirmed recipients.");
          ui.notifications.warn("Media was not sent. Finish or clear your draft, or check your whisper recipients and permissions.");
          return false;
        }
        const names = users.map((user) => _clipboardEscapeHtml(user.name)).join(", ");
        const whisper = users.map((user) => user.id);
        const confirmed = await foundry.applications.api.DialogV2.confirm({
          window: { title: "Send private media?" },
          content: `<p>Send a separate whisper to <strong>${names}</strong>?</p>
      <p>Your draft will stay in the editor. File access still depends on the upload location.</p>`,
          yes: { label: "Send privately" },
          no: { label: "Cancel", default: true },
          rejectClose: false
        });
        if (confirmed !== true) return false;
        return action({ whisper });
      }
      var publicPastes = /* @__PURE__ */ new WeakMap();
      function runChatAction(audience, kind, workflow) {
        const current = publicPastes.get(audience);
        if (!current?.()) return workflow();
        return runCoreAction("chat", kind, workflow);
      }
      function _clipboardRunChatWorkflow(target, action, event) {
        const draft = _clipboardGetChatDraft(target);
        if (draft !== "" && !event?.clipboardData?.files?.length && _clipboardReadDataTransferText(event?.clipboardData, "text/plain")) {
          return;
        }
        event?.preventDefault();
        event?.stopPropagation();
        if (draft === null) {
          ui.notifications.warn("Wait for the chat editor to finish loading before posting media.");
          return false;
        }
        const audience = draft ? void 0 : _clipboardGetChatAudience();
        const privateChat = Boolean(draft) || _clipboardIsPrivateChatAudience(audience);
        if (!privateChat) {
          const { editor } = _clipboardResolveChatComposer(target);
          if (editor) publicPastes.set(audience, () => editor.isConnected && _clipboardResolveChatComposer(target).editor === editor && _clipboardGetChatDraft(target) === "");
        }
        return _clipboardExecutePasteWorkflow(() => draft ? _clipboardConfirmPrivateChat(draft, action) : action(audience), {
          respectCopiedObjects: false,
          privateChat
        });
      }
      module.exports = {
        runChatAction,
        _clipboardResolveChatComposer,
        _clipboardGetChatDraft,
        _clipboardGetChatAudience,
        _clipboardIsPrivateChatAudience,
        _clipboardGetChatJournalReaders,
        _clipboardResolveWhisperRecipients,
        _clipboardRunChatWorkflow
      };
    }
  });

  // src/chat.js
  var require_chat = __commonJS({
    "src/chat.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { prepareVisualFile } = require_svg2();
      var { _clipboardEscapeHtml, _clipboardLog } = require_diagnostics();
      var { _clipboardGetMediaKind } = require_media();
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
        CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT
      } = require_constants();
      var { _clipboardGetChatMediaDisplayMode } = require_settings();
      var { _clipboardGetChatAudience } = require_chat_audience();
      var { _clipboardGetJournalPageUuid } = require_notes();
      var {
        _clipboardGetUploadDestination,
        _clipboardCreateFolderIfMissing,
        _clipboardUploadBlob,
        _clipboardCreateFreshMediaPath
      } = require_storage();
      var CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG = "playOnceNow";
      var CLIPBOARD_IMAGE_CHAT_AUDIO_AUTOPLAY_MAX_AGE_MS = 15e3;
      var CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY = /* @__PURE__ */ new Set();
      var CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY = /* @__PURE__ */ new Set();
      function _clipboardCreateChatMediaContent(path) {
        const mediaKind = _clipboardGetMediaKind({ src: path }) || "image";
        const displayMode = _clipboardGetChatMediaDisplayMode();
        const figure = document.createElement("figure");
        figure.className = "foundry-paste-eater-chat-message";
        const previewClassName = displayMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW ? "foundry-paste-eater-chat-full-preview" : "foundry-paste-eater-chat-thumbnail";
        if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY && mediaKind === "video") {
          const video = document.createElement("video");
          video.className = previewClassName;
          video.src = path;
          video.controls = true;
          video.loop = true;
          video.preload = "metadata";
          video.playsInline = true;
          figure.append(video);
        } else if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY) {
          const previewLink = document.createElement("a");
          previewLink.className = "foundry-paste-eater-chat-link";
          previewLink.href = path;
          previewLink.target = "_blank";
          previewLink.rel = "noopener noreferrer";
          const image = document.createElement("img");
          image.className = previewClassName;
          image.src = path;
          image.alt = "Pasted chat media";
          previewLink.append(image);
          figure.append(previewLink);
        }
        const caption = document.createElement("figcaption");
        const openLink = document.createElement("a");
        openLink.href = path;
        openLink.target = "_blank";
        openLink.rel = "noopener noreferrer";
        openLink.textContent = "Open full media";
        caption.append(openLink);
        figure.append(caption);
        return figure.outerHTML;
      }
      function _clipboardGetChatAudioAutoplayFlag(message) {
        return Boolean(message?.flags?.[CLIPBOARD_IMAGE_MODULE_ID]?.[CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG]);
      }
      function _clipboardQueueChatAudioAutoplay(messageId) {
        if (!messageId) return;
        CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.add(String(messageId));
      }
      function _clipboardResolveChatHtmlRoot(html) {
        if (!html) return null;
        if (typeof html.querySelector === "function") return html;
        if (html[0] && typeof html[0].querySelector === "function") return html[0];
        if (typeof html.get === "function") {
          const root = html.get(0);
          if (root && typeof root.querySelector === "function") return root;
        }
        return null;
      }
      function _clipboardShouldAutoplayChatAudio(message) {
        const messageId = String(message?.id || "");
        if (!messageId || message.visible === false || message.isContentVisible === false) return false;
        if (!_clipboardGetChatAudioAutoplayFlag(message)) return false;
        if (CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY.has(messageId)) return false;
        if (CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.has(messageId)) return true;
        const timestamp = Number(message?.timestamp);
        if (!Number.isFinite(timestamp)) return false;
        return Math.abs(Date.now() - timestamp) <= CLIPBOARD_IMAGE_CHAT_AUDIO_AUTOPLAY_MAX_AGE_MS;
      }
      function _clipboardMarkChatAudioAutoplayAttempted(messageId) {
        if (!messageId) return;
        const normalizedId = String(messageId);
        CLIPBOARD_IMAGE_PENDING_CHAT_AUDIO_AUTOPLAY.delete(normalizedId);
        CLIPBOARD_IMAGE_PLAYED_CHAT_AUDIO_AUTOPLAY.add(normalizedId);
      }
      function _clipboardCreateJournalPageContentLink({ entry, page, label = "Open PDF" } = {}) {
        const uuid = _clipboardGetJournalPageUuid(entry, page);
        if (!uuid) return "";
        return [
          '<a class="content-link" draggable="true" data-link=""',
          ` data-uuid="${_clipboardEscapeHtml(uuid)}"`,
          page?.id ? ` data-id="${_clipboardEscapeHtml(page.id)}"` : "",
          ' data-type="JournalEntryPage">',
          '<i class="fas fa-file-pdf" aria-hidden="true"></i>',
          _clipboardEscapeHtml(label),
          "</a>"
        ].join("");
      }
      function _clipboardCreateChatPdfContent({ entry, page, pdfData = {} } = {}) {
        const displayMode = _clipboardGetChatMediaDisplayMode();
        const figure = document.createElement("figure");
        figure.className = "foundry-paste-eater-chat-message foundry-paste-eater-chat-pdf-message";
        if (displayMode !== CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY) {
          const preview = document.createElement("div");
          preview.className = displayMode === CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW ? "foundry-paste-eater-chat-pdf-full-preview" : "foundry-paste-eater-chat-pdf-thumbnail";
          if (pdfData.previewSrc) {
            const image = document.createElement("img");
            image.src = pdfData.previewSrc;
            image.alt = `PDF preview: ${pdfData.name || "Pasted PDF"}`;
            preview.append(image);
          } else {
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-file-pdf foundry-paste-eater-chat-pdf-icon";
            icon.setAttribute("aria-hidden", "true");
            preview.append(icon);
          }
          figure.append(preview);
        }
        const caption = document.createElement("figcaption");
        caption.className = "foundry-paste-eater-chat-pdf-caption";
        const title = document.createElement("strong");
        title.textContent = pdfData.name || "Pasted PDF";
        caption.append(title);
        const linkContainer = document.createElement("div");
        linkContainer.innerHTML = _clipboardCreateJournalPageContentLink({
          entry,
          page,
          label: "Open PDF"
        });
        caption.append(linkContainer);
        if (pdfData.external) {
          const source = document.createElement("small");
          source.textContent = "External PDF URL";
          caption.append(source);
        }
        figure.append(caption);
        return figure.outerHTML;
      }
      function _clipboardCreateChatAudioContent(audioData = {}) {
        const figure = document.createElement("figure");
        figure.className = "foundry-paste-eater-chat-message foundry-paste-eater-chat-audio-message";
        const audio = document.createElement("audio");
        audio.className = "foundry-paste-eater-chat-audio";
        audio.src = audioData.src || "";
        audio.controls = true;
        audio.preload = "metadata";
        figure.append(audio);
        const caption = document.createElement("figcaption");
        caption.className = "foundry-paste-eater-chat-audio-caption";
        const title = document.createElement("strong");
        title.textContent = audioData.name || "Pasted Audio";
        caption.append(title);
        const linkContainer = document.createElement("div");
        const openLink = document.createElement("a");
        openLink.href = audioData.src || "";
        openLink.target = "_blank";
        openLink.rel = "noopener noreferrer";
        openLink.textContent = "Open audio";
        linkContainer.append(openLink);
        caption.append(linkContainer);
        if (audioData.external) {
          const source = document.createElement("small");
          source.textContent = "External audio URL";
          caption.append(source);
        }
        figure.append(caption);
        return figure.outerHTML;
      }
      function _clipboardSendChatCard(card, { options, whisper } = _clipboardGetChatAudience()) {
        const messageData = { ...card, user: game.user.id };
        if (whisper) {
          if (!whisper.length) throw new Error("No private media recipients were found.");
          messageData.whisper = whisper;
        } else {
          messageData.speaker = foundry.documents.ChatMessage.getSpeaker();
        }
        const message = !whisper && options ? foundry.documents.ChatMessage.create(messageData, options) : foundry.documents.ChatMessage.create(messageData);
        return Promise.resolve(message).then(recordCreated);
      }
      async function _clipboardCreateChatMessage(path, audience) {
        if (!path) {
          throw new Error("Cannot create a chat media message without a usable media path");
        }
        _clipboardLog("info", "Creating chat media message", {
          path,
          mediaKind: _clipboardGetMediaKind({ src: path }) || "image"
        });
        return _clipboardSendChatCard({ content: _clipboardCreateChatMediaContent(path) }, audience);
      }
      async function _clipboardCreatePdfChatMessage({ entry, page, pdfData = {} } = {}, audience) {
        if (!entry || !page) {
          throw new Error("Cannot create a chat PDF message without a journal PDF page");
        }
        _clipboardLog("info", "Creating chat PDF message", {
          entryId: entry.id || null,
          pageId: page.id || null,
          src: pdfData.src || null,
          external: Boolean(pdfData.external)
        });
        return _clipboardSendChatCard({ content: _clipboardCreateChatPdfContent({ entry, page, pdfData }) }, audience);
      }
      async function _clipboardCreateAudioChatMessage({ audioData = {}, playOnceNow = false } = {}, audience) {
        if (!audioData?.src) {
          throw new Error("Cannot create a chat audio message without a usable audio path");
        }
        _clipboardLog("info", "Creating chat audio message", {
          src: audioData.src || null,
          name: audioData.name || null,
          external: Boolean(audioData.external),
          playOnceNow
        });
        const messageData = {
          content: _clipboardCreateChatAudioContent(audioData),
          flags: {
            [CLIPBOARD_IMAGE_MODULE_ID]: {
              [CLIPBOARD_IMAGE_CHAT_AUDIO_PLAY_ONCE_FLAG]: Boolean(playOnceNow)
            }
          }
        };
        const createdMessage = await _clipboardSendChatCard(messageData, audience);
        if (playOnceNow) {
          _clipboardQueueChatAudioAutoplay(createdMessage?.id);
        }
        return createdMessage;
      }
      function _clipboardOnRenderChatMessageHTML(message, html) {
        if (!_clipboardShouldAutoplayChatAudio(message)) return;
        const root = _clipboardResolveChatHtmlRoot(html);
        const audio = root?.querySelector?.(".foundry-paste-eater-chat-audio");
        if (!audio || typeof audio.play !== "function") return;
        _clipboardMarkChatAudioAutoplayAttempted(message.id);
        audio.autoplay = true;
        try {
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch((error) => {
              _clipboardLog("warn", "Auto-play for a pasted chat audio card was blocked or failed.", {
                messageId: message?.id || null,
                error: error instanceof Error ? error.message : String(error || "")
              });
            });
          }
        } catch (error) {
          _clipboardLog("warn", "Auto-play for a pasted chat audio card threw synchronously.", {
            messageId: message?.id || null,
            error: error instanceof Error ? error.message : String(error || "")
          });
        }
      }
      async function _clipboardStoreChatImage(blob, check) {
        const destination = _clipboardGetUploadDestination({
          uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT
        });
        const original = blob;
        blob = await prepareVisualFile(blob);
        if (!blob) return false;
        check?.();
        blob = await require_upload_policy().prepareUpload(blob, destination, { field: "chat", original });
        check?.();
        require_budgets().checkOutput(blob);
        await _clipboardCreateFolderIfMissing(destination);
        check?.();
        return _clipboardCreateFreshMediaPath(await _clipboardUploadBlob(blob, destination));
      }
      async function _clipboardPostChatImage(blob, audience, check) {
        const path = await _clipboardStoreChatImage(blob, check);
        if (!path) return false;
        check?.();
        await _clipboardCreateChatMessage(path, audience);
        return true;
      }
      module.exports = {
        _clipboardSendChatCard,
        _clipboardStoreChatImage,
        _clipboardCreateChatMediaContent,
        _clipboardCreateJournalPageContentLink,
        _clipboardCreateChatPdfContent,
        _clipboardCreateChatAudioContent,
        _clipboardGetChatAudioAutoplayFlag,
        _clipboardQueueChatAudioAutoplay,
        _clipboardResolveChatHtmlRoot,
        _clipboardShouldAutoplayChatAudio,
        _clipboardMarkChatAudioAutoplayAttempted,
        _clipboardCreateChatMessage,
        _clipboardCreatePdfChatMessage,
        _clipboardCreateAudioChatMessage,
        _clipboardOnRenderChatMessageHTML,
        _clipboardPostChatImage
      };
    }
  });

  // src/paste/audio-workflows.js
  var require_audio_workflows = __commonJS({
    "src/paste/audio-workflows.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { verifyLocalFile } = require_media_response();
      var { CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO } = require_constants();
      var {
        _clipboardEscapeHtml,
        _clipboardDescribeDestinationForLog,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardCoerceAudioFile,
        _clipboardGetFilenameExtension,
        _clipboardGetFilenameFromUrl,
        _clipboardNormalizeAudioExtension,
        _clipboardNormalizeMimeType
      } = require_media();
      var { _clipboardLooksLikeAudioUrl } = require_clipboard();
      var {
        _clipboardGetUploadDestination,
        _clipboardHasCoreFileUploadPermissions,
        _clipboardCreateFolderIfMissing,
        _clipboardResolveAudioInputBlob,
        _clipboardUploadAudioBlob,
        _clipboardCreateFreshMediaPath
      } = require_storage();
      var {
        _clipboardCanUserModifyDocument,
        _clipboardGetControlledPlaceables,
        _clipboardIsCurrentCanvasContext,
        _clipboardCanCreateOnScene,
        _clipboardLevelData,
        _clipboardHasCanvasFocus,
        _clipboardIsMouseWithinCanvas,
        _clipboardResolvePasteContext
      } = require_context();
      var {
        _clipboardCanUseCanvasMedia,
        _clipboardCanUseChatMedia
      } = require_settings();
      var { _clipboardGetHiddenMode } = require_state();
      var { runChatAction } = require_chat_audience();
      var { _clipboardCreateAudioChatMessage } = require_chat();
      var {
        _clipboardGetFocusedAudioFieldTarget,
        _clipboardGetPlaylistById,
        _clipboardGetPlaylistTargetFromElement,
        _clipboardPopulateAudioFieldTarget
      } = require_field_targets();
      var { _clipboardAnnotateWorkflowError } = require_helpers();
      var CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME = "Pasted Audio";
      function _clipboardDescribeAudioInput(audioInput) {
        if (!audioInput) return null;
        if (audioInput.blob) {
          return {
            source: "blob",
            name: audioInput.blob.name || null,
            type: audioInput.blob.type || null,
            size: audioInput.blob.size ?? null
          };
        }
        return {
          source: "url",
          url: audioInput.url || null
        };
      }
      function _clipboardGetAudioFilename(audioInput = {}, blob = null) {
        const source = blob || audioInput.blob;
        const file = _clipboardCoerceAudioFile(source, { explicitAudioContext: true });
        if (file) return file.name;
        const candidate = blob?.name || audioInput.blob?.name || _clipboardGetFilenameFromUrl(audioInput.url) || "Pasted Audio.mp3";
        const extension = _clipboardNormalizeAudioExtension(_clipboardGetFilenameExtension(candidate));
        if (extension) return candidate.replace(/\.(midi)(?=$|[?#])/i, ".mid");
        return `${candidate.replace(/\.[^./]+$/, "") || "Pasted Audio"}.mp3`;
      }
      function _clipboardGetAudioDisplayName(audioInput = {}, blob = null) {
        return _clipboardGetAudioFilename(audioInput, blob).replace(/\.[^./]+$/i, "") || "Pasted Audio";
      }
      function _clipboardIsBlockedDirectAudioUrlDownload(audioInput, error) {
        return Boolean(
          error?.clipboardBlockedDirectAudioUrl || audioInput?.url && error instanceof Error && error.message.startsWith("Failed to download pasted audio URL from ")
        );
      }
      function _clipboardCanUseExternalAudioUrlFallback(audioInput, error) {
        return Boolean(
          _clipboardIsBlockedDirectAudioUrlDownload(audioInput, error) && _clipboardLooksLikeAudioUrl(audioInput.url, { explicitAudioContext: true })
        );
      }
      function _clipboardDescribeAttemptedAudioContent({ blob, audioInput } = {}) {
        const candidateBlob = blob || audioInput?.blob || null;
        const candidateType = _clipboardNormalizeMimeType(candidateBlob?.type || "");
        if (candidateType) return `audio (${candidateType})`;
        return "audio";
      }
      async function _clipboardResolveAudioResource(audioInput, { beforeUpload, chat = false } = {}) {
        if (!audioInput) return null;
        let blob = audioInput.blob || null;
        let external = false;
        let src = "";
        try {
          blob = blob || await _clipboardResolveAudioInputBlob(audioInput, {
            explicitAudioContext: true
          });
        } catch (error) {
          if (audioInput.check || !_clipboardCanUseExternalAudioUrlFallback(audioInput, error)) throw error;
          external = true;
          src = audioInput.url;
          _clipboardLog("warn", "Direct audio URL download failed; falling back to the original audio URL", {
            audioInput: _clipboardDescribeAudioInput(audioInput),
            error: _clipboardSerializeError(error)
          });
        }
        const name = _clipboardGetAudioDisplayName(audioInput, blob);
        if (external) {
          return {
            src,
            name,
            external: true
          };
        }
        if (!blob) return null;
        const audioFile = _clipboardCoerceAudioFile(blob, { explicitAudioContext: true });
        if (!audioFile || /codecs\s*=/i.test(blob.type) && !document.createElement("audio").canPlayType(blob.type)) {
          throw new Error("Unsupported audio format. Export the recording as WAV or MP3 and try again.");
        }
        const verified = await verifyLocalFile(audioFile, "audio");
        const destination = _clipboardGetUploadDestination({
          uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO
        });
        beforeUpload?.();
        const approved = await require_upload_policy().prepareUpload(verified, destination, { field: "audio", also: chat ? "chat" : null });
        beforeUpload?.();
        require_budgets().checkOutput(approved);
        await _clipboardCreateFolderIfMissing(destination);
        beforeUpload?.();
        const uploadPath = await _clipboardUploadAudioBlob(approved, destination);
        _clipboardLog("info", "Resolved pasted audio resource", {
          name,
          src: uploadPath,
          destination: _clipboardDescribeDestinationForLog(destination),
          audioInput: _clipboardDescribeAudioInput(audioInput),
          mimeType: _clipboardNormalizeMimeType(blob.type) || null
        });
        return {
          src: _clipboardCreateFreshMediaPath(uploadPath),
          name,
          external: false
        };
      }
      function _clipboardPromptChatAudioBehavior() {
        return new Promise((resolve) => {
          let settled = false;
          const settle = (behavior) => {
            if (settled) return;
            settled = true;
            resolve(behavior);
          };
          const defaultBehavior = { playOnceNow: false };
          const DialogConstructor = globalThis.Dialog;
          if (typeof DialogConstructor !== "function") {
            settle(defaultBehavior);
            return;
          }
          new DialogConstructor({
            title: "Post Audio to Chat",
            content: "<p>Choose how this pasted audio should be posted to chat.</p>",
            buttons: {
              card: {
                label: "Audio card only",
                callback: () => settle(defaultBehavior)
              },
              playNow: {
                label: "Audio card + play once now",
                callback: () => settle({ playOnceNow: true })
              },
              cancel: { label: "Cancel", callback: () => settle(null) }
            },
            default: "card",
            close: () => settle(null)
          }).render(true);
        });
      }
      async function _clipboardHandleChatAudioInput(audioInput, audience) {
        if (!_clipboardCanUseChatMedia()) return false;
        try {
          const behavior = audioInput?.pasteAction === "quiet" ? { playOnceNow: false } : await _clipboardPromptChatAudioBehavior();
          if (!behavior) return false;
          audioInput.check?.();
          const audioData = await _clipboardResolveAudioResource(audioInput, { beforeUpload: audioInput.check, chat: true });
          if (!audioData?.src) return false;
          audioInput.check?.();
          await runChatAction(audience, "audio", () => _clipboardCreateAudioChatMessage({
            audioData,
            playOnceNow: Boolean(behavior?.playOnceNow)
          }, audience));
          return true;
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({ audioInput })
          });
        }
      }
      function selectedSounds() {
        if (!canvas.sounds || canvas.activeLayer !== canvas.sounds) return [];
        return _clipboardGetControlledPlaceables(canvas.sounds).map((sound) => sound.controlled === false ? null : sound.document);
      }
      function editableSound(sound) {
        return Boolean(sound?.id && sound.documentName === "AmbientSound" && !sound.locked && canvas.scene.sounds.get(sound.id) === sound && _clipboardCanUserModifyDocument(sound));
      }
      function canPlaceSound(context) {
        return _clipboardIsMouseWithinCanvas(context?.mousePos) && _clipboardCanCreateOnScene("AmbientSound");
      }
      function _clipboardCanPasteAudioToCanvasContext(context) {
        if (!_clipboardIsCurrentCanvasContext(context, { kind: "audio" }) || !_clipboardHasCoreFileUploadPermissions()) return false;
        if (context?.requireCanvasFocus && !_clipboardHasCanvasFocus()) return false;
        const sounds = selectedSounds();
        return sounds.every(editableSound) && (sounds.length === 1 || canPlaceSound(context));
      }
      function _clipboardPromptCanvasAudioBehavior(sounds = [], canCreate = true) {
        return new Promise((resolve) => {
          let settled = false;
          const settle = (behavior) => {
            if (settled) return;
            settled = true;
            resolve(behavior);
          };
          const defaultBehavior = { repeat: false };
          const DialogConstructor = globalThis.Dialog;
          if (typeof DialogConstructor !== "function") {
            settle(sounds.length ? null : defaultBehavior);
            return;
          }
          const target = sounds.length === 1 ? sounds[0] : null;
          let content = "<p>Choose how this pasted audio should be added to the scene.</p>";
          if (target) {
            const name = _clipboardEscapeHtml(target.name || "Ambient Sound");
            content = "<p>Replace the recording for <strong>" + name + "</strong> at (" + target.x + ", " + target.y + ")? Its placement and playback settings stay the same.</p>";
          } else if (sounds.length) {
            content = "<p>Several sounds are selected. Select just one to replace its recording, or create a separate sound.</p>";
          }
          new DialogConstructor({
            title: sounds.length ? "Paste into Ambient Sounds" : "Create Ambient Sound",
            content,
            buttons: {
              ...target && { replace: { label: "Replace recording", callback: () => settle({ replace: true }) } },
              ...canCreate && {
                sound: {
                  label: sounds.length ? "New sound" : "Ambient sound",
                  callback: () => settle(defaultBehavior)
                },
                loop: {
                  label: sounds.length ? "New loop" : "Ambient loop",
                  callback: () => settle({ repeat: true })
                }
              },
              cancel: { label: "Cancel", callback: () => settle(null) }
            },
            default: sounds.length ? "cancel" : "sound",
            close: () => settle(null)
          }, sounds.length ? { width: 540 } : {}).render(true);
        });
      }
      function _clipboardGetAmbientSoundFallbackRadius() {
        const gridDistance = Number(canvas?.scene?.grid?.distance || canvas?.dimensions?.distance || canvas?.grid?.distance || 5);
        return Number.isFinite(gridDistance) && gridDistance > 0 ? gridDistance * 3 : 15;
      }
      function _clipboardClonePaletteData(data) {
        if (!data || typeof data !== "object") return {};
        if (typeof foundry?.utils?.deepClone === "function") return foundry.utils.deepClone(data);
        return { ...data };
      }
      function _clipboardGetAmbientSoundPaletteData(context) {
        const paletteCreateData = canvas?.sounds?.paletteCreateData;
        if (typeof paletteCreateData === "function") {
          try {
            return _clipboardClonePaletteData(paletteCreateData({
              x: context?.mousePos?.x,
              y: context?.mousePos?.y
            }));
          } catch (error) {
            _clipboardLog("debug", "Failed to read Foundry AmbientSound palette defaults; using module defaults", {
              error: _clipboardSerializeError(error)
            });
            return {};
          }
        }
        return _clipboardClonePaletteData(paletteCreateData);
      }
      function _clipboardCreateAmbientSoundData(audioData, behavior, context) {
        const fallbackData = {
          radius: _clipboardGetAmbientSoundFallbackRadius(),
          volume: 0.5,
          easing: true,
          walls: true
        };
        const paletteData = _clipboardGetAmbientSoundPaletteData(context);
        return {
          ...fallbackData,
          ...paletteData,
          ..._clipboardLevelData("AmbientSound"),
          name: audioData.name || "Pasted Audio",
          path: audioData.src,
          x: context.mousePos.x,
          y: context.mousePos.y,
          repeat: Boolean(behavior?.repeat),
          hidden: _clipboardGetHiddenMode()
        };
      }
      async function _clipboardCreateAmbientSound(audioData, behavior, context) {
        const createData = [_clipboardCreateAmbientSoundData(audioData, behavior, context)];
        recordCreated(await canvas.scene.createEmbeddedDocuments("AmbientSound", createData));
        _clipboardLog("info", "Created AmbientSound from pasted audio", {
          src: audioData.src || null,
          name: audioData.name || null,
          repeat: Boolean(behavior?.repeat),
          mousePos: context.mousePos
        });
        return true;
      }
      async function _clipboardHandleCanvasAudioInput(audioInput, options = {}) {
        if (!canvas?.ready || !canvas.scene) return false;
        if (!_clipboardCanUseCanvasMedia()) return false;
        try {
          const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
          if (!_clipboardCanPasteAudioToCanvasContext(context)) {
            _clipboardLog("info", "Skipping canvas audio paste because the current context is not eligible", {
              context
            });
            return false;
          }
          const sounds = selectedSounds();
          const target = sounds.length === 1 ? sounds[0] : null;
          const { path, x, y, name } = target || {};
          const behavior = !sounds.length && ["once", "loop"].includes(context.pasteAction) ? { repeat: context.pasteAction === "loop" } : await _clipboardPromptCanvasAudioBehavior(sounds, canPlaceSound(context));
          if (!behavior) return false;
          const checkScene = () => {
            const current = selectedSounds();
            if (!_clipboardIsCurrentCanvasContext(context, { kind: "audio" }) || !_clipboardCanUseCanvasMedia() || !_clipboardHasCoreFileUploadPermissions() || current.length !== sounds.length || current.some((sound) => !sounds.includes(sound) || !editableSound(sound)) || (behavior.replace ? target.path !== path || target.x !== x || target.y !== y || target.name !== name : !canPlaceSound(context))) {
              throw new Error("The active Scene, Level, sound or permissions changed. Paste the sound again.");
            }
          };
          checkScene();
          const audioData = await _clipboardResolveAudioResource(audioInput, { beforeUpload: checkScene });
          checkScene();
          if (!audioData?.src) return false;
          if (behavior.replace) {
            await target.update({ path: audioData.src });
            return true;
          }
          return _clipboardCreateAmbientSound(audioData, behavior, context);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({ audioInput })
          });
        }
      }
      function _clipboardGetPlaylistDocumentClass() {
        return foundry?.documents?.Playlist || globalThis.Playlist || CONFIG?.Playlist?.documentClass || null;
      }
      function _clipboardGetAllPlaylists() {
        const playlists = game?.playlists;
        if (Array.isArray(playlists?.contents)) return playlists.contents.filter(Boolean);
        if (typeof playlists?.values === "function") return Array.from(playlists.values()).filter(Boolean);
        return [];
      }
      function _clipboardFindDefaultAudioPlaylist() {
        return _clipboardGetAllPlaylists().find((playlist) => playlist?.name === CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME) || null;
      }
      function _clipboardCanCreatePlaylist() {
        if (game.user?.isGM) return true;
        const PlaylistDocument = _clipboardGetPlaylistDocumentClass();
        if (typeof PlaylistDocument?.canUserCreate === "function") {
          return Boolean(PlaylistDocument.canUserCreate(game.user));
        }
        return false;
      }
      async function _clipboardGetOrCreateDefaultAudioPlaylist() {
        const existingPlaylist = _clipboardFindDefaultAudioPlaylist();
        if (existingPlaylist) {
          if (!_clipboardCanUserModifyDocument(existingPlaylist, "update")) {
            throw new Error(`You do not have permission to add sounds to the ${CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME} playlist.`);
          }
          return existingPlaylist;
        }
        if (!_clipboardCanCreatePlaylist()) {
          throw new Error("You do not have permission to create a playlist for pasted audio.");
        }
        const PlaylistDocument = _clipboardGetPlaylistDocumentClass();
        if (!PlaylistDocument?.create) {
          throw new Error("Playlist creation is unavailable for pasted audio.");
        }
        const playlist = await PlaylistDocument.create({
          name: CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME,
          mode: CONST?.PLAYLIST_MODES?.DISABLED ?? -1
        });
        return recordCreated(playlist);
      }
      function _clipboardCanUpdatePlaylistSound(playlistSound) {
        return _clipboardCanUserModifyDocument(playlistSound, "update") && (!playlistSound?.parent || _clipboardCanUserModifyDocument(playlistSound.parent, "update"));
      }
      async function _clipboardPopulatePlaylistSound(playlistSound, audioData) {
        if (!_clipboardCanUpdatePlaylistSound(playlistSound)) {
          throw new Error("You do not have permission to update that playlist sound.");
        }
        const updateData = {
          path: audioData.src
        };
        if (!playlistSound.name) updateData.name = audioData.name || "Pasted Audio";
        await playlistSound.update(updateData);
        _clipboardLog("info", "Updated PlaylistSound from pasted audio", {
          playlistSoundId: playlistSound.id || null,
          playlistId: playlistSound.parent?.id || null,
          src: audioData.src || null
        });
        return true;
      }
      async function _clipboardAddAudioToPlaylist(playlist, audioData) {
        if (!_clipboardCanUserModifyDocument(playlist, "update")) {
          throw new Error("You do not have permission to add sounds to that playlist.");
        }
        if (typeof playlist?.createEmbeddedDocuments !== "function") {
          throw new Error("Playlist sound creation is unavailable for pasted audio.");
        }
        const created = await playlist.createEmbeddedDocuments("PlaylistSound", [{
          name: audioData.name || "Pasted Audio",
          path: audioData.src
        }]);
        recordCreated(created);
        _clipboardLog("info", "Added PlaylistSound from pasted audio", {
          playlistId: playlist.id || null,
          src: audioData.src || null,
          name: audioData.name || null
        });
        return true;
      }
      async function _clipboardResolvePlaylistAudioTarget(target) {
        const playlistTarget = target?.inPlaylistUi || target?.playlist || target?.playlistSound ? target : _clipboardGetPlaylistTargetFromElement(target);
        if (!playlistTarget?.inPlaylistUi && !playlistTarget?.playlist && !playlistTarget?.playlistSound) return null;
        return playlistTarget;
      }
      function chooseTrackAction(playlist, sound) {
        if (typeof globalThis.Dialog !== "function") return null;
        return new Promise((resolve) => {
          new globalThis.Dialog({
            title: "Paste audio into Playlist",
            content: `<p>Replace the recording for <strong>${_clipboardEscapeHtml(sound.name)}</strong>
        or add a new track to <strong>${_clipboardEscapeHtml(playlist.name)}</strong>?</p>`,
            buttons: {
              replace: { label: "Replace recording", callback: () => resolve("replace") },
              add: { label: "Add track", callback: () => resolve("add") },
              cancel: { label: "Cancel", callback: () => resolve(null) }
            },
            default: "cancel",
            close: () => resolve(null)
          }).render(true);
        });
      }
      async function _clipboardHandlePlaylistAudioInput(audioInput, target) {
        const playlistTarget = await _clipboardResolvePlaylistAudioTarget(target);
        if (!playlistTarget) return false;
        try {
          let checkTarget2 = function() {
            if (playlist && _clipboardGetPlaylistById(playlist.id) !== playlist || sound && (!parent || parent.sounds?.get?.(sound.id) !== sound) || !parent && playlist !== _clipboardFindDefaultAudioPlaylist()) {
              throw new Error("The Playlist or track changed. Select it again before pasting.");
            }
            if (sound && !_clipboardCanUpdatePlaylistSound(sound)) {
              throw new Error("You do not have permission to update that playlist sound.");
            }
            if (playlist && !_clipboardCanUserModifyDocument(playlist, "update")) {
              throw new Error(parent ? "You do not have permission to add sounds to that playlist." : "You do not have permission to add sounds to the Pasted Audio playlist.");
            }
            if (!playlist && !_clipboardCanCreatePlaylist()) {
              throw new Error("You do not have permission to create a playlist for pasted audio.");
            }
          };
          var checkTarget = checkTarget2;
          const sound = playlistTarget.playlistSound;
          const parent = playlistTarget.playlist || sound?.parent;
          const playlist = parent || _clipboardFindDefaultAudioPlaylist();
          checkTarget2();
          const action = sound ? await chooseTrackAction(playlist, sound) : "add";
          if (!action) return false;
          checkTarget2();
          const audioData = await _clipboardResolveAudioResource(audioInput, { beforeUpload: checkTarget2 });
          if (!audioData?.src) return false;
          checkTarget2();
          if (action === "replace") return _clipboardPopulatePlaylistSound(sound, audioData);
          return _clipboardAddAudioToPlaylist(playlist || await _clipboardGetOrCreateDefaultAudioPlaylist(), audioData);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({ audioInput })
          });
        }
      }
      function _clipboardCanPopulateAudioFieldTarget(target) {
        if (!target?.documentName) return false;
        if (target.documentName === "ChatMessage") {
          return _clipboardCanUseChatMedia() && _clipboardCanUserModifyDocument(target.document, "update");
        }
        if (target.documentName === "AmbientSound") {
          return _clipboardCanUseCanvasMedia() && _clipboardCanUserModifyDocument(target.document, "update");
        }
        if (target.documentName === "PlaylistSound") {
          const sound = target.document;
          return _clipboardCanUpdatePlaylistSound(sound) && sound.parent?.sounds?.get?.(sound.id) === sound && _clipboardGetPlaylistById(sound.parent.id) === sound.parent;
        }
        return false;
      }
      async function _clipboardHandleAudioFieldInput(audioInput, target) {
        const audioFieldTarget = target?.field ? target : _clipboardGetFocusedAudioFieldTarget(target);
        if (!audioFieldTarget) return false;
        if (!_clipboardCanPopulateAudioFieldTarget(audioFieldTarget)) return false;
        try {
          const audioData = await _clipboardResolveAudioResource(audioInput);
          if (!audioData?.src) return false;
          return _clipboardPopulateAudioFieldTarget(audioFieldTarget, audioData.src, audioInput);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedAudioContent({ audioInput })
          });
        }
      }
      module.exports = {
        CLIPBOARD_IMAGE_DEFAULT_AUDIO_PLAYLIST_NAME,
        _clipboardDescribeAudioInput,
        _clipboardGetAudioFilename,
        _clipboardGetAudioDisplayName,
        _clipboardIsBlockedDirectAudioUrlDownload,
        _clipboardCanUseExternalAudioUrlFallback,
        _clipboardDescribeAttemptedAudioContent,
        _clipboardResolveAudioResource,
        _clipboardPromptChatAudioBehavior,
        _clipboardHandleChatAudioInput,
        _clipboardCanPasteAudioToCanvasContext,
        _clipboardPromptCanvasAudioBehavior,
        _clipboardGetAmbientSoundFallbackRadius,
        _clipboardGetAmbientSoundPaletteData,
        _clipboardCreateAmbientSoundData,
        _clipboardCreateAmbientSound,
        _clipboardHandleCanvasAudioInput,
        _clipboardGetPlaylistDocumentClass,
        _clipboardGetAllPlaylists,
        _clipboardFindDefaultAudioPlaylist,
        _clipboardCanCreatePlaylist,
        _clipboardGetOrCreateDefaultAudioPlaylist,
        _clipboardCanUpdatePlaylistSound,
        _clipboardPopulatePlaylistSound,
        _clipboardAddAudioToPlaylist,
        _clipboardResolvePlaylistAudioTarget,
        _clipboardHandlePlaylistAudioInput,
        _clipboardCanPopulateAudioFieldTarget,
        _clipboardHandleAudioFieldInput
      };
    }
  });

  // src/paste/pdf-workflows.js
  var require_pdf_workflows = __commonJS({
    "src/paste/pdf-workflows.js"(exports, module) {
      var { verifyLocalFile } = require_media_response();
      var { checkArtifacts } = require_artifacts();
      var { bounded, check, checkDimensions, limits } = require_budgets();
      var { CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF, CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING } = require_constants();
      var {
        _clipboardDescribeDestinationForLog,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardGetFilenameExtension,
        _clipboardGetFilenameFromUrl,
        _clipboardNormalizeMimeType
      } = require_media();
      var {
        _clipboardLooksLikePdfUrl
      } = require_clipboard();
      var {
        _clipboardGetUploadDestination,
        _clipboardHasCoreFileUploadPermissions,
        _clipboardCreateFolderIfMissing,
        _clipboardResolvePdfInputBlob,
        _clipboardUploadBlob,
        _clipboardUploadPdfBlob,
        _clipboardCreateFreshMediaPath
      } = require_storage();
      var {
        _clipboardCanUserModifyDocument,
        _clipboardGetControlledPlaceables,
        _clipboardIsCurrentCanvasContext,
        _clipboardHasCanvasFocus,
        _clipboardIsMouseWithinCanvas,
        _clipboardResolvePasteContext
      } = require_context();
      var {
        _clipboardCanUseCanvasText,
        _clipboardUserMeetsMinimumRole,
        _clipboardCanUseChatMedia
      } = require_settings();
      var {
        _clipboardAppendPdfPageToSceneNote,
        _clipboardAttachPlaceablePdf,
        _clipboardGetAssociatedTextNoteData,
        _clipboardCreatePdfJournalEntry,
        _clipboardCreateStandalonePdfNote
      } = require_notes();
      var { runChatAction, _clipboardGetChatAudience, _clipboardGetChatJournalReaders, _clipboardIsPrivateChatAudience } = require_chat_audience();
      var { _clipboardCreatePdfChatMessage } = require_chat();
      var {
        _clipboardGetFocusedPdfFieldTarget,
        _clipboardIsCurrentFieldTarget,
        _clipboardPopulatePdfFieldTarget
      } = require_field_targets();
      var {
        _clipboardAnnotateWorkflowError
      } = require_helpers();
      var {
        _clipboardRequireJournalCreation,
        _clipboardRequireNoteCreation,
        _clipboardJournalSelectionGuard,
        _clipboardApplyJournalSelection
      } = require_journal_targets();
      function _clipboardDescribePdfInput(pdfInput) {
        if (!pdfInput) return null;
        if (pdfInput.blob) {
          return {
            source: "blob",
            name: pdfInput.blob.name || null,
            type: pdfInput.blob.type || null,
            size: pdfInput.blob.size ?? null
          };
        }
        return {
          source: "url",
          url: pdfInput.url || null
        };
      }
      function _clipboardGetPdfFilename(pdfInput = {}, blob = null) {
        const candidate = blob?.name || pdfInput.blob?.name || _clipboardGetFilenameFromUrl(pdfInput.url) || "Pasted PDF.pdf";
        return _clipboardGetFilenameExtension(candidate) === "pdf" ? candidate : `${candidate.replace(/\.[^./]+$/, "") || "Pasted PDF"}.pdf`;
      }
      function _clipboardGetPdfDisplayName(pdfInput = {}, blob = null) {
        return _clipboardGetPdfFilename(pdfInput, blob).replace(/\.pdf$/i, "") || "Pasted PDF";
      }
      function _clipboardSanitizePdfPreviewBaseName(name) {
        return String(name || "pasted-pdf").trim().replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "pasted-pdf";
      }
      function _clipboardIsBlockedDirectPdfUrlDownload(pdfInput, error) {
        return Boolean(
          pdfInput?.url && error instanceof Error && error.message.startsWith("Failed to download pasted PDF URL from ")
        );
      }
      function _clipboardCanUseExternalPdfUrlFallback(pdfInput, error) {
        return Boolean(
          _clipboardIsBlockedDirectPdfUrlDownload(pdfInput, error) && _clipboardLooksLikePdfUrl(pdfInput.url)
        );
      }
      async function _clipboardRenderPdfPreviewBlobWithPdfJs(blob, name) {
        const pdfjs = globalThis.pdfjsLib || globalThis.PDFJS || null;
        if (!pdfjs?.getDocument || typeof document === "undefined" || typeof document.createElement !== "function") return null;
        const rules = limits();
        if (!blob || !rules.previewPages) return null;
        check(blob.size, rules.memory, "working memory bytes");
        let loadingTask, renderTask, canvasElement;
        try {
          return await bounded(async (signal) => {
            const data = new Uint8Array(await _clipboardReadPdfPreviewArrayBuffer(blob));
            signal.throwIfAborted();
            loadingTask = pdfjs.getDocument({ data, isEvalSupported: false, disableAutoFetch: true });
            const pdfDocument = await (loadingTask?.promise || loadingTask);
            signal.throwIfAborted();
            const firstPage = await pdfDocument.getPage(1);
            const { width, height } = firstPage.getViewport({ scale: 1 });
            const scale = Math.min(
              1,
              360 / width,
              rules.previewEdge / Math.max(width, height),
              Math.sqrt(rules.previewPixels / (width * height))
            );
            const viewport = firstPage.getViewport({ scale });
            signal.throwIfAborted();
            const w = Math.ceil(viewport.width);
            const h = Math.ceil(viewport.height);
            checkDimensions(w, h);
            check(Math.max(w, h), rules.previewEdge, "preview edge");
            check(w * h, rules.previewPixels, "preview pixels");
            check(blob.size + w * h * 8, rules.memory, "preview memory bytes");
            canvasElement = document.createElement("canvas");
            canvasElement.width = w;
            canvasElement.height = h;
            const context = canvasElement.getContext("2d");
            if (!context) return null;
            renderTask = firstPage.render({ canvasContext: context, viewport });
            await (renderTask?.promise || renderTask);
            signal.throwIfAborted();
            const previewBlob = await new Promise((resolve) => {
              canvasElement.toBlob(resolve, "image/png");
            });
            if (!previewBlob?.size || previewBlob.type !== "image/png") return null;
            check(previewBlob.size, rules.previewBytes, "preview bytes");
            return new File(
              [previewBlob],
              `${_clipboardSanitizePdfPreviewBaseName(name)}-preview.png`,
              { type: "image/png" }
            );
          }, void 0, void 0, rules.previewMs);
        } finally {
          renderTask?.cancel?.();
          if (canvasElement) canvasElement.width = canvasElement.height = 0;
          await loadingTask?.destroy?.();
        }
      }
      async function _clipboardReadPdfPreviewArrayBuffer(blob) {
        if (typeof blob?.arrayBuffer === "function") return blob.arrayBuffer();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(reader.error || new Error("Failed to read PDF preview data"));
          reader.readAsArrayBuffer(blob);
        });
      }
      async function _clipboardTryCreatePdfPreviewBlob(pdfInput, blob = pdfInput?.blob || null, name = "") {
        try {
          const preview = await _clipboardRenderPdfPreviewBlobWithPdfJs(blob, name);
          if (preview) checkArtifacts([{ kind: "original", size: blob.size }, { kind: "preview", size: preview.size }]);
          return preview;
        } catch (error) {
          _clipboardLog("debug", "Using the generic PDF icon.", { budget: Boolean(error?.clipboardBudget) });
          return null;
        }
      }
      async function _clipboardTryUploadPdfPreviewBlob(previewBlob, destination) {
        if (!previewBlob) return "";
        try {
          const previewPath = await _clipboardUploadBlob(previewBlob, destination, { artifact: "preview" });
          return _clipboardCreateFreshMediaPath(previewPath);
        } catch (error) {
          _clipboardLog("warn", "PDF preview upload failed; continuing with the generic PDF icon fallback", {
            destination: _clipboardDescribeDestinationForLog(destination),
            error: _clipboardSerializeError(error)
          });
          return "";
        }
      }
      async function _clipboardResolvePdfResource(pdfInput, { beforeUpload, preview = true, chat = false } = {}) {
        if (!pdfInput) return null;
        let blob = pdfInput.blob || null;
        let external = false;
        let src = "";
        try {
          blob = blob || await _clipboardResolvePdfInputBlob(pdfInput);
        } catch (error) {
          if (pdfInput.check || !_clipboardCanUseExternalPdfUrlFallback(pdfInput, error)) throw error;
          external = true;
          src = pdfInput.url;
          _clipboardLog("warn", "Direct PDF URL download failed; falling back to the original PDF URL", {
            pdfInput: _clipboardDescribePdfInput(pdfInput),
            error: _clipboardSerializeError(error)
          });
        }
        const name = _clipboardGetPdfDisplayName(pdfInput, blob);
        if (external) {
          return {
            src,
            name,
            previewSrc: "",
            external: true
          };
        }
        if (!blob) return null;
        blob = await verifyLocalFile(blob, "PDF");
        const destination = _clipboardGetUploadDestination({
          uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF
        });
        blob = await require_upload_policy().prepareUpload(blob, destination, { field: "pdf", also: chat ? "chat" : null });
        checkArtifacts([{ kind: "original", size: blob.size }]);
        let previewBlob = preview && blob.size < limits().stored && await _clipboardTryCreatePdfPreviewBlob(pdfInput, blob, name);
        if (previewBlob) {
          try {
            previewBlob = await require_upload_policy().prepareUpload(
              previewBlob,
              destination,
              { field: "preview", also: chat ? "chat" : null, optional: true }
            );
          } catch (error) {
            if (!error.clipboardFileRejected) throw error;
            previewBlob = null;
          }
        }
        const checkTarget = () => {
          beforeUpload?.();
          const now = _clipboardGetUploadDestination({ uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF });
          if (!_clipboardHasCoreFileUploadPermissions() || ["source", "target", "bucket", "endpoint"].some((key) => now[key] !== destination[key])) {
            throw new Error("The PDF destination or upload permissions changed during paste.");
          }
        };
        checkTarget();
        await _clipboardCreateFolderIfMissing(destination);
        checkTarget();
        const uploadPath = await _clipboardUploadPdfBlob(blob, destination);
        checkTarget();
        const previewSrc = await _clipboardTryUploadPdfPreviewBlob(previewBlob, destination);
        if (previewBlob) checkTarget();
        _clipboardLog("info", "Resolved pasted PDF resource", {
          name,
          src: uploadPath,
          previewSrc: previewSrc || null,
          destination: _clipboardDescribeDestinationForLog(destination),
          pdfInput: _clipboardDescribePdfInput(pdfInput),
          mimeType: _clipboardNormalizeMimeType(blob.type) || null
        });
        return {
          src: _clipboardCreateFreshMediaPath(uploadPath),
          name,
          previewSrc,
          external: false
        };
      }
      function _clipboardGetControlledSceneNoteDocuments() {
        return _clipboardGetControlledPlaceables(canvas?.notes).map((placeable) => placeable.document);
      }
      function _clipboardCanPastePdfToCanvasContext(context, selectedNoteDocuments) {
        if (!_clipboardIsCurrentCanvasContext(context)) return false;
        if (context?.requireCanvasFocus && !_clipboardHasCanvasFocus()) return false;
        if (selectedNoteDocuments.length || selectedPdfObjects(context).length) return true;
        return _clipboardIsMouseWithinCanvas(context?.mousePos);
      }
      function selectedPdfObjects(context) {
        const target = context?.replacementTarget;
        if (!["Token", "Tile"].includes(target?.documentName)) return [];
        return target.selectedDocuments || target.documents || [];
      }
      function checkHandoutTarget(document2) {
        if (document2.locked || !_clipboardCanUserModifyDocument(document2)) {
          throw new Error("Every selected Token or Tile must be editable to attach a handout.");
        }
        const link = _clipboardGetAssociatedTextNoteData(document2);
        if (!link) _clipboardRequireJournalCreation();
        else if (!link.entryId || !_clipboardCanUserModifyDocument(game.journal.get(link.entryId))) {
          throw new Error("A linked Journal is missing or cannot be updated.");
        }
        const pin = link?.noteId && canvas.scene.notes.get(link.noteId);
        if (!pin) _clipboardRequireNoteCreation();
        else if (pin.entryId !== link.entryId || pin.locked || !_clipboardCanUserModifyDocument(pin)) {
          throw new Error("Check each linked Note and its Journal before attaching the PDF.");
        }
      }
      function chooseHandoutDestination(documents, context) {
        if (typeof globalThis.Dialog !== "function") return null;
        const count = documents.length;
        const kind = context.replacementTarget.documentName;
        const links = documents.map((doc) => _clipboardGetAssociatedTextNoteData(doc)?.entryId).filter(Boolean);
        const existing = new Set(links).size;
        const created = count - links.length;
        const standalone = _clipboardIsMouseWithinCanvas(context.mousePos);
        const scope = [
          existing && "Add one page per linked Journal (" + existing + "). Existing access stays unchanged.",
          created && "Create a linked Journal and Note for each unlinked object (" + created + ").",
          standalone && "A separate handout creates one independent Journal and Note at the pointer.",
          (created || standalone) && "<strong>New Journals give all players Observer access, including to future text pages.</strong>"
        ].filter(Boolean);
        return new Promise((resolve) => {
          new globalThis.Dialog({
            title: "Attach PDF handout",
            content: "<p>" + count + " selected " + kind + (count === 1 ? "" : "s") + "</p><p>" + scope.join("</p><p>") + "</p>",
            buttons: {
              attach: { label: count === 1 ? "Attach to " + kind : "Attach to all", callback: () => resolve("attach") },
              ...standalone && { separate: { label: "Create separately", callback: () => resolve("separate") } },
              cancel: { label: "Cancel", callback: () => resolve(null) }
            },
            default: count === 1 && existing ? "attach" : "cancel",
            close: () => resolve(null)
          }, { width: 480 }).render(true);
        });
      }
      function _clipboardCheckPdfDestination(document2) {
        if (document2.locked || !_clipboardCanUserModifyDocument(document2)) {
          throw new Error("Selected scene notes must be editable before a pasted PDF can be attached to them.");
        }
        if (!document2.entryId) return _clipboardRequireJournalCreation();
        if (!_clipboardCanUserModifyDocument(game.journal?.get?.(document2.entryId))) {
          throw new Error("Selected scene notes must be linked to Journal entries you can update before a pasted PDF can be attached to them.");
        }
      }
      function _clipboardGetEligiblePdfSceneNoteDocuments(selectedNoteDocuments) {
        selectedNoteDocuments.forEach(_clipboardCheckPdfDestination);
        return selectedNoteDocuments;
      }
      async function _clipboardHandleCanvasPdfInput(pdfInput, options = {}) {
        if (!canvas?.ready || !canvas.scene) return false;
        if (!_clipboardCanUseCanvasText()) return false;
        try {
          const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
          const selectedNoteDocuments = _clipboardGetControlledSceneNoteDocuments();
          if (!_clipboardCanPastePdfToCanvasContext(context, selectedNoteDocuments)) {
            _clipboardLog("info", "Skipping canvas PDF paste because the current context is not eligible", {
              context,
              selectedNoteCount: selectedNoteDocuments.length
            });
            return false;
          }
          const objects = selectedNoteDocuments.length ? [] : selectedPdfObjects(context);
          if (!selectedNoteDocuments.length && context.replacementTarget && objects.length !== context.replacementTarget.requestedCount) return false;
          const guard = objects.length ? _clipboardJournalSelectionGuard(objects, checkHandoutTarget) : _clipboardJournalSelectionGuard(selectedNoteDocuments, _clipboardCheckPdfDestination);
          let attach = false;
          if (objects.length) {
            guard();
            const choice = await chooseHandoutDestination(objects, context);
            if (!choice) return false;
            attach = choice === "attach";
          }
          const checkSelection = () => {
            guard();
            const current = new Set(_clipboardGetControlledSceneNoteDocuments());
            if (!_clipboardIsCurrentCanvasContext(context) || !_clipboardCanUseCanvasText() || current.size !== selectedNoteDocuments.length || selectedNoteDocuments.some((document2) => !current.has(document2))) {
              throw new Error("The selected Notes or paste permissions changed during PDF paste.");
            }
            if (!_clipboardHasCoreFileUploadPermissions()) throw new Error("You need file browse and upload permissions to attach this PDF.");
            if (!current.size && !attach) {
              _clipboardRequireJournalCreation();
              _clipboardRequireNoteCreation();
            }
          };
          checkSelection();
          const pdfData = await _clipboardResolvePdfResource(pdfInput, {
            beforeUpload: checkSelection,
            preview: !attach && !selectedNoteDocuments.length
          });
          if (!pdfData?.src) return false;
          if (attach) {
            return await _clipboardApplyJournalSelection(
              objects,
              guard,
              (document2, writtenPages, beforePin) => _clipboardAttachPlaceablePdf(document2, pdfData, writtenPages, beforePin),
              { uploaded: !pdfData.external, beforeWrite: checkSelection }
            );
          }
          if (selectedNoteDocuments.length) {
            return await _clipboardApplyJournalSelection(
              selectedNoteDocuments,
              guard,
              (document2, writtenPages, beforePin) => _clipboardAppendPdfPageToSceneNote(document2, pdfData, writtenPages, beforePin),
              { uploaded: !pdfData.external, beforeWrite: checkSelection }
            );
          }
          checkSelection();
          await _clipboardCreateStandalonePdfNote(pdfData, context);
          return true;
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: "a PDF"
          });
        }
      }
      async function _clipboardHandleChatPdfInput(pdfInput, audience = _clipboardGetChatAudience()) {
        if (!_clipboardCanUseChatMedia()) return false;
        try {
          pdfInput.check?.();
          const pdfData = await _clipboardResolvePdfResource(pdfInput, {
            beforeUpload: pdfInput.check,
            chat: true,
            preview: !_clipboardIsPrivateChatAudience(audience)
          });
          if (!pdfData?.src) return false;
          pdfInput.check?.();
          await runChatAction(audience, "pdf", async () => {
            const { entry, page } = await _clipboardCreatePdfJournalEntry(pdfData, _clipboardGetChatJournalReaders(audience));
            pdfInput.check?.();
            return _clipboardCreatePdfChatMessage({ entry, page, pdfData }, audience);
          });
          return true;
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: "a PDF"
          });
        }
      }
      async function _clipboardHandlePdfFieldInput(pdfInput, target) {
        const pdfFieldTarget = target?.field ? target : _clipboardGetFocusedPdfFieldTarget(target);
        if (!pdfFieldTarget) return false;
        const canEditSource = () => _clipboardIsCurrentFieldTarget(pdfFieldTarget, _clipboardGetFocusedPdfFieldTarget) && _clipboardUserMeetsMinimumRole(CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING) && _clipboardCanUserModifyDocument(pdfFieldTarget.document) && _clipboardHasCoreFileUploadPermissions();
        if (!canEditSource()) return false;
        try {
          const pdfData = await _clipboardResolvePdfResource(pdfInput, {
            preview: false,
            beforeUpload() {
              if (!canEditSource()) throw new Error("The PDF source or your permissions changed during paste.");
            }
          });
          if (!pdfData?.src || !canEditSource()) return false;
          return _clipboardPopulatePdfFieldTarget(pdfFieldTarget, pdfData.src, pdfInput);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: "a PDF"
          });
        }
      }
      module.exports = {
        checkHandoutTarget,
        _clipboardDescribePdfInput,
        _clipboardGetPdfFilename,
        _clipboardGetPdfDisplayName,
        _clipboardSanitizePdfPreviewBaseName,
        _clipboardIsBlockedDirectPdfUrlDownload,
        _clipboardCanUseExternalPdfUrlFallback,
        _clipboardTryCreatePdfPreviewBlob,
        _clipboardResolvePdfResource,
        _clipboardGetControlledSceneNoteDocuments,
        _clipboardCanPastePdfToCanvasContext,
        _clipboardGetEligiblePdfSceneNoteDocuments,
        _clipboardHandleCanvasPdfInput,
        _clipboardHandleChatPdfInput,
        _clipboardHandlePdfFieldInput
      };
    }
  });

  // src/paste/file-choice.js
  var require_file_choice = __commonJS({
    "src/paste/file-choice.js"(exports, module) {
      var { _clipboardGetTransferFile } = require_clipboard();
      var { compatibleFormat, textureExtension } = require_media_capabilities();
      var {
        _clipboardGetMediaKind,
        _clipboardGetFilenameFromUrl,
        _clipboardCoerceAudioFile,
        _clipboardCoercePdfFile,
        _clipboardCoerceMediaFile
      } = require_media();
      var { _clipboardHasCoreFileUploadPermissions } = require_storage();
      var { _clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText, _clipboardCanUseChatMedia } = require_settings();
      var { _clipboardCanStartCanvasMedia } = require_canvas_media();
      var { _clipboardCanPasteAudioToCanvasContext } = require_audio_workflows();
      var { _clipboardCanPastePdfToCanvasContext, _clipboardGetControlledSceneNoteDocuments } = require_pdf_workflows();
      function _clipboardTransferChoices(transfer, { explicitAudioContext = false } = {}) {
        const items = Array.from(transfer?.items || []).filter((item) => item.kind === "file");
        const files = Array.from(transfer?.files || []);
        if (Math.max(items.length, files.length) < 2) return null;
        if (files.length > items.length) {
          return files.map((file) => fileChoice(file, file.type, explicitAudioContext));
        }
        return items.map((item, index) => {
          const file = _clipboardGetTransferFile(item) || files.length === items.length && files[index];
          return fileChoice(file, item.type, explicitAudioContext);
        });
      }
      function fileChoice(file, type, explicitAudioContext) {
        const unsupported = { name: file?.name, type: file?.type || type };
        if (!file?.size) return unsupported;
        if (textureExtension({ blob: file })) return { kind: "texture", input: { blob: file } };
        const metadata = { filename: file.name, mimeType: type, explicitAudioContext };
        const pdf = _clipboardCoercePdfFile(file, metadata);
        if (pdf) return { kind: "pdf", input: { blob: pdf } };
        const audio = _clipboardCoerceAudioFile(file, metadata);
        if (audio) return { kind: "audio", input: { blob: audio } };
        const media = _clipboardCoerceMediaFile(file, metadata);
        return media ? { kind: "media", input: { blob: media } } : unsupported;
      }
      function compatible({ kind, input }, { owner, context }) {
        if (!input || input.blob && !_clipboardHasCoreFileUploadPermissions()) return false;
        const mediaKind = kind === "media" && _clipboardGetMediaKind({ blob: input.blob, filename: input.blob?.name, src: input.url });
        if (kind === "texture") return owner?.artFieldTarget && compatibleFormat(input, kind, owner.artFieldTarget);
        if (!compatibleFormat(input, kind === "pdf" ? "PDF" : kind, kind === "media" ? owner?.artFieldTarget : null)) return false;
        if (owner?.isChatTarget) return _clipboardCanUseChatMedia();
        if (owner?.artFieldTarget) return owner.artFieldTarget.mediaKinds.includes(mediaKind);
        if (owner?.pdfFieldTarget) return kind === "pdf";
        if (owner?.audioFieldTarget || owner?.playlistAudioTarget) return kind === "audio";
        if (kind === "pdf") return _clipboardCanUseCanvasText() && _clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments());
        if (kind === "audio") return _clipboardCanUseCanvasMedia() && _clipboardCanPasteAudioToCanvasContext(context);
        try {
          return _clipboardCanStartCanvasMedia(context, mediaKind);
        } catch {
          return false;
        }
      }
      async function _clipboardChooseFile(choices, destination) {
        const enabled = choices.filter((choice) => compatible(choice, destination));
        return chooseOneFile(choices, enabled, destination.owner?.target?.ownerDocument || document);
      }
      function chooseOneFile(choices, enabled, doc) {
        if (!enabled.length) {
          ui.notifications.warn("No clipboard file fits this target. Choose a compatible file and try again.");
          return null;
        }
        if (enabled.length === 1) return enabled[0];
        const dialog = doc.createElement("dialog");
        dialog.className = "foundry-paste-eater-file-choice";
        dialog.setAttribute("aria-label", "Choose one file to paste");
        dialog.innerHTML = "<h2>Choose one file to paste</h2><div></div><button type='button' autofocus>Cancel</button>";
        const list = dialog.querySelector("div");
        const cancel = dialog.querySelector("button");
        return new Promise((resolve) => {
          const finish = (choice) => {
            doc.defaultView.removeEventListener("pagehide", dismiss);
            dialog.removeEventListener("close", dismiss);
            if (dialog.open) dialog.close();
            dialog.remove();
            resolve(choice);
          };
          const dismiss = () => finish(null);
          doc.defaultView.addEventListener("pagehide", dismiss, { once: true });
          dialog.addEventListener("cancel", dismiss, { once: true });
          dialog.addEventListener("close", dismiss, { once: true });
          cancel.addEventListener("click", dismiss);
          choices.forEach((choice, index) => {
            const { input, kind } = choice;
            const name = input?.blob?.name || choice.name || _clipboardGetFilenameFromUrl(input?.url) || "File " + (index + 1);
            const type = input?.blob?.type || choice.type || kind || "unknown";
            const button = doc.createElement("button");
            button.type = "button";
            button.disabled = !enabled.includes(choice);
            button.textContent = index + 1 + ". " + name.split(/[\\/]/).pop() + " \xB7 " + type;
            if (button.disabled) button.textContent += input ? " \xB7 Incompatible target" : " \xB7 Unsupported or empty";
            else button.addEventListener("click", () => finish(choice));
            list.append(button);
          });
          doc.body.append(dialog);
          dialog.showModal();
        });
      }
      module.exports = { _clipboardTransferChoices, _clipboardChooseFile, fileChoice, compatible, chooseOneFile };
    }
  });

  // src/paste/document-files.js
  var require_document_files = __commonJS({
    "src/paste/document-files.js"(exports, module) {
      var { fileChoice } = require_file_choice();
      var { _clipboardGetMediaKind } = require_media();
      var { _clipboardCanUseCanvasMedia } = require_settings();
      var { CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH } = require_constants();
      var {
        _clipboardHasCoreFileUploadPermissions,
        _clipboardGetUploadDestination,
        _clipboardGetUploadPathOrganizationSetting,
        _clipboardCreateFolderIfMissing,
        _clipboardUploadBlob,
        _clipboardUploadAudioBlob,
        _clipboardUploadPdfBlob
      } = require_storage();
      var { validUploadRoute } = require_gesture_uploads();
      var { verifyLocalFile } = require_media_response();
      var { checkOutput } = require_budgets();
      var { prepareVisualFile } = require_svg2();
      function documentFile(file) {
        const { kind, input } = fileChoice(file, file.type);
        if (!input || kind === "texture") return null;
        const { blob } = input;
        return { blob, kind: kind === "media" ? _clipboardGetMediaKind({ blob, filename: blob.name }) : kind };
      }
      function canUpload() {
        return _clipboardCanUseCanvasMedia() && _clipboardHasCoreFileUploadPermissions();
      }
      async function uploadDocumentFile({ blob, kind, original = blob }, current, field = "handout", route = "", sequence = 0, options) {
        if (!validUploadRoute(route)) return null;
        const uploadContext = ["image", "video"].includes(kind) ? "document-art" : kind;
        const resolve = () => {
          const folder = _clipboardGetUploadDestination({ uploadContext });
          if (route && _clipboardGetUploadPathOrganizationSetting() === CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH) {
            folder.target += "/" + route;
          }
          return folder;
        };
        const destination = resolve();
        const valid = () => {
          const now = resolve();
          return canUpload() && current() && ["source", "target", "bucket", "endpoint"].every((key) => destination[key] === now[key]);
        };
        if (!valid()) return null;
        let file = uploadContext === "document-art" ? await prepareVisualFile(blob, { allowPrompt: false }) : await verifyLocalFile(blob, kind === "pdf" ? "PDF" : "audio");
        if (!file || !valid()) return null;
        if (options?.frame === "portrait") {
          if (kind !== "image" || !options.confirm) return null;
          file = await require_image_framing().frameImage(file, "portrait", { ...options, original });
          if (!file || !valid()) return null;
        }
        const also = options?.frame === "portrait" ? "adapter" : ["pdf", "audio"].includes(kind) ? kind : null;
        file = await require_upload_policy().prepareUpload(file, destination, { field, original, also });
        if (!valid()) return null;
        checkOutput(file);
        await _clipboardCreateFolderIfMissing(destination);
        if (!valid()) return null;
        const upload = kind === "pdf" ? _clipboardUploadPdfBlob : kind === "audio" ? _clipboardUploadAudioBlob : _clipboardUploadBlob;
        const path = await upload(file, destination, { sequence });
        return valid() ? path : null;
      }
      module.exports = { documentFile, canUpload, uploadDocumentFile };
    }
  });

  // src/storage/gesture-uploads.js
  var require_gesture_uploads = __commonJS({
    "src/storage/gesture-uploads.js"(exports, module) {
      function validUploadRoute(route) {
        return typeof route === "string" && (route === "" || /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(route));
      }
      async function writeSelected(file, route, current, sequence, options) {
        const { documentFile, uploadDocumentFile } = require_document_files();
        const item = documentFile(file);
        if (!item) throw new Error("Unsupported upload.");
        if (sequence) {
          const { blob } = item;
          item.blob = new File([blob], blob.name, { type: blob.type });
        }
        const portrait = options?.frame === "portrait";
        const path = await uploadDocumentFile(item, current, portrait ? "portrait" : "adapter", route, sequence, options);
        if (portrait && path === null) return null;
        if (typeof path !== "string" || !path.trim() || /^\s*(?:blob|data|javascript):/i.test(path)) {
          throw new Error("Upload unavailable.");
        }
        return path;
      }
      function gestureUploads(files, permitted, current, write = void 0) {
        const selected = Array.from(files);
        const routes = new Set(permitted);
        const cache = /* @__PURE__ */ new Map();
        let phase = "inspect";
        let sequence = 0;
        const active = () => (phase === "execute" || phase === "decorate") && current() === true;
        const requests = () => Array.from(cache.values()).flatMap((paths) => Array.from(paths.values()));
        function ensureUploaded(file = selected[0], route = "", options) {
          if (!active() || !file || !selected.includes(file) || !validUploadRoute(route) || !routes.has(route)) {
            throw new Error("Upload unavailable.");
          }
          const paths = cache.get(file) ?? /* @__PURE__ */ new Map();
          if (paths.has(route)) return paths.get(route);
          if (phase !== "execute") throw new Error("No upload for this result.");
          const pending = Promise.resolve().then(() => {
            if (!active()) throw new Error("Paste target changed.");
            if (write) return write(file, route);
            require_budgets().checkBatch(selected);
            sequence++;
            return writeSelected(file, route, active, selected.length > 1 || sequence > 1 ? sequence : 0, options);
          });
          pending.catch(() => {
          });
          paths.set(route, pending);
          cache.set(file, paths);
          return pending;
        }
        return {
          ensureUploaded,
          start() {
            if (phase === "inspect") phase = "execute";
          },
          async decorate() {
            if (phase !== "execute") return;
            phase = "decorate";
            await Promise.all(requests());
          },
          close() {
            phase = "closed";
            const settled = Promise.allSettled(requests());
            cache.clear();
            selected.length = 0;
            return settled;
          }
        };
      }
      module.exports = { gestureUploads, validUploadRoute };
    }
  });

  // src/integrations/registry.js
  var require_registry = __commonJS({
    "src/integrations/registry.js"(exports, module) {
      var { validUploadRoute } = require_gesture_uploads();
      var targets = /* @__PURE__ */ new Set(["canvas", "sheet", "chat", "playlist", "directory", "row"]);
      var kinds = /* @__PURE__ */ new Set(["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"]);
      var hooks = ["onInit", "onReady", "isAvailable", "shouldYield", "resolveActions", "onDocumentsCreated"];
      var systemSurfaces = {
        canvas: ["empty"],
        directory: ["actors", "items", "journal"],
        sheet: ["editor", "rules", "pilot", "card", "inventory"]
      };
      function declared(list, allowed) {
        return Array.isArray(list) && list.length && list.every((value) => allowed.has(value));
      }
      function packageId(value) {
        return typeof value === "string" && /^[\w.-]{1,100}$/.test(value);
      }
      function identity({ id, moduleId, systemId }, builtIn = false) {
        const systems = Array.isArray(systemId) ? Array.from(systemId) : [];
        if (typeof systemId === "string") systems.push(systemId);
        if (moduleId !== void 0 && !packageId(moduleId) || systemId !== void 0 && (!systems.length || !systems.every(packageId)) || !moduleId && (!builtIn || !systems.length)) {
          throw new TypeError("An integration needs a valid module or system scope.");
        }
        if (id === void 0 && !systems.length) id = "module:" + moduleId;
        if (typeof id !== "string" || !/^(module|system):[\w.-]{1,100}$/.test(id) || !builtIn && id !== "module:" + moduleId) {
          throw new TypeError("Invalid integration ID for this package.");
        }
        return Object.freeze({ id, moduleId, systems: Object.freeze(systems) });
      }
      function matchesEnvironment({ moduleId, systems }, environment) {
        return (!systems.length || systems.includes(environment.system?.id)) && (!moduleId || environment.modules?.get(moduleId)?.active === true);
      }
      function isSystemAdapter(entry) {
        return entry.builtIn && entry.identity.systems.length > 0;
      }
      function inspection(entry, metadata, internal) {
        if (!entry.builtIn) return metadata;
        if (!isSystemAdapter(entry)) return internal ?? metadata;
        if (!systemSurfaces[metadata.target]?.includes(internal?.surface) || internal.receiverId != null && internal.receiverId !== entry.identity.id) return null;
        if (metadata.target === "canvas" && (metadata.controlledTokens?.length || metadata.controlledTiles?.length)) return null;
        const text = metadata.files?.length ? null : internal.text ?? null;
        return Object.freeze({ ...metadata, surface: internal.surface, text, folder: internal.folder ?? null });
      }
      function warn(entry, phase) {
        console.warn("[foundry-paste-eater] Integration hook failed", entry.identity.moduleId ?? entry.identity.id, phase);
      }
      function validAction(action) {
        return typeof action?.id === "string" && /^(?!core:)[\w.-]+:[\w.-]+$/.test(action.id) && typeof action.label === "string" && action.label.trim() && Number.isFinite(action.priority) && typeof action.icon === "string" && /^fa-[\w-]+(?: fa-[\w-]+)*$/.test(action.icon) && typeof action.execute === "function";
      }
      var IntegrationRegistry = class {
        entries = /* @__PURE__ */ new Map();
        initialized = false;
        ready = false;
        inspecting = false;
        register(adapter, builtIn = false) {
          const scope = identity(adapter, builtIn);
          const { label, application, subfolders = [] } = adapter;
          const previous = this.entries.get(scope.id);
          if (previous && previous.builtIn !== builtIn) {
            throw new TypeError("Bundled and public integrations cannot replace each other.");
          }
          if (typeof label !== "string" || !label.trim() || !declared(adapter.targets, targets) || !declared(adapter.kinds, kinds) || !builtIn && adapter.targets.includes("sheet") && !application || !Array.isArray(subfolders) || !subfolders.every(validUploadRoute) || hooks.some((key) => adapter[key] != null && typeof adapter[key] !== "function")) {
            throw new TypeError("An integration needs a package ID, label, scoped targets, kinds and valid callbacks.");
          }
          const entry = {
            identity: scope,
            adapter,
            builtIn,
            application,
            subfolders: /* @__PURE__ */ new Set(["", ...subfolders]),
            targets: new Set(adapter.targets),
            kinds: new Set(adapter.kinds)
          };
          this.entries.set(scope.id, entry);
          if (this.ready) this.active(entry);
          else this.initialize(entry);
          return () => {
            if (this.entries.get(scope.id) === entry) this.entries.delete(scope.id);
          };
        }
        // A native event cannot wait for an asynchronous veto or candidate list.
        // Observe rejected promises even for accidental async implementations.
        call(entry, hook, ctx = void 0) {
          const previous = this.inspecting;
          this.inspecting = true;
          try {
            const fn = entry.adapter[hook];
            if (fn == null) return hook === "isAvailable";
            const value = fn.call(entry.adapter, ctx);
            if (typeof value?.then !== "function") return value;
            void Promise.resolve(value).catch(() => warn(entry, hook));
          } catch {
            warn(entry, hook);
          } finally {
            this.inspecting = previous;
          }
        }
        enabled(entry) {
          return this.entries.get(entry.identity.id) === entry && matchesEnvironment(entry.identity, game);
        }
        initialize(entry) {
          if (!this.initialized || entry.initialized || !this.enabled(entry)) return;
          entry.initialized = true;
          this.call(entry, "onInit");
        }
        active(entry) {
          this.initialize(entry);
          if (!this.enabled(entry) || this.call(entry, "isAvailable") !== true) return false;
          if (this.ready && !entry.ready && this.enabled(entry)) {
            entry.ready = true;
            this.call(entry, "onReady");
          }
          return this.enabled(entry);
        }
        initAll() {
          this.initialized = true;
          for (const entry of this.entries.values()) this.initialize(entry);
        }
        readyAll() {
          this.ready = true;
          for (const entry of this.entries.values()) this.active(entry);
        }
        matches(entry, { target, kind, activeWindow = null }, { systemsOnly = false } = {}) {
          return (!systemsOnly || isSystemAdapter(entry)) && entry.targets.has(target) && entry.kinds.has(kind) && (target !== "sheet" || entry.builtIn || entry.application === activeWindow);
        }
        scoped(scope, options) {
          return Array.from(this.entries.values()).filter((entry) => this.matches(entry, scope, options) && this.active(entry));
        }
        // File selection needs the same vetoes without resolving actions for
        // files the user may never choose.
        checkVetoes(metadata, internal, options) {
          const entries = [];
          for (const entry of Array.from(this.entries.values())) {
            if (!this.matches(entry, metadata, options)) continue;
            const view = inspection(entry, metadata, internal);
            if (!view || !this.active(entry)) continue;
            if (this.call(entry, "shouldYield", view) === true) return null;
            entries.push({ entry, view });
          }
          return entries;
        }
        shouldYield(metadata, internal, options) {
          return this.checkVetoes(metadata, internal, options) === null;
        }
        /** null yields the whole event, [] means no adapter action. */
        inspect(metadata, internal, options) {
          const entries = this.checkVetoes(metadata, internal, options);
          return entries ? this.resolve(entries) : null;
        }
        resolve(entries) {
          const actions = /* @__PURE__ */ new Map();
          for (const { entry, view } of entries) {
            try {
              if (!this.active(entry)) continue;
              const candidates = this.call(entry, "resolveActions", view);
              if (!Array.isArray(candidates) || !this.enabled(entry)) continue;
              for (const action of candidates) {
                if (!validAction(action) || actions.has(action.id)) continue;
                const { id, label, icon, priority, exclusive, execute } = action;
                actions.set(id, {
                  id,
                  label,
                  icon,
                  priority,
                  exclusive: exclusive === true,
                  entry,
                  confirmChoice: entry.builtIn && action.confirmChoice === true,
                  isCurrent: entry.builtIn && typeof action.isCurrent === "function" ? action.isCurrent.bind(action) : void 0,
                  execute: (ctx) => this.active(entry) && execute.call(action, ctx)
                });
              }
            } catch {
              warn(entry, "resolveActions");
            }
          }
          return Array.from(actions.values());
        }
        async notifyDocumentsCreated(docs, scope, selected = null, selectedContext = null) {
          if (!docs.length || scope.target === "chat" && docs.some((doc) => doc.blind || doc.whisper?.length)) return;
          const summary = Object.freeze({ target: scope.target, kind: scope.kind });
          for (const entry of Array.from(this.entries.values())) {
            try {
              if (!this.matches(entry, scope) || !this.active(entry) || !entry.adapter.onDocumentsCreated) continue;
              await entry.adapter.onDocumentsCreated([...docs], entry === selected ? selectedContext : summary);
            } catch {
              warn(entry, "onDocumentsCreated");
            }
          }
        }
      };
      module.exports = { IntegrationRegistry, identity, matchesEnvironment, warn };
    }
  });

  // src/integrations/adapters/quick-insert.js
  var require_quick_insert = __commonJS({
    "src/integrations/adapters/quick-insert.js"(exports, module) {
      var SEARCH = ".quick-insert-app, .quick-insert, #quick-insert";
      function quickInsertOwnsPaste(event, target = event?.target) {
        if (!globalThis.game?.modules?.get("quick-insert")?.active) return false;
        if (event?.composedPath?.().some((node) => node?.matches?.(SEARCH))) return true;
        if (target?.closest?.(SEARCH)) return true;
        const owner = target?.ownerDocument ?? event?.currentTarget;
        for (let focus = owner?.activeElement; focus; focus = focus.shadowRoot?.activeElement) {
          if (focus.closest?.(SEARCH)) return true;
        }
        return false;
      }
      var quickInsert = {
        moduleId: "quick-insert",
        label: "Quick Insert",
        targets: ["canvas", "sheet"],
        kinds: ["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"],
        shouldYield: ({ rawEvent, activeElement }) => quickInsertOwnsPaste(rawEvent, activeElement)
      };
      module.exports = { quickInsert, quickInsertOwnsPaste };
    }
  });

  // src/integrations/adapters/tagger.js
  var require_tagger = __commonJS({
    "src/integrations/adapters/tagger.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var SETTING = "taggerAutoTags";
      var PLACEABLES = /* @__PURE__ */ new Set(["Tile", "Token", "Drawing", "AmbientSound", "AmbientLight"]);
      function canTag(doc) {
        if (!game.user || doc.locked || doc.isOwner === false) return false;
        if (doc.parent?.getEmbeddedDocument && doc.parent.getEmbeddedDocument(doc.documentName, doc.id) !== doc) return false;
        if (typeof doc.canUserModify === "function") return doc.canUserModify(game.user, "update") === true;
        return doc.isOwner === true;
      }
      var tagger = {
        moduleId: "tagger",
        label: "Tagger",
        targets: ["canvas", "sheet", "chat", "playlist", "directory", "row"],
        kinds: ["image", "video", "pdf", "audio", "text", "html", "json", "uvtt"],
        onInit() {
          if (game.settings.settings?.has(`${CLIPBOARD_IMAGE_MODULE_ID}.${SETTING}`)) return;
          game.settings.register(CLIPBOARD_IMAGE_MODULE_ID, SETTING, {
            name: "Auto-tag pasted placeables (Tagger)",
            hint: "Separate tags with commas. Use {type} for the document type and {date} for the UTC date. Leave blank to disable.",
            scope: "world",
            config: true,
            type: String,
            default: "paste-eater"
          });
        },
        isAvailable: () => typeof globalThis.Tagger?.addTags === "function",
        async onDocumentsCreated(docs) {
          const template = game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, SETTING);
          const parts = template.split(",").map((tag) => tag.trim()).filter(Boolean);
          if (!parts.length) return;
          const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
          const groups = /* @__PURE__ */ new Map();
          for (const doc of docs) {
            const type = doc?.documentName;
            if (!PLACEABLES.has(type)) continue;
            if (!groups.has(type)) groups.set(type, /* @__PURE__ */ new Map());
            groups.get(type).set(doc.uuid || doc, doc);
          }
          for (const [type, group] of groups) {
            try {
              if (!game.modules.get("tagger")?.active || !this.isAvailable()) return;
              const writable = Array.from(group.values()).filter(canTag);
              if (!writable.length) continue;
              const tags = new Set(parts.map((tag) => tag.replace(/\{type\}/gi, type.toLowerCase()).replace(/\{date\}/gi, date)));
              await globalThis.Tagger.addTags(writable, [...tags]);
            } catch {
              console.warn("[foundry-paste-eater] Tagger could not tag the new placeables.", type);
            }
          }
        }
      };
      module.exports = { tagger };
    }
  });

  // src/integrations/adapters/sequencer.js
  var require_sequencer = __commonJS({
    "src/integrations/adapters/sequencer.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var { _clipboardGetAudioExtensionFromMimeType } = require_media();
      var { canonicalType, readBytes, verifyLocalFile } = require_media_response();
      var { bounded, check, checkBatch, checkDimensions, limits } = require_budgets();
      var { rasterHeader } = require_preflight();
      function permitted(sound) {
        const key = sound ? "permissions-sound-create" : "permissions-effect-create";
        const threshold = game.settings.get("sequencer", key);
        return Number.isInteger(threshold) && threshold >= 0 && game.user.role > threshold;
      }
      function editable(token, scene) {
        const doc = token.document;
        return !token.destroyed && token.controlled !== false && doc?.documentName === "Token" && !doc.locked && doc.isOwner && doc.canUserModify?.(game.user, "update") === true && (!doc.parent || doc.parent === scene) && (!scene.getEmbeddedDocument || scene.getEmbeddedDocument("Token", doc.id) === doc);
      }
      async function supportsMotion(file) {
        if (!foundry.canvas?.loadTexture) return false;
        checkBatch([file]);
        check(file.size, limits().memory, "working memory bytes");
        const [width, height, frames] = rasterHeader(await bounded(() => readBytes(file)), "image/webp");
        if (!(frames > 1)) return false;
        checkDimensions(width, height, frames);
        await verifyLocalFile(file, "media");
        const url = URL.createObjectURL(file);
        try {
          const texture = await bounded(() => foundry.canvas.loadTexture(url, { fallback: null }));
          return texture?.baseTexture?.resource?.source instanceof HTMLVideoElement || Boolean(globalThis.PIXI?.Spritesheet && texture instanceof PIXI.Spritesheet);
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      var sequencer = {
        moduleId: "sequencer",
        label: "Sequencer",
        targets: ["canvas"],
        kinds: ["image", "video", "audio"],
        subfolders: ["sequencer-pasted", "sequencer-audio"],
        isAvailable: () => typeof globalThis.Sequence === "function" && canvas.ready,
        resolveActions(ctx) {
          const { scene, canvasCoords, controlledTokens, files, kind } = ctx;
          if (!scene || scene.active === false || !canvasCoords || files.length !== 1) return [];
          const file = files[0];
          const type = canonicalType(file.type);
          const sound = kind === "audio";
          const webp = kind === "image" && type === "image/webp";
          const video = kind === "video" && ["video/mp4", "video/webm"].includes(type);
          if (!webp && !video && !(sound && _clipboardGetAudioExtensionFromMimeType(type))) return [];
          if (!permitted(sound)) return [];
          const Sequence = globalThis.Sequence;
          const documents = controlledTokens.map((token) => token.document);
          const canAttach = () => controlledTokens.every((token, i) => token.document === documents[i] && editable(token, scene));
          function action(id, label, priority, icon, attach = false) {
            const isCurrent = () => scene.active !== false && globalThis.Sequence === Sequence && permitted(sound) && (!attach || canAttach());
            return {
              id: "sequencer:" + id,
              priority,
              icon: "fa-solid " + icon,
              isCurrent,
              label: webp ? label + " (check animated WebP first)" : label,
              async execute(c) {
                if (webp && !await supportsMotion(file)) {
                  ui.notifications.warn("Sequencer needs a playable animation. Use WebM for motion or choose the regular image action.");
                  return false;
                }
                if (!c.isCurrent()) return false;
                const path = await c.ensureUploaded(file, sound ? "sequencer-audio" : "sequencer-pasted");
                if (!c.isCurrent()) return false;
                const sequence = new Sequence({ moduleName: CLIPBOARD_IMAGE_MODULE_ID, softFail: true });
                if (attach) {
                  for (const token of controlledTokens) sequence.effect().file(path).attachTo(token).scaleToObject().persist();
                } else if (sound) {
                  sequence.sound().file(path);
                } else {
                  sequence.effect().file(path).atLocation(canvasCoords);
                }
                await sequence.play();
              }
            };
          }
          if (sound) return [action("play-sound", "Play One-Shot Sequencer Sound (everyone)", 55, "fa-volume-high")];
          const actions = [action("play-once", "Play One-Shot Sequencer Effect", 60, "fa-film")];
          const count = controlledTokens.length;
          if (count && canAttach()) {
            const label = `Attach Persistent Sequencer Effect (${count} Token${count > 1 ? "s" : ""})`;
            actions.push(action("attach-persist", label, 75, "fa-link", true));
          }
          return actions;
        }
      };
      module.exports = { sequencer };
    }
  });

  // src/integrations/adapters/monks-active-tiles.js
  var require_monks_active_tiles = __commonJS({
    "src/integrations/adapters/monks-active-tiles.js"(exports, module) {
      var { compatibleFormat } = require_media_capabilities();
      var { withDialogFocus } = require_dialog_focus();
      var ID = "monks-active-tiles";
      var unavailable = "[hidden], .hidden, [inert], [disabled], :disabled, [readonly], [aria-disabled=true], [aria-readonly=true], [aria-hidden=true], .tab:not(.active)";
      var control = "input, textarea, select, button, a, [contenteditable], .ProseMirror, prose-mirror, .editor-content, [role=textbox]";
      function available() {
        const mod = game.modules.get(ID);
        return mod?.active && mod.version === "14.01" && Boolean(game.MonksActiveTiles?.triggerActions);
      }
      function editable(tile) {
        return tile?.documentName === "Tile" && tile.isOwner && !tile.locked && tile.canUserModify?.(game.user, "update") === true && (!tile.parent?.getEmbeddedDocument || tile.parent.getEmbeddedDocument("Tile", tile.id) === tile);
      }
      function visible(element) {
        if (!element?.isConnected || element.closest(unavailable) || element.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) === false) return false;
        const doc = element.ownerDocument;
        const rect = element.getBoundingClientRect();
        if (!doc.elementFromPoint || !rect.width || !rect.height) return true;
        return element.contains(doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
      }
      function live(app) {
        const root = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
        return root?.isConnected && app.rendered && app.isEditable !== false && !app.isView && !app.minimized;
      }
      function pickers(panel, definitions, kind) {
        const candidates = [];
        for (const picker of panel.querySelectorAll("file-picker[name], button.file-picker[data-target]")) {
          const host = picker.matches("file-picker");
          const name = host ? picker.getAttribute("name") : picker.dataset.target;
          const subtype = host ? picker.getAttribute("typeof") : picker.dataset.type;
          if (subtype !== kind && !(subtype === "imagevideo" && ["image", "video"].includes(kind))) continue;
          if (definitions ? !definitions.some((ctrl) => ctrl.type === "filepicker" && ctrl.subtype === subtype && "data." + ctrl.id === name) : !name.startsWith("flags." + ID + ".")) continue;
          const fields = host ? [picker] : Array.from(panel.querySelectorAll("input[name]")).filter((input) => input.name === name && input.type === "text");
          if (fields.length !== 1 || !visible(picker) || !visible(fields[0])) continue;
          candidates.push({ picker, field: fields[0] });
        }
        return candidates;
      }
      function ownerFor(target, event) {
        if (!available() || !target?.isConnected) return null;
        const host = target.getRootNode().host || target;
        const { app, appRoot } = require_field_targets()._clipboardGetAppFromElement(host);
        if (!live(app) || !appRoot?.contains(host)) return null;
        const dialog = appRoot.id === "trigger-action";
        const parent = dialog ? app.options?.parent : app;
        const doc = parent?.document ?? parent?.object;
        if (!live(parent) || !editable(doc)) return null;
        const panel = dialog ? appRoot : host.closest(
          ".tab.active[data-tab=activetile][data-group=sheet], .matt-tab.active[data-tab^='trigger-']"
        );
        if (dialog ? parent.actionconfig !== app : !panel || !appRoot.classList.contains(ID)) return null;
        const focus = host.closest("file-picker") || host;
        if (!focus.matches("file-picker, input[type=text], input:not([type])") && focus.closest(control)) return null;
        if (target !== host && (!host.matches("file-picker") || target.matches(unavailable))) return null;
        const pathPicker = event?.composedPath?.().find((node) => node?.matches?.("file-picker"));
        if (pathPicker && pathPicker !== focus) return null;
        const action = dialog && panel.querySelector("select[name=action]")?.value;
        const definitions = dialog && game.MonksActiveTiles.triggerActions[action]?.ctrls;
        if (dialog && !Array.isArray(definitions)) return null;
        return { target, app, doc, panel, focus, definitions, action };
      }
      function resolvePicker(owner, kind) {
        const { panel, definitions, focus } = owner;
        const choices = pickers(panel, definitions, kind);
        if (focus.matches("file-picker, input")) {
          const focused = choices.filter(({ field }) => field === focus);
          return focused.length === 1 ? focused[0] : null;
        }
        return choices.length === 1 ? choices[0] : null;
      }
      function mattSheetTarget(target, event) {
        try {
          const owner = ownerFor(target, event);
          if (owner && monksActiveTiles.kinds.some((kind) => resolvePicker(owner, kind))) {
            return { target, app: owner.app, doc: owner.doc, matt: true };
          }
        } catch {
        }
        return null;
      }
      function stage(ctx) {
        const owner = ownerFor(ctx.activeElement, ctx.rawEvent);
        if (!owner || owner.app !== ctx.activeWindow || owner.doc !== ctx.activeDocument) return [];
        const choice = resolvePicker(owner, ctx.kind);
        if (!choice) return [];
        const { field, picker } = choice;
        const value = field.value;
        const flags = JSON.stringify(owner.doc.flags?.[ID]);
        return [{
          id: "matt:fill-dialog-input",
          label: "Fill MATT File Field",
          icon: "fa-solid fa-file-import",
          priority: 100,
          exclusive: true,
          isCurrent() {
            const live2 = ownerFor(ctx.activeElement);
            if (!live2 || live2.app !== owner.app || live2.doc !== owner.doc || live2.action !== owner.action || live2.panel !== owner.panel || field.value !== value || JSON.stringify(live2.doc.flags?.[ID]) !== flags) return false;
            const next = resolvePicker(live2, ctx.kind);
            return next?.field === field && next.picker === picker;
          },
          async execute(c) {
            if (!c.isCurrent()) return false;
            const path = await c.ensureUploaded(c.files[0], "matt-assets");
            if (!path || !c.isCurrent()) return false;
            field.value = path;
            for (const type of ["input", "change"]) {
              field.dispatchEvent(new field.ownerDocument.defaultView.Event(type, { bubbles: true, composed: true }));
            }
          }
        }];
      }
      function supportsPlaySound() {
        const sound = game.MonksActiveTiles.triggerActions.playsound;
        return sound?.values?.audiofor?.everyone && sound.ctrls?.some((ctrl) => ctrl.id === "audiofile" && ctrl.type === "filepicker" && ctrl.subtype === "audio") && [["audiofor", "list"], ["volume", "slider"], ["loop", "checkbox"]].every(([id, type]) => sound.ctrls.some((ctrl) => ctrl.id === id && ctrl.type === type));
      }
      function flagsFor(tile) {
        const flags = tile.flags?.[ID];
        if (!flags || typeof flags !== "object" || Array.isArray(flags) || tile._source?.flags && !tile._source.flags[ID] || typeof tile.getFlag !== "function" || typeof tile.setFlag !== "function" || !("files" in flags) && !("actions" in flags)) return null;
        for (const key of ["files", "actions"]) {
          if (!(key in flags)) continue;
          const list = tile.getFlag(ID, key);
          const ids = /* @__PURE__ */ new Set();
          if (!Array.isArray(list)) return null;
          for (const item of list) {
            const name = key === "files" ? item?.name : item?.action;
            if (typeof name !== "string" || !name.trim() || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) return null;
            if (key === "files" && item.selected !== void 0 && typeof item.selected !== "boolean") return null;
            if (key === "actions" && item.data !== void 0 && (!item.data || typeof item.data !== "object" || Array.isArray(item.data))) return null;
            ids.add(item.id);
          }
        }
        return JSON.stringify(flags);
      }
      function append(ctx) {
        const { _clipboardGetControlledPlaceables } = require_selection();
        const { _clipboardCanReplaceDocument } = require_eligibility();
        const placeable = ctx.controlledTiles[0];
        const tile = placeable?.document;
        if (!tile || ctx.controlledTiles.length !== 1 || ctx.controlledTokens.length || !ctx.scene) return [];
        const audio = ctx.kind === "audio";
        const key = audio ? "actions" : "files";
        const version = flagsFor(tile);
        const isCurrent = () => {
          if (!available() || !editable(tile) || !_clipboardCanReplaceDocument("Tile", tile) || tile.parent !== ctx.scene || placeable.destroyed || placeable.controlled === false || audio && (!supportsPlaySound() || !foundry.applications.api?.DialogV2?.confirm)) return false;
          const selected = _clipboardGetControlledPlaceables(canvas.tiles);
          if (selected.length !== 1 || selected[0] !== placeable || placeable.document !== tile || _clipboardGetControlledPlaceables(canvas.tokens).length || _clipboardGetControlledPlaceables(canvas.notes).length) return false;
          const apps = require_field_targets()._clipboardIterateApplicationInstances();
          if (apps.some((app) => app.rendered && (app.document ?? app.object) === tile)) return false;
          return flagsFor(tile) === version;
        };
        if (!version || !isCurrent()) return [];
        return [{
          id: audio ? "matt:append-playsound-action" : "matt:append-tile-file",
          label: audio ? "Add MATT Play Sound Action" : "Append to MATT Tile Files",
          icon: audio ? "fa-solid fa-music" : "fa-solid fa-images",
          priority: audio ? 80 : 75,
          isCurrent,
          async execute(c) {
            if (audio) {
              const confirmed = await withDialogFocus((render) => foundry.applications.api.DialogV2.confirm({
                render,
                window: { title: "Add MATT Play Sound Action" },
                content: "<p>Play this sound when the Tile triggers? Everyone will hear it at 100% volume, with no loop.</p>",
                defaultYes: false,
                rejectClose: false
              }), c.activeElement);
              if (confirmed !== true) return false;
            }
            if (!c.isCurrent()) return false;
            const path = await c.ensureUploaded(c.files[0], audio ? "matt-audio" : "matt-assets");
            if (!path || !c.isCurrent()) return false;
            const list = structuredClone(tile.getFlag(ID, key) ?? []);
            const id = foundry.utils.randomID();
            if (!id || list.some((item) => item.id === id)) return false;
            list.push(audio ? { id, action: "playsound", data: { audiofile: path, audiofor: "everyone", volume: 1, loop: false } } : { id, name: path, selected: false });
            await tile.setFlag(ID, key, list);
          }
        }];
      }
      var monksActiveTiles = {
        moduleId: ID,
        label: "Monk's Active Tile Triggers",
        targets: ["canvas", "sheet"],
        kinds: ["image", "video", "audio"],
        subfolders: ["matt-assets", "matt-audio"],
        isAvailable: available,
        resolveActions(ctx) {
          if (ctx.files.length !== 1 || !compatibleFormat({ blob: ctx.files[0] }, ctx.kind)) return [];
          return ctx.target === "sheet" ? stage(ctx) : append(ctx);
        }
      };
      module.exports = { monksActiveTiles, mattSheetTarget };
    }
  });

  // src/integrations/adapters/tidy5e.js
  var require_tidy5e = __commonJS({
    "src/integrations/adapters/tidy5e.js"(exports, module) {
      var { compatibleFormat } = require_media_capabilities();
      var { gestureUploads } = require_gesture_uploads();
      var { withDialogFocus } = require_dialog_focus();
      var ID = "tidy5e-sheet";
      var ROUTE = "portraits";
      var COMMAND = "Paste Image from Clipboard";
      var EDITABLE = "input, textarea, select, [contenteditable], [role=textbox], [role=searchbox], prose-mirror, .ProseMirror, .editor-content, file-picker";
      var NATIVE = EDITABLE + ", button, .foundry-paste-eater-portrait, [data-edit]:not(img[data-action=editImage][data-edit=img])";
      var images = ["image/png", "image/jpeg", "image/webp"];
      var api;
      function tidy(app) {
        return game.system?.id === "dnd5e" && game.modules.get(ID)?.active && api?.isTidy5eSheet?.(app) === true;
      }
      function artworkFile(ctx) {
        const [file] = ctx.files;
        return ctx.kind === "image" && ctx.files.length === 1 && images.includes(file.type) && file.size > 0 && compatibleFormat({ blob: file }, "image");
      }
      function nativeControl(ctx) {
        return !!ctx.activeElement?.closest?.(NATIVE) || !!ctx.rawEvent?.composedPath?.().some((element) => element?.matches?.(NATIVE));
      }
      function artworkFocus(root) {
        const active = root.ownerDocument.activeElement;
        if (!root.contains(active)) return false;
        for (let focus = active; focus; focus = focus.shadowRoot?.activeElement) {
          if (focus.closest(EDITABLE)) return false;
        }
        return true;
      }
      function editableArtwork(app, doc) {
        if (!app?.rendered || app.document !== doc || !app.element?.isConnected || !app.isEditable || app.minimized || app.isView || !doc?.isOwner || doc.locked || !doc.id || !doc.uuid || doc.pack && doc.compendium?.locked !== false || doc.canUserModify?.(game.user, "update") !== true) return false;
        if (doc.isToken ? doc.token?.actor !== doc : doc.collection?.get && doc.collection.get(doc.id) !== doc) return false;
        if (tidy(app)) return app.sheetMode === 2 && app._context?.data?.unlocked !== false;
        const Sheet = foundry.applications.sheets?.ActorSheetV2 ?? foundry.applications.api?.DocumentSheetV2;
        return !app.options?.classes?.includes(ID) && (!Sheet || app instanceof Sheet);
      }
      function target(app, doc) {
        if (!["Actor", "Item"].includes(doc?.documentName) || !tidy(app) || !editableArtwork(app, doc)) return null;
        const { uuid, img, parent } = doc;
        const root = app.element;
        const user = game.user;
        const isCurrent = () => game.user === user && game.ready !== false && tidy(app) && app.element === root && artworkFocus(root) && doc.uuid === uuid && doc.img === img && doc.parent === parent && editableArtwork(app, doc) && require_document_files().canUpload() && !require_workflow_runner()._clipboardTokenizerOpen();
        return { doc, root, isCurrent };
      }
      async function save({ doc, root, isCurrent }, file, ensureUploaded) {
        if (!isCurrent()) return false;
        let stage = "upload";
        try {
          const options = doc.documentName === "Actor" ? {
            frame: "portrait",
            doc: root.ownerDocument,
            confirm: "This sheet saves immediately. Replace the Actor image for " + doc.name + "?"
          } : void 0;
          if (!options) {
            const { confirmPortrait } = require_portraits();
            const yes = await withDialogFocus((render) => confirmPortrait({ document: doc }, render), root.ownerDocument.activeElement);
            if (!yes || !isCurrent()) return false;
          }
          const path = await ensureUploaded(file, ROUTE, options);
          if (!path || !isCurrent()) return false;
          stage = "save";
          await require_portraits().savePortrait(doc, path);
          return true;
        } catch {
          ui.notifications.error(stage === "upload" ? "Could not upload the image. Check the sheet and upload permissions." : "The image uploaded, but the artwork could not be saved. Check update permissions.");
          return false;
        }
      }
      async function readImage(root) {
        const win = root.ownerDocument.defaultView;
        let timer, expire;
        const onFocus = () => {
          if (!artworkFocus(root)) expire();
        };
        const timeout = new Promise((resolve) => {
          expire = () => resolve(null);
          timer = win.setTimeout(expire, 1e4);
          win.addEventListener("blur", expire, { once: true });
          win.addEventListener("focusin", onFocus, true);
        });
        try {
          const items = await Promise.race([win.navigator.clipboard.read(), timeout]);
          if (!items || !artworkFocus(root)) return null;
          const candidates = Array.from(items).filter((item2) => item2.types.some((type2) => images.includes(type2)));
          if (candidates.length !== 1) return false;
          const [item] = candidates;
          const type = images.find((type2) => item.types.includes(type2));
          const blob = await Promise.race([item.getType(type), timeout]);
          if (!blob) return null;
          return blob.size && blob.type === type && compatibleFormat({ blob }, "image") ? new win.File([blob], "portrait." + type.split("/")[1], { type }) : false;
        } finally {
          win.clearTimeout(timer);
          win.removeEventListener("blur", expire);
          win.removeEventListener("focusin", onFocus, true);
        }
      }
      async function command(app) {
        try {
          const plan = target(app, app?.document);
          if (!plan || plan.doc.documentName !== "Actor") return false;
          const { root, isCurrent } = plan;
          if (!root.contains(root.ownerDocument.activeElement)) root.focus({ preventScroll: true });
          if (!isCurrent()) return false;
          const { _clipboardExecutePasteWorkflow } = require_workflow_runner();
          return await _clipboardExecutePasteWorkflow(async () => {
            let file;
            try {
              file = await readImage(root);
            } catch {
              ui.notifications.info("Clipboard access was blocked. Focus the sheet and press Ctrl+V or Cmd+V.");
              return false;
            }
            if (!file || !isCurrent()) {
              ui.notifications.info(file === false ? "Copy one PNG, JPEG or WebP image first." : "The clipboard request expired or the sheet changed. Try again on the intended sheet.");
              return false;
            }
            const uploads = gestureUploads([file], [ROUTE], isCurrent);
            try {
              uploads.start();
              return await save(plan, file, uploads.ensureUploaded);
            } finally {
              await uploads.close();
            }
          }, { respectCopiedObjects: false, privateChat: true, notifyError: false });
        } catch {
          ui.notifications.error("Could not use the clipboard command on this sheet.");
          return false;
        }
      }
      async function register(readyApi) {
        if (api || !readyApi || !game.modules.get(ID)?.active) return;
        api = readyApi;
        try {
          if (typeof api.registerActorPortraitCommands === "function") {
            await api.registerActorPortraitCommands([{
              label: COMMAND,
              iconClass: "fa-solid fa-paste",
              enabled: ({ actor }) => !!actor?.isOwner,
              execute({ actor }) {
                try {
                  const apps = require_field_targets()._clipboardIterateApplicationInstances().filter((app) => app.rendered && app.document === actor && app.element?.contains?.(app.element.ownerDocument.activeElement));
                  return apps.length === 1 && command(apps[0]);
                } catch {
                  return false;
                }
              }
            }]);
          } else {
            await api.registerActorHeaderControls?.({ controls: [{
              label: COMMAND,
              icon: "fa-solid fa-paste",
              ownership: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER,
              onClickAction() {
                return command(this);
              }
            }] });
          }
        } catch {
          console.warn("[foundry-paste-eater] Tidy 5e could not register its clipboard command.");
        }
      }
      var tidy5e = {
        moduleId: ID,
        label: "Tidy 5e Sheets",
        targets: ["sheet"],
        kinds: ["image"],
        subfolders: [ROUTE],
        onInit() {
          Hooks.once("tidy5e-sheet.ready", register);
        },
        onReady() {
          register(game.modules.get(ID)?.api);
        },
        shouldYield(ctx) {
          return tidy(ctx.activeWindow) && nativeControl(ctx);
        },
        resolveActions(ctx) {
          if (!artworkFile(ctx) || nativeControl(ctx)) return [];
          const plan = target(ctx.activeWindow, ctx.activeDocument);
          if (!plan?.isCurrent()) return [];
          return [{
            id: "tidy5e:set-artwork",
            label: "Set " + plan.doc.name + " Portrait / Artwork",
            icon: "fa-solid fa-image-portrait",
            priority: 85,
            isCurrent: plan.isCurrent,
            execute(c) {
              return save({ ...plan, isCurrent: c.isCurrent }, c.files[0], c.ensureUploaded);
            }
          }];
        }
      };
      module.exports = { tidy5e, artworkFile, editableArtwork, nativeControl };
    }
  });

  // src/integrations/adapters/tokenizer.js
  var require_tokenizer = __commonJS({
    "src/integrations/adapters/tokenizer.js"(exports, module) {
      var { artworkFile, editableArtwork, nativeControl } = require_tidy5e();
      var { isPrivateLink } = require_link_policy();
      var ID = "vtta-tokenizer";
      function launcher() {
        const mod = game.modules.get(ID);
        if (!mod?.active) return null;
        for (const api of [mod.api, window.Tokenizer]) {
          const launch = typeof api?.launch === "function" ? api.launch : api?.launchTokenizer;
          if (typeof launch === "function") return { api, launch };
        }
        return null;
      }
      function capture(ctx) {
        const editor = launcher();
        if (!editor) return null;
        const sheet = ctx.target === "sheet";
        const selected = ctx.controlledTokens[0];
        if (!sheet && (!ctx.scene || ctx.controlledTokens.length !== 1 || ctx.controlledTiles.length)) return null;
        const actor = sheet ? ctx.activeDocument : selected?.document?.actor;
        if (actor?.documentName !== "Actor" || !actor.id || !actor.uuid || !actor.prototypeToken) return null;
        const synthetic = actor.isToken === true;
        const token = sheet ? synthetic ? actor.token : null : selected.document;
        if (synthetic && !token) return null;
        const scene = token?.parent;
        const original = {
          user: game.user,
          uuid: actor.uuid,
          tokenId: token?.id,
          actorId: token?.actorId,
          img: actor.img,
          prototype: actor.prototypeToken.texture?.src,
          texture: token?.texture?.src,
          random: actor.prototypeToken.randomImg
        };
        const wildcard = !synthetic && Boolean(original.random || original.prototype?.includes("*"));
        function current(expectedImage = original.img) {
          const active = launcher();
          if (active?.api !== editor.api || active.launch !== editor.launch || game.user !== original.user || !require_document_files().canUpload() || game.user.can?.("FILES_UPLOAD") === false || actor.uuid !== original.uuid || actor.img !== expectedImage || actor.prototypeToken.texture?.src !== original.prototype || actor.prototypeToken.randomImg !== original.random || Boolean(actor.isToken) !== synthetic || !actor.isOwner || actor.canUserModify?.(game.user, "update") !== true || actor.pack && actor.compendium?.locked !== false) return false;
          if (synthetic ? actor.token !== token : !actor.pack && game.actors.get(actor.id) !== actor) return false;
          if (!token) return true;
          return scene && token.id === original.tokenId && token.actorId === original.actorId && token.parent === scene && (scene.getEmbeddedDocument ? scene.getEmbeddedDocument("Token", token.id) : scene.tokens?.get(token.id)) === token && token.actorLink === !synthetic && token.actor === actor && token.texture?.src === original.texture && !token.locked && token.isOwner && token.canUserModify?.(game.user, "update") === true;
        }
        const isCurrent = () => {
          if (!current()) return false;
          if (sheet) return editableArtwork(ctx.activeWindow, actor);
          const { _clipboardGetControlledPlaceables } = require_selection();
          const tokens = _clipboardGetControlledPlaceables(canvas.tokens);
          return scene === ctx.scene && canvas.scene === scene && tokens.length === 1 && tokens[0] === selected && selected.document === token && !selected.destroyed && selected.controlled !== false && !_clipboardGetControlledPlaceables(canvas.tiles).length && !_clipboardGetControlledPlaceables(canvas.notes).length;
        };
        return { actor, token, synthetic, wildcard, current, isCurrent };
      }
      function output(value, input) {
        if (!value || value === input) return null;
        if (typeof value !== "string" || value.trim() !== value || /[\\?#*\p{Cc}]/u.test(value) || !/\.(?:png|webp|jpe?g)$/i.test(value) || /^\/\//.test(value) || /^[a-z][a-z\d+.-]*:/i.test(value) && (!/^https:\/\//i.test(value) || isPrivateLink(value)) || /(?:^|[\\/])\.\.(?:[\\/]|$)|%[\da-f]{2}/i.test(decodeURIComponent(value))) {
          throw new Error("Invalid Tokenizer artwork.");
        }
        return value;
      }
      function onSave(plan, input) {
        const { actor, token, synthetic, wildcard, current } = plan;
        let handled = false;
        return async (response) => {
          if (handled || !response) return;
          handled = true;
          let partial = false;
          try {
            const img = output(response.avatarFilename, input);
            const src = wildcard ? null : output(response.tokenFilename, input);
            if (!img && !src) return;
            if (!current()) throw new Error("Tokenizer target changed.");
            if (!synthetic) {
              if (!src) await require_portraits().savePortrait(actor, img);
              else await actor.update({ ...img && { img }, "prototypeToken.texture.src": src });
              return;
            }
            if (img) {
              await require_portraits().savePortrait(actor, img);
              partial = true;
            }
            if (src) {
              if (!current(img ?? void 0)) throw new Error("Tokenizer target changed.");
              await token.update({ "texture.src": src });
            }
          } catch {
            ui.notifications.error(partial ? "The portrait was saved, but the placed Token could not be updated." : "Tokenizer could not save the artwork. Check the original target and update permissions.");
          }
        };
      }
      var tokenizer = {
        moduleId: ID,
        label: "Tokenizer",
        targets: ["sheet", "canvas"],
        kinds: ["image"],
        subfolders: ["tokenizer-pasted"],
        isAvailable: () => !!launcher(),
        resolveActions(ctx) {
          if (!artworkFile(ctx) || ctx.target === "sheet" && nativeControl(ctx)) return [];
          const plan = capture(ctx);
          if (!plan?.isCurrent()) return [];
          const { actor, token, synthetic, wildcard, isCurrent } = plan;
          const scope = synthetic ? "this placed Token and its portrait only" : wildcard ? "shared portrait only, keep wildcard" : "shared portrait and prototype only";
          return [{
            id: "tokenizer:open-with-image",
            label: "Open in Tokenizer (" + actor.name + ") \xB7 " + scope,
            icon: "fa-solid fa-circle-user",
            priority: 80,
            confirmChoice: true,
            isCurrent,
            async execute(c) {
              if (!c.isCurrent()) return false;
              const path = await c.ensureUploaded(c.files[0], "tokenizer-pasted");
              const action = launcher();
              if (!action || !path || !c.isCurrent()) return false;
              await action.launch.call(action.api, {
                actor,
                ...synthetic && { token },
                name: actor.name,
                type: ["character", "pc"].includes(actor.type) ? "pc" : "npc",
                disposition: token?.disposition ?? actor.prototypeToken.disposition,
                avatarFilename: path,
                tokenFilename: path,
                // Loading as a wildcard skips the pasted token layer. Keep any
                // actual wildcard on the Actor untouched in the save callback.
                isWildCard: false,
                nameSuffix: "." + foundry.utils.randomID()
              }, onSave(plan, path));
            }
          }];
        }
      };
      module.exports = { tokenizer };
    }
  });

  // src/ui/target-registry.js
  var require_target_registry = __commonJS({
    "src/ui/target-registry.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var { readPasteRules } = require_paste_rules();
      var bindings = /* @__PURE__ */ new WeakMap();
      var identifier = /^[\w.-]{1,100}$/;
      var supported = /* @__PURE__ */ new Set(["image", "video", "pdf", "audio", "texture", "captions"]);
      function registerPasteTarget(config) {
        const { packageId, application, documentType, element, field, kinds } = config;
        const doc = application?.document ?? application?.object;
        if (!element?.ownerDocument || !doc || doc.documentName !== documentType || ![packageId, field, documentType].every((id) => typeof id === "string" && identifier.test(id)) || !Array.isArray(kinds) || !kinds.length || !kinds.every((kind) => supported.has(kind)) || kinds.includes("captions") && typeof config.track !== "function" || !["canEdit", "preview", "apply", "cancel"].every((name) => typeof config[name] === "function")) {
          throw new TypeError("A paste target requires an exact field, document, supported kinds and lifecycle callbacks.");
        }
        const entries = bindings.get(element) || /* @__PURE__ */ new Map();
        const key = [documentType, application.constructor.name, field].join("/");
        const entry = { ...config, doc, key, kinds: [...kinds] };
        entries.set(packageId, entry);
        bindings.set(element, entries);
        return () => {
          if (entries.get(packageId) === entry) entries.delete(packageId);
        };
      }
      function active(entry) {
        const { element, application: app, documentType, doc, packageId } = entry;
        const root = app.element?.nodeType === 1 ? app.element : app.element?.[0];
        const control = element.getRootNode()?.host || element;
        return (game.system?.id === packageId || game.modules?.get(packageId)?.active) && root?.isConnected && root.contains(control) && element.isConnected && !element.ownerDocument.defaultView?.closed && !entry.readOnly && app.isEditable !== false && !control.closest("[hidden], [inert], :disabled, [readonly], [aria-disabled=true], [aria-readonly=true]") && !element.matches(":disabled, [readonly]") && (app.document ?? app.object) === doc && doc.documentName === documentType && !doc.compendium?.locked && !doc.pack?.locked && doc.canUserModify?.(game.user, "update") === true;
      }
      function candidates(element) {
        const entries = bindings.get(element);
        try {
          return entries ? [...entries.values()].filter(active) : [];
        } catch {
          return [];
        }
      }
      function resolveRegistration(element, kind, { offer = false } = {}) {
        const matches = candidates(element).filter((entry) => entry.kinds.includes(kind));
        if (matches.length < 2) return matches[0];
        const { key } = matches[0];
        if (matches.some((entry) => entry.key !== key)) return null;
        const pref = "adapter/" + key + "/" + kind;
        const rules = readPasteRules();
        const chosen = matches.find((entry) => entry.packageId === rules[pref]);
        if (chosen || !offer || !game.user.isGM) return chosen;
        const buttons = { cancel: { label: "Keep native paste" } };
        matches.forEach(({ packageId }, index) => {
          buttons["choice" + index] = {
            label: packageId,
            callback: async () => {
              if (game.user.isGM) await game.settings.set(
                CLIPBOARD_IMAGE_MODULE_ID,
                "paste-rules",
                JSON.stringify({ ...readPasteRules(), [pref]: packageId })
              );
            }
          };
        });
        const DialogConstructor = Reflect.get(globalThis, "Dialog");
        new DialogConstructor({
          title: "Choose a paste handler",
          content: "<p>Several packages support this field. Choose a world default for future pastes here, then paste again.</p>",
          buttons,
          default: "cancel"
        }).render(true);
        return null;
      }
      module.exports = { registerPasteTarget, candidates, resolveRegistration };
    }
  });

  // src/paste/captions.js
  var require_captions = __commonJS({
    "src/paste/captions.js"(exports, module) {
      var { resolveRegistration } = require_target_registry();
      var { _clipboardGetTransferFile, _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardIsManifestMimeType, _clipboardNormalizeMimeType } = require_media();
      var { _clipboardCanUseCanvasMedia, explainPasteRule } = require_settings();
      var { _clipboardExecutePasteWorkflow, _clipboardHasPasteConflict } = require_workflow_runner();
      var { bounded, check, limits, refuse } = require_budgets();
      var { readBytes } = require_media_response();
      function sidecar(file) {
        const type = _clipboardNormalizeMimeType(file?.type);
        const ext = file?.name?.match(/\.([^.]+)$/)?.[1].toLowerCase();
        if (/^(m3u8?|pls|mpd|rss|atom|opml|asx|xspf|f4m)$/.test(ext)) return "manifest";
        if (type === "text/vtt") return "vtt";
        if (/\/(?:x-)?(?:subrip|srt)$/.test(type)) return "srt";
        if (ext === "cue" || /\/(?:x-)?cue(?:-sheet)?$/.test(type)) return "cue";
        if (_clipboardIsManifestMimeType(type)) return "manifest";
        if (["", "text/plain", "application/octet-stream"].includes(type) && ["vtt", "srt", "txt"].includes(ext)) return ext;
        return null;
      }
      function hasSidecar(transfer) {
        return Array.from(transfer?.types || []).some(_clipboardIsManifestMimeType) || Array.from(transfer?.files || []).some((file) => sidecar(file) && sidecar(file) !== "txt");
      }
      function timestamp(time) {
        const match = /^(?:(\d{2,4}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(time);
        if (!match) refuse("Check the caption timestamps or export plain WebVTT.");
        return ((Number(match[1] || 0) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1e3 + Number(match[4]);
      }
      function parseCaptions(source, kind) {
        const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
        if (!text || /[\p{Cc}]/u.test(text.replace(/[\t\n]/g, "")) || /^(?:#EXTM3U|\[playlist\]|<\?xml|<MPD\b|<rss\b|<feed\b)/i.test(text)) refuse("Choose a plain transcript or caption file.");
        if (kind === "txt") return { transcript: text, cues: [] };
        const blocks = text.split(/\n[ \t]*\n+/);
        if (kind === "vtt" && !/^WEBVTT(?:[ \t][^\n]*)?$/.test(blocks.shift())) refuse("Expected a WebVTT header.");
        check(blocks.length, 2e3, "caption count");
        const cues = [];
        for (const block of blocks) {
          const lines = block.split("\n");
          if (!lines[0].includes("-->")) lines.shift();
          const timing = /^(\S+)\s+-->\s+(\S+)$/.exec(lines.shift() || "");
          const body = lines.join("\n").trim();
          if (!timing || !body || /[<>]/.test(body)) refuse("Export plain captions with one time range per cue.");
          const start = timestamp(timing[1]), end = timestamp(timing[2]);
          if (end <= start || start < (cues.at(-1)?.start || 0)) refuse("Check caption order and duration.");
          cues.push({ start, end, text: body });
        }
        if (!cues.length) refuse("No caption cues found.");
        return { cues, transcript: cues.map((cue) => cue.text).join("\n") };
      }
      function trackInfo(entry) {
        const info = entry.track();
        if (info?.canStore !== true || typeof info.clipId !== "string" || !info.clipId.trim() || !Number.isSafeInteger(info.durationMs) || info.durationMs <= 0 || typeof info.language !== "string" || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(info.language)) return null;
        return { clipId: info.clipId, language: info.language, durationMs: info.durationMs };
      }
      function showTranscript(owner, transcript) {
        const dialog = owner.createElement("dialog");
        dialog.className = "pe-paste-rules";
        dialog.setAttribute("aria-label", "Review transcript");
        dialog.innerHTML = '<h2>Review transcript</h2><p>Copy this text locally. The video and its tracks stay unchanged.</p><textarea aria-label="Transcript" rows="10" readonly></textarea><button type="button">Close</button>';
        dialog.querySelector("textarea").value = transcript;
        dialog.querySelector("button").onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        owner.body.append(dialog);
        dialog.showModal();
        dialog.querySelector("textarea").select();
      }
      async function review(file, kind, owner, entry) {
        const { target, artFieldTarget: art } = owner;
        const original = target.value ?? target.innerHTML;
        const track = entry && trackInfo(entry);
        const current = () => {
          if (!target.isConnected || !_clipboardCanUseCanvasMedia() || (target.value ?? target.innerHTML) !== original || explainPasteRule("field", "video").action === "native") return false;
          if (entry) return resolveRegistration(target, "captions") === entry && entry.canEdit() === true && JSON.stringify(trackInfo(entry)) === JSON.stringify(track);
          const fields = require_field_targets();
          return fields._clipboardIsCurrentFieldTarget(art, fields._clipboardGetFocusedArtFieldTarget) && art.document.canUserModify?.(game.user, "update") === true;
        };
        let applied = false;
        try {
          if (!current()) return false;
          if (kind === "cue") refuse("A CUE sheet is not a recording. Export a transcript or WebVTT captions locally.");
          check(file.size, Math.min(256 * 1024, limits().memory / 8), "caption bytes");
          const bytes = await bounded(() => readBytes(file));
          let text;
          try {
            text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
          } catch {
            refuse("Export captions as UTF-8 text.");
          }
          const { cues, transcript } = parseCaptions(text, kind);
          if (!current()) return false;
          if (!track || !cues.length) {
            showTranscript(target.ownerDocument, transcript);
            return false;
          }
          if (cues.some((cue) => cue.end > track.durationMs)) refuse("A cue exceeds the selected clip duration.");
          const meta = { kind: "captions", ...track, count: cues.length, size: file.size };
          if (await entry.preview({ ...meta, transcript }) !== true || !current()) return false;
          applied = await entry.apply({ ...meta, cues }) !== false;
          return applied;
        } finally {
          if (entry && !applied) await entry.cancel();
        }
      }
      function handleSidecar(event, owner) {
        const data = event.clipboardData;
        const items = Array.from(data?.items || []).filter((item) => item.kind === "file");
        const file = data?.files?.[0] || _clipboardGetTransferFile(items[0]);
        const kind = sidecar(file);
        const blocked = hasSidecar(data) || Boolean(kind && kind !== "txt");
        if (!kind || kind === "manifest" || Math.max(data?.files?.length || 0, items.length) !== 1 || ["text/plain", "text/uri-list", "text/html"].some((type) => _clipboardReadDataTransferText(data, type, null) !== "") || _clipboardHasPasteConflict({ respectCopiedObjects: false })) return blocked;
        const entry = owner.registered && resolveRegistration(owner.target, "captions", { offer: true });
        const art = owner.artFieldTarget;
        if (!entry && !(art?.documentName === "JournalEntryPage" && art.pickerType === "video")) return blocked;
        if (!_clipboardCanUseCanvasMedia() || explainPasteRule("field", "video").action === "native") return true;
        event.preventDefault();
        event.stopPropagation();
        void _clipboardExecutePasteWorkflow(() => review(file, kind, owner, entry), { respectCopiedObjects: false, privateChat: true });
        return true;
      }
      module.exports = { handleSidecar, hasSidecar, parseCaptions };
    }
  });

  // src/paste/scene-tools.js
  var require_scene_tools = __commonJS({
    "src/paste/scene-tools.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS,
        CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT
      } = require_constants();
      var { _clipboardDescribeFile, _clipboardLog } = require_diagnostics();
      var {
        _clipboardHasTypedFile,
        _clipboardReadClipboardText,
        _clipboardReadClipboardItems,
        _clipboardExtractImageInput,
        _clipboardExtractAudioInput,
        _clipboardExtractPdfInput,
        _clipboardExtractTextInput
      } = require_clipboard();
      var {
        _clipboardCanUseScenePasteTool,
        _clipboardCanUseSceneUploadTool
      } = require_settings();
      var { runCoreAction } = require_integrations();
      var { _clipboardGetMediaKind, _clipboardIsMediaFileCandidate, _clipboardIsAudioBlob, _clipboardIsPdfBlob, _clipboardIsSupportedMediaBlob } = require_media();
      var {
        _clipboardHandleImageInput,
        _clipboardHandleImageInputWithTextFallback,
        _clipboardHandleImageBlob
      } = require_canvas_media();
      var { _clipboardHandleTextInput } = require_text_workflows();
      var {
        _clipboardHandleCanvasPdfInput,
        _clipboardHandleChatPdfInput
      } = require_pdf_workflows();
      var {
        _clipboardHandleCanvasAudioInput,
        _clipboardHandleChatAudioInput
      } = require_audio_workflows();
      var { _clipboardExecutePasteWorkflow } = require_workflow_runner();
      var { _clipboardResolvePasteContext } = require_context();
      var { protectedTransferLink } = require_link_policy();
      var { _clipboardChooseFile } = require_file_choice();
      async function _clipboardReadSceneInput(options = {}) {
        let stop;
        const timeoutMs = 1e4;
        const deadline = Date.now() + timeoutMs;
        let expired = false;
        const isExpired = () => expired || Date.now() >= deadline;
        const canceled = new Promise((resolve) => {
          stop = () => {
            expired = true;
            resolve({ expired: true });
          };
        });
        const timer = window.setTimeout(stop, timeoutMs);
        window.addEventListener("blur", stop);
        try {
          options.onStart?.(stop);
          const read = readSceneItems({ ...options, isExpired });
          const result = await Promise.race([read, canceled]);
          return isExpired() ? { expired: true } : result;
        } finally {
          window.removeEventListener("blur", stop);
          window.clearTimeout(timer);
        }
      }
      async function readSceneItems(options) {
        const items = await _clipboardReadClipboardItems();
        if (items?.some(require_personal_excerpt().hasPersonalTransfer)) return { items, textItems: [] };
        const { checkBatch } = require_budgets();
        const representations = [];
        let clipboardBytes = checkBatch(representations, items?.length || 0);
        const choices = [];
        const explicitAudioContext = Boolean(options.explicitAudioContext || canvas?.activeLayer === canvas?.sounds);
        const typed = (items || []).filter((item) => _clipboardHasTypedFile([item]));
        const textItems = [];
        for (const item of typed.length ? typed : items || []) {
          if (options.isExpired?.()) return {};
          const cache = /* @__PURE__ */ new Map();
          const group = [{ types: item.types, getType(type) {
            if (!cache.has(type)) cache.set(type, Promise.resolve(item.getType(type)).then((blob) => {
              if (blob?.size != null) representations.push(blob);
              clipboardBytes = checkBatch(representations, items.length);
              return blob;
            }));
            return cache.get(type);
          } }];
          try {
            const data = {
              "text/html": await _clipboardReadClipboardText(group, "text/html"),
              "text/plain": await _clipboardReadClipboardText(group, "text/plain"),
              "text/uri-list": await _clipboardReadClipboardText(group, "text/uri-list")
            };
            if (require_captions().hasSidecar(item) || protectedTransferLink({ getData: (type) => data[type] })) continue;
            const pdf = await _clipboardExtractPdfInput(group);
            const audio = !pdf && await _clipboardExtractAudioInput(group, { explicitAudioContext });
            const input = pdf || audio || await _clipboardExtractImageInput(group);
            if (input) choices.push({ kind: pdf ? "pdf" : audio ? "audio" : "media", input });
            else if (!typed.length) textItems.push(...group);
          } catch (error) {
            if (error?.clipboardBudget) throw error;
            continue;
          }
        }
        const files = choices.filter(({ input }) => input.blob || input.fallbackBlob);
        const candidates = files.length ? files : choices;
        for (const { input } of candidates) {
          if (input.url && clipboardBytes) input.companionBytes = clipboardBytes;
        }
        if (candidates.length > 1) return { choices: candidates };
        return candidates[0] || { items, textItems };
      }
      function _clipboardVisualKind(input) {
        return input.video ? "video" : _clipboardGetMediaKind({
          blob: input.blob,
          filename: input.blob?.name,
          src: input.url,
          mimeType: /^data:([^;,]+)/i.exec(input.url)?.[1]
        }) || "image";
      }
      function _clipboardApplySceneInput({ kind, input }, options) {
        const apply = kind === "pdf" ? _clipboardHandleCanvasPdfInput : kind === "audio" ? _clipboardHandleCanvasAudioInput : options.mediaOnly ? _clipboardHandleImageInput : _clipboardHandleImageInputWithTextFallback;
        return runCoreAction("canvas", kind === "media" ? _clipboardVisualKind(input) : kind, () => apply(input, options));
      }
      function _clipboardReadAndPasteImage(options = {}) {
        return _clipboardReadAndPasteClipboardContent({ ...options, mediaOnly: true });
      }
      async function _clipboardReadAndPasteClipboardContent(options = {}) {
        const context = options.context || _clipboardResolvePasteContext(options.contextOptions);
        const result = await _clipboardReadSceneInput(options);
        const selected = result.choices ? await _clipboardChooseFile(result.choices, { context }) : result;
        if (!selected) return false;
        const { kind, input, items } = selected;
        const captured = { ...options, context };
        if (input) {
          const handler = kind === "pdf" ? options.handlePdfInput : kind === "audio" ? options.handleAudioInput : options.handleImageInput;
          if (handler) return handler(input);
          if (kind === "media" && options.handleImageBlob) {
            const blob = await require_storage()._clipboardResolveImageInputBlob(input);
            if (!blob) return false;
            return options.handleImageBlob(blob);
          }
          return _clipboardApplySceneInput(selected, captured);
        }
        if (options.mediaOnly) {
          if (options.notifyNoImage) ui.notifications.warn(items?.length ? "Foundry Paste Eater: No supported media, PDF, audio, or direct URL was found in the clipboard." : "Foundry Paste Eater: No clipboard media, PDF, or audio was available.");
          return false;
        }
        if (!items?.length) {
          if (options.notifyNoContent) ui.notifications.warn("Foundry Paste Eater: No clipboard data was available.");
          return false;
        }
        const textInput = await _clipboardExtractTextInput(result.textItems);
        if (textInput) {
          if (options.handleTextInput) return options.handleTextInput(textInput);
          return runCoreAction("canvas", "text", () => _clipboardHandleTextInput(textInput, captured));
        }
        if (options.notifyNoContent) {
          ui.notifications.warn("Foundry Paste Eater: No supported media, PDF, audio, or text was found in the clipboard.");
        }
        return false;
      }
      function _clipboardChooseImageFile() {
        return new Promise((resolve) => {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT;
          input.tabIndex = -1;
          input.setAttribute("aria-hidden", "true");
          Object.assign(input.style, {
            position: "fixed",
            top: "0",
            left: "-9999px",
            width: "1px",
            height: "1px",
            opacity: "0",
            pointerEvents: "none"
          });
          let settled = false;
          let sawWindowBlur = false;
          let focusCancelTimeout = null;
          const finish = (file) => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve(file || null);
          };
          const cleanup = () => {
            input.removeEventListener("change", onChange);
            input.removeEventListener("cancel", onCancel);
            input.removeEventListener("input", onInput);
            window.removeEventListener("blur", onWindowBlur, true);
            window.removeEventListener("focus", onWindowFocus, true);
            if (focusCancelTimeout !== null) {
              window.clearTimeout(focusCancelTimeout);
            }
            input.remove();
          };
          const onChange = () => {
            const [file] = Array.from(input.files || []);
            finish(file);
          };
          const onInput = onChange;
          const onCancel = () => {
            finish(null);
          };
          const onWindowBlur = () => {
            sawWindowBlur = true;
          };
          const onWindowFocus = () => {
            if (!sawWindowBlur) return;
            if (focusCancelTimeout !== null) {
              window.clearTimeout(focusCancelTimeout);
            }
            focusCancelTimeout = window.setTimeout(() => {
              if (settled || input.files?.length) return;
              finish(null);
            }, 250);
          };
          input.addEventListener("change", onChange, { once: true });
          input.addEventListener("input", onInput, { once: true });
          input.addEventListener("cancel", onCancel, { once: true });
          window.addEventListener("blur", onWindowBlur, true);
          window.addEventListener("focus", onWindowFocus, true);
          document.body.appendChild(input);
          input.click();
        });
      }
      async function _clipboardChooseAndHandleMediaFile({ emptyMessage, selectedMessage, handler }) {
        const file = await _clipboardChooseImageFile();
        if (!file) {
          _clipboardLog("info", emptyMessage);
          return false;
        }
        if (!_clipboardIsMediaFileCandidate(file) || !_clipboardIsPdfBlob(file) && !_clipboardIsAudioBlob(file, { explicitAudioContext: true }) && !_clipboardIsSupportedMediaBlob(file)) {
          ui.notifications.warn("Unsupported or empty attachment. Choose an image, video, PDF or supported audio recording.");
          return false;
        }
        _clipboardLog("info", selectedMessage, _clipboardDescribeFile(file));
        return handler(file);
      }
      async function _clipboardOpenUploadPicker() {
        const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
        return _clipboardChooseAndHandleMediaFile({
          emptyMessage: "Upload picker closed without selecting a file.",
          selectedMessage: "Selected a media, PDF, or audio file from the upload picker",
          handler: (file) => {
            if (_clipboardIsPdfBlob(file, { filename: file?.name, mimeType: file?.type })) {
              return runCoreAction("canvas", "pdf", () => _clipboardHandleCanvasPdfInput({ blob: file }, { context }));
            }
            if (_clipboardIsAudioBlob(file, {
              filename: file?.name,
              mimeType: file?.type,
              explicitAudioContext: canvas?.activeLayer === canvas?.sounds
            })) {
              return runCoreAction("canvas", "audio", () => _clipboardHandleCanvasAudioInput({ blob: file }, { context }));
            }
            return runCoreAction("canvas", _clipboardVisualKind({ blob: file }), () => _clipboardHandleImageBlob(file, { context }));
          }
        });
      }
      async function _clipboardOpenChatUploadPicker(audience) {
        return _clipboardChooseAndHandleMediaFile({
          emptyMessage: "Chat upload picker closed without selecting a file.",
          selectedMessage: "Selected a media, PDF, or audio file from the chat upload picker",
          handler: (file) => {
            if (_clipboardIsPdfBlob(file, { filename: file?.name, mimeType: file?.type })) {
              return _clipboardHandleChatPdfInput({ blob: file }, audience);
            }
            if (_clipboardIsAudioBlob(file, { filename: file?.name, mimeType: file?.type })) {
              return _clipboardHandleChatAudioInput({ blob: file }, audience);
            }
            return require_chat_media()._clipboardHandleChatImageBlob(file, audience);
          }
        });
      }
      function _clipboardHandleScenePasteAction() {
        if (!_clipboardCanUseScenePasteTool()) return false;
        if (!navigator.clipboard?.read) {
          ui.notifications.warn("Foundry Paste Eater: Direct clipboard reads are unavailable here. Use your browser's Paste action or the Upload Media, PDF, or Audio tool instead.");
          return false;
        }
        _clipboardLog("info", "Invoked scene Paste Media, PDF, or Audio action.", {
          activeLayer: canvas?.activeLayer?.options?.name || null
        });
        void _clipboardExecutePasteWorkflow(() => _clipboardReadAndPasteImage({
          notifyNoImage: true,
          context: _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS)
        }), {
          respectCopiedObjects: false
        });
        return true;
      }
      function _clipboardHandleSceneUploadAction() {
        if (!_clipboardCanUseSceneUploadTool()) return false;
        _clipboardLog("info", "Invoked scene Upload Media, PDF, or Audio action.", {
          activeLayer: canvas?.activeLayer?.options?.name || null
        });
        void _clipboardExecutePasteWorkflow(() => _clipboardOpenUploadPicker(), {
          respectCopiedObjects: false
        });
        return true;
      }
      module.exports = {
        _clipboardVisualKind,
        _clipboardApplySceneInput,
        _clipboardReadSceneInput,
        _clipboardReadAndPasteImage,
        _clipboardReadAndPasteClipboardContent,
        _clipboardChooseImageFile,
        _clipboardChooseAndHandleMediaFile,
        _clipboardOpenUploadPicker,
        _clipboardOpenChatUploadPicker,
        _clipboardHandleScenePasteAction,
        _clipboardHandleSceneUploadAction
      };
    }
  });

  // src/paste/chat-media.js
  var require_chat_media = __commonJS({
    "src/paste/chat-media.js"(exports, module) {
      var {
        _clipboardDescribeImageInput,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var { _clipboardResolveImageInputBlob } = require_storage();
      var { _clipboardCanUseChatMedia } = require_settings();
      var { _clipboardPostChatImage } = require_chat();
      var {
        _clipboardGetBlockedDirectMediaUrlError,
        _clipboardDescribeAttemptedMediaContent,
        _clipboardAnnotateWorkflowError
      } = require_helpers();
      var { runChatAction, _clipboardRunChatWorkflow } = require_chat_audience();
      var { _clipboardVisualKind, _clipboardOpenChatUploadPicker } = require_scene_tools();
      async function _clipboardHandleChatImageBlob(blob, audience, check) {
        if (!blob) return false;
        if (!_clipboardCanUseChatMedia()) return false;
        try {
          return await runChatAction(audience, _clipboardVisualKind({ blob }), () => _clipboardPostChatImage(blob, audience, check));
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ blob })
          });
        }
      }
      async function _clipboardHandleChatImageInput(imageInput, audience) {
        if (!_clipboardCanUseChatMedia()) return false;
        let blob;
        try {
          blob = await _clipboardResolveImageInputBlob(imageInput, { allowWebmAudio: true });
        } catch (error) {
          const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
          if (!directMediaUrlFailure) throw error;
          if (imageInput?.fallbackBlob) {
            _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for chat handling", {
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
            blob = imageInput.fallbackBlob;
          } else {
            _clipboardLog("warn", "Direct media URL cannot be posted as chat media after download failed", {
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
            throw _clipboardAnnotateWorkflowError(directMediaUrlFailure, {
              clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ imageInput })
            });
          }
        }
        if (!blob) return false;
        imageInput.check?.();
        const pasteAction = imageInput.actionForBlob?.(blob);
        if (pasteAction === "native") {
          if (/^https?:/i.test(imageInput.url)) throw Object.assign(new Error("Keep this link editable."), { clipboardDownloadFailure: true });
          return false;
        }
        if (blob.type === "audio/webm") return require_audio_workflows()._clipboardHandleChatAudioInput({ blob, pasteAction, check: imageInput.check }, audience);
        return _clipboardHandleChatImageBlob(blob, audience, imageInput.check);
      }
      function _clipboardHandleChatUploadAction(target) {
        if (!_clipboardCanUseChatMedia()) return false;
        _clipboardLog("info", "Invoked chat Upload Media, PDF, or Audio action.");
        void _clipboardRunChatWorkflow(target, _clipboardOpenChatUploadPicker);
        return true;
      }
      module.exports = {
        _clipboardHandleChatImageBlob,
        _clipboardHandleChatImageInput,
        _clipboardHandleChatUploadAction
      };
    }
  });

  // src/paste/art-fields.js
  var require_art_fields = __commonJS({
    "src/paste/art-fields.js"(exports, module) {
      var { prepareVisualFile } = require_svg2();
      var { checkFormat, textureExtension } = require_media_capabilities();
      var { verifyLocalFile } = require_media_response();
      var {
        CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
      } = require_constants();
      var {
        _clipboardDescribeImageInput,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardGetMediaKind,
        _clipboardGetFilenameExtension,
        _clipboardGetFilenameFromUrl,
        _clipboardIsGifMedia,
        _clipboardConvertGifToStaticPng
      } = require_media();
      var {
        _clipboardGetUploadDestination,
        _clipboardHasCoreFileUploadPermissions,
        _clipboardWrapStoragePermissionError,
        _clipboardCreateFolderIfMissing,
        _clipboardResolveImageInputBlob,
        _clipboardUploadBlob,
        _clipboardCreateFreshMediaPath
      } = require_storage();
      var { _clipboardCanUserModifyDocument } = require_context();
      var { _clipboardCanUseCanvasMedia } = require_settings();
      var {
        _clipboardGetFocusedArtFieldTarget,
        _clipboardIsCurrentFieldTarget,
        _clipboardPopulateArtFieldTarget
      } = require_field_targets();
      var {
        _clipboardGetBlockedDirectMediaUrlError,
        _clipboardDescribeAttemptedMediaContent,
        _clipboardAnnotateWorkflowError
      } = require_helpers();
      function _clipboardFieldRequiresStaticTexture(fieldName = "") {
        return !["img", "avatar", "src"].includes(fieldName);
      }
      function _clipboardCheckArtField(target, mediaKind, blob, url) {
        const { fieldName, mediaKinds, document: doc, level, prototypeActor } = target;
        if (!_clipboardIsCurrentFieldTarget(target, _clipboardGetFocusedArtFieldTarget) || !_clipboardCanUseCanvasMedia() || (target.worldSetting ? !game.user.isGM : !target.palette && !_clipboardCanUserModifyDocument(doc)) || prototypeActor && prototypeActor !== doc && !_clipboardCanUserModifyDocument(prototypeActor) || level && !_clipboardCanUserModifyDocument(level)) {
          throw new Error(`The focused ${fieldName} field is no longer editable.`);
        }
        if (target.wildcard) {
          throw new Error("Turn off wildcard images before pasting a single prototype texture.");
        }
        const texture = textureExtension({ blob, url });
        if (!texture && mediaKind && !mediaKinds.includes(mediaKind)) {
          throw new Error(`The focused ${fieldName} field does not support pasted ${mediaKind} media.`);
        }
        if (blob || url) checkFormat({ blob, url }, texture ? "texture" : "media", target);
      }
      async function _clipboardHandleArtFieldImageInput(imageInput, target) {
        if (!_clipboardCanUseCanvasMedia()) return false;
        const artFieldTarget = target?.field ? target : _clipboardGetFocusedArtFieldTarget(target);
        if (!artFieldTarget) return false;
        const destination = _clipboardGetUploadDestination({
          uploadContext: CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART
        });
        const texture = textureExtension(imageInput);
        const { frameDestination, asksForFrame, frameImage } = require_image_framing();
        const frame = !texture && frameDestination(artFieldTarget);
        const combine = artFieldTarget.immediate && !imageInput.url && imageInput.blob && asksForFrame(imageInput.blob, frame);
        let fieldValue = null;
        let mediaKind = _clipboardGetMediaKind({ src: imageInput?.url, filename: imageInput?.blob?.name, mimeType: imageInput?.blob?.type });
        try {
          _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
          if (!_clipboardHasCoreFileUploadPermissions()) {
            throw _clipboardWrapStoragePermissionError(new Error("Upload permission denied"), destination, "upload media");
          }
          if (artFieldTarget.palette) {
            if (!await require_placeable_art().confirmPalette(artFieldTarget)) return false;
            _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
          }
          if (artFieldTarget.immediate && !combine) {
            if (!await require_portraits().confirmPortrait(artFieldTarget)) return false;
            _clipboardCheckArtField(artFieldTarget, mediaKind, imageInput?.blob, imageInput?.url);
          }
          let blob = await _clipboardResolveImageInputBlob(imageInput, { texture });
          if (!blob) return false;
          if (imageInput.actionForBlob?.(blob) === "native") return false;
          mediaKind = _clipboardGetMediaKind({ blob, filename: blob.name });
          _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
          const original = blob;
          blob = texture ? await verifyLocalFile(blob, "texture") : await prepareVisualFile(blob);
          if (!blob) return false;
          if (frame && mediaKind === "image") {
            _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
            const name = artFieldTarget.document.name || artFieldTarget.documentName;
            blob = await frameImage(blob, frame, {
              original,
              doc: artFieldTarget.ownerDocument,
              description: artFieldTarget.immediate ? "This sheet saves the image immediately." : `Set ${artFieldTarget.fieldName} for ${name}. Save the form to keep the change.`,
              confirm: combine ? `Replace the portrait for ${name} now.` : null
            });
            if (!blob) return false;
          }
          if (_clipboardFieldRequiresStaticTexture(artFieldTarget.fieldName) && _clipboardIsGifMedia({ blob, filename: blob?.name, mimeType: blob?.type })) {
            blob = await _clipboardConvertGifToStaticPng(blob);
            mediaKind = _clipboardGetMediaKind({ blob, filename: blob.name }) || mediaKind;
          }
          _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
          const { prepareUpload, artContext } = require_upload_policy();
          blob = await prepareUpload(blob, destination, { ...artContext(artFieldTarget), original });
          _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
          require_budgets().checkOutput(blob);
          await _clipboardCreateFolderIfMissing(destination);
          _clipboardCheckArtField(artFieldTarget, mediaKind, blob);
          const uploadPath = await _clipboardUploadBlob(blob, destination, texture ? { coerceMedia: false, expected: "texture" } : {});
          fieldValue = _clipboardCreateFreshMediaPath(uploadPath);
        } catch (error) {
          const directMediaUrlFailure = _clipboardGetBlockedDirectMediaUrlError(imageInput, error);
          if (!directMediaUrlFailure || !imageInput?.url) {
            throw _clipboardAnnotateWorkflowError(error, {
              clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ imageInput })
            });
          }
          if (imageInput?.fallbackBlob) {
            _clipboardLog("warn", "Direct media URL download failed; falling back to the pasted media blob for a focused art field", {
              fieldName: artFieldTarget.fieldName,
              documentName: artFieldTarget.documentName,
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
            return _clipboardHandleArtFieldImageInput({ blob: imageInput.fallbackBlob, actionForBlob: imageInput.actionForBlob }, artFieldTarget);
          }
          if (artFieldTarget.fieldName === "src" || _clipboardGetFilenameExtension(_clipboardGetFilenameFromUrl(imageInput.url)) === "svg") {
            throw directMediaUrlFailure;
          }
          fieldValue = imageInput.url;
          _clipboardLog("warn", "Falling back to the original direct media URL for a focused art field after download failed", {
            fieldName: artFieldTarget.fieldName,
            documentName: artFieldTarget.documentName,
            imageInput: _clipboardDescribeImageInput(imageInput),
            error: _clipboardSerializeError(error)
          });
        }
        try {
          _clipboardCheckArtField(artFieldTarget, mediaKind);
          return await _clipboardPopulateArtFieldTarget(artFieldTarget, fieldValue, imageInput);
        } catch (error) {
          throw _clipboardAnnotateWorkflowError(error, {
            clipboardContentSummary: _clipboardDescribeAttemptedMediaContent({ imageInput })
          });
        }
      }
      module.exports = {
        _clipboardHandleArtFieldImageInput
      };
    }
  });

  // src/workflows.js
  var require_workflows = __commonJS({
    "src/workflows.js"(exports, module) {
      module.exports = {
        ...require_workflow_runner(),
        ...require_token_modes(),
        ...require_canvas_media(),
        ...require_chat_audience(),
        ...require_chat_media(),
        ...require_pdf_workflows(),
        ...require_audio_workflows(),
        ...require_art_fields(),
        ...require_text_workflows(),
        ...require_scene_tools()
      };
    }
  });

  // src/paste/draft-attachment.js
  var require_draft_attachment = __commonJS({
    "src/paste/draft-attachment.js"(exports, module) {
      var {
        _clipboardGetChatAudience,
        _clipboardGetChatDraft,
        _clipboardResolveChatComposer,
        _clipboardResolveWhisperRecipients,
        _clipboardGetChatJournalReaders
      } = require_chat_audience();
      var { _clipboardRequireJournalCreation } = require_journal_targets();
      var { _clipboardCanUseChatUploadButton } = require_settings();
      var { _clipboardHasCoreFileUploadPermissions } = require_storage();
      var {
        _clipboardStoreChatImage,
        _clipboardCreateChatMediaContent,
        _clipboardCreateChatPdfContent,
        _clipboardCreateChatAudioContent,
        _clipboardSendChatCard
      } = require_chat();
      var { _clipboardCreatePdfJournalEntry } = require_notes();
      var { _clipboardResolvePdfResource } = require_pdf_workflows();
      var { _clipboardResolveAudioResource } = require_audio_workflows();
      async function resolveDraft(draft) {
        const mode = _clipboardGetChatAudience();
        const visibility = mode.options?.messageMode || mode.options?.rollMode;
        let audience = mode;
        let caption = draft;
        let label = "Everyone";
        if (draft.startsWith("/")) {
          const recipients = await _clipboardResolveWhisperRecipients(draft);
          if (!recipients.length) return null;
          audience = { whisper: recipients.map((user) => user.id) };
          caption = draft.replace(/^\/(?:(?:w|whisper)\s+(?:\[[^[\]\n]+\]|[^\s[\]]+)|gm|players|reply)(?:\s+|$)/i, "");
          label = recipients.map((user) => user.name).join(", ");
        } else if (["gm", "gmroll", "blind", "blindroll", "self", "selfroll"].includes(visibility)) {
          const readers = _clipboardGetChatJournalReaders(mode);
          const names = readers.map((id) => game.users.get(id)?.name);
          if (!names.length || names.some((name) => !name)) return null;
          label = (visibility.startsWith("blind") ? "Blind \xB7 " : "") + names.join(", ");
        } else if (!["ic", "public", "publicroll"].includes(visibility)) return null;
        return { caption, audience, label, visibility, readers: _clipboardGetChatJournalReaders(audience) };
      }
      function currentDraft(target, owner, editor, raw) {
        return target.isConnected && target.ownerDocument === owner && !owner.defaultView?.closed && editor?.isConnected && _clipboardResolveChatComposer(target).editor === editor && !editor.closest("[readonly], :disabled, [inert], [aria-disabled=true]") && !editor.querySelector("img, video, audio, hr, [data-uuid], [contenteditable=false]") && (editor.value ?? editor.innerHTML) === raw;
      }
      async function captureDraft(target) {
        const owner = target.ownerDocument;
        const { editor } = _clipboardResolveChatComposer(target);
        const draft = _clipboardGetChatDraft(target);
        if (!editor || draft === null || !_clipboardCanUseChatUploadButton()) return null;
        const raw = editor.value ?? editor.innerHTML;
        const sender = game.user.id;
        const originalMode = JSON.stringify(_clipboardGetChatAudience());
        const review = await resolveDraft(draft);
        const current = () => currentDraft(target, owner, editor, raw);
        if (!review || !current()) return null;
        function check() {
          if (foundry.documents.ChatMessage.canUserCreate?.(game.user) === false || !current() || game.user.id !== sender || !_clipboardCanUseChatUploadButton() || JSON.stringify(_clipboardGetChatAudience()) !== originalMode) throw new Error("Draft changed");
        }
        async function recheck() {
          const latest = await resolveDraft(draft);
          check();
          if (JSON.stringify(latest) !== JSON.stringify(review)) throw new Error("Audience changed");
        }
        function clear() {
          if (!current()) return;
          if (editor.matches("textarea")) editor.value = "";
          else editor.textContent = "";
          editor.dispatchEvent(new owner.defaultView.Event("input", { bubbles: true }));
        }
        return { ...review, check, recheck, clear };
      }
      function captionHtml(caption) {
        if (!caption) return "";
        const paragraph = document.createElement("p");
        paragraph.textContent = caption.replace(/\[(?=\[)|@(?=\w+\[)/g, "$&\u200B");
        return paragraph.outerHTML.replaceAll("\n", "<br>");
      }
      function verifyJournal({ entry, page }, readers, src) {
        if (!entry || !page || page.src !== src || entry.pages.get(page.id) !== page || game.journal.get(entry.id) !== entry) throw new Error("Handout changed");
        const levels = CONST.DOCUMENT_OWNERSHIP_LEVELS;
        const expected = { default: readers ? levels.NONE : levels.OBSERVER };
        for (const id of readers || []) expected[id] = levels.OBSERVER;
        expected[game.user.id] = levels.OWNER;
        const ownership = entry.ownership;
        if (Object.keys({ ...expected, ...ownership }).some((key) => ownership[key] !== expected[key]) || Object.values(page.ownership || {}).some((level) => level !== levels.INHERIT)) throw new Error("Handout access changed");
      }
      async function sendDraftAttachment(review, attachment, isOpen) {
        const { kind, input } = attachment;
        if (kind === "excerpt") {
          await review.recheck();
          if (!isOpen() || !attachment.excerpt?.trim() || attachment.excerpt.length > 1e3) return false;
          return publish(review, attachment, captionHtml(attachment.excerpt));
        }
        const check = () => {
          review.check();
          if (input.blob.type === "image/svg+xml" && require_svg().svgMode() === "ask") throw new Error("SVG choice required");
          if (!isOpen() || !_clipboardHasCoreFileUploadPermissions()) throw new Error("Upload unavailable");
          if (kind === "pdf") _clipboardRequireJournalCreation();
        };
        await review.recheck();
        check();
        let card;
        if (kind === "pdf") {
          const { readers } = review;
          attachment.pdfData ||= await _clipboardResolvePdfResource(input, { beforeUpload: check, preview: false, chat: true });
          await review.recheck();
          check();
          attachment.journal ||= await _clipboardCreatePdfJournalEntry(attachment.pdfData, readers);
          await review.recheck();
          check();
          verifyJournal(attachment.journal, readers, attachment.pdfData.src);
          card = _clipboardCreateChatPdfContent({ ...attachment.journal, pdfData: attachment.pdfData });
        } else {
          if (kind === "audio") {
            attachment.audio ||= await _clipboardResolveAudioResource(input, { beforeUpload: check, chat: true });
            card = _clipboardCreateChatAudioContent(attachment.audio);
          } else {
            attachment.path ||= await _clipboardStoreChatImage(input.blob, check);
            if (!attachment.path) return false;
            card = _clipboardCreateChatMediaContent(attachment.path);
          }
          await review.recheck();
          check();
        }
        return publish(review, attachment, card);
      }
      async function publish(review, attachment, card) {
        attachment.committed = true;
        const created = await _clipboardSendChatCard({ content: captionHtml(review.caption) + card }, review.audience);
        if (!created) throw new Error("Delivery unconfirmed");
        review.clear();
        return true;
      }
      module.exports = { captureDraft, sendDraftAttachment };
    }
  });

  // src/ui/draft-attachment.js
  var require_draft_attachment2 = __commonJS({
    "src/ui/draft-attachment.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT } = require_constants();
      var { captureDraft, sendDraftAttachment } = require_draft_attachment();
      var { fileChoice, compatible } = require_file_choice();
      var { _clipboardGetTransferFile } = require_clipboard();
      var { protectedTransferLink } = require_link_policy();
      var { personalExtensions, personalKind, personalFiles, hasPersonalTransfer, excerptFields } = require_personal_excerpt();
      var { checkBatch } = require_budgets();
      var { svgMode } = require_svg();
      var { _clipboardExecutePasteWorkflow } = require_workflow_runner();
      function pasteFiles(transfer) {
        if (!transfer) return [];
        const items = Array.from(transfer.items || []).filter((item) => item.kind === "file");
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
          const { blob } = choice.input;
          if (!/^image\/(png|jpeg|webp|avif)$/i.test(blob.type)) return;
          try {
            review.check();
            const verified = await require_media_response().verifyLocalFile(blob);
            if (!dialog.open || attachment !== choice) return;
            const image = owner.createElement("img");
            thumbnailURL = image.src = URL.createObjectURL(verified);
            image.alt = "Local attachment preview";
            preview.prepend(image);
          } catch {
          }
        }
        async function stageExcerpt(file, kind) {
          const choice = { kind: "excerpt" };
          attachment = choice;
          preview.hidden = false;
          preview.querySelector("span").textContent = "Text only \xB7 Original stays on your device";
          notice.hidden = true;
          excerpt.hidden = false;
          send.textContent = "Review excerpt";
          const fields = await excerptFields(file, kind);
          if (!dialog.open || attachment !== choice) return;
          const help = owner.createElement("p");
          help.textContent = fields.length ? "Choose individual fields or type an excerpt. Check for personal details before sending." : "No supported fields to show. Type an excerpt to share.";
          const text = owner.createElement("textarea");
          text.rows = 4;
          text.maxLength = 1e3;
          text.placeholder = "Type a short excerpt";
          text.setAttribute("aria-label", "Excerpt");
          const update = () => {
            send.disabled = !text.value.trim() || text.value.length > text.maxLength;
          };
          text.addEventListener("input", update);
          excerpt.append(help);
          for (const field of fields) {
            const button = owner.createElement("button");
            button.type = "button";
            button.textContent = "+ " + field.label + " \xB7 " + field.value;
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
            if (!compatible(choice, { owner: { isChatTarget: true } })) throw new Error();
            if (choice.input.blob.type === "image/svg+xml" && svgMode() === "ask") {
              status.textContent = "Export a PNG or use the separate upload button to choose an SVG format.";
              return;
            }
            attachment = choice;
            void previewImage(choice);
            preview.querySelector("span").textContent = [file.name, file.type, file.size + " bytes"].filter(Boolean).join(" \xB7 ");
            preview.hidden = false;
            send.disabled = false;
          } catch {
            status.textContent = "Choose one supported local file within the upload limits.";
          }
        }
        remove.addEventListener("click", clear);
        picker.addEventListener("change", () => stage(Array.from(picker.files)));
        dialog.addEventListener("paste", (event) => {
          if (event.target.matches("textarea")) return;
          if (event.defaultPrevented || event.isComposing || require_paste_events().bypassPaste(owner, event)) return;
          event.preventDefault();
          event.stopPropagation();
          stage(pasteFiles(event.clipboardData));
        });
        cancel.addEventListener("click", () => dialog.close());
        dialog.addEventListener("cancel", (event) => {
          if (busy) event.preventDefault();
        });
        dialog.addEventListener("close", () => {
          revokeThumbnail();
          dialog.remove();
        }, { once: true });
        send.addEventListener("click", async (event) => {
          if (event.detail > 1 || busy || !attachment || attachment.committed) return;
          if (attachment.kind === "excerpt" && !attachment.excerpt) {
            const value = excerpt.querySelector("textarea").value.trim();
            if (!value || value.length > 1e3) return;
            attachment.excerpt = value;
            const final = owner.createElement("blockquote");
            final.textContent = value;
            excerpt.replaceChildren(final);
            send.textContent = "Send excerpt";
            return;
          }
          busy = picker.disabled = send.disabled = remove.disabled = cancel.disabled = true;
          status.textContent = "Checking the audience and sending\u2026";
          const sent = await _clipboardExecutePasteWorkflow(async () => {
            try {
              return await sendDraftAttachment(review, attachment, () => dialog.open && dialog.isConnected);
            } catch {
              return false;
            }
          }, { respectCopiedObjects: false, privateChat: true });
          if (sent) return dialog.close();
          busy = cancel.disabled = false;
          picker.disabled = send.disabled = remove.disabled = Boolean(attachment.committed);
          status.textContent = attachment.committed ? "Delivery is uncertain. Check chat before sending again." : attachment.kind === "excerpt" ? "Could not send this excerpt. Check your draft, recipients and permissions." : "Could not send. Check the draft, recipients, permissions and file format. An upload may already exist.";
        });
        owner.body.append(dialog);
        dialog.showModal();
      }
      module.exports = { openDraftAttachment };
    }
  });

  // src/ui/reaction-preview.js
  var require_reaction_preview = __commonJS({
    "src/ui/reaction-preview.js"(exports, module) {
      var { readPasteRules, explainPasteRule } = require_paste_rules();
      var { _clipboardCanUseChatMedia } = require_policy();
      var { _clipboardGetChatAudience, _clipboardGetChatDraft } = require_chat_audience();
      function offerReactionPreview(target, link, audience) {
        const match = /^https:\/\/(?:www\.)?giphy\.com\/(?:gifs|stickers)\/(?:[\w-]+-)?([a-zA-Z0-9]{6,64})\/?$/.exec(link);
        if (!match || audience?.whisper || !["ic", "public"].includes(audience?.options?.messageMode)) return;
        const pkg = readPasteRules().giphy;
        if (!pkg || !/^[\w-]{1,80}$/.test(pkg)) return;
        const client = game.modules.get(pkg)?.api?.giphy;
        const doc = target.ownerDocument;
        const allowed = () => {
          const mod = game.modules.get(pkg);
          return mod?.active && client && mod.api?.giphy === client && client.compliant === true && typeof client.getById === "function" && readPasteRules().giphy === pkg && explainPasteRule("chat", "image").action !== "native" && _clipboardCanUseChatMedia() && target.isConnected && _clipboardGetChatDraft(target) === link && _clipboardGetChatAudience().options?.messageMode === audience.options.messageMode && !doc.defaultView.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        };
        if (!allowed() || !/^[\w-]+\.(png|webp)$/.test(client.mark)) return;
        const dialog = doc.createElement("dialog");
        dialog.className = "foundry-paste-eater-chat-link";
        dialog.setAttribute("aria-label", "GIPHY reaction");
        dialog.innerHTML = '<img alt="Powered By GIPHY"><button type="button">Preview on GIPHY</button><button type="button">Dismiss</button>';
        dialog.querySelector("img").src = "modules/" + pkg + "/" + client.mark;
        const [show, dismiss] = dialog.querySelectorAll("button");
        const controller = new AbortController();
        function close() {
          controller.abort();
          target.removeEventListener("input", close);
          dialog.replaceChildren();
          dialog.remove();
        }
        target.addEventListener("input", close);
        dismiss.onclick = close;
        show.onclick = async () => {
          show.disabled = true;
          try {
            if (!allowed()) return close();
            const result = await client.getById(match[1], { signal: controller.signal });
            const url = result?.images?.fixed_height?.url;
            if (!dialog.isConnected || !allowed() || result?.id !== match[1] || !/^https:\/\/(?:[\w-]+\.)*giphy\.com\/\S+$/i.test(url)) return close();
            const image = doc.createElement("img");
            image.alt = "GIPHY reaction";
            image.referrerPolicy = "no-referrer";
            image.onerror = close;
            image.src = url;
            show.replaceWith(image);
          } catch {
            close();
          }
        };
        dialog.open = true;
        doc.body.append(dialog);
        doc.defaultView.setTimeout(close, 3e4);
      }
      module.exports = { offerReactionPreview };
    }
  });

  // src/ui/chat.js
  var require_chat2 = __commonJS({
    "src/ui/chat.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION,
        CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE
      } = require_constants();
      var { openDraftAttachment } = require_draft_attachment2();
      var { CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS } = require_state();
      var { _clipboardTransferChoices, _clipboardChooseFile } = require_file_choice();
      var {
        _clipboardDescribeDataTransfer,
        _clipboardDescribeImageInput,
        _clipboardLog,
        _clipboardSerializeError
      } = require_diagnostics();
      var {
        _clipboardExtractImageBlobFromDataTransfer,
        _clipboardExtractImageInputFromDataTransfer,
        _clipboardExtractAudioBlobFromDataTransfer,
        _clipboardExtractAudioInputFromDataTransfer,
        _clipboardExtractPdfBlobFromDataTransfer,
        _clipboardExtractPdfInputFromDataTransfer,
        _clipboardInsertTextAtTarget
      } = require_clipboard();
      var {
        _clipboardCanUseChatMedia,
        _clipboardCanUseChatUploadButton
      } = require_settings();
      var {
        _clipboardGetChatAudience,
        _clipboardGetChatDraft,
        _clipboardIsPrivateChatAudience,
        _clipboardResolveChatComposer,
        _clipboardRunChatWorkflow,
        _clipboardDescribePdfInput,
        _clipboardDescribeAudioInput,
        _clipboardHandleChatImageInput,
        _clipboardHandleChatAudioInput,
        _clipboardHandleChatPdfInput,
        _clipboardHandleChatUploadAction
      } = require_workflows();
      function _clipboardToggleChatDropTarget(root, active) {
        root.classList.toggle("foundry-paste-eater-chat-drop-target", active);
      }
      function _clipboardGetChatOwnerDocument(root) {
        return root?.ownerDocument || document;
      }
      function _clipboardGetChatControls(root, ownerDocument = _clipboardGetChatOwnerDocument(root)) {
        if (root?.id === "chat-controls") return root;
        return root?.querySelector?.("#chat-controls") || root?.closest?.("#chat-controls") || ownerDocument.getElementById?.("chat-controls") || null;
      }
      function _clipboardGetChatRoots(element) {
        if (element?.nodeType !== 1) return [];
        const ownerDocument = _clipboardGetChatOwnerDocument(element);
        const roots = /* @__PURE__ */ new Set([element]);
        const form = element.matches("form") ? element : element.querySelector("form") || element.closest("form");
        const chatControls = _clipboardGetChatControls(element, ownerDocument);
        const chatMessage = ownerDocument.getElementById?.("chat-message");
        const messageModes = ownerDocument.getElementById?.("message-modes");
        if (form?.nodeType === 1) roots.add(form);
        if (chatControls?.nodeType === 1) roots.add(chatControls);
        if (chatMessage?.nodeType === 1) roots.add(chatMessage);
        if (messageModes?.nodeType === 1) roots.add(messageModes);
        return Array.from(roots);
      }
      function _clipboardOnChatDragOver(event) {
        if (!_clipboardCanUseChatMedia()) return;
        const root = event.currentTarget;
        const blob = _clipboardExtractPdfBlobFromDataTransfer(event.dataTransfer) || _clipboardExtractAudioBlobFromDataTransfer(event.dataTransfer) || _clipboardExtractImageBlobFromDataTransfer(event.dataTransfer);
        if (!blob) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        _clipboardToggleChatDropTarget(root, true);
      }
      function _clipboardOnChatDragLeave(event) {
        const root = event.currentTarget;
        if (root.contains(event.relatedTarget)) return;
        _clipboardToggleChatDropTarget(root, false);
      }
      function _clipboardChooseChatFile(target, choices, event) {
        if (!_clipboardCanUseChatMedia()) return;
        const { editor } = _clipboardResolveChatComposer(target);
        const draft = _clipboardGetChatDraft(target);
        return _clipboardRunChatWorkflow(target, async (audience) => {
          const choice = await _clipboardChooseFile(choices, { owner: { target, isChatTarget: true } });
          if (!choice || !target.isConnected || !_clipboardCanUseChatMedia() || _clipboardResolveChatComposer(target).editor !== editor || _clipboardGetChatDraft(target) !== draft) return false;
          if (choice.kind === "pdf") return _clipboardHandleChatPdfInput(choice.input, audience);
          if (choice.kind === "audio") return _clipboardHandleChatAudioInput(choice.input, audience);
          return _clipboardHandleChatImageInput(choice.input, audience);
        }, event);
      }
      function _clipboardOnChatDrop(event) {
        if (!_clipboardCanUseChatMedia()) return;
        const root = event.currentTarget;
        _clipboardToggleChatDropTarget(root, false);
        if (require_personal_excerpt().hasPersonalTransfer(event.dataTransfer)) {
          if (event.dataTransfer.files?.length) {
            event.preventDefault();
            event.stopPropagation();
          }
          return;
        }
        if (!require_budgets().allowTransfer(event.dataTransfer)) {
          event.preventDefault();
          return;
        }
        if (require_captions().hasSidecar(event.dataTransfer) || require_link_policy().protectedTransferLink(event.dataTransfer)) {
          if (event.dataTransfer.files?.length) {
            event.preventDefault();
            event.stopPropagation();
          }
          return;
        }
        const choices = _clipboardTransferChoices(event.dataTransfer);
        if (choices) return _clipboardChooseChatFile(root, choices, event);
        const pdfInput = _clipboardExtractPdfInputFromDataTransfer(event.dataTransfer);
        if (pdfInput) {
          _clipboardLog("info", "Handling dropped PDF in chat.", {
            pdfInput: _clipboardDescribePdfInput(pdfInput),
            dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer)
          });
          void _clipboardRunChatWorkflow(root, (audience) => _clipboardWithChatUrlFallback(
            pdfInput,
            _clipboardResolveChatComposer(root).editor || root,
            (input) => _clipboardHandleChatPdfInput(input, audience),
            audience
          ), event);
          return;
        }
        const audioInput = _clipboardExtractAudioInputFromDataTransfer(event.dataTransfer);
        if (audioInput) {
          _clipboardLog("info", "Handling dropped audio in chat.", {
            audioInput: _clipboardDescribeAudioInput(audioInput),
            dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer)
          });
          void _clipboardRunChatWorkflow(root, (audience) => _clipboardWithChatUrlFallback(
            audioInput,
            _clipboardResolveChatComposer(root).editor || root,
            (input) => _clipboardHandleChatAudioInput(input, audience),
            audience
          ), event);
          return;
        }
        const mediaInput = _clipboardExtractImageInputFromDataTransfer(event.dataTransfer);
        if (!mediaInput) {
          if (event.dataTransfer?.files?.length) {
            event.preventDefault();
            event.stopPropagation();
            ui.notifications.warn("Unsupported or empty attachment. Choose an image, video, PDF or supported audio recording.");
          }
          return;
        }
        _clipboardLog("info", "Handling dropped media in chat.", {
          imageInput: _clipboardDescribeImageInput(mediaInput),
          dataTransfer: _clipboardDescribeDataTransfer(event.dataTransfer)
        });
        void _clipboardRunChatWorkflow(root, (audience) => _clipboardWithChatUrlFallback(
          mediaInput,
          _clipboardResolveChatComposer(root).editor || root,
          (input) => _clipboardHandleChatImageInput(input, audience),
          audience
        ), event);
      }
      function _clipboardSyncChatUploadButton(root) {
        const ownerDocument = _clipboardGetChatOwnerDocument(root);
        const chatControls = _clipboardGetChatControls(root, ownerDocument);
        const form = root.matches("form") ? root : root.querySelector("form") || root.closest("form");
        const mountRoot = chatControls || form || root;
        const existingButtons = Array.from(mountRoot?.querySelectorAll?.(`[data-action="${CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION}"]`) || []);
        if (!_clipboardCanUseChatUploadButton()) {
          for (const button2 of ownerDocument.querySelectorAll(`[data-action="${CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION}"], .foundry-paste-eater-attach`)) {
            button2.remove();
          }
          const temporaryContainers = Array.from(ownerDocument.querySelectorAll(".foundry-paste-eater-chat-buttons"));
          for (const container of temporaryContainers) {
            if (!container.childElementCount) container.remove();
          }
          return;
        }
        if (existingButtons.length && (!chatControls || !existingButtons[0].parentElement.hidden)) return;
        let mount = mountRoot;
        if (chatControls) {
          mount = chatControls.querySelector(".foundry-paste-eater-chat-buttons, .control-buttons:not([hidden])");
          if (!mount) {
            mount = ownerDocument.createElement("div");
            mount.className = "control-buttons foundry-paste-eater-chat-buttons";
            chatControls.append(mount);
          }
        }
        if (existingButtons.length) {
          mount.append(...existingButtons, ...chatControls.querySelectorAll(".foundry-paste-eater-attach"));
          return;
        }
        const button = ownerDocument.createElement("button");
        button.type = "button";
        button.className = "ui-control icon fa-solid fa-file-arrow-up foundry-paste-eater-chat-upload";
        button.dataset.action = CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION;
        button.dataset.tooltip = "";
        button.title = "Upload Chat Media, PDF, or Audio";
        button.ariaLabel = "Upload Chat Media, PDF, or Audio";
        button.addEventListener("click", () => _clipboardHandleChatUploadAction(button));
        const attach = ownerDocument.createElement("button");
        attach.type = "button";
        attach.className = "ui-control icon fa-solid fa-paperclip foundry-paste-eater-attach";
        attach.title = attach.ariaLabel = "Attach to draft";
        attach.addEventListener("click", () => openDraftAttachment(attach));
        mount.append(button, attach);
      }
      function _clipboardAttachChatUploadButton(root) {
        _clipboardSyncChatUploadButton(root);
      }
      function _clipboardBindChatRoot(root) {
        if (!root) return;
        const owner = _clipboardGetChatOwnerDocument(root);
        if (owner !== document && owner.defaultView?.frameElement) return;
        require_paste_events()._clipboardBindEventDocument(owner);
        _clipboardSyncChatUploadButton(root);
        if (CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS.has(root)) return;
        root.setAttribute(CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE, "true");
        root.addEventListener("dragover", _clipboardOnChatDragOver);
        root.addEventListener("dragleave", _clipboardOnChatDragLeave);
        root.addEventListener("drop", _clipboardOnChatDrop);
        CLIPBOARD_IMAGE_BOUND_CHAT_ROOTS.add(root);
      }
      function _clipboardOnRenderChatInput(_app, elements) {
        for (const element of Object.values(elements || {})) {
          for (const root of _clipboardGetChatRoots(element)) {
            _clipboardBindChatRoot(root);
          }
        }
      }
      function _clipboardHandleChatImageInputWithTextFallback(imageInput, target, audience) {
        return _clipboardWithChatUrlFallback(imageInput, target, (input) => _clipboardHandleChatImageInput(input, audience), audience);
      }
      function offerChatLink(owner, url) {
        const dialog = owner.createElement("dialog");
        dialog.className = "foundry-paste-eater-chat-link";
        dialog.setAttribute("aria-label", "Unsent chat link");
        const details = owner.createElement("details");
        const summary = owner.createElement("summary");
        summary.textContent = "Unsent link \xB7 Show original URL";
        const link = owner.createElement("input");
        link.readOnly = true;
        link.setAttribute("aria-label", "Original chat link");
        link.value = url;
        link.addEventListener("click", () => link.select());
        const dismiss = owner.createElement("button");
        dismiss.type = "button";
        dismiss.textContent = "Dismiss";
        dismiss.addEventListener("click", () => dialog.remove());
        details.append(summary, link);
        dialog.append(details, dismiss);
        dialog.open = true;
        owner.body.append(dialog);
      }
      async function _clipboardWithChatUrlFallback(imageInput, target, action, audience = _clipboardGetChatAudience()) {
        if (!imageInput?.url) return action(imageInput);
        const { publicLinkAction } = require_link_policy();
        const { _clipboardHasCoreFileUploadPermissions } = require_storage();
        const controller = new AbortController();
        const decision = publicLinkAction(imageInput);
        const originalMode = JSON.stringify(audience);
        const linkOnly = () => Object.assign(new Error("Keep this link editable."), { clipboardDownloadFailure: true });
        const owner = target.ownerDocument;
        const composer = _clipboardResolveChatComposer(target);
        const original = target.value ?? target.innerHTML;
        let edited = false;
        const onInput = () => {
          edited = true;
          controller.abort();
        };
        const check = () => {
          if (edited || !target.isConnected || target.ownerDocument !== owner || _clipboardResolveChatComposer(target).editor !== composer.editor || _clipboardGetChatDraft(target) !== "" || _clipboardIsPrivateChatAudience(audience) || JSON.stringify(_clipboardGetChatAudience()) !== originalMode || !_clipboardCanUseChatMedia() || !_clipboardHasCoreFileUploadPermissions() || publicLinkAction(imageInput) !== decision) throw linkOnly();
        };
        target.addEventListener("input", onInput);
        try {
          if (decision === "link") throw linkOnly();
          check();
          if (decision === "ask") {
            let closed;
            const confirmed = await foundry.applications.api.DialogV2.confirm({
              render: (_event, dialog) => {
                closed = new Promise((resolve) => dialog.addEventListener("close", resolve, { once: true }));
              },
              window: { title: "Check this public link?" },
              content: `<p>Contact <strong>${new URL(imageInput.url).hostname}</strong> and post the file if it is an image or video?</p>`,
              yes: { label: "Check and post" },
              no: { label: "Keep link", default: true },
              rejectClose: false
            });
            await closed;
            if (owner.activeElement === owner.body && target.isConnected && !edited) target.focus({ preventScroll: true });
            if (confirmed !== true) throw linkOnly();
            check();
          }
          return await action({ ...imageInput, checkPage: decision !== "file", check, signal: controller.signal });
        } catch (error) {
          if (!/^https?:/i.test(imageInput.url)) throw error;
          const current = _clipboardResolveChatComposer(target);
          const unchanged = !edited && target.isConnected && target.ownerDocument === owner && current.container === composer.container && current.editor === composer.editor && owner.activeElement === target && owner.hasFocus() && (target.value ?? target.innerHTML) === original && !target.closest("[readonly], :disabled, [hidden], [inert], [contenteditable=false]");
          if (unchanged && _clipboardInsertTextAtTarget(target, imageInput.text || imageInput.url)) {
            require_reaction_preview().offerReactionPreview(target, imageInput.url, audience);
            _clipboardLog("info", "Inserted the original URL into chat after media handling failed", {
              imageInput: _clipboardDescribeImageInput(imageInput),
              error: _clipboardSerializeError(error)
            });
          } else {
            offerChatLink(owner.defaultView?.closed ? document : owner, imageInput.url);
          }
          if (error?.clipboardBudget || !error?.clipboardDownloadFailure && !error?.clipboardBlockedDirectMediaUrl) throw error;
          return false;
        } finally {
          target.removeEventListener("input", onInput);
        }
      }
      module.exports = {
        _clipboardChooseChatFile,
        _clipboardToggleChatDropTarget,
        _clipboardOnChatDragOver,
        _clipboardOnChatDragLeave,
        _clipboardOnChatDrop,
        _clipboardAttachChatUploadButton,
        _clipboardBindChatRoot,
        _clipboardOnRenderChatInput,
        _clipboardHandleChatImageInputWithTextFallback,
        _clipboardWithChatUrlFallback
      };
    }
  });

  // src/integrations/systems/structured.js
  var require_structured = __commonJS({
    "src/integrations/systems/structured.js"(exports, module) {
      var { checkBatch, bounded } = require_budgets();
      var { readBytes } = require_media_response();
      var { _clipboardReadDataTransferText: read } = require_transfer_text();
      var { _clipboardEscapeHtml } = require_text();
      var { withDialogFocus } = require_dialog_focus();
      var maxBytes = 2 * 1024 * 1024;
      var maxText = 65536;
      var unsafeKeys = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
      function safeTree(value, depth = 0) {
        if (depth > 48) return false;
        if (!value || typeof value !== "object") return typeof value !== "number" || Number.isFinite(value);
        return Object.keys(value).every((key) => !unsafeKeys.has(key) && safeTree(value[key], depth + 1));
      }
      function parseJson(text) {
        if (typeof text !== "string" || !text.length || text.length > maxBytes || new Blob([text]).size > maxBytes) return null;
        try {
          const data = JSON.parse(text.replace(/^\uFEFF/, ""));
          return data && typeof data === "object" && !data._stats?.exportSource && safeTree(data) ? data : null;
        } catch {
          return null;
        }
      }
      function isJsonFile(file) {
        return file?.size > 0 && file.size <= maxBytes && /\.json$/i.test(file.name) && ["", "application/json", "text/plain"].includes(file.type);
      }
      async function readJson(file) {
        if (!isJsonFile(file) || typeof file.slice !== "function") return null;
        checkBatch([file]);
        const bytes = await bounded(() => readBytes(file));
        if (bytes.length !== file.size || bytes.length > maxBytes) return null;
        return parseJson(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      }
      function systemInput(transfer, files, allowFile, text = read(transfer, "text/plain", null)) {
        if (text === null || read(transfer, "text/html", null) !== "" || read(transfer, "text/uri-list", null) !== "") return;
        if (files.length || transfer?.types?.includes("Files")) {
          if (allowFile && !text && files.length === 1 && isJsonFile(files[0])) return { kind: "json", files };
          return;
        }
        if (!text || text.length > maxText || !text.trim() || /(?:https?:\/\/|<[^>]+>)/i.test(text)) return;
        if (/^\s*[[{]/.test(text)) {
          if (parseJson(text)) return { kind: "json", text };
          return;
        }
        return { kind: "text", text };
      }
      function offer(view, { id, label, priority = 50, allow, map, preview, apply }) {
        if (!allow(view)) return [];
        const file = view.files.length === 1 && view.kind === "json";
        if (view.files.length && !file) return [];
        const model = file ? null : map(view.kind === "json" ? parseJson(view.text) : view.text, view);
        if (!file && model == null) return [];
        return [{
          id,
          label: file ? "Review JSON for this destination" : label,
          priority,
          icon: "fa-solid fa-paste",
          async execute(ctx) {
            const current = (importerRoot) => ctx.isCurrent(importerRoot) && allow(view);
            if (!current()) return false;
            let value = model;
            if (file) {
              try {
                const input = await readJson(ctx.files[0]);
                if (!current()) return false;
                value = input == null ? null : map(input, view);
              } catch {
                value = null;
              }
              if (value == null) {
                ui.notifications.warn("This JSON file cannot be used here. Check the format and destination.");
                return false;
              }
            }
            const summary = preview(value, view);
            if (typeof summary !== "string" || !summary.trim() || !current()) return false;
            const confirmed = await withDialogFocus((render) => foundry.applications.api.DialogV2.confirm({
              render,
              window: { title: label },
              content: "<pre>" + _clipboardEscapeHtml(summary) + "</pre>",
              defaultYes: false,
              rejectClose: false
            }), view.activeElement);
            if (confirmed !== true || !current()) return false;
            return apply(value, ctx, current);
          }
        }];
      }
      module.exports = { offer, parseJson, systemInput };
    }
  });

  // src/paste/pipeline.js
  var require_pipeline = __commonJS({
    "src/paste/pipeline.js"(exports, module) {
      var { registry, coreAction } = require_integrations();
      var { withDialogFocus } = require_dialog_focus();
      var { warn } = require_registry();
      var { systemInput } = require_structured();
      var { gestureUploads } = require_gesture_uploads();
      var { collectCreatedDocuments } = require_created_documents();
      var { _clipboardExecutePasteWorkflow, _clipboardHasPasteConflict, _clipboardTokenizerOpen } = require_workflow_runner();
      var {
        _clipboardResolvePasteContext,
        _clipboardCanHandleCanvasGesture,
        _clipboardGetControlledPlaceables,
        _clipboardIsCurrentCanvasContext,
        _clipboardIsMouseWithinCanvas
      } = require_context();
      var { _clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText } = require_settings();
      var { explainPasteRule, pasteTarget, readPasteRules } = require_paste_rules();
      var { _clipboardHasCoreFileUploadPermissions } = require_permissions();
      var {
        _clipboardCheckTextDestination,
        _clipboardRequireJournalCreation,
        _clipboardRequireNoteCreation,
        _clipboardJournalSelectionGuard
      } = require_journal_targets();
      var { compatible } = require_file_choice();
      var { _clipboardVisualKind } = require_scene_tools();
      var {
        checkHandoutTarget,
        _clipboardGetControlledSceneNoteDocuments,
        _clipboardGetEligiblePdfSceneNoteDocuments,
        _clipboardCanPastePdfToCanvasContext
      } = require_pdf_workflows();
      var { _clipboardGetTransferFile, _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardEscapeHtml } = require_text();
      var { _clipboardCanStartCanvasMedia } = require_canvas_media();
      var { _clipboardCanPasteAudioToCanvasContext } = require_audio_workflows();
      function coreLabel(kind, context) {
        if (kind === "audio") return "Place or replace ambient sound";
        if (kind === "pdf") return "Add PDF handout";
        if (["text", "json", "html"].includes(kind)) return "Paste as Journal text";
        return context.replacementTarget ? "Replace selected " + context.replacementTarget.documentName + " artwork" : "Create " + context.createDocumentName;
      }
      function snapshot(event, owner, context, kind, files, modifiers, text) {
        const { target: activeElement, app: activeWindow = null, doc: activeDocument = null } = owner;
        const board = owner.isCanvasTarget;
        const metadata = Object.freeze({
          target: board ? "canvas" : owner.directory ? "directory" : "sheet",
          kind,
          activeElement,
          activeWindow,
          activeDocument,
          modifiers: Object.freeze({
            shift: Boolean(modifiers.shiftKey),
            alt: Boolean(modifiers.altKey),
            ctrlOrMeta: Boolean(modifiers.ctrlKey || modifiers.metaKey)
          }),
          files: Object.freeze(files.map((file) => Object.freeze({
            size: file.size,
            type: file.type,
            extension: file.name?.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase()
          }))),
          scene: board ? canvas.scene : null,
          level: board ? canvas.level ?? null : null,
          canvasCoords: board && _clipboardIsMouseWithinCanvas(context.mousePos) ? Object.freeze({ ...context.mousePos }) : null,
          controlledTokens: Object.freeze(board ? _clipboardGetControlledPlaceables(canvas.tokens) : []),
          controlledTiles: Object.freeze(board ? _clipboardGetControlledPlaceables(canvas.tiles) : [])
        });
        const transfer = event.clipboardData || event.dataTransfer;
        let surface = owner.surface;
        if (board && ["text", "json"].includes(kind) && !context.replacementTarget && !metadata.controlledTokens.length && !metadata.controlledTiles.length && !_clipboardGetControlledSceneNoteDocuments().length && systemInput(transfer, transferFiles(transfer), false, text)?.kind === kind) surface = "empty";
        const internal = Object.freeze({
          ...metadata,
          rawEvent: event,
          files: Object.freeze(files),
          surface,
          receiverId: owner.receiverId,
          folder: owner.folder,
          text: (text === void 0 ? _clipboardReadDataTransferText(transfer, "text/plain") : text) || null,
          html: surface ? null : _clipboardReadDataTransferText(transfer, "text/html") || null
        });
        return { metadata, internal };
      }
      function journalGuard(context, pdf) {
        if (pdf) {
          const notes = _clipboardGetControlledSceneNoteDocuments();
          if (notes.length) return _clipboardJournalSelectionGuard(notes, (note) => _clipboardGetEligiblePdfSceneNoteDocuments([note]));
        }
        const selected = context.replacementTarget;
        if (selected) {
          const docs = selected.selectedDocuments ?? selected.documents;
          if (!docs.length || docs.length !== selected.requestedCount) return null;
          return _clipboardJournalSelectionGuard(docs, pdf ? checkHandoutTarget : _clipboardCheckTextDestination);
        }
        return () => {
          _clipboardRequireJournalCreation();
          _clipboardRequireNoteCreation();
        };
      }
      function eligible(owner, context, kind, checkJournal, drop) {
        const text = ["text", "html", "json"].includes(kind);
        const ruleKind = text ? "text" : kind;
        const rule = kind === "uvtt" ? drop ? "normal" : readPasteRules().canvas : explainPasteRule(pasteTarget(owner, context, ruleKind), ruleKind).action;
        if (rule === "native" || context?.pasteAction && rule !== context.pasteAction) return false;
        const journal = text || kind === "pdf";
        if (journal ? !_clipboardCanUseCanvasText() : !_clipboardCanUseCanvasMedia()) return false;
        if (!text && !_clipboardHasCoreFileUploadPermissions()) return false;
        if (owner.app) {
          const { app, doc } = owner;
          return app.rendered !== false && app.isEditable !== false && !app.isView && !doc.compendium?.locked && !doc.pack?.locked && !doc.locked && doc.isOwner && doc.canUserModify?.(game.user, "update") === true;
        }
        if (!_clipboardIsCurrentCanvasContext(context, { kind })) return false;
        if (kind === "uvtt") return CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) === true;
        if (kind === "audio") return _clipboardCanPasteAudioToCanvasContext(context);
        if (journal) {
          if (kind === "pdf" && !_clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments())) return false;
          if (!checkJournal) return false;
          checkJournal();
          return true;
        }
        return _clipboardCanStartCanvasMedia(context, kind);
      }
      async function choose(actions, element) {
        actions.sort((a, b) => b.priority - a.priority || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        const winner = actions.find((action) => action.exclusive);
        if (winner || actions.length === 1 && !actions[0].confirmChoice) return winner || actions[0];
        const Dialog = foundry.applications.api?.DialogV2;
        if (!Dialog?.wait) return null;
        try {
          const buttons = actions.map(({ id, label, icon }) => ({
            action: id,
            label: _clipboardEscapeHtml(label),
            icon,
            callback: () => id
          }));
          const selected = await withDialogFocus((render) => Dialog.wait({
            render,
            window: { title: "Paste As\u2026", icon: "fa-solid fa-paste" },
            classes: ["foundry-paste-eater-chooser"],
            content: "<p>Choose how to use this paste.</p>",
            buttons: [...buttons, { action: "cancel", label: "Cancel", default: true, callback: () => null }],
            rejectClose: false
          }), element);
          return actions.find((action) => action.id === selected) || null;
        } catch {
          ui.notifications.warn("Could not open the paste chooser. Paste cancelled.");
          return null;
        }
      }
      async function executeAdapter(action, plan) {
        const { entry } = action;
        const { metadata, internal, current } = plan;
        const structured = entry.builtIn && entry.identity.systems.length > 0 && ["text", "json"].includes(metadata.kind);
        const valid = (importer) => registry.active(entry) && current(structured ? importer : void 0) && (!action.isCurrent || action.isCurrent() === true);
        const uploads = gestureUploads(internal.files, entry.subfolders, valid);
        try {
          if (!valid()) return false;
          const ctx = Object.freeze({
            ...metadata,
            files: internal.files,
            text: internal.files.length ? null : internal.text,
            html: internal.files.length ? null : internal.html,
            ...entry.builtIn && !structured && { rawEvent: internal.rawEvent },
            ...structured ? { surface: internal.surface, folder: internal.folder ?? null, html: null } : { ensureUploaded: entry.builtIn ? uploads.ensureUploaded : (file, route) => uploads.ensureUploaded(file, route) },
            isCurrent: valid
          });
          uploads.start();
          const { documents, result } = await collectCreatedDocuments(() => action.execute(ctx));
          await uploads.decorate();
          await registry.notifyDocumentsCreated(documents, metadata, entry, ctx);
          return result !== false && result !== null;
        } catch {
          warn(entry, "execute");
          ui.notifications.error("The chosen paste action failed. Check the target and permissions before retrying.");
          return false;
        } finally {
          await uploads.close();
        }
      }
      function targetCheck(owner, context, kind, drop = false, systemOnly = false) {
        const user = game.user;
        const { id, version } = game.system || {};
        const scene = globalThis.canvas?.scene;
        const level = globalThis.canvas?.level;
        const element = owner.target;
        const originalDocument = element.ownerDocument;
        let checkJournal;
        return (importer) => {
          try {
            if (game.user !== user || game.system?.id !== id || game.system?.version !== version || element.ownerDocument !== originalDocument || _clipboardTokenizerOpen()) return false;
            const live = require_paste_events()._clipboardResolvePasteTarget({ target: element }, importer);
            if (owner.surface) return live === owner && globalThis.canvas?.scene === scene && globalThis.canvas?.level === level;
            if (live?.target !== element || live.app !== owner.app || live.doc !== owner.doc || live.isCanvasTarget !== owner.isCanvasTarget) return false;
            if (owner.isCanvasTarget && ["text", "html", "json", "pdf"].includes(kind)) {
              checkJournal ??= systemOnly ? () => {
              } : journalGuard(context, kind === "pdf");
            }
            return eligible(owner, context, kind, checkJournal, drop);
          } catch {
            return false;
          }
        };
      }
      function planCanvasFiles(event, owner, context, choices, modifiers) {
        if (registry.inspecting || event.cancelable === false) return null;
        const groups = /* @__PURE__ */ new Map();
        for (const choice of choices) {
          if (!registry.entries.size && choice.kind !== "pdf") continue;
          if (!compatible(choice, { owner, context })) continue;
          const kind = choice.kind === "media" ? _clipboardVisualKind(choice.input) : choice.kind;
          if (!groups.has(kind)) groups.set(kind, []);
          groups.get(kind).push(choice.input.blob);
        }
        const plans = /* @__PURE__ */ new Map();
        for (const [kind, files] of groups) {
          const current = targetCheck(owner, context, kind);
          plans.set(kind, { current });
          if (!current() || !registry.entries.size) continue;
          const { metadata, internal } = snapshot(event, owner, context, kind, files, modifiers);
          const entries = registry.checkVetoes(metadata, internal);
          if (!entries) return null;
          plans.set(kind, { current, metadata, internal, entries });
        }
        return async (choice, runCore) => {
          const { input } = choice;
          const kind = choice.kind === "media" ? _clipboardVisualKind(input) : choice.kind;
          const plan = plans.get(kind);
          if (!plan) return runCore();
          const { current, entries } = plan;
          if (!current()) return false;
          if (!entries?.length) return runCore();
          const index = plan.internal.files.indexOf(input.blob);
          if (index < 0) return false;
          const metadata = Object.freeze({ ...plan.metadata, files: Object.freeze([plan.metadata.files[index]]) });
          const internal = Object.freeze({ ...plan.internal, files: Object.freeze([input.blob]), text: null, html: null });
          const actions = registry.resolve(entries.filter(({ entry }) => entry.builtIn && !entry.identity.systems.length).map(({ entry }) => ({ entry, view: internal })));
          if (!actions.length) return runCore();
          const core = coreAction("canvas", kind, coreLabel(kind, context), runCore);
          const action = await choose([...actions, core], owner.target);
          if (action === core) return current() && runCore();
          return action ? executeAdapter(action, { current, metadata, internal }) : false;
        };
      }
      function dispatchPaste(event, owner, context, kind, input, workflow, modifiers) {
        if (event.defaultPrevented || event.cancelable === false || registry.inspecting || _clipboardHasPasteConflict({ respectCopiedObjects: owner.isCanvasTarget === true })) return;
        let text = owner.surface ? input.text ?? null : void 0;
        if (!owner.surface && kind === "text" && registry.entries.size && !input.url) {
          text = _clipboardReadDataTransferText(event.clipboardData, "text/plain");
          if (!text && _clipboardReadDataTransferText(event.clipboardData, "text/html")) kind = "html";
          else if (text.length <= 65536 && /^\s*[[{]/.test(text)) {
            try {
              JSON.parse(text);
              kind = "json";
            } catch {
            }
          }
        }
        const element = owner.target;
        const current = targetCheck(owner, context, kind, event.type === "drop");
        const core = workflow && coreAction("canvas", kind, coreLabel(kind, context), workflow);
        let plan;
        let candidates = [];
        let includeCore = Boolean(core);
        if (registry.entries.size && !input.url) {
          const files = input.files || (input.blob ? [input.blob] : []);
          const eligibleForCore = current();
          const alternate = !eligibleForCore && owner.isCanvasTarget && ["text", "json"].includes(kind) && !context.replacementTarget && targetCheck(owner, context, kind, false, true);
          if (eligibleForCore || alternate && alternate()) {
            plan = { ...snapshot(event, owner, context, kind, files, modifiers, text), current: alternate || current };
            candidates = registry.inspect(plan.metadata, plan.internal, { systemsOnly: Boolean(owner.surface || alternate) });
            if (!candidates) return;
            if (alternate && candidates.length) includeCore = false;
          }
        }
        if (includeCore) candidates.push(core);
        if (!candidates.length) return;
        event.preventDefault();
        event.stopPropagation();
        return _clipboardExecutePasteWorkflow(async () => {
          const action = candidates.length === 1 && !candidates[0].confirmChoice ? candidates[0] : await choose(candidates, element);
          if (!action) return false;
          if (action !== core) return executeAdapter(action, plan);
          if (candidates.length > 1 && !current()) return false;
          if (!registry.entries.size) return workflow();
          const docs = await core.execute();
          await registry.notifyDocumentsCreated(docs, { target: "canvas", kind: core.kind });
          return core.result;
        }, { respectCopiedObjects: false });
      }
      function transferFiles(data) {
        const items = Array.from(data?.items || []).filter((item) => item.kind === "file");
        const files = Array.from(data?.files || []);
        return items.length > files.length ? items.map(_clipboardGetTransferFile) : files;
      }
      function systemPaste(event, owner, modifiers) {
        const data = event.clipboardData;
        const input = systemInput(data, transferFiles(data), owner.surface !== "editor");
        if (input) return dispatchPaste(event, owner, null, input.kind, input, null, modifiers);
      }
      function sheetPaste(event, owner, modifiers) {
        const { documentFile } = require_document_files();
        const data = event.clipboardData;
        if (["text/plain", "text/html", "text/uri-list"].some((type) => _clipboardReadDataTransferText(data, type, null) !== "")) return;
        const files = transferFiles(data);
        const kind = files[0] && documentFile(files[0])?.kind;
        if (!kind || files.some((file) => !file || documentFile(file)?.kind !== kind)) return;
        return dispatchPaste(event, owner, null, kind, { files }, null, modifiers);
      }
      function mapFiles(data) {
        const files = transferFiles(data);
        return files.length && files.every((file) => file?.size && /\.(dd2vtt|df2vtt|uvtt)$/i.test(file.name)) ? files : null;
      }
      function onMapDrag(event) {
        if (event.defaultPrevented || !registry.entries.size || !game.user || game.ready === false || event.target !== document.getElementById("board")) return;
        const data = event.dataTransfer;
        const root = document.querySelector(".game");
        if (!root || document.activeElement !== root || document.querySelector('dialog[open], [aria-modal="true"]') || !data?.types?.includes("Files") || Array.from(data.types).some((t) => t !== "Files") || !_clipboardCanHandleCanvasGesture() || !CONFIG.Scene?.documentClass?.canUserCreate?.(game.user) || !_clipboardCanUseCanvasMedia() || !_clipboardHasCoreFileUploadPermissions() || _clipboardHasPasteConflict() || !registry.scoped({ target: "canvas", kind: "uvtt" }).length) return;
        const files = mapFiles(data);
        if (event.type === "dragover") {
          if (files || !data.files?.length) event.preventDefault();
          return;
        }
        if (!files || !require_budgets().allowTransfer(data)) return;
        return dispatchPaste(event, { target: root, isCanvasTarget: true }, _clipboardResolvePasteContext(), "uvtt", { files }, null, event);
      }
      module.exports = { dispatchPaste, planCanvasFiles, sheetPaste, systemPaste, mapFiles, onMapDrag };
    }
  });

  // src/storage/picker-files.js
  var require_picker_files = __commonJS({
    "src/storage/picker-files.js"(exports, module) {
      var {
        _clipboardGetFilenameExtension,
        _clipboardGetFileExtension,
        _clipboardNormalizeMimeType
      } = require_media();
      var { readBytes, rejectedAttachment, verifyLocalFile } = require_media_response();
      var { bounded, check, checkBatch, checkOutput, limits } = require_budgets();
      var { prepareVisualFile } = require_svg2();
      var { artifactKind, markDerivative } = require_artifacts();
      function pickerKind(file, picker) {
        if (!file?.size || /[\\/:?#\p{Cc}]/u.test(file.name || "")) return null;
        const ext = _clipboardGetFilenameExtension(file.name) || _clipboardGetFileExtension(file);
        const categories = CONST.FILE_CATEGORIES;
        if (!categories || !Object.hasOwn(CONST.UPLOADABLE_FILE_EXTENSIONS || {}, ext) || !picker.extensions.includes("." + ext)) return null;
        const has = (key) => Object.hasOwn(categories[key] || {}, ext);
        const type = picker.type;
        if (has("IMAGE") && ["any", "image", "imagevideo", "texture"].includes(type)) return "media";
        if (has("AUDIO") && (type === "audio" || type === "any" && (!has("VIDEO") || file.type.startsWith("audio/")))) return "audio";
        if (has("VIDEO") && ["any", "video", "imagevideo", "texture"].includes(type)) return "media";
        if (has("TEXT") && ext === "pdf" && ["text", "any"].includes(type)) return "PDF";
        if (type === "texture" && has("TEXTURE") && ["basis", "ktx2"].includes(ext)) return "texture";
        if (type === "text" && has("TEXT") && ["csv", "tsv", "txt", "md", "json", "xml"].includes(ext)) return "text";
        if (type === "graphics" && has("GRAPHICS") && ["glb", "obj"].includes(ext)) return "graphics";
        if (type === "font" && has("FONT") && ["otf", "ttf", "woff", "woff2"].includes(ext)) return "font";
        return null;
      }
      function checkGlb(bytes) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
        const uint = (offset) => view.getUint32(offset, true);
        const end = 20 + uint(12);
        if (uint(0) !== 1179937895 || uint(4) !== 2 || uint(8) !== bytes.length || uint(16) !== 1313821514 || end > bytes.length || end % 4) throw rejectedAttachment();
        const model = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(20, end)));
        const bin = end < bytes.length ? uint(end) : 0;
        if (model.asset?.version !== "2.0" || model.extensionsUsed?.length || end !== bytes.length && (end + 8 + bin !== bytes.length || uint(end + 4) !== 5130562 || bin % 4) || (model.buffers || []).length > 1 || (model.buffers || []).some((buffer) => buffer.uri != null || !(buffer.byteLength > 0 && buffer.byteLength <= bin)) || (model.images || []).some((image) => image.uri != null || !model.bufferViews?.[image.bufferView])) {
          throw rejectedAttachment();
        }
      }
      async function validateSpecialist(file, kind, ext) {
        const mime = _clipboardNormalizeMimeType(file.type);
        const expected = CONST.FILE_CATEGORIES[kind.toUpperCase()][ext];
        const aliases = kind === "text" ? ["text/plain", ...ext === "xml" ? ["text/xml"] : []] : [];
        if (!["", "application/octet-stream", expected, ...aliases].includes(mime)) throw rejectedAttachment();
        const cap = Math.min(32 * 1024 * 1024, limits().memory);
        check(file.size * (kind === "font" ? 2 : 4), cap, "picker validation memory");
        const bytes = await readBytes(file);
        if (kind === "font") {
          const magic = { otf: "OTTO", ttf: "\0\0\0", woff: "wOFF", woff2: "wOF2" };
          if (String.fromCharCode(...bytes.subarray(0, 4)) !== magic[ext]) throw rejectedAttachment();
          if (ext.startsWith("woff")) {
            const view = new DataView(bytes.buffer);
            if (view.getUint32(8) !== bytes.length) throw rejectedAttachment();
            check(view.getUint32(16), cap, "expanded font bytes");
          }
          await new FontFace("PasteEaterValidation", bytes).load();
        } else if (ext === "glb") checkGlb(bytes);
        else {
          const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
          if (!text.trim() || /[\p{Cc}]/u.test(text.replace(/[\t\r\n]/g, "")) || /<\s*(?:!doctype|html|script|svg|iframe|\?xml-stylesheet)\b/i.test(text)) throw rejectedAttachment();
          if (ext === "json") JSON.parse(text);
          if (ext === "xml" && new DOMParser().parseFromString(text, "application/xml").querySelector("parsererror")) {
            throw rejectedAttachment();
          }
          if (ext === "obj" && (!/^v\s+[-+.\d]/m.test(text) || !/^f\s+\d/m.test(text) || /^\s*(?:mtllib|call|csh|maplib)\b/im.test(text))) throw rejectedAttachment();
        }
        return new File([file], file.name, { type: expected });
      }
      async function preparePickerFile(file, kind, destination) {
        checkBatch([file]);
        let output;
        if (kind === "media") {
          output = await prepareVisualFile(file);
          if (!output) return null;
        } else if (["texture", "audio", "PDF"].includes(kind)) output = await verifyLocalFile(file, kind);
        else output = await bounded(() => validateSpecialist(file, kind, _clipboardGetFilenameExtension(file.name)));
        if (destination) {
          output = await require_upload_policy().prepareUpload(
            output,
            destination,
            { field: "picker", original: file, family: kind === "media" ? void 0 : kind.toLowerCase() }
          );
        }
        if (kind === "media") output = await require_upload_policy().finalUploadBlob(output);
        checkOutput(output);
        const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, "0")).join("");
        const selected = new File([output], "paste-" + id + "." + _clipboardGetFileExtension(output), { type: output.type });
        return artifactKind(output) === "derivative" ? markDerivative(selected) : selected;
      }
      module.exports = { pickerKind, preparePickerFile };
    }
  });

  // src/ui/file-picker.js
  var require_file_picker = __commonJS({
    "src/ui/file-picker.js"(exports, module) {
      var { CLIPBOARD_IMAGE_FILE_PICKER: Picker } = require_constants();
      var { _clipboardGetTransferFile } = require_transfer_text();
      var { _clipboardHasCoreFileUploadPermissions } = require_permissions();
      var { pickerKind, preparePickerFile } = require_picker_files();
      var { artifactKind, writeArtifact } = require_artifacts();
      var { chooseOneFile } = require_file_choice();
      var { _clipboardHasPasteConflict, _clipboardExecutePasteWorkflow } = require_workflow_runner();
      var { explainPasteRule } = require_paste_rules();
      var { _clipboardGetMediaKind } = require_media();
      var grids = /* @__PURE__ */ new WeakMap();
      function directory(app) {
        if (!app?.rendered || !app.canUpload || app.options?.allowUpload === false || app.type === "folder" || !_clipboardHasCoreFileUploadPermissions() || !Array.isArray(app.extensions)) return null;
        const form = app.element?.elements;
        const source = app.activeSource;
        const bucket = app.source?.bucket || "";
        if (!["data", "s3"].includes(source) || typeof app.target !== "string" || source === "s3" && (!bucket || form?.bucket?.value !== bucket) || !form?.upload || form.upload.disabled || !form.file || app.result?.target !== app.target) return null;
        let target;
        try {
          target = decodeURIComponent(app.target);
        } catch {
          return null;
        }
        if (target !== form.target?.value || !target && source === "data" || /(^|\/)\.{1,2}(\/|$)|[\\:\p{Cc}]|%[0-9a-f]{2}/iu.test(target)) return null;
        return { source, bucket, target };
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
        const { type, result } = app;
        const current = () => {
          const next = directory(app);
          return grid.isConnected && app.element.contains(grid) && app.result === result && app.type === type && next?.source === location.source && next.target === location.target && next.bucket === location.bucket && app.element.elements.file.value === selection;
        };
        return { app, grid, location, current };
      }
      function pastePickerFile(event, { app, grid, location, current }) {
        const options = { respectCopiedObjects: false };
        if (_clipboardHasPasteConflict(options)) return;
        const transfer = event.clipboardData;
        const files = Array.from(transfer?.files || []);
        const items = Array.from(transfer?.items || []).filter((item) => item.kind === "file");
        for (const item of items.slice(files.length)) files.push(_clipboardGetTransferFile(item));
        if (!files.length) return;
        const choices = files.map((blob) => {
          const kind = pickerKind(blob, app);
          const media = kind === "media" ? _clipboardGetMediaKind({ blob, filename: blob.name }) : kind?.toLowerCase();
          return { input: { blob }, kind, native: explainPasteRule("picker", media).action === "native" };
        });
        if (choices.every((choice) => choice.native)) return;
        event.preventDefault();
        event.stopPropagation();
        return _clipboardExecutePasteWorkflow(async () => {
          let moved = false;
          const invalidate = () => {
            moved = true;
          };
          const form = app.element;
          form.addEventListener("click", invalidate, true);
          form.addEventListener("input", invalidate, true);
          let uploaded = false;
          try {
            const choice = await chooseOneFile(choices, choices.filter((c) => c.kind && !c.native), grid.ownerDocument);
            if (!choice || moved || !current()) return false;
            const file = await preparePickerFile(choice.input.blob, choice.kind, location);
            if (!file || moved || !current() || pickerKind(file, app) !== choice.kind) return false;
            const { source, target, bucket } = location;
            const response = await writeArtifact(
              file,
              location,
              artifactKind(file),
              () => Picker.upload(source, target, file, bucket ? { bucket } : {}, { notify: false })
            );
            if (!response?.path || response.error) throw new Error();
            uploaded = true;
            if (moved || !current()) {
              ui.notifications.warn("File uploaded to the original folder. Reopen that folder to select it.");
              return false;
            }
            app.request = response.path;
            await app.browse(target);
            const row = Array.from(app.element.querySelectorAll("[data-file]")).find((node) => node.dataset.path === response.path);
            row?.classList.add("picked");
            return true;
          } catch (error) {
            if (error?.clipboardBudget) throw error;
            ui.notifications.warn(uploaded ? "File uploaded. Reopen the original folder to select it." : "Could not upload this file. Check the folder, file contents, picker type and permissions.");
            return false;
          } finally {
            form.removeEventListener("click", invalidate, true);
            form.removeEventListener("input", invalidate, true);
          }
        }, options);
      }
      module.exports = { bindFilePicker, resolveFilePicker, pastePickerFile };
    }
  });

  // src/ui/scene-links.js
  var require_scene_links = __commonJS({
    "src/ui/scene-links.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { openDraft } = require_document_draft();
      var { uploadDocumentFile } = require_document_files();
      var { _clipboardCreateTextPageData } = require_text();
      function available(field) {
        return field?.isConnected && !field.closest("[hidden], [inert], :disabled, [readonly]") && field.checkVisibility?.({ visibilityProperty: true }) !== false;
      }
      function selectCreated(field, record) {
        const owner = field.ownerDocument;
        if (!Array.from(field.options).some((option) => option.value === record.id)) {
          field.add(new owner.defaultView.Option(record.name, record.id));
        }
        field.value = record.id;
        for (const type of ["input", "change"]) field.dispatchEvent(new owner.defaultView.Event(type, { bubbles: true }));
      }
      function addSceneLink({ app, doc, rule, field, name }, writable) {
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
          const current = () => game.user.isGM && writable(app, doc) && !doc.pack && (!audio || !doc.active) && game.scenes.get(doc.id) === doc && doc._stats?.modifiedTime === modified && app.form.elements[rule.parent] === parentField && app.form.elements[name] === field && available(parentField) && available(field) && parentField.value === parentId && field.value === childId && (!childId || child && parent[children].get(childId) === child) && (parentId ? parent && parent === collection.get(parentId) && !parent.pack && parent.isOwner && parent.name === parentName && parent.canUserModify(game.user, "update", {}) && JSON.stringify(parent.ownership) === sharing : cls.canUserCreate(game.user));
          const label = audio ? "track" : "page";
          const where = parent ? "In \u201C" + parentName + "\u201D, with its existing permissions." : "Also create a " + (audio ? "Playlist" : "Journal") + " of the same name, initially for GMs.";
          openDraft(button, {
            title,
            name: doc.name + (audio ? " music" : " briefing"),
            action: "Create " + label + " and select",
            kinds: audio ? ["audio"] : ["text", "pdf"],
            current,
            destination: where + " Creates the " + label + " immediately. Storage access is separate. Save \u201C" + doc.name + "\u201D to keep the link. To reuse an existing " + label + ", use Paste reference instead.",
            textWarning: (text) => /^(?:@UUID\[|(?:Compendium|JournalEntry|Playlist)\.|\.[\w-]+$|\{.*"uuid")/.test(text.trim()) ? "Use Paste reference beside the selector for an existing document." : "",
            async save({ file, text, name: name2 }, valid) {
              if (!valid() || (audio ? file?.kind !== "audio" : file && file.kind !== "pdf")) return false;
              const src = file && await uploadDocumentFile(file, valid, audio ? "audio" : "handout");
              if (file && !src || !valid()) return false;
              const data = audio ? { name: name2, path: src, playing: false } : file ? { name: name2, type: "pdf", src } : _clipboardCreateTextPageData(text, name2);
              let created, linked = parent;
              if (parent) {
                [created] = await parent.createEmbeddedDocuments(rule.type, [data]);
              } else {
                linked = await cls.create({ name: name2, ownership: { default: 0 }, [children]: [data] }, { renderSheet: false });
                created = linked?.[children].contents[0];
              }
              if (!created?.id || !valid() || collection.get(linked.id) !== linked || linked[children].get(created.id) !== created) return false;
              recordCreated(parent ? created : [linked, created]);
              if (!parent) selectCreated(parentField, linked);
              selectCreated(field, created);
              return true;
            }
          });
        });
      }
      module.exports = { addSceneLink };
    }
  });

  // src/ui/document-references.js
  var require_document_references = __commonJS({
    "src/ui/document-references.js"(exports, module) {
      var { _clipboardReadDataTransferText: read, _clipboardParseClipboardHtml } = require_transfer_text();
      var { _clipboardHasPasteConflict, _clipboardExecutePasteWorkflow } = require_workflow_runner();
      var fields = {
        Scene: {
          journal: { type: "JournalEntry" },
          journalEntryPage: { type: "JournalEntryPage", parent: "journal" },
          playlist: { type: "Playlist" },
          playlistSound: { type: "PlaylistSound", parent: "playlist" }
        },
        Note: {
          entryId: { type: "JournalEntry" },
          pageId: { type: "JournalEntryPage", parent: "entryId" }
        },
        User: { character: { type: "Actor" } },
        TableResult: { documentUuid: { single: true } },
        RegionBehavior: {
          "system.destinations": { type: "Region", behavior: "teleportToken", single: false },
          "system.effects": { type: "ActiveEffect", behavior: "applyActiveEffect", single: false },
          "system.uuid": { type: "Macro", behavior: "executeMacro", single: true }
        }
      };
      var selectors = /* @__PURE__ */ new WeakMap();
      function registerDocumentSelectors() {
        for (const type of Object.keys(fields)) Hooks.on("render" + type + "Config", bindSelectors);
      }
      function writable(app, doc) {
        const sheet = foundry.applications.sheets?.[doc?.documentName + "Config"];
        return sheet && app instanceof sheet && app.rendered && !app.options?.form?.submitOnChange && doc === app.document && doc.id && (!doc.pack || game.packs.get(doc.pack)?.locked === false) && app.isEditable && (!doc.collection?.get || doc.collection.get(doc.id) === doc) && doc.canUserModify?.(game.user, "update", {});
      }
      function bindSelectors(app) {
        const doc = app.document;
        if (!writable(app, doc)) return;
        for (const [name, rule] of Object.entries(fields[doc.documentName])) {
          const tagged = rule.single !== void 0;
          const tag = tagged ? "document-tags" : "select";
          const field = app.element.querySelector(tag + '[name="' + name + '"]');
          if (!field || field.disabled || rule.behavior && rule.behavior !== doc.type) continue;
          const binding = { app, doc, field, rule, name };
          if (tagged) {
            const input = field.querySelector("input[type=text]");
            if (input) selectors.set(input, binding);
            continue;
          }
          if (selectors.has(field)) continue;
          const owner = field.ownerDocument;
          const button = owner.createElement("button");
          button.type = "button";
          button.className = "icon fa-solid fa-clipboard";
          button.title = "Paste reference for " + rule.type.replace(/([a-z])([A-Z])/g, "$1 $2");
          button.setAttribute("aria-label", button.title);
          button.dataset.pasteReference = name;
          const box = owner.createElement("input");
          box.type = "text";
          box.hidden = true;
          box.placeholder = "Paste a UUID or document link";
          box.setAttribute("aria-label", button.title);
          const close = () => {
            box.hidden = true;
            box.value = "";
            field.focus();
          };
          button.addEventListener("click", () => {
            if (!box.hidden) return close();
            box.hidden = false;
            box.focus();
          });
          box.addEventListener("keydown", (event) => {
            if (!["Escape", "Enter"].includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            close();
          });
          field.after(button, box);
          selectors.set(field, binding);
          selectors.set(box, { ...binding, close });
          if (doc.documentName === "Scene") require_scene_links().addSceneLink(binding, writable);
        }
      }
      function documentSelector(target) {
        const binding = selectors.get(target);
        if (!binding) return null;
        const { app, doc, field, rule, name } = binding;
        if (!writable(app, doc) || !app.element.contains(field) || !app.element.contains(target) || name !== field.getAttribute("name") || field.disabled || field.closest("[hidden], [inert], :disabled, [readonly]") || field.checkVisibility?.({ visibilityProperty: true }) === false) return null;
        if (doc.documentName === "TableResult" && app.form?.elements.type?.value !== "document") return null;
        if (rule.single !== void 0 && (!field.contains(target) || target.value || field.editable === false || field.single !== rule.single || field.type && field.type !== rule.type || rule.behavior && rule.behavior !== doc.type)) return null;
        const key = rule.parent && app.form.elements[rule.parent]?.value;
        const parent = key && (rule.parent === "playlist" ? game.playlists : game.journal).get(key);
        if (rule.parent && !parent) return null;
        return { ...binding, target, parent, before: JSON.stringify([field.value, target.value]) };
      }
      function readReference(transfer) {
        if (transfer?.files?.length || Array.from(transfer?.items || []).some((item) => item.kind === "file")) return null;
        const text = read(transfer, "text/plain").trim();
        const html = read(transfer, "text/html");
        if (text.length > 2048 || html.length > 16384 || read(transfer, "text/uri-list")) return null;
        const link = /^@UUID\[([^\]]+)\](?:\{[^{}\r\n]*\})?$/.exec(text);
        let uuid = link?.[1] || text;
        let type;
        if (text.startsWith("{")) {
          try {
            const data = JSON.parse(text);
            if (typeof data.type !== "string" || typeof data.uuid !== "string" || Object.keys(data).length !== 2) return null;
            ({ uuid, type } = data);
          } catch {
            return null;
          }
        }
        if (html) {
          const fragment = _clipboardParseClipboardHtml(html);
          const links = fragment.querySelectorAll("a[data-uuid]");
          if (links.length !== 1 || fragment.textContent.trim() !== links[0].textContent.trim() || fragment.querySelector("img, video, audio, iframe, a:not([data-uuid])")) return null;
          const id = links[0].dataset.uuid;
          if (uuid && uuid !== id && (link || type || /^(?:\.|[A-Z]\w*\.)/.test(text) || text !== fragment.textContent.trim())) return null;
          uuid = id;
        }
        if (!/^(?:\.{1,6}[\w-]+|[A-Z]\w*\.[\w-]+)(?:\.[\w-]+)*$/.test(uuid)) return null;
        return { uuid, type };
      }
      function readable(doc) {
        return Boolean(doc?.id && doc.visible !== false && doc.testUserPermission?.(game.user, "OBSERVER") && (!doc.collection?.get || doc.collection.get(doc.id) === doc));
      }
      async function stageReference(state, { uuid, type }) {
        const { field, doc, target, rule, parent } = state;
        const relative = parent || doc;
        if (parent && !readable(parent)) return false;
        if (uuid.startsWith("Compendium.")) {
          if (rule.single === void 0) return false;
          const pack = game.packs.get(uuid.split(".").slice(1, 3).join("."));
          if (!pack?.visible || !pack.testUserPermission(game.user, "OBSERVER")) return false;
        }
        const ref = await foundry.utils.fromUuid(uuid, { relative });
        if (!readable(ref) || type && ref.documentName !== type || ref.parent && !readable(ref.parent) || rule.type && ref.documentName !== rule.type || parent && (ref.parent !== parent || !readable(parent)) || !uuid.startsWith(".") && ref.uuid !== uuid) return false;
        const current = documentSelector(target);
        if (!current || current.field !== field || current.doc !== doc || current.parent !== parent || current.before !== state.before || target.ownerDocument.activeElement !== target) return false;
        if (rule.single === void 0) {
          if (ref.pack || !Array.from(field.options).some((option) => option.value === ref.id && !option.matches(":disabled") && !option.closest("optgroup[disabled]"))) return false;
          field.value = ref.id;
          const InputEvent = field.ownerDocument.defaultView.Event;
          field.dispatchEvent(new InputEvent("input", { bubbles: true }));
          field.dispatchEvent(new InputEvent("change", { bubbles: true }));
          state.close?.();
        } else if (rule.single) field.value = ref.uuid;
        else {
          const values = field.value;
          if (!Array.isArray(values) || values.includes(ref.uuid) || values.length >= field.max) return false;
          field.value = [...values, ref.uuid];
        }
        return true;
      }
      function pasteDocumentReference(event, state) {
        const options = { respectCopiedObjects: false };
        if (_clipboardHasPasteConflict(options)) return;
        const reference = readReference(event.clipboardData);
        if (!reference) return;
        event.preventDefault();
        event.stopPropagation();
        return _clipboardExecutePasteWorkflow(async () => {
          try {
            if (await stageReference(state, reference)) return true;
          } catch {
          }
          ui.notifications.warn("Choose one readable reference matching this field and its selected parent.");
          return false;
        }, options);
      }
      module.exports = { registerDocumentSelectors, documentSelector, pasteDocumentReference };
    }
  });

  // src/canvas/drawing-text.js
  var require_drawing_text = __commonJS({
    "src/canvas/drawing-text.js"(exports, module) {
      var {
        _clipboardHasTypedFile,
        _clipboardExtractTextInputFromDataTransfer,
        _clipboardReadDataTransferText
      } = require_clipboard();
      var { _clipboardCanUseCanvasText } = require_settings();
      var { _clipboardCanUserModifyDocument } = require_eligibility();
      var { _clipboardGetControlledPlaceables } = require_selection();
      function currentDrawing() {
        if (!canvas.ready || canvas.scene?.isView === false || canvas.activeLayer !== canvas.drawings || !_clipboardCanUseCanvasText()) return null;
        const selected = _clipboardGetControlledPlaceables(canvas.drawings);
        if (selected.length !== 1) return null;
        const drawing = selected[0];
        const doc = drawing.document;
        if (!drawing.controlled || drawing.destroyed || !doc?.id || doc.locked || doc.parent !== canvas.scene || canvas.scene.drawings?.get(doc.id) !== doc || canvas.level && doc.includedInLevel?.(canvas.level.id) === false || !_clipboardCanUserModifyDocument(doc)) return null;
        return drawing;
      }
      function drawingTextPaste(event) {
        const drawing = currentDrawing();
        if (!drawing || _clipboardHasTypedFile(event.clipboardData)) return;
        const listener = drawing._onkeydown;
        const original = drawing._pendingText;
        if (typeof listener !== "function" || typeof original !== "string" || !drawing.renderFlags?.set) {
          if (game.activeTool === "text") ui.notifications.info("Open this Drawing\u2019s Text tab to paste into its label.");
          return;
        }
        if (!_clipboardExtractTextInputFromDataTransfer(event.clipboardData)) return;
        const text = _clipboardReadDataTransferText(event.clipboardData, "text/plain").replace(/\r\n?/g, "\n");
        if (!text || typeof globalThis.Dialog !== "function") return;
        event.preventDefault();
        event.stopPropagation();
        const level = canvas.level;
        const field = (root) => root.querySelector("textarea");
        new globalThis.Dialog({
          title: "Edit Drawing text",
          content: '<p>Review the label. Finish editing on the canvas to save it.</p><textarea rows="5" aria-label="Drawing text" autofocus></textarea>',
          render: (root) => {
            const editor = field(root);
            editor.value = original;
            editor.focus();
            editor.setSelectionRange(original.length, original.length);
            if (!document.execCommand?.("insertText", false, text)) editor.value = original + text;
          },
          buttons: {
            apply: {
              label: "Use label",
              callback: (root) => {
                if (currentDrawing() !== drawing || canvas.level !== level || drawing._onkeydown !== listener || drawing._pendingText !== original) {
                  ui.notifications.warn("Drawing edit changed. Paste again in the active label.");
                  return;
                }
                drawing._pendingText = field(root).value;
                drawing.renderFlags.set({ refreshText: true });
              }
            },
            cancel: { label: "Cancel" }
          }
        }, { jQuery: false, focus: false }).render(true);
      }
      module.exports = { drawingTextPaste };
    }
  });

  // src/ui/target-files.js
  var require_target_files = __commonJS({
    "src/ui/target-files.js"(exports, module) {
      var { resolveRegistration } = require_target_registry();
      var { _clipboardGetMediaKind, _clipboardGetAudioKind, _clipboardIsPdfMimeType } = require_media();
      var { _clipboardGetTransferFile, _clipboardReadDataTransferText } = require_clipboard();
      var { _clipboardCanUseCanvasMedia, explainPasteRule } = require_settings();
      var { _clipboardHasPasteConflict, _clipboardExecutePasteWorkflow } = require_workflow_runner();
      var {
        _clipboardHasCoreFileUploadPermissions,
        _clipboardGetUploadDestination,
        _clipboardCreateFolderIfMissing,
        _clipboardUploadBlob
      } = require_storage();
      var { textureExtension, compatibleFormat } = require_media_capabilities();
      var { verifyLocalFile } = require_media_response();
      var { prepareVisualFile } = require_svg2();
      function writable(entry, kind) {
        try {
          return _clipboardCanUseCanvasMedia() && _clipboardHasCoreFileUploadPermissions() && explainPasteRule("field", kind === "texture" ? "image" : kind).action !== "native" && resolveRegistration(entry.element, kind) === entry && entry.canEdit() === true;
        } catch {
          return false;
        }
      }
      async function applyFile(entry, file, kind, expected) {
        const { element } = entry;
        const original = element.value ?? element.innerHTML;
        const current = () => writable(entry, kind) && (element.value ?? element.innerHTML) === original;
        let applied = false;
        try {
          let blob = expected === "media" ? await prepareVisualFile(file) : await verifyLocalFile(file, expected);
          if (!blob || !current()) return false;
          if (await entry.preview({ kind, type: blob.type, size: blob.size }) !== true || !current()) return false;
          const destination = _clipboardGetUploadDestination({ uploadContext: "document-art" });
          blob = await require_upload_policy().prepareUpload(blob, destination, { field: "adapter", original: file });
          if (!current()) return false;
          require_budgets().checkOutput(blob);
          await _clipboardCreateFolderIfMissing(destination);
          if (!current()) return false;
          const path = await _clipboardUploadBlob(blob, destination, { expected, coerceMedia: expected === "media" });
          if (!current()) return false;
          applied = await entry.apply({ kind, path }) !== false;
          return applied;
        } finally {
          if (!applied) await entry.cancel();
        }
      }
      function pasteRegisteredFile(event, target) {
        const data = event.clipboardData;
        const items = Array.from(data?.items || []).filter((item) => item.kind === "file");
        if (Math.max(data?.files?.length || 0, items.length) !== 1 || ["text/plain", "text/uri-list", "text/html"].some((type) => _clipboardReadDataTransferText(data, type, null) !== "") || _clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
        const file = data.files?.[0] || _clipboardGetTransferFile(items[0]);
        if (!file?.size) return;
        const input = { blob: file, filename: file.name };
        const kind = textureExtension(input) ? "texture" : _clipboardIsPdfMimeType(file.type) ? "pdf" : _clipboardGetAudioKind(input) ? "audio" : _clipboardGetMediaKind(input);
        const expected = kind === "pdf" ? "PDF" : ["image", "video"].includes(kind) ? "media" : kind;
        if (!kind || !compatibleFormat(input, expected)) return;
        const entry = resolveRegistration(target, kind, { offer: true });
        if (!entry || !writable(entry, kind)) return;
        event.preventDefault();
        event.stopPropagation();
        void _clipboardExecutePasteWorkflow(
          () => applyFile(entry, file, kind, expected),
          { respectCopiedObjects: false, privateChat: true }
        );
      }
      module.exports = { pasteRegisteredFile };
    }
  });

  // src/ui/paste-events.js
  var require_paste_events = __commonJS({
    "src/ui/paste-events.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS,
        _clipboardSetHiddenMode
      } = require_state();
      var {
        _clipboardDescribeDataTransfer,
        _clipboardDescribePasteContext,
        _clipboardLog
      } = require_diagnostics();
      var {
        _clipboardExtractImageInputFromDataTransfer,
        _clipboardGetTransferFile,
        _clipboardExtractAudioInputFromDataTransfer,
        _clipboardExtractPdfInputFromDataTransfer,
        _clipboardExtractTextInputFromDataTransfer,
        _clipboardGetChatRootFromTarget,
        _clipboardIsEditableTarget
      } = require_clipboard();
      var {
        _clipboardGetAppFromElement,
        _clipboardGetFocusedArtFieldTarget,
        _clipboardTrackImageDialog,
        _clipboardGetFocusedAudioFieldTarget,
        _clipboardGetFocusedPdfFieldTarget,
        _clipboardGetPlaylistTargetFromElement
      } = require_field_targets();
      var { _clipboardResolvePasteContext, _clipboardCanPasteToContext, _clipboardCanHandleCanvasGesture } = require_context();
      var {
        _clipboardCanUseChatMedia,
        _clipboardShouldBypassPaste
      } = require_settings();
      var {
        _clipboardHandleImageInputWithTextFallback,
        _clipboardHandleArtFieldImageInput,
        _clipboardVisualKind: visualKind,
        _clipboardApplySceneInput,
        _clipboardHandleCanvasPdfInput,
        _clipboardResolveChatComposer,
        _clipboardGetChatDraft,
        _clipboardRunChatWorkflow,
        _clipboardHandleChatPdfInput,
        _clipboardHandlePdfFieldInput,
        _clipboardHandleAudioFieldInput,
        _clipboardHandleCanvasAudioInput,
        _clipboardHandleChatAudioInput,
        _clipboardHandlePlaylistAudioInput,
        _clipboardCanPasteAudioToCanvasContext,
        _clipboardCanPastePdfToCanvasContext,
        _clipboardGetControlledSceneNoteDocuments,
        _clipboardResolveTextPasteContext,
        _clipboardCanPasteTextToContext,
        _clipboardHandleTextInput,
        _clipboardHasPasteConflict,
        _clipboardExecutePasteWorkflow
      } = require_workflows();
      var { _clipboardGetMediaKind } = require_media();
      var { _clipboardHandleChatImageInputWithTextFallback, _clipboardWithChatUrlFallback, _clipboardChooseChatFile } = require_chat2();
      var { registry, runCoreAction } = require_integrations();
      var { quickInsertOwnsPaste } = require_quick_insert();
      var { systemReceiver } = require_receivers();
      var { dispatchPaste, sheetPaste, systemPaste, mapFiles, onMapDrag, planCanvasFiles } = require_pipeline();
      var { _clipboardTransferChoices, _clipboardChooseFile } = require_file_choice();
      var { resolveFilePicker, pastePickerFile } = require_file_picker();
      var { documentSelector, pasteDocumentReference } = require_document_references();
      var { pasteTarget, explainPasteRule } = require_paste_rules();
      function _clipboardConsumePasteEvent(event) {
        event.preventDefault();
        event.stopPropagation();
      }
      function _clipboardCanHandleCanvasPasteContext(context, rejectionMessage) {
        if (_clipboardCanPasteToContext(context)) return true;
        _clipboardLog("info", rejectionMessage, {
          context: _clipboardDescribePasteContext(context)
        });
        return false;
      }
      function _clipboardGetGameRoot() {
        return document.querySelector(".game");
      }
      var DETACHED_DOCUMENTS = /* @__PURE__ */ new WeakMap();
      var COMPOSING_CONTROLS = /* @__PURE__ */ new WeakSet();
      var PLAYLIST_ROOT = "#playlists, .directory.playlists, .playlists-sidebar, [data-tab='playlists'], [data-application-part='playlists']";
      var NATIVE_CONTROLS = [
        "a",
        "button",
        "select",
        "input[type]:not([type='text']):not([type='url'])",
        "[role='button']",
        "[role='toolbar']",
        "[role='search']",
        "[role='searchbox']",
        "[contenteditable='false']",
        "[data-keybinding]",
        ".keybinding-input",
        ".source-editor",
        ".cm-editor",
        ".CodeMirror",
        ".editor-menu",
        ".window-header",
        ".window-controls",
        "#hotbar",
        "#camera-views",
        "#av-controls",
        "#players",
        "#scene-controls"
      ].join(", ");
      var CHAT_PASTE_FOCUS = /* @__PURE__ */ new WeakMap();
      function rememberChatFocus(event) {
        const editor = event.currentTarget.activeElement;
        if (editor?.matches?.('.ProseMirror[contenteditable="true"]') && editor.contains(event.target) && _clipboardGetChatRootFromTarget(editor)) {
          CHAT_PASTE_FOCUS.set(event, editor);
        }
      }
      function _clipboardOnComposition(event) {
        if (event.type === "compositionstart") COMPOSING_CONTROLS.add(event.target);
        else COMPOSING_CONTROLS.delete(event.target);
      }
      function _clipboardIsAvailableTarget(target) {
        return target?.isConnected && !target.closest(
          "[hidden], [inert], [disabled], :disabled, [readonly], [aria-disabled='true'], [aria-readonly='true'], [aria-hidden='true']"
        ) && target.checkVisibility?.({ visibilityProperty: true }) !== false;
      }
      function _clipboardResolvePasteTarget(event, importer) {
        if (event.defaultPrevented || event.isComposing || globalThis.game?.ready === false || !globalThis.game?.user || game.view && game.view !== "game") return null;
        const path = event.composedPath?.() || [];
        let target = path.find((node) => node?.nodeType === 1) || event.target;
        if (target?.nodeType === 3) target = target.parentElement;
        const owner = target?.ownerDocument;
        if (!owner || !CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.has(owner) || owner.defaultView?.closed || event.currentTarget && event.currentTarget !== owner) return null;
        let active = owner.activeElement;
        if (importer && importer !== owner.body && importer !== owner.documentElement && importer.ownerDocument === owner && importer.isConnected && importer.contains(active)) active = target;
        const editor = CHAT_PASTE_FOCUS.get(event);
        if (editor?.isConnected && editor.parentElement === active?.parentElement && active?.matches('[contenteditable="true"]') && editor.contains(target)) active = editor;
        while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
        if (target === owner.body || target === owner.documentElement || target.contains(active)) {
          target = active;
        } else if (active === owner.body || active === owner.documentElement || !active?.contains(target)) return null;
        if (!_clipboardIsAvailableTarget(target) || COMPOSING_CONTROLS.has(target)) return null;
        const selector = documentSelector(target);
        const typedSelect = selector && target.matches("select") ? target : null;
        const receiver = systemReceiver(target);
        const control = receiver?.directory ? target : typedSelect;
        if ((control ? target.parentElement : target)?.closest(NATIVE_CONTROLS) || path.some((node) => node !== control && node?.matches?.(NATIVE_CONTROLS))) return null;
        const modals = Array.from(owner.querySelectorAll('dialog[open], [aria-modal="true"]:not(dialog)')).filter(_clipboardIsAvailableTarget);
        const hasModalSelector = owner.defaultView?.CSS?.supports?.("selector(:modal)");
        const top = hasModalSelector && modals.findLast((dialog) => dialog.matches(":modal")) || modals.findLast((dialog) => dialog.getAttribute("aria-modal") === "true");
        if (top && !top.contains(target) && !path.includes(top)) return null;
        if (selector) return { target, selector };
        const artFieldTarget = _clipboardGetFocusedArtFieldTarget(target);
        const pdfFieldTarget = _clipboardGetFocusedPdfFieldTarget(target);
        const audioFieldTarget = _clipboardGetFocusedAudioFieldTarget(target);
        if (artFieldTarget || pdfFieldTarget || audioFieldTarget) return { target, artFieldTarget, pdfFieldTarget, audioFieldTarget };
        if (_clipboardGetChatRootFromTarget(target)) {
          const { editor: editor2 } = _clipboardResolveChatComposer(target);
          if (target.matches("prose-mirror#chat-message") && !editor2) {
            return { target, isChatTarget: true };
          }
          if (editor2 && target.closest("textarea, input, [contenteditable]") === editor2) {
            return { target: editor2, isChatTarget: true };
          }
          return null;
        }
        const picker = resolveFilePicker(target);
        if (picker) return { target, picker };
        if (!target.closest(".ProseMirror, .editor-menu, #chat, [data-keybinding], .macro-command") && target !== _clipboardGetGameRoot() && require_target_registry().candidates(target).length) {
          return { target, registered: true };
        }
        if (receiver) return receiver;
        const matt = require_monks_active_tiles().mattSheetTarget(target, event);
        if (matt) return matt;
        if (_clipboardIsEditableTarget(target)) return null;
        if (owner === document && target === _clipboardGetGameRoot()) return { target, isCanvasTarget: true };
        const panel = target.closest(PLAYLIST_ROOT);
        const playlistAudioTarget = _clipboardGetPlaylistTargetFromElement(target, { sheetOnly: !panel });
        if (playlistAudioTarget && (playlistAudioTarget.playlist || target === panel || target.matches(".directory-list"))) return { target, playlistAudioTarget };
        if (registry.entries.size && !target.closest(".ProseMirror, prose-mirror, [contenteditable], .editor-content, #chat, .macro-command")) {
          const { app } = _clipboardGetAppFromElement(target);
          const doc = app?.document ?? app?.object;
          const root = app?.element?.nodeType === 1 ? app.element : app?.element?.[0];
          if (doc && root?.contains(target) && Array.from(registry.entries.values()).some((entry) => entry.targets.has("sheet") && (entry.builtIn || entry.application === app))) return { target, app, doc };
        }
        return null;
      }
      function _clipboardFocusGameRoot() {
        const root = _clipboardGetGameRoot();
        if (!root) return false;
        if (!root.hasAttribute("tabindex")) {
          root.tabIndex = 0;
        }
        document.activeElement?.blur?.();
        root.focus({ preventScroll: true });
        return document.activeElement === root;
      }
      function _clipboardShouldRestoreGameFocus(target) {
        if (target?.ownerDocument !== document || !target.closest || target.closest(NATIVE_CONTROLS)) return false;
        if (_clipboardGetChatRootFromTarget(target)) return false;
        if (_clipboardGetFocusedPdfFieldTarget(target)) return false;
        if (_clipboardGetFocusedAudioFieldTarget(target)) return false;
        if (_clipboardIsEditableTarget(target)) return false;
        if (_clipboardGetFocusedArtFieldTarget(target)) return false;
        return Boolean(target.closest("#board"));
      }
      function _clipboardOnMouseDown(event) {
        const target = event.target;
        if (event.defaultPrevented || event.button > 0) return;
        if (!target?.closest || !target.isConnected || target.closest(NATIVE_CONTROLS) || _clipboardIsEditableTarget(target)) return;
        const panel = target.closest(PLAYLIST_ROOT);
        if (panel) {
          const row = target.closest("[data-sound-id], [data-sound-uuid], .sound, .playlist-sound, [data-playlist-id], [data-document-id], [data-entry-id], [data-id]") || panel;
          if (row === panel && target !== panel && !target.matches(".directory-list")) return;
          if (!row.hasAttribute("tabindex")) row.tabIndex = -1;
          row.focus({ preventScroll: true });
          return;
        }
        if (!_clipboardShouldRestoreGameFocus(target)) return;
        _clipboardFocusGameRoot();
      }
      var pasteModifiers = /* @__PURE__ */ new WeakMap();
      function _clipboardTrackPasteModifiers(event) {
        const owner = event.currentTarget || document;
        const { shiftKey, altKey, ctrlKey, metaKey } = event;
        if (shiftKey || altKey || ctrlKey || metaKey) pasteModifiers.set(owner, { shiftKey, altKey, ctrlKey, metaKey });
        else pasteModifiers.delete(owner);
      }
      function clearPasteModifiers(event) {
        pasteModifiers.delete(event.currentTarget.document);
      }
      function _clipboardBindEventDocument(eventDocument = document) {
        if (!eventDocument?.addEventListener) return;
        if (CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.has(eventDocument)) return;
        eventDocument.addEventListener("keydown", _clipboardOnKeydown, true);
        eventDocument.addEventListener("keyup", _clipboardTrackPasteModifiers, true);
        eventDocument.defaultView?.addEventListener("blur", clearPasteModifiers);
        eventDocument.addEventListener("mousedown", _clipboardOnMouseDown, true);
        eventDocument.addEventListener("click", _clipboardTrackImageDialog, true);
        eventDocument.addEventListener("paste", rememberChatFocus, true);
        eventDocument.addEventListener("paste", _clipboardOnPaste);
        if (eventDocument === document) {
          eventDocument.addEventListener("dragover", onMapDrag, true);
          eventDocument.addEventListener("drop", onMapDrag, true);
        }
        eventDocument.addEventListener("compositionstart", _clipboardOnComposition, true);
        eventDocument.addEventListener("compositionend", _clipboardOnComposition, true);
        CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.add(eventDocument);
      }
      function _clipboardOnOpenDetachedWindow(_id, win) {
        if (!win?.document) return;
        DETACHED_DOCUMENTS.set(win, win.document);
        _clipboardBindEventDocument(win.document);
      }
      function _clipboardOnCloseDetachedWindow(_id, win) {
        const owner = DETACHED_DOCUMENTS.get(win);
        DETACHED_DOCUMENTS.delete(win);
        if (!owner || owner === document || !CLIPBOARD_IMAGE_BOUND_EVENT_DOCUMENTS.delete(owner)) return;
        owner.removeEventListener("keydown", _clipboardOnKeydown, true);
        owner.removeEventListener("keyup", _clipboardTrackPasteModifiers, true);
        owner.defaultView?.removeEventListener("blur", clearPasteModifiers);
        pasteModifiers.delete(owner);
        owner.removeEventListener("mousedown", _clipboardOnMouseDown, true);
        owner.removeEventListener("click", _clipboardTrackImageDialog, true);
        owner.removeEventListener("paste", rememberChatFocus, true);
        owner.removeEventListener("paste", _clipboardOnPaste);
        owner.removeEventListener("compositionstart", _clipboardOnComposition, true);
        owner.removeEventListener("compositionend", _clipboardOnComposition, true);
      }
      function _clipboardResolveNativePasteRoute({
        hasPdfInput = false,
        hasAudioInput = false,
        hasMediaInput = false,
        hasTextInput = false,
        hasPdfFieldTarget = false,
        hasAudioFieldTarget = false,
        hasArtFieldTarget = false,
        hasPlaylistTarget = false,
        isChatTarget = false,
        isEditableTarget = false,
        canUseChatMedia = _clipboardCanUseChatMedia(),
        canvasAudioEligible = false,
        canvasContextEligible = false
      } = {}) {
        if (hasPdfInput) {
          if (hasPdfFieldTarget) return { route: "pdf-field" };
          if (isChatTarget) {
            return { route: canUseChatMedia ? "chat-pdf" : "ignore-chat-media-disabled" };
          }
          if (isEditableTarget) return { route: "ignore-editable-pdf" };
          return { route: canvasContextEligible ? "canvas-pdf" : "ignore-pdf-ineligible" };
        }
        if (hasAudioInput) {
          if (hasAudioFieldTarget) return { route: "audio-field" };
          if (isChatTarget) {
            return { route: canUseChatMedia ? "chat-audio" : "ignore-chat-media-disabled" };
          }
          if (isEditableTarget) return { route: "ignore-editable-audio" };
          if (hasPlaylistTarget) return { route: "playlist-audio" };
          return { route: canvasAudioEligible ? "canvas-audio" : "ignore-audio-ineligible" };
        }
        if (hasMediaInput) {
          if (hasArtFieldTarget) return { route: "art-field-media" };
          if (isChatTarget) {
            return { route: canUseChatMedia ? "chat-media" : "ignore-chat-media-disabled" };
          }
          if (isEditableTarget) return { route: "ignore-editable-media" };
          return { route: canvasContextEligible ? "canvas-media" : "ignore-media-ineligible" };
        }
        if (hasTextInput) {
          if (isChatTarget) return { route: "ignore-chat-text" };
          if (isEditableTarget) return { route: "ignore-editable-text" };
          return { route: canvasContextEligible ? "canvas-text" : "ignore-text-ineligible" };
        }
        return { route: "ignore-empty" };
      }
      function bypassPaste(owner, event) {
        return _clipboardShouldBypassPaste(pasteModifiers.get(owner) || event);
      }
      function _clipboardOnPaste(event) {
        if (event.defaultPrevented) return;
        if (bypassPaste(event.currentTarget || document, event)) {
          _clipboardLog("debug", "Leaving paste to Foundry or the browser while the native paste modifier is held.");
          return;
        }
        if (quickInsertOwnsPaste(event)) return;
        const owner = _clipboardResolvePasteTarget(event);
        if (!owner) return;
        if (owner.selector) return pasteDocumentReference(event, owner.selector);
        const {
          target,
          isChatTarget = false,
          isCanvasTarget = false,
          artFieldTarget,
          audioFieldTarget,
          pdfFieldTarget,
          playlistAudioTarget
        } = owner;
        if (isCanvasTarget && canvas?.drawings && canvas.activeLayer === canvas.drawings) {
          if (!_clipboardHasPasteConflict()) require_drawing_text().drawingTextPaste(event);
          return;
        }
        if (isCanvasTarget && !_clipboardCanHandleCanvasGesture("unknown")) return;
        if (require_personal_excerpt().hasPersonalTransfer(event.clipboardData)) return;
        if (!require_budgets().allowTransfer(event.clipboardData)) return;
        if (owner.surface) {
          if (require_link_policy().protectedTransferLink(event.clipboardData)) return;
          return systemPaste(event, owner, pasteModifiers.get(target.ownerDocument) || event);
        }
        if (require_captions().handleSidecar(event, owner)) return;
        if (owner.registered) return require_target_files().pasteRegisteredFile(event, target);
        const isEditableTarget = _clipboardIsEditableTarget(target);
        _clipboardLog("debug", "Received paste event.", {
          targetTagName: target.tagName,
          isChatTarget,
          isEditableTarget,
          dataTransfer: _clipboardDescribeDataTransfer(event.clipboardData)
        });
        const { isPrivateLink, protectedTransferLink } = require_link_policy();
        const protectedUrl = protectedTransferLink(event.clipboardData);
        if (protectedUrl) {
          if (protectedUrl === true || !isChatTarget || !_clipboardCanUseChatMedia() || _clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
          if (_clipboardGetChatDraft(target) !== "") return;
          if (require_link_policy().isReactionLink(protectedUrl) && explainPasteRule("chat", "image").action === "native") return;
          void _clipboardRunChatWorkflow(target, (audience) => _clipboardHandleChatImageInputWithTextFallback({ url: protectedUrl }, target, audience), event);
          return;
        }
        if (owner.picker) return pastePickerFile(event, owner.picker);
        const protectedLink = (input) => !isChatTarget && input?.url && isPrivateLink(input.url);
        const context = isCanvasTarget ? _clipboardResolvePasteContext() : null;
        const modifiers = pasteModifiers.get(target.ownerDocument) || event;
        if (owner.app) return sheetPaste(event, owner, modifiers);
        if (isCanvasTarget && registry.entries.size) {
          const files = mapFiles(event.clipboardData);
          if (files) return dispatchPaste(event, owner, context, "uvtt", { files }, null, modifiers);
        }
        const canvasPaste = (kind, input, workflow) => dispatchPaste(event, owner, context, kind, input, workflow, modifiers);
        const explicitAudioContext = Boolean(audioFieldTarget || playlistAudioTarget || isCanvasTarget && canvas?.activeLayer === canvas?.sounds);
        const rule = (kind) => explainPasteRule(pasteTarget(owner, context, kind), kind).action;
        function forPaste(kind) {
          const action = rule(kind);
          if (context) context.pasteAction = action;
          return action !== "native";
        }
        const choices = _clipboardTransferChoices(event.clipboardData, { explicitAudioContext });
        if (choices) {
          for (const choice of choices) {
            if (!choice.input) continue;
            const kind = ["media", "texture"].includes(choice.kind) ? visualKind(choice.input) : choice.kind;
            const action = rule(kind);
            if (action === "native") delete choice.input;
            else choice.input.pasteAction = action;
          }
          if (choices.every((choice) => !choice.input && choice.kind)) return;
          if (_clipboardHasPasteConflict({ respectCopiedObjects: isCanvasTarget })) return;
          if (isChatTarget) return _clipboardChooseChatFile(target, choices, event);
          const applyFile = isCanvasTarget && planCanvasFiles(event, owner, context, choices, modifiers);
          if (isCanvasTarget && !applyFile) return;
          _clipboardConsumePasteEvent(event);
          const original = target.value;
          void _clipboardExecutePasteWorkflow(async () => {
            const choice = await _clipboardChooseFile(choices, { owner, context });
            if (!choice || !target.isConnected || target.value !== original) return false;
            const { kind, input } = choice;
            if (context) context.pasteAction = input.pasteAction;
            if (artFieldTarget) return _clipboardHandleArtFieldImageInput(input, artFieldTarget);
            if (pdfFieldTarget) return _clipboardHandlePdfFieldInput(input, pdfFieldTarget);
            if (audioFieldTarget) return _clipboardHandleAudioFieldInput(input, audioFieldTarget);
            if (playlistAudioTarget) return runCoreAction("playlist", "audio", () => _clipboardHandlePlaylistAudioInput(input, playlistAudioTarget));
            if (!isCanvasTarget) return false;
            return applyFile(choice, () => _clipboardApplySceneInput({ kind, input }, { context }));
          }, { respectCopiedObjects: isCanvasTarget });
          return;
        }
        const pdfInput = _clipboardExtractPdfInputFromDataTransfer(event.clipboardData);
        if (protectedLink(pdfInput)) return;
        if (pdfInput) {
          if (!forPaste("pdf")) return;
          if (isCanvasTarget && !_clipboardCanHandleCanvasGesture()) return;
          if (!isCanvasTarget && !isChatTarget && !pdfFieldTarget) return;
          const route2 = _clipboardResolveNativePasteRoute({
            hasPdfInput: true,
            hasPdfFieldTarget: Boolean(pdfFieldTarget),
            isChatTarget,
            isEditableTarget,
            canUseChatMedia: _clipboardCanUseChatMedia(),
            canvasContextEligible: isCanvasTarget && _clipboardCanPastePdfToCanvasContext(context, _clipboardGetControlledSceneNoteDocuments())
          });
          if (route2.route === "pdf-field") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            _clipboardConsumePasteEvent(event);
            void _clipboardExecutePasteWorkflow(() => _clipboardHandlePdfFieldInput(pdfInput, pdfFieldTarget), {
              respectCopiedObjects: false
            });
            return;
          }
          if (route2.route === "chat-pdf") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            void _clipboardRunChatWorkflow(target, (audience) => _clipboardWithChatUrlFallback(pdfInput, target, (input) => _clipboardHandleChatPdfInput(input, audience), audience), event);
            return;
          }
          if (route2.route === "ignore-chat-media-disabled") return;
          if (route2.route === "ignore-editable-pdf") return;
          if (route2.route === "ignore-pdf-ineligible") {
            if (!_clipboardCanHandleCanvasPasteContext(context, "Ignoring pasted PDF because the canvas context is not eligible.")) return;
          }
          return canvasPaste("pdf", pdfInput, () => _clipboardHandleCanvasPdfInput(pdfInput, { context }));
        }
        const audioInput = _clipboardExtractAudioInputFromDataTransfer(event.clipboardData, {
          explicitAudioContext
        });
        if (protectedLink(audioInput)) return;
        if (audioInput) {
          if (!forPaste("audio")) return;
          audioInput.pasteAction = rule("audio");
          if (!isCanvasTarget && !isChatTarget && !audioFieldTarget && !playlistAudioTarget) return;
          const route2 = _clipboardResolveNativePasteRoute({
            hasAudioInput: true,
            hasAudioFieldTarget: Boolean(audioFieldTarget),
            hasPlaylistTarget: Boolean(playlistAudioTarget),
            isChatTarget,
            isEditableTarget,
            canUseChatMedia: _clipboardCanUseChatMedia(),
            canvasAudioEligible: isCanvasTarget && _clipboardCanPasteAudioToCanvasContext(context)
          });
          if (route2.route === "audio-field") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            _clipboardConsumePasteEvent(event);
            void _clipboardExecutePasteWorkflow(() => _clipboardHandleAudioFieldInput(audioInput, audioFieldTarget), {
              respectCopiedObjects: false
            });
            return;
          }
          if (route2.route === "chat-audio") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            void _clipboardRunChatWorkflow(target, (audience) => _clipboardWithChatUrlFallback(audioInput, target, (input) => _clipboardHandleChatAudioInput(input, audience), audience), event);
            return;
          }
          if (route2.route === "ignore-chat-media-disabled") return;
          if (route2.route === "ignore-editable-audio") return;
          if (route2.route === "playlist-audio") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            _clipboardConsumePasteEvent(event);
            void _clipboardExecutePasteWorkflow(() => runCoreAction(
              "playlist",
              "audio",
              () => _clipboardHandlePlaylistAudioInput(audioInput, playlistAudioTarget)
            ), { respectCopiedObjects: false });
            return;
          }
          if (route2.route === "ignore-audio-ineligible") {
            _clipboardLog("info", "Ignoring pasted audio because the canvas context is not eligible.", {
              context: _clipboardDescribePasteContext(context)
            });
            return;
          }
          return canvasPaste("audio", audioInput, () => _clipboardHandleCanvasAudioInput(audioInput, { context }));
        }
        if (isCanvasTarget && !_clipboardCanHandleCanvasGesture()) return;
        const { textureExtension, compatibleFormat } = require_media_capabilities();
        const file = artFieldTarget && (event.clipboardData?.files?.[0] || _clipboardGetTransferFile(Array.from(event.clipboardData?.items || []).find((item) => item.kind === "file")));
        const imageInput = file && textureExtension({ blob: file }) ? { blob: file } : _clipboardExtractImageInputFromDataTransfer(event.clipboardData);
        if (protectedLink(imageInput)) return;
        if (artFieldTarget?.fieldName === "src" && imageInput && !compatibleFormat(imageInput, "media", artFieldTarget)) return;
        const pageLink = imageInput?.url && /^https?:/i.test(imageInput.url) && !imageInput.explicitMedia && !imageInput.fallbackBlob && !_clipboardGetMediaKind({ src: imageInput.url });
        if (artFieldTarget && pageLink && !textureExtension(imageInput)) return;
        const plainLink = isCanvasTarget && pageLink;
        if (imageInput && !plainLink) {
          if (isChatTarget && pageLink) {
            if (["image", "video", "audio"].every((kind) => rule(kind) === "native")) return;
          } else if (!forPaste(visualKind(imageInput))) return;
          imageInput.actionForBlob = (blob) => rule(blob.type === "audio/webm" ? "audio" : visualKind({ blob }));
          if (!isCanvasTarget && !isChatTarget && !artFieldTarget) return;
          const route2 = _clipboardResolveNativePasteRoute({
            hasMediaInput: true,
            hasArtFieldTarget: Boolean(artFieldTarget),
            isChatTarget,
            isEditableTarget,
            canUseChatMedia: _clipboardCanUseChatMedia(),
            canvasContextEligible: isCanvasTarget && _clipboardCanPasteToContext(context)
          });
          if (route2.route === "art-field-media") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            _clipboardConsumePasteEvent(event);
            void _clipboardExecutePasteWorkflow(() => _clipboardHandleArtFieldImageInput(imageInput, artFieldTarget), {
              respectCopiedObjects: false
            });
            return;
          }
          if (route2.route === "chat-media") {
            if (_clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
            void _clipboardRunChatWorkflow(target, (audience) => _clipboardHandleChatImageInputWithTextFallback(imageInput, target, audience), event);
            return;
          }
          if (route2.route === "ignore-chat-media-disabled") return;
          if (route2.route === "ignore-editable-media") return;
          if (route2.route === "ignore-media-ineligible") {
            if (!_clipboardCanHandleCanvasPasteContext(context, "Ignoring pasted media because the canvas context is not eligible.")) return;
          }
          return canvasPaste(visualKind(imageInput), imageInput, () => _clipboardHandleImageInputWithTextFallback(imageInput, { context }));
        }
        if (!isCanvasTarget) return;
        const textInput = plainLink ? { text: imageInput.text || imageInput.url, url: imageInput.url } : _clipboardExtractTextInputFromDataTransfer(event.clipboardData);
        if (!textInput || !forPaste("text")) return;
        const textContext = _clipboardResolveTextPasteContext(context);
        const route = _clipboardResolveNativePasteRoute({
          hasTextInput: true,
          isChatTarget,
          isEditableTarget,
          canvasContextEligible: _clipboardCanPasteTextToContext(textContext)
        });
        if (route.route !== "canvas-text") return;
        return canvasPaste("text", textInput, () => _clipboardHandleTextInput(textInput, { context }));
      }
      function _clipboardOnKeydown(event) {
        _clipboardTrackPasteModifiers(event);
        const hiddenMode = (event.ctrlKey || event.metaKey) && event.getModifierState("CapsLock");
        if (hiddenMode !== require_state()._clipboardGetHiddenMode()) {
          _clipboardLog("debug", "Updated hidden paste mode.", {
            hiddenMode,
            ctrlKey: event.ctrlKey,
            metaKey: event.metaKey,
            code: event.code
          });
        }
        _clipboardSetHiddenMode(hiddenMode);
      }
      module.exports = {
        bypassPaste,
        _clipboardConsumePasteEvent,
        _clipboardCanHandleCanvasPasteContext,
        _clipboardGetGameRoot,
        _clipboardFocusGameRoot,
        _clipboardShouldRestoreGameFocus,
        _clipboardBindEventDocument,
        _clipboardOnOpenDetachedWindow,
        _clipboardOnCloseDetachedWindow,
        _clipboardResolvePasteTarget,
        _clipboardOnMouseDown,
        _clipboardResolveNativePasteRoute,
        _clipboardOnPaste,
        _clipboardOnKeydown
      };
    }
  });

  // src/ui/document-draft.js
  var require_document_draft = __commonJS({
    "src/ui/document-draft.js"(exports, module) {
      var { runCoreAction } = require_integrations();
      var { allowTransfer } = require_budgets();
      var { svgMode } = require_svg();
      var { _clipboardGetFileExtension } = require_media();
      var { documentFile, canUpload } = require_document_files();
      var { _clipboardExecutePasteWorkflow, _clipboardHasPasteConflict } = require_workflow_runner();
      var { _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardExtractTextFromHtml } = require_text();
      function addAction(container, title, open) {
        if (container.querySelector(":scope > [data-paste-create]")) return;
        const button = container.ownerDocument.createElement("button");
        button.type = "button";
        button.className = "icon fa-solid fa-paste";
        button.dataset.pasteCreate = "";
        button.title = title;
        button.setAttribute("aria-label", title);
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          open(button);
        });
        container.append(button);
      }
      function openDraft(button, { title, destination, action, name, current, kinds, save, types, defaultType, measure, textWarning, portrait }) {
        if (!current()) return ui.notifications.warn("This destination is no longer editable.");
        const doc = button.ownerDocument;
        const dialog = doc.createElement("dialog");
        dialog.className = "foundry-paste-eater-draft document-draft";
        dialog.setAttribute("aria-label", title);
        dialog.innerHTML = '<h2></h2><p></p><label>Name<input type="text" maxlength="160" required></label><label class="excerpt">Paste here<textarea rows="4" autofocus></textarea></label><div role="status"></div><footer><button type="button">Cancel</button><button type="button" disabled></button></footer>';
        const input = dialog.querySelector("textarea");
        const field = dialog.querySelector("input");
        const status = dialog.querySelector('[role="status"]');
        const [cancel, create] = dialog.querySelectorAll("button");
        dialog.querySelector("h2").textContent = title;
        dialog.querySelector("p").textContent = destination;
        field.value = name;
        create.textContent = action;
        input.placeholder = kinds.includes("text") ? "Paste text, a link or one local file" : "Paste one local file";
        const select = doc.createElement("select");
        if (types) {
          const label = doc.createElement("label");
          label.textContent = "Type ";
          for (const type of ["", ...types]) {
            const option = doc.createElement("option");
            option.textContent = type || "Choose a type";
            option.value = type;
            select.append(option);
          }
          select.value = defaultType || "";
          label.append(select);
          field.parentElement.after(label);
        }
        let file, editor, framing;
        const reset = () => {
          file = framing = null;
          editor?.dispose();
          editor = null;
        };
        const declineSvgChoice = () => {
          if (!file || _clipboardGetFileExtension(file.blob) !== "svg" || svgMode() !== "ask") return false;
          file = null;
          create.disabled = true;
          status.textContent = "Export a PNG or ask the GM to set SVG upload format to Keep SVG or Transparent PNG, then paste again.";
          return true;
        };
        const update = () => {
          const text = kinds.includes("text") && input.value.trim();
          const warning = !file && text && textWarning?.(input.value);
          status.textContent = warning || (file ? file.kind + " \xB7 " + file.blob.name : text ? "Text page" : "");
          if (measure && file) status.textContent += file.size ? " \xB7 " + file.size.width + " \xD7 " + file.size.height + " px" : " \xB7 Checking dimensions\u2026";
          create.disabled = Boolean(warning || framing || !field.value.trim() || !(file || text) || types && !select.value || measure && !file?.size);
          if (editor) editor.crop.disabled = create.disabled;
        };
        select.addEventListener("change", update);
        input.addEventListener("input", () => {
          reset();
          update();
        });
        field.addEventListener("input", update);
        input.addEventListener("paste", async (event) => {
          if (event.defaultPrevented || event.isComposing || require_paste_events().bypassPaste(doc, event)) return;
          event.preventDefault();
          event.stopPropagation();
          const data = event.clipboardData;
          reset();
          input.value = "";
          update();
          if (!data || !allowTransfer(data)) return;
          const plain = _clipboardReadDataTransferText(data, "text/plain") || _clipboardReadDataTransferText(data, "text/uri-list");
          if (textWarning && /data-uuid\s*=/i.test(_clipboardReadDataTransferText(data, "text/html"))) {
            status.textContent = "Use Paste reference beside the selector for an existing document.";
            return;
          }
          const protectedUrl = require_link_policy().protectedTransferLink(data);
          if (protectedUrl || /https?:\/\//i.test(plain)) {
            if (kinds.includes("text")) input.value = plain || (typeof protectedUrl === "string" ? protectedUrl : "");
            else status.textContent = "Copy the original file instead of a web link.";
          } else if (data.files?.length || Array.from(data.types || []).includes("Files")) {
            const candidate = data.files?.length === 1 && documentFile(data.files[0]);
            if (!candidate || !kinds.includes(candidate.kind) || !canUpload()) {
              status.textContent = "Choose one compatible file and check your upload rights.";
              return;
            }
            file = candidate;
            if (declineSvgChoice()) return;
            if (portrait && require_image_framing().asksForFrame(candidate.blob, "portrait")) {
              framing = candidate;
              update();
              try {
                const preview = await require_image_framing().draftFrame(candidate.blob, "portrait", doc);
                if (candidate !== framing || !dialog.open) {
                  preview?.dispose();
                  return;
                }
                framing = null;
                editor = preview;
                editor?.mount(create, cancel, submitDraft);
              } catch {
                if (candidate === framing) {
                  reset();
                  status.textContent = "Could not preview this portrait. Paste a supported image to retry.";
                }
                return;
              }
            }
            if (measure) {
              update();
              try {
                candidate.size = await measure(candidate);
              } catch {
                if (candidate === file) {
                  file = null;
                  status.textContent = "Cannot verify this artwork. Try another file.";
                }
                return;
              }
              if (candidate !== file || !dialog.open) return;
            }
          } else if (kinds.includes("text")) {
            input.value = plain || _clipboardExtractTextFromHtml(_clipboardReadDataTransferText(data, "text/html"));
          }
          update();
        });
        dialog.addEventListener("close", () => {
          reset();
          dialog.remove();
        }, { once: true });
        cancel.addEventListener("click", () => dialog.close());
        async function submitDraft(event) {
          if (create.disabled || declineSvgChoice() || _clipboardHasPasteConflict({ respectCopiedObjects: false })) return;
          const valid = () => dialog.open && button.isConnected && current();
          const draft = { name: field.value.trim(), text: input.value, file, type: select.value };
          if (editor) {
            if (!valid() || !canUpload()) return ui.notifications.warn("This destination is no longer editable.");
            editor.crop.disabled = create.disabled = input.disabled = field.disabled = select.disabled = editor.element.inert = true;
            const blob = await editor.apply(event.currentTarget === editor.crop);
            if (!dialog.open || draft.file !== file) return;
            if (!blob) {
              input.disabled = field.disabled = select.disabled = editor.element.inert = false;
              update();
              return;
            }
            draft.file = { ...file, blob, original: file.blob };
            editor.dispose();
            editor = null;
          }
          create.disabled = cancel.disabled = input.disabled = field.disabled = select.disabled = true;
          dialog.addEventListener("cancel", (event2) => event2.preventDefault());
          const submit = async () => {
            try {
              if (valid() && await save(draft, valid)) return true;
              ui.notifications.warn("Creation stopped. Check the destination and uploads before retrying.");
            } catch {
              ui.notifications.warn("Could not finish creation. Check file support, permissions and uploads before retrying.");
            }
            return false;
          };
          try {
            await _clipboardExecutePasteWorkflow(() => runCoreAction(
              "directory",
              draft.file?.kind || "text",
              submit,
              draft.name + "\n" + draft.text
            ), {
              respectCopiedObjects: false,
              privateChat: true,
              notifyError: false
            });
          } finally {
            dialog.close();
          }
        }
        create.addEventListener("click", submitDraft);
        doc.body.append(dialog);
        dialog.showModal();
      }
      module.exports = { addAction, openDraft };
    }
  });

  // src/ui/directory.js
  var require_directory = __commonJS({
    "src/ui/directory.js"(exports, module) {
      var { addAction } = require_document_draft();
      function eachCreateControl(app, root, bind) {
        if (!root?.querySelectorAll || !app.collection || !app.documentClass) return;
        const { collection, documentName, documentClass } = app;
        const pack = collection.collection || null;
        const writable = () => app.collection === collection && app.documentName === documentName && app.documentClass === documentClass && (pack ? game.packs.get(pack) === collection && !collection.locked && collection.testUserPermission(game.user, "OWNER") : game.collections.get(documentName) === collection && documentClass.canUserCreate(game.user));
        if (!writable()) return;
        for (const create of root.querySelectorAll('button[data-action="createEntry"]')) {
          const row = create.closest("[data-folder-id]");
          if (!row && !create.closest(".directory-header")) continue;
          const id = row?.dataset.folderId;
          const folder = row && collection.folders.get(id);
          if (row && (!folder || folder.type !== documentName || (folder.pack || null) !== pack)) continue;
          const current = () => writable() && root.contains(create) && !create.disabled && (!row || row.dataset.folderId === id && row.contains(create) && collection.folders.get(id) === folder && folder.type === documentName);
          const location = [pack ? collection.title : "World", folder?.name || documentName].join(" / ");
          bind(create, {
            location,
            current,
            documentClass,
            documentName,
            pack,
            folder: folder?.id || null
          });
        }
      }
      function addDirectoryActions(app, root, title, open) {
        eachCreateControl(app, root, (create, destination) => {
          addAction(create.parentElement, title, (button) => open(button, destination));
        });
      }
      module.exports = { addDirectoryActions, eachCreateControl };
    }
  });

  // src/integrations/systems/receivers.js
  var require_receivers = __commonJS({
    "src/integrations/systems/receivers.js"(exports, module) {
      var { eachCreateControl } = require_directory();
      var { explainPasteRule } = require_paste_rules();
      var { _clipboardCanUseCanvasText } = require_settings();
      var permissions = { Actor: "ACTOR_CREATE", Item: "ITEM_CREATE", JournalEntry: "JOURNAL_CREATE" };
      var directories = { Actor: "actors", Item: "items", JournalEntry: "journal" };
      var receivers = /* @__PURE__ */ new WeakMap();
      function hasDirectoryAdapter() {
        const { registry } = require_integrations();
        for (const entry of registry.entries.values()) {
          if (entry.builtIn && entry.identity.systems.length && entry.targets.has("directory") && registry.enabled(entry)) return true;
        }
        return false;
      }
      function canCreate(type, cls = CONFIG[type]?.documentClass) {
        return Object.hasOwn(permissions, type) && (game.user.isGM || game.user.hasPermission?.(permissions[type]) === true) && cls?.canUserCreate?.(game.user) === true;
      }
      function canEdit(doc) {
        for (let item = doc; item; item = item.parent) {
          if (!item.isOwner || item.locked || item.compendium?.locked || item.pack?.locked || item.pack && game.packs?.get(item.pack)?.locked || item.canUserModify?.(game.user, "update") !== true) return false;
        }
        return Boolean(doc);
      }
      function bindDirectory(app, root) {
        if (!Object.hasOwn(directories, app.documentName) || app.collection?.collection || !hasDirectoryAdapter()) return;
        eachCreateControl(app, root, (element, destination) => {
          const { documentName, documentClass, folder, current } = destination;
          receivers.set(element, {
            target: element,
            app,
            surface: directories[documentName],
            folder,
            directory: true,
            current: () => app.rendered !== false && current() && canCreate(documentName, documentClass)
          });
        });
      }
      function bindSheet(element, { app, receiverId, surface, accepts }) {
        const { registry } = require_integrations();
        const entry = registry.entries.get(receiverId);
        const doc = app.document ?? app.object;
        if (!doc || !entry?.builtIn || !entry.identity.systems.length || !entry.targets.has("sheet") || typeof accepts !== "function" || !["rules", "pilot", "card", "inventory", "editor"].includes(surface)) {
          throw new TypeError("An explicit system receiver is required.");
        }
        const receiver = {
          target: element,
          app,
          doc,
          receiverId,
          surface,
          current() {
            const root = app.element?.nodeType === 1 ? app.element : app.element?.[0];
            return root?.isConnected && root !== element && root.contains(element) && app.rendered !== false && app.isEditable !== false && !app.isView && (app.document ?? app.object) === doc && canEdit(doc) && registry.active(entry) && accepts(doc, element) === true;
          }
        };
        receivers.set(element, receiver);
        return () => {
          if (receivers.get(element) === receiver) receivers.delete(element);
        };
      }
      function systemReceiver(target) {
        const receiver = receivers.get(target);
        if (!receiver || target.closest("#chat, #chat-message, .chat-input, .macro-command, .secret, dialog, [aria-modal=true]")) return;
        if (receiver.surface !== "editor" && target.closest("input, textarea, [contenteditable], .ProseMirror, prose-mirror")) return;
        const rule = receiver.surface === "editor" ? "editor" : "system";
        try {
          if ((!receiver.directory || hasDirectoryAdapter()) && _clipboardCanUseCanvasText() && explainPasteRule(rule, "text").action !== "native" && receiver.current()) return receiver;
        } catch {
        }
      }
      module.exports = { canCreate, canEdit, bindDirectory, bindSheet, systemReceiver };
    }
  });

  // src/integrations/systems/shadowdark.js
  var require_shadowdark = __commonJS({
    "src/integrations/systems/shadowdark.js"(exports, module) {
      var { canCreate } = require_receivers();
      var { offer, parseJson } = require_structured();
      var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
      var plain = (value) => typeof value === "string" && !/[<>]/.test(value);
      var named = (value) => plain(value) && !!value.trim();
      var count = (value) => Number.isSafeInteger(value) && value >= 0;
      var entries = (list, check) => Array.isArray(list) && list.every((item) => object(item) && named(item.name) && check(item));
      function bonusEntry(bonus) {
        if (bonus.name.startsWith("Spell:")) return named(bonus.sourceName) && named(bonus.bonusName);
        if (/^(ExtraLanguage|ExtraLanguageManual|GrantSpecialTalent):/.test(bonus.name)) return true;
        if (["FarSight", "Knack"].includes(bonus.name)) return named(bonus.bonusName);
        if (bonus.name === "SetWeaponTypeDamage" && !named(bonus.bonusTo)) return false;
        return plain(bonus.sourceCategory) && ["bonusName", "bonusTo", "boonPatron"].every((key) => bonus[key] === void 0 || plain(bonus[key]));
      }
      function character(data) {
        if (!object(data) || !object(data.rolledStats) || ![data.name, data.class, data.ancestry, data.alignment].every(named) || ![data.level, data.maxHitPoints, data.gearSlotsTotal].every(count) || !plain(data.languages) || !["STR", "DEX", "CON", "INT", "WIS", "CHA"].every((key) => Number.isSafeInteger(data.rolledStats[key])) || // 4.1.3 lowercases both lookup values, including an empty selection.
        !plain(data.background) || !plain(data.deity) || !["gold", "silver", "copper", "XP"].every((key) => data[key] === void 0 || count(data[key])) || !Array.isArray(data.activeSources) || !data.activeSources.every(named)) return null;
        let units = 0;
        if (!entries(data.gear, (item) => named(item.type) && count(item.quantity) && (units += item.quantity) <= 1024) || !entries(data.treasures, (item) => plain(item.desc) && ["gp", "sp", "cp"].includes(item.currency) && count(item.cost) && Number.isFinite(item.slots) && item.slots >= 0) || !entries(data.magicItems, (item) => named(item.magicItemType) && (!["magicSpellScroll", "magicSpellWand"].includes(item.magicItemType) || named(item.spellDesc))) || !entries(data.bonuses, bonusEntry)) return null;
        return data;
      }
      function isShadowdarklingsJson(raw) {
        return character(parseJson(raw));
      }
      function isShadowdarkMonsterBlock(raw) {
        if (typeof raw !== "string" || raw.length > 65536 || /^\s*[[{]/.test(raw) || /[<>]/.test(raw)) return false;
        const lines = raw.trim().split(/\r\n?|\n/);
        const start = lines.findIndex((line) => /^AC \d/.test(line));
        if (start < 1 || lines.some((line, index) => index !== start && /^AC \d/.test(line))) return false;
        const end = lines.findIndex((line, index) => index >= start && /\bLV \d+\.?\s*$/.test(line));
        if (end < start) return false;
        const stats = lines.slice(start, end + 1).join(" ").trim().split(/,\s+/);
        return stats.length === 12 && /^AC \d+(?: \([^()]+\))?$/.test(stats[0]) && /^HP \d+$/.test(stats[1]) && /^ATK \S/.test(stats[2]) && /^MV \w/.test(stats[3]) && ["S", "D", "C", "I", "W", "Ch"].every((key, i) => new RegExp("^" + key + " [+-]?\\d+$").test(stats[i + 4])) && /^AL [LCN]$/.test(stats[10]) && /^LV \d+\.?$/.test(stats[11]);
      }
      async function sourcesAvailable(data) {
        if (!data.activeSources.length) return true;
        const mapping = await foundry.utils.fetchJsonWithTimeout("systems/shadowdark/assets/mappings/map-shadowdarkling.json");
        const sources = await globalThis.shadowdark.compendiums.sources();
        if (!object(mapping?.requiredSources) || !Array.isArray(sources)) return false;
        return data.activeSources.every((key) => !Object.hasOwn(mapping.requiredSources, key) || sources.some((source) => source.uuid === mapping.requiredSources[key]));
      }
      var shadowdark = {
        id: "system:shadowdark",
        systemId: "shadowdark",
        label: "Shadowdark",
        targets: ["canvas", "directory"],
        kinds: ["text", "json"],
        resolveActions(view) {
          if (!["actors", "empty"].includes(view.surface) || view.files.length && view.surface !== "actors") return [];
          const player = view.kind === "json";
          const type = player ? "Player" : "NPC";
          const key = player ? "ShadowdarklingImporterSD" : "MonsterImporterSD";
          const Form = globalThis.shadowdark?.apps?.[key];
          if (typeof Form?.prototype?.render !== "function") return [];
          let opened;
          const allow = () => game.system.id === "shadowdark" && globalThis.shadowdark?.apps?.[key] === Form && !!CONFIG.Actor?.dataModels?.[type] && canCreate("Actor") && // Legacy Foundry windows can remain ui.activeWindow after native import.
          !require_field_targets()._clipboardIterateApplicationInstances().some((app) => app !== opened && app instanceof Form && app.rendered !== false);
          const folder = view.folder ? "\nShadowdark creates Actors outside the selected folder." : "";
          if (player) {
            const instructions = view.files.length ? "Open the JSON file as text. Copy its contents and paste them into the Shadowdarklings importer." : "Paste the JSON again into the Shadowdarklings importer.";
            return offer(view, {
              id: "sd:player",
              label: "Review Shadowdarklings JSON",
              priority: 100,
              allow,
              map: character,
              preview: (data) => [
                data.name,
                data.ancestry + " \u2022 " + data.class + " \u2022 Level " + data.level,
                instructions,
                "Review the native preview before importing."
              ].join("\n") + folder,
              async apply(data, _ctx, current) {
                const available = await sourcesAvailable(data);
                if (!current()) return false;
                if (!available) {
                  ui.notifications.warn("A required Shadowdark source is unavailable. Check the enabled source modules.");
                  return false;
                }
                new Form().render(true);
                ui.notifications.info(instructions);
                return [];
              }
            });
          }
          return offer(view, {
            id: "sd:monster",
            label: "Review Shadowdark monster",
            priority: 90,
            allow,
            map: (raw) => isShadowdarkMonsterBlock(raw) ? raw.trim().replace(/\r\n?/g, "\n") : null,
            preview: (text) => text.split("\n", 1)[0] + "\nReview the NPC in Shadowdark\u2019s monster importer before importing." + folder,
            async apply(text, _ctx, current) {
              opened = new Form();
              await opened.render({ force: true });
              const root = opened.element;
              const field = root?.querySelector?.('textarea[name="monsterText"]');
              if (!opened.rendered || !root?.isConnected || root.ownerDocument !== view.activeElement.ownerDocument || !require_field_targets()._clipboardIterateApplicationInstances().includes(opened) || !current(root)) return false;
              if (!field?.isConnected || field.value || field.disabled || field.readOnly) {
                ui.notifications.warn("The monster field is unavailable or already contains text. Review it before pasting manually.");
                return false;
              }
              field.value = text;
              return [];
            }
          });
        }
      };
      module.exports = { shadowdark, isShadowdarklingsJson, isShadowdarkMonsterBlock };
    }
  });

  // src/integrations/index.js
  var require_integrations = __commonJS({
    "src/integrations/index.js"(exports, module) {
      var { IntegrationRegistry } = require_registry();
      var { gestureUploads, validUploadRoute } = require_gesture_uploads();
      var { collectCreatedDocuments } = require_created_documents();
      var registry = new IntegrationRegistry();
      function initIntegrations() {
        const builtIns = [
          require_quick_insert().quickInsert,
          require_tagger().tagger,
          require_sequencer().sequencer,
          require_monks_active_tiles().monksActiveTiles,
          require_tidy5e().tidy5e,
          require_tokenizer().tokenizer,
          require_shadowdark().shadowdark
        ];
        for (const adapter of builtIns) {
          if (!adapter.moduleId || game.modules.get(adapter.moduleId)?.active) registry.register(adapter, true);
        }
        registry.initAll();
      }
      function registerIntegration(adapter) {
        return registry.register(adapter);
      }
      async function uploadFile(file, route = "") {
        const { _clipboardExecutePasteWorkflow } = require_workflow_runner();
        const { canUpload } = require_document_files();
        const user = game.user;
        const current = () => game.ready !== false && game.user === user && canUpload();
        if (registry.inspecting || !validUploadRoute(route) || !file?.size || !current()) {
          throw new Error("Upload unavailable.");
        }
        let path;
        const completed = await _clipboardExecutePasteWorkflow(async () => {
          const uploads = gestureUploads([file], [route], current);
          try {
            uploads.start();
            path = await uploads.ensureUploaded(file, route);
            return true;
          } finally {
            await uploads.close();
          }
        }, { respectCopiedObjects: false, privateChat: true, notifyError: false });
        if (!completed || !path) throw new Error("Upload unavailable.");
        return path;
      }
      function coreAction(target, kind, label, workflow) {
        return {
          id: "core:" + target + "-" + kind,
          label,
          kind,
          priority: 10,
          icon: "fa-solid fa-paste",
          async execute() {
            const { result, documents, kind: resolvedKind } = await collectCreatedDocuments(workflow);
            this.result = result;
            this.kind = resolvedKind ?? kind;
            return documents;
          }
        };
      }
      async function runCoreAction(target, kind, workflow, draft = "") {
        if (!registry.entries.size) return workflow();
        const links = draft.match(/https?:\/\/[^\s<>"']+/gi);
        if (links?.some(require_link_policy().isPrivateLink)) return workflow();
        const action = coreAction(target, kind, "Paste", workflow);
        const docs = await action.execute();
        await registry.notifyDocumentsCreated(docs, { target, kind: action.kind });
        return action.result;
      }
      module.exports = { registry, initIntegrations, registerIntegration, uploadFile, coreAction, runCoreAction };
    }
  });

  // src/support/api.js
  var require_api = __commonJS({
    "src/support/api.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var { _clipboardGetReadinessReport } = require_readiness();
      var { _clipboardCollectSupportBundle } = require_bundle();
      var { _clipboardCollectMediaAuditReport } = require_media_audit();
      var { registerIntegration, uploadFile } = require_integrations();
      function _clipboardCreateRuntimeApi() {
        return Object.freeze({
          registerIntegration,
          uploadFile,
          registerPasteTarget: require_target_registry().registerPasteTarget,
          getReadinessReport: () => _clipboardGetReadinessReport(),
          collectSupportBundle: () => _clipboardCollectSupportBundle(),
          collectMediaAuditReport: (filters) => _clipboardCollectMediaAuditReport(filters)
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
        _clipboardRegisterRuntimeApi
      };
    }
  });

  // src/support/apps.js
  var require_apps = __commonJS({
    "src/support/apps.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_FORM_APPLICATION,
        CLIPBOARD_IMAGE_TITLE
      } = require_constants();
      var { FoundryPasteEaterDestinationConfig } = require_config_app();
      var { FoundryPasteEaterRecommendedDefaultsConfig } = require_recommended_defaults();
      var { _clipboardCollectSupportBundle, _clipboardDownloadSupportBundle } = require_bundle();
      var { _clipboardCollectMediaAuditReport, _clipboardDownloadMediaAuditReport } = require_media_audit();
      var { _clipboardGetReadinessReport } = require_readiness();
      var { artifactChoices, sharingChoices } = require_usage();
      var { requireGM } = require_privacy();
      var FoundryPasteEaterReadinessSupportConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        static get defaultOptions() {
          return foundry.utils.mergeObject(super.defaultOptions, {
            id: "foundry-paste-eater-readiness-support",
            title: `${CLIPBOARD_IMAGE_TITLE}: Readiness & Support`,
            template: "modules/foundry-paste-eater/templates/readiness-support.hbs",
            width: 720,
            height: "auto",
            closeOnSubmit: false,
            submitOnChange: false
          });
        }
        getData() {
          const report = _clipboardGetReadinessReport();
          return {
            report,
            statusCounts: report.statusCounts,
            sections: report.sections
          };
        }
        activateListeners(html) {
          super.activateListeners(html);
          html.find('[data-action="open-upload-destination"]').on("click", (event) => this._onOpenUploadDestination(event));
          html.find('[data-action="open-recommended-defaults"]').on("click", (event) => this._onOpenRecommendedDefaults(event));
          html.find('[data-action="download-support-bundle"]').on("click", (event) => this._onDownloadSupportBundle(event));
        }
        async _onOpenUploadDestination(event) {
          event.preventDefault();
          const app = new FoundryPasteEaterDestinationConfig();
          await app.render(true);
        }
        async _onOpenRecommendedDefaults(event) {
          event.preventDefault();
          const app = new FoundryPasteEaterRecommendedDefaultsConfig();
          await app.render(true);
        }
        _onDownloadSupportBundle(event) {
          event.preventDefault();
          const bundle = _clipboardCollectSupportBundle();
          _clipboardDownloadSupportBundle(bundle);
          ui.notifications.info(`${CLIPBOARD_IMAGE_TITLE}: Downloaded a support bundle.`);
        }
      };
      var FoundryPasteEaterUploadedMediaAuditConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        filters = {};
        static get defaultOptions() {
          return foundry.utils.mergeObject(super.defaultOptions, {
            id: "foundry-paste-eater-uploaded-media-audit",
            title: `${CLIPBOARD_IMAGE_TITLE}: Uploaded Media Audit`,
            template: "modules/foundry-paste-eater/templates/uploaded-media-audit.hbs",
            width: 760,
            height: "auto",
            closeOnSubmit: false,
            submitOnChange: false
          });
        }
        getData() {
          const report = _clipboardCollectMediaAuditReport(this.filters);
          const { usage } = report;
          const bytes = (count) => count === null ? "Unknown" : count.toLocaleString() + " B";
          return {
            report,
            usage,
            artifactChoices,
            sharingChoices,
            roots: Object.fromEntries(report.uploadRoots.map((root) => [root.key, root.label])),
            used: bytes(usage.provider.usedBytes),
            limit: bytes(usage.provider.limitBytes),
            remaining: bytes(usage.provider.remainingBytes),
            groups: report.groups,
            summary: report.summary,
            uploadRoots: report.uploadRoots
          };
        }
        activateListeners(html) {
          super.activateListeners(html);
          html.find('[data-action="refresh-audit"]').on("click", (event) => {
            event.preventDefault();
            requireGM();
            const { elements } = event.currentTarget.form;
            const days = Number(elements.days.value);
            if (!Number.isSafeInteger(days) || days < 0) return ui.notifications.warn("Use whole days from zero.");
            this.filters = { rootKey: elements.rootKey.value, kind: elements.kind.value, sharing: elements.sharing.value, days };
            this.render(true);
          });
          html.find('[data-action="download-media-audit"]').on("click", (event) => this._onDownloadMediaAudit(event));
        }
        _onDownloadMediaAudit(event) {
          event.preventDefault();
          const report = _clipboardCollectMediaAuditReport(this.filters);
          _clipboardDownloadMediaAuditReport(report);
          ui.notifications.info(`${CLIPBOARD_IMAGE_TITLE}: Downloaded the uploaded media audit report.`);
        }
      };
      module.exports = {
        FoundryPasteEaterReadinessSupportConfig,
        FoundryPasteEaterUploadedMediaAuditConfig
      };
    }
  });

  // src/support.js
  var require_support = __commonJS({
    "src/support.js"(exports, module) {
      module.exports = {
        ...require_known_roots(),
        ...require_readiness(),
        ...require_bundle(),
        ...require_media_audit(),
        ...require_api(),
        ...require_apps()
      };
    }
  });

  // src/storage/image-profiles.js
  var require_image_profiles = __commonJS({
    "src/storage/image-profiles.js"(exports, module) {
      var sizes = [
        ["avatar", 16, 512, 256],
        ["portrait", 16, 1024, 512],
        ["token", 16, 1024, 512],
        ["icon", 8, 256, 96],
        ["card", 24, 2048, 2048],
        ["handout", 24, 2048, 2048]
      ];
      var imageProfiles = sizes.map(([field, sourceMiB, edge, outputKiB]) => ({
        field,
        family: "image",
        mode: "optimize",
        source: sourceMiB * 1024 ** 2,
        edge,
        output: outputKiB * 1024,
        stripMetadata: true,
        scale: "down",
        codecs: ["webp", "png", "jpeg"],
        quality: 0.72,
        qualities: [0.86, 0.8, 0.72]
      }));
      module.exports = { imageProfiles };
    }
  });

  // src/settings/upload-panel.js
  var require_upload_panel = __commonJS({
    "src/settings/upload-panel.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_FORM_APPLICATION } = require_constants();
      var { _clipboardGetSetting } = require_schema();
      var { parseProfile, validateProfile, effectiveRule, fields, roles, sources, families } = require_upload_rules();
      var examples = [
        ...require_image_profiles().imageProfiles,
        { family: "image", field: "map", mode: "review", output: 33554432, keepOriginal: true },
        { family: "audio", field: "audio", mode: "retain", output: 8388608 }
      ];
      var saved = () => _clipboardGetSetting("upload-rules") || "{}";
      function renderUploads() {
        if (!game.user.isGM) return;
        const initial = saved();
        let original;
        try {
          original = parseProfile(initial);
        } catch {
          original = null;
        }
        const dialog = document.createElement("dialog");
        dialog.className = "pe-paste-rules pe-uploads";
        dialog.setAttribute("aria-label", "Uploads");
        dialog.innerHTML = '<h2>Uploads</h2><p>Module checks only. Every matching limit applies. Save to change future uploads.</p><fieldset><legend>Try an example</legend></fieldset><output aria-live="polite"></output><details><summary>Compare with saved rules</summary><pre></pre></details><div class="pe-upload-tools"><input type="search" aria-label="Search rules" placeholder="Search rules"><button type="button">Add rule</button><button type="button">Preview examples</button></div><div class="pe-upload-rows"></div><p>Use JSON for each rule. Modes include retain, review, optimize and deny. Sizes are bytes.</p><footer><button type="button">Export</button><button type="button">Cancel</button><button type="button">Save changes</button></footer>';
        const [add, preview, download, cancel, save] = dialog.querySelectorAll("button");
        const search = dialog.querySelector("input");
        const list = dialog.querySelector(".pe-upload-rows");
        const output = dialog.querySelector("output");
        const diff = dialog.querySelector("pre");
        const context = {};
        for (const [key, options] of Object.entries({
          role: roles,
          field: fields,
          destination: sources,
          family: families,
          mime: "image/png",
          format: "png",
          user: "",
          bytes: "1048576"
        })) {
          const label = document.createElement("label");
          label.textContent = key;
          const input = document.createElement(typeof options === "string" ? "input" : "select");
          if (typeof options === "string") input.value = options;
          else for (const value of options) input.append(new Option(value, value));
          context[key] = input.value;
          input.oninput = () => {
            context[key] = input.value;
            refresh();
          };
          label.append(input);
          dialog.querySelector("fieldset").append(label);
        }
        function draft() {
          const [host, ...rules] = Array.from(list.querySelectorAll("textarea"), (field) => JSON.parse(field.value));
          if (!host || typeof host !== "object" || Array.isArray(host)) throw new Error();
          return validateProfile(JSON.stringify({ host, rules }));
        }
        function refresh() {
          save.disabled = download.disabled = true;
          diff.textContent = "";
          for (const row2 of list.querySelectorAll("div")) {
            row2.hidden = !row2.querySelector("textarea").value.toLowerCase().includes(search.value.trim().toLowerCase());
          }
          try {
            const profile = draft();
            const { rule, matches, winner } = effectiveRule(profile, context);
            const action = Number(context.bytes) > rule.source ? "deny (source bytes)" : rule.mode;
            output.textContent = action + " \xB7 " + winner + " \xB7 matches " + (matches.join(", ") || "defaults") + " \xB7 " + rule.source + " B in / " + rule.output + " B out \xB7 " + rule.edge + " px \xB7 " + rule.pixels + " pixels";
            const before = JSON.stringify(original, null, 2);
            const after = JSON.stringify(profile, null, 2);
            diff.textContent = "Effective rule\n" + JSON.stringify(rule, null, 2) + "\nSaved\n" + (original ? before : "Invalid profile") + "\nProposed\n" + after;
            save.disabled = before === after;
            download.disabled = false;
          } catch (error) {
            output.textContent = error.clipboardBudget ? error.message : "Enter a valid JSON object in each row.";
          }
        }
        function row(value, host = false) {
          const div = document.createElement("div");
          const label = document.createElement("label");
          const field = document.createElement("textarea");
          const reset = document.createElement("button");
          label.textContent = host ? "Host limits (declared)" : "Rule " + list.children.length;
          field.value = JSON.stringify(value);
          field.rows = 2;
          field.spellcheck = false;
          field.oninput = refresh;
          reset.textContent = "Reset";
          reset.onclick = () => {
            if (host) field.value = "{}";
            else div.remove();
            Array.from(list.querySelectorAll("label")).forEach((label2, i) => {
              if (i) label2.firstChild.textContent = "Rule " + i;
            });
            refresh();
          };
          label.append(field);
          div.append(label, reset);
          list.append(div);
          return field;
        }
        function replace(rules) {
          search.value = "";
          list.replaceChildren();
          row(original?.host || {}, true);
          for (const rule of rules) row(rule);
          refresh();
        }
        replace(original?.rules || []);
        if (!original) output.textContent = "Saved profile is invalid. Review the replacement before saving.";
        search.oninput = refresh;
        add.onclick = () => {
          search.value = "";
          row({ mode: "retain" }).focus();
          refresh();
        };
        preview.onclick = () => replace(examples);
        download.onclick = () => {
          if (!game.user.isGM) return;
          const profile = draft();
          const rules = profile.rules.filter((row2) => !row2.user).map((row2) => {
            const copy = { ...row2 };
            delete copy.attribution;
            return copy;
          });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(new Blob([JSON.stringify({ host: profile.host, rules }, null, 2)], { type: "application/json" }));
          link.download = "upload-rules.json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
        };
        cancel.onclick = () => dialog.close();
        save.onclick = async () => {
          if (!game.user.isGM || saved() !== initial) {
            output.textContent = "Settings changed. Reopen Uploads to review the current rules.";
            return;
          }
          save.disabled = true;
          try {
            await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "upload-rules", JSON.stringify(draft()));
            dialog.close();
          } catch {
            output.textContent = "Could not save. Check your access and review the rules.";
            save.disabled = false;
          }
        };
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
        return dialog;
      }
      var UploadRulesConfig = class extends CLIPBOARD_IMAGE_FORM_APPLICATION {
        render() {
          return renderUploads();
        }
      };
      module.exports = { UploadRulesConfig };
    }
  });

  // src/settings/register.js
  var require_register = __commonJS({
    "src/settings/register.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var { FoundryPasteEaterDestinationConfig } = require_config_app();
      var { FoundryPasteEaterRecommendedDefaultsConfig } = require_recommended_defaults();
      var {
        FoundryPasteEaterReadinessSupportConfig,
        FoundryPasteEaterUploadedMediaAuditConfig
      } = require_support();
      var {
        CLIPBOARD_IMAGE_SETTINGS_SCHEMA,
        _clipboardGetShippedDefaultValue
      } = require_schema();
      var { _clipboardRefreshUiForSettingsChange } = require_policy();
      function _clipboardRegisterSettings() {
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "upload-destination", {
          name: "Upload destination",
          label: "Configure",
          hint: "Choose the file store and folder used for pasted media. Supports User Data, The Forge, and Foundry-configured S3-compatible storage through Foundry's native file picker.",
          icon: "fa-solid fa-folder-tree",
          type: FoundryPasteEaterDestinationConfig,
          restricted: true
        });
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "recommended-defaults", {
          name: "Apply recommended defaults",
          label: "Review",
          hint: "Review and apply the current recommended world behavior defaults without changing the upload destination or client settings.",
          icon: "fa-solid fa-wand-magic-sparkles",
          type: FoundryPasteEaterRecommendedDefaultsConfig,
          restricted: true
        });
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "readiness-support", {
          name: "Readiness & Support",
          label: "Open",
          hint: "Review clipboard/browser capability, storage readiness, player upload prerequisites, and a downloadable support bundle without changing world data.",
          icon: "fa-solid fa-shield-heart",
          type: FoundryPasteEaterReadinessSupportConfig,
          restricted: true
        });
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "uploaded-media-audit", {
          name: "Uploaded Media Audit",
          label: "Open",
          hint: "Review current world references to media under the module's configured upload roots and export the audit as JSON.",
          icon: "fa-solid fa-photo-film",
          type: FoundryPasteEaterUploadedMediaAuditConfig,
          restricted: true
        });
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "paste-defaults", {
          name: "Paste defaults",
          label: "Review rules",
          restricted: true,
          hint: "Choose what happens when pasting into a target, with exceptions by media type.",
          icon: "fa-solid fa-paste",
          type: require_paste_rules().PasteRulesConfig
        });
        game.settings.registerMenu(CLIPBOARD_IMAGE_MODULE_ID, "upload-rules-config", {
          name: "Uploads",
          label: "Review upload rules",
          restricted: true,
          hint: "Preview per-field limits and compare changes before applying them.",
          icon: "fa-solid fa-sliders",
          type: require_upload_panel().UploadRulesConfig
        });
        for (const setting of CLIPBOARD_IMAGE_SETTINGS_SCHEMA) {
          const choices = typeof setting.choices === "function" ? setting.choices() : setting.choices;
          const refreshTargets = Array.isArray(setting.refreshTargets) ? setting.refreshTargets : [];
          const onChange = refreshTargets.length ? () => _clipboardRefreshUiForSettingsChange({
            sceneControls: refreshTargets.includes("sceneControls"),
            chat: refreshTargets.includes("chat")
          }) : void 0;
          game.settings.register(CLIPBOARD_IMAGE_MODULE_ID, setting.key, {
            name: setting.name,
            hint: setting.hint,
            scope: setting.scope,
            config: setting.config,
            type: setting.type,
            default: _clipboardGetShippedDefaultValue(setting.key),
            ...choices ? { choices } : {},
            ...onChange ? { onChange } : {}
          });
        }
      }
      module.exports = {
        _clipboardRegisterSettings
      };
    }
  });

  // src/settings.js
  var require_settings = __commonJS({
    "src/settings.js"(exports, module) {
      module.exports = {
        ...require_schema(),
        ...require_paste_rules(),
        ...require_upload_rules(),
        ...require_recommended_defaults(),
        ...require_policy(),
        ...require_migrations(),
        ...require_register()
      };
    }
  });

  // src/canvas/eligibility.js
  var require_eligibility = __commonJS({
    "src/canvas/eligibility.js"(exports, module) {
      var {
        _clipboardCanUseCanvasMedia,
        _clipboardCanCreateTokens,
        _clipboardCanCreateTiles,
        _clipboardCanReplaceTokens,
        _clipboardCanReplaceTiles
      } = require_settings();
      function _clipboardCanUserModifyDocument(document2, action = "update") {
        if (!document2) return false;
        if (game.user?.isGM) return true;
        if (typeof document2.canUserModify === "function") {
          return Boolean(document2.canUserModify(game.user, action));
        }
        if (typeof document2.testUserPermission === "function") {
          return Boolean(document2.testUserPermission(game.user, "OWNER"));
        }
        if (typeof document2.isOwner === "boolean") {
          return document2.isOwner;
        }
        return false;
      }
      function _clipboardCanReplaceDocument(documentName, document2) {
        if (!document2 || document2.locked) return false;
        if (documentName === "Token") {
          if (!_clipboardCanReplaceTokens()) return false;
          if (game.user?.isGM) return true;
          return _clipboardCanUserModifyDocument(document2, "update") || _clipboardCanUserModifyDocument(document2?.actor, "update");
        }
        if (documentName === "Tile") {
          return _clipboardCanReplaceTiles() && _clipboardCanUserModifyDocument(document2, "update");
        }
        if (documentName === "Note") {
          return _clipboardCanUseCanvasMedia() && _clipboardCanUserModifyDocument(document2, "update");
        }
        return false;
      }
      function _clipboardGetAllScenesForLinkedTokenUpdates() {
        if (Array.isArray(game?.scenes?.contents) && game.scenes.contents.length) {
          return game.scenes.contents.filter(Boolean);
        }
        return canvas?.scene ? [canvas.scene] : [];
      }
      function _clipboardCanIncludeLinkedToken(scene, token) {
        if (!scene?.updateEmbeddedDocuments || !token?.id || !_clipboardCanReplaceDocument("Token", token)) return false;
        if (game.user?.isGM) return true;
        if (token.hidden || token.object?.visible === false || scene.visible === false) return false;
        if (scene !== canvas.scene && !scene.testUserPermission?.(game.user, "OBSERVER")) return false;
        return _clipboardCanUserModifyDocument(token);
      }
      function _clipboardCanUpdateArtActor(actor) {
        return actor?.id && game.actors.get(actor.id) === actor && (game.user?.isGM || actor.visible !== false) && _clipboardCanUserModifyDocument(actor);
      }
      function _clipboardCanUpdateLinkedBatch(eligibility, scene, tokens) {
        if (canvas.scene !== eligibility.currentScene || !_clipboardGetAllScenesForLinkedTokenUpdates().includes(scene)) return false;
        for (const [id, { token, actorId }] of tokens) {
          const current = scene.getEmbeddedDocument ? scene.getEmbeddedDocument("Token", id) : scene.tokens?.contents?.find((doc) => doc.id === id);
          if (current !== token || !token.actorLink || token.actorId !== actorId || !_clipboardCanIncludeLinkedToken(scene, token) || !_clipboardCanUpdateArtActor(eligibility.actors.find((actor) => actor.id === actorId))) return false;
        }
        return true;
      }
      function _clipboardPlanLinkedTokens(selected, actorIds) {
        const byScene = /* @__PURE__ */ new Map();
        const include = (scene, token) => {
          if (!_clipboardCanIncludeLinkedToken(scene, token)) return false;
          let tokens = byScene.get(scene);
          if (!tokens) {
            tokens = /* @__PURE__ */ new Map();
            byScene.set(scene, tokens);
          }
          tokens.set(token.id, { token, actorId: token.actorId });
          return true;
        };
        for (const scene of _clipboardGetAllScenesForLinkedTokenUpdates()) {
          for (const token of scene.tokens?.contents || []) {
            if (!token.actorLink || !actorIds.has(token.actorId)) continue;
            if (!include(scene, token)) return null;
          }
        }
        for (const token of selected) {
          if (canvas.scene.getEmbeddedDocument && canvas.scene.getEmbeddedDocument("Token", token.id) !== token) return null;
          if (!include(canvas.scene, token)) return null;
        }
        return byScene;
      }
      function _clipboardGetTokenActorArtEligibility(replacementTarget, { mediaKind = "image" } = {}) {
        if (!replacementTarget?.documents?.length || replacementTarget.documentName !== "Token") {
          return {
            eligible: false,
            reason: "Actor portrait + linked token art only applies when selected tokens are being replaced.",
            actors: [],
            documents: []
          };
        }
        if (mediaKind !== "image") {
          return {
            eligible: false,
            reason: "Actor portrait + linked token art only supports pasted images. Video pastes stay scene-only.",
            actors: [],
            documents: replacementTarget.documents
          };
        }
        if ((replacementTarget.requestedCount ?? replacementTarget.documents.length) > replacementTarget.documents.length) {
          return {
            eligible: false,
            reason: "Actor portrait + linked token art requires every selected token to be editable before anything is changed.",
            actors: [],
            documents: replacementTarget.documents
          };
        }
        const actors = [];
        const seenActorIds = /* @__PURE__ */ new Set();
        for (const document2 of replacementTarget.documents) {
          const actor = document2?.actor || null;
          const actorId = actor?.id;
          if (!document2?.actorLink || document2.actorId !== actorId || !_clipboardCanUpdateArtActor(actor)) {
            return {
              eligible: false,
              reason: "Actor portrait + linked token art requires every selected token to be linked to a base Actor you can update.",
              actors: [],
              documents: replacementTarget.documents
            };
          }
          if (!seenActorIds.has(actorId)) {
            seenActorIds.add(actorId);
            actors.push(actor);
          }
        }
        const byScene = _clipboardPlanLinkedTokens(replacementTarget.documents, seenActorIds);
        if (!byScene) {
          return {
            eligible: false,
            reason: "Actor art requires access to all affected documents. Choose a scene-only replacement or ask a GM.",
            actors: [],
            documents: replacementTarget.documents
          };
        }
        return {
          eligible: true,
          byScene,
          currentScene: canvas.scene,
          reason: "",
          actors,
          documents: replacementTarget.documents
        };
      }
      function _clipboardRecheckTokenActorArtScope(target, previous) {
        const current = _clipboardGetTokenActorArtEligibility(target);
        if (!current.eligible) throw new Error(current.reason);
        if (!previous) return current;
        const changed = () => new Error("The linked Actor or Token scope changed. Review the selection and paste again.");
        if (previous.currentScene !== current.currentScene || previous.actors.length !== current.actors.length || previous.actors.some((actor) => !current.actors.includes(actor)) || previous.byScene.size !== current.byScene.size) {
          throw changed();
        }
        for (const [scene, tokens] of current.byScene) {
          const before = previous.byScene.get(scene);
          if (before?.size !== tokens.size) throw changed();
          for (const [id, { token, actorId }] of tokens) {
            const saved = before.get(id);
            if (saved?.token !== token || saved.actorId !== actorId) throw changed();
          }
        }
        return current;
      }
      function _clipboardCanCreateDocument(documentName) {
        if (documentName === "Token") return _clipboardCanCreateTokens();
        return _clipboardCanCreateTiles();
      }
      module.exports = {
        _clipboardCanUserModifyDocument,
        _clipboardCanReplaceDocument,
        _clipboardCanUpdateArtActor,
        _clipboardCanUpdateLinkedBatch,
        _clipboardGetAllScenesForLinkedTokenUpdates,
        _clipboardGetTokenActorArtEligibility,
        _clipboardRecheckTokenActorArtScope,
        _clipboardCanCreateDocument
      };
    }
  });

  // src/canvas/selection.js
  var require_selection = __commonJS({
    "src/canvas/selection.js"(exports, module) {
      var { _clipboardLog } = require_diagnostics();
      var { _clipboardCanReplaceDocument } = require_eligibility();
      function _clipboardHasCopiedObjects() {
        const layer = canvas?.activeLayer;
        const objects = layer?.clipboard?.objects;
        return Boolean(objects?.length || objects?.size);
      }
      function _clipboardGetControlledPlaceables(layer) {
        const controlledObjects = layer?.controlledObjects;
        if (controlledObjects?.size && typeof controlledObjects.values === "function") {
          return Array.from(controlledObjects.values()).filter(Boolean);
        }
        const controlled = layer?.controlled;
        if (Array.isArray(controlled)) return controlled.filter(Boolean);
        if (controlled instanceof Map) return Array.from(controlled.values()).filter(Boolean);
        if (controlled instanceof Set) return Array.from(controlled.values()).filter(Boolean);
        if (controlled && typeof controlled.values === "function") {
          return Array.from(controlled.values()).filter(Boolean);
        }
        if (controlled && typeof controlled[Symbol.iterator] === "function") {
          return Array.from(controlled).filter(Boolean);
        }
        return [];
      }
      var CLIPBOARD_IMAGE_REPLACEMENT_ORDER = {
        Token: ["Token", "Tile", "Note"],
        Tile: ["Tile", "Token", "Note"],
        Note: ["Note", "Token", "Tile"]
      };
      function _clipboardGetReplacementOrder(activeDocumentName = "Tile") {
        return CLIPBOARD_IMAGE_REPLACEMENT_ORDER[activeDocumentName] || CLIPBOARD_IMAGE_REPLACEMENT_ORDER.Tile;
      }
      function _clipboardGetActiveDocumentName() {
        if (canvas?.activeLayer === canvas?.tokens) return "Token";
        if (canvas?.activeLayer === canvas?.notes) return "Note";
        return "Tile";
      }
      function _clipboardResolveReplacementTargetFromCandidates(activeDocumentName = _clipboardGetActiveDocumentName(), replacementCandidates = {}) {
        for (const documentName of _clipboardGetReplacementOrder(activeDocumentName)) {
          const candidate = replacementCandidates?.[documentName] || null;
          const requestedCount = candidate?.requestedCount ?? candidate?.documents?.length ?? 0;
          if (!requestedCount) continue;
          const documents = Array.isArray(candidate?.documents) ? candidate.documents.filter(Boolean) : [];
          return {
            documentName,
            documents,
            ...candidate.selectedDocuments && { selectedDocuments: candidate.selectedDocuments },
            requestedCount,
            blocked: documents.length < 1
          };
        }
        return null;
      }
      function _clipboardGetReplacementTarget(activeDocumentName = _clipboardGetActiveDocumentName()) {
        const layerLookup = {
          Token: canvas?.tokens,
          Tile: canvas?.tiles,
          Note: canvas?.notes
        };
        const replacementCandidates = {};
        for (const documentName of _clipboardGetReplacementOrder(activeDocumentName)) {
          const layer = layerLookup[documentName];
          const controlledPlaceables = _clipboardGetControlledPlaceables(layer);
          const documents = controlledPlaceables.map((placeable) => placeable.document).filter(Boolean);
          _clipboardLog("debug", "Evaluating controlled placeables for replacement", {
            activeDocumentName,
            candidateDocumentName: documentName,
            layerName: layer?.options?.name || layer?.name || null,
            controlledType: layer?.controlled?.constructor?.name || typeof layer?.controlled,
            controlledCount: controlledPlaceables.length,
            controlledIds: controlledPlaceables.map((placeable) => placeable.document?.id || placeable.id || null),
            controlledObjectsSize: layer?.controlledObjects?.size ?? null
          });
          if (!controlledPlaceables.length) continue;
          const eligibleDocuments = documents.filter((document2) => _clipboardCanReplaceDocument(documentName, document2));
          _clipboardLog("debug", "Resolved eligible replacement documents", {
            activeDocumentName,
            candidateDocumentName: documentName,
            requestedCount: documents.length,
            eligibleIds: eligibleDocuments.map((document2) => document2.id),
            blocked: eligibleDocuments.length < 1
          });
          replacementCandidates[documentName] = {
            documents: eligibleDocuments,
            selectedDocuments: documents,
            requestedCount: controlledPlaceables.length
          };
        }
        return _clipboardResolveReplacementTargetFromCandidates(activeDocumentName, replacementCandidates);
      }
      module.exports = {
        _clipboardHasCopiedObjects,
        _clipboardGetControlledPlaceables,
        _clipboardGetReplacementOrder,
        _clipboardGetActiveDocumentName,
        _clipboardResolveReplacementTargetFromCandidates,
        _clipboardGetReplacementTarget
      };
    }
  });

  // src/canvas/create-strategies.js
  var require_create_strategies = __commonJS({
    "src/canvas/create-strategies.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { _clipboardLog } = require_diagnostics();
      var {
        _clipboardGetTileVideoData,
        _clipboardScaleTileDimensions,
        _clipboardScaleTokenDimensions
      } = require_media();
      var { _clipboardGetHiddenMode } = require_state();
      var {
        _clipboardShouldCreateBackingActors,
        _clipboardGetConfiguredPastedTokenActorType,
        _clipboardShouldLockPastedTokenRotation
      } = require_settings();
      var {
        CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK
      } = require_constants();
      var { _clipboardGetControlledPlaceables } = require_selection();
      var {
        _clipboardGetActorDocumentClass,
        _clipboardPromptPastedTokenActorType,
        _clipboardResolvePastedTokenActorType
      } = require_actor_types();
      function _clipboardGetDefaultActorType() {
        return _clipboardResolvePastedTokenActorType(_clipboardGetConfiguredPastedTokenActorType());
      }
      function _clipboardGetTokenPosition(mousePos) {
        return canvas?.grid?.getTopLeftPoint?.(mousePos) || mousePos;
      }
      function _clipboardGetPastedDocumentName(path) {
        const rawName = String(path || "").split("/").pop() || "";
        let decodedName = rawName;
        try {
          decodedName = decodeURIComponent(rawName);
        } catch (error) {
          decodedName = rawName;
        }
        const withoutQuery = decodedName.split(/[?#]/, 1)[0] || decodedName;
        const trimmedName = withoutQuery.replace(/\.[^.]+$/, "").trim();
        const normalizedName = trimmedName.replace(/-\d{10,}$/, "").trim();
        return normalizedName || trimmedName || "Pasted Media";
      }
      function _clipboardGetPastedTokenActorImage(path, mediaKind) {
        if (mediaKind !== "video") return path;
        return _clipboardGetActorDocumentClass()?.DEFAULT_ICON || CONST?.DEFAULT_TOKEN || "icons/svg/mystery-man.svg";
      }
      async function _clipboardCreatePastedTokenActor({ path, mediaKind, width, height }) {
        return _clipboardCreatePastedTokenActorWithType({
          path,
          mediaKind,
          width,
          height,
          actorType: _clipboardGetDefaultActorType()
        });
      }
      async function _clipboardCreatePastedTokenActorWithType({ path, mediaKind, width, height, actorType = null }) {
        const ActorDocument = _clipboardGetActorDocumentClass();
        if (!ActorDocument?.create) {
          throw new Error("Actor creation is unavailable for pasted tokens.");
        }
        const name = _clipboardGetPastedDocumentName(path);
        const actorImage = _clipboardGetPastedTokenActorImage(path, mediaKind);
        const lockRotation = _clipboardShouldLockPastedTokenRotation();
        const actorData = {
          name,
          img: actorImage,
          prototypeToken: {
            name,
            texture: {
              src: path
            },
            width,
            height,
            lockRotation
          }
        };
        if (actorType) actorData.type = actorType;
        _clipboardLog("debug", "Creating backing actor for pasted token", {
          actorType,
          actorImage,
          mediaKind,
          name,
          path,
          width,
          height
        });
        const actor = await ActorDocument.create(actorData);
        if (!actor?.id) {
          throw new Error("Failed to create a backing Actor for the pasted token.");
        }
        _clipboardLog("info", "Created backing actor for pasted token", {
          actorId: actor.id,
          actorType,
          actorImage,
          mediaKind,
          name,
          path,
          width,
          height
        });
        return recordCreated(actor);
      }
      async function _clipboardResolvePastedTokenCreationChoice(frame) {
        if (!_clipboardShouldCreateBackingActors()) return { createBackingActor: false, actorType: null };
        const configuredType = _clipboardGetConfiguredPastedTokenActorType();
        if (configuredType === CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK) {
          return _clipboardPromptPastedTokenActorType(frame);
        }
        return {
          createBackingActor: true,
          actorType: _clipboardResolvePastedTokenActorType(configuredType)
        };
      }
      var CLIPBOARD_IMAGE_PLACEABLE_STRATEGIES = {
        Token: {
          documentName: "Token",
          getControlledDocuments: () => _clipboardGetControlledPlaceables(canvas?.tokens).map((token) => token.document),
          getLayer: () => canvas?.tokens,
          createData: async ({ path, imgWidth, imgHeight, mousePos, mediaKind, creationChoice }) => {
            const snappedPosition = _clipboardGetTokenPosition(mousePos);
            const dimensions = _clipboardScaleTokenDimensions(imgWidth, imgHeight);
            const choice = creationChoice ?? await _clipboardResolvePastedTokenCreationChoice();
            if (!choice) return null;
            const lockRotation = _clipboardShouldLockPastedTokenRotation();
            const actor = choice.createBackingActor ? await _clipboardCreatePastedTokenActorWithType({
              path,
              mediaKind,
              width: dimensions.width,
              height: dimensions.height,
              actorType: choice.actorType
            }) : null;
            const tokenData = {
              name: actor?.name || _clipboardGetPastedDocumentName(path),
              texture: {
                src: path
              },
              width: dimensions.width,
              height: dimensions.height,
              x: snappedPosition.x,
              y: snappedPosition.y,
              hidden: _clipboardGetHiddenMode(),
              locked: false,
              lockRotation
            };
            if (actor?.id) {
              tokenData.actorId = actor.id;
              tokenData.actorLink = true;
            }
            return [tokenData];
          }
        },
        Tile: {
          documentName: "Tile",
          getControlledDocuments: () => _clipboardGetControlledPlaceables(canvas?.tiles).map((tile) => tile.document),
          getLayer: () => canvas?.tiles,
          createData: ({ path, imgWidth, imgHeight, mousePos, mediaKind }) => {
            const dimensions = _clipboardScaleTileDimensions(imgWidth, imgHeight, canvas.dimensions);
            const { sceneX = 0, sceneY = 0, sceneWidth, sceneHeight } = canvas.dimensions;
            const createData = {
              texture: {
                src: path
              },
              width: dimensions.width,
              height: dimensions.height,
              x: Math.max(sceneX, Math.min(Math.round(mousePos.x), sceneX + sceneWidth - dimensions.width)),
              y: Math.max(sceneY, Math.min(Math.round(mousePos.y), sceneY + sceneHeight - dimensions.height)),
              sort: 0,
              rotation: 0,
              hidden: _clipboardGetHiddenMode(),
              locked: false
            };
            const video = _clipboardGetTileVideoData(mediaKind);
            if (video) createData.video = video;
            return [createData];
          }
        },
        Note: {
          documentName: "Note",
          getControlledDocuments: () => _clipboardGetControlledPlaceables(canvas?.notes).map((note) => note.document),
          getLayer: () => canvas?.notes
        }
      };
      function _clipboardGetPlaceableStrategy(documentName = "Tile") {
        return CLIPBOARD_IMAGE_PLACEABLE_STRATEGIES[documentName] || CLIPBOARD_IMAGE_PLACEABLE_STRATEGIES.Tile;
      }
      module.exports = {
        CLIPBOARD_IMAGE_PLACEABLE_STRATEGIES,
        _clipboardGetTokenPosition,
        _clipboardGetPastedDocumentName,
        _clipboardGetActorDocumentClass,
        _clipboardGetDefaultActorType,
        _clipboardGetPastedTokenActorImage,
        _clipboardCreatePastedTokenActor,
        _clipboardCreatePastedTokenActorWithType,
        _clipboardResolvePastedTokenCreationChoice,
        _clipboardGetPlaceableStrategy
      };
    }
  });

  // src/canvas/plan.js
  var require_plan = __commonJS({
    "src/canvas/plan.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE,
        CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN
      } = require_constants();
      var {
        _clipboardCanCreateTokens,
        _clipboardCanCreateTiles,
        _clipboardGetDefaultEmptyCanvasTarget
      } = require_settings();
      var {
        _clipboardGetActiveDocumentName,
        _clipboardResolveReplacementTargetFromCandidates,
        _clipboardGetReplacementTarget
      } = require_selection();
      var {
        _clipboardCaptureCanvasOwner,
        _clipboardIsCurrentCanvasContext,
        _clipboardCanCreateOnScene
      } = require_ownership();
      var { _clipboardGetPlaceableStrategy } = require_create_strategies();
      function _clipboardGetMousePosition() {
        if (!canvas?.mousePosition) return null;
        return {
          x: canvas.mousePosition.x,
          y: canvas.mousePosition.y
        };
      }
      function _clipboardGetCanvasCenter() {
        return {
          x: canvas.dimensions.width / 2,
          y: canvas.dimensions.height / 2
        };
      }
      function _clipboardGetCreateDocumentName(activeDocumentName = _clipboardGetActiveDocumentName(), emptyCanvasTarget = _clipboardGetDefaultEmptyCanvasTarget()) {
        switch (emptyCanvasTarget) {
          case CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN:
            return "Token";
          case CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE:
            return "Tile";
          case CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER:
          default:
            return activeDocumentName === "Note" ? "Tile" : activeDocumentName;
        }
      }
      function _clipboardResolveCanvasMediaPlan({
        activeDocumentName = _clipboardGetActiveDocumentName(),
        emptyCanvasTarget = _clipboardGetDefaultEmptyCanvasTarget(),
        replacementCandidates = null,
        canCreateTokens = _clipboardCanCreateTokens(),
        canCreateTiles = _clipboardCanCreateTiles()
      } = {}) {
        const createDocumentName = _clipboardGetCreateDocumentName(activeDocumentName, emptyCanvasTarget);
        const replacementTarget = replacementCandidates ? _clipboardResolveReplacementTargetFromCandidates(activeDocumentName, replacementCandidates) : _clipboardGetReplacementTarget(activeDocumentName);
        const canCreateDocument = createDocumentName === "Token" ? canCreateTokens : canCreateTiles;
        return {
          activeDocumentName,
          createDocumentName,
          replacementTarget,
          replacementBlocked: Boolean(replacementTarget?.blocked),
          canCreateDocument,
          shouldCreate: !replacementTarget && canCreateDocument
        };
      }
      function _clipboardResolvePasteContext({ fallbackToCenter = false, requireCanvasFocus = true } = {}) {
        const activeDocumentName = _clipboardGetActiveDocumentName();
        const mediaPlan = _clipboardResolveCanvasMediaPlan({ activeDocumentName });
        const mousePos = _clipboardGetMousePosition() || (fallbackToCenter ? _clipboardGetCanvasCenter() : null);
        return {
          ..._clipboardCaptureCanvasOwner(),
          mousePos,
          activeDocumentName,
          createDocumentName: mediaPlan.createDocumentName,
          createStrategy: mediaPlan.canCreateDocument ? _clipboardGetPlaceableStrategy(mediaPlan.createDocumentName) : null,
          replacementTarget: mediaPlan.replacementTarget,
          requireCanvasFocus
        };
      }
      function _clipboardHasCanvasFocus() {
        const gameElement = document.querySelector(".game");
        return !gameElement || document.activeElement === gameElement;
      }
      function _clipboardIsMouseWithinCanvas(mousePos) {
        return Boolean(
          Number.isFinite(mousePos?.x) && Number.isFinite(mousePos?.y) && mousePos.x >= 0 && mousePos.y >= 0 && mousePos.x <= canvas.dimensions.width && mousePos.y <= canvas.dimensions.height
        );
      }
      function _clipboardCanPasteToContext(context, { requireCreateStrategy = true } = {}) {
        if (!_clipboardIsCurrentCanvasContext(context, { allowPinned: requireCreateStrategy })) return false;
        if (context.requireCanvasFocus && !_clipboardHasCanvasFocus()) return false;
        if (context.replacementTarget?.documents?.length) return true;
        if (context.replacementTarget?.blocked) return false;
        if (requireCreateStrategy && Object.hasOwn(context, "createStrategy") && (!context.createStrategy || !_clipboardCanCreateOnScene(context.createDocumentName))) return false;
        return _clipboardIsMouseWithinCanvas(context.mousePos);
      }
      function _clipboardPrepareCreateLayer(context) {
        if (!context.replacementTarget) {
          context.createStrategy.getLayer()?.activate?.();
        }
      }
      module.exports = {
        _clipboardGetMousePosition,
        _clipboardGetCanvasCenter,
        _clipboardGetCreateDocumentName,
        _clipboardResolveCanvasMediaPlan,
        _clipboardResolvePasteContext,
        _clipboardHasCanvasFocus,
        _clipboardIsMouseWithinCanvas,
        _clipboardCanPasteToContext,
        _clipboardPrepareCreateLayer
      };
    }
  });

  // src/canvas/actor-art.js
  var require_actor_art = __commonJS({
    "src/canvas/actor-art.js"(exports, module) {
      var { _clipboardDescribeReplacementTarget, _clipboardLog } = require_diagnostics();
      var { _clipboardGetTileVideoData } = require_media();
      var {
        _clipboardCanUpdateArtActor,
        _clipboardCanUpdateLinkedBatch,
        _clipboardRecheckTokenActorArtScope
      } = require_eligibility();
      async function _clipboardReplaceControlledTokenActorArt(path, replacementTarget, options = {}) {
        const eligibility = _clipboardRecheckTokenActorArtScope(replacementTarget, options.eligibility);
        _clipboardLog("info", "Replacing actor portrait and linked token art", {
          actorIds: eligibility.actors.map((actor) => actor.id || null),
          replacementTarget: _clipboardDescribeReplacementTarget(replacementTarget),
          path
        });
        let actorsUpdated = 0;
        let tokensUpdated = 0;
        const changed = () => new Error("The linked Actor or Token scope changed. Check the selection before trying again.");
        try {
          for (const actor of eligibility.actors) {
            if (!_clipboardCanUpdateArtActor(actor)) throw changed();
            await actor.update({
              img: path,
              "prototypeToken.texture.src": path
            });
            actorsUpdated++;
          }
          for (const [scene, tokens] of eligibility.byScene) {
            if (!_clipboardCanUpdateLinkedBatch(eligibility, scene, tokens)) throw changed();
            const updates = Array.from(tokens.keys(), (id) => ({ _id: id, "texture.src": path }));
            await scene.updateEmbeddedDocuments("Token", updates);
            tokensUpdated += updates.length;
          }
        } catch (error) {
          if (!actorsUpdated && !tokensUpdated) throw error;
          const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
          throw new Error(`${error.message} Already updated ${count(actorsUpdated, "Actor")} and ${count(tokensUpdated, "Token")}.`, { cause: error });
        }
        return true;
      }
      async function _clipboardReplaceControlledMedia(path, replacementTarget, mediaKind, options = {}) {
        if (!replacementTarget) return false;
        if (options.mode === "actor-art" && replacementTarget.documentName === "Token" && mediaKind === "image") {
          return _clipboardReplaceControlledTokenActorArt(path, replacementTarget, options);
        }
        const updates = replacementTarget.documents.map((document2) => {
          const update = {
            _id: document2.id,
            "texture.src": path
          };
          if (replacementTarget.documentName === "Tile" && mediaKind === "video") {
            update.video = _clipboardGetTileVideoData(mediaKind);
          }
          return update;
        });
        _clipboardLog("info", "Replacing controlled media", {
          replacementTarget: _clipboardDescribeReplacementTarget(replacementTarget),
          mediaKind,
          path
        });
        await canvas.scene.updateEmbeddedDocuments(replacementTarget.documentName, updates);
        return true;
      }
      module.exports = {
        _clipboardReplaceControlledTokenActorArt,
        _clipboardReplaceControlledMedia
      };
    }
  });

  // src/context.js
  var require_context = __commonJS({
    "src/context.js"(exports, module) {
      module.exports = {
        ...require_selection(),
        ...require_ownership(),
        ...require_eligibility(),
        ...require_actor_types(),
        ...require_create_strategies(),
        ...require_plan(),
        ...require_actor_art()
      };
    }
  });

  // src/diagnostics/describers.js
  var require_describers = __commonJS({
    "src/diagnostics/describers.js"(exports, module) {
      function _clipboardDescribeFile(file) {
        if (!file) return null;
        return {
          name: /[\\/:]/.test(file.name) ? null : file.name || null,
          type: file.type || null,
          size: file.size ?? null
        };
      }
      function _clipboardDescribeDestinationForLog(destination) {
        if (!destination) return null;
        return {
          storedSource: destination.storedSource,
          source: destination.source,
          target: destination.target,
          bucket: destination.bucket || null,
          endpoint: destination.endpoint || null
        };
      }
      function _clipboardDescribeReplacementTarget(replacementTarget) {
        if (!replacementTarget) return null;
        return {
          documentName: replacementTarget.documentName,
          ids: replacementTarget.documents.map((document2) => document2.id),
          requestedCount: replacementTarget.requestedCount ?? replacementTarget.documents.length,
          blocked: Boolean(replacementTarget.blocked)
        };
      }
      function _clipboardDescribePasteContext(context) {
        if (!context) return null;
        const { _clipboardHasCanvasFocus } = require_context();
        return {
          mousePos: context.mousePos,
          activeDocumentName: context.activeDocumentName || null,
          createDocumentName: context.createStrategy?.documentName || context.createDocumentName || null,
          replacementTarget: _clipboardDescribeReplacementTarget(context.replacementTarget),
          requireCanvasFocus: context.requireCanvasFocus,
          hasCanvasFocus: _clipboardHasCanvasFocus()
        };
      }
      function _clipboardDescribeClipboardItems(clipItems) {
        return (clipItems || []).map((item, index) => ({
          index,
          types: Array.from(item.types || [])
        }));
      }
      function _clipboardDescribeDataTransfer(dataTransfer) {
        if (!dataTransfer) return null;
        return {
          types: Array.from(dataTransfer.types || []),
          files: Array.from(dataTransfer.files || []).map(_clipboardDescribeFile),
          items: Array.from(dataTransfer.items || []).map((item) => ({
            kind: item.kind,
            type: item.type
          }))
        };
      }
      function _clipboardDescribeImageInput(imageInput) {
        if (!imageInput) return null;
        const { _clipboardGetMediaKind } = require_media();
        if (imageInput.blob) {
          return {
            source: "blob",
            ..._clipboardDescribeFile(imageInput.blob) || {},
            mediaKind: _clipboardGetMediaKind({ blob: imageInput.blob, filename: imageInput.blob.name })
          };
        }
        return {
          source: "url",
          url: imageInput.url || null,
          mediaKind: _clipboardGetMediaKind({ src: imageInput.url }),
          fallbackBlob: imageInput.fallbackBlob ? _clipboardDescribeFile(imageInput.fallbackBlob) : null
        };
      }
      function _clipboardEscapeHtml(value) {
        return foundry?.utils?.escapeHTML?.(String(value ?? "")) ?? String(value ?? "");
      }
      module.exports = {
        _clipboardDescribeFile,
        _clipboardDescribeDestinationForLog,
        _clipboardDescribeReplacementTarget,
        _clipboardDescribePasteContext,
        _clipboardDescribeClipboardItems,
        _clipboardDescribeDataTransfer,
        _clipboardDescribeImageInput,
        _clipboardEscapeHtml
      };
    }
  });

  // src/diagnostics/logging.js
  var require_logging = __commonJS({
    "src/diagnostics/logging.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_MODULE_ID,
        CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING
      } = require_constants();
      var CLIPBOARD_IMAGE_LOG_HISTORY_LIMIT = 100;
      var CLIPBOARD_IMAGE_LOG_HISTORY = [];
      function _clipboardVerboseLoggingEnabled() {
        try {
          const settingKey = `${CLIPBOARD_IMAGE_MODULE_ID}.${CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING}`;
          if (!game?.settings?.settings?.has?.(settingKey)) return false;
          return Boolean(game.settings.get(CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING));
        } catch (error) {
          return false;
        }
      }
      function _clipboardSerializeError(error) {
        if (error instanceof Error) {
          return {
            name: error.name,
            message: error.message,
            stack: error.stack
          };
        }
        return error;
      }
      function _clipboardSanitizeForReport(value, depth = 3, seen = /* @__PURE__ */ new WeakSet()) {
        const { _clipboardDescribeFile } = require_describers();
        if (value === null || value === void 0) return value;
        if (typeof value === "string") return value.replace(/(?:blob:|data:(?:image|application|video|audio)\/)[^\s"']+/gi, "[redacted]").replace(/https?:\/\/[^\s"']+/gi, (link) => require_link_policy().isPrivateLink(link) ? "[redacted]" : link).replace(/(https?:\/\/)[^/\s?#"']+@/gi, "$1[redacted]@").replace(/(https?:\/\/[^\s?#"']+)[?#][^\s"']+/gi, "$1?[redacted]");
        if (typeof value === "number" || typeof value === "boolean") return value;
        if (typeof value === "bigint") return value.toString();
        if (typeof value === "function") return `[Function ${value.name || "anonymous"}]`;
        if (value instanceof Error) return _clipboardSanitizeForReport(_clipboardSerializeError(value), depth, seen);
        if (typeof File !== "undefined" && value instanceof File) return _clipboardDescribeFile(value);
        if (typeof Blob !== "undefined" && value instanceof Blob) {
          return {
            type: value.type || null,
            size: value.size ?? null
          };
        }
        if (value instanceof URL) return _clipboardSanitizeForReport(value.toString());
        if (depth <= 0) return "[MaxDepth]";
        if (Array.isArray(value)) return value.map((entry) => _clipboardSanitizeForReport(entry, depth - 1, seen));
        if (typeof value !== "object") return String(value);
        if (seen.has(value)) return "[Circular]";
        seen.add(value);
        const output = {};
        for (const [key, entry] of Object.entries(value)) {
          output[key] = _clipboardSanitizeForReport(entry, depth - 1, seen);
        }
        seen.delete(value);
        return output;
      }
      function _clipboardRememberLogEntry(level, message, details) {
        const entry = {
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          level,
          message
        };
        if (details !== void 0) entry.details = details;
        CLIPBOARD_IMAGE_LOG_HISTORY.push(entry);
        if (CLIPBOARD_IMAGE_LOG_HISTORY.length > CLIPBOARD_IMAGE_LOG_HISTORY_LIMIT) {
          CLIPBOARD_IMAGE_LOG_HISTORY.splice(0, CLIPBOARD_IMAGE_LOG_HISTORY.length - CLIPBOARD_IMAGE_LOG_HISTORY_LIMIT);
        }
        return entry;
      }
      function _clipboardGetLogHistory() {
        return CLIPBOARD_IMAGE_LOG_HISTORY.slice();
      }
      function _clipboardLog(level, message, details) {
        if (details !== void 0) details = _clipboardSanitizeForReport(details);
        _clipboardRememberLogEntry(level, message, details);
        if ((level === "debug" || level === "info") && !_clipboardVerboseLoggingEnabled()) return;
        const logger = console[level] || console.log;
        const prefix = `Foundry Paste Eater [${level.toUpperCase()}]: ${message}`;
        if (details === void 0) {
          logger(prefix);
          return;
        }
        logger(prefix, details);
      }
      module.exports = {
        _clipboardVerboseLoggingEnabled,
        _clipboardSerializeError,
        _clipboardSanitizeForReport,
        _clipboardGetLogHistory,
        _clipboardLog
      };
    }
  });

  // src/diagnostics/reporting.js
  var require_reporting = __commonJS({
    "src/diagnostics/reporting.js"(exports, module) {
      var { CLIPBOARD_IMAGE_MODULE_ID } = require_constants();
      var {
        _clipboardVerboseLoggingEnabled,
        _clipboardSerializeError,
        _clipboardSanitizeForReport,
        _clipboardGetLogHistory,
        _clipboardLog
      } = require_logging();
      var { _clipboardEscapeHtml } = require_describers();
      var CLIPBOARD_IMAGE_ERROR_SOCKET_TYPE = "clipboard-error-report";
      function _clipboardGetSocketChannel() {
        return `module.${CLIPBOARD_IMAGE_MODULE_ID}`;
      }
      function _clipboardCreateReportId() {
        const uuid = globalThis.crypto?.randomUUID?.();
        if (uuid) return uuid;
        return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }
      function _clipboardDescribeCurrentUser() {
        return {
          id: game?.user?.id || null,
          name: game?.user?.name || game?.user?.character?.name || "Unknown User",
          role: game?.user?.role ?? null,
          isGM: Boolean(game?.user?.isGM)
        };
      }
      function _clipboardGetAttemptedContentSummary(error, options = {}) {
        return options.contentSummary || error?.clipboardContentSummary || "some content";
      }
      function _clipboardGetErrorResolution(error, options = {}) {
        const resolution = options.resolution || error?.clipboardResolution || "";
        return String(resolution || "").trim();
      }
      function _clipboardGetErrorSummary(error) {
        if (typeof error?.clipboardSummary === "string" && error.clipboardSummary.trim()) {
          return error.clipboardSummary.trim();
        }
        if (error instanceof Error && error.message) {
          return error.message;
        }
        return "Failed to handle media input. Check the console.";
      }
      function _clipboardBuildAttemptDescription(userName, contentSummary) {
        return `${userName || "Someone"} attempted to paste ${contentSummary || "some content"}`;
      }
      function _clipboardBuildErrorReport(error, options = {}) {
        const serializedError = _clipboardSerializeError(error);
        const timestamp = (/* @__PURE__ */ new Date()).toISOString();
        const shortMessage = _clipboardGetErrorSummary(error);
        const user = _clipboardDescribeCurrentUser();
        const contentSummary = _clipboardGetAttemptedContentSummary(error, options);
        const attemptDescription = _clipboardBuildAttemptDescription(user.name, contentSummary);
        const resolution = _clipboardGetErrorResolution(error, options);
        const broadcastMessage = `${attemptDescription} but encountered an error: ${shortMessage}`;
        const playerMessage = options.playerMessage || (resolution ? `${broadcastMessage} ${resolution}` : broadcastMessage);
        const gmMessage = options.gmMessage || (resolution ? `${attemptDescription}. ${resolution}` : "Foundry Paste Eater encountered an error. Review the attached logfile for full details.");
        return {
          id: _clipboardCreateReportId(),
          timestamp,
          title: options.title || "Foundry Paste Eater Error",
          operation: options.operation || null,
          contentSummary,
          attemptDescription,
          broadcastMessage,
          playerMessage,
          gmMessage,
          resolution,
          summary: shortMessage,
          user,
          world: {
            id: game?.world?.id || null,
            title: game?.world?.title || null
          },
          browser: {
            href: globalThis.location?.href || null,
            userAgent: globalThis.navigator?.userAgent || null
          },
          details: _clipboardSanitizeForReport(options.details || null),
          error: serializedError,
          logs: _clipboardGetLogHistory()
        };
      }
      function _clipboardFormatErrorReport(report) {
        const parts = [
          "Foundry Paste Eater Error Report",
          `Report ID: ${report.id}`,
          `Timestamp: ${report.timestamp}`,
          `Title: ${report.title}`,
          `Summary: ${report.summary}`,
          `Attempt: ${report.attemptDescription}`,
          `Content: ${report.contentSummary}`,
          `Broadcast Message: ${report.broadcastMessage}`,
          `Player Message: ${report.playerMessage}`,
          `GM Message: ${report.gmMessage}`,
          `Resolution: ${report.resolution}`,
          "",
          "User",
          JSON.stringify(report.user, null, 2),
          "",
          "World",
          JSON.stringify(report.world, null, 2),
          "",
          "Browser",
          JSON.stringify(report.browser, null, 2),
          "",
          "Context",
          JSON.stringify({
            operation: report.operation,
            details: report.details
          }, null, 2),
          "",
          "Error",
          JSON.stringify(report.error, null, 2),
          "",
          "Recent Log History",
          JSON.stringify(report.logs, null, 2)
        ];
        return parts.join("\n");
      }
      function _clipboardCreateReportFile(report) {
        const safeTimestamp = report.timestamp.replaceAll(":", "-");
        const filename = `foundry-paste-eater-error-${safeTimestamp}.log`;
        const content = _clipboardFormatErrorReport(report);
        const url = globalThis.URL?.createObjectURL?.(new Blob([content], { type: "text/plain" })) || "";
        return { filename, content, url };
      }
      function _clipboardDownloadReportFile(report) {
        const file = _clipboardCreateReportFile(report);
        if (!file.content) return file;
        if (typeof globalThis.saveDataToFile === "function") {
          globalThis.saveDataToFile(file.content, "text/plain", file.filename);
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
      function _clipboardOpenGmErrorDialog(report, options = {}) {
        const file = _clipboardCreateReportFile(report);
        const userName = _clipboardEscapeHtml(report.user?.name || "Unknown User");
        const summary = _clipboardEscapeHtml(report.summary || "Unknown error");
        const attemptDescription = _clipboardEscapeHtml(report.attemptDescription || `${userName} attempted to paste some content`);
        const playerMessage = _clipboardEscapeHtml(report.playerMessage || "Foundry Paste Eater encountered an error.");
        const gmMessage = _clipboardEscapeHtml(report.gmMessage || "Review the attached logfile for full details.");
        const linkMarkup = file.url ? `<p><a href="${_clipboardEscapeHtml(file.url)}" download="${_clipboardEscapeHtml(file.filename)}" target="_blank" rel="noopener">Download module logfile</a></p>` : "";
        const origin = options.receivedFromSocket ? "Another user encountered a Foundry Paste Eater error." : "This client encountered a Foundry Paste Eater error.";
        const content = `
    <div class="foundry-paste-eater-error-dialog">
      <p>${_clipboardEscapeHtml(origin)}</p>
      <p><strong>User:</strong> ${userName}</p>
      <p><strong>Attempt:</strong> ${attemptDescription}</p>
      <p><strong>Summary:</strong> ${summary}</p>
      <p><strong>Player-facing message:</strong> ${playerMessage}</p>
      <p><strong>GM guidance:</strong> ${gmMessage}</p>
      ${linkMarkup}
    </div>
  `;
        if (typeof globalThis.Dialog === "function") {
          new globalThis.Dialog({
            title: report.title || "Foundry Paste Eater Error",
            content,
            buttons: {
              close: {
                label: "Close"
              }
            },
            default: "close"
          }).render(true);
        }
        return file;
      }
      function _clipboardEmitErrorReport(report, { privateChat = false } = {}) {
        if (game?.user?.isGM) return false;
        if (typeof game?.socket?.emit !== "function") return false;
        const relay = privateChat ? _clipboardBuildErrorReport(new Error("Private chat media could not be sent."), {
          operation: report.operation,
          contentSummary: "private chat media",
          resolution: "Check chat and upload permissions. File details are available only on the sender's client."
        }) : report;
        const logs = privateChat ? [] : report.logs.map(({ timestamp, level, message }) => ({ timestamp, level, message }));
        game.socket.emit(_clipboardGetSocketChannel(), {
          type: CLIPBOARD_IMAGE_ERROR_SOCKET_TYPE,
          report: { ...relay, id: report.id, logs }
        });
        return true;
      }
      function _clipboardHandleSocketReport(payload) {
        if (!payload || payload.type !== CLIPBOARD_IMAGE_ERROR_SOCKET_TYPE) return false;
        if (!game?.user?.isGM) return false;
        if (!payload.report) return false;
        ui.notifications.error(payload.report.playerMessage || payload.report.broadcastMessage || payload.report.summary);
        _clipboardOpenGmErrorDialog(payload.report, { receivedFromSocket: true });
        return true;
      }
      function _clipboardRegisterErrorReporting() {
        if (typeof game?.socket?.on !== "function") return;
        const channel = _clipboardGetSocketChannel();
        const registeredChannels = game.socket.__clipboardRegisteredChannels instanceof Set ? game.socket.__clipboardRegisteredChannels : /* @__PURE__ */ new Set();
        if (registeredChannels.has(channel)) return;
        game.socket.on(channel, _clipboardHandleSocketReport);
        registeredChannels.add(channel);
        game.socket.__clipboardRegisteredChannels = registeredChannels;
      }
      function _clipboardReportError(error, options = {}) {
        _clipboardLog("error", options.logMessage || "Failed to handle media input", {
          operation: options.operation || null,
          details: options.details || null,
          error: _clipboardSerializeError(error)
        });
        const report = _clipboardBuildErrorReport(error, options);
        if (options.notifyLocal !== false) {
          ui.notifications.error(report.playerMessage);
        }
        if (game?.user?.isGM) {
          if (options.notifyLocal !== false) _clipboardOpenGmErrorDialog(report);
        } else {
          _clipboardEmitErrorReport(report, options);
        }
        if (options.autoDownload !== false && _clipboardVerboseLoggingEnabled()) {
          _clipboardDownloadReportFile(report);
        }
        return report;
      }
      module.exports = {
        _clipboardBuildErrorReport,
        _clipboardFormatErrorReport,
        _clipboardCreateReportFile,
        _clipboardDownloadReportFile,
        _clipboardOpenGmErrorDialog,
        _clipboardEmitErrorReport,
        _clipboardHandleSocketReport,
        _clipboardRegisterErrorReporting,
        _clipboardReportError
      };
    }
  });

  // src/diagnostics.js
  var require_diagnostics = __commonJS({
    "src/diagnostics.js"(exports, module) {
      module.exports = {
        ...require_logging(),
        ...require_describers(),
        ...require_reporting()
      };
    }
  });

  // src/ui/scene-controls.js
  var require_scene_controls = __commonJS({
    "src/ui/scene-controls.js"(exports, module) {
      var {
        CLIPBOARD_IMAGE_SCENE_CONTROLS,
        CLIPBOARD_IMAGE_TOOL_PASTE,
        CLIPBOARD_IMAGE_TOOL_UPLOAD,
        CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
        CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER
      } = require_constants();
      var {
        _clipboardExtractImageInputFromDataTransfer,
        _clipboardExtractAudioInputFromDataTransfer,
        _clipboardExtractPdfInputFromDataTransfer
      } = require_clipboard();
      var { protectedTransferLink } = require_link_policy();
      var { _clipboardLog } = require_diagnostics();
      var { _clipboardResolvePasteContext } = require_context();
      var {
        _clipboardCanUseScenePasteTool,
        _clipboardCanUseSceneUploadTool,
        _clipboardGetScenePastePromptMode
      } = require_settings();
      var {
        _clipboardExecutePasteWorkflow,
        _clipboardApplySceneInput,
        _clipboardReadSceneInput,
        _clipboardHandleScenePasteAction,
        _clipboardHandleSceneUploadAction
      } = require_workflows();
      var { _clipboardConsumePasteEvent } = require_paste_events();
      var { _clipboardChooseFile, _clipboardTransferChoices } = require_file_choice();
      var CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID = "foundry-paste-eater-scene-paste-prompt";
      var CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID = "foundry-paste-eater-scene-paste-target";
      var pendingReads = /* @__PURE__ */ new WeakMap();
      var busyPrompts = /* @__PURE__ */ new WeakSet();
      function _clipboardUpsertSceneControlTool(control, toolName, toolData) {
        if (Array.isArray(control?.tools)) {
          const existingIndex = control.tools.findIndex((entry) => entry?.name === toolName);
          if (existingIndex >= 0) {
            control.tools[existingIndex] = {
              ...control.tools[existingIndex],
              ...toolData
            };
            return;
          }
          control.tools.push(toolData);
          return;
        }
        if (control?.tools) {
          control.tools[toolName] = toolData;
        }
      }
      function _clipboardAddSceneControlButtons(controls) {
        for (const controlName of CLIPBOARD_IMAGE_SCENE_CONTROLS) {
          const control = controls[controlName];
          if (!control?.tools) continue;
          const order = Array.isArray(control.tools) ? control.tools.length : Object.keys(control.tools).length;
          const onPasteClick = () => _clipboardHandleScenePasteToolClick();
          const onUploadClick = () => _clipboardHandleSceneUploadAction();
          _clipboardUpsertSceneControlTool(control, CLIPBOARD_IMAGE_TOOL_PASTE, {
            name: CLIPBOARD_IMAGE_TOOL_PASTE,
            title: "Paste Media, PDF, or Audio",
            icon: "fa-solid fa-paste",
            order,
            button: true,
            visible: _clipboardCanUseScenePasteTool(),
            onChange: onPasteClick
          });
          _clipboardUpsertSceneControlTool(control, CLIPBOARD_IMAGE_TOOL_UPLOAD, {
            name: CLIPBOARD_IMAGE_TOOL_UPLOAD,
            title: "Upload Media, PDF, or Audio",
            icon: "fa-solid fa-file-arrow-up",
            order: order + 1,
            button: true,
            visible: _clipboardCanUseSceneUploadTool(),
            onChange: onUploadClick
          });
        }
      }
      function _clipboardGetScenePastePrompt() {
        return document.getElementById(CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID);
      }
      function _clipboardScenePastePromptIsOpen(prompt = _clipboardGetScenePastePrompt()) {
        return Boolean(prompt?.isConnected);
      }
      function _clipboardSetScenePastePromptMessage(prompt, message) {
        const messageElement = prompt?.querySelector?.("[data-role='message']");
        if (messageElement) {
          messageElement.textContent = message;
        }
      }
      function _clipboardCloseScenePastePrompt(prompt = _clipboardGetScenePastePrompt()) {
        pendingReads.get(prompt)?.();
        prompt?.remove?.();
      }
      function _clipboardFocusScenePastePrompt(prompt = _clipboardGetScenePastePrompt()) {
        const target = prompt?.querySelector?.(`#${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}`);
        if (!target) return;
        target.focus({ preventScroll: true });
        target.select?.();
      }
      function _clipboardGetScenePastePromptFallbackMessage(clipItems) {
        const reason = clipItems?.length && clipItems.every((item) => !item?.types?.length) ? "This clipboard content is not exposed to direct clipboard reads here." : "Direct clipboard read did not return usable media, PDF, or audio.";
        return reason + " Use Paste or Cmd+V / Ctrl+V in the box below." + (_clipboardCanUseSceneUploadTool() ? " You can also upload a file." : "");
      }
      var sceneDescriptions = { pdf: "a PDF note", audio: "an ambient sound" };
      async function applyPromptInput(prompt, result, context, source) {
        const description = sceneDescriptions[result.kind] || "media";
        busyPrompts.add(prompt);
        prompt.hidden = true;
        try {
          const handled = await _clipboardExecutePasteWorkflow(async () => {
            const selected = result.choices ? await _clipboardChooseFile(result.choices, { context }) : result;
            if (!selected || !_clipboardScenePastePromptIsOpen(prompt) || !_clipboardCanUseScenePasteTool()) return false;
            return _clipboardApplySceneInput(selected, { context, mediaOnly: true });
          }, { respectCopiedObjects: false });
          if (handled) _clipboardCloseScenePastePrompt(prompt);
          else if (_clipboardScenePastePromptIsOpen(prompt)) {
            _clipboardSetScenePastePromptMessage(prompt, source + " did not create " + description + ". Try another file or cancel.");
          }
          return handled;
        } finally {
          busyPrompts.delete(prompt);
          if (_clipboardScenePastePromptIsOpen(prompt)) {
            prompt.hidden = false;
            _clipboardFocusScenePastePrompt(prompt);
          }
        }
      }
      function _clipboardOnScenePastePromptPaste(event) {
        const prompt = event.currentTarget?.closest?.("#" + CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID);
        if (!_clipboardScenePastePromptIsOpen(prompt) || event.defaultPrevented || event.isComposing) return;
        pendingReads.get(prompt)?.();
        _clipboardConsumePasteEvent(event);
        if (busyPrompts.has(prompt) || !_clipboardCanUseScenePasteTool()) return;
        const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
        const data = event.clipboardData;
        if (require_personal_excerpt().hasPersonalTransfer(data)) {
          _clipboardSetScenePastePromptMessage(prompt, "Use Attach to draft in chat to review a text excerpt.");
          return;
        }
        if (!require_budgets().allowTransfer(data)) return;
        if (require_captions().hasSidecar(data)) {
          _clipboardSetScenePastePromptMessage(prompt, "Choose the recording itself. Captions and playlists are separate files.");
          return;
        }
        if (protectedTransferLink(data)) {
          _clipboardSetScenePastePromptMessage(prompt, "This link may be private. Paste the original file or cancel.");
          return;
        }
        const choices = _clipboardTransferChoices(data, { explicitAudioContext: canvas?.activeLayer === canvas?.sounds });
        if (choices) return applyPromptInput(prompt, { choices }, context, "Paste");
        const pdf = _clipboardExtractPdfInputFromDataTransfer(data);
        if (pdf) return applyPromptInput(prompt, { kind: "pdf", input: pdf }, context, "Paste");
        const audio = _clipboardExtractAudioInputFromDataTransfer(data, {
          explicitAudioContext: canvas?.activeLayer === canvas?.sounds
        });
        if (audio) return applyPromptInput(prompt, { kind: "audio", input: audio }, context, "Paste");
        const media = _clipboardExtractImageInputFromDataTransfer(data);
        if (media) return applyPromptInput(prompt, { kind: "media", input: media }, context, "Paste");
        ui.notifications.warn("Foundry Paste Eater: No supported media, PDF, or audio was found in that paste.");
        _clipboardSetScenePastePromptMessage(prompt, "No supported media, PDF, or audio was found in that paste. Try another file or cancel.");
      }
      function _clipboardOpenScenePastePrompt() {
        const existingPrompt = _clipboardGetScenePastePrompt();
        if (existingPrompt) {
          _clipboardFocusScenePastePrompt(existingPrompt);
          return existingPrompt;
        }
        const prompt = document.createElement("div");
        prompt.id = CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_ID;
        prompt.className = "foundry-paste-eater-scene-paste-prompt";
        prompt.innerHTML = `
    <div class="foundry-paste-eater-scene-paste-panel" role="dialog" aria-modal="true" aria-labelledby="foundry-paste-eater-scene-paste-title">
      <h2 id="foundry-paste-eater-scene-paste-title">Paste Media, PDF, or Audio</h2>
      <p data-role="message" aria-live="polite">Paste a file or direct media link below with your Paste menu or Cmd+V / Ctrl+V.</p>
      <textarea
        id="${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}"
        class="foundry-paste-eater-scene-paste-target"
        rows="4"
        aria-label="Paste media, PDF, or audio"
        placeholder="Use Paste or Cmd+V / Ctrl+V here."
      ></textarea>
      <div class="foundry-paste-eater-scene-paste-actions">
        ${_clipboardCanUseSceneUploadTool() ? '<button type="button" data-action="upload">Upload Media, PDF, or Audio</button>' : ""}
        <button type="button" data-action="cancel">Cancel</button>
      </div>
    </div>
  `;
        const target = prompt.querySelector(`#${CLIPBOARD_IMAGE_SCENE_PASTE_TARGET_ID}`);
        const uploadButton = prompt.querySelector('[data-action="upload"]');
        const cancelButton = prompt.querySelector('[data-action="cancel"]');
        target?.addEventListener("paste", _clipboardOnScenePastePromptPaste, { capture: true });
        uploadButton?.addEventListener("click", () => {
          if (busyPrompts.has(prompt)) return;
          _clipboardCloseScenePastePrompt(prompt);
          _clipboardHandleSceneUploadAction();
        });
        cancelButton?.addEventListener("click", () => _clipboardCloseScenePastePrompt(prompt));
        prompt.addEventListener("keydown", (event) => {
          if (event.key !== "Escape") return;
          event.stopPropagation();
          _clipboardCloseScenePastePrompt(prompt);
        });
        prompt.addEventListener("click", (event) => {
          if (event.target === prompt) _clipboardCloseScenePastePrompt(prompt);
        });
        document.body.append(prompt);
        _clipboardFocusScenePastePrompt(prompt);
        _clipboardLog("info", "Opened scene paste prompt fallback.");
        return prompt;
      }
      function _clipboardResolveScenePasteToolPlan({
        canUseScenePasteTool = _clipboardCanUseScenePasteTool(),
        promptMode = _clipboardGetScenePastePromptMode()
      } = {}) {
        if (!canUseScenePasteTool) {
          return {
            action: "disabled",
            openPrompt: false,
            tryDirectReadInPrompt: false,
            useDirectSceneAction: false
          };
        }
        if (promptMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER) {
          return {
            action: "direct-read-only",
            openPrompt: false,
            tryDirectReadInPrompt: false,
            useDirectSceneAction: true
          };
        }
        if (promptMode === CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS) {
          return {
            action: "prompt-only",
            openPrompt: true,
            tryDirectReadInPrompt: false,
            useDirectSceneAction: false
          };
        }
        return {
          action: "prompt-then-direct-read",
          openPrompt: true,
          tryDirectReadInPrompt: true,
          useDirectSceneAction: false
        };
      }
      async function _clipboardTryScenePastePromptDirectRead(prompt) {
        if (!navigator.clipboard?.read) {
          _clipboardSetScenePastePromptMessage(prompt, "Direct clipboard reads are unavailable here. Use Paste or Cmd+V / Ctrl+V in the box below.");
          return false;
        }
        if (pendingReads.has(prompt) || busyPrompts.has(prompt)) return false;
        const context = _clipboardResolvePasteContext(CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS);
        _clipboardSetScenePastePromptMessage(prompt, "Checking the clipboard. You can also paste a file in the box below.");
        let result;
        try {
          result = await _clipboardReadSceneInput({ onStart: (stop) => pendingReads.set(prompt, stop) });
        } catch {
          result = null;
        } finally {
          pendingReads.delete(prompt);
        }
        const expired = result?.expired;
        if (!_clipboardScenePastePromptIsOpen(prompt) || busyPrompts.has(prompt) || !_clipboardCanUseScenePasteTool()) return false;
        if (expired || !result?.input && !result?.choices) {
          _clipboardSetScenePastePromptMessage(prompt, _clipboardGetScenePastePromptFallbackMessage(result?.items));
          return false;
        }
        return applyPromptInput(prompt, result, context, "Direct clipboard read");
      }
      function _clipboardHandleScenePasteToolClick() {
        const plan = _clipboardResolveScenePasteToolPlan();
        if (plan.action === "disabled") return false;
        if (plan.useDirectSceneAction) {
          return _clipboardHandleScenePasteAction();
        }
        const existing = _clipboardGetScenePastePrompt();
        const prompt = _clipboardOpenScenePastePrompt();
        if (!existing && plan.tryDirectReadInPrompt) {
          void _clipboardTryScenePastePromptDirectRead(prompt);
        }
        return true;
      }
      module.exports = {
        _clipboardAddSceneControlButtons,
        _clipboardGetScenePastePrompt,
        _clipboardScenePastePromptIsOpen,
        _clipboardSetScenePastePromptMessage,
        _clipboardCloseScenePastePrompt,
        _clipboardFocusScenePastePrompt,
        _clipboardGetScenePastePromptFallbackMessage,
        _clipboardUpsertSceneControlTool,
        _clipboardOnScenePastePromptPaste,
        _clipboardOpenScenePastePrompt,
        _clipboardTryScenePastePromptDirectRead,
        _clipboardResolveScenePasteToolPlan,
        _clipboardHandleScenePasteToolClick
      };
    }
  });

  // src/ui.js
  var require_ui = __commonJS({
    "src/ui.js"(exports, module) {
      module.exports = {
        ...require_scene_controls(),
        ...require_chat2(),
        ...require_paste_events()
      };
    }
  });

  // src/ui/import-review.js
  var require_import_review = __commonJS({
    "src/ui/import-review.js"(exports, module) {
      var { checkBatch } = require_budgets();
      var { readBytes } = require_media_response();
      var { _clipboardReadDataTransferText: read } = require_transfer_text();
      var opening = /* @__PURE__ */ new Set();
      function writable(doc) {
        return doc?.id && !doc.pack && !doc.parent && doc.isOwner && game.collections.get(doc.documentName)?.get(doc.id) === doc && doc.canUserModify(game.user, "update", {});
      }
      function registerImports() {
        for (const type of ["Item", "Actor", "JournalEntry", "Macro", "RollTable", "Playlist", "Cards"]) {
          Hooks.on("get" + type + "ContextOptions", (directory, items) => {
            if (!directory.collection || directory.collection !== game.collections.get(type)) return;
            const action = items.find((item) => item.label === "SIDEBAR.Import");
            const open = action?.onClick;
            if (!open) return;
            action.onClick = async function(event, row) {
              const doc = directory.collection.get(row.closest("[data-entry-id]")?.dataset.entryId);
              if (!writable(doc)) return open.call(this, event, row);
              const request = { doc };
              opening.add(request);
              try {
                return await open.call(this, event, row);
              } finally {
                opening.delete(request);
              }
            };
          });
        }
        Hooks.on("renderDialogV2", bindImport);
      }
      async function readExport(transfer, doc) {
        const files = Array.from(transfer.files || []);
        const limit = 2 * 1024 * 1024;
        let text;
        if (files.length || transfer.types?.includes("Files")) {
          const [file] = files;
          if (files.length !== 1 || !/\.json$/i.test(file.name) || !["", "application/json", "text/plain"].includes(file.type) || file.size > limit) return;
          checkBatch(files);
          text = new TextDecoder("utf-8", { fatal: true }).decode(await readBytes(file));
        } else {
          text = read(transfer, "text/plain");
          if (text.length > limit) return;
          const blob = new Blob([text]);
          if (blob.size > limit) return;
          checkBatch([blob]);
        }
        const source = JSON.parse(text.replace(/^\uFEFF/, ""), (key, value) => {
          if (["__proto__", "prototype", "constructor"].includes(key)) throw new Error("Unsupported key");
          return value;
        });
        const origin = source?._stats?.exportSource;
        if (!origin || origin.systemId !== game.system.id || origin.systemVersion !== game.system.version || origin.coreVersion !== game.version || source._stats.coreVersion !== game.version || !new RegExp("^" + doc.documentName + "\\.[a-zA-Z0-9_-]+$").test(origin.uuid) || typeof source.name !== "string" || !source.name.trim() || doc.type && source.type !== doc.type || Object.keys(source).some((key) => !Object.hasOwn(doc.constructor.schema.fields, key))) return;
        if (!doc.constructor.fromSource(structuredClone(source), { strict: true, dropInvalidEmbedded: false })) return;
        return { name: source.name, json: JSON.stringify(source, null, 2) };
      }
      function bindImport(dialog) {
        if (opening.size !== 1 || !dialog.options.buttons?.import) return;
        const [request] = opening;
        const { doc } = request;
        const field = dialog.element.querySelector('input[type="file"][name="data"]');
        if (field?.accept && field.accept !== ".json") return;
        const form = field?.form;
        if (!form?.querySelector('[data-action="import"]') || !field.closest(".form-group") || field.disabled || !writable(doc) || dialog.options.window.title !== game.i18n.localize("DOCUMENT.ImportData") + ": " + doc.name) return;
        const [hint, warning] = form.querySelectorAll(".hint");
        if (hint?.textContent !== game.i18n.format("DOCUMENT.ImportDataHint1", { document: doc.documentName }) || warning?.textContent !== game.i18n.format("DOCUMENT.ImportDataHint2", { name: doc.name })) return;
        opening.delete(request);
        const owner = field.ownerDocument;
        const panel = owner.createElement("section");
        panel.className = "paste-export";
        panel.innerHTML = '<label>Paste a matching Foundry export (up to 2 MiB)<textarea rows="4"></textarea></label><p role="status"></p><label hidden><input type="checkbox"> I reviewed the JSON, including any scripts. Use this file.</label>';
        field.closest(".form-group").after(panel);
        const box = panel.querySelector("textarea");
        const status = panel.querySelector("p");
        const check = panel.querySelector("input");
        const name = doc.name;
        const modified = doc._stats?.modifiedTime;
        const valid = () => field.isConnected && dialog.element.contains(field) && !field.disabled && writable(doc) && doc.name === name && doc._stats?.modifiedTime === modified;
        let generation = 0;
        let candidate;
        let staged;
        function reset() {
          generation++;
          if (staged && field.files[0] === staged) field.value = "";
          candidate = staged = null;
          box.value = status.textContent = "";
          check.checked = false;
          check.parentElement.hidden = true;
        }
        field.addEventListener("change", reset);
        box.addEventListener("input", reset);
        box.addEventListener("paste", async (event) => {
          if (event.defaultPrevented || event.isComposing || require_paste_events().bypassPaste(owner, event)) return;
          event.preventDefault();
          event.stopPropagation();
          reset();
          if (field.files.length) {
            status.textContent = "Clear the selected file before pasting.";
            return;
          }
          const attempt = generation;
          let result;
          try {
            result = await readExport(event.clipboardData, doc);
          } catch {
          }
          if (attempt !== generation) return;
          if (!result || !valid()) {
            status.textContent = "Use a matching world export from this Foundry and system version in an editable destination.";
            return;
          }
          candidate = result.json;
          box.value = candidate;
          status.textContent = "Replace " + doc.documentName + " \u201C" + name + "\u201D with \u201C" + result.name + "\u201D. No new document. Review first, then choose Import to apply.";
          check.parentElement.hidden = false;
        });
        check.addEventListener("change", () => {
          if (check.checked && valid() && candidate && box.value === candidate && !field.files.length) {
            try {
              const list = new owner.defaultView.DataTransfer();
              list.items.add(new File([candidate], "reviewed-export.json", { type: "application/json" }));
              field.files = list.files;
              staged = field.files[0];
              if (staged) return;
            } catch {
            }
          }
          reset();
          status.textContent = "Paste again or use the native file chooser.";
        });
        const guard = (event) => {
          if (!staged || valid() && field.files[0] === staged) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          reset();
          status.textContent = "The destination changed. Reopen Import Data.";
        };
        form.querySelector('[data-action="import"]').addEventListener("click", guard, true);
        form.addEventListener("submit", guard, true);
        dialog.setPosition?.({ height: "auto" });
      }
      module.exports = { registerImports };
    }
  });

  // src/paste/editor.js
  var require_editor = __commonJS({
    "src/paste/editor.js"(exports, module) {
      var { _clipboardGetAppFromElement } = require_field_targets();
      var { _clipboardReadDataTransferText } = require_transfer_text();
      var { _clipboardExecutePasteWorkflow, _clipboardHasPasteConflict } = require_workflow_runner();
      var { allowTransfer } = require_budgets();
      var { canUpload, documentFile, uploadDocumentFile } = require_document_files();
      var labels = { audio: "Open audio", video: "Open video", pdf: "Open PDF" };
      function editableOwner(view) {
        if (view.isDestroyed || !view.editable || view.composing || !view.hasFocus()) return null;
        const field = view.dom.closest("prose-mirror[name]");
        if (!field?.isConnected || field.closest("[disabled], [inert], [readonly], [hidden], #chat-message, .chat-input")) return null;
        const { app } = _clipboardGetAppFromElement(field);
        const doc = app?.document ?? app?.object;
        if (!doc || app.isEditable === false || app.isView === true || doc.compendium?.locked || !doc.canUserModify?.(game.user, "update") || !canUpload()) return null;
        const name = field.getAttribute("name");
        const uuid = field.dataset.documentUuid;
        if (uuid && uuid !== doc.uuid) return null;
        if (doc.documentName === "JournalEntryPage") return doc.type === "text" && name === "text.content" ? doc : null;
        return ["Actor", "Item", "Playlist", "PlaylistSound", "ActiveEffect", "Card", "Cards", "RollTable"].includes(doc.documentName) && /^(?:system\.)?description(?:\.value)?$/.test(name) ? doc : null;
      }
      function insertAttachment(view, event) {
        if (event.defaultPrevented || event.isComposing || require_paste_events().bypassPaste(view.dom.ownerDocument, event)) return false;
        const data = event.clipboardData;
        if (data?.files?.length !== 1 || ["text/html", "text/plain", "text/uri-list"].some((type) => _clipboardReadDataTransferText(data, type, null) !== "")) return false;
        const file = documentFile(data.files[0]);
        if (!file || !labels[file.kind] || require_paste_rules().explainPasteRule("editor", file.kind).action === "native") return false;
        const owner = editableOwner(view);
        if (!owner || _clipboardHasPasteConflict({ respectCopiedObjects: false })) return false;
        const { doc, selection, schema } = view.state;
        const { $from, $to } = selection;
        const link = schema.marks.link;
        if (!link || selection.node || !$from.sameParent($to) || !$from.parent.inlineContent || !$from.parent.type.allowsMarkType(link) || $from.parent.type.spec.code || [...$from.marks(), ...$to.marks()].some((mark) => mark.type.spec.code)) return false;
        if (!allowTransfer(data)) return true;
        const current = () => editableOwner(view) === owner && view.state.doc === doc && view.state.selection.eq(selection);
        void _clipboardExecutePasteWorkflow(async () => {
          const href = await uploadDocumentFile(file, current, "editor");
          if (!href || !current()) {
            ui.notifications.warn("Editor changed. No link inserted. Check uploads before trying again.");
            return false;
          }
          const node = schema.text(labels[file.kind], [link.create({ href })]);
          view.dispatch(view.state.tr.replaceSelectionWith(node, false).setMeta("uiEvent", "paste").scrollIntoView());
          return true;
        }, { respectCopiedObjects: false, privateChat: true });
        return true;
      }
      function configureEditor(_uuid, plugins) {
        const Plugin = foundry.prosemirror?.Plugin ?? globalThis.ProseMirror?.Plugin;
        if (!Plugin || !plugins || plugins.pasteEater) return;
        const images = plugins.images;
        if (images) delete plugins.images;
        plugins.pasteEater = new Plugin({ props: { handlePaste: insertAttachment } });
        if (images) plugins.images = images;
      }
      module.exports = { configureEditor };
    }
  });

  // src/ui/journal-create.js
  var require_journal_create = __commonJS({
    "src/ui/journal-create.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { addAction, openDraft } = require_document_draft();
      var { addDirectoryActions } = require_directory();
      var { uploadDocumentFile } = require_document_files();
      var { _clipboardCreateTextPageData, _clipboardEscapeHtml } = require_text();
      var title = "Add from clipboard";
      var kinds = ["text", "image", "video", "pdf", "audio"];
      async function buildPage({ name, text, file }, current) {
        if (!file) {
          const page2 = _clipboardCreateTextPageData(text, name);
          if (/^https?:\/\/[^\s<>"']+$/i.test(text.trim())) {
            const link = _clipboardEscapeHtml(text.trim());
            page2.text.content = '<p><a href="' + link + '">' + link + "</a></p>";
          }
          return page2;
        }
        const src = await uploadDocumentFile(file, current);
        if (!src || !current()) return null;
        if (file.kind === "audio") {
          const page2 = _clipboardCreateTextPageData("", name);
          page2.text.content = '<p><a href="' + _clipboardEscapeHtml(src) + '">Open audio</a></p>';
          return page2;
        }
        const page = { name, type: file.kind, src };
        if (file.kind === "video") page.video = { autoplay: false, loop: false, controls: true };
        return page;
      }
      function journalDirectory(app, root) {
        if (app.documentName !== "JournalEntry") return;
        addDirectoryActions(app, root, title, (button, { location, current, folder, pack, documentClass }) => {
          openDraft(button, {
            title,
            name: "Handout",
            kinds,
            action: "Create Journal",
            current,
            destination: "New Journal and first page in " + location + ". " + (pack ? "Uses existing pack access." : "Only you and GMs have access by default.") + " Storage permissions are separate.",
            async save(draft, valid) {
              const page = await buildPage(draft, valid);
              if (!page || !valid()) return false;
              const entry = await documentClass.create({ name: draft.name, folder, pages: [page] }, { pack, renderSheet: false });
              recordCreated([entry, entry?.pages?.contents?.[0]]);
              return entry;
            }
          });
        });
      }
      function journalActions(app, root) {
        const entry = app.document;
        const create = root?.querySelector?.('.journal-sidebar [data-action="createPage"]');
        if (!create || entry?.documentName !== "JournalEntry") return;
        const editable = () => root.contains(create) && !create.disabled && app.document === entry && app.isEditable && !app.locked && entry.canUserModify(game.user, "update") && entry.testUserPermission(game.user, "OWNER") && (entry.pack ? entry.compendium && !entry.compendium.locked && entry.compendium.testUserPermission(game.user, "OWNER") : game.journal.get(entry.id) === entry);
        if (!editable()) return;
        const containers = [create.parentElement, ...root.querySelectorAll(".journal-sidebar .category[data-category-id]")];
        for (const container of containers) {
          const id = container.dataset.categoryId;
          const category = id && entry.categories.get(id);
          if (id && !category) continue;
          addAction(container, title, (button) => {
            const sharing = JSON.stringify(entry.ownership);
            const current = () => editable() && JSON.stringify(entry.ownership) === sharing && (!id || container.dataset.categoryId === id && entry.categories.get(id) === category);
            openDraft(button, {
              title,
              kinds,
              name: "Handout",
              action: "Add page",
              current,
              destination: "New page in " + entry.name + " / " + (category?.name || "Uncategorized") + ". Inherits this Journal\u2019s readers. Storage permissions are separate.",
              async save(draft, valid) {
                const page = await buildPage(draft, valid);
                if (!page || !valid()) return false;
                page.category = id || null;
                const last = entry.pages.contents.reduce((max, p) => Math.max(max, p.sort || 0), 0);
                page.sort = last + (CONST.SORT_INTEGER_DENSITY || 1e5);
                const pages = await entry.createEmbeddedDocuments("JournalEntryPage", [page]);
                recordCreated(pages);
                return pages.length === 1;
              }
            });
          });
        }
      }
      module.exports = { journalActions, journalDirectory };
    }
  });

  // src/ui/directory-art.js
  var require_directory_art = __commonJS({
    "src/ui/directory-art.js"(exports, module) {
      var { recordCreated } = require_created_documents();
      var { addDirectoryActions } = require_directory();
      var { openDraft } = require_document_draft();
      var { canUpload, uploadDocumentFile } = require_document_files();
      var { verifyLocalFile } = require_media_response();
      var { checkFormat } = require_media_capabilities();
      var { bounded, checkDimensions } = require_budgets();
      var { _clipboardGetPreferredMediaDimensions, _clipboardLoadImageDimensions, _clipboardLoadVideoDimensions } = require_media();
      function availableTypes(cls) {
        const types = cls.TYPES || [];
        return types.filter((type) => type && (types.length === 1 || type !== CONST.BASE_DOCUMENT_TYPE || cls.metadata?.baseTypeAllowed));
      }
      async function sceneSize({ blob, kind }) {
        checkFormat({ blob }, "media", { pickerType: "texture", mediaKinds: ["video", "image"] });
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
          const { documentName, documentClass: cls, folder, pack, location, current } = target;
          const scene = documentName === "Scene";
          const types = scene ? null : availableTypes(cls);
          if (types && !types.length) return ui.notifications.warn("No supported document types are available.");
          const preferred = CONFIG[documentName]?.defaultType;
          const defaultType = types?.includes(preferred) ? preferred : types?.length === 1 ? types[0] : "";
          openDraft(button, {
            title,
            current,
            types,
            defaultType,
            action: "Create " + documentName,
            name: "New " + documentName,
            destination: location + (scene ? ". Creates an inactive Scene outside navigation." : ". Creates a new document with this image.") + (pack ? " Uses existing pack access." : ""),
            kinds: scene ? ["image", "video"] : ["image"],
            portrait: documentName === "Actor",
            measure: scene ? sceneSize : null,
            async save({ name, type, file }, valid) {
              const allowed = () => valid() && canUpload() && (scene || availableTypes(cls).includes(type));
              const src = await uploadDocumentFile(file, allowed, scene ? "map" : documentName === "Actor" ? "portrait" : "icon");
              if (!src || !allowed()) return false;
              const initialLevel = cls.metadata?.defaultLevelId;
              const data = scene ? {
                active: false,
                navigation: false,
                ...file.size,
                ...initialLevel ? { initialLevel, levels: [{ _id: initialLevel, name: "Map", background: { src } }] } : { background: { src } }
              } : { type, img: src };
              return recordCreated(await cls.create({ name, folder, ...data }, { pack, renderSheet: false }));
            }
          });
        });
      }
      module.exports = { artDirectory };
    }
  });

  // src/paste/placeable-row.js
  var require_placeable_row = __commonJS({
    "src/paste/placeable-row.js"(exports, module) {
      var { _clipboardCanReplaceDocument } = require_context();
      var { _clipboardSettingEnabled, _clipboardCanUseCanvasMedia, _clipboardCanUseCanvasText, explainPasteRule } = require_settings();
      var { _clipboardHasCoreFileUploadPermissions } = require_storage();
      var {
        _clipboardGetAssociatedTextNoteData,
        _clipboardAttachPlaceablePdf,
        _clipboardAppendPdfPageToSceneNote,
        _clipboardEnsurePlaceableTextNote,
        _clipboardAppendTextToSceneNote
      } = require_notes();
      var { _clipboardCheckTextDestination, _clipboardApplyJournalSelection, _clipboardJournalSelectionGuard } = require_journal_targets();
      var { checkHandoutTarget, _clipboardGetEligiblePdfSceneNoteDocuments, _clipboardResolvePdfResource } = require_pdf_workflows();
      var { _clipboardResolveAudioResource } = require_audio_workflows();
      var { _clipboardHandleImageBlob } = require_canvas_media();
      var kinds = {
        Token: ["image", "video", "text", "pdf"],
        Tile: ["image", "video", "text", "pdf"],
        Note: ["image", "text", "pdf"],
        AmbientSound: ["audio"],
        Drawing: ["image"],
        Wall: ["image"]
      };
      function allowed(doc, kind) {
        const type = doc.documentName;
        if (!kinds[type]?.includes(kind) || !_clipboardSettingEnabled("enable-scene-paste-tool") || !game.user.isGM && (game.paused || !_clipboardSettingEnabled("allow-non-gm-scene-controls")) || kind !== "text" && !_clipboardHasCoreFileUploadPermissions()) return false;
        const target = type === "AmbientSound" ? "canvas" : ["Drawing", "Wall"].includes(type) ? "field" : type;
        if (explainPasteRule(target, kind).action === "native") return false;
        if (kind === "text" || kind === "pdf") return _clipboardCanUseCanvasText();
        if (target === "field" || target === "canvas") return _clipboardCanUseCanvasMedia();
        return _clipboardCanReplaceDocument(type, doc);
      }
      function eligible(doc) {
        return doc && Object.hasOwn(kinds, doc.documentName) && doc.parent === canvas.scene && !doc.locked && !doc.hidden && doc.visible !== false && doc.viewed && (doc.documentName !== "Wall" || doc.door > 0 && doc.animation?.type) && doc.canUserModify?.(game.user, "update", {}) && kinds[doc.documentName].some((kind) => allowed(doc, kind));
      }
      function handout(doc, { kind, text, blob }, check) {
        const note = doc.documentName === "Note";
        const pdf = kind === "pdf";
        const link = note ? doc : _clipboardGetAssociatedTextNoteData(doc);
        const checkDestination = !pdf ? _clipboardCheckTextDestination : note ? (target) => _clipboardGetEligiblePdfSceneNoteDocuments([target]) : checkHandoutTarget;
        const guard = _clipboardJournalSelectionGuard([doc], (target) => {
          check();
          checkDestination(target);
        });
        guard();
        const scope = link?.entryId ? "Use the linked Journal and keep its readers." : pdf ? "Create a Journal with Observer access for all Players, including future pages." : "Create a new Journal.";
        const effect = note ? pdf ? "Link this Note to the PDF page." : "Append to this Note\u2019s Journal." : "Use or create this object\u2019s linked Note.";
        return {
          message: scope + " " + effect,
          async run() {
            guard();
            const resource = pdf && await _clipboardResolvePdfResource({ blob }, { beforeUpload: guard, preview: false });
            if (pdf && !resource?.src) return false;
            return _clipboardApplyJournalSelection([doc], guard, (target, pages, beforePin) => {
              if (pdf) return note ? _clipboardAppendPdfPageToSceneNote(target, resource, pages, beforePin) : _clipboardAttachPlaceablePdf(target, resource, pages, beforePin);
              return note ? _clipboardAppendTextToSceneNote(target, text, pages, beforePin) : _clipboardEnsurePlaceableTextNote(target, text, null, pages, beforePin);
            }, { uploaded: pdf });
          }
        };
      }
      function prepareRowPaste(doc, current, content) {
        const kind = content?.kind;
        const rowCurrent = () => current() && allowed(doc, kind);
        if (!rowCurrent()) return;
        const check = () => {
          if (!rowCurrent()) throw new Error("The Placeables row or its permissions changed. Choose it again.");
        };
        if (kind === "text" || kind === "pdf") return handout(doc, content, check);
        if (kind === "audio") {
          return {
            message: "Replace the recording only. Keep the sound\u2019s position and playback settings.",
            async run() {
              check();
              const audio = await _clipboardResolveAudioResource({ blob: content.blob }, { beforeUpload: check });
              check();
              if (!audio?.src) return false;
              await doc.update({ path: audio.src });
              return true;
            }
          };
        }
        const context = {
          rowCurrent,
          requireCanvasFocus: false,
          pasteAction: "local",
          replacementTarget: { documentName: doc.documentName, documents: [doc], requestedCount: 1 }
        };
        return {
          message: "Replace only this " + doc.documentName + "\u2019s artwork in the current Scene.",
          run: (framed) => _clipboardHandleImageBlob(content.blob, { context, framed })
        };
      }
      module.exports = { eligible, prepareRowPaste };
    }
  });

  // src/ui/placeable-rows.js
  var require_placeable_rows = __commonJS({
    "src/ui/placeable-rows.js"(exports, module) {
      var { eligible, prepareRowPaste } = require_placeable_row();
      var { documentFile } = require_document_files();
      var { _clipboardExecutePasteWorkflow } = require_workflow_runner();
      var { runCoreAction } = require_integrations();
      var { allowTransfer } = require_budgets();
      var { _clipboardReadDataTransferText: read } = require_transfer_text();
      var { _clipboardNormalizePastedText } = require_text();
      function rowContent(transfer) {
        if (!transfer || !allowTransfer(transfer)) return;
        const files = Array.from(transfer.files || []);
        const text = read(transfer, "text/plain", null);
        if (text === null || read(transfer, "text/uri-list", null) !== "") return;
        if (files.length || Array.from(transfer.types || []).includes("Files")) {
          if (files.length !== 1 || read(transfer, "text/html", null) !== "" || /https?:\/\//i.test(text)) return;
          return documentFile(files[0]);
        }
        const normalized = _clipboardNormalizePastedText(text);
        if (normalized) return { kind: "text", text: normalized };
      }
      async function focusField(doc, current) {
        const app = doc.sheet;
        await app.render({ force: true });
        if (!current() || app.document !== doc || !app.isEditable) return;
        const drawing = doc.documentName === "Drawing";
        if (drawing) app.changeTab("fill", "sheet");
        const name = drawing ? "texture" : "animation.texture";
        const field = app.form?.querySelector('file-picker[name="' + name + '"] input:enabled');
        if (field) {
          field.focus();
          field.select();
        }
      }
      function review(button, doc, current) {
        const owner = button.ownerDocument;
        const dialog = owner.createElement("dialog");
        dialog.className = "foundry-paste-eater-draft placeable-row-paste";
        dialog.setAttribute("aria-label", button.title);
        dialog.innerHTML = '<h2></h2><label class="excerpt">Paste here<textarea rows="4" autofocus></textarea></label><p role="status"></p><footer><button type="button">Cancel</button><button type="button" disabled>Apply</button></footer>';
        dialog.querySelector("h2").textContent = button.title;
        const input = dialog.querySelector("textarea");
        input.placeholder = doc.documentName === "AmbientSound" ? "Paste one local recording" : "Paste text or one local file";
        const [cancel, apply] = dialog.querySelectorAll("button");
        const status = dialog.querySelector("p");
        let pending, editor;
        function reset() {
          pending = null;
          editor?.dispose();
          editor = null;
          apply.disabled = true;
          status.textContent = "";
        }
        input.addEventListener("input", reset);
        input.addEventListener("paste", async (event) => {
          if (event.defaultPrevented || event.isComposing || require_paste_events().bypassPaste(owner, event)) return;
          event.preventDefault();
          event.stopPropagation();
          reset();
          input.value = "";
          let candidate;
          try {
            const content = rowContent(event.clipboardData);
            if (content) pending = prepareRowPaste(doc, current, content);
            if (pending) {
              pending.kind = content.kind;
              pending.text = content.text;
              input.value = content.text || content.blob.name || content.blob.type;
              status.textContent = pending.message;
              if (doc.documentName === "Token" && content.kind === "image" && require_image_framing().asksForFrame(content.blob, "token")) {
                candidate = pending;
                const preview = await require_image_framing().draftFrame(content.blob, "token", owner);
                if (candidate !== pending || !dialog.open) {
                  preview?.dispose();
                  return;
                }
                editor = preview;
                editor?.mount(apply, cancel, submit);
              }
              apply.disabled = false;
              return;
            }
          } catch {
            if (candidate && candidate !== pending) return;
            reset();
          }
          status.textContent = "Check the row, permissions and file type. Paste one supported item.";
        });
        dialog.addEventListener("close", () => {
          reset();
          dialog.remove();
        }, { once: true });
        cancel.addEventListener("click", () => dialog.close());
        async function submit(event) {
          if (!dialog.open || !pending || apply.disabled) return;
          const { kind, run, text } = pending;
          let framed;
          if (editor) {
            const candidate = pending;
            editor.crop.disabled = apply.disabled = input.disabled = editor.element.inert = true;
            framed = await editor.apply(event.currentTarget === editor.crop);
            if (!dialog.open || candidate !== pending) return;
            if (!framed) {
              editor.crop.disabled = apply.disabled = input.disabled = editor.element.inert = false;
              return;
            }
          }
          dialog.close();
          if (!await _clipboardExecutePasteWorkflow(() => runCoreAction("row", kind, () => run(framed), text), { respectCopiedObjects: false, privateChat: true })) {
            ui.notifications.warn("Row paste stopped. Check the target and uploads before retrying.");
          }
        }
        apply.addEventListener("click", submit);
        owner.body.append(dialog);
        dialog.showModal();
      }
      function bindPlaceableRows(tab, root) {
        const { scene, level } = canvas;
        const type = tab.documentClass?.documentName;
        const Tab = CONFIG[type]?.sidebar?.applicationClass;
        if (!Tab || !(tab instanceof Tab) || !scene || !level) return;
        for (const row of root.querySelectorAll(".placeable-entry[data-entry-id]")) {
          const id = row.dataset.entryId;
          const doc = scene.getEmbeddedDocument(type, id);
          if (!eligible(doc) || row.querySelector("[data-paste-row]")) continue;
          const button = root.ownerDocument.createElement("button");
          button.type = "button";
          button.className = "inline-control icon fa-solid fa-paste";
          button.title = "Paste to " + type + " \xB7 " + (row.querySelector(".label")?.textContent || id);
          button.setAttribute("aria-label", button.title);
          button.dataset.pasteRow = type;
          button.addEventListener("dblclick", (event) => event.stopPropagation());
          button.addEventListener("click", (event) => {
            event.stopPropagation();
            const snapshot = () => JSON.stringify([
              doc.name,
              doc.texture?.src,
              doc.path,
              doc.x,
              doc.y,
              doc.entryId,
              doc.pageId,
              doc.actorId,
              doc._stats?.modifiedTime
            ]);
            const before = snapshot();
            const current = () => canvas.ready && canvas.scene === scene && canvas.level === level && tab.rendered && tab.options.directory?.tab === tab && tab.element.contains(row) && button.isConnected && row.contains(button) && row.dataset.entryId === id && !button.closest("[hidden], [inert], :disabled, [aria-hidden=true]") && button.checkVisibility?.({ visibilityProperty: true }) !== false && doc.object && tab.isEntryVisible(doc.object) && scene.getEmbeddedDocument(type, id) === doc && eligible(doc) && before === snapshot();
            if (!current()) return ui.notifications.warn("Select a visible, editable row in the current Level.");
            if (["Drawing", "Wall"].includes(type)) return focusField(doc, current);
            review(button, doc, current);
          });
          row.append(button);
        }
      }
      module.exports = { bindPlaceableRows };
    }
  });

  // src/index.js
  var require_index = __commonJS({
    "src/index.js"(exports, module) {
      var constants = require_constants();
      var diagnostics = require_diagnostics();
      var storage = require_storage();
      var media = require_media();
      var text = require_text();
      var context = require_context();
      var clipboard = require_clipboard();
      var fieldTargets = require_field_targets();
      var notes = require_notes();
      var chat = require_chat();
      var workflows = require_workflows();
      var uiHandlers = require_ui();
      var { FoundryPasteEaterDestinationConfig } = require_config_app();
      var settings = require_settings();
      var support = require_support();
      var state = require_state();
      var { initIntegrations, registry } = require_integrations();
      uiHandlers._clipboardBindEventDocument(document);
      Hooks.once("init", function() {
        settings._clipboardRegisterSettings();
        support._clipboardRegisterRuntimeApi();
        initIntegrations();
        Hooks.on("renderFilePicker", require_file_picker().bindFilePicker);
        require_document_references().registerDocumentSelectors();
        require_import_review().registerImports();
        Hooks.on("createProseMirrorEditor", require_editor().configureEditor);
        Hooks.on("renderJournalEntrySheet", require_journal_create().journalActions);
        Hooks.on("renderDocumentDirectory", (app, root) => {
          require_receivers().bindDirectory(app, root);
          require_journal_create().journalDirectory(app, root);
          require_directory_art().artDirectory(app, root);
        });
        Hooks.on("getSceneControlButtons", uiHandlers._clipboardAddSceneControlButtons);
        Hooks.on("renderPlaceableTab", require_placeable_rows().bindPlaceableRows);
        Hooks.on("renderDrawingPalette", fieldTargets._clipboardOnRenderDrawingPalette);
        Hooks.on("renderDocumentSheetV2", fieldTargets._clipboardOnRenderPortrait);
        Hooks.on("renderChatInput", uiHandlers._clipboardOnRenderChatInput);
        Hooks.on("openDetachedWindow", uiHandlers._clipboardOnOpenDetachedWindow);
        Hooks.on("closeDetachedWindow", uiHandlers._clipboardOnCloseDetachedWindow);
        for (const { window: win } of foundry.applications?.detached?.windows?.values?.() || []) {
          uiHandlers._clipboardOnOpenDetachedWindow(win.id, win);
        }
        Hooks.on("renderChatMessageHTML", chat._clipboardOnRenderChatMessageHTML);
        diagnostics._clipboardLog("info", "Initializing foundry-paste-eater module.", {
          clipboardReadAvailable: Boolean(navigator.clipboard?.read),
          sceneControls: constants.CLIPBOARD_IMAGE_SCENE_CONTROLS
        });
      });
      Hooks.once("ready", async function() {
        await settings._clipboardMigrateLegacySettings();
        diagnostics._clipboardRegisterErrorReporting();
        support._clipboardRegisterRuntimeApi();
        registry.readyAll();
        diagnostics._clipboardLog("info", "foundry-paste-eater module is ready.", {
          clipboardReadAvailable: Boolean(navigator.clipboard?.read),
          verboseLogging: diagnostics._clipboardVerboseLoggingEnabled()
        });
        if (game.user.isGM && !navigator.clipboard?.read) {
          ui.notifications.info("Foundry Paste Eater: Direct clipboard reads are unavailable here. Browser paste events and upload fallbacks are still available where enabled.");
          diagnostics._clipboardLog("info", "Direct clipboard reads are unavailable; paste-event and upload fallbacks remain available where enabled.");
        }
      });
      module.exports = {
        FoundryPasteEaterDestinationConfig,
        __testables: {
          ...diagnostics,
          ...storage,
          ...media,
          ...text,
          ...context,
          ...clipboard,
          ...fieldTargets,
          ...notes,
          ...chat,
          ...workflows,
          ...uiHandlers,
          ...settings,
          ...support,
          ...state,
          constants: {
            CLIPBOARD_IMAGE_MODULE_ID: constants.CLIPBOARD_IMAGE_MODULE_ID,
            CLIPBOARD_IMAGE_DEFAULT_FOLDER: constants.CLIPBOARD_IMAGE_DEFAULT_FOLDER,
            CLIPBOARD_IMAGE_SOURCE_AUTO: constants.CLIPBOARD_IMAGE_SOURCE_AUTO,
            CLIPBOARD_IMAGE_SOURCE_DATA: constants.CLIPBOARD_IMAGE_SOURCE_DATA,
            CLIPBOARD_IMAGE_SOURCE_S3: constants.CLIPBOARD_IMAGE_SOURCE_S3,
            CLIPBOARD_IMAGE_SOURCE_FORGE: constants.CLIPBOARD_IMAGE_SOURCE_FORGE,
            CLIPBOARD_IMAGE_SCENE_CONTROLS: constants.CLIPBOARD_IMAGE_SCENE_CONTROLS,
            CLIPBOARD_IMAGE_TOOL_PASTE: constants.CLIPBOARD_IMAGE_TOOL_PASTE,
            CLIPBOARD_IMAGE_TOOL_UPLOAD: constants.CLIPBOARD_IMAGE_TOOL_UPLOAD,
            CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE: constants.CLIPBOARD_IMAGE_CHAT_ROOT_ATTRIBUTE,
            CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION: constants.CLIPBOARD_IMAGE_CHAT_UPLOAD_ACTION,
            CLIPBOARD_IMAGE_TEXT_NOTE_FLAG: constants.CLIPBOARD_IMAGE_TEXT_NOTE_FLAG,
            CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME: constants.CLIPBOARD_IMAGE_TEXT_NOTE_PAGE_NAME,
            CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX: constants.CLIPBOARD_IMAGE_TEXT_NOTE_JOURNAL_PREFIX,
            CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING: constants.CLIPBOARD_IMAGE_VERBOSE_LOGGING_SETTING,
            CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING: constants.CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_MEDIA_SETTING,
            CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING: constants.CLIPBOARD_IMAGE_MINIMUM_ROLE_CANVAS_TEXT_SETTING,
            CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING: constants.CLIPBOARD_IMAGE_MINIMUM_ROLE_CHAT_MEDIA_SETTING,
            CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING: constants.CLIPBOARD_IMAGE_ALLOW_NON_GM_SCENE_CONTROLS_SETTING,
            CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_CHAT_MEDIA_SETTING,
            CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_CHAT_UPLOAD_BUTTON_SETTING,
            CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_TOKEN_CREATION_SETTING,
            CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_TILE_CREATION_SETTING,
            CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_TOKEN_REPLACEMENT_SETTING,
            CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_TILE_REPLACEMENT_SETTING,
            CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_SCENE_PASTE_TOOL_SETTING,
            CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING: constants.CLIPBOARD_IMAGE_ENABLE_SCENE_UPLOAD_TOOL_SETTING,
            CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING: constants.CLIPBOARD_IMAGE_DEFAULT_EMPTY_CANVAS_TARGET_SETTING,
            CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING: constants.CLIPBOARD_IMAGE_CREATE_BACKING_ACTORS_SETTING,
            CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING: constants.CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SETTING,
            CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING: constants.CLIPBOARD_IMAGE_LOCK_PASTED_TOKEN_ROTATION_SETTING,
            CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING: constants.CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_SETTING,
            CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING: constants.CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SETTING,
            CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING: constants.CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_SETTING,
            CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING: constants.CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SETTING,
            CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING: constants.CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_SETTING,
            CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING: constants.CLIPBOARD_IMAGE_KNOWN_UPLOAD_ROOTS_SETTING,
            CLIPBOARD_IMAGE_ROLE_PLAYER: constants.CLIPBOARD_IMAGE_ROLE_PLAYER,
            CLIPBOARD_IMAGE_ROLE_TRUSTED: constants.CLIPBOARD_IMAGE_ROLE_TRUSTED,
            CLIPBOARD_IMAGE_ROLE_ASSISTANT: constants.CLIPBOARD_IMAGE_ROLE_ASSISTANT,
            CLIPBOARD_IMAGE_ROLE_GAMEMASTER: constants.CLIPBOARD_IMAGE_ROLE_GAMEMASTER,
            CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER: constants.CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_ACTIVE_LAYER,
            CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE: constants.CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TILE,
            CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN: constants.CLIPBOARD_IMAGE_EMPTY_CANVAS_TARGET_TOKEN,
            CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK: constants.CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_ASK,
            CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT: constants.CLIPBOARD_IMAGE_PASTED_TOKEN_ACTOR_TYPE_SYSTEM_DEFAULT,
            CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW: constants.CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_FULL_PREVIEW,
            CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL: constants.CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_THUMBNAIL,
            CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY: constants.CLIPBOARD_IMAGE_CHAT_MEDIA_DISPLAY_LINK_ONLY,
            CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES: constants.CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_SCENE_NOTES,
            CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED: constants.CLIPBOARD_IMAGE_CANVAS_TEXT_PASTE_MODE_DISABLED,
            CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO: constants.CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_AUTO,
            CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS: constants.CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_ALWAYS,
            CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER: constants.CLIPBOARD_IMAGE_SCENE_PASTE_PROMPT_MODE_NEVER,
            CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY: constants.CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_SCENE_ONLY,
            CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART: constants.CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_ACTOR_ART,
            CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT: constants.CLIPBOARD_IMAGE_SELECTED_TOKEN_PASTE_MODE_PROMPT,
            CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT: constants.CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_FLAT,
            CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH: constants.CLIPBOARD_IMAGE_UPLOAD_PATH_ORGANIZATION_CONTEXT_USER_MONTH,
            CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS: constants.CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CANVAS,
            CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT: constants.CLIPBOARD_IMAGE_UPLOAD_CONTEXT_CHAT,
            CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART: constants.CLIPBOARD_IMAGE_UPLOAD_CONTEXT_DOCUMENT_ART,
            CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF: constants.CLIPBOARD_IMAGE_UPLOAD_CONTEXT_PDF,
            CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO: constants.CLIPBOARD_IMAGE_UPLOAD_CONTEXT_AUDIO,
            CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT: constants.CLIPBOARD_IMAGE_MEDIA_FILE_ACCEPT,
            CLIPBOARD_IMAGE_AUDIO_EXTENSIONS: constants.CLIPBOARD_IMAGE_AUDIO_EXTENSIONS,
            CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS: constants.CLIPBOARD_IMAGE_SCENE_ACTION_CONTEXT_OPTIONS
          }
        }
      };
    }
  });
  return require_index();
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FoundryPasteEaterRuntime;
