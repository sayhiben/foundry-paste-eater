const {_clipboardGetMimeTypeFromFilename} = require("../media");
const {_clipboardEscapeHtml} = require("../text");
const {shouldFrame, skipFraming, resumeFraming} = require("../settings/paste-rules");
const {markDerivative} = require("../storage/artifacts");
const {bounded, check, checkDimensions, limits} = require("../storage/budgets");
const {canonicalType, readBytes, verifyLocalFile} = require("../storage/media-response");
const {orientedBitmap} = require("../storage/optimize");
const {rasterHeader} = require("../storage/preflight");
const {withDialogFocus} = require("./dialog-focus");

const names = {token: "Token art", portrait: "Actor portrait", avatar: "user avatar", combatant: "Combatant portrait"};

// Keep an undo control on the main client, including for players and when
// the sheet which started the batch is closed or detached.
function startBatch(destination) {
  skipFraming(destination);
  const tray = document.querySelector(".pe-frame-batches") || document.createElement("div");
  tray.className = "pe-frame-batches";
  if (tray.querySelector('[data-resume="' + destination + '"]')) return;
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.resume = destination;
  button.textContent = "Resume framing · " + names[destination];
  button.onclick = () => {
    resumeFraming(destination);
    button.remove();
    if (!tray.childElementCount) tray.remove();
  };
  tray.append(button);
  if (!tray.isConnected) document.body.append(tray);
}

function frameDestination({document: doc, fieldName, prototypeActor}) {
  if (doc?.documentName === "Actor" && fieldName === "img") return "portrait";
  if (doc?.documentName === "User" && fieldName === "avatar") return "avatar";
  if (["Combatant", "CombatantGroup"].includes(doc?.documentName) && fieldName === "img") return "combatant";
  if ((doc?.documentName === "Token" || prototypeActor?.documentName === "Actor") &&
      /^(prototypeToken\.)?(texture\.src|ring\.subject\.texture)$/.test(fieldName)) return "token";
  return null;
}

// Reject vectors before any conversion. A rasterized SVG is still a vector
// source. Animated GIF, PNG and WebP need a frame count from the original.
function asksForFrame(file, destination) {
  const type = canonicalType(file.type) || _clipboardGetMimeTypeFromFilename(file.name);
  return destination && shouldFrame(destination) &&
    /^image\/(png|apng|jpeg|gif|webp|bmp|avif|tiff|x-icon)$/.test(type);
}

async function stillImage(file) {
  const verified = await verifyLocalFile(file);
  const type = canonicalType(verified.type);
  if (!["image/png", "image/apng", "image/gif", "image/webp", "image/x-icon"].includes(type)) return verified;
  const all = type === "image/gif" || type === "image/webp";
  const header = all ? verified : verified.slice(0, 1024 * 1024);
  check(header.size, limits().memory, "working memory bytes");
  const [, , frames = 1] = rasterHeader(await bounded(() => readBytes(header)), type);
  return frames === 1 ? verified : null;
}

// Store only integer, oriented source coordinates. The small canvases used
// for the editor and circular guide are never used to encode the upload.
function frameBounds(source, cx, cy, width, height) {
  const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(v)));
  width = clamp(width, 1, source.width);
  height = clamp(height, 1, source.height);
  return {x: clamp(cx - width / 2, 0, source.width - width),
    y: clamp(cy - height / 2, 0, source.height - height), width, height};
}

async function crop(source, {x, y, width, height}) {
  checkDimensions(width, height);
  check(source.width * source.height * 4 + width * height * 8, limits().memory, "image working memory bytes");
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  try {
    output.getContext("2d").drawImage(source, x, y, width, height, 0, 0, width, height);
    const png = await bounded(() => new Promise(resolve => output.toBlob(resolve, "image/png")));
    if (!png?.size || png.type !== "image/png") throw new Error("PNG encoding failed.");
    const file = new File([png], "pasted_crop.png", {type: png.type});
    return markDerivative(await verifyLocalFile(file));
  } finally {
    output.width = 0;
  }
}

async function createEditor(file, destination, doc) {
  const source = await bounded(async signal => {
    const bitmap = await orientedBitmap(file, canonicalType(file.type), signal);
    if (signal.aborted) bitmap.close();
    signal.throwIfAborted();
    return bitmap;
  });
  try {
    checkDimensions(source.width, source.height);
    return controls(file, source, destination, doc);
  } catch (error) {
    source.close();
    throw error;
  }
}

