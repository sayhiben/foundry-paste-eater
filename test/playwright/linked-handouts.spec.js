const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun, buildSharedFoundryTest, cleanupClipboardRun, controlPlaceable, createTile, createToken,
  dispatchFilePaste, dispatchTextPaste, focusCanvas, getFixtureUrl, getSafeCanvasPoint, resetFoundryUiState,
  restoreModuleSettings, setCanvasMousePosition, setModuleSettings,
} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base, {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
});

for (const kind of ["Token", "Tile"]) {
  test("CA11 keeps a selected " + kind + " linked through text, PDF and more text", async ({foundryPage: page}, testInfo) => {
    await resetFoundryUiState(page);
    const run = await beginClipboardRun(page, testInfo);
    const previous = await setModuleSettings(page, {"canvas-text-paste-mode": "scene-notes"});
    let id;
    try {
      const point = await getSafeCanvasPoint(page, 5);
      const data = {...point, textureSrc: getFixtureUrl("test-token.png")};
      const object = kind === "Token"
        ? await createToken(page, {...data, width: 1, height: 1, name: run.prefix + " guardian"})
        : await createTile(page, {...data, width: 150, height: 100});
      id = object.id;
      const state = () => page.evaluate(({id, kind}) => {
        const doc = canvas.scene.getEmbeddedDocument(kind, id);
        const link = doc.getFlag("foundry-paste-eater", "textNote");
        const entry = link && game.journal.get(link.entryId);
        return {
          link, art: [doc.texture.src, doc.x, doc.y, doc.width, doc.height],
          ownership: entry?.ownership, pins: canvas.scene.notes.size,
          kinds: entry?.pages.contents.map(p => p.type),
          content: entry?.pages.get(link.pageId)?.text?.content,
        };
      }, {id, kind});
      const textPaste = async text => {
        await focusCanvas(page);
        expect(await dispatchTextPaste(page, {targetSelector: ".game", text: run.prefix + text})).toBe(true);
      };
      await setCanvasMousePosition(page, point);
      await controlPlaceable(page, kind, id);
      await textPaste(" first");
      await expect.poll(async () => (await state()).content).toContain("first");
      const before = await state();
      await focusCanvas(page);
      await dispatchFilePaste(page, {
        targetSelector: ".game", filename: "test-document.pdf", mimeType: "application/pdf",
      });
      const dialog = page.locator(".dialog").filter({hasText: "Attach PDF handout"});
      await expect(dialog).toBeVisible();
      await dialog.screenshot({path: testInfo.outputPath("handout.png"), animations: "disabled",
        style: "#pause { visibility: hidden !important; } .dialog { opacity: 1 !important; }"});
      await page.getByRole("button", {name: "Attach to " + kind, exact: true}).click();
      await expect(dialog).toHaveCount(0);
      await expect.poll(async () => (await state()).kinds).toEqual(["text", "pdf"]);
      await textPaste(" second");
      await expect.poll(async () => (await state()).content).toContain("second");
      expect(await state()).toEqual({...before, kinds: ["text", "pdf"], content: expect.stringContaining("first")});
    } finally {
      if (id) await page.evaluate(({id, kind}) => canvas.scene.getEmbeddedDocument(kind, id)?.delete(), {id, kind});
      await restoreModuleSettings(page, previous);
      await cleanupClipboardRun(page, run);
    }
  });
}
