const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste,
  restoreModuleSettings, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);

for (const [tab, type] of [
  ["journal", "JournalEntry"],
  ["scenes", "Scene"], ["actors", "Actor"], ["items", "Item"],
]) {
  test("FILE06 cancel and retry an SVG draft in " + tab, async ({foundryPage: page}, testInfo) => {
    const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
    const previous = await setModuleSettings(page, {"svg-upload-mode": "ask"});
    const created = () => page.evaluate(({type, name}) => game.collections.get(type).contents
      .filter(doc => doc.name === name).map(doc =>
        doc.pages?.contents[0]?.src ?? doc.initialLevel?.background.src ?? doc.img), {type, name: run.prefix});
    let uploads = 0;
    const countUpload = request => {
      if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
    };
    page.on("request", countUpload);
    try {
      await page.evaluate(tab => {
        ui.sidebar.expand();
        ui.sidebar.activateTab(tab);
      }, tab);
      const action = page.locator("#" + tab + " .directory-header button[data-paste-create]");
      const dialog = page.locator("dialog.document-draft");
      const create = dialog.getByRole("button", {name: /^Create /});
      const paste = () => dispatchFilePaste(page, {
        targetSelector: "dialog.document-draft textarea", filename: "test-token.svg", mimeType: "image/svg+xml",
      });
      await action.click();
      await dialog.locator("input").fill(run.prefix);
      await paste();
      await expect(dialog.getByRole("status")).toContainText("Export a PNG");
      await expect(create).toBeDisabled();
      if (type === "JournalEntry" && process.env.PE_CAPTURE) {
        await dialog.locator("input").fill("Cavern map");
        await paste();
        await dialog.screenshot({path: "docs/review/draft-svg.png"});
      }
      await expect(dialog.getByRole("button", {name: "Cancel"})).toBeEnabled();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      expect(await created()).toEqual([]);
      expect(uploads).toBe(0);

      await setModuleSettings(page, {"svg-upload-mode": "svg"});
      await action.click();
      await dialog.locator("input").fill(run.prefix);
      const select = dialog.locator("select");
      if (await select.count() && !await select.inputValue()) await select.selectOption({index: 1});
      await paste();
      await expect(create).toBeEnabled();
      await setModuleSettings(page, {"svg-upload-mode": "ask"});
      await create.click();
      await expect(dialog.getByRole("status")).toContainText("Export a PNG");
      await expect(dialog.getByRole("button", {name: "Cancel"})).toBeEnabled();
      expect(await created()).toEqual([]);
      expect(uploads).toBe(0);

      await setModuleSettings(page, {"svg-upload-mode": "svg"});
      await paste();
      await create.click();
      await expect(dialog).toHaveCount(0);
      await expect.poll(created).toEqual([expect.stringContaining(run.uploadFolder)]);
      expect(uploads).toBe(1);
    } finally {
      page.off("request", countUpload);
      await restoreModuleSettings(page, previous);
      await page.evaluate(async ({type, name}) => {
        for (const doc of game.collections.get(type).contents.filter(doc => doc.name === name)) await doc.delete();
        ui.sidebar.activateTab("chat");
      }, {type, name: run.prefix});
      await cleanupClipboardRun(page, run);
    }
  });
}