function controls(file, source, destination, doc) {
  const element = doc.createElement("section");
  element.className = "pe-frame-editor";
  element.innerHTML = `
    <div class="pe-frame-stage">
      <canvas tabindex="0" aria-label="Move the frame by dragging or using arrow keys"></canvas>
      <div class="pe-frame-preview"><canvas aria-label="Preview with circular guide"></canvas></div>
    </div>
    <div class="pe-frame-tools">
      <select data-frame-shape aria-label="Frame shape"><option value="square">Square</option><option value="free">Free</option></select>
      <label>Zoom <input data-frame-zoom type="range" min="1" max="8" step=".05" value="1"></label>
      <button type="button" data-frame-reset>Reset</button>
    </div>
    <div class="pe-frame-size">
      <label>Width <input type="range" min="1" max="100" value="100"></label>
      <label>Height <input type="range" min="1" max="100" value="100"></label>
    </div>
    <output></output>
    <small>Drag or use arrow keys to move. The circle is a guide only.</small>
    <label><input type="checkbox" data-frame-skip> Use full image for <span></span> until reload</label>
    <div role="alert"></div>`;
  const [stage, preview] = element.querySelectorAll("canvas");
  const shape = element.querySelector("select");
  const size = element.querySelector(".pe-frame-size");
  const [zoom, wide, high, skip] = element.querySelectorAll("input");
  element.querySelector("span").textContent = names[destination];
  const {width, height} = source;
  const scale = Math.min(500 / width, 260 / height);
  stage.width = Math.max(1, Math.round(width * scale));
  stage.height = Math.max(1, Math.round(height * scale));
  const sx = stage.width / width;
  const sy = stage.height / height;
  const ctx = stage.getContext("2d");
  const result = preview.getContext("2d");
  let frame;

  function paint(cx, cy) {
    const square = shape.value === "square";
    size.hidden = square;
    const w = square ? Math.min(width, height) : width * wide.valueAsNumber / 100;
    const h = square ? w : height * high.valueAsNumber / 100;
    frame = frameBounds(source, cx, cy, w / zoom.valueAsNumber, h / zoom.valueAsNumber);
    const {x, y, width: fw, height: fh} = frame;
    ctx.clearRect(0, 0, stage.width, stage.height);
    ctx.drawImage(source, 0, 0, stage.width, stage.height);
    ctx.fillStyle = "#000a";
    ctx.fillRect(0, 0, stage.width, stage.height);
    ctx.clearRect(x * sx, y * sy, fw * sx, fh * sy);
    ctx.drawImage(source, x, y, fw, fh, x * sx, y * sy, fw * sx, fh * sy);
    ctx.strokeStyle = "#ffcd7c";
    ctx.lineWidth = 2;
    ctx.strokeRect(x * sx, y * sy, fw * sx, fh * sy);
    const ratio = 160 / Math.max(fw, fh);
    preview.width = Math.max(1, Math.round(fw * ratio));
    preview.height = Math.max(1, Math.round(fh * ratio));
    result.drawImage(source, x, y, fw, fh, 0, 0, preview.width, preview.height);
    element.querySelector("output").textContent = `Crop ${fw} × ${fh} px · Full image ${width} × ${height} px`;
  }
  function reset() {
    shape.value = destination === "portrait" ? "free" : "square";
    zoom.value = "1";
    wide.value = high.value = "100";
    paint(width / 2, height / 2);
  }
  function move(dx, dy) {
    paint(frame.x + frame.width / 2 + dx, frame.y + frame.height / 2 + dy);
  }
  element.querySelector("button").onclick = reset;
  for (const control of [shape, zoom, wide, high]) control.oninput = () => move(0, 0);
  stage.onkeydown = event => {
    const delta = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 10 : 1;
    move(delta[0] * step, delta[1] * step);
  };
  let drag;
  const point = event => {
    const rect = stage.getBoundingClientRect();
    return {x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height};
  };
  stage.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    const {x, y} = point(event);
    if (x < frame.x || y < frame.y || x > frame.x + frame.width || y > frame.y + frame.height) paint(x, y);
    drag = {dx: frame.x + frame.width / 2 - x, dy: frame.y + frame.height / 2 - y};
  };
  stage.onpointermove = event => {
    if (!drag || !stage.hasPointerCapture(event.pointerId)) return;
    const {x, y} = point(event);
    paint(x + drag.dx, y + drag.dy);
  };
  stage.onlostpointercapture = () => { drag = null; };
  reset();
  return {
    element,
    async apply(useCrop) {
      try {
        const value = useCrop ? await crop(source, frame) : file;
        if (skip.checked && element.closest("dialog")?.open) startBatch(destination);
        return value;
      } catch (error) {
        element.querySelector('[role="alert"]').textContent = error.clipboardBudget ? error.message :
          "Could not crop this image. Adjust the frame and try again, use the full image or cancel.";
        return null;
      }
    },
    dispose() {
      source.close();
      stage.width = preview.width = 0;
      element.remove();
    },
  };
}

