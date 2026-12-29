// These are local conversion candidates only. They never extend Foundry's
// set of allowed upload formats.
const suffixes = {
  heic: "heic", heif: "heic", jxl: "jxl", psd: "psd",
  raw: "raw", dng: "raw", arw: "raw", cr2: "raw", cr3: "raw", nef: "raw", orf: "raw", raf: "raw", rw2: "raw",
};
const types = {
  "image/heic": "heic", "image/heif": "heic", "image/jxl": "jxl",
  "image/vnd.adobe.photoshop": "psd", "image/psd": "psd", "application/photoshop": "psd",
};
const pairs = new WeakSet();

function photoFormat(file) {
  if (!file?.size || /[\\/:?#\p{Cc}]/u.test(file.name || "")) return null;
  const suffix = file.name?.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase();
  const type = file.type?.split(";")[0].trim().toLowerCase();
  const format = Object.hasOwn(suffixes, suffix) && suffixes[suffix];
  const declared = Object.hasOwn(types, type) ? types[type] : null;
  if (!suffix) return declared;
  if (!format) return null;
  if (!type || type === "application/octet-stream" || declared === format ||
      (format === "raw" && type.startsWith("image/x-"))) return format;
  return null;
}

// Equal stems indicate a possible Live Photo only when a camera or layered
// source, or a motion companion, is present. Ordinary duplicates and
// unrelated files retain the multi-file chooser.
function photoPair(choices) {
  if (choices.length < 2) return null;
  let source, still, stem, motion = false;
  for (const choice of choices) {
    const file = choice.input?.blob || choice;
    const name = /^(.+)\.([a-z0-9]+)$/i.exec(file.name ?? "");
    if (!name || /[\\/:?#\p{Cc}]/u.test(name[1])) return null;
    stem ??= name[1].toLowerCase();
    if (stem !== name[1].toLowerCase()) return null;
    if (photoFormat(file)) source = choice;
    else if (/^(jpeg|jpg|png|webp|avif)$/i.test(name[2])) still ??= choice;
    else if (/^(mov|mp4|m4v)$/i.test(name[2])) motion = true;
    else return null;
  }
  if (!(source || motion) || !(still || source)) return null;
  const selected = still || source;
  if (selected.input?.blob) pairs.add(selected.input.blob);
  return selected;
}

module.exports = {photoFormat, photoPair, pairedStill: file => pairs.has(file)};
