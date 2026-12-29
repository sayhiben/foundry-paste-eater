# Attachment limits and optimization

**Implementation notes and proposals for [ADM01–ADM10](attachments.md).** Numerical presets below are starting points for administrators to test, not Foundry limits. One KiB is 1,024 bytes. One MiB is 1,048,576 bytes.

## What exists

In Paste Eater 1.4.2, [settings](../src/settings/schema.js) gate actions by role. [Destination selection](../src/storage/destination.js) supports User Data, Forge and configured S3 storage. [Uploads](../src/storage/upload.js) use versioned names. [Remote downloads](../src/storage/remote-url.js) read whole responses into blobs. [Media helpers](../src/media.js) handle placement dimensions, SVG dimensions and still GIF conversion. Shrinking a Tile on the map does **not** shrink the uploaded bytes. The [audit](../src/support/media-audit.js) counts known world references. It cannot certify free space or identify files safe to delete.

Foundry 14.371 has [File Picker permissions](https://foundryvtt.com/article/file-picker/), [allowed extensions](https://foundryvtt.com/api/v14/variables/CONST.UPLOADABLE_FILE_EXTENSIONS.html) and a [picker API](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html). The installed picker checks writable locations and has handling for oversized requests. Actual upload limits also depend on the host, proxy, storage provider and account. The development build adds local optimizations and an optional [host service](trusted-uploads.md).

## ADM01 · Effective rules

**Current build** · The GM-only **Uploads** menu stores a sparse world profile, separate from Paste defaults. Each row is a JSON object. The first row is a declared host ceiling. It cannot prove host enforcement or grant access. Additional rules are optional. Reset removes a rule. Preview examples replaces the pending list and keeps the saved host ceiling. Compare before saving or cancel to discard. Export omits user-specific rules and attribution text. The support report masks the profile.

| Field | Accepted values |
| --- | --- |
| Match | Optional `family`, `field`, `format` (lowercase, e.g. `jpeg`), `mime`, `destination` (`data`, `s3`, `forgevtt`), `role` (Foundry role key), `user` (ID). Omit all to apply worldwide. Use the example selectors for supported targets. |
| Mode | `retain`, `review`, `optimize` or `deny`. A requested transform needs local support. An impossible result stops the upload. |
| Hard limits | Positive `source` and `output` bytes, `edge` pixels, `pixels` area, `minWidth`, `minHeight`, `minGrid` pixels per square, `scale` (none, down, up, both), `maxScale` factor, `quality` floor from above zero through 1, arrays of `codecs` (output formats) and `destinations`. No backend switching. |
| Image preferences | Up to four `qualities`, optional `attribution` text and boolean `pixelArt`, `lossless`, `stripMetadata`, `keepOriginal`. Keeping the original forbids substitution. No duplicate is saved. |

For example, `{"family":"image","field":"chat","role":"PLAYER","mode":"deny"}` stops Player image uploads to chat. Every applicable hard limit, including Attachment limits, stays in effect. Specific preferences rank field, format or MIME, family, user, role and destination in that order. The panel rejects conflicting ties and empty intersections. For a file shared across two fields, such as audio posted in chat, each field resolves its own mode. A denial on either field blocks the upload. Otherwise, review on either field prompts once before writing. With `keepOriginal`, a verified SVG retains its exact bytes even when it has only a viewBox. Optional previews can be skipped when the rules would require a separate review.

For converted images, both the source and the encoded file must meet the upload restrictions. A JPEG that may only become PNG cannot be uploaded when PNG is denied. If another permitted format fits, the encoder can use that format within both sets of limits.

**Design guidance.** Start with one recommended profile and a searchable exception list. Show an example file’s proposed output, storage location, maximum bytes, applicable authority and rule source. Support reset, export without secrets and a comparison before applying changes to existing worlds. Use one unobtrusive result for automatic work. Explain only decisions requiring intervention.

- Configure the server ceiling, then world defaults, media family, validated format or MIME, destination type and specific field. Within a matching rule, allow scope by role or user. Apply the most specific preference, with explicit field plus format ahead of field alone. Reject contradictory ties when saving.
- Distinguish inherited preferences from **hard** restrictions. Apply every matching hard restriction. The smallest maximum, largest minimum and intersection of allowed formats and destinations win. A deny wins. Reject impossible combinations. No GM exemption from server policy. Allow a high-resolution exception only inside the hard limits.
- For each rule choose retain, optimize automatically, request review or decline. Set min/max dimensions, permitted scale direction, quality floor, codecs, byte budgets and original retention independently. Preserve intentional native editing and existing destination choices. A player cannot weaken a rule.

## ADM02 · Input, output and work budgets

**Current build.** The world setting **Attachment limits** accepts sparse JSON. Use positive integers except for `previewPages`, which accepts 0 or 1. Invalid rules stop attachment processing. Use `{}` to reset. The limits apply to one Paste Eater gesture. The workflow lock allows one active paste per client. There are no automatic upload retries. Choosing another file starts a fresh check.

| Key | Default | Meaning |
| --- | --- | --- |
| `files` | 32 | Number of offered files or clipboard items, including unselected items |
| `source` / `input` | 67108864 / 134217728 | Bytes per source and combined input, including each representation read by the scene tool and any linked file it downloads |
| `network` | 67108864 | Downloaded bytes. Inline data and optional page checks also have fixed ceilings of 16 and 8 MiB respectively. |
| `output` / `stored` | 67108864 / 83886080 | Bytes per stored artifact and in total, including an optional PDF preview |
| `edge` / `pixels` / `framePixels` | 16384 / 64000000 / 256000000 | Longer side, pixels per decoded image and cumulative animation canvas pixels |
| `memory` | 536870912 | Estimated bytes for a decoded RGBA surface and one scratch buffer. Browser internals may use additional memory. |
| `seconds` / `pages` | Off | Maximum playback duration or PDF page count. When enabled, a missing duration or unavailable PDF.js parser stops the import. |
| `timeoutMs` | 30000 | Time allowed for a download or local processing step, in milliseconds. The scene read and media metadata checks retain their shorter ceilings. |

**Design guidance.** Resolve target, permission and destination before expensive work. Limit individual source bytes, aggregate bytes and file count per gesture, downloaded bytes, stored bytes per artifact and total stored bytes including previews. A local 10 MB file can be allowed for **local processing** even when the upload ceiling is 256 KiB. Never upload the large original first.

Read bounded headers before decoding. Cap width, height, pixel count, total animation frame pixels, duration, page count, processing time, parallel jobs and decoded memory including scratch buffers. For example, one 4,096 × 4,096 RGBA8 image already takes 64 MiB before resizing. Reject or defer safely if a required limit cannot be checked. Stop on cancellation and release resources.

Treat response headers as hints. Count actual bytes from a [stream reader](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream/getReader) and [abort](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort) on overflow or timeout. Check redirects and MIME changes. Apply the same rules to inline data, remote preview images, alternate clipboard representations and imported URLs. An external link may remain editable text. Never silently switch a denied upload to a remote embed.

## ADM03 · Automatic avatar and portrait optimization

**Current build.** The following optional image rules take effect only after GM review. They apply to supported receivers. Adding a rule for a card does not add a card receiver.

| Example target | Local source maximum | Long edge | Stored maximum | Preferred result |
| --- | ---: | ---: | ---: | --- |
| Small icon or preview | 8 MiB | 256 px | 96 KiB | Transparent WebP or PNG |
| User avatar (AR10) | 16 MiB | 512 px | 256 KiB | WebP |
| Actor portrait or Token (AR02, CA07) | 16 MiB | 1,024 px | 512 KiB | WebP, preserve alpha |
| Card face or illustrated handout (CT09, JO05) | 24 MiB | 2,048 px | 2 MiB | Favor legibility, allow lossless |

The example rules use `stripMetadata: true` to encode fresh pixels even for a small still. Set it to false only when retaining a compliant original with its metadata is appropriate. For required credit, enter the approved text in `attribution` and allow PNG. This writes that text as a UTF-8 Copyright field. Check the artwork's licensing terms first. Other source metadata is discarded on conversion. An animation that would require conversion is refused. The existing still-GIF texture route remains separate.

For a custom avatar rule, use `{"field":"avatar","family":"image","mode":"optimize","source":16777216,"edge":512,"output":262144,"codecs":["webp","png","jpeg"],"quality":0.72,"qualities":[0.86,0.80,0.72],"stripMetadata":true}`. Use `minWidth` and `minHeight` to enforce a readability floor in pixels.

1. For a **10 MB, 4,000 × 3,000** still photo, validate type and work limits, apply [orientation once](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap), convert to a consistent display color space and remove GPS, camera details and embedded thumbnails. Preserve attribution where required.
2. Fit within both axes without cropping or stretching. The avatar becomes **512 × 384** in landscape orientation. The browser's high-quality canvas filter works on premultiplied alpha. Keep pixel art on a separate profile.
3. Try [WebP with transparency](https://developers.google.com/speed/webp/docs/compression) at encoder quality 0.86, then 0.80 and 0.72. Measure actual output each time. Retry from the source at successively smaller dimensions down to a configured readability floor. At most four sizes and four quality settings per lossy codec are attempted. Quality numbers vary by encoder.
4. Check the [actual encoded MIME](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob), bytes, dimensions, alpha and successful decode. Permit PNG for lossless or transparent fallback and JPEG only for opaque artwork. Upload one compliant result with matching extension. If none fits, explain the failing limit. Never fall back to the oversize original. Save through the normal form lifecycle.

## ADM04 · Maps and legibility

**Current build.** Match `field` to the receiving artwork. Each entry below is an example for the GM's upload rules. Omit any rules you don't need. A matching format exception may narrow the allowed outputs. Other applicable limits still apply.

| Goal | Rule |
| --- | --- |
| Fit a square-grid map while keeping at least 64 source pixels per grid square in the result | `{"field":"map","family":"image","mode":"optimize","edge":8192,"pixels":32000000,"output":16777216,"minGrid":64,"scale":"down","lossless":true}` |
| Preserve a handout's exact bytes, rejecting an unreadably small image | `{"field":"handout","family":"image","mode":"retain","minWidth":800,"minHeight":600}` |
| Fit PNG sprites on Tiles to a minimum width of 32 px with at most 2× integer enlargement | `{"field":"tile","format":"png","mode":"optimize","minWidth":32,"scale":"up","maxScale":2,"pixelArt":true}` |

`minGrid` needs a known square grid on the receiving Scene or Level. Paste Eater divides the stored Scene dimensions by its grid size. It stops when the scale is unavailable. Confirm that the artwork spans that grid and save any pending grid edits before using the rule. A change to artwork leaves the existing Scene, Level, Token and Tile transforms to Foundry. [Initial placement](https://github.com/sayhiben/foundry-paste-eater/issues/7) remains separate.

Choose `scale` from `none`, `down` (default), `up` or `both`. Enlargement also requires a minimum dimension and a `maxScale` above 1. The optimizer preserves compliant originals when metadata rules permit it. For resized stills, `lossless` uses PNG and checks decoded pixels. This protects the rendered output from further compression loss. Reducing dimensions can still remove detail. Set `scale` to `none` to preserve pixel dimensions.

Enlarging a photo uses bicubic interpolation and cannot recover missing detail. Pixel art uses nearest-neighbor integer enlargement and PNG. A 16 px sprite can become 32 px with a 2× cap. Requiring a width of 33 px would need 3× and stops the upload. Pixel art is never automatically reduced. Keep a separate rule for art that may shrink.

## ADM05 · Animation, clips and audio

In the development build, enter a JSON array under **Audio, video and animation limits**. The default `[]` adds no track overrides. Matching rows all apply. The following example limits chat WebM to 720p, caps voice notes and allows up to two channels for other audio.

```json
[
  {"field":"chat","format":"webm","width":1280,"height":720,"fps":30,"seconds":60,"bytes":12582912},
  {"field":"chat","format":"ogg","codecs":["opus"],"channels":1,"sampleRate":48000,"bitrate":64000},
  {"field":"audio","channels":2,"sampleRate":48000},
  {"field":"tile","format":"gif","seconds":15,"fps":30}
]
```

Use the normalized MIME subtype for `format`. The codec list applies to each track, so include both video and audio codecs for a clip with sound. Bitrate is the per-track average in bits per second, including separate WebM alpha data. Frame rate limits use the shortest frame interval. PNG and APNG rules both apply to animated PNG. Dimensions are displayed pixels after rotation. The checks inspect track timing and dimensions, and count a single animation pass. MIDI uses event data and byte limits. For ordinary audio and video, qualifying files keep their original bytes, orientation, alpha and sync. Unsupported or over-limit tracks require local export. There is no background transcoding, playback, downmixing or external service.

For animated GIFs, review looping WebM or a still PNG on eligible targets. Conversion is local and limited to 60 seconds, 600 frames, a 4096 px edge, 64 million frame pixels and the configured work budget. The browser must be able to decode, encode and play the result. Cancel or choose a still if the browser lacks support.

## ADM06 · Documents and derivatives

**Current build.** Add any of these keys to **Attachment limits**. The normal work, output and total stored limits also apply.

| Key | Default | Meaning |
| --- | --- | --- |
| `previewPages` | 1 | Render page one when available. Set 0 to skip it. |
| `previewEdge` / `previewPixels` | 512 / 256000 | Maximum edge and pixel count. PDF thumbnails also stay within 360 px wide. |
| `previewMs` | 5000 | Local preview generation time in milliseconds |
| `previewBytes` | 1048576 | Maximum encoded preview or poster size |

The module uploads an accepted PDF byte for byte. It tries one local PNG thumbnail in the same folder for standalone handouts and ordinary public cards. A missing renderer, tight budget or failed thumbnail uses the generic icon. Private and captioned chat, linked Journals and source-only edits skip thumbnail generation. A chat audience restricts the card and Journal. Access to the original object still depends on the host.

The retained total counts original files, required derivatives, previews and posters. No poster is generated today. Image conversion stores a single result. Matching pickers keep validated fonts, standalone models and compressed textures intact. SVG content and complexity checks precede rendering. A failed or stale workflow reports any acknowledged upload bytes for investigation without deleting anything. An interrupted network request may leave storage in an unknown state.

## ADM07 · Destinations and privacy

Allow an approved source, bucket and prefix per context, including separate paths for chat, portraits, maps, audio and handouts. Validate the actual path and write permission. Respect an explicitly focused picker’s current directory when permitted. Stop on a conflicting destination. Preserve the old root for reporting without moving existing references.

Confirm reader access separately from chat visibility. A private whisper cannot make a public object private. Require an access-controlled destination for protected media and its previews or block delivery. Keep credentials on the host. Check [S3 configuration](https://foundryvtt.com/article/aws-s3/) and [Forge asset allowances](https://forums.forge-vtt.com/t/the-assets-library/574) for the real deployment.

## ADM08 · Concurrent usage and duplicates

Set budgets per user, role, world and backend, plus burst rate, concurrent uploads and rolling transfer allowance. A trusted authority reserves enough for the full operation before writing. Commit actual bytes, release unused capacity and expire abandoned reservations. Make retry idempotent. On partial failure reconcile confirmed stored bytes and mark unattached objects for review.

Use unique object keys and [conditional creation where supported](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html). Reuse identical final assets only within a verified common access and retention boundary. Count physical storage once, document references separately and transfer on each actual transfer. Never disclose whether a private file exists to an unrelated user.

## ADM09 · Reporting and retention

**Current build.** GMs can refresh **Uploaded Media Audit** and export JSON without writing to storage or world documents. The same GM check applies to the three support API methods. The audit separates three measurements.

- **References** count visible fields on Actors, scene objects, sounds, PDF pages and chat cards, plus already loaded visible pack index art. An asset label groups matching paths within this report. Other systems, unloaded documents, aliases, shared paths across buckets and other worlds can make those associations incomplete. The export omits document titles. Support bundles omit verbose log details.
- **This session** counts acknowledged upload bytes and estimates transfer from attempted payload sizes for the latest 100 Paste Eater operations with writes on this GM client. Reloading clears this history. An unconfirmed attempt may have reached storage. A missing visible reference can mean a staged edit, hidden field or failed save. Check before retrying.
- **Host report** shows the selected root’s measured usage, limit, remaining budget and timestamp only when supplied by an integration. Warnings start at 80% of measured capacity. Readings older than 24 hours are stale. Missing or conflicting readings leave usage unknown. A stale reading never supplies current remaining space.

Filter by known root, artifact, sharing status and minimum age, then choose **Refresh**. Only isolated, unreferenced temporary staging with current evidence of exclusive use qualifies for investigation. Unknown ages are excluded from positive age filters. References, shared objects, handouts and uncertain uploads cannot qualify. No group is a deletion list.

**Optional host integration.** A trusted adapter can listen for the synchronous Foundry hook `foundryPasteEaterUsage(rootKey, accept)`. Call `accept` once with a cached snapshot for that GM and exact root. Omit credentials, object names and URLs. The module supplies no provider scanner. For example, a snapshot may contain

```js
{
  rootKey: "data||shared-art",
  measuredAt: 1798761600000,
  usedBytes: 800000,
  limitBytes: 1000000,
  shared: true,
  staging: [{count: 2, bytes: 1000, newestAt: 1796083200000, isolated: true, unreferenced: true}]
}
```

Use integer milliseconds since the Unix epoch and nonnegative integer bytes. The root key comes from the audit’s `uploadRoots`. Omit optional `limitBytes`, `shared` or `staging` if unknown. Up to 100 staging groups are considered. Supply `shared: false` only for exclusive roots, and mark staging unreferenced only after a complete independent check. These values are advisory. A GM macro can use `collectMediaAuditReport({rootKey, kind: "preview", days: 30, sharing: "shared"})`.

Default to report-only. Any future cleanup needs a separate authorized workflow with a preview, scope, grace period, recheck, backup and tested restore. Apply [provider lifecycle rules](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html) only to isolated, explicitly disposable objects. Never expire live handouts or shared assets based on age alone.

## ADM10 · Enforcement boundary

The [trusted host guide](trusted-uploads.md) covers the optional same-origin vault, required mode, quota accounting, explicit downloads and paths outside the module.

Apply one policy to Paste Eater paste events, explicit reads, drop, chooser, imported links, previews and registered adapters. A client module can optimize early and refuse its own actions. Hard installation-wide enforcement requires a trusted upload authority that verifies identity, role, content, destination, byte limits and quota for every relevant path. A reverse proxy can limit request bodies independently. It cannot infer the intended portrait field from an ordinary file upload. See [upload validation guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

Label coverage for native File Picker, native rich-editor uploads, system and third-party modules and direct backend writers separately. Do not claim enforcement where integration is absent. Preserve native image handling without duplicate uploads. Fail closed for a required authority that is unavailable. Display advisory-only status clearly where a host cannot provide hard enforcement.

## Acceptance checks

| IDs | Test and expected observation |
| --- | --- |
| ADM01, ADM02 | Apply a broad image cap, stricter avatar rule and GM exception. Verify effective limits and denial at one byte over each bound. Test missing length, cancellation, excess decoded pixels and a multi-file batch. No unrelated writes. |
| ADM03, ADM04 | Run the 10 MB portrait, a transparent icon, rotated phone photo, tiny pixel sprite and labeled map. Verify final bytes on storage, orientation, alpha edges, readability and unchanged placement. Reject an impossible quality floor. |
| ADM05, ADM06 | Exercise multi-frame motion, audio-only WebM, stereo ambience, unsupported encoder, signed PDF and an oversized preview. Verify actual frames, duration, channels, intact originals and exact artifact counts. |
| ADM07, ADM08 | Race two permitted users for the last available space, then cancel and retry. Check destination, duplicate accounting, access as a bystander, provider denial and failure between upload and document save. |
| ADM09, ADM10 | Compare native and module routes. Simulate an unavailable quota service, a shared reference and a stale report. Verify no silent bypass of required checks, no unintended deletion and no sensitive diagnostics. |

Record each browser and host separately using the [platform guide](clipboard-platforms.md). These are proposed checks. No client, backend or service is certified by this document.
