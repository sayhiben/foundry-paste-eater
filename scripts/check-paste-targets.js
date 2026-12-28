"use strict";

// The Markdown inventory is the only data source. Run with --html to also build the offline view.
const fs = require("node:fs");
const path = require("node:path");
const issueBase = "https://github.com/sayhiben/foundry-paste-eater/issues/";
const media = {
  T: "Text",
  I: "Image",
  V: "Video",
  A: "Audio",
  P: "PDF",
  R: "Reference",
  F: "Special file",
  "*": "Protected",
};
const evidence = { L: "Live surface", S: "Source or docs", X: "Conditional or unavailable" };
const support = { Yes: "Supported", Some: "Partial", No: "No handler", Guard: "Preserve native" };
const clean = (str) =>
  str
    .replace(/\[([^\]]+)\](?:\[[^\]]*\]|\([^)]+\))/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/<br\s*\/?>/gi, " ")
    .trim();
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
const inline = (value) => esc(clean(value)).replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");

function parse(md) {
  const rows = [],
    ids = new Set();
  let section = "",
    inTable = false;
  const references = new Map();
  for (const [, number, url] of md.matchAll(/^\[(\d+)\]: (\S+)\s*$/gm)) {
    if (references.has(number) || url !== issueBase + number)
      throw new Error("Invalid issue reference #" + number);
    references.set(number, url);
  }
  for (const [idx, line] of md.split(/\r?\n/).entries()) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      section = clean(heading[1]).replace(/\x60/g, "");
      continue;
    }
    if (line.startsWith("| ID |")) {
      inTable = true;
      continue;
    }
    if (!line.trim()) inTable = false;
    if (line.startsWith("| ---")) continue;
    if (!inTable && !/^\|\s*[A-Z]{2}\d{2}\s*\|/.test(line)) continue;
    if (!inTable || !/^\| [A-Z]{2}\d{2} \|.*\|$/.test(line))
      throw new Error("Invalid target row or table header at line " + (idx + 1));
    const cells = line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((s) => s.trim());
    const [id, surface, core, pe, proposal, test, issueCell] = cells;
    function requireCell(ok, field) {
      if (!ok) throw new Error("docs/paste-targets.md line " + (idx + 1) + " " + id + ": check " + field);
    }
    requireCell(section && cells.length === 7 && surface && test, "section and seven columns");
    requireCell(!ids.has(id), "duplicate ID");
    ids.add(id);
    const native = clean(core).match(/^([LSX])\s+(.+)$/);
    const status = clean(pe).match(/^(Yes|Some|No|Guard)\s+(.+)$/);
    const action = proposal.match(/^(\*|[TIVAPRF](?:\s*,\s*[TIVAPRF])*)\s+[–—-]\s+(.+)$/);
    requireCell(native, "core evidence");
    requireCell(status, "Paste Eater status");
    requireCell(action, "media and proposal");
    const issues = [...new Set(Array.from(issueCell.matchAll(/#(\d+)\b/g), (m) => m[1]))];
    const kinds = action[1].split(",").map((k) => k.trim());
    requireCell(kinds.length === new Set(kinds).size, "repeated input kind");
    requireCell(
      issues.length &&
        issues.every((n) => references.has(n)) &&
        issueCell === issues.map((n) => "[#" + n + "][" + n + "]").join(" "),
      "GitHub issue links"
    );
    rows.push({
      id,
      section,
      surface,
      evidence: native[1],
      core: native[2],
      support: status[1],
      pe: status[2],
      kinds,
      proposal: action[2],
      test,
      issues,
    });
  }
  if (!rows.length) throw new Error("No target rows found. Check docs/paste-targets.md.");
  for (const number of references.keys()) {
    if (!rows.some((row) => row.issues.includes(number))) throw new Error("No target linked to issue #" + number);
  }
  return rows;
}

function client() {
  const byId = (id) => document.getElementById(id);
  const all = (sel) => Array.from(document.querySelectorAll(sel));
  const search = byId("search"),
    type = byId("type"),
    status = byId("status"),
    source = byId("source");
  const buttons = all("[data-section]"),
    categories = all(".group"),
    items = all(".entry");
  const normalize = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  let category = "";
  for (const item of items) item.terms = normalize(item.textContent + " " + item.dataset.title);
  function apply() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const counts = new Map();
    let n = 0,
      total = 0;
    const picked = type.querySelector("input:checked").value;
    for (const item of items) {
      const d = item.dataset;
      const matches =
        (!picked || d.media === "*" || d.media.includes(picked)) &&
        (!status.value || d.status === status.value) &&
        (!source.value || d.source === source.value) &&
        words.every((w) => (/^#\d+$/.test(w) ? d.issues.split(",").includes(w.slice(1)) : item.terms.includes(w)));
      if (matches) {
        total++;
        counts.set(d.group, (counts.get(d.group) || 0) + 1);
      }
      item.hidden = !(matches && (!category || d.group === category));
      if (!item.hidden) n++;
    }
    for (const block of categories) block.hidden = !block.querySelector(".entry:not([hidden])");
    for (const button of buttons) {
      const key = button.dataset.section;
      button.setAttribute("aria-pressed", String(category === key));
      button.querySelector("b").textContent = key ? counts.get(key) || 0 : total;
    }
    byId("count").textContent = n + " of " + items.length + " targets";
    byId("empty").hidden = n !== 0;
    byId("heading").textContent = category
      ? buttons.find((b) => b.dataset.section === category).querySelector("span").textContent
      : "All surfaces";
    byId("reset").disabled = !category && !words.length && !picked && !source.value && !status.value;
  }
  function reset() {
    category = "";
    byId("filters").reset();
    apply();
  }
  function revealTarget() {
    const id = location.hash.slice(1);
    if (!/^[A-Z]{2}\d{2}$/.test(id) || !byId(id)) return;
    const row = byId(id);
    if (row.hidden) reset();
    row.scrollIntoView({ block: "center" });
  }
  for (const button of buttons)
    button.addEventListener("click", () => {
      category = button.dataset.section;
      apply();
      window.scrollTo(0, 0);
    });
  byId("filters").addEventListener("submit", (e) => e.preventDefault());
  byId("filters").addEventListener("input", apply);
  byId("filters").addEventListener("change", apply);
  for (const el of all("[data-reset]"))
    el.addEventListener("click", () => {
      reset();
      search.focus();
    });
  byId("print").addEventListener("click", () => window.print());
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      e.preventDefault();
      search.focus();
      search.select();
    }
    if (e.key === "Escape" && e.target === search) {
      search.value = "";
      apply();
    }
  });
  window.addEventListener("hashchange", revealTarget);
  apply();
  revealTarget();
}

