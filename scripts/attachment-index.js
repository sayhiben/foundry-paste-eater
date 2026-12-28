"use strict";

const issueBase = "https://github.com/sayhiben/foundry-paste-eater/issues/";
const header = "| ID | Input or representation | Example targets | Proposed default | Verify | Issues |";
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const inline = (text) =>
  escapeHtml(text)
    .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

function parseAttachments(markdown, surfaces) {
  const references = new Set();
  for (const [, n, url] of markdown.matchAll(/^\[(\d+)\]: (\S+)\s*$/gm)) {
    if (references.has(n) || url !== issueBase + n) throw new Error("Invalid attachment issue reference #" + n);
    references.add(n);
  }

  const rows = [],
    seen = new Set();
  let section,
    inTable = false;
  const lines = markdown.split(/\r?\n/);
  for (const [idx, line] of lines.entries()) {
    function check(valid, field) {
      if (!valid) throw new Error(`docs/attachments.md line ${idx + 1}: check ${field}`);
    }
    if (line.startsWith("## ")) section = line.slice(3).trim();
    if (!line.trim()) inTable = false;
    if (line.startsWith("| ID |")) {
      check(section && line.trimEnd() === header, "section and table header");
      check(/^(\| --- ){6}\|\s*$/.test(lines[idx + 1]), "six-column separator");
      check(/^\| (URL|FILE|ADM)\d/.test(lines[idx + 2]), "at least one attachment row");
      inTable = true;
      continue;
    }
    if (inTable && lines[idx - 1]?.trimEnd() === header) continue;
    if (!inTable && !/^\|\s*(URL|FILE|ADM)\d/.test(line)) continue;
    check(inTable && /^\| .* \|\s*$/.test(line), "attachment table row");
    const cells = line
      .trim()
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());
    check(cells.length === 6 && cells.every(Boolean), "six non-empty columns");
    const [id, input, targetCell, proposal, test, issueCell] = cells;
    check(/^(URL|FILE|ADM)(?!00)\d{2}$/.test(id) && !seen.has(id), "unique ID " + id);
    seen.add(id);
    const targets = targetCell.split(/\s+/);
    check(
      new Set(targets).size === targets.length &&
        targets.every((t) => /^[A-Z]{2}\d{2}$/.test(t) && surfaces.has(t)),
      "target IDs for " + id
    );
    const issues = Array.from(issueCell.matchAll(/\[#(\d+)\]\[\1\]/g), (m) => m[1]);
    check(
      issues.length &&
        new Set(issues).size === issues.length &&
        issues.every((n) => references.has(n)) &&
        issueCell === issues.map((n) => `[#${n}][${n}]`).join(" "),
      "issue links for " + id
    );
    rows.push({ id, input, targets, proposal, test, issues, section });
  }
  if (!rows.length) throw new Error("No attachment inventory rows found.");
  return rows;
}

function client() {
  const el = (id) => document.getElementById(id);
  const search = el("search"),
    target = el("target"),
    issue = el("issue");
  const entries = Array.from(document.querySelectorAll(".entry"));
  const buttons = document.querySelectorAll("[data-section]");
  const normalize = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  for (const row of entries)
    row.terms = normalize(row.textContent + " " + row.closest(".group").querySelector("h2").textContent);
  let section = "";

  function apply() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    const counts = new Map();
    let shown = 0,
      total = 0;
    for (const row of entries) {
      const issues = row.dataset.issues.split(" ");
      const matches =
        (!target.value || row.dataset.targets.split(" ").includes(target.value)) &&
        (!issue.value || issues.includes(issue.value)) &&
        words.every((w) => (/^#\d+$/.test(w) ? issues.includes(w.slice(1)) : row.terms.includes(w)));
      const key = row.dataset.group;
      if (matches) {
        counts.set(key, (counts.get(key) || 0) + 1);
        total++;
      }
      row.hidden = !matches || Boolean(section && section !== key);
      if (!row.hidden) shown++;
    }
    for (const group of document.querySelectorAll(".group"))
      group.hidden = !group.querySelector(".entry:not([hidden])");
    for (const button of buttons) {
      const key = button.dataset.section;
      button.setAttribute("aria-pressed", String(section === key));
      button.querySelector("b").textContent = key ? counts.get(key) || 0 : total;
    }
    el("count").textContent = shown + " of " + entries.length + " cases";
    el("empty").hidden = shown !== 0;
    el("reset").disabled = !section && !words.length && !target.value && !issue.value;
  }
  function reset() {
    el("filters").reset();
    section = "";
    apply();
  }
  function reveal() {
    const row = el(location.hash.slice(1));
    if (!row?.classList.contains("entry")) return;
    if (row.hidden) reset();
    row.scrollIntoView({ block: "center" });
  }
  for (const button of buttons)
    button.addEventListener("click", () => {
      section = button.dataset.section;
      apply();
      window.scrollTo(0, 0);
    });
  el("filters").addEventListener("input", apply);
  el("filters").addEventListener("change", apply);
  el("filters").addEventListener("submit", (event) => event.preventDefault());
  el("reset").addEventListener("click", () => {
    reset();
    search.focus();
  });
  el("print").addEventListener("click", () => window.print());
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.target.matches("input,select")
    ) {
      event.preventDefault();
      search.select();
      search.focus();
    }
  });
  window.addEventListener("hashchange", reveal);
  apply();
  reveal();
}

