const {test: base, expect} = require("@playwright/test");
const {beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchTextPaste} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("DI10 FILE13 review an Item export and leave replacement to Import Data", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  let seed;
  try {
    seed = await page.evaluate(async name => {
      ui.sidebar.expand();
      ui.sidebar.activateTab("items");
      const cls = CONFIG.Item.documentClass;
      const item = await cls.create({name, type: CONFIG.Item.defaultType || cls.TYPES[0]}, {renderSheet: false});
      const data = item.toCompendium(null, {clearSource: false});
      data.name = name + " revised";
      data._stats.exportSource = {worldId: game.world.id, uuid: item.uuid, coreVersion: game.version,
        systemId: game.system.id, systemVersion: game.system.version};
      return {id: item.id, count: game.items.size, json: JSON.stringify(data), ownership: item.ownership};
    }, run.prefix);
    const targetSelector = ".paste-export textarea";
    const saved = () => page.evaluate(id => {
      const item = game.items.get(id);
      return [item.name, game.items.size, item.ownership];
    }, seed.id);
    for (const apply of [false, true]) {
      await page.locator('#items [data-entry-id="' + seed.id + '"]').click({button: "right"});
      await page.getByText("Import Data", {exact: true}).click({timeout: 7000});
      const dialog = page.locator("dialog:has(.paste-export)");
      const check = dialog.getByRole("checkbox");
      await page.locator(targetSelector).focus({timeout: 7000});
      await dispatchTextPaste(page, {targetSelector, text: seed.json.replace('"uuid":"Item.', '"uuid":"Actor.')});
      await expect(dialog).toContainText("matching world export");
      await expect(check).toBeHidden();
      await dispatchTextPaste(page, {targetSelector, text: seed.json});
      await expect(check).toBeVisible({timeout: 5000});
      await check.check();
      await expect(dialog).toContainText("Replace Item");
      expect(await saved()).toEqual([run.prefix, seed.count, seed.ownership]);
      if (apply && process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-35.png"});
      await dialog.locator(apply ? '[data-action="import"]' : '[data-action="no"]').click();
      await expect(dialog).toHaveCount(0);
      await expect.poll(saved).toEqual([run.prefix + (apply ? " revised" : ""), seed.count, seed.ownership]);
    }
  } finally {
    await page.evaluate(async id => {
      await game.items.get(id)?.delete();
      ui.sidebar.activateTab("chat");
    }, seed?.id);
    await cleanupClipboardRun(page, run);
  }
});
