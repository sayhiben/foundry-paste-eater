const path = require("path");

function getPlaywrightBrowserName() {
  return process.env.PW_BROWSER || "chromium";
}

function getPlaywrightHeadless() {
  const defaultHeadless = process.env.CI ? true : false;
  if (process.env.PW_HEADLESS === "true") return true;
  if (process.env.PW_HEADLESS === "false") return false;
  return defaultHeadless;
}

function getPlaywrightChromiumHeadlessArgs(browserName = getPlaywrightBrowserName(), headless = getPlaywrightHeadless()) {
  if (!(headless && browserName === "chromium")) return [];

  // Foundry 14's persistent software-rendering warning can cover sheet tabs.
  if (process.platform === "win32" && process.env.PW_CHROMIUM_CHANNEL === "chrome") {
    return ["--use-angle=d3d11", "--enable-webgl", "--ignore-gpu-blocklist"];
  }

  return [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
  ];
}

function getPlaywrightChromiumChannel(browserName = getPlaywrightBrowserName(), headless = getPlaywrightHeadless()) {
  if (browserName !== "chromium") return undefined;
  return process.env.PW_CHROMIUM_CHANNEL || (headless ? "chromium" : undefined);
}

function getPlaywrightLaunchOptions(browserName = getPlaywrightBrowserName(), headless = getPlaywrightHeadless()) {
  const args = getPlaywrightChromiumHeadlessArgs(browserName, headless);
  return args.length ? {args} : {};
}

function getDefaultFoundryStorageStatePath() {
  return path.resolve(__dirname, "..", ".auth", "default-user.json");
}

module.exports = {
  getDefaultFoundryStorageStatePath,
  getPlaywrightBrowserName,
  getPlaywrightChromiumChannel,
  getPlaywrightHeadless,
  getPlaywrightLaunchOptions,
};
