const {test: base, expect} = require("@playwright/test");
const {beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste,
  dispatchTextPaste} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("SC05 SC06 attach a briefing and stopped recording to an inactive Scene", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  const targetSelector = "dialog.document-draft textarea";
  try {
    const savedFiles = () => page.evaluate(() =>
      game.modules.get("foundry-paste-eater").api.collectMediaAuditReport().usage.session.confirmedWrites);
    const before = await savedFiles();
    const original = await page.evaluate(async name => {
      const journal = await foundry.documents.JournalEntry.create({name, pages: [{name, type: "text"}]});
      const playlist = await foundry.documents.Playlist.create({name});
      const scene = await foundry.documents.Scene.create({name, active: false, navigation: false,
        journal: journal.id, journalEntryPage: journal.pages.contents[0].id, playlist: playlist.id});
      await scene.sheet.render({force: true});
      scene.sheet.changeTab("misc", "sheet");
      return {scene: scene.id, active: game.scenes.active.id, before: scene._source.journalEntryPage};
    }, run.prefix);
    const activate = async field => page.locator('[data-scene-attach="' + field + '"]').click();
    const dialog = page.locator("dialog.document-draft");
    const inspect = () => page.evaluate(id => {
      const scene = game.scenes.get(id);
      return [game.scenes.active.id, scene._source.journalEntryPage, scene._source.playlistSound,
        scene.journal.pages.size, scene.playlist.sounds.size, Boolean(scene.playlist.playing)];
    }, original.scene);
    await activate("journalEntryPage");
    await dispatchFilePaste(page, {targetSelector, filename: "test-document.pdf", mimeType: "application/pdf"});
    await dialog.getByRole("button", {name: "Cancel"}).click();
    expect(await inspect()).toEqual([original.active, original.before, null, 1, 0, false]);
    await activate("journalEntryPage");
    await dispatchTextPaste(page, {targetSelector, text: "Check the east gate."});
    if (process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-39.png"});
    await dialog.getByRole("button", {name: "Create page and select"}).click();
    await expect(dialog).toHaveCount(0);
    expect(await savedFiles()).toBe(before);
    await activate("playlistSound");
    await dispatchFilePaste(page, {targetSelector, filename: "test-audio.wav", mimeType: "audio/wav"});
    await dialog.getByRole("button", {name: "Create track and select"}).click();
    await expect(dialog).toHaveCount(0);
    expect(await inspect()).toEqual([original.active, original.before, null, 2, 1, false]);
    expect(await savedFiles()).toBe(before + 1);
    const selected = await page.evaluate(id => {
      const form = game.scenes.get(id).sheet.form;
      const ids = [form.elements.journalEntryPage.value, form.elements.playlistSound.value];
      form.requestSubmit();
      return ids;
    }, original.scene);
    expect(selected[0]).not.toBe(original.before);
    expect(selected[1]).toBeTruthy();
    await expect.poll(inspect).toEqual([original.active, ...selected, 2, 1, false]);
  } finally {
    await page.evaluate(async name => {
      for (const doc of game.scenes.contents.filter(s => s.name === name)) {
        if (doc.sheet.rendered) await doc.sheet.close();
        await doc.delete();
      }
    }, run.prefix);
    await cleanupClipboardRun(page, run);
  }
});
