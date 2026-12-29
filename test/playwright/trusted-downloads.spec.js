const {test, expect} = require("@playwright/test");
const {beginClipboardRun, cleanupClipboardRun, closeOwnedContext, createAuthenticatedPage, focusChatInput,
  restoreCorePermissions, restoreModuleSettings, setCorePermissions, setModuleSettings} = require("./helpers/foundry");

// Use the real service and bind each request to a separate test browser context.
// Only this fixture knows which context represents which synthetic principal.
// No Foundry cookies, tokens or other request headers cross into the service.
test("ADM10 CH01 CH03 Player sends one restricted CSV to GMs and the host denies a bystander", async ({browser}, testInfo) => {
  const {createAuthority} = require("../../host/authority.cjs");
  const gm = await createAuthenticatedPage(browser, {
    user: process.env.FOUNDRY_GM_USER || "Clipboard QA 1", password: process.env.FOUNDRY_GM_PASSWORD ?? "",
  });
  const {page} = gm;
  const run = await beginClipboardRun(page, testInfo, {cleanScenePlaceables: false});
  const sessions = [];
  const policy = {mode: "required", bytes: 4096, objects: 1, handouts: ["csv"],
    routes: [{field: "chat", audience: "restricted", source: "vault", bucket: "qa", prefix: "private"}]};
  const origin = new URL(page.url()).origin;
  const data = Buffer.from("name,count\nTorch,2\n");
  const filename = "items-" + Date.now() + ".csv";
  let prior, permissions, mode, host;
  try {
    await focusChatInput(page);
    prior = await setModuleSettings(page, {"enable-chat-upload-button": true, "enable-chat-media": true,
      "minimum-role-chat-media": "PLAYER", "upload-path-organization": "flat", "host-policy": JSON.stringify(policy)});
    permissions = await setCorePermissions(page, {FILES_BROWSE: [1, 2, 3, 4], FILES_UPLOAD: [1, 2, 3, 4]});
    await expect(page.locator(".pe-chat-download:visible")).toHaveCount(1);
    for (const user of ["Clipboard QA 2", "Clipboard QA 3"]) {
      sessions.push(await createAuthenticatedPage(browser, {user, password: ""}, {reuseAuth: false}));
    }
    const [sender, other] = sessions.map(s => s.page);
    mode = await setModuleSettings(sender, {messageMode: "gm"}, {moduleId: "core"});
    await focusChatInput(sender);
    const world = await page.evaluate(() => game.world.id);
    const senderId = await sender.evaluate(() => game.user.id);
    const gms = await page.evaluate(() => game.users.filter(user => user.isGM).map(user => user.id));
    const readers = [...gms, senderId].sort();
    const identities = new WeakMap();
    let uploads = 0, native = 0, revoked = false;
    host = createAuthority({origin, database: ":memory:", authenticate: request => identities.get(request),
      authorize: (person, hint) => person.user === senderId && hint.field === "chat" && {
        verified: true, source: "vault", bucket: "qa", target: "private", download: true, readers, maxBytes: 4096,
      },
      authorizeRead: () => !revoked,
      inspect: bytes => bytes.equals(data) && {type: "text/csv", extension: "csv"},
      quotas: {world: {bytes: 4096, objects: 1, jobs: 1, starts: 2, transfer: 4096, windowMs: 60000}},
    });
    for (const client of [page, sender, other]) {
      const user = await client.evaluate(() => game.user.id);
      const role = gms.includes(user) ? "GM" : "PLAYER";
      await client.route("**/paste-eater/v1/**", async route => {
        const req = route.request();
        const bytes = req.postDataBuffer();
        const headers = req.headers();
        const request = new globalThis.Request(req.url(), {method: req.method(), body: bytes,
          headers: {origin: headers.origin || "", "X-Paste-Eater": headers["x-paste-eater"] || "",
            "Content-Length": String(bytes?.length || 0)}});
        identities.set(request, {user, role, world, backend: "qa"});
        const response = await host.handle(request);
        if (req.url().endsWith("/upload")) uploads++;
        await route.fulfill({status: response.status, headers: Object.fromEntries(response.headers),
          body: Buffer.from(await response.arrayBuffer())});
      });
    }
    sender.on("request", req => {
      if (req.method() === "POST" && new URL(req.url()).pathname === "/upload") native++;
    });
    const choose = async () => {
      const picking = sender.waitForEvent("filechooser");
      await sender.locator(".pe-chat-download:visible").click();
      await (await picking).setFiles({name: filename, mimeType: "text/csv", buffer: data});
    };
    const review = sender.locator("dialog[open]").filter({hasText: "Review download attachment"});
    const storage = sender.locator("dialog[open]").filter({hasText: "Review storage approval"});
    await choose();
    await expect(review).toContainText("text/csv");
    await review.locator('[data-action="no"]').click();
    await expect(review).toHaveCount(0);
    expect(uploads).toBe(0);
    await choose();
    await review.locator('[data-action="yes"]').click();
    await expect(storage).toContainText("qa/private");
    await storage.locator('[data-action="yes"]').click();
    const link = page.locator('a[href*="/paste-eater/v1/files/"]').filter({hasText: filename});
    await expect(link).toHaveCount(1);
    const href = await link.getAttribute("href");
    expect(uploads).toBe(1);
    expect(native).toBe(0);
    const read = client => client.evaluate(async url => {
      const result = await fetch(url);
      return {status: result.status, disposition: result.headers.get("content-disposition"), text: await result.text()};
    }, href);
    for (const client of [page, sender]) {
      expect(await read(client)).toMatchObject({status: 200, disposition: expect.stringContaining("attachment"), text: data.toString()});
    }
    await expect(other.locator("a").filter({hasText: filename})).toHaveCount(0);
    expect((await read(other)).status).toBe(403);
    revoked = true;
    expect((await read(page)).status).toBe(403);
  } finally {
    if (mode) await restoreModuleSettings(sessions[0].page, mode, {moduleId: "core"});
    for (const session of sessions) await closeOwnedContext(session.context);
    if (permissions) await restoreCorePermissions(page, permissions);
    if (prior) await restoreModuleSettings(page, prior);
    await page.evaluate(async name => {
      for (const message of game.messages.filter(m => m.content.includes(name) && m.content.includes("/paste-eater/v1/files/"))) {
        await message.delete();
      }
    }, filename);
    await cleanupClipboardRun(page, run);
    await closeOwnedContext(gm.context);
    host?.close();
  }
});
