const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, dispatchTextPaste,
  getFixturePath, getStateSnapshot,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
}, {acceptDownloads: true});

async function sheetSelector(page, entryId, type) {
  const id = await page.evaluate(async ({entryId, type}) => {
    const sheet = game.journal.get(entryId).pages.find(p => p.type === type).sheet;
    await sheet.render(true);
    return sheet.id;
  }, {entryId, type});
  return `[id="${id}"]`;
}

async function closeSheet(page, entryId, type) {
  await page.evaluate(({entryId, type}) =>
    game.journal.get(entryId).pages.find(p => p.type === type).sheet.close(), {entryId, type});
}

async function countUploads(page, folder) {
  return page.evaluate(async folder =>
    (await foundry.applications.apps.FilePicker.implementation.browse("data", folder)).files.length, folder);
}

test("JO02 FILE08 review and append a silent link in the second Journal category", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let journalId;
  try {
    const {id, category, sheet, readers} = await page.evaluate(async name => {
      const entry = await foundry.documents.JournalEntry.create({name, categories: [
        {name: "Locations", sort: 100}, {name: "Witnesses", sort: 200},
      ], pages: [{name: "First", type: "text", sort: 100}]});
      await entry.sheet.render(true);
      return {id: entry.id, category: entry.categories.find(c => c.name === "Witnesses").id,
        sheet: entry.sheet.id, readers: entry.ownership};
    }, "Expedition notes");
    journalId = id;
    const before = await getStateSnapshot(page);
    const action = page.locator(`[id="${sheet}"] [data-category-id="${category}"] button[data-paste-create]`);
    const dialog = page.locator("dialog.document-draft");
    const pages = () => page.evaluate(id => game.journal.get(id).pages.contents.map(p => ({
      name: p.name, type: p.type, category: p.category, content: p.text.content || "", sort: p.sort,
    })), id);
    for (const save of [false, true]) {
      await action.click();
      await expect(dialog).toContainText("Witnesses");
      await dialog.locator("input").fill("Witness statement");
      await dialog.locator("textarea").focus();
      await dispatchFilePaste(page, {targetSelector: "dialog.document-draft textarea", filename: "test-audio.wav", mimeType: "audio/wav"});
      if (save && process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-25.png"});
      expect(await pages()).toHaveLength(1);
      await dialog.getByRole("button", {name: save ? "Add page" : "Cancel"}).click();
      await expect(dialog).toHaveCount(0);
    }
    await expect.poll(pages).toHaveLength(2);
    const added = (await pages()).find(p => p.name === "Witness statement");
    expect(added).toMatchObject({type: "text", category, content: expect.stringContaining("Open audio")});
    expect(added.sort).toBeGreaterThan(100);
    expect(added.content).not.toContain("autoplay");
    expect(await page.evaluate(id => game.journal.get(id).ownership, id)).toEqual(readers);
    expect(await countUploads(page, run.uploadFolder)).toBe(1);
    await page.evaluate(id => game.journal.get(id).sheet.close(), id);
    const after = await getStateSnapshot(page);
    for (const key of ["notes", "tiles", "tokens", "journals", "messages"]) expect(after[key]).toHaveLength(before[key].length);
  } finally {
    if (journalId) await page.evaluate(id => game.journal.get(id)?.delete(), journalId);
    await cleanupClipboardRun(page, run);
  }
});

