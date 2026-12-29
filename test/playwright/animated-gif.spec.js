const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, focusCanvas,
  getSafeCanvasPoint, restoreModuleSettings, setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1", password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("animated GIF cancellation and two rendered frames on a silent looping Tile", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"default-empty-canvas-target": "active-layer"});
  let uploads = 0;
  const onRequest = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
  };
  page.on("request", onRequest);
  try {
    const before = await page.evaluate(() => canvas.scene.tiles.map(doc => doc.id));
    const newTiles = () => page.evaluate(ids => canvas.scene.tiles.filter(doc => !ids.includes(doc.id)).map(doc => doc.id), before);
    const dialog = page.locator("dialog[open]").filter({hasText: "Animated GIF"});
    const paste = async () => {
      await page.evaluate(() => canvas.tiles.activate());
      await focusCanvas(page);
      await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 1));
      await dispatchFilePaste(page, {targetSelector: ".game", filename: "test-animated.gif", mimeType: "image/gif"});
      await expect(dialog.getByRole("button", {name: "Still PNG"})).toBeVisible();
    };
    await paste();
    if (process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-8.png"});
    await dialog.getByRole("button", {name: "Cancel"}).click();
    await expect.poll(() => page.evaluate(() => globalThis.FoundryPasteEaterRuntime.__testables._clipboardGetLocked())).toBe(false);
    expect(uploads).toBe(0);
    expect(await newTiles()).toHaveLength(0);

    await paste();
    if (!await page.evaluate(() => !!globalThis.ImageDecoder && !!globalThis.VideoEncoder)) {
      await expect(dialog).toContainText("cannot make a looping WebM");
      await dialog.getByRole("button", {name: "Still PNG"}).click();
      await expect.poll(newTiles).toHaveLength(1);
      expect(await page.evaluate(id => canvas.scene.tiles.get(id).texture.src, (await newTiles())[0])).toContain(".png");
    } else {
      await dialog.getByRole("button", {name: "Looping WebM"}).click();
      await expect.poll(newTiles).toHaveLength(1);
      const [id] = await newTiles();
      await expect.poll(() => page.evaluate(id => canvas.tiles.get(id)?.sourceElement?.readyState, id)).toBeGreaterThan(1);
      const result = await page.evaluate(async id => {
        const tile = canvas.tiles.get(id);
        const video = tile.sourceElement;
        const context = document.createElement("canvas").getContext("2d");
        const color = async time => {
          const seeked = new Promise(resolve => video.addEventListener("seeked", resolve, {once: true}));
          video.currentTime = time;
          await seeked;
          context.drawImage(video, 0, 0);
          const [red, , blue] = context.getImageData(10, 10, 1, 1).data;
          return red > blue ? "red" : "blue";
        };
        const settings = tile.document.video;
        const loop = video.loop;
        const playing = !video.paused;
        video.pause();
        const colors = [await color(0.05), await color(0.25)];
        return {src: tile.document.texture.src, loop, playing, volume: settings.volume, colors, duration: video.duration};
      }, id);
      expect(result.src).toContain(".webm");
      expect(result).toMatchObject({loop: true, playing: true, volume: 0, colors: ["red", "blue"]});
      expect(result.duration).toBeCloseTo(0.4, 2);
    }
    expect(uploads).toBe(1);
  } finally {
    page.off("request", onRequest);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});
