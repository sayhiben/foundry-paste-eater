const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, createActorBackedToken,
  dispatchFilePaste, getFixtureUrl, getSafeCanvasPoint, restoreModuleSettings, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("AR02 AR03 FILE03 confirms a synthetic Actor portrait without changing the base Actor or Token art", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"paste-rules": "{}"});
  let ids;
  try {
    const original = getFixtureUrl("test-token.png");
    ids = await createActorBackedToken(page, {
      actorName: "Meadow Ranger", tokenName: `${run.prefix} Ranger`,
      textureSrc: original, ...await getSafeCanvasPoint(page, 8),
    });
    const id = await page.evaluate(async tokenId => {
      const sheet = canvas.scene.tokens.get(tokenId).actor.sheet;
      await sheet.render(true);
      return sheet.id;
    }, ids.tokenId);
    const state = () => page.evaluate(({actorId, tokenId}) => {
      const token = canvas.scene.tokens.get(tokenId);
      const actor = game.actors.get(actorId);
      return {local: token.actor.img, actor: actor.img, prototype: actor.prototypeToken.texture.src, token: token.texture.src};
    }, ids);
    const before = await state();
    const targetSelector = `[id="${id}"] img.foundry-paste-eater-portrait`;
    for (const action of ["cancel", "full"]) {
      await page.locator(targetSelector).focus();
      await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
      const dialog = page.getByRole("dialog", {name: "Frame Actor portrait"});
      await expect(dialog.locator("[data-frame-shape]")).toHaveValue("free");
      await expect(dialog).toContainText("This sheet saves the image immediately.");
      const confirm = dialog.locator("[data-frame-confirm]");
      await expect(confirm).not.toBeChecked();
      await expect(dialog.locator("[data-frame-action=full]")).toBeDisabled();
      await expect(dialog.locator("[data-frame-action=crop]")).toBeDisabled();
      if (process.env.PE_CAPTURE && action === "cancel") await dialog.screenshot({path: "docs/review/target-26.png"});
      if (action === "full") await confirm.check();
      expect(await state()).toEqual(before);
      await dialog.locator("[data-frame-action=" + action + "]").click();
      await expect(dialog).toHaveCount(0);
      if (action === "cancel") expect(await state()).toEqual(before);
    }
    await expect.poll(state).toEqual({...before, local: expect.stringContaining(run.uploadFolder)});
  } finally {
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
    if (ids) await page.evaluate(actorId => game.actors.get(actorId)?.delete(), ids.actorId);
  }
});
