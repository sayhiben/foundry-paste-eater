const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, closeOwnedContext, createAuthenticatedPage,
  dispatchFilePaste, focusChatInput, getChatInputText, getNewDocuments, getStateSnapshot,
  resetFoundryUiState, restoreModuleSettings, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {}, {acceptDownloads: true}).extend({
  composer: async ({foundryPage: page}, use, testInfo) => {
    await resetFoundryUiState(page);
    const run = await beginClipboardRun(page, testInfo);
    let settings;
    let visibility;
    const uploads = [];
    const watch = request => {
      if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads.push(request.method());
    };
    page.on("request", watch);
    try {
      settings = await setModuleSettings(page, {"enable-chat-media": true, "enable-chat-upload-button": true});
      const mode = await page.evaluate(() => game.settings.settings.has("core.messageMode")
        ? {messageMode: "public"} : {rollMode: "publicroll"});
      visibility = await setModuleSettings(page, mode, {moduleId: "core"});
      const root = await focusChatInput(page);
      const editable = root + ' [contenteditable="true"]';
      const selector = await page.locator(editable).count() ? editable : root;
      const dialog = page.getByRole("dialog", {name: "Attach to draft"});
      const before = await getStateSnapshot(page);
      async function open(caption) {
        await page.locator(selector).fill(caption);
        await expect.poll(() => getChatInputText(page, selector)).toBe(caption);
        await page.locator("#chat-controls .foundry-paste-eater-attach").click();
        await expect(dialog).toBeVisible();
      }
      await use({page, open, dialog, selector, before, uploads});
    } finally {
      page.off("request", watch);
      await page.locator(".foundry-paste-eater-draft").evaluateAll(items => items.forEach(item => item.close()));
      await restoreModuleSettings(page, visibility, {moduleId: "core"});
      await restoreModuleSettings(page, settings);
      await cleanupClipboardRun(page, run);
    }
  },
});

async function send({dialog, page, selector, before}) {
  await dialog.getByRole("button", {name: "Send together"}).click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(async () => (await getChatInputText(page, selector)).trim()).toBe("");
  const after = await getStateSnapshot(page);
  const messages = getNewDocuments(before, after, "messages");
  expect(messages).toHaveLength(1);
  return {message: messages[0], entries: getNewDocuments(before, after, "journals")};
}

const targetSelector = ".foundry-paste-eater-draft input[type=file]";
const recipient = "Clipboard QA 2";

test("CH02 FILE03 stage, remove and send one captioned screenshot", async ({composer}, testInfo) => {
  const {page, open, dialog, uploads, selector} = composer;
  const caption = "The blue marker is our meeting point.";
  const file = {targetSelector, filename: "test-token.png", mimeType: "image/png"};
  await open(caption);
  await dispatchFilePaste(page, file);
  await expect(dialog.getByRole("img")).toBeVisible();
  await dialog.getByRole("button", {name: "Remove"}).click();
  await expect(dialog.getByRole("button", {name: "Send together"})).toBeDisabled();
  await dialog.getByRole("button", {name: "Cancel"}).click();
  expect(await getChatInputText(page, selector)).toBe(caption);
  await open(caption);
  await dispatchFilePaste(page, file);
  await expect(dialog.getByRole("img")).toBeVisible();
  await dialog.screenshot({path: testInfo.outputPath("caption-review.png")});
  expect(uploads).toHaveLength(0);
  const {message, entries} = await send(composer);
  expect(message.content).toContain(caption);
  expect(message.content).toContain("foundry-paste-eater-chat-message");
  expect(uploads).toHaveLength(1);
  expect(entries).toHaveLength(0);
});

for (const [kind, filename, mimeType] of [["video", "test-video.webm", "video/webm"], ["audio", "test-audio.wav", "audio/wav"]]) {
  test("CH02 sends a captioned " + kind + " without autoplay", async ({composer}) => {
    const {page, open, uploads} = composer;
    await open("At the gate");
    await dispatchFilePaste(page, {targetSelector, filename, mimeType});
    expect(uploads).toHaveLength(0);
    const {message, entries} = await send(composer);
    expect(message.content).toContain("At the gate");
    const player = await page.evaluate(({kind, content}) => {
      const doc = new DOMParser().parseFromString(content, "text/html");
      const media = doc.querySelector(kind);
      return media && {autoplay: media.autoplay, controls: media.controls};
    }, {kind, content: message.content});
    expect(player).toEqual({autoplay: false, controls: true});
    expect(uploads).toHaveLength(1);
    expect(entries).toHaveLength(0);
  });
}

async function asPlayers(browser, callback) {
  const sessions = [];
  try {
    for (const user of [recipient, "Clipboard QA 3"]) {
      const session = await createAuthenticatedPage(browser, {user, password: ""}, {reuseAuth: false});
      sessions.push(session);
      await focusChatInput(session.page);
      expect(await session.page.evaluate(() => game.user.isGM)).toBe(false);
    }
    await callback(sessions);
  } finally {
    for (const session of sessions) await closeOwnedContext(session.context);
  }
}

test("CH03 FILE10 only the named recipient can see the captioned PDF and Journal", async ({browser, composer}) => {
  const {open, dialog, page, uploads} = composer;
  await asPlayers(browser, async sessions => {
    await open("/w [" + recipient + "] Secret map");
    await expect(dialog.locator("strong")).toHaveText(recipient);
    await dispatchFilePaste(page, {targetSelector, filename: "test-document.pdf", mimeType: "application/pdf"});
    expect(uploads).toHaveLength(0);
    const {message, entries} = await send(composer);
    expect(uploads).toHaveLength(1);
    expect(entries).toHaveLength(1);
    expect(message.content).toContain("Secret map");
    for (const [index, session] of sessions.entries()) {
      await expect.poll(() => session.page.evaluate(({messageId, entryId}) => {
        const card = game.messages.get(messageId);
        return {
          card: Boolean(card?.visible && card.isContentVisible),
          journal: Boolean(game.journal.get(entryId)?.testUserPermission(game.user, "OBSERVER")),
        };
      }, {messageId: message.id, entryId: entries[0].id})).toEqual({card: !index, journal: !index});
    }
  });
});
