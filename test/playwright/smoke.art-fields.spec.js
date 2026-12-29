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


test("JO07 FILE10 stages a PDF without auto-saving or uploading a preview with scene notes off", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"canvas-text-paste-mode": "disabled"});
  try {
    const entryId = await page.evaluate(async prefix => {
      const entry = await foundry.documents.JournalEntry.create({
        name: prefix,
        pages: [{name: "Handout", type: "pdf"}],
      });
      return entry.id;
    }, run.prefix);
    const before = await getStateSnapshot(page);
    const saved = () => page.evaluate(id => game.journal.get(id).pages.contents[0].src || "", entryId);
    for (const save of [false, true]) {
      const sheetId = await page.evaluate(async id => {
        const sheet = game.journal.get(id).pages.contents[0].sheet;
        await sheet.render(true);
        return sheet.id;
      }, entryId);
      const selector = `[id="${sheetId}"] file-picker[name="src"] input`;
      const input = page.locator(selector);
      await expect(input).toHaveValue("");
      await input.focus();
      await dispatchFilePaste(page, {targetSelector: selector, filename: "test-document.pdf", mimeType: "application/pdf"});
      await expect.poll(() => input.inputValue()).toContain(run.uploadFolder);
      const staged = await input.inputValue();
      const files = await page.evaluate(async folder => {
        const listing = await foundry.applications.apps.FilePicker.implementation.browse("data", folder);
        return listing.files;
      }, run.uploadFolder);
      expect(files).toHaveLength(save ? 2 : 1);
      const upload = await page.request.get(new URL(staged, page.url()).href);
      expect(await upload.body()).toEqual(require("node:fs").readFileSync(getFixturePath("test-document.pdf")));
      expect(await saved()).toBe("");
      if (save) {
        await page.locator(`[id="${sheetId}"] button[type="submit"]`).click();
        await expect.poll(saved).toBe(staged);
      }
      await page.evaluate(id => game.journal.get(id).pages.contents[0].sheet.close(), entryId);
      expect(await saved()).toBe(save ? staged : "");
    }
    const after = await getStateSnapshot(page);
    for (const key of ["notes", "journals", "messages"]) expect(after[key]).toHaveLength(before[key].length);
  } finally {
    await restoreModuleSettings(page, previous);
    await cleanupClipboardRun(page, run);
  }
});

test("fills a focused actor portrait field instead of creating canvas media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"paste-rules": JSON.stringify({"frame.portrait": "full"})});
  try {
    const actorSheet = await page.evaluate(() => {
      const appId = `clipboard-art-${Date.now()}`;
      const root = document.createElement("div");
      root.dataset.appid = appId;
      root.innerHTML = `
        <form>
          <input type="text" name="img" value="icons/svg/mystery-man.svg">
          <img data-edit="img" src="icons/svg/mystery-man.svg" alt="Portrait preview">
        </form>
      `;
      document.body.append(root);

      ui.windows[appId] = {
        appId,
        document: {
          id: appId,
          documentName: "Actor",
        },
        close: () => {
          root.remove();
          delete ui.windows[appId];
        },
      };

      return {
        appId,
        fieldSelector: `[data-appid="${appId}"] input[name="img"]`,
      };
    });

    const selector = actorSheet.fieldSelector;
    await page.locator(selector).focus();
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: selector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await expect.poll(async () => page.locator(selector).inputValue()).toContain(run.uploadFolder);
    await expect.poll(async () => {
      return page.evaluate(appId => {
        const preview = document.querySelector(`[data-appid="${appId}"] [data-edit="img"]`);
        return preview?.getAttribute?.("src") || preview?.src || "";
      }, actorSheet.appId);
    }).toContain(run.uploadFolder);

    const after = await getStateSnapshot(page);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await restoreModuleSettings(page, previous);
    await page.evaluate(() => {
      for (const app of Object.values(ui.windows)) {
        if (app?.document?.documentName !== "Actor") continue;
        if (!String(app.appId || "").startsWith("clipboard-art-")) continue;
        app.close?.();
      }
    }).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});

