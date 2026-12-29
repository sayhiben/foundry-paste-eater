const {CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_FORM_APPLICATION} = require("../constants");
const {_clipboardGetSetting} = require("./schema");
const {parseProfile, validateProfile, effectiveRule, fields, roles, sources, families} = require("./upload-rules");

const examples = [
  {family: "image", field: "avatar", mode: "retain", source: 16777216, output: 262144, edge: 512},
  {family: "image", field: "map", mode: "review", output: 33554432, keepOriginal: true},
  {family: "audio", field: "audio", mode: "retain", output: 8388608},
];
const saved = () => _clipboardGetSetting("upload-rules") || "{}";

function renderUploads() {
  if (!game.user.isGM) return;
  const initial = saved();
  let original;
  try { original = parseProfile(initial); } catch { original = null; }
  const dialog = document.createElement("dialog");
  dialog.className = "pe-paste-rules pe-uploads";
  dialog.setAttribute("aria-label", "Uploads");
  dialog.innerHTML = '<h2>Uploads</h2><p>Module checks only. Every matching limit applies. Save to change future uploads.</p>' +
    '<fieldset><legend>Try an example</legend></fieldset><output aria-live="polite"></output>' +
    '<details><summary>Compare with saved rules</summary><pre></pre></details>' +
    '<div class="pe-upload-tools"><input type="search" aria-label="Search rules" placeholder="Search rules">' +
    '<button type="button">Add rule</button><button type="button">Preview examples</button></div>' +
    '<div class="pe-upload-rows"></div><p>Use JSON for each rule. Modes include retain, review, optimize and deny. Sizes are bytes.</p>' +
    '<footer><button type="button">Export</button><button type="button">Cancel</button><button type="button">Save changes</button></footer>';
  const [add, preview, download, cancel, save] = dialog.querySelectorAll("button");
  const search = dialog.querySelector("input");
  const list = dialog.querySelector(".pe-upload-rows");
  const output = dialog.querySelector("output");
  const diff = dialog.querySelector("pre");
  const context = {};
  for (const [key, options] of Object.entries({role: roles, field: fields, destination: sources, family: families,
    mime: "image/png", format: "png", user: "", bytes: "1048576"})) {
    const label = document.createElement("label");
    label.textContent = key;
    const input = document.createElement(typeof options === "string" ? "input" : "select");
    if (typeof options === "string") input.value = options;
    else for (const value of options) input.append(new Option(value, value));
    context[key] = input.value;
    input.oninput = () => { context[key] = input.value; refresh(); };
    label.append(input);
    dialog.querySelector("fieldset").append(label);
  }
  function draft() {
    const [host, ...rules] = Array.from(list.querySelectorAll("textarea"), field => JSON.parse(field.value));
    if (!host || typeof host !== "object" || Array.isArray(host)) throw new Error();
    return validateProfile(JSON.stringify({host, rules}));
  }
  function refresh() {
    save.disabled = download.disabled = true;
    diff.textContent = "";
    for (const row of list.querySelectorAll("div")) {
      row.hidden = !row.querySelector("textarea").value.toLowerCase().includes(search.value.trim().toLowerCase());
    }
    try {
      const profile = draft();
      const {rule, matches, winner} = effectiveRule(profile, context);
      const action = Number(context.bytes) > rule.source ? "deny (source bytes)" : rule.mode;
      output.textContent = action + " · " + winner + " · matches " + (matches.join(", ") || "defaults") +
        " · " + rule.source + " B in / " + rule.output + " B out · " + rule.edge + " px · " + rule.pixels + " pixels";
      const before = JSON.stringify(original, null, 2);
      const after = JSON.stringify(profile, null, 2);
      diff.textContent = "Effective rule\n" + JSON.stringify(rule, null, 2) +
        "\nSaved\n" + (original ? before : "Invalid profile") + "\nProposed\n" + after;
      save.disabled = before === after;
      download.disabled = false;
    } catch (error) {
      output.textContent = error.clipboardBudget ? error.message : "Enter a valid JSON object in each row.";
    }
  }
  function row(value, host = false) {
    const div = document.createElement("div");
    const label = document.createElement("label");
    const field = document.createElement("textarea");
    const reset = document.createElement("button");
    label.textContent = host ? "Host limits (declared)" : "Rule " + list.children.length;
    field.value = JSON.stringify(value);
    field.rows = 2;
    field.spellcheck = false;
    field.oninput = refresh;
    reset.textContent = "Reset";
    reset.onclick = () => {
      if (host) field.value = "{}";
      else div.remove();
      Array.from(list.querySelectorAll("label")).forEach((label, i) => { if (i) label.firstChild.textContent = "Rule " + i; });
      refresh();
    };
    label.append(field);
    div.append(label, reset);
    list.append(div);
    return field;
  }
  function replace(rules) {
    search.value = "";
    list.replaceChildren();
    row(original?.host || {}, true);
    for (const rule of rules) row(rule);
    refresh();
  }
  replace(original?.rules || []);
  if (!original) output.textContent = "Saved profile is invalid. Review the replacement before saving.";
  search.oninput = refresh;
  add.onclick = () => { search.value = ""; row({mode: "retain"}).focus(); refresh(); };
  preview.onclick = () => replace(examples);
  download.onclick = () => {
    if (!game.user.isGM) return;
    const profile = draft();
    // Never export account identifiers, free text or unrecognized keys.
    const rules = profile.rules.filter(row => !row.user).map(row => {
      const copy = {...row};
      delete copy.attribution;
      return copy;
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify({host: profile.host, rules}, null, 2)], {type: "application/json"}));
    link.download = "upload-rules.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  cancel.onclick = () => dialog.close();
  save.onclick = async () => {
    if (!game.user.isGM || saved() !== initial) {
      output.textContent = "Settings changed. Reopen Uploads to review the current rules.";
      return;
    }
    save.disabled = true;
    try {
      await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "upload-rules", JSON.stringify(draft()));
      dialog.close();
    } catch {
      output.textContent = "Could not save. Check your access and review the rules.";
      save.disabled = false;
    }
  };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

class UploadRulesConfig extends CLIPBOARD_IMAGE_FORM_APPLICATION {
  render() { return renderUploads(); }
}

module.exports = {UploadRulesConfig};
