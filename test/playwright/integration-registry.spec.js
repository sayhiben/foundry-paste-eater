const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, closeOwnedContext,
  controlPlaceable, createAuthenticatedPage, dispatchFilePaste, dispatchTextPaste, focusCanvas, focusChatInput, getChatInputText,
  getNewDocuments, getSafeCanvasPoint, getStateSnapshot, resetFoundryUiState,
  restoreModuleSettings, setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const image = {filename: "test-token.png", mimeType: "image/png"};

async function registerTestAdapter(page, kinds = ["image"]) {
  await page.evaluate(kinds => {
    // Use an active package in the QA world without installing an external dependency.
    const moduleId = "foundry-paste-eater";
    const state = window.peAdapter = {inspections: 0, attempts: 0, paths: [], created: []};
    state.unregister = game.modules.get(moduleId).api.registerIntegration({
      moduleId, label: "Test integration", targets: ["canvas", "chat"], kinds, subfolders: ["test"],
      shouldYield() {
        state.inspections++;
        return state.yield === true;
      },
      resolveActions() {
        return [{
          id: "foundry-paste-eater:test", label: "Test integration upload", icon: "fa-solid fa-upload", priority: 50,
          async execute(ctx) {
            state.attempts++;
            const upload = () => ctx.ensureUploaded(ctx.files[0], "test");
            state.paths = await Promise.all([upload(), upload()]);
          },
        }];
      },
      async onDocumentsCreated(docs) {
        state.created.push(docs.map(doc => ({
          id: doc.id, type: doc.documentName, live: canvas.scene.tiles.get(doc.id) === doc,
        })));
      },
    });
  }, kinds);
}

async function waitForWorkflow(page) {
  await expect.poll(() => page.evaluate(() => globalThis.FoundryPasteEaterRuntime.__testables._clipboardGetLocked())).toBe(false);
}

async function pasteOnCanvas(page) {
  await focusCanvas(page);
  await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 3));
  await dispatchFilePaste(page, {targetSelector: ".game", ...image});
}

const test = buildSharedFoundryTest(base).extend({
  integration: async ({foundryPage: page}, use, testInfo) => {
    await resetFoundryUiState(page);
    const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
    let previous;
    const uploads = [];
    const track = request => {
      if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads.push(request.url());
    };
    page.on("request", track);
    try {
      previous = await setModuleSettings(page, {
        "default-empty-canvas-target": "active-layer", "enable-tile-creation": true,
        "minimum-role-canvas-media": "ASSISTANT", "enable-chat-media": true, "paste-rules": "{}",
      });
      await page.evaluate(() => canvas.tiles.activate());
      await registerTestAdapter(page);
      const before = await getStateSnapshot(page);
      await use({page, run, before, uploads});
    } finally {
      page.off("request", track);
      await page.evaluate(() => window.peAdapter?.unregister?.());
      await restoreModuleSettings(page, previous);
      await cleanupClipboardRun(page, run);
    }
  },
});

test("CA04 FILE03 cancels Paste As without writes and shares one upload for the selected integration", async ({integration}, testInfo) => {
  const {page, run, before, uploads} = integration;
  const chooser = page.locator("dialog[open]").filter({hasText: /Paste As/i});
  await pasteOnCanvas(page);
  await expect(chooser.getByRole("button", {name: /tile/i})).toBeVisible();
  const buttonsFit = await chooser.locator(".form-footer button").evaluateAll(buttons =>
    buttons.length >= 3 && buttons.every(button => button.scrollHeight <= button.clientHeight + 1));
  expect(buttonsFit).toBe(true);
  await chooser.screenshot({path: testInfo.outputPath("paste-as.png"), animations: "disabled"});
  await page.keyboard.press("Escape");
  await expect(chooser).toHaveCount(0);
  await waitForWorkflow(page);
  expect(uploads).toHaveLength(0);
  expect((await getStateSnapshot(page)).tiles).toEqual(before.tiles);

  await pasteOnCanvas(page);
  const chooseIntegration = chooser.getByRole("button", {name: "Test integration upload"});
  await expect(chooseIntegration).toBeVisible();
  expect(uploads).toHaveLength(0);
  await chooseIntegration.click();
  await expect(chooser).toHaveCount(0);
  await waitForWorkflow(page);
  const {paths, created, inspections, attempts} = await page.evaluate(() => window.peAdapter);
  expect(inspections).toBe(2);
  expect(attempts).toBe(1);
  expect(paths).toEqual([expect.stringContaining(run.uploadFolder), paths[0]]);
  expect(uploads).toHaveLength(1);
  expect(created).toEqual([]);
  expect((await getStateSnapshot(page)).tiles).toEqual(before.tiles);
});