test("fills focused AmbientSound and PlaylistSound audio path fields", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const targets = await page.evaluate(async prefix => {
      const ambientAppId = `clipboard-audio-ambient-${Date.now()}`;
      const ambientRoot = document.createElement("div");
      ambientRoot.dataset.appid = ambientAppId;
      ambientRoot.innerHTML = '<form><input type="text" name="path" value=""><audio data-edit="path"></audio></form>';
      document.body.append(ambientRoot);
      ui.windows[ambientAppId] = {
        appId: ambientAppId,
        object: {
          id: ambientAppId,
          documentName: "AmbientSound",
          canUserModify: () => true,
        },
        close: () => {
          ambientRoot.remove();
          delete ui.windows[ambientAppId];
        },
      };

      const PlaylistDocument = foundry.documents.Playlist || CONFIG.Playlist.documentClass || globalThis.Playlist;
      const playlist = await PlaylistDocument.create({name: `${prefix} Field Audio`});
      const [playlistSound] = await playlist.createEmbeddedDocuments("PlaylistSound", [{
        name: `${prefix} Field Sound`,
        path: "",
      }]);

      const playlistAppId = `clipboard-audio-playlist-${Date.now()}`;
      const playlistRoot = document.createElement("div");
      playlistRoot.dataset.appid = playlistAppId;
      playlistRoot.innerHTML = '<form><input type="text" name="path" value=""><audio data-edit="path"></audio></form>';
      document.body.append(playlistRoot);
      ui.windows[playlistAppId] = {
        appId: playlistAppId,
        object: playlistSound,
        close: () => {
          playlistRoot.remove();
          delete ui.windows[playlistAppId];
        },
      };

      return {
        ambientSelector: `[data-appid="${ambientAppId}"] input[name="path"]`,
        playlistSelector: `[data-appid="${playlistAppId}"] input[name="path"]`,
      };
    }, run.prefix);

    await page.locator(targets.ambientSelector).focus();
    await dispatchFilePaste(page, {
      targetSelector: targets.ambientSelector,
      fixtureFilename: "test-audio.wav",
      filename: `${run.prefix} ambient-field.wav`,
      mimeType: "audio/wav",
    });
    await expect.poll(() => page.locator(targets.ambientSelector).inputValue()).toContain(run.uploadFolder);

    await page.locator(targets.playlistSelector).focus();
    await dispatchFilePaste(page, {
      targetSelector: targets.playlistSelector,
      fixtureFilename: "test-audio.wav",
      filename: `${run.prefix} playlist-field.wav`,
      mimeType: "audio/wav",
    });
    await expect.poll(() => page.locator(targets.playlistSelector).inputValue()).toContain(run.uploadFolder);
  } finally {
    await page.evaluate(() => {
      for (const app of Object.values(ui.windows)) {
        if (!String(app?.appId || "").startsWith("clipboard-audio-")) continue;
        app.close?.();
      }
    }).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});

test("fills a focused item portrait field instead of creating canvas media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const itemSheet = await page.evaluate(() => {
      const appId = `clipboard-art-${Date.now()}`;
      const root = document.createElement("div");
      root.dataset.appid = appId;
      root.innerHTML = `
        <form>
          <input type="text" name="img" value="icons/svg/item-bag.svg">
          <img data-edit="img" src="icons/svg/item-bag.svg" alt="Item preview">
        </form>
      `;
      document.body.append(root);

      ui.windows[appId] = {
        appId,
        document: {
          id: appId,
          documentName: "Item",
        },
        close: () => {
          root.remove();
          delete ui.windows[appId];
        },
      };

      return {
        appId,
        fieldSelector: `[data-appid="${appId}"] input[name="img"]`,
      };
    });

    const selector = itemSheet.fieldSelector;
    await page.locator(selector).focus();
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: selector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await expect.poll(async () => page.locator(selector).inputValue()).toContain(run.uploadFolder);
    await expect.poll(async () => {
      return page.evaluate(appId => {
        const preview = document.querySelector(`[data-appid="${appId}"] [data-edit="img"]`);
        return preview?.getAttribute?.("src") || preview?.src || "";
      }, itemSheet.appId);
    }).toContain(run.uploadFolder);

    const after = await getStateSnapshot(page);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await page.evaluate(() => {
      for (const app of Object.values(ui.windows)) {
        if (app?.document?.documentName !== "Item") continue;
        if (!String(app.appId || "").startsWith("clipboard-art-")) continue;
        app.close?.();
      }
    }).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});

