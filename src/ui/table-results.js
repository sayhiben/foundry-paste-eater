const {canEdit} = require("../integrations/systems/receivers");
const {_clipboardEscapeHtml} = require("../text");

// Each non-blank record becomes one literal result. Never interpret scraped
// weights, commands, enrichment syntax, document links or a roll formula.
function parseResults(source, format, column, start) {
  if (typeof source !== "string" || source.length > 65536 || !source.trim() || !Number.isSafeInteger(start) || start < 1 ||
      !Number.isInteger(column) || column < 1 || column > 64 || !["lines", "csv", "tsv"].includes(format)) return null;
  const sep = {csv: ",", tsv: "\t"}[format];
  const results = [];
  let blanks = 0, columns;
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  let fields = [], value = "", quoted = false, closed = false;
  // One pass over logical records. Separators and newlines inside a
  // quoted field are literal. Fail the whole preview on a malformed row.
  for (let i = 0; i <= text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === undefined) return null;
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
      continue;
    }
    if (sep && char === '"') {
      if (value || closed) return null;
      quoted = true;
      continue;
    }
    if (char !== sep && char !== "\n" && char !== undefined) {
      if (closed) return null;
      value += char;
      continue;
    }
    if (fields.length >= 64) return null;
    fields.push(value);
    value = "";
    closed = false;
    if (char !== undefined && char === sep) continue;
    const record = fields;
    fields = [];
    if (record.length === 1 && !record[0].trim()) {
      if (char !== undefined || record[0]) blanks++;
      continue;
    }
    columns ??= record.length;
    if (record.length !== columns || column > columns) return null;
    const label = record[column - 1];
    if (!label.trim()) { blanks++; continue; }
    if (label.length > 512 || results.length >= 200 || /<|>|\[\[|@\w+\[|&\w+\[|^\s*\//mu.test(label) ||
        /\p{Cc}/u.test(label.replace(/[\n\t]/g, ""))) return null;
    const n = start + results.length;
    if (!Number.isSafeInteger(n)) return null;
    results.push({type: "text", name: label, description: _clipboardEscapeHtml(label), range: [n, n], weight: 1, drawn: false});
  }
  return results.length ? {blanks, results} : null;
}

function tableReady(app, table) {
  const Sheet = foundry.applications.sheets?.RollTableSheet;
  return Sheet && app instanceof Sheet && app.isEditMode && app.isEditable && app.document === table &&
    app.rendered && table.id && canEdit(table) && (!table.collection?.get || table.collection.get(table.id) === table);
}

function bindResults(app) {
  const table = app.document;
  if (table?.documentName !== "RollTable" || !tableReady(app, table)) return;
  const create = app.element.querySelector('[data-action="createResult"]');
  if (!create || create.disabled || app.element.querySelector(".pe-new-results")) return;
  const button = create.ownerDocument.createElement("button");
  button.className = "pe-new-results inline-control icon fa-solid fa-list";
  button.type = "button";
  button.title = "Paste new text results";
  button.setAttribute("aria-label", button.title);
  create.after(button);
  button.addEventListener("click", () => reviewResults(app, table, button));
}

function reviewResults(app, table, button) {
  const user = game.user;
  const doc = button.ownerDocument;
  const dialog = doc.createElement("dialog");
  dialog.setAttribute("aria-label", "Paste new text results");
  dialog.className = "pe-table-results";
  dialog.innerHTML = '<h2>Paste new text results</h2><p>Use column 1 for lines. CSV and TSV allow quoted line breaks. Remove headers first. Empty entries are skipped. Save other table edits before continuing.</p>' +
    '<label>Format <select><option value="lines">Lines</option><option value="csv">CSV</option><option value="tsv">TSV</option></select></label> ' +
    '<label>Text column <input type="number" min="1" max="64" value="1"></label>' +
    '<textarea rows="7" aria-label="Results" autofocus></textarea><pre></pre>' +
    '<button type="button">Cancel</button><button type="button" disabled>Append results</button>';
  const [cancel, submit] = dialog.querySelectorAll("button");
  const preview = dialog.querySelector("pre");
  const state = () => JSON.stringify([table.formula, table.results.contents.map(r => [r.id, r.range, r.weight, r.drawn])]);
  const initial = state();
  const start = table.results.contents.reduce((n, result) => Math.max(n, result.range[1] + 1), 1);
  let batch;
  dialog.oninput = () => {
    // A native maxlength would silently truncate the final pasted record.
    const text = dialog.querySelector("textarea").value;
    batch = parseResults(text, dialog.querySelector("select").value,
      dialog.querySelector("input").valueAsNumber, start);
    submit.disabled = !batch;
    if (text.length > 65536) {
      preview.textContent = "Paste at most 65,536 characters. No results were added.";
      return;
    }
    preview.textContent = batch ? batch.results.length + " new results. " + batch.blanks + " blank entries skipped.\n" +
      "Formula stays " + table.formula + ". Review its range before rolling.\n" +
      batch.results.map(r => r.range[0] + ". " + r.name).join("\n")
      : "Check the selected column, row widths and closing quotes. Use at most 200 text results without links, commands or markup.";
  };
  cancel.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  submit.onclick = async () => {
    if (!batch || submit.disabled) return;
    submit.disabled = true;
    const ready = user === game.user && button.isConnected && app.element.contains(button) &&
      tableReady(app, table) && initial === state() && !button.disabled;
    dialog.close();
    if (!ready) return ui.notifications.warn("The table changed. Review your results again.");
    try {
      await table.createEmbeddedDocuments("TableResult", batch.results, {renderSheet: false});
    } catch {
      ui.notifications.warn("Could not append results. Inspect the table before retrying.");
    }
  };
  doc.body.append(dialog);
  dialog.showModal();
}

module.exports = {bindResults, tableReady, parseResults};