function render(rows, md) {
  const header = md.match(/\*\*Foundry ([\d.]+) · (.+?) · Paste Eater (.+?) · reviewed (.+?)\*\*/);
  if (!header) throw new Error("Expected Foundry build, system, Paste Eater version and review date.");
  const [, version, system, release, reviewed] = header.map(esc);
  const sections = [...new Set(rows.map((row) => row.section))];
  const totals = new Set(rows.flatMap((r) => r.issues)).size;
  const options = (obj) =>
    Object.entries(obj)
      .map(([value, label]) => '<option value="' + value + '">' + label + "</option>")
      .join("");
  const categoryButton = (key, name, n) =>
    '<button type="button" data-section="' +
    key +
    '" aria-pressed="' +
    !key +
    '"><span>' +
    esc(name) +
    "</span><b>" +
    n +
    "</b></button>";
  const filters = Object.entries({ all: "All inputs", ...media })
    .map(
      ([k, label]) =>
        '<label><input type="radio" name="media" value="' +
        (k === "all" ? "" : k) +
        '" ' +
        (k === "all" ? "checked" : "") +
        "><span>" +
        label +
        "</span></label>"
    )
    .join("");
  const groups = sections.map((s, i) => ({
    key: String(i + 1),
    name: s,
    rows: rows.filter((r) => r.section === s),
  }));
  const makeRows = (group) =>
    group.rows
      .map((r) => {
        const links = r.issues
          .map(
            (n) =>
              '<a class="issue" target="_blank" rel="noreferrer noopener" href="' +
              issueBase +
              n +
              '">#' +
              n +
              "</a>"
          )
          .join(" ");
        const tags = r.kinds.map((k) => "<span>" + media[k] + "</span>").join(" ");
        return `<article class="entry" id="${r.id}" data-group="${group.key}" data-title="${esc(group.name)}" data-media="${r.kinds.join("")}" data-source="${r.evidence}" data-status="${r.support}" data-issues="${r.issues.join(",")}">
        <header><a class="id" href="#${r.id}" aria-label="Jump to ${r.id}">${r.id}</a><h3>${inline(r.surface)}</h3><div class="tags">${tags}</div></header>
        <div class="comparison">
          <section><h4>Foundry <small class="e-${r.evidence}">${evidence[r.evidence]}</small></h4><p>${inline(r.core)}</p></section>
          <section><h4>Paste Eater <small class="s-${r.support}">${support[r.support]}</small></h4><p>${inline(r.pe)}</p></section>
          <section class="action"><h4>Recommended behavior</h4><p>${inline(r.proposal)}</p></section>
        </div>
        <footer><p><strong>Verify</strong> ${inline(r.test)}</p>${links ? '<div class="links" aria-label="GitHub issues">' + links + "</div>" : ""}</footer>
      </article>`;
      })
      .join("\n");
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Paste Eater · Clipboard target index</title>
<style>${css}</style>
</head><body>
<a class="skip" href="#search">Skip to search</a>
<div class="frame">
<aside>
  <div class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round"><rect x="5" y="5" width="22" height="24" rx="4"/><rect x="11" y="2" width="10" height="6" rx="2" fill="#133530"/><path d="M11 16h11m-11 5h7"/></g></svg> Paste Eater</div>
  <p class="subtitle">Foundry VTT · ${version}</p>
  <nav aria-label="Surface categories">
    <h2>Surfaces</h2>
    <div class="buttons">${categoryButton("", "All surfaces", rows.length)}${groups.map((g) => categoryButton(g.key, g.name, g.rows.length)).join("")}</div>
  </nav>
  <p class="aside-note">Offline inventory<br>${reviewed}<br>Open issue links on GitHub</p>
</aside>
<main>
<div class="intro">
  <div><p class="overline">Foundry VTT ${version} &nbsp; / &nbsp; ${reviewed}</p>
  <h1>Clipboard target index</h1></div>
  <button type="button" id="print">Print results</button>
</div>
<p class="lede">Explore ${rows.length} targets across ${groups.length} categories and ${totals} linked issues. Compare Foundry with Paste Eater ${release} or <a href="./attachments.html">start with a link or file type</a>.</p>
<form id="filters">
<div class="fieldrow">
  <label class="search">Search<input type="search" id="search" autocomplete="off" placeholder="Target, field, ID or #issue" aria-keyshortcuts="/"></label>
  <label>Paste Eater<select id="status"><option value="">Any support</option>${options(support)}</select></label>
  <label>Foundry evidence<select id="source"><option value="">Any evidence</option>${options(evidence)}</select></label>
</div>
<fieldset id="type"><legend>Input type</legend>${filters}</fieldset>
</form>
<details><summary>How to read the inventory</summary>
<p><b>Live surface</b> means the surface was inspected in Foundry. The survey used ${system}. Successful pastes require their own tests. <b>Source or docs</b> means evidence comes from implementation or documentation. <b>Conditional or unavailable</b> covers system and module integrations, hidden controls and absent interfaces.</p>
<p>Media filters describe the proposed action. Text includes plain and rich text. Images include animated formats. Direct media URLs follow the media type. Protected targets stay visible across all inputs. <b>Preserve native</b> means Paste Eater should leave the target alone.</p>
<p>Search by ID, field, issue number or phrase. Press <kbd>/</kbd> to search or <kbd>Esc</kbd> to clear the search field. Search terms are combined. Category counts reflect the other filters. Printing includes matching entries only.</p>
</details>
<div class="summary"><h2 id="heading">All surfaces</h2><div><span id="count" role="status">${rows.length} of ${rows.length} targets</span><button id="reset" data-reset type="button">Clear filters</button></div></div>
<div id="empty" hidden><h3>No targets match these filters</h3><button data-reset type="button">Show all targets</button></div>
${groups.map((group) => '<section class="group"><h2>' + esc(group.name) + "</h2>" + makeRows(group) + "</section>").join("\n")}
</main></div>
<script>(${client.toString()})()</script>
</body></html>\n`;
}

const css = `
:root{--ink:#192e2c;--slate:#536864;--rail:#133530;--muted:#d8e2df;--teal:#0c655a;--light:#eaf5f0;font:15px/1.47 "Segoe UI",system-ui,sans-serif;color:var(--ink);background:#f6f7f4}
*{box-sizing:border-box}body,h1,h2,h3,h4,p,fieldset{margin:0}button,input,select{font:inherit;color:inherit}
button,select,summary,label:has(input[type=radio]){cursor:pointer}button{background:white;border:1px solid #c6d4cf;border-radius:7px;padding:7px 12px;font-size:.88rem;font-weight:600}
button:hover:not(:disabled){background:var(--light)}button:disabled{color:#647b76;cursor:default;opacity:.75}
:focus-visible{outline:3px solid #d07723;outline-offset:3px}[hidden]{display:none!important}a{color:var(--teal);text-underline-offset:.18em}.skip{position:absolute;top:-5rem;padding:.5rem;z-index:4;background:white}.skip:focus{top:0}
.frame{display:grid;grid-template-columns:clamp(220px,19vw,294px) minmax(0,1fr);max-width:1900px;margin:auto}
aside{display:flex;flex-direction:column;position:sticky;top:0;height:100vh;background:var(--rail);color:#e2ede9;padding:30px 18px 22px;overflow:auto;scrollbar-width:thin;scrollbar-color:#4e7973 var(--rail)}
.brand{display:flex;align-items:center;gap:10px;font-size:1.31rem;font-weight:700;padding:0 8px;color:white}.brand svg{color:#8ee4b3;width:32px}
.subtitle{padding:5px 9px 20px;color:#bccec8;font-size:.89rem}
nav h2,.overline,h4{font-size:.76rem;letter-spacing:.09em;text-transform:uppercase;font-weight:700}
nav h2{color:#99b9ae;margin:10px 10px 7px}.buttons{display:grid;gap:3px}
.buttons button{background:transparent;border:0;color:#dfebe7;display:flex;align-items:center;gap:8px;justify-content:space-between;text-align:left;padding:10px;font-size:.92rem;line-height:1.35;font-weight:500}
.buttons b{font:600 .83rem/1.2 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums;color:#adcec5}
.buttons button:hover:not(:disabled){background:#214b44}.buttons button[aria-pressed=true],.buttons button[aria-pressed=true]:hover{background:#c3f3d5;color:var(--rail);font-weight:600}
.buttons [aria-pressed=true] b{color:#24624f}
.aside-note{margin-top:auto;padding:24px 10px 0;color:#b5cfc8;font-size:.82rem;line-height:1.65}
main{padding:32px clamp(18px,3.4vw,62px) 56px;min-width:0}
.intro,.summary,.summary>div,footer{display:flex;gap:1rem;align-items:center;justify-content:space-between;flex-wrap:wrap}
.overline{color:var(--teal);margin-bottom:4px}h1{font-size:clamp(1.7rem,2.65vw,2.7rem);letter-spacing:-.045em;line-height:1.15}
.lede{margin-top:10px;color:var(--slate);max-width:80ch}
form{margin:22px 0 8px;background:white;border:1px solid var(--muted);border-radius:12px;padding:16px 18px}
.fieldrow{display:grid;gap:14px;grid-template-columns:minmax(0,1.7fr) minmax(150px,.9fr) minmax(200px,1fr)}
.fieldrow label,legend{display:block;font-weight:600;font-size:.84rem;min-width:0;color:#36554f}
.fieldrow input,select{display:block;width:100%;min-width:0;height:40px;border:1px solid #bdcfca;padding:7px 9px;border-radius:6px;background:white;font-size:.95rem;font-weight:400;color:var(--ink);margin-top:5px}
fieldset{padding:0;border:0;min-width:0;display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}legend{padding:0;margin-bottom:6px}
fieldset input{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
fieldset span{display:block;border-radius:20px;font-size:.85rem;font-weight:600;color:#395750;padding:6px 12px;background:#eef3f1}
fieldset input:checked+span{background:var(--teal);color:white}fieldset input:focus-visible+span{outline:3px solid #d07723}fieldset span:hover{box-shadow:inset 0 0 0 1px var(--teal)}
details{font-size:.88rem;color:var(--slate);margin:.75rem 0}summary{color:var(--teal);font-weight:600}details p{max-width:110ch;margin:.6em 0}kbd,code{background:#eaf0ee;border-radius:3px;padding:1px 4px;font: .9em/1.35 Consolas,ui-monospace,monospace}
.summary{margin-top:18px;padding-top:17px;border-top:1px solid var(--muted)}.summary h2{font-size:1.35rem;letter-spacing:-.025em}
#count{font-size:.94rem;font-weight:600;font-variant-numeric:tabular-nums;color:var(--slate)}
.group>h2{margin:23px 0 10px;font-size:1rem;color:var(--teal)}
.entry{border-radius:11px;background:white;border:1px solid var(--muted);margin-bottom:13px;padding:17px 19px 12px;overflow-wrap:anywhere;box-shadow:0 2px 3px #163b3004}
.entry:target{border-color:#108275;box-shadow:0 0 0 2px #9cd6c7}
.entry header,.tags,h4,.links{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.entry header{gap:10px;margin-bottom:14px}h3{font-size:1.08rem;line-height:1.32;letter-spacing:-.01em}
.id{font:600 .9rem/1.4 Consolas,ui-monospace,monospace;text-decoration:none;background:var(--light);padding:2px 6px;border-radius:4px}.id:hover,.issue:hover{text-decoration:underline}
.tags{margin-left:auto;font-weight:500;color:var(--slate);font-size:.8rem}.tags span{border:1px solid var(--muted);padding:2px 6px;border-radius:5px}
.comparison{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
h4{color:#50625e;margin-bottom:6px;height:auto;min-height:22px;letter-spacing:.045em}
small{font-weight:600;line-height:1.45;font-size:.78rem;text-transform:none;letter-spacing:0;padding:2px 7px;background:#edf1f4;border-radius:5px;color:#455568}
.e-L,.s-Yes{color:#146049;background:#def3e6}.s-Some{color:#824d13;background:#fff1d8}.s-Guard{background:#eceafd;color:#514391}.action h4{color:var(--teal)}
.comparison p{font-size:.94rem}footer{margin-top:14px;border-top:1px solid #e5ebe9;padding-top:10px;color:var(--slate);font-size:.88rem;gap:10px}
footer strong{margin-right:5px;color:#36534e}footer p{flex:1 1 62%}.issue{font-weight:600;padding:3px;background:transparent;text-decoration:none}
#empty{padding:50px 10px;text-align:center}#empty button{margin-top:12px}
@media(max-width:1100px){.comparison{grid-template-columns:1fr 1fr;gap:14px}.action{grid-column:1/-1}.fieldrow{grid-template-columns:1fr 1fr;gap:10px}.search{grid-column:1/-1}}
@media(max-width:830px){.frame{display:block}aside{height:auto;position:static;padding:14px}.brand{padding:0}.brand svg{width:26px}.subtitle,nav h2,.aside-note{display:none}.buttons{display:flex;overflow-x:auto;padding:4px 1px 8px;gap:7px;margin-top:10px;scrollbar-width:thin;scrollbar-color:#7ba69d var(--rail)}.buttons button{flex:none;background:#244840;padding:8px;font-size:.88rem}main{padding:20px 15px}.intro{gap:10px}#print{display:none}}
@media(max-width:560px){.comparison,.fieldrow{display:block}.fieldrow label+label{margin-top:9px}.comparison section+section{margin-top:12px}.tags{margin:0;flex-basis:100%}.entry,form{padding:13px}.entry header{gap:7px}.summary{gap:10px}.summary>div{width:100%}.summary h2{font-size:1.2rem}h3{font-size:1rem}}
@media print{body,:root{background:white;font:10pt/1.3 sans-serif}.frame{display:block}aside,.skip,form,details,button,#print{display:none!important}main{padding:0}.entry{break-inside:avoid-page;margin-bottom:9pt;padding:8pt;box-shadow:none}h2,h3{break-after:avoid}.comparison{display:grid;grid-template-columns:repeat(3,1fr);gap:11pt}.action{grid-column:auto}.tags{margin:0}.entry header{margin-bottom:5pt}.comparison section+section{margin:0}footer{margin-top:7pt;padding-top:5pt}h1{font-size:20pt}}
`;

module.exports = { parse, render, css };

if (require.main === module) {
  const docs = path.join(__dirname, "..", "docs");
  const md = fs.readFileSync(path.join(docs, "paste-targets.md"), "utf8").replaceAll("\r", "");
  const rows = parse(md);
  const html = render(rows, md);
  const { renderAttachments } = require("./attachment-index");
  const attachments = renderAttachments(fs.readFileSync(path.join(docs, "attachments.md"), "utf8"), rows, css);
  console.log(`Checked ${attachments.rows.length} attachment and policy groups.`);
  console.log(
    `Checked ${rows.length} targets across ${new Set(rows.map((r) => r.section)).size} categories linked to ${new Set(rows.flatMap((r) => r.issues)).size} issues.`
  );
  if (process.argv.includes("--html")) {
    const output = path.join(docs, "paste-targets.html");
    fs.writeFileSync(output, html);
    const attachmentOutput = path.join(docs, "attachments.html");
    fs.writeFileSync(attachmentOutput, attachments.html);
    console.log("Rendered " + output + " and " + attachmentOutput);
  }
}
