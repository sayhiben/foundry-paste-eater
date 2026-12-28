# Register a paste target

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
