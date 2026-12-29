/* eslint-disable no-unused-vars */
const http = require("http");
const {execFileSync} = require("child_process");
const {test: base, expect} = require("@playwright/test");
const {
  beginClipboardRun,
  buildSharedFoundryTest,
  clearActiveLayerClipboardObjects,
  clearCanvasMousePosition,
  cleanupClipboardRun,
  closeUploadDestinationConfig,
  controlPlaceable,
  controlPlaceables,
  createActorBackedToken,
  createTile,
  createToken,
  dispatchClipboardModeKeydown,
  dispatchFileDrop,
  dispatchFilePaste,
  dispatchMixedPaste,
  dispatchTextPaste,
  focusCanvas,
  focusChatInput,
  getChatInputText,
  getCanvasDimensions,
  getFixturePath,
  getFixtureUrl,
  getJournalEntry,
  getNewDocuments,
  getNoteDocument,
  getSafeCanvasPoint,
  getStateSnapshot,
  getUploadDestinationSummary,
  getTileDocument,
  getTokenDocument,
  invokeSceneTool,
  openUploadDestinationConfig,
  releaseAllControlledPlaceables,
  resetFoundryUiState,
  restoreClipboardRead,
  restoreModuleSettings,
  setModuleSettings,
  setActiveLayerClipboardObjects,
  setCanvasMousePosition,
  stubClipboardRead,
} = require("./helpers/foundry");

const GM_CREDENTIALS = {
  user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1",
  password: process.env.FOUNDRY_GM_PASSWORD ?? "",
};

const SMOKE_BASELINE_SETTINGS = {
  "default-empty-canvas-target": "active-layer",
  "create-backing-actors": true,
  "pasted-token-actor-type": "system-default",
  "canvas-text-paste-mode": "scene-notes",
  "selected-token-paste-mode": "scene-only",
  "enable-chat-media": true,
  "enable-chat-upload-button": true,
  "minimum-role-chat-media": "PLAYER",
  "upload-path-organization": "flat",
};

const test = buildSharedFoundryTest(base, GM_CREDENTIALS, {acceptDownloads: true});

async function startBlockedMediaServer() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#111111"/>
  <circle cx="32" cy="32" r="18" fill="#ffffff"/>
</svg>`;

  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      if (request.url !== "/blocked.svg") {
        response.writeHead(404, {"Content-Type": "text/plain"});
        response.end("missing");
        return;
      }

      response.writeHead(200, {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "no-store",
      });
      response.end(body);
    });

    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        url: `http://127.0.0.1:${address.port}/blocked.svg`,
        close: () => new Promise(closeResolve => server.close(closeResolve)),
      });
    });
  });
}

async function captureClipboardErrors(page) {
  await page.evaluate(() => {
    window.__clipboardErrorMessages = [];
    if (ui.notifications.__clipboardErrorWrapped) return;

    const originalError = ui.notifications.error.bind(ui.notifications);
    ui.notifications.error = message => {
      window.__clipboardErrorMessages.push(String(message || ""));
      return originalError(message);
    };
    ui.notifications.__clipboardErrorWrapped = true;
  });
}

async function getClipboardErrors(page) {
  return page.evaluate(() => window.__clipboardErrorMessages || []);
}

async function rerenderChat(page) {
  await page.evaluate(() => {
    ui.chat?.render?.(true);
  });
  await focusChatInput(page);
}

async function pasteNativeClipboardWithRetry(page, {prepare, verify, attempts = 3} = {}) {
  const pasteShortcut = process.platform === "darwin" ? "Meta+V" : "Control+V";
  let lastError = null;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (prepare) await prepare();
    await page.bringToFront();
    await expect.poll(() => page.evaluate(() => document.hasFocus()), {
      timeout: 5_000,
      message: "Expected the browser page to be focused before sending the native paste shortcut.",
    }).toBe(true);
    await page.waitForTimeout(150);
    await page.keyboard.press(pasteShortcut);

    try {
      if (verify) await verify();
      return;
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) throw error;
      await page.waitForTimeout(250);
    }
  }

  throw lastError ?? new Error("Native clipboard paste did not complete successfully.");
}

