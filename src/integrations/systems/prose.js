// Transform only ordinary prose. Bracket depth matters for nested PF2e
// damage expressions, Foundry link labels and Markdown destinations.
function prose(raw, convert) {
  if (typeof raw !== "string" || raw.length > 65536 || /<[^>]+>|^ {4}\S|^\s*~~~/m.test(raw)) return raw;
  // Brackets inside JSON strings do not end the surrounding object or
  // array. Leave complete JSON values to the editor, including string data.
  if (/^\s*["[{]/.test(raw)) {
    try {
      JSON.parse(raw);
      return raw;
    } catch { /* Ordinary prose may start with a link or an inline roll. */ }
  }
  const chunks = [];
  const close = {"[": "]", "{": "}"};
  let start = 0;
  for (let i = 0; i < raw.length;) {
    const c = raw[i];
    const link = c === "(" && raw[i - 1] === "]";
    if (!(c in close) && !link && c !== "`" && !/^https?:\/\//i.test(raw.slice(i, i + 8))) {
      i++;
      continue;
    }
    chunks.push(convert(raw.slice(start, i)));
    const from = i;
    if (c === "`") {
      while (raw[i] === c) i++;
      const end = raw.indexOf(raw.slice(from, i), i);
      if (end < 0) return raw;
      i = end + i - from;
    } else if (link || c in close) {
      const closing = link ? ")" : close[c];
      let depth = 1;
      while (++i < raw.length && depth) {
        if (raw[i] === c) depth++;
        if (raw[i] === closing) depth--;
      }
      if (depth) return raw;
    } else {
      while (i < raw.length && !/\s/.test(raw[i])) i++;
    }
    chunks.push(raw.slice(from, i));
    start = i;
  }
  return chunks.join("") + convert(raw.slice(start));
}

module.exports = {prose};
