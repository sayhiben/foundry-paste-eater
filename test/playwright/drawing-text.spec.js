const {test: base, expect} = require("@playwright/test");
const {
  buildSharedFoundryTest, resetFoundryUiState, focusCanvas, dispatchTextPaste, getSafeCanvasPoint,
  setModuleSettings, restoreModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("CA15 reviews Drawing text without creating a Note", async ({foundryPage: page}, testInfo) => {
  await resetFoundryUiState(page);
  const settings = await setModuleSettings(page, {"canvas-text-paste-mode": "scene-notes"});
  let id;
  try {
    const point = await getSafeCanvasPoint(page, 3);
    const counts = () => page.evaluate(() => [game.journal.size, canvas.scene.notes.size]);
    const before = await counts();
    id = await page.evaluate(async ({x, y}) => {
      canvas.drawings.activate();
      const [doc] = await canvas.scene.createEmbeddedDocuments("Drawing", [{
        x, y, shape: {type: "r", width: 300, height: 150}, text: "North",
        ...(canvas.level && {levels: [canvas.level.id]}),
      }]);
      return doc.id;
    }, point);
    await page.waitForFunction(id => canvas.scene.drawings.get(id)?.object?.shape, id);
    await page.evaluate(id => {
      const drawing = canvas.scene.drawings.get(id).object;
      drawing.control({forceTextEditing: true});
      drawing.enableTextEditing({forceTextEditing: true});
    }, id);
    const paste = async () => {
      await focusCanvas(page);
      expect(await dispatchTextPaste(page, {targetSelector: ".game", text: " 雪\nhttps://example.org/"})).toBe(true);
    };
    await paste();
    const field = page.getByRole("textbox", {name: "Drawing text"});
    await expect(field).toHaveValue("North 雪\nhttps://example.org/");
    await field.locator("xpath=ancestor::*[contains(@class, 'dialog')][last()]").screenshot({path: testInfo.outputPath("drawing.png")});
    await page.getByRole("button", {name: "Cancel", exact: true}).click();
    await expect(field).toHaveCount(0);
    await paste();
    await expect(field).toHaveValue("North 雪\nhttps://example.org/");
    await page.getByRole("button", {name: "Use label"}).click();
    await expect(field).toHaveCount(0);
    await page.evaluate(() => canvas.drawings.releaseAll());
    await expect.poll(() => page.evaluate(id => canvas.scene.drawings.get(id).text, id)).toBe("North 雪\nhttps://example.org/");
    expect(await counts()).toEqual(before);
  } finally {
    await page.evaluate(async id => {
      if (id) await canvas.scene.drawings.get(id)?.delete();
      canvas.tokens.activate();
    }, id);
    await restoreModuleSettings(page, settings);
  }
});
