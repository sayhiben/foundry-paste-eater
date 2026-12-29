"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const manifest = require("../module.json");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const files = new Set([
  "module.json", "foundry-paste-eater.js", "foundry-paste-eater.css",
  "README.md", "CHANGELOG.md", "LICENSE.md", "TESTING.md",
]);

// Include the reviewed guides and their images. Keep local HTML, captures and test data out.
const tracked = execFileSync("git", ["ls-files", "-z", "--", "docs", "templates"], {
  cwd: root, encoding: "utf8",
});
for (const file of tracked.split("\0")) {
  if (/^docs\/(?:[^/]+\.md|(?:screenshots|review)\/[^/]+\.png)$/.test(file) ||
      /^templates\/.+\.hbs$/.test(file)) files.add(file);
}

// Keep guides usable offline. Developer references open the source for this exact release.
function packageGuide(file, text) {
  return text.replace(/\]\(([^)\s]+)\)/g, (match, href) => {
    if (/^(?:#|\/|[a-z][a-z0-9+.-]*:)/i.test(href)) return match;
    const [relative, fragment] = href.split("#");
    const target = path.posix.join(path.posix.dirname(file), relative);
    if (files.has(target) || target.startsWith("docs/")) return match;
    const suffix = fragment ? "#" + fragment : "";
    return "](" + manifest.url + "/blob/" + manifest.version + "/" + target + suffix + ")";
  });
}

if (fs.existsSync(dist) && fs.lstatSync(dist).isSymbolicLink()) throw new Error("Refusing to replace a linked dist directory.");
fs.rmSync(dist, {recursive: true, force: true});
for (const file of files) {
  const source = path.join(root, file);
  const output = path.join(dist, file);
  fs.mkdirSync(path.dirname(output), {recursive: true});
  if (file.endsWith(".md")) fs.writeFileSync(output, packageGuide(file, fs.readFileSync(source, "utf8")));
  else fs.copyFileSync(source, output);
}
