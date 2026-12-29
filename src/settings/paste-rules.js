const {CLIPBOARD_IMAGE_MODULE_ID, CLIPBOARD_IMAGE_FORM_APPLICATION} = require("../constants");
const {_clipboardGetSetting} = require("./schema");

// Only normal paste events participate. Explicit commands keep their own choices.
// A missing key means inherit, so installing the module never rewrites world choices.
/** @type {Record<string, [string, string[], string]>} */
const targets = {
  canvas: ["Empty canvas", ["image", "video", "text", "pdf", "audio"], "Map image, Journal pin or new sound"],
  Token: ["Selected Token", ["image", "video", "text", "pdf"], "Scene texture or associated handout"],
  Tile: ["Selected Tile", ["image", "video", "text", "pdf"], "Tile texture or associated handout"],
  Note: ["Selected Note", ["image", "text", "pdf"], "Icon or linked Journal page"],
  chat: ["Chat composer", ["image", "video", "pdf", "audio"], "Media card with draft and whisper checks"],
  field: ["Focused media field", ["image", "video", "pdf", "audio"], "Compatible editable source only"],
  editor: ["Rich text editor", ["image", "audio", "video", "pdf", "text"], "Attachments or an opted-in system editor"],
  system: ["Game system imports", ["text"], "Text or JSON on a supported directory or sheet control"],
  picker: ["File Picker", ["image", "video", "audio", "pdf", "text", "font", "graphics", "texture"], "Upload to the focused grid"],
  playlist: ["Playlist", ["audio"], "Track changes still need confirmation"],
};
const labels = {
  inherit: "Inherit", native: "Use native paste", recommended: "Recommended",
  ask: "Ask", loop: "Ambient loop", once: "Non-looping sound", quiet: "Quiet audio card",
  local: "Scene Token only", normal: "Standard routing",
};
const framing = {
  token: "Token art", portrait: "Actor portraits", avatar: "User avatars", combatant: "Combatant portraits",
};
// A batch choice belongs to this client until reload. It never changes the
// world profile, replacement scope or the need to confirm immediate writes.
const skipped = new Set();
function shouldFrame(destination) {
  return Object.hasOwn(framing, destination) && !skipped.has(destination) &&
    readPasteRules()["frame." + destination] !== "full";
}
function skipFraming(destination) {
  if (Object.hasOwn(framing, destination)) skipped.add(destination);
}
function resumeFraming(destination) {
  skipped.delete(destination);
}

function optionsFor(target, kind) {
  const options = ["inherit", "native", "recommended", "normal"];
  if (kind === "audio" && target === "canvas") options.push("ask", "once", "loop");
  if (kind === "audio" && target === "chat") options.push("ask", "quiet");
  if (kind === "image" && target === "Token") options.push("ask", "local");
  return options;
}