test("ADM01 FILE03 waits for upload review to release focus before writing once", async ({integration}) => {
  const {page, uploads} = integration;
  const previous = await setModuleSettings(page, {"upload-rules": JSON.stringify({rules: [{field: "adapter", mode: "review"}]})});
  try {
    await pasteOnCanvas(page);
    await page.getByRole("button", {name: "Test integration upload"}).click();
    const review = page.locator("dialog[open]").filter({hasText: "Review upload"});
    await expect(review).toBeVisible();
    expect(uploads).toHaveLength(0);
    await review.getByRole("button", {name: "Upload", exact: true}).click();
    await waitForWorkflow(page);
    expect(uploads).toHaveLength(1);
    expect(await page.evaluate(() => window.peAdapter.paths.length)).toBe(2);
  } finally {
    await restoreModuleSettings(page, previous);
  }
});

test("CA13 cancels a Journal write if its readers change during Paste As", async ({integration}) => {
  const {page, run, uploads} = integration;
  await registerTestAdapter(page, ["text"]);
  const point = await getSafeCanvasPoint(page, 3);
  const {id, entryId} = await page.evaluate(async ({point, name}) => {
    const entry = await foundry.documents.JournalEntry.create({
      name, ownership: {default: 0}, pages: [{name, type: "text", text: {content: "<p>Seed</p>"}}],
    });
    const [note] = await canvas.scene.createEmbeddedDocuments("Note", [{
      ...point, entryId: entry.id, pageId: entry.pages.contents[0].id,
      text: name, texture: {src: CONFIG.JournalEntry.noteIcons.Book},
    }]);
    return {id: note.id, entryId: entry.id};
  }, {point, name: run.prefix + " Journal"});
  await focusCanvas(page);
  await setCanvasMousePosition(page, point);
  await controlPlaceable(page, "Note", id);
  const paste = () => dispatchTextPaste(page, {targetSelector: ".game", text: "New paragraph"});
  const submit = page.getByRole("button", {name: "Paste as Journal text"});
  const content = () => page.evaluate(id => game.journal.get(id).pages.contents[0].text.content, entryId);
  await paste();
  await expect(submit).toBeVisible();
  await page.evaluate(id => game.journal.get(id).update({"ownership.default": 2}).then(() => true), entryId);
  await submit.click();
  await waitForWorkflow(page);
  expect(await content()).not.toContain("New paragraph");
  // The same Note should accept a fresh gesture for the new audience.
  await focusCanvas(page);
  await paste();
  await submit.click();
  await waitForWorkflow(page);
  expect(await content()).toContain("New paragraph");
  expect(uploads).toHaveLength(0);
});

test("WI04 FILE02 leaves a multi-file paste untouched on a synchronous veto", async ({integration}) => {
  const {page, uploads, before} = integration;
  await focusCanvas(page);
  await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 3));
  const result = await page.evaluate(() => {
    window.peAdapter.yield = true;
    const transfer = new DataTransfer();
    for (const name of ["one.png", "two.png"]) transfer.items.add(new File(["image"], name, {type: "image/png"}));
    const event = new ClipboardEvent("paste", {bubbles: true, cancelable: true, clipboardData: transfer});
    document.querySelector(".game").dispatchEvent(event);
    return {claimed: event.defaultPrevented, calls: window.peAdapter.inspections};
  });
  expect(result).toEqual({claimed: false, calls: 1});
  await expect(page.locator(".foundry-paste-eater-file-choice")).toHaveCount(0);
  expect(uploads).toHaveLength(0);
  expect((await getStateSnapshot(page)).tiles).toEqual(before.tiles);
});

