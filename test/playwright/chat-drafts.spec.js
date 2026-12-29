const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun,
  buildSharedFoundryTest,
  cleanupClipboardRun,
  closeOwnedContext,
  createAuthenticatedPage,
  dispatchFileDrop,
  dispatchFilePaste,
  dispatchTextPaste,
  focusChatInput,
  getChatInputText,
  getFixtureUrl,
  getNewDocuments,
  getStateSnapshot,
  resetFoundryUiState,
  restoreModuleSettings,
  setModuleSettings,
} = require("./helpers/foundry");

const recipient = "Clipboard QA 2";
const whisper = `/w [${recipient}] private draft`;
const image = {filename: "test-token.png", mimeType: "image/png"};
const pdf = {filename: "test-document.pdf", mimeType: "application/pdf"};

const test = buildSharedFoundryTest(base, {}, {acceptDownloads: true}).extend({
  chat: async ({foundryPage: page}, use, testInfo) => {
    await resetFoundryUiState(page);
    const run = await beginClipboardRun(page, testInfo);
    let previousSettings;
    let previousMode;
    const uploads = [];
    const trackUpload = request => {
      if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads.push(request.url());
    };
    page.on("request", trackUpload);
    try {
      previousSettings = await setModuleSettings(page, {
        "enable-chat-media": true,
        "enable-chat-upload-button": true,
        "minimum-role-chat-media": "PLAYER",
      });
      const publicMode = await page.evaluate(() => game.settings.settings.has("core.messageMode")
        ? {messageMode: "public"}
        : {rollMode: "publicroll"});
      previousMode = await setModuleSettings(page, publicMode, {moduleId: "core"});
      const root = await focusChatInput(page);
      const editor = `${root} [contenteditable="true"]`;
      const targetSelector = await page.locator(editor).count() ? editor : root;
      const before = await getStateSnapshot(page);
      await use({page, root, targetSelector, before, uploads, run});
    } finally {
      page.off("request", trackUpload);
      await restoreModuleSettings(page, previousMode, {moduleId: "core"});
      await restoreModuleSettings(page, previousSettings);
      await cleanupClipboardRun(page, run);
    }
  },
});

async function enterDraft({page, targetSelector}, draft) {
  await page.locator(targetSelector).fill(draft);
  await expect.poll(() => getChatInputText(page, targetSelector)).toBe(draft);
}

async function waitForWorkflow(page) {
  await expect.poll(() => page.evaluate(() => globalThis.FoundryPasteEaterRuntime.__testables._clipboardGetLocked())).toBe(false);
}

async function expectNoPost({page, before, uploads, targetSelector}, draft) {
  await waitForWorkflow(page);
  const after = await getStateSnapshot(page);
  expect(getNewDocuments(before, after, "messages")).toHaveLength(0);
  expect(getNewDocuments(before, after, "journals")).toHaveLength(0);
  expect(uploads).toHaveLength(0);
  expect(await getChatInputText(page, targetSelector)).toBe(draft);
}

async function pasteWhisperFile({page, targetSelector, uploads}, file) {
  await dispatchFilePaste(page, {targetSelector, ...file});
  await expect(page.getByText("Send private media?", {exact: true})).toBeVisible();
  await expect(page.locator("dialog").getByText(recipient, {exact: true})).toBeVisible();
  await expect(page.getByRole("button", {name: "Send privately", exact: true})).toBeVisible();
  expect(uploads).toHaveLength(0);
}