test("fills a real focused token config texture field instead of creating canvas media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const mouse = await getSafeCanvasPoint(page, 24);
    const token = await createActorBackedToken(page, {
      actorName: `${run.prefix} Token Config Actor`,
      tokenName: `${run.prefix} Token Config`,
      textureSrc: getFixtureUrl("test-token.png"),
      x: mouse.x,
      y: mouse.y,
    });
    const tokenConfig = await page.evaluate(async tokenId => {
      const tokenDocument = canvas.scene.tokens.get(tokenId);
      if (!tokenDocument?.sheet) throw new Error(`Could not find a token config sheet for ${tokenId}.`);
      tokenDocument.sheet.render(true);
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        appId: tokenDocument.sheet.id,
        fieldSelector: `[id="${tokenDocument.sheet.id}"] file-picker[name="texture.src"] input`,
        pickerSelector: `[id="${tokenDocument.sheet.id}"] file-picker[name="texture.src"]`,
        appearanceTabSelector: `[id="${tokenDocument.sheet.id}"] [data-action="tab"][data-tab="appearance"]`,
      };
    }, token.tokenId);

    const selector = tokenConfig.fieldSelector;
    await page.locator(tokenConfig.appearanceTabSelector).click();
    await page.waitForSelector(selector, {state: "visible"});
    await page.locator(selector).focus();
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: selector,
      filename: "test-video.webm",
      mimeType: "video/webm",
    });

    await expect.poll(async () => page.locator(selector).inputValue()).toContain(run.uploadFolder);
    await expect.poll(async () => {
      return page.evaluate(selector => {
        const picker = document.querySelector(selector);
        return picker?.value || "";
      }, tokenConfig.pickerSelector);
    }).toContain(run.uploadFolder);

    const after = await getStateSnapshot(page);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await page.evaluate(prefix => {
      for (const app of foundry.applications.instances.values()) {
        if (app?.constructor?.name !== "TokenConfig") continue;
        if (!String(app.title || "").includes(prefix)) continue;
        app.close?.();
      }
    }, run.prefix).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});

