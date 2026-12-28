const {bounded} = require("../storage/budgets");
const {_clipboardReadDataTransferText} = require("../transfer-text");
const {_clipboardGetTransferFile} = require("../transfer-text");

const personalExtensions = ".ics,.ifb,.vcs,.vcf,.vcard,.eml,.msg,.gpx,.kml,.kmz";
const maxSource = 64 * 1024;
const kinds = new Map([
  ["text/calendar", "calendar"], ["text/x-vcalendar", "calendar"], ["application/ics", "calendar"],
  ["text/vcard", "contact"], ["text/x-vcard", "contact"], ["text/directory", "contact"],
  ["message/rfc822", "email"], ["application/vnd.ms-outlook", "message"],
  ["application/gpx+xml", "route"], ["application/vnd.google-earth.kml+xml", "route"],
  ["application/vnd.google-earth.kmz", "archive"],
]);

function personalType(type) {
  return kinds.get(String(type).toLowerCase().split(";")[0].trim().replace(/^web /, ""));
}

const fileKinds = new Map([
  ["ics", "calendar"], ["ifb", "calendar"], ["vcs", "calendar"],
  ["vcf", "contact"], ["vcard", "contact"], ["eml", "email"], ["msg", "message"],
  ["gpx", "route"], ["kml", "route"], ["kmz", "archive"],
]);

function personalKind(file) {
  const suffix = file?.name?.match(/\.([^.]+)$/)?.[1].toLowerCase();
  return personalType(file?.type) || fileKinds.get(suffix);
}

// Inspect only format metadata. An accompanying thumbnail or URL is not
// permission to publish anything from the same contact, invitation or route.
function hasPersonalTransfer(transfer) {
  return Array.from(transfer?.types || []).some(personalType) ||
    Array.from(transfer?.files || []).some(personalKind) ||
    Array.from(transfer?.items || []).some(item => personalType(item.type) ||
      (item.kind === "file" && !transfer.files?.length && personalKind(_clipboardGetTransferFile(item))));
}

// Only the explicit local review may read a structured clipboard string.
// No plain-text scanning or interpretation of adjacent HTML.
function personalFiles(transfer, files) {
  const selected = files.filter(personalKind);
  if (selected.length) return selected;
  return Array.from(transfer.types || []).filter(personalType).map(type => {
    const text = _clipboardReadDataTransferText(transfer, type);
    return new File([text.length <= maxSource ? text : ""], "excerpt", {type});
  });
}

function extractFields(kind, text) {
  const fields = [];
  function add(label, value) {
    const clean = value?.replace(/[\p{Cc}\p{Cf}]/gu, " ").trim();
    if (clean && clean.length <= 160 && !/[<>]|(?:https?|data|mailto):/i.test(clean)) fields.push({label, value: clean});
  }
  if (kind === "calendar" || kind === "contact") {
    const section = kind === "calendar" ? "VEVENT" : "VCARD";
    const labels = kind === "calendar" ? new Map([["SUMMARY", "Title"], ["DTSTART", "Starts"], ["DTEND", "Ends"]])
      : new Map([["FN", "Name"], ["NICKNAME", "Nickname"], ["TITLE", "Title"]]);
    let inside = false;
    for (const line of text.split(/\r?\n/)) {
      if (!inside) {
        inside = line.toUpperCase() === "BEGIN:" + section;
        continue;
      }
      if (/^(?:BEGIN|END):/i.test(line)) break;
      const match = /^([A-Z]+)(?:;TZID=[\w/+-]+)?:(.*)$/i.exec(line);
      const key = match?.[1].toUpperCase();
      if (!labels.has(key)) continue;
      add(labels.get(key), match[2]);
      labels.delete(key);
    }
  } else if (kind === "email") {
    // Only a simple, unencoded text body. Keep every header out of the UI.
    const parts = text.split(/\r?\n\r?\n/, 2);
    if (/^Content-Type:\s*text\/plain(?:;|$)/im.test(parts[0]) && !/^Content-(?:Transfer-Encoding|Disposition):/im.test(parts[0])) {
      add("Opening line", parts[1]?.split(/\r?\n/)[0]);
    }
  } else if (kind === "route" && !/<!/i.test(text)) {
    // No XML parser, entity expansion, coordinates, network links or icon loading.
    add("Route name", /<name>([^<&]{1,160})<\/name>/i.exec(text)?.[1]);
  }
  return fields;
}

async function excerptFields(file, kind) {
  if (!file.size || file.size > maxSource || kind === "message" || kind === "archive") return [];
  try {
    return extractFields(kind, await bounded(() => file.text()));
  } catch {
    return [];
  }
}

module.exports = {personalExtensions, personalKind, hasPersonalTransfer, personalFiles, excerptFields};
