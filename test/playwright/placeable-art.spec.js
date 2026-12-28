const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, getFixtureUrl, getSafeCanvasPoint,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

for (const [row, type, name] of [
  ["SC10", "Note", "icon.custom"], ["SC12", "Drawing", "texture"], ["SC14", "Wall", "animation.texture"],
]) {
  test(`${row} FILE03 saves only the ${type} artwork on an explicit sheet`, async ({foundryPage: page}, testInfo) => {
    const run = await beginClipboardRun(page, testInfo);
    let id;
    try {
      id = await page.evaluate(async ({x, y, type, src}) => {
        const fields = {
          Note: {x, y, text: "South", texture: {src}},
          Drawing: {x, y, text: "North", shape: {type: "r", width: 180, height: 120}, fillType: 2, texture: src},
          Wall: {c: [x, y, x + 180, y], door: 1, doorSound: Object.keys(CONFIG.Wall.doorSounds)[0], animation: {type: "slide", texture: src}},
        };
        const [doc] = await canvas.scene.createEmbeddedDocuments(type, [{
          ...fields[type], ...(canvas.level && {levels: [canvas.level.id]}),
        }]);
        return doc.id;
      }, {type, src: getFixtureUrl("test-token.png"), ...await getSafeCanvasPoint(page, 4)});
      const state = () => page.evaluate(({id, type}) => {
        const doc = canvas.scene.getEmbeddedDocument(type, id).toObject();
        return {
          art: type === "Wall" ? doc.animation.texture : type === "Drawing" ? doc.texture : doc.texture.src,
          type: doc.animation?.type, sound: doc.doorSound, ends: doc.c, x: doc.x, y: doc.y,
          label: doc.text, entry: doc.entryId, page: doc.pageId, shape: doc.shape, fill: doc.fillType,
          tiles: canvas.scene.tiles.size, journals: game.journal.size,
        };
      }, {id, type});
      const before = await state();
      const appId = await page.evaluate(async ({id, type}) => {
        const app = canvas.scene.getEmbeddedDocument(type, id).sheet;
        await app.render(true);
        return app.id;
      }, {id, type});
      const root = `[id="${appId}"]`;
      if (type === "Drawing") await page.locator(`${root} [data-action="tab"][data-tab="fill"]`).click();
      const targetSelector = `${root} file-picker[name="${name}"] input`;
      const field = page.locator(targetSelector);
      await field.focus();
      await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
      await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
      const art = await field.inputValue();
      expect(await state()).toEqual(before);
      await page.locator(`${root} button[type="submit"]`).click();
      await expect.poll(state).toEqual({...before, art});
    } finally {
      if (id) await page.evaluate(({type, id}) => canvas.scene.getEmbeddedDocument(type, id)?.delete(), {type, id});
      await cleanupClipboardRun(page, run);
    }
  });
}

test("CA15 SC12 FILE03 stages two Drawing fills only for an explicit palette Apply", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let ids;
  try {
    ids = await page.evaluate(async ({x, y}) => {
      canvas.drawings.activate();
      const docs = await canvas.scene.createEmbeddedDocuments("Drawing", [0, 1].map(i => ({
        x: x + i * 130, y, shape: {type: "r", width: 100, height: 100}, fillType: 2,
        ...(canvas.level && {levels: [canvas.level.id]}),
      })));
      return docs.map(doc => doc.id);
    }, await getSafeCanvasPoint(page, 4));
    await page.waitForFunction(ids => ids.every(id => canvas.scene.drawings.get(id).object?.shape), ids);
    await page.evaluate(async ids => {
      await ui.controls.activate({tool: "select"});
      for (const id of ids) canvas.scene.drawings.get(id).object.control({releaseOthers: false});
      await ui.controls.togglePlaceablePalette(true);
    }, ids);
    const state = () => page.evaluate(ids => ({
      textures: ids.map(id => canvas.scene.drawings.get(id).texture),
      defaults: game.settings.get("core", "drawingPalette").texture,
    }), ids);
    const before = await state();
    const targetSelector = '#drawing-palette file-picker[name="texture"] input';
    await page.getByRole("button", {name: "Focus fill for paste"}).click();
    const field = page.locator(targetSelector);
    await expect(field).toBeFocused();
    await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
    const dialog = page.locator("dialog[open]").filter({hasText: "2 selected"});
    await expect(dialog).toBeVisible();
    if (process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-29.png"});
    await dialog.getByRole("button", {name: "Stage image"}).click();
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
    const path = await field.inputValue();
    expect(await state()).toEqual(before);
    await page.locator('#drawing-palette button[type="submit"]').click();
    await expect.poll(state).toEqual({...before, textures: [path, path]});
  } finally {
    await page.evaluate(async ids => {
      await ui.controls.togglePlaceablePalette(false);
      if (ids) await canvas.scene.deleteEmbeddedDocuments("Drawing", ids);
      canvas.tokens.activate();
    }, ids);
    await cleanupClipboardRun(page, run);
  }
});