for (const file of [image, pdf]) {
  test(`whispers ${file.mimeType} only to the confirmed recipient in public mode`, async ({chat}) => {
    const {page, before, targetSelector, run} = chat;
    await enterDraft(chat, whisper);
    await pasteWhisperFile(chat, file);
    await page.getByRole("button", {name: "Send privately", exact: true}).click();
    await waitForWorkflow(page);
    expect(chat.uploads.length).toBeGreaterThan(0);

    const after = await getStateSnapshot(page);
    const messages = getNewDocuments(before, after, "messages");
    expect(messages).toHaveLength(1);
    const [message] = messages;
    const audience = await page.evaluate(({id, recipient}) => ({
      whisper: [...game.messages.get(id).whisper],
      recipientId: game.users.getName(recipient).id,
      senderId: game.user.id,
      levels: CONST.DOCUMENT_OWNERSHIP_LEVELS,
    }), {id: message.id, recipient});
    expect(audience.whisper).toEqual([audience.recipientId]);
    expect(message.content).toContain("foundry-paste-eater-chat-message");
    expect(message.content).not.toContain("private draft");
    expect(await getChatInputText(page, targetSelector)).toBe(whisper);
    const journals = getNewDocuments(before, after, "journals");
    if (file === pdf) {
      expect(journals).toHaveLength(1);
      expect(journals[0].ownership).toEqual({
        default: audience.levels.NONE,
        [audience.recipientId]: audience.levels.OBSERVER,
        [audience.senderId]: audience.levels.OWNER,
      });
      expect(journals[0].pages[0].src).toContain(run.uploadFolder);
    } else {
      expect(journals).toHaveLength(0);
      expect(message.content).toContain(run.uploadFolder);
    }
  });
}

test("audio keeps the original self-only audience if the mode changes during the prompt", async ({chat}) => {
  const {page, before, targetSelector} = chat;
  const selfMode = await page.evaluate(() => game.settings.settings.has("core.messageMode")
    ? {messageMode: "self"}
    : {rollMode: "selfroll"});
  const previous = await setModuleSettings(page, selfMode, {moduleId: "core"});
  // Changing the mode rerenders the composer. Focus the live editor before dispatch.
  await page.locator(targetSelector).focus();
  await expect(page.locator(targetSelector)).toBeFocused();
  await dispatchFilePaste(page, {targetSelector, filename: "test-audio.wav", mimeType: "audio/wav"});
  const post = page.getByRole("button", {name: "Audio card only"});
  await expect(post).toBeVisible();
  await restoreModuleSettings(page, previous, {moduleId: "core"});
  await post.click();
  await waitForWorkflow(page);
  const messages = getNewDocuments(before, await getStateSnapshot(page), "messages");
  expect(messages).toHaveLength(1);
  expect(messages[0].content).toContain("foundry-paste-eater-chat-audio-message");
  const audience = await page.evaluate(id => ({
    whisper: [...game.messages.get(id).whisper],
    senderId: game.user.id,
  }), messages[0].id);
  expect(audience.whisper).toEqual([audience.senderId]);
});

test("only the intended player can read a whispered PDF card and its Journal page", async ({browser, chat}) => {
  const {page, before} = chat;
  const sessions = [];
  try {
    for (const user of [recipient, "Clipboard QA 3"]) {
      const session = await createAuthenticatedPage(browser, {user, password: ""}, {reuseAuth: false});
      sessions.push(session);
      await focusChatInput(session.page);
      expect(await session.page.evaluate(() => game.user.isGM)).toBe(false);
    }
    await enterDraft(chat, whisper);
    await pasteWhisperFile(chat, pdf);
    await page.getByRole("button", {name: "Send privately", exact: true}).click();
    await waitForWorkflow(page);
    const after = await getStateSnapshot(page);
    const [entry] = getNewDocuments(before, after, "journals");
    const [message] = getNewDocuments(before, after, "messages");
    const ids = {entryId: entry.id, messageId: message.id};
    // ADM06 CH03 never persists a second, less restricted representation.
    expect(chat.uploads).toHaveLength(1);
    expect(await page.evaluate(id => game.journal.get(id).pages.contents[0]
      .getFlag("foundry-paste-eater", "pdfPreview"), entry.id)).toBeFalsy();
    for (const [index, session] of sessions.entries()) {
      const canRead = index === 0;
      await expect.poll(() => session.page.evaluate(({entryId, messageId}) => {
        const card = game.messages.get(messageId);
        const journal = game.journal.get(entryId);
        return {
          message: Boolean(card?.visible && card.isContentVisible),
          rendered: Boolean(document.querySelector(`[data-message-id="${messageId}"] .foundry-paste-eater-chat-pdf-message`)),
          journal: Boolean(journal?.testUserPermission(game.user, "OBSERVER")),
        };
      }, ids)).toEqual({message: canRead, rendered: canRead, journal: canRead});
    }
    if (await page.evaluate(() => game.release.generation >= 14)) {
      const senderId = await page.evaluate(() => game.user.id);
      const replyIds = await sessions[0].page.evaluate(async () => {
        const api = globalThis.FoundryPasteEaterRuntime.__testables;
        return (await api._clipboardResolveWhisperRecipients("/reply draft")).map(user => user.id);
      });
      expect(replyIds).toEqual([senderId]);
    }
  } finally {
    for (const session of sessions) await closeOwnedContext(session.context);
  }
});

