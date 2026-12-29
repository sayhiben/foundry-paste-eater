"use strict";

const {execFileSync} = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

// Use Git's spelling even on case-insensitive disks. Include new guides before staging.
const packaged = process.argv.includes("--dist");
const root = path.resolve(__dirname, "..", packaged ? "dist" : ".");
const files = packaged
  ? fs.readdirSync(root, {recursive: true}).map(file => file.replaceAll("\\", "/"))
  : execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: root, encoding: "utf8",
  }).split("\0").filter(file => file && fs.existsSync(path.join(root, file)));
const paths = new Set(files);
const guides = new Map();
for (const file of files) {
  for (let dir = path.posix.dirname(file); !paths.has(dir); dir = path.posix.dirname(dir)) {
    paths.add(dir);
  }
  if (!file.endsWith(".md")) continue;
  const text = fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n")
    .replace(/^ *```[^\n]*\n[\s\S]*?^ *``` *$/gm, "");
  const anchors = new Set();
  for (const [, title] of text.matchAll(/^#{1,6} +(.+)$/gm)) {
    const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, "").replaceAll(" ", "-");
    let anchor = slug;
    for (let n = 1; anchors.has(anchor); n++) anchor = `${slug}-${n}`;
    anchors.add(anchor);
  }
  guides.set(file, {text, anchors});
}

const errors = [];
let links = 0;
let skills = 0;
for (const [file, {text}] of guides) {
  // Only the simple inline links and images used in these guides. No network requests.
  const targets = new Set();
  for (const [, href] of text.matchAll(/\[[^\]\n]*\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
    let relative, fragment;
    try {
      [relative, fragment] = href.split("#", 2).map(decodeURIComponent);
    } catch {
      errors.push(`${file} contains a malformed link: ${href}`);
      continue;
    }
    const target = relative ? path.posix.join(path.posix.dirname(file), relative).replace(/\/$/, "") : file;
    targets.add(target);
    links++;
    if (!paths.has(target)) errors.push(`${file} links to a missing or miscapitalized path: ${href}`);
    else if (fragment && guides.has(target) && !guides.get(target).anchors.has(fragment)) {
      errors.push(`${file} links to a missing heading: ${href}`);
    }
  }

  const skill = file.match(/^\.(agents|claude)\/skills\/([^/]+)\/SKILL\.md$/);
  if (!skill) continue;
  skills++;
  const [, client, name] = skill;
  const header = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1] || "";
  if (header.match(/^name: +(.+)$/m)?.[1] !== name || !/^description: +\S/m.test(header)) {
    errors.push(`${file} needs a matching skill name and a description.`);
  }
  if (client === "agents" && !guides.has(`.claude/skills/${name}/SKILL.md`)) {
    errors.push(`${file} needs a matching Claude entry.`);
  }
  if (client === "claude" && !targets.has(`.agents/skills/${name}/SKILL.md`)) {
    errors.push(`${file} must link to its shared procedure under .agents/skills/.`);
  }
}

if (!guides.size) errors.push("No Markdown guides found.");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked ${guides.size} Markdown files, ${links} local links and ${skills} skill entries.`);
}
