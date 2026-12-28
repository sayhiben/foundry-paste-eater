const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, focusCanvas,
  dispatchTextPaste, focusChatInput, getChatInputText, getFixturePath, getNewDocuments, getSafeCanvasPoint,
  getStateSnapshot, restoreModuleSettings, setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);

test("CH01 CA05 URL02 keeps a disguised WebM editable and a native canvas link untouched", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  const previous = await setModuleSettings(page, {"paste-rules": JSON.stringify({"chat.video": "native", "canvas.text": "native"})});
  const url = "https://media.example.test/clip.png";
  let requests = 0, uploads = 0;
  const countUpload = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
  };
  page.on("request", countUpload);
  await page.route(url, route => {
    requests++;
    return route.fulfill({path: getFixturePath("test-video.webm"), contentType: "video/webm", headers: {"Access-Control-Allow-Origin": "*"}});
  });
  try {
    await page.evaluate(() => canvas.tiles.activate());
    await focusCanvas(page);
    await setCanvasMousePosition(page, await getSafeCanvasPoint(page, 5));
    const before = await getStateSnapshot(page);
    expect(await dispatchTextPaste(page, {targetSelector: ".game", text: "https://example.org/article"})).toBe(false);
    const chat = await focusChatInput(page);
    await dispatchTextPaste(page, {targetSelector: chat, text: url});
    await expect.poll(() => getChatInputText(page, chat)).toBe(url);
    expect([requests, uploads]).toEqual([1, 0]);
    const after = await getStateSnapshot(page);
    for (const key of ["messages", "notes", "journals", "tiles", "tokens"]) expect(after[key]).toEqual(before[key]);
  } finally {
    page.off("request", countUpload);
    await page.unroute(url);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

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
