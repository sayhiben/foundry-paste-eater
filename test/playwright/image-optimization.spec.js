const {test: base, expect} = require("@playwright/test");
const {imageProfiles} = require("../../src/storage/image-profiles");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, restoreModuleSettings, setModuleSettings,
  createTile, controlPlaceable, focusCanvas, getFixtureUrl, getSafeCanvasPoint, getTileDocument,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("ADM03 AR10 stages one small transparent avatar from a 10 MB image", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  let previous;
  try {
    previous = await setModuleSettings(page, {
      "upload-rules": JSON.stringify({rules: [imageProfiles.find(profile => profile.field === "avatar")]}),
      "upload-path-organization": "flat",
    });
    const before = await page.evaluate(async () => {
      const sheet = game.user.sheet;
      await sheet.render(true);
      return {id: sheet.id, avatar: game.user.avatar};
    });
    const field = page.locator(`[id="${before.id}"] file-picker[name="avatar"] input`);
    await field.focus();
    const inputBytes = await field.evaluate(async target => {
      const source = document.createElement("canvas");
      source.width = 4000;
      source.height = 3000;
      const ctx = source.getContext("2d");
      ctx.fillStyle = "#ff9600";
      ctx.fillRect(0, 0, 4000, 3000);
      ctx.clearRect(0, 0, 2000, 1000);
      // A reproducible noisy band keeps the original near 10 MB without a binary fixture.
      const band = ctx.createImageData(4000, 723);
      let n = 2345;
      for (let i = 0; i < band.data.length; i += 4) {
        n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
        band.data[i] = n >>> 24;
        band.data[i + 1] = (n >>> 16) & 255;
        band.data[i + 2] = (n >>> 8) & 255;
        band.data[i + 3] = 255;
      }
      ctx.putImageData(band, 0, 1000);
      const blob = await new Promise(resolve => source.toBlob(resolve, "image/png"));
      const data = new DataTransfer();
      data.items.add(new File([blob], "avatar.png", {type: blob.type}));
      const event = new Event("paste", {bubbles: true, cancelable: true, composed: true});
      Object.defineProperty(event, "clipboardData", {value: data});
      target.dispatchEvent(event);
      return blob.size;
    });
    expect(inputBytes).toBeGreaterThan(9000000);
    await expect.poll(() => field.inputValue(), {timeout: 20000}).toContain(run.uploadFolder);
    await expect(field).toHaveValue(/\.(webp|png)(\?|$)/);
    const result = await field.evaluate(async (input, folder) => {
      const listing = await foundry.applications.apps.FilePicker.implementation.browse("data", folder);
      const blob = await (await fetch(input.value, {cache: "no-store"})).blob();
      const bitmap = await createImageBitmap(blob);
      const {width, height} = bitmap;
      const surface = document.createElement("canvas");
      surface.width = width;
      surface.height = height;
      const ctx = surface.getContext("2d");
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
      return {width, height, type: blob.type, size: blob.size, count: listing.files.length,
        alpha: [alpha(5, 5), alpha(width - 1, height - 1)], avatar: game.user.avatar};
    }, run.uploadFolder);
    expect(result).toMatchObject({width: 512, height: 384, count: 1, alpha: [0, 255], avatar: before.avatar});
    expect(result.type).toMatch(/^image\/(webp|png)$/);
    expect(result.size).toBeLessThanOrEqual(262144);
    await page.evaluate(() => game.user.sheet.close());
    expect(await page.evaluate(() => game.user.avatar)).toEqual(before.avatar);
  } finally {
    await page.evaluate(() => game.user.sheet.close()).catch(() => {});
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

async function pasteArt(target, kind) {
  await target.evaluate(async (element, kind) => {
    const canvas = document.createElement("canvas");
    const map = kind === "map";
    canvas.width = map ? 4096 : 16;
    canvas.height = map ? 2048 : 16;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = map ? "white" : "red";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (map) {
      ctx.fillStyle = "black";
      for (let k = 0; k < 4096; k += 128) {
        ctx.fillRect(k, 0, 4, 2048);
        ctx.fillRect(0, k, 4096, 4);
      }
      ctx.font = "48px sans-serif";
      ctx.fillText("River road", 32, 78);
    } else {
      ctx.fillStyle = "blue";
      ctx.fillRect(7, 7, 1, 1);
      ctx.clearRect(2, 2, 1, 1);
    }
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    const data = new DataTransfer();
    data.items.add(new File([blob], kind + ".png", {type: blob.type}));
    const event = new Event("paste", {bubbles: true, cancelable: true, composed: true});
    Object.defineProperty(event, "clipboardData", {value: data});
    element.dispatchEvent(event);
  }, kind);
}

async function inspectArt(page, path) {
  return page.evaluate(async path => {
    const file = await (await fetch(path, {cache: "no-store"})).blob();
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const {width, height} = bitmap;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
    if (width === 32) {
      const samples = [pixel(14, 14), pixel(15, 15), pixel(16, 16), pixel(4, 4)];
      return {width, height, samples};
    }
    return {width, height, grid: [63, 64, 65, 66].map(k => pixel(k, k)[0]),
      ink: ctx.getImageData(16, 8, 46, 44).data.some((byte, i) => i % 4 === 0 && byte < 64)};
  }, path);
}

test("ADM04 CA09 replaces only a selected Tile texture with exact 2× sprite blocks", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let previous, tile;
  try {
    previous = await setModuleSettings(page, {"upload-rules": JSON.stringify({rules: [
      {field: "tile", family: "image", mode: "optimize", pixelArt: true, scale: "up", maxScale: 2, minWidth: 32},
    ]})});
    tile = await createTile(page, {textureSrc: getFixtureUrl("test-token.png"), ...await getSafeCanvasPoint(page, 3)});
    await controlPlaceable(page, "Tile", tile.id);
    await focusCanvas(page);
    await pasteArt(page.locator(".game"), "sprite");
    await expect.poll(async () => (await getTileDocument(page, tile.id)).textureSrc).toContain(run.uploadFolder);
    const updated = await getTileDocument(page, tile.id);
    expect(updated).toMatchObject({...tile, textureSrc: updated.textureSrc});
    expect(await inspectArt(page, updated.textureSrc)).toEqual({
      width: 32, height: 32, samples: [[0, 0, 255, 255], [0, 0, 255, 255], [255, 0, 0, 255], [0, 0, 0, 0]],
    });
  } finally {
    if (tile) await page.evaluate(id => canvas.scene.tiles.get(id)?.delete(), tile.id);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

test("ADM04 SC01 SC03 keeps map labels, grid intersections and Scene placement after save", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  let previous, sceneId;
  try {
    previous = await setModuleSettings(page, {"upload-rules": JSON.stringify({rules: [
      {field: "map", family: "image", mode: "optimize", minGrid: 64, edge: 2048, lossless: true},
    ]})});
    sceneId = await page.evaluate(async name => {
      const scene = await foundry.documents.Scene.create({
        name, active: false, navigation: false, width: 3200, height: 1600, grid: {size: 100, type: 1},
      });
      return scene.id;
    }, run.prefix);
    const inspect = () => page.evaluate(id => {
      const scene = game.scenes.get(id);
      const {width, height, shiftX, shiftY, grid} = scene;
      const {background, foreground, textures} = scene.initialLevel;
      return {width, height, shiftX, shiftY, size: grid.size, foreground: foreground?.src,
        transforms: {...textures}, src: background.src};
    }, sceneId);
    const open = () => page.evaluate(async id => {
      const sheet = game.scenes.get(id).sheet;
      await sheet.render(true);
      return sheet.id;
    }, sceneId);
    const before = await inspect();
    const sheet = page.locator(`[id="${await open()}"]`);
    const field = sheet.locator('file-picker[name="background.src"] input');
    await field.focus();
    await pasteArt(field, "map");
    await expect.poll(() => field.inputValue(), {timeout: 20000}).toContain(run.uploadFolder);
    const src = await field.inputValue();
    expect(await inspect()).toEqual(before);
    await sheet.locator('button[type="submit"]').click();
    await expect(sheet).toHaveCount(0);
    await expect.poll(inspect).toEqual({...before, src});
    const reopened = page.locator(`[id="${await open()}"] file-picker[name="background.src"] input`);
    await expect(reopened).toHaveValue(src);
    const result = await inspectArt(page, src);
    expect(result).toMatchObject({width: 2048, height: 1024, ink: true});
    expect(result.grid.map(value => value < 128)).toEqual([false, true, true, false]);
  } finally {
    if (sceneId) await page.evaluate(async id => {
      const scene = game.scenes.get(id);
      await scene.sheet.close();
      await scene.delete();
    }, sceneId);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});