function renderAttachments(markdown, targets, css) {
  const surfaces = new Map(targets.map((t) => [t.id, t.surface]));
  const rows = parseAttachments(markdown, surfaces);
  const groups = [...new Set(rows.map((r) => r.section))].map((name, i) => ({
    key: i + 1,
    name,
    rows: rows.filter((r) => r.section === name),
  }));
  const ids = [...new Set(rows.flatMap((r) => r.targets))].sort();
  const issues = [...new Set(rows.flatMap((r) => r.issues))].sort((a, b) => a - b);
  const button = ({ key, name, rows }) =>
    `<button type="button" data-section="${key}" aria-pressed="${!key}"><span>${escapeHtml(name)}</span><b>${rows.length}</b></button>`;
  const card = (row, key) => `
    <article class="entry" id="${row.id}" data-group="${key}" data-targets="${row.targets.join(" ")}" data-issues="${row.issues.join(" ")}">
      <header><a class="id" href="#${row.id}">${row.id}</a><h3>${inline(row.input)}</h3></header>
      <div class="comparison">
        <section class="proposed"><h4>Proposed default</h4><p>${inline(row.proposal)}</p></section>
        <section><h4>Verify</h4><p>${inline(row.test)}</p></section>
      </div>
      <footer>
        <div class="links"><strong>Targets</strong>${row.targets.map((t) => `<a href="./paste-targets.html#${t}"><code>${t}</code> ${inline(surfaces.get(t))}</a>`).join(" ")}</div>
        <div class="links"><strong>Issues</strong>${row.issues.map((n) => `<a class="issue" target="_blank" rel="noopener noreferrer" href="${issueBase}${n}">#${n}</a>`).join(" ")}</div>
      </footer>
    </article>`;

  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Paste Eater · Attachment index</title>
<style>${css}
.fieldrow{grid-template-columns:minmax(0,1.55fr) minmax(0,1.15fr) minmax(122px,.55fr)}
.comparison{grid-template-columns:1.1fr 1fr}.proposed h4{color:var(--teal)}
.links a{max-width:100%;text-decoration:none}.links a:hover{text-decoration:underline}
.links a:not(.issue){padding:4px 7px;background:#f0f5f3;border-radius:5px}
.links code{padding:0;background:none;font-weight:600}.aside-note a{color:#c3f3d5}
@media(max-width:900px){.fieldrow{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.search{grid-column:1/-1}}
@media(max-width:560px){.comparison{display:block}}
</style></head><body>
<a class="skip" href="#search">Skip to search</a>
<div class="frame">
<aside><div class="brand">Paste Eater</div><p class="subtitle">Foundry VTT · Offline inventory</p>
  <nav aria-label="Case categories"><h2>Categories</h2><div class="buttons">
    ${button({ key: "", name: "All cases", rows })}${groups.map(button).join("")}
  </div></nav>
  <p class="aside-note"><a href="./paste-targets.html">Browse all paste targets</a><br>Issue links open GitHub</p>
</aside>
<main>
  <div class="intro"><div><p class="overline">Foundry VTT &nbsp; / &nbsp; Paste Eater</p>
    <h1>Attachment index</h1></div><button id="print" type="button">Print results</button></div>
  <p class="lede">Compare ${rows.length} cases across ${ids.length} example targets and ${issues.length} issues. Each card describes a proposal and a way to test it. <a href="./paste-targets.html">Browse all targets</a> for current support.</p>
  <form id="filters" class="fieldrow" role="search">
    <label class="search">Search<input id="search" type="search" autocomplete="off" aria-keyshortcuts="/" placeholder="Format, site, case ID or #issue"></label>
    <label>Example target<select id="target"><option value="">All targets</option>${ids.map((t) => `<option value="${t}">${t} · ${escapeHtml(surfaces.get(t))}</option>`).join("")}</select></label>
    <label>Issue<select id="issue"><option value="">All issues</option>${issues.map((n) => `<option value="${n}">#${n}</option>`).join("")}</select></label>
  </form>
  <div class="summary"><h2>Attachment cases</h2><div><span id="count" role="status">${rows.length} cases</span><button id="reset" type="button">Clear filters</button></div></div>
  <p id="empty" hidden>No cases match these filters. Try a broader search or clear the filters.</p>
  ${groups.map((g) => `<section class="group"><h2>${escapeHtml(g.name)}</h2>${g.rows.map((r) => card(r, g.key)).join("")}</section>`).join("\n")}
</main></div>
<script>(${client.toString()})()</script></body></html>\n`;
  return { html, rows };
}

module.exports = { renderAttachments };
