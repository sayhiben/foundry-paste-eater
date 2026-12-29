# Register a paste target

Use `registerPasteTarget` for a specific control. To add a canvas or sheet action, leave a gesture to another handler, or process created documents, [register an integration](#register-an-integration).

After the ready hook, register each rendered field separately. Pass the application instance (legacy or V2), a stable field name and the actual focused element. The application must expose its editable document through `document` or `object`. Use the active system ID or an active module ID. Keep a teardown function per control, call it on close or before rerender, and register the replacement. No dependency on another package is required.

```js
function bindPortrait(app, element) {
  const api = game.modules.get("foundry-paste-eater")?.api;
  return api?.registerPasteTarget?.({
    packageId: game.system.id, application: app, documentType: "Item",
    field: "system.portrait", element, kinds: ["image"],
    readOnly: !app.isEditable,
    canEdit: () => app.isEditable && !element.readOnly,
    preview: ({kind}) => window.confirm(`Stage this ${kind} in the portrait field?`),
    apply: ({path}) => {
      element.value = path;
      element.dispatchEvent(new Event("change", {bubbles: true}));
    },
    cancel: () => element.focus(),
  });
}
```

For a custom, non-ProseMirror editor use its normal selection, transaction and undo API. For example, given an editor that can preserve a bookmark and insert a safe link, use these callbacks.

```js
function bindEditor(app, editor) {
  let bookmark;
  return game.modules.get("foundry-paste-eater")?.api?.registerPasteTarget?.({
    packageId: game.system.id, application: app, documentType: "JournalEntryPage",
    field: "briefing", element: editor.dom, kinds: ["audio", "pdf"],
    canEdit: () => editor.editable && !editor.disposed,
    preview: ({kind}) => {
      bookmark = editor.bookmark();
      return window.confirm(`Insert a link to this ${kind} file?`);
    },
    apply: ({kind, path}) => editor.insertLink(bookmark, path, kind),
    cancel: () => editor.restore(bookmark),
  });
}
```

Supported kinds are `image`, `video`, `audio`, `pdf` and `texture`. Declare texture only for a compatible compressed texture receiver. Unsupported models require a separate validated importer. Declare a stable application class and field key across renders. Register the exact control once per package. The last registration by that package replaces the prior one. Use the returned function to unregister.

Native handlers, protected controls, chat and core field routes take precedence. Paste Eater checks module access, the live document, file format, size and storage permissions. The synchronous `canEdit` callback must return true. Only the chosen handler receives `{kind, type, size}` for preview. Return true or a promise resolving to true to accept. Only the resulting storage path and kind reach `apply`. No callback receives clipboard data. Check your own selection and save rules before applying. A canceled preview causes no write. If an app closes during upload, a file may remain without a document reference.

If active packages agree on a field but conflict on handling, the current paste stays native. The GM can choose a package for that document type, application class, field and kind on future pastes. Disabled packages and removed controls cannot handle paste. The module does not sandbox package code. See [EX01–03](paste-targets.md).

## Register an integration

An optional module can call `game.modules.get("foundry-paste-eater")?.api?.registerIntegration` after Paste Eater initializes. Use your active Foundry module ID. No manifest dependency or extra paste listener is needed. See the [TypeScript declarations](../src/integrations/index.d.ts) for the complete contract.

For example, a GM's reference panel can offer to upload one canvas image and display it locally. In your panel's render hook, call `bindReferencePanel` with its preview `<img>`. Save the returned function and call it on close or before rebinding.

```js
function bindReferencePanel(preview) {
  const api = game.modules.get("foundry-paste-eater")?.api;
  return api?.registerIntegration?.({
    moduleId: "reference-panel",
    label: "Reference panel",
    targets: ["canvas"],
    kinds: ["image"],
    subfolders: ["references"],
    isAvailable: () => game.user.isGM && preview.isConnected,
    resolveActions({files}) {
      if (files.length !== 1) return [];
      const previous = preview.src;
      return [{
        id: "reference-panel:preview",
        label: "Upload to reference panel",
        icon: "fa-solid fa-image",
        priority: 50,
        async execute(ctx) {
          if (!ctx.isCurrent() || preview.src !== previous) return;
          const path = await ctx.ensureUploaded(ctx.files[0], "references");
          if (!ctx.isCurrent() || preview.src !== previous) {
            throw new Error("The reference panel changed.");
          }
          preview.src = path;
        },
      }];
    },
  });
}
```

### Timing and scope

Register during `setup` for module-wide behavior or later for a specific application. Each registration replaces the previous one for that module. Its teardown removes only that registration. Remove your own event listeners separately.

Starting in 1.6.0, a module can restrict its registration to one or more game systems. For example, add `id: "module:reference-panel"` and `systemId: ["dnd5e", "pf2e"]` to the example above to offer the panel only when that module is active in either system.

For a single system, use a string such as `systemId: "dnd5e"`. Any registration with `systemId` must set `id` to `"module:" + moduleId`. IDs are case-sensitive. A missing system never matches a declared list. A module without a system restriction can omit `id` as before.

The registry copies these IDs at registration. Replacing a registration invalidates its pending choices. A package cannot replace a bundled adapter or gain access to clipboard text during inspection by choosing an ID. If a companion is optional, check its capability only on the actions that use it.

Paste Eater calls `onInit()` for active modules and `onReady()` for available ones. Late registrations can run both immediately. If a module’s API becomes available after Foundry is ready, its first matching event runs `onReady()` once before calling the integration. Register any settings and external hooks early enough for their Foundry events. Those events are never replayed. Optional `isAvailable()` must return `true` synchronously and may be called repeatedly.

Declare nonempty `targets` and `kinds` arrays. Both must match.

| Target | Eligible behavior |
| --- | --- |
| `canvas` | Inspect eligible pastes of `image`, `video`, `audio`, `pdf`, `text`, `html`, `json` or `uvtt`. A map adapter can also handle an external files-only drop on the focused board. |
| `sheet` | Pass the exact rendered instance as `application`. Paste on the focused, editable sheet surface accepts same-kind image, video, audio or PDF files without accompanying text, HTML or links. |
| `chat`, `playlist`, `directory`, `row` | Observe scoped creations only. Chat notifications exclude drafts, whispers and blind messages. Directory and row drafts containing protected links also skip notification. |

Existing focus, native bypass, copied-object, role and world rules still apply. Exact field targets, editors, direct media links and explicit scene tools keep their own routing. Plain JSON objects or arrays up to 65,536 characters can match `json`. HTML alone can match `html`. A `uvtt` batch requires nonempty `.dd2vtt`, `.df2vtt` or `.uvtt` files and scene creation rights. Ordinary map paste inherits the canvas default, including **Use native paste**. An explicit board drop is independent of this setting. The adapter supplies the importer.

### Inspect and choose

Keep `shouldYield(ctx)` and `resolveActions(ctx)` synchronous and free of side effects. Never read bytes, fetch, upload or open dialogs here. Promises cannot claim a native event. Inspection exposes scope, focus, modifiers, canvas scene, level, position and selection, and file metadata (type, size and optional extension). Raw events, filenames, clipboard content and upload methods stay private during inspection. Treat the live Foundry and DOM objects as read-only.

Return `true` from `shouldYield` to leave the entire event untouched. Before opening the canvas file chooser, Paste Eater checks vetoes once per eligible kind, sharing metadata only for that kind. After file selection only bundled media actions can compete with core for the chosen file. The public API receives no additional file data from this step. Return `[]` from `resolveActions` to let other actions compete. Give each action a unique `module-id:action` ID (`core:` is reserved), plain label, Font Awesome classes and finite priority. Higher values sort first, then IDs break ties. Core actions use 10.

A sole action runs immediately. Reserve `exclusive: true` for unambiguous matches. The highest-ranked exclusive action skips the chooser. Otherwise competing actions open **Paste As…**. Closing, cancelling or failing to open the chooser causes no upload. An error in the chosen action ends that paste.

### Execute and observe

Only the selected `execute(ctx)` receives the captured files or text and HTML. File actions receive null text and HTML. Confirm destructive changes before uploading. Call `ctx.isCurrent()` before work and after awaits. Recheck your own target, ownership, update and creation permissions before mutation.

- `await ctx.ensureUploaded(file, subfolder)` defaults to the first captured file and the normal destination. Each file object and route shares one promise, including failures, until this gesture ends. Retry with a fresh gesture.
- Declare extra `subfolders` as single names of 1–64 ASCII letters, digits, underscores or hyphens, starting with a letter or digit. Organized uploads append the name under the context, user and month. Flat uploads stay at the root. Different aliases still count as separate requests. Distinct writes within the same paste keep separate filenames even when image conversion gives them the same base name.
- Uploads enforce canvas media access, `FILES_BROWSE`, `FILES_UPLOAD`, media validation, size limits and storage policy. A failed edit after upload may leave a stored file. Never log clipboard content, paths or signed URLs.
- For a separate user command, call `await api.uploadFile(file, subfolder)` with a supported media file and an optional name following the same rules. It uses the same upload checks and rejects during inspection or another active workflow.

Return an array of newly created Foundry documents from `execute`, or return nothing for updates and previews. For media links, the core workflow notifies observers of the final result. For example, a failed WebM download that falls back to a PNG triggers image callbacks. After success, matching `onDocumentsCreated(docs, ctx)` observers receive the deduplicated creations and `{target, kind}`. Only the chosen adapter receives its execution context and may reuse cached uploads. No new uploads can start in this hook. A failing observer does not block the next one.

### Bundled system adapters

The [system registry](https://github.com/sayhiben/foundry-paste-eater/issues/126) routes imports for [supported game systems](system-imports.md). The [Shadowdark adapter](../src/integrations/systems/shadowdark.js) checks character exports and monster text before opening the native importer. A bundled importer may pass the exact newly opened form root to `current(root)` while that form has focus. The original receiver, user, scene and permissions still have to match. The public registration API above remains scoped to a module.

- Register a unique `system:<name>` with the exact supported system ID or IDs. Include `moduleId` only for a required companion. Check the installed document models and version before offering any mapping.
- Use a focused world Actor, Item or Journal create button, or [bind an exact sheet receiver](../src/integrations/systems/receivers.js) with a live capability check. Editors require explicit opt-in. Selected canvas documents keep their own behavior. An eligible empty canvas keeps **Paste as Journal text** as a choice.
- Use [`offer`](../src/integrations/systems/structured.js) to recognize a complete model, preview its changes and apply only the confirmed mapping. The recognizer gets at most 65,536 characters of plain text. HTML, links and mixed transfers stay outside this path. At an import control, a single JSON file up to 2 MiB first offers a neutral review. Only execution reads it, with strict UTF-8 and attachment limits. Malformed input, excessive nesting, unsafe keys and Foundry exports cannot reach the mapper.
- Check `current()` before each write, including after a dialog. Recheck the relevant creation permission and document class, or ownership and update rights on the destination and its parents. Structured imports cannot call `ensureUploaded`. Return only newly created documents. Cancelling or failing an import ends that gesture.
