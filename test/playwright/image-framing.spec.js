const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, controlPlaceable, focusCanvas,
  focusChatInput, getSafeCanvasPoint, releaseAllControlledPlaceables, restoreModuleSettings,
  setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);
const idle = page => expect.poll(() => page.evaluate(() =>
  globalThis.FoundryPasteEaterRuntime.__testables._clipboardGetLocked())).toBe(false);

// Synthetic transfers, never the machine clipboard. The source has a blue
// left edge and a red right edge. Leave a transparent hole in the red patch.
async function paste(page, {jpeg = false, chat = false} = {}) {
  if (!chat) {
    await focusCanvas(page);
    await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 6));
  }
  const target = chat ? await focusChatInput(page) : ".game";
  await page.locator(target).evaluate(async (element, jpeg) => {
    const source = document.createElement("canvas");
    source.width = 240;
    source.height = 80;
    const ctx = source.getContext("2d");
    ctx.fillStyle = "blue";
    ctx.fillRect(0, 0, 160, 80);
    ctx.fillStyle = "red";
    ctx.fillRect(160, 0, 80, 80);
    ctx.clearRect(190, 30, 20, 20);
    let blob = await new Promise(resolve => source.toBlob(resolve, jpeg ? "image/jpeg" : "image/png"));
    if (jpeg) {
      // EXIF Orientation 6 rotates the source 90 degrees clockwise.
      const exif = new Uint8Array([
        255, 225, 0, 34, 69, 120, 105, 102, 0, 0, 73, 73, 42, 0, 8, 0, 0, 0,
        1, 0, 18, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0,
      ]);
      blob = new Blob([blob.slice(0, 2), exif, blob.slice(2)], {type: blob.type});
    }
    const clipboardData = new DataTransfer();
    clipboardData.items.add(new File([blob], jpeg ? "rotated.jpg" : "wide.png", {type: blob.type}));
    const event = new ClipboardEvent("paste", {bubbles: true, cancelable: true});
    // Firefox discards files supplied to the synthetic event constructor.
    Object.defineProperty(event, "clipboardData", {value: clipboardData});
    element.dispatchEvent(event);
  }, jpeg);
}

async function storedPixels(page, src) {
  return page.evaluate(async src => {
    const bitmap = await createImageBitmap(await (await fetch(src, {cache: "no-store"})).blob());
    const {width, height} = bitmap;
    const surface = new OffscreenCanvas(width, height);
    const ctx = surface.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
    return {width, height, first: pixel(6, 6), center: pixel(width / 2, height / 2), last: pixel(width - 6, height - 6)};
  }, src);
}

test("CA03 CA07 FILE03 crops the chosen pixels once, keeps scope and stops on changed selection", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {
    "paste-rules": "{}", "upload-rules": "{}", "default-empty-canvas-target": "token",
    "create-backing-actors": false, "selected-token-paste-mode": "scene-only", "enable-chat-media": true,
  });
  const dialog = page.locator("dialog.pe-frame-dialog[open]");
  const tokens = () => page.evaluate(() => canvas.scene.tokens.map(t => ({
    id: t.id, src: t._source.texture.src, x: t.x, y: t.y, width: t.width, height: t.height,
  })));
  let uploads = 0;
  const count = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
  };
  page.on("request", count);
  try {
    await page.evaluate(() => canvas.tokens.activate());
    await paste(page);
    const stage = dialog.locator("canvas[tabindex]");
    await expect(stage).toBeVisible();
    expect(uploads).toBe(0);
    const box = await stage.boundingBox();
    await stage.click({position: {x: box.width - 5, y: box.height / 2}});
    await dialog.locator("[data-frame-skip]").check();
    await dialog.locator("[data-frame-action=crop]").click();
    await idle(page);
    expect(uploads).toBe(1);
    const [first] = await tokens();
    expect(await storedPixels(page, first.src)).toEqual({
      width: 80, height: 80, first: [255, 0, 0, 255], center: [0, 0, 0, 0], last: [255, 0, 0, 255],
    });

    await controlPlaceable(page, "Token", first.id);
    await paste(page);
    await idle(page);
    await expect.poll(async () => (await tokens())[0].src).toContain("/wide-");
    const [full] = await tokens();
    expect(full).toEqual({...first, src: expect.stringContaining(run.uploadFolder)});
    expect(await storedPixels(page, full.src)).toMatchObject({width: 240, height: 80});
    expect(uploads).toBe(2);
    await page.locator("[data-resume=token]").click();

    await paste(page);
    await expect(dialog).toBeVisible();
    await releaseAllControlledPlaceables(page);
    await dialog.locator("[data-frame-action=crop]").click();
    await idle(page);
    const warning = page.getByRole("dialog").filter({hasText: "The target, access or selection changed"});
    await warning.getByRole("button", {name: "Close", exact: true}).click();
    await expect(warning).toBeHidden();
    expect(uploads).toBe(2);
    expect(await tokens()).toEqual([full]);

    await paste(page, {chat: true});
    await expect.poll(() => uploads).toBe(3);
    await idle(page);
    await expect(dialog).toHaveCount(0);
    expect(uploads).toBe(3);
    expect(await tokens()).toEqual([full]);
  } finally {
    page.off("request", count);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

test("ADM03 CA03 orients JPEG pixels before cropping and saves a per-destination override", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {
    "paste-rules": "{}", "upload-rules": "{}", "default-empty-canvas-target": "token", "create-backing-actors": false,
  });
  try {
    await page.evaluate(() => canvas.tokens.activate());
    await paste(page, {jpeg: true});
    const review = page.locator("dialog[open]").filter({hasText: "Review still image"});
    const preview = review.getByRole("img", {name: "Local still preview"});
    await expect(preview).toBeVisible();
    await expect(preview).toHaveJSProperty("naturalWidth", 80);
    await expect(preview).toHaveJSProperty("naturalHeight", 240);
    expect(await page.evaluate(() => canvas.scene.tokens.size)).toBe(0);
    await review.getByRole("button", {name: "Use still"}).click();
    const dialog = page.locator("dialog.pe-frame-dialog[open]");
    await expect(dialog).toBeVisible();
    await dialog.locator("[data-frame-shape]").selectOption("free");
    await dialog.locator("[data-frame-action=crop]").click();
    await idle(page);
    const src = await page.evaluate(() => canvas.scene.tokens.contents[0].texture.src);
    const pixels = await storedPixels(page, src);
    expect(pixels).toMatchObject({width: 80, height: 240});
    expect(pixels.first[2]).toBeGreaterThan(235);
    expect(pixels.last[0]).toBeGreaterThan(235);
    await page.evaluate(() => {
      const Menu = game.settings.menus.get("foundry-paste-eater.paste-defaults").type;
      new Menu().render(true);
    });
    const settings = page.getByRole("dialog", {name: "Paste defaults"});
    await settings.getByRole("searchbox").fill("framing");
    await settings.getByLabel("Framing · Token art").selectOption("full");
    await settings.getByText("Save changes").click();
    await expect(settings).toBeHidden();
    await page.reload();
    await page.waitForFunction(() => globalThis.game?.ready && globalThis.canvas?.ready);
    expect(await page.evaluate(() => JSON.parse(game.settings.get("foundry-paste-eater", "paste-rules"))))
      .toEqual({"frame.token": "full"});
    await page.evaluate(() => canvas.tokens.activate());
    await paste(page);
    await idle(page);
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => canvas.scene.tokens.size)).toBe(2);
  } finally {
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});