test("AR05 AR06 AR07 FILE05 FILE07 separates prototype, placed texture and ring edits", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const previous = await setModuleSettings(page, {"paste-rules": JSON.stringify({"frame.token": "full"})});
  let otherScene;
  try {
    const name = `${run.prefix} Hero`;
    const original = getFixtureUrl("test-token.png");
    const ids = await createActorBackedToken(page, {
      actorName: name, tokenName: name, textureSrc: original, ...await getSafeCanvasPoint(page, 8),
    });
    otherScene = await page.evaluate(async ({actorId, tokenId, name, original}) => {
      await canvas.scene.tokens.get(tokenId).update({actorLink: true});
      const scene = await foundry.documents.Scene.create({
        name, active: false, navigation: false,
        tokens: [{actorId, actorLink: true, name, texture: {src: original}}],
      });
      return scene.id;
    }, {...ids, name, original});
    const inspect = () => page.evaluate(({tokenId, actorId, otherScene}) => {
      const actor = game.actors.get(actorId);
      const placed = canvas.scene.tokens.get(tokenId);
      return {
        portrait: actor.img,
        prototype: actor.prototypeToken.texture.src,
        subject: actor.prototypeToken.ring.subject.texture || "",
        placed: placed.texture.src,
        placedSubject: placed.ring.subject.texture || "",
        linked: game.scenes.get(otherScene).tokens.contents[0].texture.src,
      };
    }, {...ids, otherScene});
    const before = await inspect();
    const paste = async (sheet, field, filename, mimeType) => {
      const selector = `${sheet} file-picker[name="${field}"] input`;
      const input = page.locator(selector);
      await input.focus();
      await dispatchFilePaste(page, {targetSelector: selector, filename, mimeType});
      if (mimeType === "image/gif") await page.getByRole("button", {name: "Still PNG"}).click();
      await expect.poll(() => input.inputValue()).toContain(run.uploadFolder);
      return input.inputValue();
    };
    const placedId = await page.evaluate(async id => {
      const sheet = canvas.scene.tokens.get(id).sheet;
      await sheet.render(true);
      return sheet.id;
    }, ids.tokenId);
    const placed = `[id="${placedId}"]`;
    await page.locator(`${placed} [data-action="tab"][data-tab="appearance"]`).click();
    for (const save of [false, true]) {
      const appId = await page.evaluate(async actorId => {
        const sheet = new CONFIG.Token.prototypeSheetClass({prototype: game.actors.get(actorId).prototypeToken});
        await sheet.render(true);
        return sheet.id;
      }, ids.actorId);
      const sheet = `[id="${appId}"]`;
      await page.locator(`${sheet} [data-action="tab"][data-tab="appearance"]`).click();
      await expect(page.locator(`${sheet} file-picker[name="texture.src"] input`)).toHaveValue(original);
      await page.locator(`${sheet} input[name="ring.enabled"]`).check();
      const subject = await paste(sheet, "ring.subject.texture", "test-animated.gif", "image/gif");
      expect(subject).toMatch(/\.png\?/);
      const prototype = await paste(sheet, "texture.src", "test-video.webm", "video/webm");
      expect(await inspect()).toEqual(before);
      if (save) {
        await page.locator(`${sheet} button[type="submit"]`).click();
        await expect.poll(inspect).toEqual({...before, prototype, subject});
      } else {
        await page.evaluate(id => foundry.applications.instances.get(id).close(), appId);
        expect(await inspect()).toEqual(before);
      }
      await expect(page.locator(sheet)).toHaveCount(0);
    }
    const afterPrototype = await inspect();
    await page.locator(`${placed} input[name="ring.enabled"]`).check();
    const placedSubject = await paste(placed, "ring.subject.texture", "test-token.png", "image/png");
    expect(await inspect()).toEqual(afterPrototype);
    await page.locator(`${placed} button[type="submit"]`).click();
    await expect.poll(inspect).toEqual({...afterPrototype, placedSubject});
  } finally {
    await restoreModuleSettings(page, previous);
    if (otherScene) await page.evaluate(id => game.scenes.get(id)?.delete(), otherScene);
    await cleanupClipboardRun(page, run);
  }
});