async function getPlaceableTextNoteFlag(page, documentName, id) {
  return page.evaluate(({documentName, id}) => {
    const collection = documentName === "Token" ? canvas.scene.tokens : canvas.scene.tiles;
    return collection.get(id)?.getFlag("foundry-paste-eater", "textNote") || null;
  }, {documentName, id});
}

async function getTokenActorInfo(page, tokenId) {
  return page.evaluate(id => {
    const tokenDocument = canvas.scene.tokens.get(id);
    if (!tokenDocument) return null;
    return {
      actorId: tokenDocument.actorId,
      actorExists: Boolean(tokenDocument.actor),
      actorName: tokenDocument.actor?.name || null,
      actorImg: tokenDocument.actor?.img || null,
    };
  }, tokenId);
}

test.describe.configure({mode: "serial"});

test.beforeEach(async ({foundryPage: page}) => {
  await resetFoundryUiState(page);
  await setModuleSettings(page, SMOKE_BASELINE_SETTINGS);
});

test.afterEach(async ({foundryPage: page}) => {
  await restoreClipboardRead(page).catch(() => {});
});


test("posts chat media on image paste without creating canvas content", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: chatSelector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");

    expect(message.content).toContain("foundry-paste-eater-chat-message");
    expect(message.content).toContain("Open full media");
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("posts chat PDFs as Journal PDF cards without creating canvas content", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: chatSelector,
      fixtureFilename: "test-document.pdf",
      filename: `${run.prefix} test-document.pdf`,
      mimeType: "application/pdf",
    });

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    await expect.poll(async () => (await getStateSnapshot(page)).journals.length).toBe(before.journals.length + 1);
    const observerLevel = await page.evaluate(() => CONST.DOCUMENT_OWNERSHIP_LEVELS?.OBSERVER ?? 2);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");
    const [journal] = getNewDocuments(before, after, "journals");
    const [pdfPage] = journal.pages;

    expect(message.content).toContain("foundry-paste-eater-chat-pdf-message");
    expect(message.content).toContain("data-type=\"JournalEntryPage\"");
    expect(message.content).toContain("test-document");
    expect(Number(journal.ownership.default)).toBeGreaterThanOrEqual(observerLevel);
    expect(pdfPage.type).toBe("pdf");
    expect(pdfPage.src).toContain(run.uploadFolder);
    expect(pdfPage.src).toMatch(/test-document.*\.pdf/i);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("ADM01 CH01 cancel a chat audio review before upload and retry once", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"upload-rules": JSON.stringify({rules: [
    {family: "audio", field: "audio", mode: "retain", output: 8388608},
    {field: "chat", mode: "review"},
  ]})});
  let uploads = 0;
  const count = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
  };
  page.on("request", count);
  try {
    const before = await getStateSnapshot(page);
    const review = page.getByRole("dialog").filter({has: page.getByRole("heading", {name: "Review upload"})});
    for (const choice of ["Cancel", "Upload"]) {
      await dispatchFilePaste(page, {targetSelector: await focusChatInput(page),
        fixtureFilename: "test-audio.wav", filename: run.prefix + " test-audio.wav", mimeType: "audio/wav"});
      await page.getByRole("button", {name: "Audio card only"}).click();
      await expect(review).toContainText("Upload this audio to chat?");
      expect(uploads).toBe(0);
      await review.getByRole("button", {name: choice, exact: true}).click();
      await expect(review).toHaveCount(0);
      if (choice === "Cancel") {
        await expect(page.locator("#notifications")).toContainText("Upload canceled");
        expect((await getStateSnapshot(page)).messages).toEqual(before.messages);
      }
    }
    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    expect(uploads).toBe(1);
  } finally {
    page.off("request", count);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

test("posts chat audio cards without creating canvas content", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: chatSelector,
      fixtureFilename: "test-audio.wav",
      filename: `${run.prefix} test-audio.wav`,
      mimeType: "audio/wav",
    });
    await page.getByRole("button", {name: "Audio card only"}).click();

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");

    expect(message.content).toContain("foundry-paste-eater-chat-audio-message");
    expect(message.content).toContain("<audio");
    expect(message.content).toContain(run.uploadFolder);
    expect(message.sound).toBe("");
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
    expect(after.sounds.length).toBe(before.sounds.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("chooses a recording on the real Playlist track row (AU07)", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const {pid, sid} = await page.evaluate(async () => {
      const playlist = await foundry.documents.Playlist.create({name: "Travel music"});
      const [sound] = await playlist.createEmbeddedDocuments("PlaylistSound", [{
        name: "On the road", path: "sounds/notify.wav", repeat: true, volume: 0.25,
      }]);
      ui.sidebar.expand();
      ui.sidebar.activateTab("playlists");
      return {pid: playlist.id, sid: sound.id};
    });
    try {
      const parent = page.locator(`#playlists [data-entry-id="${pid}"]`);
      const track = parent.locator(`[data-sound-id="${sid}"] label`);
      await expect(parent).toBeVisible();
      await parent.evaluate(row => {
        if (!row.classList.contains("expanded")) row.querySelector(".playlist-header").click();
      });
      await expect(parent).toHaveClass(/expanded/);
      await track.dispatchEvent("mousedown", {button: 0, bubbles: true});
      await expect(track.locator("xpath=ancestor::li[1]")).toBeFocused();
      await dispatchFilePaste(page, {targetSelector: "body", filename: "test-audio.wav", mimeType: "audio/wav"});
      const replace = page.getByRole("button", {name: "Replace recording", exact: true});
      await expect(replace).toBeVisible();
      await replace.click();
      await expect.poll(() => page.evaluate(({pid, sid}) => game.playlists.get(pid).sounds.get(sid).path,
        {pid, sid})).toContain(run.uploadFolder);
      expect(await page.evaluate(({pid, sid}) => {
        const sounds = game.playlists.get(pid).sounds;
        const {name, playing, repeat, volume} = sounds.get(sid);
        return {size: sounds.size, name, playing, repeat, volume};
      }, {pid, sid})).toEqual({size: 1, name: "On the road", playing: false, repeat: true, volume: 0.25});
    } finally {
      await page.evaluate(id => game.playlists.get(id)?.delete(), pid);
    }
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("adds pasted audio to a targeted playlist UI row", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const playlistSelector = await page.evaluate(async prefix => {
      const PlaylistDocument = foundry.documents.Playlist || CONFIG.Playlist.documentClass || globalThis.Playlist;
      const playlist = await PlaylistDocument.create({name: `${prefix} Playlist Audio`});
      ui.playlists?.render?.(true);
      ui.sidebar?.expand?.();
      ui.sidebar?.activateTab?.("playlists");
      return `#playlists .directory-item.playlist[data-entry-id="${playlist.id}"] .entry-name`;
    }, run.prefix);
    await page.waitForSelector("#playlists.sidebar-tab.active", {state: "visible"});
    await page.waitForSelector(playlistSelector, {state: "visible"});
    await page.evaluate(selector => {
      const target = document.querySelector(selector);
      if (!target) throw new Error(`Could not find playlist target ${selector}.`);
      target.dispatchEvent(new MouseEvent("mousedown", {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
      }));
    }, playlistSelector);
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: "body",
      fixtureFilename: "test-audio.wav",
      filename: `${run.prefix} playlist-audio.wav`,
      mimeType: "audio/wav",
    });

    await expect.poll(async () => {
      const after = await getStateSnapshot(page);
      const playlist = after.playlists.find(entry => entry.name.includes(run.prefix));
      return playlist?.sounds.length || 0;
    }).toBe(1);
    const after = await getStateSnapshot(page);
    const playlist = after.playlists.find(entry => entry.name.includes(run.prefix));
    expect(playlist.sounds[0].path).toContain(run.uploadFolder);
    expect(playlist.sounds[0].path).toMatch(/playlist-audio.*\.wav/i);
    expect(after.messages.length).toBe(before.messages.length);
    expect(after.sounds.length).toBe(before.sounds.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("returns paste targeting to the canvas after clicking back into the board", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const beforeChat = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: chatSelector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(beforeChat.messages.length + 1);

    const mouse = await getSafeCanvasPoint(page, 5);
    await setCanvasMousePosition(page, mouse);
    await page.evaluate(() => canvas.tokens.activate());
    await page.evaluate(() => {
      const board = document.querySelector("#board");
      if (!board) throw new Error("Could not find the Foundry board.");
      board.dispatchEvent(new MouseEvent("mousedown", {
        bubbles: true,
        cancelable: true,
        composed: true,
      }));
    });
    await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector(".game"))).toBe(true);

    const beforeTokenPaste = await getStateSnapshot(page);
    await dispatchFilePaste(page, {
      targetSelector: ".game",
      filename: "test-animated.gif",
      mimeType: "",
    });
    await page.getByRole("button", {name: "Still PNG"}).click();

    await expect.poll(async () => (await getStateSnapshot(page)).tokens.length).toBe(beforeTokenPaste.tokens.length + 1);
    const after = await getStateSnapshot(page);
    const [token] = getNewDocuments(beforeTokenPaste, after, "tokens");

    expect(token.textureSrc).toContain(run.uploadFolder);
    expect(token.textureSrc).toContain(".png");
    expect(after.messages.length).toBe(beforeTokenPaste.messages.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("ADM05 CH01 rejects a 25 fps WebM at 24 fps and retains its bytes at the exact cap", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const limits = fps => ({"track-limits": JSON.stringify([{field: "chat", format: "webm", codecs: ["vp9"], fps}])});
  const previous = await setModuleSettings(page, limits(24));
  let uploads = 0;
  const onRequest = request => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/upload")) uploads++;
  };
  page.on("request", onRequest);
  try {
    const before = await getStateSnapshot(page);
    const filename = "test-video.webm";
    const paste = async () => dispatchFilePaste(page, {
      targetSelector: await focusChatInput(page), filename, mimeType: "video/webm",
    });
    await paste();
    await expect(page.locator("#notifications")).toContainText("fps");
    expect(uploads).toBe(0);
    expect((await getStateSnapshot(page)).messages).toEqual(before.messages);

    await setModuleSettings(page, limits(25));
    await paste();
    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");
    const stored = await page.evaluate(async id => {
      const template = document.createElement("template");
      template.innerHTML = game.messages.get(id).content;
      const src = template.content.querySelector("video, source").getAttribute("src");
      return Array.from(new Uint8Array(await (await fetch(src)).arrayBuffer()));
    }, message.id);
    expect(stored).toEqual(Array.from(require("node:fs").readFileSync(getFixturePath(filename))));
    expect(uploads).toBe(1);
    for (const key of ["tiles", "tokens", "notes"]) expect(after[key]).toEqual(before[key]);
  } finally {
    page.off("request", onRequest);
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

test("posts chat media on video paste without creating canvas content with Sounds active", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    await page.evaluate(() => canvas.sounds.activate());
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: chatSelector,
      filename: "test-video.webm",
      mimeType: "video/webm",
    });

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");

    expect(message.content).toContain("foundry-paste-eater-chat-message");
    expect(message.content).toContain("<video");
    expect(message.content).toContain("Open full media");
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("accepts dropped chat media without creating canvas content", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);

    await dispatchFileDrop(page, {
      targetSelector: chatSelector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");

    expect(message.content).toContain("foundry-paste-eater-chat-message");
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("leaves a non-media URL as plain chat text", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);
    const url = "https://example.com/not-media";

    await dispatchTextPaste(page, {
      targetSelector: chatSelector,
      text: url,
      mimeType: "text/plain",
    });

    await expect.poll(async () => getChatInputText(page, chatSelector)).toContain(url);

    const after = await getStateSnapshot(page);
    expect(after.messages.length).toBe(before.messages.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("leaves plain text as normal chat input", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const chatSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);
    const text = `${run.prefix} plain chat text`;

    const defaultPrevented = await page.evaluate(({targetSelector, text}) => {
      const target = document.querySelector(targetSelector);
      if (!target) throw new Error(`Could not find paste target ${targetSelector}.`);

      const dataTransfer = new DataTransfer();
      dataTransfer.setData("text/plain", text);

      const event = new Event("paste", {bubbles: true, cancelable: true, composed: true});
      Object.defineProperty(event, "clipboardData", {
        configurable: true,
        value: dataTransfer,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    }, {
      targetSelector: chatSelector,
      text,
    });

    const after = await getStateSnapshot(page);
    expect(defaultPrevented).toBe(false);
    expect(after.messages.length).toBe(before.messages.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("uses the chat upload button to post media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    await focusChatInput(page);
    const before = await getStateSnapshot(page);
    await expect(page.locator("#chat-controls .foundry-paste-eater-chat-upload")).toHaveCount(1);

    const chooserPromise = page.waitForEvent("filechooser");
    await page.locator(".foundry-paste-eater-chat-upload").click();
    const chooser = await chooserPromise;
    await chooser.setFiles(getFixturePath("test-token.png"));

    await expect.poll(async () => (await getStateSnapshot(page)).messages.length).toBe(before.messages.length + 1);
    const after = await getStateSnapshot(page);
    const [message] = getNewDocuments(before, after, "messages");

    expect(message.content).toContain("foundry-paste-eater-chat-message");
    expect(message.content).toContain("Open full media");
  } finally {
    await cleanupClipboardRun(page, run);
  }
});

test("chat feature toggles disable media posting and the upload button", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previousSettings = await setModuleSettings(page, {
    "enable-chat-media": false,
    "enable-chat-upload-button": false,
  });

  try {
    await rerenderChat(page);
    await expect(page.locator(".foundry-paste-eater-chat-upload")).toHaveCount(0);

    const before = await getStateSnapshot(page);
    await dispatchFilePaste(page, {
      targetSelector: await focusChatInput(page),
      filename: "test-token.png",
      mimeType: "image/png",
    });
    await page.waitForTimeout(300);
    const after = await getStateSnapshot(page);
    expect(after.messages.length).toBe(before.messages.length);
  } finally {
    await restoreModuleSettings(page, previousSettings);
    await rerenderChat(page);
    await cleanupClipboardRun(page, run);
  }
});

test("CH02 URL01 pasting a linked paragraph makes no PDF request or new documents", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const targetSelector = await focusChatInput(page);
    const before = await getStateSnapshot(page);
    const requests = [];
    const link = getFixtureUrl("test-document.pdf");
    const record = request => { if (request.url() === link) requests.push(request); };
    page.on("request", record);
    try {
      await dispatchTextPaste(page, {
        targetSelector, text: "Read page two before play",
        html: '<p>Read <a href="' + link + '">page two</a> before play</p>',
      });
      await page.waitForTimeout(200);
      const after = await getStateSnapshot(page);
      expect(requests).toHaveLength(0);
      for (const kind of ["messages", "journals", "notes", "tiles", "tokens"]) {
        expect(after[kind]).toHaveLength(before[kind].length);
      }
    } finally {
      page.off("request", record);
    }
  } finally {
    await cleanupClipboardRun(page, run);
  }
});
