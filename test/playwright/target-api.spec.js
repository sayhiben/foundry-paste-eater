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

test("FILE09 EX03 associates captions with a registered clip or reviews the transcript locally", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  try {
    await page.evaluate(async () => {
      const app = canvas.scene.sheet;
      await app.render(true);
      const input = document.createElement("input");
      input.id = "pe-caption-field";
      app.element.querySelector(".window-content").prepend(input);
      game.modules.get("foundry-paste-eater").api.registerPasteTarget({
        packageId: game.system.id, application: app, documentType: "Scene",
        element: input, field: "subtitles", kinds: ["captions"],
        track: () => ({clipId: "demo", language: "en", durationMs: 8000, canStore: !input.value}),
        canEdit: () => app.isEditable, preview: () => true,
        apply: ({clipId, language, cues}) => { input.value = [clipId, language, cues[0].start, cues[0].text].join(" "); },
        cancel: () => {},
      });
    });
    const field = page.locator("#pe-caption-field");
    const paste = () => field.evaluate(input => {
      input.focus();
      const clipboardData = new DataTransfer();
      clipboardData.items.add(new File(["WEBVTT\n\n00:00.500 --> 00:01.000\nQuiet footsteps"], "clip.vtt", {type: "text/vtt"}));
      input.dispatchEvent(new ClipboardEvent("paste", {bubbles: true, cancelable: true, clipboardData}));
    });
    await paste();
    await expect(field).toHaveValue("demo en 500 Quiet footsteps");
    await paste();
    const review = page.getByRole("dialog", {name: "Review transcript"});
    await expect(review.locator("textarea")).toHaveValue("Quiet footsteps");
    if (process.env.PE_CAPTURE) await review.screenshot({path: "docs/review/target-59.png"});
    await review.getByText("Close").click();
    await expect(field).toHaveValue("demo en 500 Quiet footsteps");
  } finally {
    await page.evaluate(() => canvas.scene.sheet.close());
    await cleanupClipboardRun(page, run);
  }
});
