"use strict";

// Developer diagnostic. It never reads the system clipboard or contacts a provider.
// This runs the checkout's extractors in an isolated page. It is not a Foundry login.
const {chromium, firefox, webkit, devices} = require("playwright");
const {buildSync} = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const profiles = {
  chromium: [chromium],
  chrome: [chromium, "chrome"],
  msedge: [chromium, "msedge"],
  firefox: [firefox],
  webkit: [webkit],
  "android-emulated": [chromium, undefined, "Pixel 7"],
  "iphone-emulated": [webkit, undefined, "iPhone 15"],
  "ipad-emulated": [webkit, undefined, "iPad (gen 7)"],
};

const bundle = buildSync({
  stdin: {
    contents: 'module.exports = {...require("./src/clipboard"), ...require("./src/storage/remote-url")};',
    resolveDir: root,
  },
  bundle: true,
  format: "iife",
  globalName: "pasteProbe",
  write: false,
}).outputFiles[0].text;

async function inspectClient() {
  const pe = window.pasteProbe;
  const fixtures = [
    ["screenshot.png", "image/png"],
    ["photo.heic", "image/heic"],
    ["texture.ktx2", "image/ktx2"],
    ["clip.webm", "video/webm"],
    ["voice.webm", "audio/webm"],
    ["song.m3u8", "audio/x-mpegurl"],
    ["sheet.pdf", "application/pdf"],
    ["table.csv", "text/csv"],
    ["asset.bin", "application/octet-stream"],
    ["unknown.webm", ""],
  ];
  const classification = {};
  let constructorDelivered = 0;
  for (const [name, type] of fixtures) {
    // Dummy bytes exercise recognition only, never actual media decoding.
    const transfer = new DataTransfer();
    transfer.items.add(new File(["fixture"], name, {type}));
    const event = new ClipboardEvent("paste", {clipboardData: transfer, cancelable: true, bubbles: true});
    if (event.clipboardData?.files.length === 1) constructorDelivered++;
    else Object.defineProperty(event, "clipboardData", {value: transfer});
    if (event.clipboardData.files.length !== 1) throw Error("Test clipboard lost the file");
    const data = event.clipboardData;
    classification[name] = [
      pe._clipboardExtractPdfInputFromDataTransfer(data) && "pdf",
      pe._clipboardExtractAudioInputFromDataTransfer(data) && "audio",
      pe._clipboardExtractImageInputFromDataTransfer(data) && "visual",
    ].filter(Boolean);
  }
  const responses = {};
  for (const id of ["article", "photo", "misleading.png", "missing.png"]) {
    try {
      const file = await pe._clipboardFetchImageUrl(location.origin + "/" + id);
      const bitmap = await createImageBitmap(file).catch(() => null);
      responses[id] = {type: file.type, decoded: !!bitmap};
      bitmap?.close();
    } catch {
      responses[id] = {rejected: true};
    }
  }

  // ADM03 feasibility sample only. This is deliberately separate from the module.
  const src = document.createElement("canvas");
  src.width = 1800;
  src.height = 1620;
  const ctx = src.getContext("2d");
  const pixels = ctx.createImageData(src.width, src.height);
  let n = 1234;
  for (let i = 0; i < pixels.data.length; i += 4) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    pixels.data[i] = n >>> 24;
    pixels.data[i + 1] = (n >>> 16) & 255;
    pixels.data[i + 2] = (n >>> 8) & 255;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.clearRect(0, 0, 96, 96);
  function encode(canvas, kind, quality) {
    return new Promise((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error("Encoding unavailable"))), kind, quality)
    );
  }
  const raw = await encode(src, "image/png");
  const out = document.createElement("canvas");
  out.width = 512;
  out.height = Math.round((src.height * out.width) / src.width);
  const resize = out.getContext("2d");
  resize.imageSmoothingQuality = "high";
  resize.drawImage(src, 0, 0, out.width, out.height);
  const optimized = await encode(out, "image/webp", 0.86);
  const check = await createImageBitmap(optimized);
  resize.clearRect(0, 0, out.width, out.height);
  resize.drawImage(check, 0, 0);
  const avatar = {
    input: raw.size,
    output: optimized.size,
    actualType: optimized.type,
    width: check.width,
    height: check.height,
    alpha: resize.getImageData(2, 2, 1, 1).data[3],
    fits: optimized.size <= 256 * 1024,
  };
  check.close();
  return {constructorDelivered, total: fixtures.length, classification, responses, avatar};
}

async function probe(name) {
  if (!Object.hasOwn(profiles, name)) throw Error("Unknown profile " + name);
  const [engine, channel, device] = profiles[name];
  const browser = await engine.launch({headless: true, channel});
  try {
    if (device && !devices[device]) throw Error("Missing device profile " + device);
    const page = await browser.newPage(device ? devices[device] : {});
    page.on("pageerror", (error) => console.error(name, error.message));
    const local = "https://paste-fixtures.invalid";
    await page.route(local + "/**", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== local) return route.abort();
      if (url.pathname === "/photo")
        return route.fulfill({
          body: fs.readFileSync(path.join(root, "test/assets/test-token.png")),
          contentType: "image/png",
        });
      if (url.pathname === "/missing.png") return route.fulfill({status: 404, body: "missing"});
      return route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><meta property="og:title" content="Fixture article"><title>Article</title>',
      });
    });
    await page.goto(local);
    // Only the module's imports need these names. The browser probe never uses
    // Foundry storage, document classes or game settings. Audio uses PE's fallback set.
    await page.evaluate(() => {
      window.foundry = {
        applications: {apps: {FilePicker: {}}},
        helpers: {interaction: {}},
        appv1: {api: {FormApplication: class {}}},
      };
    });
    await page.addScriptTag({content: bundle});
    const observations = await page.evaluate(inspectClient);
    console.log(
      JSON.stringify({profile: name, engine: engine.name(), version: browser.version(), device, ...observations})
    );
  } finally {
    await browser.close();
  }
}

async function main() {
  const chosen = process.argv.slice(2);
  for (const name of chosen.length ? chosen : ["chromium"]) {
    try {
      await probe(name);
    } catch (error) {
      console.error(name, error.message);
      process.exitCode = 1;
    }
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
