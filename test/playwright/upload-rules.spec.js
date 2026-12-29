const {test, expect} = require("@playwright/test");
const {beginClipboardRun, createAuthenticatedPage, closeOwnedContext, cleanupClipboardRun, dispatchFilePaste,
  ensureUploadDirectory, focusChatInput, getStateSnapshot, restoreCorePermissions, restoreModuleSettings, setCorePermissions,
  setModuleSettings} = require("./helpers/foundry");

test("ADM01 AR10 CH01 GM saves a chat exception and Player keeps avatar uploads", async ({browser}, testInfo) => {
  const gm = await createAuthenticatedPage(browser, {
    user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1", password: process.env.FOUNDRY_GM_PASSWORD ?? "",
  });
  const page = gm.page;
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  const previous = await setModuleSettings(page, {"upload-rules": "{}", "upload-path-organization": "flat", "paste-rules": "{}"});
  const permissions = await setCorePermissions(page, {FILES_BROWSE: [1, 2, 3, 4], FILES_UPLOAD: [1, 2, 3, 4]});
  let player;
  try {
    await ensureUploadDirectory(page, run.uploadFolder, {source: run.source, bucket: run.bucket});
    const open = () => page.evaluate(() => {
      const Menu = game.settings.menus.get("foundry-paste-eater.upload-rules-config").type;
      new Menu().render(true);
    });
    const dialog = page.getByRole("dialog", {name: "Uploads", exact: true});
    await open();
    await dialog.getByText("Add rule").click();
    await dialog.locator("textarea").last().fill('{"family":"image","field":"chat","role":"PLAYER","mode":"deny"}');
    await dialog.locator("select").nth(1).selectOption("chat");
    await expect(dialog.locator("output")).toContainText("deny");
    if (process.env.PE_CAPTURE) await dialog.screenshot({path: "docs/review/target-42.png"});
    await dialog.getByText("Save changes").click();
    await expect(dialog).toHaveCount(0);
    await open();
    await dialog.getByText("Preview examples").click();
    await dialog.getByText("Cancel").click();
    player = await createAuthenticatedPage(browser, {user: "Clipboard QA 2", password: ""});
    const client = player.page;
    const saved = await client.evaluate(() => JSON.parse(game.settings.get("foundry-paste-eater", "upload-rules")));
    expect(saved.rules).toEqual([{family: "image", field: "chat", role: "PLAYER", mode: "deny"}]);
    const chat = await focusChatInput(client);
    const before = await getStateSnapshot(client);
    const paste = targetSelector => dispatchFilePaste(client, {targetSelector, filename: "test-token.png", mimeType: "image/png"});
    await paste(chat);
    await expect(client.locator("#notifications")).toContainText("upload rules");
    expect((await getStateSnapshot(client)).messages).toEqual(before.messages);
    const id = await client.evaluate(async () => {
      await game.user.sheet.render(true);
      return game.user.sheet.id;
    });
    const field = '[id="' + id + '"] file-picker[name="avatar"] input';
    await client.locator(field).focus();
    const avatar = await client.evaluate(() => game.user.avatar);
    await paste(field);
    const frame = client.getByRole("dialog", {name: "Frame user avatar"});
    await expect(frame.locator("[data-frame-shape]")).toHaveValue("square");
    await expect(frame.locator("[data-frame-confirm]")).toHaveCount(0);
    await frame.locator("[data-frame-action=full]").click();
    await expect.poll(() => client.locator(field).inputValue()).toContain(run.uploadFolder);
    await client.evaluate(() => game.user.sheet.close());
    expect(await client.evaluate(() => game.user.avatar)).toEqual(avatar);
  } finally {
    if (player) await closeOwnedContext(player.context);
    await restoreCorePermissions(page, permissions);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
    await closeOwnedContext(gm.context);
  }
});
