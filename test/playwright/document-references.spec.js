const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchTextPaste, getSafeCanvasPoint,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("SC11 FILE13 stages a Note page reference only under its selected Journal until Save", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  let seeded;
  try {
    const point = await getSafeCanvasPoint(page, 31);
    seeded = await page.evaluate(async ({x, y, prefix}) => {
      const pages = ["Introduction", "Travel notes"].map(name => ({name, type: "text"}));
      const Journal = foundry.documents.JournalEntry;
      const first = await Journal.create({name: prefix + " Field guide", pages});
      const other = await Journal.create({name: prefix + " Other", pages});
      const [before, after] = first.pages.contents;
      const [note] = await canvas.scene.createEmbeddedDocuments("Note", [{
        x, y, text: prefix + " marker", entryId: first.id, pageId: before.id,
        texture: {src: CONFIG.JournalEntry.noteIcons.Book},
      }]);
      await note.sheet.render({force: true});
      return {
        id: note.id, before: before.id, after: after.id, uuid: after.uuid,
        other: other.pages.contents[0].uuid, entry: first.id, count: canvas.scene.notes.size,
      };
    }, {...point, prefix: run.prefix});

    const button = ".note-config [data-paste-reference=pageId]";
    const targetSelector = button + " + input";
    const selected = page.locator(".note-config select[name=pageId]");
    await page.locator(button).click();
    await expect(page.locator(targetSelector)).toBeFocused();
    expect(await dispatchTextPaste(page, {targetSelector, text: seeded.other})).toBe(true);
    await expect(selected).toHaveValue(seeded.before);
    expect(await dispatchTextPaste(page, {targetSelector, text: "@UUID[" + seeded.uuid + "]{Travel notes}"})).toBe(true);
    await expect(selected).toHaveValue(seeded.after);
    if (process.env.PE_CAPTURE) {
      await selected.locator("xpath=ancestor::div[contains(@class,'form-group')][1]")
        .screenshot({path: "docs/review/target-31.png"});
    }

    const saved = () => page.evaluate(id => {
      const note = canvas.scene.notes.get(id);
      return [note.entryId, note.pageId, canvas.scene.notes.size];
    }, seeded.id);
    expect(await saved()).toEqual([seeded.entry, seeded.before, seeded.count]);
    await page.evaluate(async id => { await canvas.scene.notes.get(id).sheet.close(); }, seeded.id);
    expect(await saved()).toEqual([seeded.entry, seeded.before, seeded.count]);
    await page.evaluate(id => canvas.scene.notes.get(id).sheet.render({force: true}).then(() => true), seeded.id);
    await page.locator(button).click();
    expect(await dispatchTextPaste(page, {targetSelector, text: ".JournalEntryPage." + seeded.after})).toBe(true);
    await expect(selected).toHaveValue(seeded.after);
    await page.locator(".note-config button[type=submit]").click();
    await expect.poll(saved).toEqual([seeded.entry, seeded.after, seeded.count]);
  } finally {
    if (seeded) await page.evaluate(async id => {
      const sheet = canvas.scene.notes.get(id)?.sheet;
      if (sheet?.rendered) await sheet.close();
    }, seeded.id);
    await cleanupClipboardRun(page, run);
  }
});
