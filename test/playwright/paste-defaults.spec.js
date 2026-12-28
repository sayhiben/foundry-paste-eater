const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, focusCanvas,
  getNewDocuments, getSafeCanvasPoint, getStateSnapshot, restoreModuleSettings, setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);

test("AU01 FILE08 saves only canvas audio and creates two loops after reload", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"paste-rules": "{}"});
  try {
    await page.evaluate(() => {
      const Menu = game.settings.menus.get("foundry-paste-eater.paste-defaults").type;
      new Menu().render(true);
    });
    const dialog = page.getByRole("dialog", {name: "Paste defaults"});
    await dialog.getByRole("searchbox").fill("audio");
    await dialog.getByLabel("Empty canvas audio").selectOption("loop");
    await expect(dialog.locator("output")).toContainText("1 pending");
    if (process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-18.png"});
    await dialog.getByText("Save changes").click();
    await expect(dialog).toBeHidden();
    await page.reload();
    await page.waitForFunction(() => globalThis.game?.ready && globalThis.canvas?.ready);
    expect(await page.evaluate(() => JSON.parse(game.settings.get("foundry-paste-eater", "paste-rules"))))
      .toEqual({"canvas.audio": "loop"});
    const before = await getStateSnapshot(page);
    await page.evaluate(() => canvas.sounds.activate());
    for (let n = 1; n <= 2; n++) {
      await focusCanvas(page);
      await setCanvasMousePosition(page, await getSafeCanvasPoint(page, n + 8));
      await dispatchFilePaste(page, {
        targetSelector: ".game", fixtureFilename: "test-audio.wav",
        filename: run.prefix + "-loop-" + n + ".wav", mimeType: "audio/wav",
      });
      await expect.poll(async () => (await getStateSnapshot(page)).sounds.length).toBe(before.sounds.length + n);
    }
    const after = await getStateSnapshot(page);
    expect(getNewDocuments(before, after, "sounds").map(s => s.repeat)).toEqual([true, true]);
    expect(after.messages).toEqual(before.messages);
  } finally {
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});