function readPasteRules() {
  try {
    const saved = JSON.parse(_clipboardGetSetting("paste-rules") || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
  } catch {
    // An unreadable profile must not prevent ordinary editing.
  }
  return {};
}

function explainPasteRule(target, kind, rules = readPasteRules()) {
  if (!Object.hasOwn(targets, target) || !targets[target][1].includes(kind)) {
    return {action: "normal", source: "Standard compatibility checks"};
  }
  const key = target + "." + kind;
  const valid = (key, kind) => rules[key] !== "inherit" && optionsFor(target, kind).includes(rules[key]);
  const specific = valid(key, kind);
  const general = valid(target);
  const source = specific ? "Media override" : general ? "Target default" : "World settings";
  let action = specific ? rules[key] : general ? rules[target] : "normal";
  const recommended = action === "recommended";
  if (action === "normal" || recommended) {
    action = "normal";
    if (kind === "audio" && target === "canvas") action = recommended ? "once" : "ask";
    if (kind === "audio" && target === "chat") action = recommended ? "quiet" : "ask";
    if (kind === "image" && target === "Token") {
      const mode = _clipboardGetSetting("selected-token-paste-mode");
      if (recommended || mode === "scene-only") action = "local";
      else action = mode === "actor-art" ? "normal" : "ask";
    }
  }
  return {action, source};
}

function pasteTarget(owner, context, kind) {
  if (owner.isChatTarget) return "chat";
  if (owner.playlistAudioTarget) return "playlist";
  if (!owner.isCanvasTarget) return "field";
  return kind === "audio" ? "canvas" : context?.replacementTarget?.documentName || "canvas";
}

function renderRules() {
  if (!game.user.isGM) return;
  const original = readPasteRules();
  const draft = {...original};
  const dialog = document.createElement("dialog");
  dialog.className = "pe-paste-rules";
  dialog.setAttribute("aria-label", "Paste defaults");
  dialog.innerHTML = `<h2>Paste defaults</h2>
    <p>For ordinary paste. Native editing, permissions, draft privacy and confirmation before replacing recordings still apply. Explicit tools keep their own behavior.</p>
    <input type="search" aria-label="Filter rules" placeholder="Find a target or media type">
    <div class="pe-rule-list"></div>
    <label>GIPHY preview module ID (blank keeps links only)
      <input type="text" maxlength="80" data-provider="giphy" autocomplete="off">
    </label>
    <output aria-live="polite"></output>
    <footer><button type="button" data-action="recommend">Preview recommended</button>
    <button type="button" data-action="cancel">Cancel</button>
    <button type="button" data-action="save">Save changes</button></footer>`;
  const list = dialog.querySelector(".pe-rule-list");
  const filter = dialog.querySelector("input");
  const button = action => /** @type {HTMLButtonElement} */ (dialog.querySelector('[data-action="' + action + '"]'));
  const rows = [];
  const set = (key, value) => {
    if (value === "inherit") delete draft[key];
    else draft[key] = value;
  };
  const provider = /** @type {HTMLInputElement} */ (dialog.querySelector("[data-provider]"));
  provider.value = draft.giphy || "";
  provider.oninput = () => {
    const id = provider.value.trim();
    if (id) draft.giphy = id;
    else delete draft.giphy;
    refresh();
  };
  function refresh() {
    const query = filter.value.trim().toLowerCase();
    let changes = Number(original.giphy !== draft.giphy);
    for (const {key, target, kind, row, select, result, search} of rows) {
      if (target === "frame") {
        row.hidden = !search.includes(query);
        select.value = draft[key] === "full" ? "full" : "ask";
        const changed = original[key] !== draft[key];
        changes += Number(changed);
        row.classList.toggle("changed", changed);
        result.textContent = select.value === "full" ? "Keep every pixel" : "Preview before upload";
        continue;
      }
      row.hidden = !search.includes(query) && (kind || !targets[target][1].some(k => k.includes(query)));
      select.value = optionsFor(target, kind).includes(draft[key]) ? draft[key] : "inherit";
      const changed = original[key] !== draft[key];
      changes += Number(changed);
      row.classList.toggle("changed", changed);
      const {action, source} = explainPasteRule(target, kind, draft);
      const before = explainPasteRule(target, kind, original);
      const previous = before.action !== action ? labels[before.action] + " → " : "";
      result.textContent = kind ? previous + labels[action] + " · " + source :
        (changed ? (labels[original[key]] || "Inherit") + " → " + labels[select.value] : targets[target][2]);
    }
    dialog.querySelector("output").textContent = changes + (changes === 1 ? " pending change" : " pending changes") + " across all targets";
    button("save").disabled = !changes || (draft.giphy && !/^[\w-]{1,80}$/.test(draft.giphy));
  }
  for (const [target, [name, kinds, example]] of Object.entries(targets)) {
    for (const kind of [null, ...kinds]) {
      const key = kind ? target + "." + kind : target;
      const row = document.createElement("div");
      row.innerHTML = "<label></label><select></select><span></span><button type='button'>Reset</button>";
      const label = row.querySelector("label");
      const select = row.querySelector("select");
      const result = row.querySelector("span");
      const reset = row.querySelector("button");
      label.textContent = kind || name;
      label.htmlFor = select.id = "pe-rule-" + key;
      select.setAttribute("aria-label", name + " " + (kind || "default"));
      for (const value of optionsFor(target, kind)) select.add(new Option(labels[value], value));
      if (!kind) row.classList.add("target");
      select.onchange = () => { set(key, select.value); refresh(); };
      reset.onclick = () => { delete draft[key]; refresh(); };
      rows.push({key, target, kind, row, select, result, search: [name, kind, example].join(" ").toLowerCase()});
      list.append(row);
    }
  }
  for (const [destination, name] of Object.entries(framing)) {
    const key = "frame." + destination;
    const row = document.createElement("div");
    row.innerHTML = "<label></label><select></select><span></span><button type='button'>Reset</button>";
    const label = row.querySelector("label");
    const select = row.querySelector("select");
    label.textContent = "Framing · " + name;
    label.htmlFor = select.id = "pe-rule-" + key;
    select.add(new Option("Ask", "ask"));
    select.add(new Option("Use full image", "full"));
    select.onchange = () => { set(key, select.value === "ask" ? "inherit" : "full"); refresh(); };
    row.querySelector("button").onclick = () => { delete draft[key]; refresh(); };
    rows.push({key, target: "frame", kind: destination, row, select, result: row.querySelector("span"),
      search: "framing crop image " + name.toLowerCase()});
    list.append(row);
  }
  filter.oninput = refresh;
  button("recommend").onclick = () => {
    for (const {key, kind} of rows) set(key, kind ? "inherit" : "recommended");
    refresh();
  };
  button("cancel").onclick = () => dialog.close();
  button("save").onclick = async () => {
    if (!game.user.isGM || JSON.stringify(readPasteRules()) !== JSON.stringify(original)) {
      ui.notifications.warn("Paste defaults changed. Reopen this panel before saving.");
      return;
    }
    button("save").disabled = true;
    try {
      await game.settings.set(CLIPBOARD_IMAGE_MODULE_ID, "paste-rules", JSON.stringify(draft));
      dialog.close();
    } catch {
      ui.notifications.warn("Unable to save paste defaults.");
      refresh();
    }
  };
  dialog.onclose = () => dialog.remove();
  refresh();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

class PasteRulesConfig extends CLIPBOARD_IMAGE_FORM_APPLICATION {
  render() { return renderRules(); }
}

module.exports = {PasteRulesConfig, explainPasteRule, pasteTarget, readPasteRules, shouldFrame, skipFraming, resumeFraming};