test("ED02 JO04 FILE07 FILE08 FILE10 insert and undo one link at a Journal caret", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const entryId = await page.evaluate(async name => {
      const entry = await foundry.documents.JournalEntry.create({name, pages: [
        {name: "Dispatch", type: "text", text: {content: "<p>Open the briefing here. </p>"}},
      ]});
      return entry.id;
    }, run.prefix);
    const before = await getStateSnapshot(page);
    const sheet = await sheetSelector(page, entryId, "text");
    const targetSelector = sheet + " prose-mirror .ProseMirror";
    const editor = page.locator(targetSelector);
    for (const [filename, mimeType, label] of [
      ["test-audio.wav", "audio/wav", "Open audio"], ["test-video.webm", "video/webm", "Open video"],
      ["test-document.pdf", "application/pdf", "Open PDF"],
    ]) {
      await editor.focus();
      await editor.press("End");
      await dispatchFilePaste(page, {targetSelector, filename, mimeType});
      await expect(editor.locator("a")).toHaveText(label);
      expect(await editor.locator("a").getAttribute("href")).toContain(run.uploadFolder);
      if (label === "Open PDF") break;
      await editor.press("ControlOrMeta+z");
      await expect(editor.locator("a")).toHaveCount(0);
    }
    if (process.env.PE_CAPTURE) await editor.locator("p").first().screenshot({path: "docs/review/target-23.png"});
    await page.locator(sheet + ' button[type="submit"]').click();
    await expect.poll(() => page.evaluate(id => game.journal.get(id).pages.contents[0].text.content, entryId)).toContain("Open PDF");
    await closeSheet(page, entryId, "text");
    const reopened = await sheetSelector(page, entryId, "text");
    await expect(page.locator(reopened + " prose-mirror .ProseMirror a")).toHaveText("Open PDF");
    await closeSheet(page, entryId, "text");
    expect(await countUploads(page, run.uploadFolder)).toBe(3);
    const after = await getStateSnapshot(page);
    for (const key of ["notes", "tiles", "tokens", "journals", "messages"]) expect(after[key]).toHaveLength(before[key].length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("JO05 JO06 stage original GIF and WebM in their own pickers until Save", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const entryId = await page.evaluate(async name => {
      const entry = await foundry.documents.JournalEntry.create({name, pages: [
        {name: "Art", type: "image", image: {caption: "Keep this caption"}},
        {name: "Clip", type: "video", video: {autoplay: false, loop: true}},
      ]});
      return entry.id;
    }, run.prefix);
    const before = await getStateSnapshot(page);
    for (const [type, filename, mimeType] of [
      ["image", "test-animated.gif", "image/gif"], ["video", "test-video.webm", "video/webm"],
    ]) {
      const sheet = await sheetSelector(page, entryId, type);
      const field = `file-picker[name="src"][type="${type}"] input`;
      const targetSelector = `${sheet} ${field}`;
      const input = page.locator(targetSelector);
      const saved = () => page.evaluate(({entryId, type}) => {
        const p = game.journal.get(entryId).pages.find(p => p.type === type);
        return {src: p.src || "", caption: p.image.caption, autoplay: p.video.autoplay, loop: p.video.loop};
      }, {entryId, type});
      const initial = await saved();
      await input.focus();
      if (type === "video") {
        expect(await dispatchTextPaste(page, {targetSelector, text: "https://www.youtube.com/watch?v=sample&t=15"})).toBe(false);
      }
      await dispatchFilePaste(page, {targetSelector, filename: "test-audio.wav", mimeType: "audio/wav"});
      await expect(input).toHaveValue("");
      await dispatchFilePaste(page, {targetSelector, filename, mimeType});
      await expect.poll(() => input.inputValue()).toContain(run.uploadFolder);
      const staged = await input.inputValue();
      const upload = await page.request.get(new URL(staged, page.url()).href);
      expect(await upload.body()).toEqual(require("node:fs").readFileSync(getFixturePath(filename)));
      expect(await saved()).toEqual(initial);
      await page.locator(`${sheet} button[type="submit"]`).click();
      await expect.poll(saved).toEqual({...initial, src: staged});
      await closeSheet(page, entryId, type);
      const reopened = await sheetSelector(page, entryId, type);
      await expect(page.locator(`${reopened} ${field}`)).toHaveValue(staged);
      await closeSheet(page, entryId, type);
    }
    expect(await countUploads(page, run.uploadFolder)).toBe(2);
    const after = await getStateSnapshot(page);
    for (const key of ["notes", "tiles", "tokens", "journals", "messages"]) expect(after[key]).toHaveLength(before[key].length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("ED05 Insert Image keeps alt text and waits for the editor action", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const entryId = await page.evaluate(async name => {
      const entry = await foundry.documents.JournalEntry.create({name, pages: [
        {name: "Text", type: "text", text: {content: "<p>Keep this text</p>"}},
      ]});
      return entry.id;
    }, run.prefix);
    const sheet = await sheetSelector(page, entryId, "text");
    const dialog = "dialog.menu-dialog.prosemirror[open]";
    const targetSelector = `${dialog} file-picker[name="src"] input`;
    const editor = page.locator(`${sheet} prose-mirror .ProseMirror`);
    for (const save of [false, true]) {
      await editor.focus();
      // A narrow sheet may collapse the same action into the overflow menu.
      await page.locator(`${sheet} .editor-menu button[data-action="image"]`).evaluate(button => button.click());
      const alt = page.locator(`${dialog} [name="alt"]`);
      await alt.fill("Handout artwork");
      const field = page.locator(targetSelector);
      await field.focus();
      await dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
      await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
      await expect(alt).toHaveValue("Handout artwork");
      await expect(editor.locator("img")).toHaveCount(0);
      if (save) await page.locator(`${dialog} button[name="save"]`).click();
      else await page.locator(dialog).evaluate(node => node.click());
      await expect(page.locator(dialog)).toHaveCount(0);
      await expect(editor.locator("img")).toHaveCount(save ? 1 : 0);
    }
    await expect(editor.locator("img")).toHaveAttribute("alt", "Handout artwork");
    expect(await countUploads(page, run.uploadFolder)).toBe(2);
    await page.locator(`${sheet} button[type="submit"]`).click();
    await expect.poll(() => page.evaluate(id => game.journal.get(id).pages.contents[0].text.content, entryId)).toContain("Handout artwork");
    await closeSheet(page, entryId, "text");
  } finally {
    await cleanupClipboardRun(page, run);
  }
});
