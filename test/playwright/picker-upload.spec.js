const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste, ensureUploadDirectory,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

test("FS01 FILE02 stages clipboard files only in the focused picker folder", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  const folder = run.uploadFolder + "/picker";
  const targetSelector = "[data-pe-picker] [data-files]";
  try {
    await ensureUploadDirectory(page, folder);
    for (const [type, filename, mimeType] of [
      ["image", "test-token.png", "image/png"], ["video", "test-video.webm", "video/webm"],
      ["audio", "test-audio.wav", "audio/wav"], ["text", "test-document.pdf", "application/pdf"],
    ]) {
      await page.evaluate(async ({type, folder}) => {
        const Picker = foundry.applications.apps.FilePicker.implementation;
        const picker = new Picker({type, current: folder + "/before", callback: () => { window.__peSubmitted = true; }});
        window.__pePicker = picker;
        await picker.browse(folder);
        picker.element.dataset.pePicker = "true";
      }, {type, folder});

      const grid = page.locator(targetSelector);
      await expect(grid).toHaveAttribute("tabindex", "0");
      await grid.focus();
      await dispatchFilePaste(page, {targetSelector, filename, mimeType});
      const row = grid.locator(".picked");
      await expect(row).toHaveCount(1);
      const selected = await row.getAttribute("data-path");
      expect(selected.startsWith(folder + "/paste-")).toBe(true);
      expect(selected.endsWith("." + filename.split(".").pop())).toBe(true);
      await expect(page.locator("[data-pe-picker] [name=file]")).toHaveValue(selected);
      expect(await page.evaluate(() => !!window.__peSubmitted)).toBe(false);
      if (process.env.PE_CAPTURE && type === "image") {
        await grid.screenshot({path: "docs/review/target-22.png"});
      }
      await page.evaluate(() => window.__pePicker.close());
    }
    const listing = await page.evaluate(async path => {
      const Picker = foundry.applications.apps.FilePicker.implementation;
      return (await Picker.browse("data", path)).files.length;
    }, folder);
    expect(listing).toBe(4);
  } finally {
    await page.evaluate(async () => {
      if (window.__pePicker?.rendered) await window.__pePicker.close();
      delete window.__pePicker;
      delete window.__peSubmitted;
    });
    await cleanupClipboardRun(page, run);
  }
});