test("fills a focused actor prototype token texture field instead of creating canvas media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const actorSheet = await page.evaluate(() => {
      const appId = `clipboard-art-${Date.now()}`;
      const root = document.createElement("div");
      root.dataset.appid = appId;
      root.innerHTML = `
        <form>
          <file-picker name="prototypeToken.texture.src">
            <input type="text" value="icons/svg/mystery-man.svg">
          </file-picker>
          <video data-edit="prototypeToken.texture.src" src=""></video>
        </form>
      `;
      document.body.append(root);

      ui.windows[appId] = {
        appId,
        document: {
          id: appId,
          documentName: "Actor",
        },
        close: () => {
          root.remove();
          delete ui.windows[appId];
        },
      };

      return {
        appId,
        fieldSelector: `[data-appid="${appId}"] file-picker[name="prototypeToken.texture.src"] input`,
        pickerSelector: `[data-appid="${appId}"] file-picker[name="prototypeToken.texture.src"]`,
      };
    });

    const selector = actorSheet.fieldSelector;
    await page.locator(selector).focus();
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: selector,
      filename: "test-video.webm",
      mimeType: "video/webm",
    });

    await expect.poll(async () => page.locator(selector).inputValue()).toContain(run.uploadFolder);
    await expect.poll(async () => {
      return page.evaluate(selector => {
        const picker = document.querySelector(selector);
        return picker?.value || "";
      }, actorSheet.pickerSelector);
    }).toContain(run.uploadFolder);
    await expect.poll(async () => {
      return page.evaluate(appId => {
        const preview = document.querySelector(`[data-appid="${appId}"] [data-edit="prototypeToken.texture.src"]`);
        return preview?.getAttribute?.("src") || preview?.src || "";
      }, actorSheet.appId);
    }).toContain(run.uploadFolder);

    const after = await getStateSnapshot(page);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.notes.length).toBe(before.notes.length);
    expect(after.messages.length).toBe(before.messages.length);
  } finally {
    await page.evaluate(() => {
      for (const app of Object.values(ui.windows)) {
        if (app?.document?.documentName !== "Actor") continue;
        if (!String(app.appId || "").startsWith("clipboard-art-")) continue;
        app.close?.();
      }
    }).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});

test("SC01 SC02 SC03 FILE03 keeps the Scene overlay and another Level's foreground separate", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  let sceneId;
  try {
    sceneId = await page.evaluate(async name => {
      const scene = await foundry.documents.Scene.create({name, active: false, navigation: false});
      return scene.id;
    }, run.prefix);
    const levelId = await page.evaluate(async id => {
      const [level] = await game.scenes.get(id).createEmbeddedDocuments("Level", [{
        name: "Upper", elevation: {bottom: 100, top: 120},
      }]);
      return level.id;
    }, sceneId);
    const inspect = () => page.evaluate(({sceneId, levelId}) => {
      const scene = game.scenes.get(sceneId);
      return {
        thumb: scene.thumb,
        background: scene.initialLevel.background?.src,
        overlay: scene.initialLevel.fog?.src,
        foreground: scene.levels.get(levelId).foreground?.src,
        secondBackground: scene.levels.get(levelId).background?.src,
      };
    }, {sceneId, levelId});
    let before = await inspect();
    for (const name of ["background.src", "fog.overlay", "foreground.src"]) {
      const sheetId = await page.evaluate(async ({sceneId, levelId, name}) => {
        const scene = game.scenes.get(sceneId);
        const sheet = name === "foreground.src" ? scene.levels.get(levelId).sheet : scene.sheet;
        await sheet.render(true);
        return sheet.id;
      }, {sceneId, levelId, name});
      const sheet = `[id="${sheetId}"]`;
      if (name === "fog.overlay") await page.locator(`${sheet} [data-action="tab"][data-tab="visibility"]`).click();
      const selector = `${sheet} file-picker[name="${name}"] input`;
      await page.locator(selector).focus();
      await dispatchFilePaste(page, {targetSelector: selector, filename: "test-token.png", mimeType: "image/png"});
      await expect.poll(() => page.locator(selector).inputValue()).toContain(run.uploadFolder);
      const staged = await page.locator(selector).inputValue();
      expect(await inspect()).toEqual(before);
      if (name === "background.src") {
        await page.evaluate(id => game.scenes.get(id).sheet.close(), sceneId);
      } else {
        await page.locator(`${sheet} button[type="submit"]`).click();
        before = {...before, [name === "fog.overlay" ? "overlay" : "foreground"]: staged};
      }
      await expect(page.locator(sheet)).toHaveCount(0);
      await expect.poll(inspect).toEqual(before);
    }
  } finally {
    if (sceneId) await page.evaluate(id => game.scenes.get(id)?.delete(), sceneId);
    await cleanupClipboardRun(page, run);
  }
});

