const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, controlPlaceable, createToken, dispatchTextPaste,
  focusChatInput, getChatInputText, getFixtureUrl, getSafeCanvasPoint, getStateSnapshot, restoreModuleSettings, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1", password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("URL03 URL04 keep the public link and share a source snapshot only on native send", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const root = "https://gazette.example.test/";
  const link = root + run.uploadFolder;
  const requests = [];
  const uploads = [];
  let headline = "Harbor lights return";
  const track = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads.push(true);
  };
  page.on("request", track);
  await page.route(root + "**", route => {
    requests.push(route.request().url());
    return route.fulfill({status: 200, headers: {"Access-Control-Allow-Origin": "*", "Content-Type": "text/html"},
      body: '<meta property="og:title" content="' + headline + '"><meta property="og:image" content="/large.jpg">' +
        '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="720">' +
        '<meta property="article:published_time" content="2026-12-20"><meta property="article:modified_time" content="2026-12-21">' +
        '<link rel="canonical" href="/other"><video src="/video.webm"></video><img src="/tracker.png">'});
  });
  let previous;
  let mode;
  try {
    previous = await setModuleSettings(page, {"public-link-checks": "approved", "public-link-hosts": "gazette.example.test"});
    mode = await setModuleSettings(page, {messageMode: "public"}, {moduleId: "core"});
    const mouse = await getSafeCanvasPoint(page, 23);
    const token = await createToken(page, {name: run.prefix + " Reader", textureSrc: getFixtureUrl("test-token.svg"),
      x: mouse.x, y: mouse.y, width: 1, height: 1});
    await page.evaluate(() => { canvas.tokens.activate(); });
    await controlPlaceable(page, "Token", token.id);
    const chat = await focusChatInput(page);
    const editor = chat + ' [contenteditable="true"]';
    const target = await page.locator(editor).count() ? editor : chat;
    const before = await getStateSnapshot(page);
    await page.locator(target).focus();
    await dispatchTextPaste(page, {targetSelector: target, text: link});
    const review = page.getByRole("dialog", {name: "Review source card"});
    await expect(review).toContainText(headline);
    await expect(review).toContainText("gazette.example.test");
    await expect(review).toContainText("Published 2026-12-20");
    await expect(review.locator("img, iframe, video, script")).toHaveCount(0);
    await review.getByRole("button", {name: "Include source card"}).click();
    await expect(review.getByRole("button", {name: "Remove source card"})).toBeVisible();
    expect(await getChatInputText(page, chat)).toBe(link);
    expect((await getStateSnapshot(page)).messages).toEqual(before.messages);
    headline = "New headline";
    await page.locator(target).press("Enter");
    await expect(review).toHaveCount(0);
    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const reopened = await page.evaluate(async link => {
      const message = game.messages.find(m => m.content.includes(link));
      const root = await message.renderHTML({});
      const cards = root.querySelectorAll(".foundry-paste-eater-source");
      return {count: cards.length, text: cards[0]?.textContent, link: root.querySelector("a[href]")?.getAttribute("href")};
    }, link);
    expect(reopened.count).toBe(1);
    expect(reopened.link).toBe(link);
    expect(reopened.text).toContain("Harbor lights return");
    expect(reopened.text).not.toContain(headline);
    expect(requests).toEqual([link]);
    expect(uploads).toHaveLength(0);
    const after = await getStateSnapshot(page);
    for (const key of ["tokens", "tiles", "notes", "journals"]) expect(after[key]).toEqual(before[key]);
  } finally {
    page.off("request", track);
    await page.unroute(root + "**");
    if (mode) await restoreModuleSettings(page, mode, {moduleId: "core"});
    if (previous) await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});
