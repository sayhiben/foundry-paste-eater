const {test: base, expect} = require("@playwright/test");
const {buildSharedFoundryTest, focusChatInput} = require("./helpers/foundry");

const test = buildSharedFoundryTest(base);

// WI01, CH01–CH03. A synthetic event dispatched on .game cannot tell us
// whether the browser will send Ctrl+V to a stale ProseMirror selection.
test("a board click returns keyboard paste to the canvas without losing the chat draft", async ({foundryPage: page}) => {
  await page.evaluate(() => canvas.tokens.activate());
  await focusChatInput(page);
  const editor = page.locator("#chat-message .ProseMirror[contenteditable=true]");
  // Stay clear of the sidebar and any first-login User Configuration window.
  const clickBoard = () => page.locator("#board").click({position: {x: 350, y: 350}});
  const shortcut = process.platform === "darwin" ? "Meta+v" : "Control+v";
  const targets = await page.evaluateHandle(() => {
    const seen = [];
    // Record only the destination. Never read or change the system clipboard.
    window.addEventListener("paste", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      seen.push(event.target.closest("#chat-message") ? "chat" : event.target.matches(".game") ? "canvas" : "other");
    }, {capture: true});
    return seen;
  });

  await editor.click();
  await page.keyboard.press(shortcut);
  await clickBoard();
  await page.keyboard.press(shortcut);
  await editor.click();
  await page.keyboard.type("/gm unsent clue");
  await page.keyboard.press("ControlOrMeta+a");
  await clickBoard();
  await page.keyboard.press(shortcut);
  await expect(editor).toHaveText("/gm unsent clue");
  await editor.click();
  await page.keyboard.press(shortcut);
  expect(await targets.jsonValue()).toEqual(["chat", "canvas", "canvas", "chat"]);
});