test("SC08 FILE07 previews a Tile video, cancels and saves without replacing the selected Tile", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  const tiles = [];
  try {
    for (const index of [5, 6]) {
      const mouse = await getSafeCanvasPoint(page, index);
      tiles.push(await createTile(page, {textureSrc: getFixtureUrl("test-token.png"), ...mouse}));
    }
    const [selected, target] = tiles;
    await controlPlaceable(page, "Tile", selected.id);
    for (const save of [false, true]) {
      const id = await page.evaluate(async tileId => {
        const sheet = canvas.scene.tiles.get(tileId).sheet;
        await sheet.render(true);
        return sheet.id;
      }, target.id);
      const sheet = `[id="${id}"]`;
      await page.locator(`${sheet} [data-action="tab"][data-tab="appearance"]`).click();
      const selector = `${sheet} file-picker[name="texture.src"] input`;
      const field = page.locator(selector);
      await expect(field).toHaveValue(target.textureSrc);
      await field.focus();
      await dispatchFilePaste(page, {targetSelector: selector, filename: "test-video.webm", mimeType: "video/webm"});
      await expect.poll(() => field.inputValue()).toContain(run.uploadFolder);
      const path = await field.inputValue();
      expect((await getTileDocument(page, target.id)).textureSrc).toBe(target.textureSrc);
      if (save) await page.locator(`${sheet} button[type="submit"]`).click();
      else await page.evaluate(id => canvas.scene.tiles.get(id).sheet.close(), target.id);
      await expect(page.locator(sheet)).toHaveCount(0);
      await expect.poll(() => getTileDocument(page, target.id)).toMatchObject({...target, textureSrc: save ? path : target.textureSrc});
      expect(await getTileDocument(page, selected.id)).toMatchObject(selected);
    }
  } finally {
    await page.evaluate(ids => canvas.scene.deleteEmbeddedDocuments("Tile", ids), tiles.map(tile => tile.id));
    await cleanupClipboardRun(page, run);
  }
});

test("ignores unsupported editable texture fields instead of creating canvas media", async ({foundryPage: page}, testInfo) => {
  const run = await beginClipboardRun(page, testInfo);
  try {
    const tileConfig = await page.evaluate(() => {
      const appId = `clipboard-art-${Date.now()}`;
      const root = document.createElement("div");
      root.dataset.appid = appId;
      root.innerHTML = `
        <form>
          <input type="text" name="texture.src" value="tiles/original.png">
        </form>
      `;
      document.body.append(root);

      ui.windows[appId] = {
        appId,
        object: {
          id: appId,
          documentName: "Tile",
        },
        close: () => {
          root.remove();
          delete ui.windows[appId];
        },
      };

      return {
        appId,
        fieldSelector: `[data-appid="${appId}"] input[name="texture.src"]`,
      };
    });

    const selector = tileConfig.fieldSelector;
    await page.locator(selector).focus();
    const before = await getStateSnapshot(page);

    await dispatchFilePaste(page, {
      targetSelector: selector,
      filename: "test-token.png",
      mimeType: "image/png",
    });

    await page.waitForTimeout(300);
    await expect(page.locator(selector)).toHaveValue("tiles/original.png");

    const after = await getStateSnapshot(page);
    expect(after.tokens.length).toBe(before.tokens.length);
    expect(after.tiles.length).toBe(before.tiles.length);
    expect(after.notes.length).toBe(before.notes.length);
  } finally {
    await page.evaluate(() => {
      for (const app of Object.values(ui.windows)) {
        if (app?.object?.documentName !== "Tile") continue;
        if (!String(app.appId || "").startsWith("clipboard-art-")) continue;
        app.close?.();
      }
    }).catch(() => {});
    await cleanupClipboardRun(page, run);
  }
});
