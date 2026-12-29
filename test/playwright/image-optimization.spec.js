const {test: base, expect} = require("@playwright/test");
const {imageProfiles} = require("../../src/storage/image-profiles");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, restoreModuleSettings, setModuleSettings,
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
    await expect(field).toHaveValue(/\.(webp|png)(\?|$)/, {timeout: 20000});
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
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
