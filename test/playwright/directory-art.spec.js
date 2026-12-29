const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, getStateSnapshot,
  restoreModuleSettings, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("DI01 FILE03 review dimensions, cancel and create one inactive Scene", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const active = await page.evaluate(() => {
      ui.sidebar.expand();
      ui.sidebar.activateTab("scenes");
      return canvas.scene.id;
    });
    const before = await getStateSnapshot(page);
    const action = page.locator("#scenes .directory-header button[data-paste-create]");
    const dialog = page.locator("dialog.document-draft");
    const scenes = () => page.evaluate(name => game.scenes.contents.filter(s => s.name === name).map(s => ({
      active: s.active, navigation: s.navigation, width: s.width, height: s.height, src: s.initialLevel.background.src,
    })), run.prefix);
    for (const save of [false, true]) {
      await action.focus();
      await action.press("Enter");
      await expect(dialog).toContainText("inactive Scene");
      await dispatchFilePaste(page, {targetSelector: "dialog.document-draft textarea", filename: "test-token.png", mimeType: "image/png"});
      await expect(dialog).toContainText("512 × 512 px");
      expect(await scenes()).toHaveLength(0);
      if (save && process.env.PE_CAPTURE) {
        await dialog.locator("input").fill("Map of the Reach");
        await dialog.screenshot({path: "docs/review/target-34.png"});
      }
      await dialog.locator("input").fill(run.prefix);
      await dialog.getByRole("button", {name: save ? "Create Scene" : "Cancel"}).click();
      await expect(dialog).toHaveCount(0);
    }
    await expect.poll(scenes).toEqual([{
      active: false, navigation: false, width: 512, height: 512, src: expect.stringContaining(run.uploadFolder),
    }]);
    expect(await page.evaluate(() => canvas.scene.id)).toBe(active);
    const after = await getStateSnapshot(page);
    for (const key of ["notes", "tiles", "tokens", "journals", "messages"]) expect(after[key]).toHaveLength(before[key].length);
  } finally {
    await page.evaluate(async name => {
      for (const scene of game.scenes.contents.filter(s => s.name === name)) await scene.delete();
      ui.sidebar.activateTab("chat");
    }, run.prefix);
    await cleanupClipboardRun(page, run);
  }
});

for (const type of ["Actor", "Item"]) {
  test("DI02 DI03 FILE03 creates one " + type + " in a chosen folder", async ({foundryPage: page}, testInfo) => {
    const run = await beginClipboardRun(page, testInfo);
    const previous = await setModuleSettings(page, {"paste-rules": "{}"});
    const tab = type.toLowerCase() + "s";
    let id;
    try {
      id = await page.evaluate(async ({type, tab, name}) => {
        ui.sidebar.expand();
        ui.sidebar.activateTab(tab);
        const folder = await foundry.documents.Folder.create({type, name});
        return folder.id;
      }, {type, tab, name: run.prefix});
      const before = await getStateSnapshot(page);
      const action = page.locator("#" + tab + ' [data-folder-id="' + id + '"] button[data-paste-create]');
      await action.click();
      const dialog = page.locator("dialog.document-draft");
      await expect(dialog).toContainText(run.prefix);
      await dialog.locator("input").fill(run.prefix);
      const select = dialog.locator("select");
      if (!await select.inputValue()) await select.selectOption({index: 1});
      const chosen = await select.inputValue();
      await dispatchFilePaste(page, {targetSelector: "dialog.document-draft textarea", filename: "test-token.png", mimeType: "image/png"});
      if (type === "Actor") {
        await expect(dialog.locator("[data-frame-shape]")).toHaveValue("free");
        await expect(dialog.locator("[data-frame-action=crop]")).toBeEnabled();
        await dialog.locator("[data-frame-action=full]").click();
      } else {
        await expect(dialog.locator(".pe-frame-editor")).toHaveCount(0);
        await dialog.getByRole("button", {name: "Create Item"}).click();
      }
      await expect(dialog).toHaveCount(0);
      const created = await page.evaluate(({type, name}) => game.collections.get(type).contents
        .filter(doc => doc.name === name).map(doc => ({folder: doc.folder.id, type: doc.type, img: doc.img})),
      {type, name: run.prefix});
      expect(created).toEqual([{folder: id, type: chosen, img: expect.stringContaining(run.uploadFolder)}]);
      expect((await getStateSnapshot(page)).tokens).toEqual(before.tokens);
    } finally {
      await restoreModuleSettings(page, previous);
      await page.evaluate(async ({type, name, id}) => {
        for (const doc of game.collections.get(type).contents.filter(doc => doc.name === name)) await doc.delete();
        if (id) await game.folders.get(id)?.delete();
        ui.sidebar.activateTab("chat");
      }, {type, name: run.prefix, id});
      await cleanupClipboardRun(page, run);
    }
  });
}