test("canceling a private PDF leaves the draft intact without uploading or creating a Journal", async ({chat}) => {
  await enterDraft(chat, whisper);
  await pasteWhisperFile(chat, pdf);
  await chat.page.getByRole("button", {name: "Cancel", exact: true}).click();
  await expectNoPost(chat, whisper);
});

test("unfinished messages and unresolved whispers block file paste, drop and upload", async ({chat}) => {
  const {page, root, targetSelector} = chat;
  const choosers = [];
  const onChooser = chooser => {
    choosers.push(chooser);
    return chooser.setFiles([]);
  };
  page.on("filechooser", onChooser);
  try {
    for (const draft of ["Here is the clue", "/w [Missing QA User] secret"]) {
      await enterDraft(chat, draft);
      await dispatchFilePaste(page, {targetSelector, ...image});
      await expectNoPost(chat, draft);
      await dispatchFileDrop(page, {targetSelector: root, ...image});
      await expectNoPost(chat, draft);
      await page.locator("#chat-controls .foundry-paste-eater-chat-upload").click();
      await expectNoPost(chat, draft);
      expect(choosers).toHaveLength(0);
    }
  } finally {
    page.off("filechooser", onChooser);
  }
});

test("CH02 URL02 a late PDF error preserves the newer selection and offers the unsent link", async ({chat}) => {
  const {page, targetSelector} = chat;
  // Only same-origin static assets are eligible for a local download.
  const url = getFixtureUrl("missing-handout.pdf");
  let request;
  const handle = route => { request = route; };
  await page.route(url, handle);
  try {
    const editor = page.locator(targetSelector);
    await editor.focus();
    // Let the module resolve the focused editor from a root paste. A direct
    // editor dispatch can be handled as native text by ProseMirror first.
    expect(await dispatchTextPaste(page, {targetSelector: chat.root, text: url})).toBe(true);
    await expect.poll(() => Boolean(request)).toBe(true);
    const draft = "Keep these notes";
    await enterDraft(chat, draft);
    await editor.selectText();
    await request.fulfill({status: 404, body: ""});
    request = null;
    await expectNoPost(chat, draft);
    await expect(editor).toBeFocused();
    expect(await page.evaluate(() => window.getSelection().toString())).toBe(draft);
    const recovery = page.getByRole("dialog", {name: "Unsent chat link"});
    await recovery.locator("summary").click();
    await expect(recovery.getByLabel("Original chat link")).toHaveValue(url);
    await recovery.getByRole("button", {name: "Dismiss"}).click();
    await expect(recovery).toHaveCount(0);
  } finally {
    await request?.abort();
    await page.unroute(url, handle);
  }
});

test("a direct media URL in an unfinished draft remains available for native text insertion", async ({chat}) => {
  const draft = "Here is the link";
  await enterDraft(chat, draft);
  // Dispatch on the chat root so ProseMirror's own paste handler cannot cancel the synthetic event.
  const prevented = await chat.page.locator(chat.root).evaluate((root, url) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", url);
    const event = new ClipboardEvent("paste", {clipboardData, bubbles: true, cancelable: true});
    root.dispatchEvent(event);
    return event.defaultPrevented;
  }, getFixtureUrl("test-token.png"));
  expect(prevented).toBe(false);
  await expectNoPost(chat, draft);
});