test("CA04 FILE13 leaves UVTT paste native while accepting an explicit board drop", async ({integration}) => {
  const {page, uploads} = integration;
  await setModuleSettings(page, {"paste-rules": JSON.stringify({canvas: "native"})});
  await focusCanvas(page);
  await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 3));
  const result = await page.evaluate(async () => {
    const moduleId = "foundry-paste-eater";
    const files = [];
    const remove = game.modules.get(moduleId).api.registerIntegration({
      moduleId, label: "Map preview", targets: ["canvas"], kinds: ["uvtt"],
      resolveActions: () => [{
        id: "map:preview", label: "Preview map", priority: 100, exclusive: true, icon: "fa-solid fa-map",
        async execute(ctx) { files.push(...ctx.files.map(file => file.name)); },
      }],
    });
    try {
      const transfer = new DataTransfer();
      transfer.items.add(new File(["{}"], "test.uvtt", {type: "application/json"}));
      const paste = new ClipboardEvent("paste", {bubbles: true, cancelable: true, clipboardData: transfer});
      document.querySelector(".game").dispatchEvent(paste);
      const event = new DragEvent("drop", {bubbles: true, cancelable: true, dataTransfer: transfer});
      document.querySelector("#board").dispatchEvent(event);
      return {paste: paste.defaultPrevented, drop: event.defaultPrevented, files};
    } finally {
      remove();
    }
  });
  await waitForWorkflow(page);
  expect(result).toEqual({paste: false, drop: true, files: ["test.uvtt"]});
  expect(uploads).toHaveLength(0);
});

test("CA04 EX03 FILE03 passes the new core Tile to its decorator exactly once", async ({integration}) => {
  const {page, before, uploads} = integration;
  await pasteOnCanvas(page);
  const chooser = page.locator("dialog[open]").filter({hasText: /Paste As/i});
  await chooser.getByRole("button", {name: /tile/i}).click();
  await expect(chooser).toHaveCount(0);
  await waitForWorkflow(page);
  const tiles = getNewDocuments(before, await getStateSnapshot(page), "tiles");
  expect(tiles).toHaveLength(1);
  expect(await page.evaluate(() => window.peAdapter.created)).toEqual([[{id: tiles[0].id, type: "Tile", live: true}]]);
  expect(uploads).toHaveLength(1);
});

test("EX02 WI09 FILE03 scopes a companion to the current system and stops a stale choice", async ({integration}) => {
  const {page, before, uploads} = integration;
  await page.evaluate(() => {
    const moduleId = "foundry-paste-eater";
    const api = game.modules.get(moduleId).api;
    const state = window.peAdapter;
    state.calls = [];
    state.install = match => {
      const remove = api.registerIntegration({
        id: "module:" + moduleId, moduleId, systemId: match ? [game.system.id] : "unrelated-test-system",
        label: "Test companion", targets: ["canvas"], kinds: ["image"],
        onInit() { state.calls.push("init"); },
        onReady() { state.calls.push("ready"); },
        resolveActions(view) {
          state.calls.push("text" in view || "rawEvent" in view ? "leaked" : "inspect");
          return [{
            id: "qa:companion", label: "Test companion", icon: "fa-solid fa-paste", priority: 60,
            async execute() { state.calls.push("execute"); },
          }];
        },
      });
      state.unregister();
      state.unregister = remove;
    };
    state.install(false);
  });
  const calls = () => page.evaluate(() => window.peAdapter.calls);
  expect(await calls()).toEqual([]);
  await page.evaluate(() => window.peAdapter.install(true));
  const choice = page.getByRole("button", {name: "Test companion"});
  await page.evaluate(() => {
    const field = document.body.appendChild(document.createElement("textarea"));
    field.id = "qa-native-input";
    field.focus();
  });
  try {
    await dispatchFilePaste(page, {targetSelector: "#qa-native-input", ...image});
    expect(await calls()).toEqual(["init", "ready"]);
  } finally {
    await page.locator("#qa-native-input").evaluate(field => field.remove());
  }
  await pasteOnCanvas(page);
  await expect(choice).toBeVisible();
  await page.evaluate(() => window.peAdapter.install(false));
  await choice.click();
  await waitForWorkflow(page);
  expect(await calls()).toEqual(["init", "ready", "inspect"]);
  await page.evaluate(() => window.peAdapter.install(true));
  await pasteOnCanvas(page);
  await choice.click();
  await waitForWorkflow(page);
  expect(await calls()).toEqual(["init", "ready", "inspect", "init", "ready", "inspect", "execute"]);
  expect(uploads).toHaveLength(0);
  expect((await getStateSnapshot(page)).tiles).toEqual(before.tiles);
});

