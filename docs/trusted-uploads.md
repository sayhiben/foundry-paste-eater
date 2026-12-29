# Trusted uploads and download attachments

This is an optional deployment for administrators who control their Foundry host. Installing Paste Eater does not install or configure a server. Existing worlds use **advisory** checks with the usual Foundry destination. Leave **Trusted upload service** at `{}` or use `{"mode":"advisory"}` for that behavior.

## What the switch covers

| Write path | Advisory mode | Required mode with a compatible authority |
| --- | --- | --- |
| Paste Eater paste, direct reads, dropped files, upload buttons, remote copies, generated previews and approved adapters using its uploader | Client checks before the Foundry upload | Client checks and independent approval at the vault |
| Paste Eater action inside a native File Picker grid | Writes only to the focused authorized directory | Declines when the vault cannot represent that exact source and directory |
| Native File Picker uploads and native editor image handling | Unknown | Unknown |
| Other systems and modules, including native importer submissions | Unknown | Unknown |
| Direct writes to User Data, S3, Forge or other storage clients | Unknown | Unknown |

User Data, configured S3-compatible storage and Forge retain their normal advisory behavior. No backend is presumed private based on a bucket, folder, Journal ownership or message recipients. This implementation offers an independently authenticated SQLite vault. It cannot impose a quota or change ACLs on an existing native provider. Old references and known roots remain in place. Vault usage is separate from native root reports. Request body caps are transport limits. Backend-wide usage remains unknown.

A GM can run the following in the browser console to check the current session. It checks reachability and declared capabilities. It cannot certify the host's independent policy or estimate remaining disk space.

```js
await game.modules.get("foundry-paste-eater").api.getUploadCoverage()
```

## Install the authority separately

Use [the Node 24 service](../host/authority.cjs) in a same-origin host process. The module ZIP does not contain it. Keep its database, write-ahead log and credentials outside all served folders. Route `/paste-eater/v1/*` to the returned `handle(request)` function with a standard Web Request and return its Web Response. Keep the default prefix. Use an authenticated HTTPS origin, enforce body and request-rate limits before buffering, preserve the Origin and Content-Length headers and disallow cross-origin calls. Use one local SQLite file shared by the service workers for a backend. Close each worker's connection with `close()` on shutdown.

The host must supply four callbacks. No default trusts declarations sent by a browser.

1. `authenticate(request)` resolves the live session to a host-owned `{user, role, world, backend}` with stable identifiers. Reject unverified sessions and revoked users. Enforce role limits against this identity.
2. `authorize(person, hint, detected)` independently checks write permission, field, current document, ownership, actual intended audience and storage destination. On review, `detected` is absent. On upload, validate the detected format and effective bytes as well. The hint is untrusted, including its role, proposed path, owner, field, readers, size and extension. Resolve the context from a trusted source or refuse. A field-specific exception requires independent evidence. In particular, a browser cannot prove it is editing a portrait or addressing a particular whisper. Refuse any unverified exception or private audience.
3. `inspect(bytes)` uses a host-side parser appropriate for each approved format. Verify the complete input, including active content and expansion limits. Return a canonical `{type, extension}` only for supported files. Use strictly validated safe media for inline display and require downloads for all other files. Reject unknown, malformed, executable and disguised inputs.
4. `authorizeRead(person, route)` rechecks the live reader against the host's current ownership and reader policy on every retrieval. Resolve restricted Journal access against its current owner UUID. Return exactly `true` only while access remains valid. The frozen reader list is an additional ceiling.

For example, initialize the service in the host with independently implemented callbacks and limits appropriate to its users.

```js
const {createAuthority} = require("./host/authority.cjs");
const cap = {
  bytes: 1073741824, objects: 1000, starts: 60, jobs: 3,
  transfer: 268435456, windowMs: 3600000
};
const vault = createAuthority({
  database: privateDatabasePath, origin: trustedOrigin,
  authenticate, authorize, authorizeRead, inspect,
  quotas: {user: cap, role: roleCap, world: worldCap, backend: backendCap}
});
```

