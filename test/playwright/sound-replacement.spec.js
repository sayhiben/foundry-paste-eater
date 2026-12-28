const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, focusCanvas, getFixtureUrl,
  getSafeCanvasPoint, resetFoundryUiState, setCanvasMousePosition,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("AU02 changes only the selected Ambient Sound recording", async ({foundryPage: page}, testInfo) => {
  await resetFoundryUiState(page);
  const run = await beginClipboardRun(page, testInfo);
  let id;
  try {
    const point = await getSafeCanvasPoint(page, 6);
    id = await page.evaluate(async ({point, path}) => {
      canvas.sounds.activate();
      const [doc] = await canvas.scene.createEmbeddedDocuments("AmbientSound", [{
        x: Math.round(point.x), y: Math.round(point.y), name: "Waterfall",
        path, radius: 17, repeat: true, volume: 0.27, hidden: true, walls: false, easing: false,
        ...(canvas.level && {levels: [canvas.level.id]}),
      }]);
      return doc.id;
    }, {point, path: getFixtureUrl("test-audio.wav")});
    await page.waitForFunction(id => canvas.scene.sounds.get(id).object?.controls, id);
    await page.evaluate(id => {
      const sound = canvas.scene.sounds.get(id).object;
      sound.control({releaseOthers: true});
      if (!sound.controlled || canvas.sounds.controlled.length !== 1) throw new Error("Expected a controlled sound.");
    }, id);
    const state = () => page.evaluate(id => {
      const doc = canvas.scene.sounds.get(id);
      const {path, ...settings} = doc.toObject();
      delete settings._stats;
      return {count: canvas.scene.sounds.size, path, settings};
    }, id);
    const before = await state();
    const paste = async () => {
      await focusCanvas(page);
      await setCanvasMousePosition(page, point);
      await dispatchFilePaste(page, {targetSelector: ".game", filename: "test-audio.wav", mimeType: "audio/wav"});
    };
    await paste();
    const dialog = page.locator(".dialog").filter({hasText: "Waterfall"});
    await dialog.screenshot({path: testInfo.outputPath("replace-sound.png"), animations: "disabled",
      style: "#pause { visibility: hidden !important; } .dialog { opacity: 1 !important; }"});
    await dialog.getByRole("button", {name: "Cancel", exact: true}).click();
    await expect(dialog).toHaveCount(0);
    expect(await state()).toEqual(before);
    await paste();
    await dialog.getByRole("button", {name: "Replace recording"}).click();
    await expect.poll(async () => (await state()).path).toContain(run.uploadFolder);
    const after = await state();
    expect(after).toEqual({...before, path: expect.stringMatching(/test-audio.*\.wav/i)});
    // The hidden zone should bind a playable buffer without playing it aloud.
    const playable = await page.evaluate(async id => {
      const doc = canvas.scene.sounds.get(id);
      const sound = doc.object.sound;
      if (!sound || !sound.src.includes(doc.path)) return false;
      await sound.load();
      return sound.duration > 0 && !sound.playing;
    }, id);
    expect(playable).toBe(true);
  } finally {
    if (id) await page.evaluate(id => canvas.scene.sounds.get(id)?.delete(), id);
    await cleanupClipboardRun(page, run);
  }
});
