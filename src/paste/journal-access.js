const {policy} = require("../storage/authority");
const {refuse} = require("../storage/budgets");

const unavailable = "Check the Journal and its readers. Protected uploads need one existing world Journal or page.";

// A page can override its parent's ownership. For a new inherited page,
// bind storage to the existing entry. Never derive readers from a map pin.
function journalAccess(doc) {
  const config = policy();
  const settings = JSON.stringify(config);
  const user = game.user;
  const owner = doc?.uuid;
  const entry = doc?.documentName === "JournalEntryPage" ? doc.parent : doc;
  function observers() {
    if (!owner || !entry?.id || entry.documentName !== "JournalEntry" || entry.pack ||
        game.journal?.get?.(entry.id) !== entry || doc.uuid !== owner ||
        (entry !== doc && (doc.parent !== entry || entry.pages?.get?.(doc.id) !== doc)) ||
        typeof doc.testUserPermission !== "function") refuse(unavailable);
    const ids = game.users.filter(u => doc.testUserPermission(u, "OBSERVER")).map(u => u.id).sort();
    if (!ids.includes(user.id)) refuse(unavailable);
    return ids;
  }
  const readers = config ? observers() : null;
  function checkAccess() {
    if (game.user !== user || JSON.stringify(policy()) !== settings ||
        (readers && JSON.stringify(observers()) !== JSON.stringify(readers))) refuse(unavailable);
  }
  return readers ? {owner, readers, checkAccess} : {checkAccess};
}

// New PDF Notes explicitly grant the world Observer access. If any pin
// links to an existing Journal, all destinations must share that Journal.
function linkedJournalAccess(documents) {
  const {_clipboardGetAssociatedTextNoteData} = require("../notes");
  const ids = new Set(documents.map(doc => {
    const link = doc.documentName === "Note" ? doc : _clipboardGetAssociatedTextNoteData(doc);
    return link?.entryId || null;
  }));
  if (!ids.size || (ids.size === 1 && ids.has(null))) return;
  return journalAccess(ids.size === 1 && game.journal.get([...ids][0]));
}

module.exports = {journalAccess, linkedJournalAccess};