Each quota scope uses the same six positive integer fields. Configure at least one scope. Bytes and objects count retained physical objects. Jobs limit simultaneous operations. Starts and transferred upload bytes use the rolling window in milliseconds. A committed object remains charged even if saving its document fails. Creating a second reference does not store more bytes. Downloads, unrelated backend traffic and failed transport attempts are outside this ledger. The service performs no retention cleanup or cross-user deduplication.

A successful authorization returns a stable object with `verified: true`, `source: "vault"`, a logical `bucket`, a relative `target`, `maxBytes`, `download` and `readers`. Set `maxBytes` to at most 67,108,864 (64 MiB). The service rejects larger uploads even if the client or host policy allows them. Include the trusted `owner` when supplied. Use null readers only for files available to every authenticated user of the world. For restricted files provide the exact sorted approved reader IDs including the uploader. Return the same authorization at quote and upload, or decline. The vault stores opaque immutable object IDs behind its authenticated retrieval endpoint. An opaque name alone grants no access.

### Operation lifecycle

A client sends a job UUID, a per-file slot UUID and bounded intent metadata in `X-Paste-Eater`. The four POST actions are `capabilities`, `quote`, `upload` and `finish`. Only upload contains file bytes. GET on `files/<object>` requires authentication and read approval. Failed checks return a generic denial.

The first quote reserves the **whole operation** against every configured scope. Each additional original, preview or derivative must fit the remaining reserved envelope. The quote itself does not upload. An immediate transaction commits immutable bytes and reduces reserved capacity together. A retry of the same slot and bytes returns the same object and counts the additional upload traffic. Conflicting bytes are refused. Finish releases unused capacity on success or cancellation. Expired reservations stop counting after five minutes by default. Restarting preserves committed objects and in-flight reservations. A new paste generates a new job. Check the original destination before retrying a failed document save.

## Configure a world

After testing the service in a disposable world, a GM can set **Trusted upload service** to a policy such as the following. This example permits chat and restricted handout routes. Other targets stop until explicitly covered.

```json
{
  "mode":"required",
  "bytes":16777216,
  "objects":4,
  "handouts":["txt","csv","tsv"],
  "routes":[
    {"field":"chat","audience":"public","source":"vault","bucket":"public","prefix":"shared"},
    {"field":"chat","audience":"restricted","source":"vault","bucket":"private","prefix":"messages"},
    {"field":"handout","audience":"restricted","source":"vault","bucket":"private","prefix":"journal"}
  ]
}
```

Each route can additionally select `role` and exact MIME `type`. Use non-overlapping rules. Exactly one route must match and the trusted host must confirm that route. With organized uploads the approved prefix retains the normal context, user, month and any approved adapter subfolder. For example, a chat PDF follows the chat policy and uses the PDF folder. Canvas media stays in the canvas folder and Actor art in document-art. Flat organization uses the prefix alone. Review the proposed bucket and path before upload. Missing authority, ambiguous rules, exhausted capacity, a stale destination or mismatched readers stop the workflow. There is no public or alternate provider retry.

### Attach a download

Saving a changed handout allowlist refreshes the chat controls. Reopen an existing Journal editor to update its toolbar. Only enabled handout types appear in the file chooser. Choose **Attach a download** beside an empty chat composer or in a supported editable Journal text page. Review the filename, detected type, final byte count, readers and approved storage location. The chat action sends one card. The Journal action inserts one undoable link for the existing page. The server forces an attachment response. Ordinary pasted text, native imports and PDFs keep their own paths.

The initial allowlist supports UTF-8 TXT, CSV and TSV up to 4 MiB, subject to smaller configured limits. The client rejects binary, archive, markup and formula-like content. The host must also check the bytes. Export other files to PDF locally, paste the text or use a link you already control. No file is sent to a conversion service.

## Verification limits

[Host tests](../test/unit/host-service.spec.js) use two database connections, synthetic principals and a deliberately limited test parser. [Client tests](../test/unit/authority.spec.js) cover publication, cancellation and failures with simulated responses and send a restricted TXT through the service in memory. The [three-session browser test](../test/playwright/trusted-downloads.spec.js) exercises Foundry’s GM message mode with the real SQLite service and test identities. A Player and GM received identical CSV bytes, another Player was denied and revoked access stopped the GM’s next request. No production authentication provider, public server or native storage gateway was configured. Verify all four callbacks, revoked access, concurrency and every independently writable path at deployment.