test("CH03 FILE03 leaves private confirmation and the whisper draft outside the canvas registry", async ({integration}) => {
  const {page, before, uploads} = integration;
  const root = await focusChatInput(page);
  const editor = root + ' [contenteditable="true"]';
  const targetSelector = await page.locator(editor).count() ? editor : root;
  const draft = "/w [Clipboard QA 2] private draft";
  await page.locator(targetSelector).fill(draft);
  await dispatchFilePaste(page, {targetSelector, ...image});
  await expect(page.getByText("Send private media?", {exact: true})).toBeVisible();
  await page.getByRole("button", {name: "Cancel", exact: true}).click();
  await waitForWorkflow(page);
  expect(await getChatInputText(page, targetSelector)).toBe(draft);
  expect(await page.evaluate(() => window.peAdapter.inspections)).toBe(0);
  expect(uploads).toHaveLength(0);
  expect(getNewDocuments(before, await getStateSnapshot(page), "messages")).toHaveLength(0);
});

test("WI03 EX01 FILE03 keeps the detached sheet's registered field ahead of canvas actions", async ({integration}) => {
  const {page, uploads} = integration;
  test.skip(!await page.evaluate(() => typeof canvas.scene.sheet.detachWindow === "function"), "Requires detached Foundry windows");
  try {
    await page.evaluate(async () => { await canvas.scene.sheet.render(true); });
    const [popup] = await Promise.all([
      page.waitForEvent("popup", {timeout: 15000}),
      page.evaluate(async () => { await canvas.scene.sheet.detachWindow(); }),
    ]);
    await page.waitForFunction(() => {
      const root = canvas.scene.sheet.element;
      return root?.isConnected && root.ownerDocument !== document;
    }, null, {timeout: 15000});
    await page.evaluate(() => {
      const application = canvas.scene.sheet;
      const element = application.element.ownerDocument.createElement("input");
      element.id = "pe-integration-field";
      application.element.querySelector(".window-content").prepend(element);
      const calls = window.peAdapter.field = [];
      window.peAdapter.removeField = game.modules.get("foundry-paste-eater").api.registerPasteTarget({
        packageId: game.system.id, application, documentType: "Scene",
        element, field: "review", kinds: ["image"], canEdit: () => application.isEditable,
        preview: () => { calls.push("preview"); return false; },
        apply: () => calls.push("apply"), cancel: () => calls.push("cancel"),
      });
    });
    const targetSelector = "#pe-integration-field";
    await popup.locator(targetSelector).focus();
    await dispatchFilePaste(popup, {targetSelector, ...image});
    await expect.poll(() => page.evaluate(() => window.peAdapter.field)).toEqual(["preview", "cancel"]);
    expect(await page.evaluate(() => window.peAdapter.inspections)).toBe(0);
    expect(uploads).toHaveLength(0);
  } finally {
    await page.evaluate(async () => {
      window.peAdapter.removeField?.();
      await canvas.scene.sheet.close();
    });
  }
});

test("WI01 FILE03 denies the integration action to a Player below the canvas role", async ({browser, integration}) => {
  const session = await createAuthenticatedPage(browser, {user: "Clipboard QA 2", password: ""});
  try {
    const {page} = session;
    expect(await page.evaluate(() => game.user.role)).toBe(1);
    await registerTestAdapter(page);
    const before = await getStateSnapshot(page);
    await pasteOnCanvas(page);
    await waitForWorkflow(page);
    await expect(page.locator("dialog[open]").filter({hasText: /Paste As/i})).toHaveCount(0);
    expect(await page.evaluate(() => window.peAdapter.attempts)).toBe(0);
    const after = await getStateSnapshot(page);
    expect(after.tokens).toEqual(before.tokens);
    expect(after.tiles).toEqual(before.tiles);
    expect((await getStateSnapshot(integration.page)).tiles).toEqual(integration.before.tiles);
  } finally {
    await closeOwnedContext(session.context);
  }
});
