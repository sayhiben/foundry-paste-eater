# Clipboard clients and Foundry windows

Use this companion to the [target inventory](paste-targets.md) when deciding **whether a paste reaches a target**, **what the client actually supplied** and **what the target can store**. A copied web image, an image URL and a file copied in the operating system can all look identical to the user.

Start with the [attachment index](attachments.md) for link and file variants. The [client checklist](attachment-verification.md) separates captured evidence from real keyboard, file-manager and touch checks still needed.

**Evidence.** This is a reference for Foundry **14.371**. It combines the v14 API, installed client schemas and templates, and Paste Eater's source. The client checks below are a test plan. They do not certify every browser, OS, storage provider or game system. Paste Eater **1.4.2** adds a native paste modifier, draft handling and private recipient confirmation. Recommendations below are proposals unless marked current.

## Start with the gesture

| Entry point | Current behavior and limits | Proposed rule |
| --- | --- | --- |
| Keyboard, browser menu or OS Paste | The browser can deliver a [paste event](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event) and [clipboardData](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardEvent/clipboardData) without a preceding keydown. Paste Eater [routes this event](../src/ui/paste-events.js). | Capture files, types and relevant strings during that event. Respect a handled event, native bypass, composing text and protected fields. Only consume a paste with a known destination and action. A second clipboard read could pick up different content. |
| Scene **Paste Media, PDF, or Audio** | [Auto](../src/ui/scene-controls.js) opens one labeled prompt and tries one direct read. Window blur, manual paste, dismissal or a ten-second timeout invalidates pending results. **Always show prompt** waits for paste. **Never show prompt** uses only direct read. These tools skip ordinary prose and the copied placeable buffer. | Keep manual paste and a file chooser reachable after denial, timeout or missing types. Accept exactly one result if a manual paste beats the pending read. Closing ends the request. |
| File chooser and drag/drop | [File selection](../src/paste/scene-tools.js) and [chat drops](../src/ui/chat.js) are separate ways to deliver files. Foundry has its own [drag/drop handlers](https://foundryvtt.com/api/v14/classes/foundry.applications.ux.DragDrop.html). | Share format and permission checks. Preserve native document drags. Never treat choosing a file as permission to read the clipboard. |
| Copied Foundry objects | [Placeables](https://foundryvtt.com/api/v14/classes/foundry.canvas.layers.PlaceablesLayer.html) and [Region shapes](https://foundryvtt.com/api/v14/classes/foundry.canvas.layers.RegionLayer.html) have internal copy/cut actions. Paste Eater [checks the active layer's copied objects](../src/canvas/selection.js). The Region shape buffer has a separate path in 14.371. | Give the native canvas action priority. Check copied and cut objects, copied shapes and an unrelated system image with the same shortcut. Expect only the native operation. Explicit media tools remain available. |

Direct [clipboard reads](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/read) require a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts). Test the actual player origin. A host's localhost result cannot predict a remote HTTP session. [Permission and activation rules](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API) differ across engines. Chromium can prompt for clipboard permission. Firefox can show a one-use Paste menu. Paste Eater skips polling, automatic retries, startup prompts and reads on focus. A file URI, local path or copied-files metadata alone cannot supply file bytes or create a scene handout. A denied read should leave the same target available for a manual paste.

## What arrived

Inspect each event item, file and available [ClipboardItem type](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem/types). [Current extraction](../src/clipboard.js) looks for PDF, audio, images/video, links and text, and acts on a single result. The following rules address ambiguous inputs across all targets.

| Source | Examples to test | Recommended outcome |
| --- | --- | --- |
| Screenshot or copied web image | Unnamed PNG, a JPEG converted to PNG by the browser, bitmap with an HTML image and URL | Use one suitable representation. Preserve the delivered format. Avoid a second upload or network request when usable bytes suffice. |
| File manager | Named file, empty MIME, several distinct files, filename only, local path, URI list | Paste Eater prefers a real file and asks for one when several fit. Compare two files with identical names and an incompatible file. Never dereference local paths or publish them as handouts. Offer file selection when bytes are missing. |
| Rich text, ordinary prose and links | HTML plus plain text, captions, links inside paragraphs, a single direct link, a Foundry UUID | Preserve text and editor semantics. Only promote an unambiguous standalone resource on a suitable target. Do not execute markup, scripts, roll syntax or commands on paste. |
| Audio and video | Audio WebM, video WebM, ambiguous WebM, unnamed WAV, clip with a misleading suffix | Check actual kind, file constraints and client decoding. Use target context only when compatible. If still ambiguous, offer a choice before writing. Never start playback from an unknown payload. |
| Unsupported payload | Directory, private application format, empty file, unreadable blob, incompatible codec | Leave native editing intact. In an explicit paste action explain the limitation once and offer a compatible file. Avoid unrelated scene objects, chat messages and uploads. |

### File types and destinations

The v14 [file categories](https://foundryvtt.com/api/v14/variables/CONST.FILE_CATEGORIES.html) and [uploadable extensions](https://foundryvtt.com/api/v14/variables/CONST.UPLOADABLE_FILE_EXTENSIONS.html) describe different capabilities. Intersect the receiving [FilePathField](https://foundryvtt.com/api/v14/classes/foundry.data.fields.FilePathField.html), picker restrictions, upload backend and client renderer. A suffix in [Paste Eater's constants](../src/constants.js) alone cannot establish compatibility.

| Foundry category in 14.371 | Extensions | Safe destination |
| --- | --- | --- |
| Image | APNG, AVIF, BMP, GIF, JPEG, JPG, PNG, SVG, TIFF, WebP | Image fields, compatible textures and editors. Check animation and SVG rendering separately. |
| Video | M4V, MP4, OGV, WebM | Video or compatible texture fields. Test actual frames, aspect ratio and playback. |
| Audio | AAC, FLAC, M4A, MID, MP3, OGG, Opus, WAV, WebM | Sound destinations. Preserve existing playback settings on replacement. |
| Texture | Images and video plus BASIS and KTX2 | Only declared texture receivers. Verify actual decoding before offering a preview. |
| Text files | CSV, JSON, MD, PDF, TSV, TXT, XML, YML, YAML | PDF page for a PDF. For the rest, a matching picker or explicit format-aware importer. Pasted prose in an editor stays text. |
| Font | OTF, TTF, WOFF, WOFF2 | File font source or matching picker. Keep system font names as ordinary text. |
| Graphics | FBX, GLB, GLTF, MTL, OBJ, STL, USDZ | Matching picker or an explicitly registered consumer. No automatic 3D placement or fetching companion files. |
| HTML templates | HTML, HBS, Handlebars | Outside the default upload set. Rich clipboard HTML follows editor rules and cannot install templates. |

The module's recognition of additional names such as ICO, TIF, MPEG and MPG does not make them core picker formats. Check [Foundry's media guidance](https://foundryvtt.com/article/media/) when preparing interoperable fixtures. The specialist formats above are inventory candidates, with no general Paste Eater importer promised.

## Window and integration boundaries

| Surface | Native or current support | Proposed handling and a discriminating check |
| --- | --- | --- |
| Main game, docked tabs, floating sidebar and ordinary application windows | [ApplicationV2](https://foundryvtt.com/api/v14/classes/foundry.applications.api.ApplicationV2.html) can host several forms in one document. The module [binds the main document](../src/index.js). | Resolve the focused element and its owning app. With two sheets open, paste into the lower sheet's focused field while the pointer is over the other. Only that field changes. Empty frames, loading overlays, controls and background chrome are inert. |
| Detached window and reattached app | The [open](https://foundryvtt.com/api/v14/functions/hookEvents.openDetachedWindow.html) and [close](https://foundryvtt.com/api/v14/functions/hookEvents.closeDetachedWindow.html) hooks expose the window. In 14.371 a move can occur without a new render. Current [chat setup](../src/ui/chat.js) also binds its owner document. Other detached sheets need explicit verification. | Bind once per owned document, resolve focus and DOM types in its window, and clear modifiers on blur. Test detach, reattach, re-render, close during upload and reopen. One event yields at most one action. Never fall back to the parent canvas. |
| [File Picker](https://foundryvtt.com/article/file-picker/) browser, upload area and selected path | Core provides file selection, typed paths, upload and file drop. The [picker app](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html) differs from an [embedded file field](https://foundryvtt.com/api/v14/classes/foundry.applications.elements.HTMLFilePickerElement.html). Paste Eater recognizes [specific document fields](../src/field-targets.js). | An explicit file-list paste can upload once to the visible writable source, bucket and folder, then select the returned file for review. Keep search, paths and folder-only controls native. Check denied roles, Core Data, Data root, restricted package folders, disabled uploads, custom providers and switching folders mid-read. Never redirect a rejected upload. |
| [Game settings](https://foundryvtt.com/article/settings/), [prototype overrides](https://foundryvtt.com/api/v14/classes/foundry.applications.settings.menus.PrototypeOverridesConfig.html) and [fonts](https://foundryvtt.com/api/v14/classes/foundry.applications.settings.menus.FontConfig.html) | Core renders typed settings and custom submenus. The prototype override turn marker accepts an image or video per tab. The file font source is a font picker. No general module handler exists for these settings. | Respect setting scope and permission. Stage the compatible field only, preserve unsaved changes and verify Cancel versus Save across tabs. Leave folders, key bindings, permission grids, device settings, secrets and generic strings native. |
| [Edit World](https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.apps.WorldConfig.html) inside a running world | 14.371 exposes the form to a full GM outside demo mode. The world background is image-only. Description is HTML. | Allow a compatible image in the background picker. Preserve native editing in the description. Check the changed preview, cancel and save separately. Never change launch settings or submit the form on paste. |
| Setup, join, license, administrator screens, player management and [stream helper](https://foundryvtt.com/api/v14/functions/hookEvents.streamReady.html) | These views have different lifecycles from the in-world game. No general in-world paste target should be assumed. | Keep form editing native and stream output passive. Verify no listener reads credentials, posts to chat, opens a clipboard prompt or creates files. |
| System and module sheets, custom elements and embedded editors | Custom sheets can change field names and meanings. [Event paths](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath) omit closed shadow internals. The module has a [specific Tokenizer guard](../src/paste/workflow-runner.js). | Offer opt-in adapters scoped to a package, app, document and field with accepted kinds, edit checks and a staging callback. Recheck permissions and ownership before writing. Respect an existing handler. Leave closed components and cross-origin frames to their owners. Test disabled integrations, duplicate field names, nested editors and an unrelated `src` field. |

**Proposed GM controls.** Group overrides by destination and input kind. Show the effective default, allow **Native**, **Use default** or a compatible alternative, and offer a per-row reset. Reserve **Ask** for genuine ambiguity or a user-selected preference. Do not persist permission grants or whisper recipients. The client bypass should work for an individual paste without editing world settings.

## Proposed routing checks

Compare each change under review with the 1.4.2 baseline. Use the [target IDs](paste-targets.md) and [attachment IDs](attachments.md) to repeat the same input across clients. These checks describe expected outcomes. Record observed gestures and simulations separately in [client verification](attachment-verification.md).

| Issue | Targets and input | Check |
| --- | --- | --- |
| [#1](https://github.com/sayhiben/foundry-paste-eater/issues/1) | CA03 CA07 AU01 CH01 · FILE03 FILE08 | Try Escape, window close and Cancel on Token and audio prompts. Verify zero folders, files and document changes. Retry with the default button. |
| [#2](https://github.com/sayhiben/foundry-paste-eater/issues/2) | CA09 CA12 CA14 · FILE03 FILE07 URL11 | Paste video onto a Note, then an image. Check that only the image uploads. Revoke edit rights during a prompt and retry. |
| [#9](https://github.com/sayhiben/foundry-paste-eater/issues/9) | CA07 CA08 · FILE03 | Select two Tokens linked to one Actor. Compare the preview with writes on both scenes. Change a link before confirming and check that the paste stops. |
| [#10](https://github.com/sayhiben/foundry-paste-eater/issues/10) | CA05 CA10 · FILE01 | Disable Token and Tile creation and replacement. Compare text and PNG with and without Journal access. |
| [#11](https://github.com/sayhiben/foundry-paste-eater/issues/11) | CA10 CA13 · FILE01 FILE10 | For each gesture count one append per text page or one PDF page per Journal. Include a read-only destination and check for zero writes. |
| [#19](https://github.com/sayhiben/foundry-paste-eater/issues/19) | WI02 WI03 ED08 · FILE03 | Move a sheet between windows. Paste into a supported field, search and a read-only control. Only the editable field should receive media. |
| [#21](https://github.com/sayhiben/foundry-paste-eater/issues/21) | CA01 CA02 CA16 · FILE03 FILE10 | Copy a placeable or Region shape. Check for one native operation and no module writes. Repeat with explicit Paste Media. |
| [#4](https://github.com/sayhiben/foundry-paste-eater/issues/4) | WI04 CH02 CA05 · URL01 FILE02 | Pair HTML, text and URI lists. Keep a caption with its links and line breaks. Compare a single linked image. |
| [#6](https://github.com/sayhiben/foundry-paste-eater/issues/6) | CH01 CH06 AU03 · FILE07 FILE08 | Compare typed WebM by paste, drop and upload with Sounds active. Check one route per file and the extension of an unnamed WAV. |
| [#3](https://github.com/sayhiben/foundry-paste-eater/issues/3) | WI05 CH01 CA05 · URL02 URL11 URL13 | Compare an ordinary page and extensionless image with an HTML login, partial download and denied upload. Verify chat retains failed links and no unrelated Note appears. |

## Cross-platform verification

Start with a screenshot, a file copied from disk, a paragraph containing a link and a direct URL. Repeat the affected case with one permitted and one denied role. Use a genuine gesture for OS claims. [Synthetic events](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event) can test routing but cannot demonstrate browser insertion, permission UI or which native representations reach the page.

| Client | Gesture and control case | What to observe |
| --- | --- | --- |
| Windows, Chrome or Edge | [Ctrl+V](https://support.microsoft.com/en-us/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec), context-menu Paste, Explorer file and screenshot | Compare actual files and text. Repeat with Ctrl+Shift+V and with a copied Foundry object. Native shortcuts can vary by app. |
| macOS, Chrome or Firefox | [Cmd+V and Edit → Paste](https://support.apple.com/en-us/102553), Finder, screenshot and a copied Safari image | Check Finder files versus URL-only payloads, modifier release after switching windows, and the explicit picker fallback. |
| Linux, X11 and Wayland | Ctrl+V, menu paste and file manager on each available session. Compare selected text with middle-click where supported. | Treat [primary selection](https://wayland.app/protocols/primary-selection-unstable-v1) separately from the system clipboard. Never synthesize a second paste from a mouse button or assume local file paths are readable. |
| Firefox and Chromium as separate clients | Test an allowed read, denial, lost focus, browser prompt, timeout and a manual paste while a read is pending. | Record actual browser capabilities. Verify a single action, one fallback and no repeated permission requests. |
| Foundry desktop versus browser | Compare a [packaged Electron host](https://foundryvtt.com/article/hosting/) and a browser connected to that world. Exercise detached windows in both. | Use the web interfaces exposed to the module. Never assume access to [Electron's privileged clipboard](https://www.electronjs.org/docs/latest/api/clipboard) or local filesystem. |
| Touch and keyboard-free input | Long-press Paste in a real editable area, use the manual scene prompt, then choose a file. Try with no prior pointer position. | Verify the intended focus, no stale selection and a reachable exit. Record platform limitations. Foundry [lists desktop clients and excludes Safari](https://foundryvtt.com/article/requirements/), so treat mobile and Safari as exploratory. |

Record Foundry, module and system versions, OS, browser, gesture, target and offered types, permission result and counts of uploads and document changes. Omit clipboard contents, filenames, personal identifiers, signed URLs and credentials. Follow the [testing guide](../TESTING.md#pick-a-check) to rerun only relevant cases.
