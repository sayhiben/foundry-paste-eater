const {test: base, expect} = require("@playwright/test");
const {beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, controlPlaceable, createTile, dispatchFilePaste,
  dispatchTextPaste, getFixtureUrl, getSafeCanvasPoint, resetFoundryUiState} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("CA17 replace one Tile from its Placeables row and leave another selected", async ({foundryPage: page}, testInfo) => {
  await resetFoundryUiState(page);
  const run = await beginClipboardRun(page, testInfo);
  try {
    const point = await getSafeCanvasPoint(page, 5);
    const data = {...point, textureSrc: getFixtureUrl("test-token.png"), width: 120, height: 90};
    const first = await createTile(page, data);
    const second = await createTile(page, {...data, x: point.x + 150});
    await controlPlaceable(page, "Tile", first.id);
    await page.evaluate(() => {
      ui.sidebar.expand();
      ui.sidebar.activateTab("placeables");
    });
    const action = page.locator('.placeable-entry[data-entry-id="' + second.id + '"] [data-paste-row=Tile]');
    const dialog = page.locator("dialog.placeable-row-paste");
    const targetSelector = "dialog.placeable-row-paste textarea";
    const state = () => page.evaluate(([first, second]) => {
      const tile = canvas.scene.tiles.get(second);
      const link = tile.getFlag("foundry-paste-eater", "textNote");
      return {
        controlled: canvas.tiles.controlled.map(o => o.id), count: canvas.scene.tiles.size,
        first: canvas.scene.tiles.get(first).texture.src, second: tile.texture.src,
        bounds: [tile.x, tile.y, tile.width, tile.height], pages: link ? game.journal.get(link.entryId).pages.size : 0,
      };
    }, [first.id, second.id]);
    const before = await state();
    expect(before.controlled).toEqual([first.id]);
    for (const apply of [false, true]) {
      await action.focus();
      await action.press("Enter");
      await expect(dialog).toBeVisible();
      await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
      expect(await state()).toEqual(before);
      if (apply && process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-40.png"});
      await dialog.getByRole("button", {name: apply ? "Apply" : "Cancel"}).click();
    }
    await expect.poll(state).toEqual({...before, second: expect.stringContaining(run.uploadFolder)});
    const after = await state();
    await action.click();
    await expect(dialog).toBeVisible();
    await dispatchTextPaste(page, {targetSelector, text: run.prefix + " Inventory"});
    await dialog.getByRole("button", {name: "Apply"}).click();
    await expect.poll(state).toEqual({...after, pages: 1});
  } finally {
    await page.evaluate(() => ui.sidebar.activateTab("chat"));
    await cleanupClipboardRun(page, run);
  }
});
