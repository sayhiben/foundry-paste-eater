const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, dispatchTextPaste,
  getFixturePath, createTile, getFixtureUrl, getSafeCanvasPoint,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
}, {acceptDownloads: true});

test("SC08 FILE03 FILE07 rejects unsupported formats and stores a mislabeled PNG once", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let tile;
  const requests = [];
  const blocked = route => {
    requests.push(route.request().url());
    return route.abort();
  };
  await page.route("https://files.example.org/**", blocked);
  try {
    tile = await createTile(page, {textureSrc: getFixtureUrl("test-token.png"), ...await getSafeCanvasPoint(page, 6)});
    const id = await page.evaluate(async tileId => {
      const sheet = canvas.scene.tiles.get(tileId).sheet;
      await sheet.render(true);
      return sheet.id;
    }, tile.id);
    const sheet = `[id="${id}"]`;
    await page.locator(`${sheet} [data-action="tab"][data-tab="appearance"]`).click();
    const targetSelector = `${sheet} file-picker[name="texture.src"] input`;
    const field = page.locator(targetSelector);
    await field.focus();
    for (const ext of ["mpeg", "ico"]) {
      expect(await dispatchTextPaste(page, {targetSelector, text: "https://files.example.org/bad." + ext})).toBe(true);
      await expect(field).toHaveValue(tile.textureSrc);
    }
    await dispatchFilePaste(page, {targetSelector, filename: "renamed.jpg", mimeType: "image/png", fixtureFilename: "test-token.png"});
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
    const path = await field.inputValue();
    expect(path).toMatch(/\.png\?/);
    const uploaded = await page.request.get(new URL(path, page.url()).href);
    expect(uploaded.headers()["content-type"]).toContain("image/png");
    expect(await uploaded.body()).toEqual(require("node:fs").readFileSync(getFixturePath("test-token.png")));
    expect(await page.evaluate(async folder =>
      (await foundry.applications.apps.FilePicker.implementation.browse("data", folder)).files.length, run.uploadFolder)).toBe(1);
    expect(requests).toEqual([]);
    expect(await page.evaluate(tileId => canvas.scene.tiles.get(tileId).texture.src, tile.id)).toBe(tile.textureSrc);
  } finally {
    await page.unroute("https://files.example.org/**", blocked);
    if (tile) await page.evaluate(async id => {
      await canvas.scene.tiles.get(id).sheet.close();
      await canvas.scene.deleteEmbeddedDocuments("Tile", [id]);
    }, tile.id);
    await cleanupClipboardRun(page, run);
  }
});