async function review(editor, {title, description, scope, choices, selected, confirm}) {
  const doc = editor.element.ownerDocument;
  const focus = doc.activeElement;
  const dialog = doc.createElement("dialog");
  dialog.className = "pe-frame-dialog";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = `<h2></h2><div></div>
    <label>Apply to <select data-frame-choice></select></label>
    <label><input type="checkbox" data-frame-confirm> <span></span></label>
    <footer><button type="button" data-frame-action="cancel">Cancel</button>
      <button type="button" data-frame-action="full">Use full image</button>
      <button type="button" data-frame-action="crop">Apply crop</button></footer>`;
  dialog.querySelector("h2").textContent = title;
  const info = dialog.querySelector("div");
  if (scope) info.innerHTML = scope; // Only the built-in scope counts, never document names.
  else info.textContent = description || "";
  const select = dialog.querySelector("select");
  if (choices) {
    for (const [key, label] of Object.entries(choices)) {
      const option = doc.createElement("option");
      option.value = key;
      option.textContent = label;
      select.append(option);
    }
    select.value = selected;
  } else select.parentElement.remove();
  const consent = dialog.querySelector("input");
  const [cancel, full, apply] = dialog.querySelectorAll("button");
  if (confirm) {
    dialog.querySelector("span").textContent = confirm;
    consent.onchange = () => { apply.disabled = full.disabled = !consent.checked; };
    apply.disabled = full.disabled = true;
  } else consent.parentElement.remove();
  dialog.querySelector("footer").before(editor.element);
  let decision = null;
  cancel.onclick = () => dialog.close();
  // Foundry handles Escape at the window and can open its game menu
  // before the browser's default dialog cancellation.
  dialog.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  });
  full.onclick = apply.onclick = async event => {
    if (!dialog.open || (confirm && !consent.checked)) return;
    const choice = select.value;
    apply.disabled = full.disabled = select.disabled = consent.disabled = editor.element.inert = true;
    const file = await editor.apply(event.currentTarget === apply);
    if (!dialog.open) return;
    if (!file) {
      apply.disabled = full.disabled = select.disabled = consent.disabled = editor.element.inert = false;
      return;
    }
    decision = {file, choice};
    dialog.close();
  };
  doc.body.append(dialog);
  const win = doc.defaultView;
  let dismiss;
  try {
    const closed = new Promise(resolve => {
      dismiss = () => {
        decision = null;
        resolve();
      };
      // Closing a detached sheet can destroy the window without dispatching
      // a dialog close event. Release the bitmap and workflow lock either way.
      win?.addEventListener("pagehide", dismiss, {once: true});
      dialog.addEventListener("close", resolve, {once: true});
    });
    dialog.showModal();
    (confirm ? consent : full).focus({preventScroll: true});
    await closed;
    return decision;
  } finally {
    win?.removeEventListener("pagehide", dismiss);
    dialog.remove();
    editor.dispose();
    if (focus?.isConnected && doc.activeElement === doc.body) focus.focus({preventScroll: true});
  }
}

// The canvas scope and creation prompts can provide their own choices to
// this same review. No crop is implied by the initial square or by Enter.
async function canvasFrame(file) {
  const still = await stillImage(file);
  if (!still) return null;
  return {
    async choose(options) {
      const editor = await createEditor(still, "token", document);
      const result = await review(editor, options);
      this.file = result?.file;
      return result?.choice;
    },
  };
}

// Reuse the existing confirmation surface for Actor drafts and pinned rows.
// A second paste can replace the draft while the first preview is decoding.
async function draftFrame(file, destination, doc) {
  const still = await stillImage(file);
  if (!still) return null;
  const editor = await createEditor(still, destination, doc);
  const crop = doc.createElement("button");
  crop.type = "button";
  crop.textContent = "Apply crop";
  crop.dataset.frameAction = "crop";
  let restore;
  return {
    ...editor,
    crop,
    mount(full, cancel, submit) {
      const label = full.textContent;
      full.closest("footer").before(editor.element);
      full.after(crop);
      full.textContent = "Use full image";
      cancel.dataset.frameAction = "cancel";
      full.dataset.frameAction = "full";
      crop.addEventListener("click", submit);
      restore = () => {
        crop.remove();
        full.textContent = label;
        delete full.dataset.frameAction;
        delete cancel.dataset.frameAction;
      };
    },
    dispose() {
      editor.dispose();
      restore?.();
    },
  };
}

async function frameImage(file, destination, {original = file, doc = document, confirm, description} = {}) {
  const still = asksForFrame(original, destination) && await stillImage(file);
  if (still) {
    const editor = await createEditor(still, destination, doc);
    const result = await review(editor, {title: "Frame " + names[destination], description, confirm});
    return result?.file ?? null;
  }
  if (confirm && await withDialogFocus(render => foundry.applications.api.DialogV2.confirm({
    render, window: {title: "Replace artwork now?"}, content: "<p>" + _clipboardEscapeHtml(confirm) + "</p>",
    yes: {label: "Replace image"}, no: {label: "Cancel", default: true}, rejectClose: false,
  }), doc.activeElement) !== true) return null;
  return file;
}

module.exports = {frameDestination, asksForFrame, canvasFrame, draftFrame, frameImage, frameBounds};
