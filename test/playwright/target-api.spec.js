const {test: base, expect} = require("@playwright/test");
const {beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, dispatchFilePaste} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);

test("EX01 FILE02 registers and tears down one custom field on an editable Scene sheet", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    await page.evaluate(async () => {
      const app = canvas.scene.sheet;
      await app.render(true);
      const input = document.createElement("input");
      input.id = "pe-package-field";
      app.element.querySelector(".window-content").prepend(input);
      input.teardown = game.modules.get("foundry-paste-eater").api.registerPasteTarget({
        packageId: game.system.id, application: app, documentType: "Scene",
        element: input, field: "review", kinds: ["image"],
        canEdit: () => app.isEditable, preview: () => true,
        apply: ({path}) => { input.value = path; }, cancel: () => {},
      });
      input.focus();
    });
    const targetSelector = "#pe-package-field";
    const field = page.locator(targetSelector);
    const paste = () => dispatchFilePaste(page, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
    await paste();
    await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
    await field.evaluate(input => { input.teardown(); input.value = ""; });
    await paste();
    expect(await field.inputValue()).toBe("");
  } finally {
    await page.evaluate(() => canvas.scene.sheet.close());
    await cleanupClipboardRun(page, run);
  }
});
