const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, createActorBackedToken,
  dispatchFilePaste, getFixtureUrl, getSafeCanvasPoint,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("AR08 FILE03 FILE07 stages a custom turn marker on a placed Token independently of its art", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const ids = await createActorBackedToken(page, {
      actorName: `${run.prefix} Ranger`, tokenName: `${run.prefix} Ranger`,
      textureSrc: getFixtureUrl("test-token.png"), ...await getSafeCanvasPoint(page, 8),
    });
    const state = () => page.evaluate(({actorId, tokenId}) => {
      const token = canvas.scene.tokens.get(tokenId);
      const actor = game.actors.get(actorId);
      return {
        mode: token.turnMarker.mode, marker: token.turnMarker.src,
        actor: actor.img, prototype: actor.prototypeToken.turnMarker.src, texture: token.texture.src,
        turn: game.combat?.turn,
      };
    }, ids);
    const before = await state();
    for (const save of [false, true]) {
      const appId = await page.evaluate(async tokenId => {
        const sheet = canvas.scene.tokens.get(tokenId).sheet;
        await sheet.render(true);
        return sheet.id;
      }, ids.tokenId);
      const root = `[id="${appId}"]`;
      await page.locator(`${root} [data-action="tab"][data-tab="resources"]`).click();
      await page.locator(`${root} select[name="turnMarker.mode"]`).selectOption("2");
      const targetSelector = `${root} file-picker[name="turnMarker.src"] input`;
      const field = page.locator(targetSelector);
      await field.focus();
      if (process.env.PE_CAPTURE && !save) {
        await field.locator("xpath=ancestor::fieldset[1]").screenshot({path: "docs/review/target-28.png"});
      }
      await dispatchFilePaste(page, {
        targetSelector, filename: save ? "test-video.webm" : "test-token.png", mimeType: save ? "video/webm" : "image/png",
      });
      await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
      expect(await state()).toEqual(before);
      if (save) {
        const marker = await field.inputValue();
        await page.locator(`${root} button[type="submit"]`).click();
        await expect.poll(state).toEqual({...before, mode: 2, marker});
      } else {
        await page.evaluate(id => foundry.applications.instances.get(id).close(), appId);
        expect(await state()).toEqual(before);
      }
      await expect(page.locator(root)).toHaveCount(0);
    }
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("CT01 FILE03 stages only the enabled Combat Tracker marker", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let appId;
  try {
    const state = () => page.evaluate(() => JSON.stringify(game.settings.get("core", "combatTrackerConfig")));
    const before = await state();
    appId = await page.evaluate(async () => {
      const sheet = new foundry.applications.apps.CombatTrackerConfig();
      await sheet.render(true);
      return sheet.id;
    });
    const root = `[id="${appId}"]`;
    await page.locator(`${root} input[name="core.combatTrackerConfig.turnMarker.enabled"]`).check();
    const targetSelector = `${root} file-picker[name="core.combatTrackerConfig.turnMarker.src"] input`;
    const field = page.locator(targetSelector);
    await field.focus();
    await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
    await page.evaluate(id => foundry.applications.instances.get(id).close(), appId);
    expect(await state()).toEqual(before);
  } finally {
    if (appId) await page.evaluate(id => foundry.applications.instances.get(id)?.close(), appId);
    await cleanupClipboardRun(page, run);
  }
});

test("AR09 FILE03 keeps a staged marker on the active Actor type and cancels without saving", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let appId;
  try {
    const read = () => page.evaluate(() => JSON.stringify(game.settings.get("core", "prototypeTokenOverrides")));
    const before = await read();
    const {id, type} = await page.evaluate(async () => {
      const sheet = new foundry.applications.settings.menus.PrototypeOverridesConfig();
      await sheet.render(true);
      const type = Object.keys(sheet.tabGroups).find(key => key !== "main" && key !== "base");
      return {id: sheet.id, type};
    });
    appId = id;
    const root = `[id="${id}"]`;
    const first = page.locator(`${root} file-picker[name="base.turnMarker.src"] input`);
    const original = await first.inputValue();
    await page.locator(`${root} [data-action="tab"][data-group="main"][data-tab="${type}"]`).click();
    await page.locator(`${root} [data-action="tab"][data-group="${type}"][data-tab="marker"]`).click();
    await page.locator(`${root} select[name="${type}.turnMarker.mode"]`).selectOption("2");
    const targetSelector = `${root} file-picker[name="${type}.turnMarker.src"] input`;
    const field = page.locator(targetSelector);
    await field.focus();
    await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
    await expect(first).toHaveValue(original);
    await page.evaluate(id => foundry.applications.instances.get(id).close(), id);
    expect(await read()).toEqual(before);
  } finally {
    if (appId) await page.evaluate(id => foundry.applications.instances.get(id)?.close(), appId);
    await cleanupClipboardRun(page, run);
  }
});
