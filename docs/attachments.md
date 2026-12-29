# Attachment inventory

The [target inventory](paste-targets.md) starts from focus. This index starts from what someone copied. IDs stay stable when adding new cases. The target column points to examples in the inventory. A type in this index is a candidate to recognize, including things that should stay text or be declined.

**Foundry 14.371 · Paste Eater 1.5.0 and development changes · 29 December 2026**

[Link decisions](link-attachments.md) · [File and MIME support](file-attachments.md) · [GM controls](attachment-policy.md) · [Client verification](attachment-verification.md) · [Open issues](https://github.com/sayhiben/foundry-paste-eater/issues?q=is%3Aissue%20label%3Aenhancement)

Run `node scripts/check-paste-targets.js --html` and open `docs/attachments.html` to filter by source, target, MIME or issue. The table records **proposed** behavior. Detailed guides above separate current handling from feature requests. Use this checklist and the [proposed routing checks](clipboard-platforms.md#proposed-routing-checks) to test inputs. A missing or ambiguous MIME needs confirmation from the actual payload, receiver and browser.

**Default rule.** A reference to a page stays an editable link. For eligible public messages, admins could enable a single removable preview. No page preview request in a draft, private message or signed link by default. A verified file follows its intended destination and storage rules. Preserve normal typing, browser shortcuts, native editor support and the selected audience. Use an explicit nearby action for an ambiguous import. A declined action must never fall through to the map.

**Maintenance.** Keep IDs stable. Add a row, test each relevant focus ID against an incompatible neighbor, and link an independently actionable issue. Cross-check the [attachment client record](attachment-verification.md) before marking a platform verified. Update real-world evidence separately from automated probes.

**Integration uploads in 1.5.0 ([#113][113]).** The [upload helper](../src/storage/gesture-uploads.js) shares one request for the same file and declared subfolder during a paste, including a failed request. The selected adapter can reuse that result in its document callback. The helper blocks new uploads at this point. The [upload tests](../test/unit/gesture-uploads.spec.js) cover cancellation, identical or converted filenames, changed permissions and storage limits. These checks apply to writes through Paste Eater's API.

**In development after 1.5.0.** [Quick Insert][114] protects the query before clipboard inspection. [Tagger][115] adds tags to new editable placeables without another upload. At a supported directory or sheet import control, the [system registry][126] can offer review of one UTF-8 JSON file up to 2 MiB. The chosen adapter checks the file before showing a preview. Cancel leaves the world unchanged. Compare each package alone and in the [relevant combinations](../TESTING.md#module-and-system-combinations) for [#137][137].

## Links and remote content

| ID | Input or representation | Example targets | Proposed default | Verify | Issues |
| --- | --- | --- | --- | --- | --- |
| URL01 | Bare URL, text/uri-list, HTML anchor, URL plus caption, Markdown, multiple links | WI04 CH02 ED01 CA05 | Keep prose, selection and link labels intact. Promote only one unambiguous standalone asset. | Paste a headline, two links and a caption. Verify caret, undo, zero requests and zero posts. On canvas, compare a CSV or JSON link with an explicit file import. | [#4][4] [#5][5] [#20][20] [#38][38] |
| URL02 | HTTP redirects, URL shorteners, extensionless or misleading files, query parameters, fragments, signed and negotiated representations | WI05 FS02 CH01 CH02 CA05 CA12 | Classify the final response within byte limits. Keep the source link separate from candidate assets. | Recheck the paste rule for a PNG link returning WebM before upload. Compare a page link with an extensionless image at a login redirect. Test empty and partial bodies, a 404 during draft editing and a denied upload. | [#2][2] [#3][3] [#18][18] [#38][38] [#41][41] [#44][44] |
| URL03 | Open Graph, social cards, oEmbed, multiple images and videos, JSON-LD, metadata conflicts or absence | CH01 ED06 JO04 | Offer one optional metadata card for a public page. Keep the source as the click target. | Two og:image tags plus a player. Verify one card and no active HTML. | [#43][43] |
| URL04 | Normal article, current news, blog, wiki, paywall, changing headline, syndicated or multilingual pages | CH01 ED06 CA05 | Keep the headline and URL editable. If enabled, show a dated public snapshot without fetching the article body for display. | Test live updates, missing metadata, paywall, translated page and correction. | [#43][43] |
| URL05 | Current build · GIPHY and Tenor shares, GIF search results, stickers, direct animated CDN assets | CH01 CA09 ED01 | Keep a provider permalink. Only an approved GIPHY integration may add its attributed preview. No Tenor API dependency. | Try search, sticker, expired share and direct CDN URL. No implicit rehosting. | [#47][47] |
| URL06 | Reddit text, image, gallery, external post, comments, hosted video and sensitive or private threads | CH01 CH03 ED06 | Current build keeps post, gallery or comment context. Treat external stories as distinct destinations. | Test removed post, spoiler, private community, album and video. | [#48][48] |
| URL07 | X, Bluesky, Mastodon, Threads, Facebook, Instagram, TikTok, Pinterest, LinkedIn, private group and Discord/Slack links | CH01 CH03 ED06 | Current build keeps recognized social permalinks editable. No remote request for private posts, chat links or drafts. | Compare public post, login wall, tracking URL and deleted post. | [#41][41] [#48][48] |
| URL08 | Current build · YouTube, Shorts, Vimeo, Twitch, livestreams, timestamps, playlist and embed URLs | JO06 CH01 ED02 | Preserve watch link and start time. Use a supported player only in an explicit compatible destination. | Check timestamp, playlist, live and blocked provider. No autoplay. | [#24][24] [#49][49] |
| URL09 | Current build · Podcast pages and feeds, SoundCloud, Spotify, Bandcamp, music services and protected streams | AU03 CH01 ED06 | Keep service and episode links. Never extract a protected stream or auto-subscribe. | Distinguish service page, RSS and actual audio file. No playback. | [#49][49] |
| URL10 | Image host album, Imgur, direct PNG/JPEG/SVG/AVIF or negotiated still, thumbnail versus original | CA07 AR01 JO05 ED05 CH01 | Import a verified permitted image only on a compatible target. Keep album and thumbnail distinct. | Try photo with no suffix, multiple candidates, animated original and a CDN link. Review eligible still art after retrieval and before upload. | [#3][3] [#8][8] [#24][24] [#38][38] [#107][107] |
| URL11 | Direct MP4/WebM, MP3/OGG, WAV, PDF or downloadable file link | CA09 CA12 JO06 AU03 JO07 CH01 | Route a true file by bytes, format, permission and target. Drafts keep editable links. | Check PNG, WebM with and without video, WAV and PDF in chat, field and canvas. | [#2][2] [#3][3] [#6][6] [#24][24] [#38][38] |
| URL12 | Cloud sharing page, restricted download, Drive, OneDrive, Dropbox, VTT invite, map, calendar or collaborative document | CH03 ED06 WI05 | Leave private links editable without a request. Keep restricted downloads and share tokens out of previews. | Paste expiring and workspace-only URLs in a whisper. Check logs and requests. | [#41][41] |
| URL13 | Login, forbidden, timeout, CORS, offline, tracking pixel, expiring or private link, unsupported scheme and local endpoints | WI05 EX07 CH02 | Leave the URL editable in chat. Avoid creating a Note on a failed media import. No implicit proxy or privilege change. | Test denied redirect, private destination, CORS, timeout and offline mode. | [#3][3] [#41][41] |
| URL14 | Current build · Archive snapshot, map tile service, interactive embeds, model viewer, external HTML widget, HLS/DASH and player manifests | CH01 EX03 ED06 | Keep a link or use an explicit trusted integration. Never insert returned widget markup. | Verify no manifest traversal, iframe, automatic download or execution. | [#36][36] [#49][49] [#59][59] |

## File and clipboard representations

| ID | Input or representation | Example targets | Proposed default | Verify | Issues |
| --- | --- | --- | --- | --- | --- |
| FILE01 | Plain text, RTF, styled HTML, copied tables, statblocks, Markdown, code, clipboard fragment, emoji, RTL and Unicode · text/plain, text/html, text/rtf, application/rtf, text/markdown | ED01 ED07 ED08 WI02 EX02 JO01 JO02 CH02 CA05 CA10 CA13 CA15 SC13 SC05 CA17 | Use the focused editor. Preserve formatting and Unicode where supported. Keep code literal. CH02 offers a reviewed plain caption with one local attachment. SC05 creates and selects a reviewed briefing. | Try RTL and a linked paragraph. Compare inline Drawing review with native sheet paste. Disable media, then compare shared and distinct text pages. Paste a query into Quick Insert over a selected Token. Compare a recognized system format on the empty map and in chat. Compare one Shadowdark monster with two concatenated blocks and regular notes. | [#4][4] [#10][10] [#11][11] [#16][16] [#19][19] [#20][20] [#23][23] [#25][25] [#30][30] [#33][33] [#39][39] [#40][40] [#114][114] [#126][126] [#127][127] [#128][128] [#130][130] [#131][131] [#132][132] [#133][133] [#134][134] [#135][135] [#136][136] [#137][137] |
| FILE02 | URI lists, inline base64, data URLs, blob URLs, pasted web selections, mixed clipboard flavors, multiple files and directories · text/uri-list, Files | WI04 ED01 CH02 FS01 EX01 EX03 | Keep clipboard formats together per item. Count each file once across items and files. Only ask when several compatible files remain. Inspect file metadata before a choice. Among third-party adapters, only the chosen one gets the files. | Compare two files in a focused picker, a linked PNG, a captioned selection and a path. Veto a PNG plus an unsupported file before the chooser. Cancel Paste As and verify zero reads of file contents or uploads by integrations. Choose one file before showing competing canvas actions. | [#4][4] [#5][5] [#20][20] [#22][22] [#113][113] [#116][116] [#118][118] [#123][123] |
| FILE03 | Screenshot, PNG, JPEG, WebP, AVIF, BMP, TIFF, ICO, clipboard bitmap and empty MIME · image/png, image/jpeg, image/webp, image/avif, image/bmp, image/tiff, image/vnd.microsoft.icon | DI01 DI02 DI03 DI07 AR02 AR03 AR04 AR10 CT02 CT03 DI08 DI11 CA03 CA04 CA07 CA09 CA12 CH01 WI03 CA01 SC01 SC02 SC03 SC04 AR07 AR08 AR09 CT01 CA15 SC10 SC12 SC14 CA17 EX01 EX03 | Check Foundry upload and picker categories against the decoded file. Retain transparency and account for orientation before resizing. | Compare named JPEG, unnamed PNG, ICO and missing MIME. Compare two Levels. Cancel a Token choice. Check scope, native copy and focus. Compare core Tile creation and a registered image action. Verify one upload on selection, none on cancel. Only new placeables receive Tagger tags. Check the crop, full image, alpha and EXIF rotation. Compare Tokenizer with Tidy and stage one MATT path. | [#1][1] [#2][2] [#9][9] [#17][17] [#19][19] [#21][21] [#26][26] [#27][27] [#28][28] [#29][29] [#34][34] [#38][38] [#40][40] [#45][45] [#57][57] [#107][107] [#113][113] [#115][115] [#117][117] [#118][118] [#121][121] [#122][122] [#123][123] [#124][124] [#131][131] [#137][137] |
| FILE04 | HEIC/HEIF, JPEG XL, DNG/RAW, PSD, layered or HDR art and Live Photos · image/heic, image/heif, image/jxl, image/vnd.adobe.photoshop | AR01 CH01 FS02 | Offer an approved local still conversion if available. Otherwise explain export options. | Try rotated HEIC, layered file and unsupported decoder. Never upload by renaming. | [#57][57] |
| FILE05 | GIF, APNG, animated WebP/AVIF, transparent stickers, Lottie JSON and motion fallback · image/gif, image/apng, image/webp, image/avif | CH01 CA07 CA09 AR02 AR05 AR06 AR07 JO05 ED05 | Keep the original GIF on Journal image pages and in Insert Image. Require an explicit fallback for lost motion. | Compare two frames, alpha and timing after reopening. Verify a still PNG on the enabled ring subject. Skip framing. Reject an animation loaded as a still by Sequencer before upload. | [#8][8] [#24][24] [#26][26] [#27][27] [#50][50] [#116][116] |
| FILE06 | SVG, SVGZ, EPS, vector drawing, remote resources or scripts inside an image · image/svg+xml, application/postscript | SC01 CA04 ED01 JO01 JO02 DI01 DI02 DI03 | Inspect local and downloaded SVG before decode. Keep a passive vector, make a transparent PNG, ask or disable SVG through the world setting. | Compare intrinsic-size SVG and a transparent PNG with external, active or compressed input. Check cancel and unchanged replacement geometry. Journal and directory drafts must decline Ask mode before opening another dialog. Verify a viewBox-only SVG under keepOriginal. | [#25][25] [#34][34] [#42][42] [#51][51] [#58][58] |
| FILE07 | MP4, WebM, OGV, M4V, MOV, AVI, MKV, MPEG, 3GP, HEVC, VP9, AV1, alpha and rotation · video/mp4, video/webm, video/ogg, video/quicktime, video/mpeg, video/x-matroska, video/x-msvideo, video/3gpp | DI01 DI07 ED02 JO06 CA04 CA09 CA12 CA17 CH01 SC08 AR05 AR06 AR08 AR09 CT01 | Require a matching container and browser playback data. Use playable compatible originals or permitted derivatives. | Compare paste, drop and picker with misleading names and competing audio links. Check rotation, alpha, muted loop, audio sync, codec and size. Stage a Tile texture and compare the selection. Reject video for a Note icon before upload. Check Tagger on WebM Tile creation and replacement. Play once or persist on two Tokens from one upload. Compare creating a Tile and appending to MATT files. | [#2][2] [#6][6] [#17][17] [#23][23] [#24][24] [#27][27] [#28][28] [#34][34] [#38][38] [#40][40] [#50][50] [#115][115] [#116][116] [#118][118] [#137][137] |
| FILE08 | MP3, AAC, M4A, FLAC, OGG, WAV, Opus, MIDI, WebM, voice notes, AIFF, AMR, WMA and playlists · audio/mpeg, audio/mp4, audio/webm, audio/ogg, audio/wav, audio/x-wav, audio/opus, audio/flac, audio/aac, audio/midi | ED02 JO02 AU01 AU02 AU03 AU08 CA18 CH01 CH06 SC06 CA17 | Distinguish recordings, MIDI and playlists. Preserve format, channels and intended playback. | Compare voice note, unnamed WAV, MIDI, audio WebM and manifest. Check path-only replacement, separate creation, extension, cancellation and playback. Reject incomplete MIDI headers and tracks before upload. With Tagger, only new Ambient Sounds get tags. Compare a Sequencer one-shot with a saved MATT trigger. Record when audio starts and ends. | [#1][1] [#3][3] [#6][6] [#14][14] [#23][23] [#25][25] [#39][39] [#40][40] [#50][50] [#59][59] [#115][115] [#116][116] [#118][118] [#137][137] |
| FILE09 | VTT/SRT captions, transcript, cue sheets, subtitle tracks, podcasts, stream and playlist files · text/vtt, application/x-subrip, audio/x-mpegurl, application/vnd.apple.mpegurl, application/dash+xml | JO06 AU06 EX03 | Current build pairs plain timed captions with a registered clip or shows a local transcript. A manifest is never a raw audio recording. | Try subtitle, transcript, mismatched clip and remote playlist. No automatic requests. | [#59][59] |
| FILE10 | PDF, PDF portfolio, scanned pages, password-protected handout, book, EPUB, comic archive and digital character sheet · application/pdf, application/epub+zip | ED02 JO02 JO07 CA11 CA13 CH03 CA02 SC05 CA17 | Stage the intact PDF without a preview in an editable page. Offer approved non-PDF files as downloads only. | With Notes off, check source bytes and Save versus Cancel. Check text–PDF–text, shared pins, Region paste, signed PDF, preview failure, e-book and private readers. Compare a real PDF index with header and end markers alone. | [#3][3] [#11][11] [#12][12] [#13][13] [#21][21] [#23][23] [#25][25] [#39][39] [#40][40] [#51][51] [#56][56] [#61][61] |
| FILE11 | Word, Excel, PowerPoint, OpenDocument, presentations, exported documents, RTF, Pages, Numbers, Keynote · application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.oasis.opendocument.text | CH01 ED03 FS07 | Only offer an allowed, verified download. Prefer a PDF export when core rejects the original. | Try DOCX, ODT, slideshow and macro-enabled variant. No active preview. | [#56][56] [#61][61] |
| FILE12 | TXT, MD, CSV, TSV, XML, JSON, YAML, GeoJSON, PGN, logs and structured dice tables · text/csv, text/tab-separated-values, application/json, application/xml, application/yaml, application/geo+json | CT07 CA05 DI02 DI03 DI10 JO01 ED07 EX02 EX03 | Keep text native. Review one matching world export in the directory’s Import Data dialog. Identify JSON pasted as text on the canvas without executing it. | Validate quoted CSV, text with formulas and JSON in chat versus Import Data. At a system receiver compare one valid JSON file with malformed UTF-8, excessive nesting, mixed inputs and a file over 2 MiB. Check for zero uploads. Test Shadowdarklings text and one JSON file. Keep native review and check missing sources. | [#33][33] [#35][35] [#56][56] [#113][113] [#119][119] [#124][124] [#126][126] [#128][128] [#129][129] [#130][130] [#131][131] [#132][132] [#134][134] [#135][135] [#137][137] |
| FILE13 | UUIDs, document exports, macros, D&D character data, compendium packs, Universal VTT maps, Foundry package manifests and system-specific interchange | DI10 DI12 EX02 EX03 | Stage one readable UUID in an eligible selector or review a same-system export in Import Data. Never assume import, package installation or code execution. A registered canvas importer may claim a set of .dd2vtt, .df2vtt or .uvtt files. | Compare document link, exported character, map and Macro on unrelated targets. A system receiver must leave Foundry exports to Import Data. Try paste and drop with the importer disabled and Scene creation denied. Enable native canvas paste and check that only an explicit drop can import a map. | [#31][31] [#35][35] [#36][36] [#113][113] [#120][120] [#126][126] [#137][137] |
| FILE14 | Fonts, model assets, FBX, GLB/glTF, OBJ/MTL, STL, USDZ, BASIS/KTX2, spritesheets and companion files · image/ktx2, font/woff2, model/gltf-binary, model/gltf+json | FS05 FS06 FS07 EX03 | Stage a decoded 2D BASIS or KTX2 in a supported texture picker only. A matching File Picker accepts decoded fonts and standalone GLB or OBJ. No sidecar requests. | Try KTX2 on Tile versus portrait, missing model sidecar and WOFF2 in font settings. | [#22][22] [#36][36] [#37][37] [#38][38] [#51][51] |
| FILE15 | Calendar ICS, contacts vCard, email EML/MSG, QR, location, GPX/KML, application-specific clipboards · text/calendar, text/vcard, message/rfc822 | ED08 CH02 EX02 | Attach to draft offers an optional local text excerpt. Keep other typed representations and thumbnails out of automatic posts. Preserve ordinary text and standalone QR images. | Check that location, contact and calendar data cause no automatic post or external request. | [#60][60] |
| FILE16 | ZIP, RAR, 7z, tar, gzip, binary streams, encrypted content, empty or corrupt bytes and unknown types · application/zip, application/octet-stream, application/vnd.rar, application/x-7z-compressed, application/gzip | FS01 CH01 EX03 | Decline unknown or prohibited payloads. Do not expand archives in the paste path. | Compare a valid generic PNG with a renamed ZIP, truncated image and empty drop. Check one local warning on rejection, no writes or extraction. | [#44][44] [#61][61] |
| FILE17 | Script, executable, macro-bearing document, HTML template, shortcuts and OS-specific file promises or local paths · text/javascript, text/html | DI12 FS03 EX07 | Keep legitimate source text editable. Reject automatic execution, local file access and package installation. | Compare code pasted into its editor with a script file, shortcut or macro-enabled document bearing a media MIME. No fallback Note. | [#19][19] [#35][35] [#61][61] |
| FILE18 | Client clipboard representations, browser/OS keyboard, menu, touch, paste box, picker, drop, denial and timing | WI01 WI02 WI03 ED08 WI06 WI08 WI09 WI04 WI07 EX01 | Use the supplied event data. Auto keeps the manual paste box available after denial. Direct reads in Auto and Never expire on blur or after ten seconds. Ignore shell metadata, including filenames supplied with an empty file list. Run integration vetoes during the event. Preserve native behavior on a veto. | Record delivered types, input source, denial, late read and write count per client. Verify that an integration sees the documents from a confirmed scene upload and receives nothing on bypass. Test a Quick Insert query in a detached window and a synthetic composed path separately. Deny a Tidy clipboard command and retry with keyboard paste. | [#5][5] [#20][20] [#113][113] [#114][114] [#121][121] [#126][126] [#127][127] [#129][129] [#133][133] [#136][136] [#137][137] |

## Administration and optimization

| ID | Input or representation | Example targets | Proposed default | Verify | Issues |
| --- | --- | --- | --- | --- | --- |
| ADM01 | Server ceilings, GM world defaults, per-role, user, target, type, MIME and format rules, preview and override precedence | FS09 AR10 CH01 CA03 CA04 AU01 | Current build previews the GM upload rules by file, field, role, user and backend. Hard limits constrain all exceptions. | Compare broad image rules, avatar and role exceptions and a stricter server limit. Cancel chat review with a more specific audio rule. Compare original SVG bytes in chat and the picker. Check Tagger with a custom template, a blank list and denied update rights. | [#18][18] [#42][42] [#115][115] [#137][137] |
| ADM02 | Ingress, stored bytes, batch and transfer limits, remote reads, dimensions, pixel count, length, frame count, CPU and decoded memory | WI04 WI05 WI06 FS01 | Direct clipboard reads and the selected download share one input limit. The module checks source, decoded work, stored files and previews. Optional duration and PDF page caps require readable metadata. | Check each boundary below, at and above limit including an unbounded stream. | [#44][44] |
| ADM03 | 10 MB portrait, avatar, thumbnail, icon, card, Token, alpha, orientation, metadata, automatic resize, quality floor and format conversion | AR10 AR02 CA07 CT09 | Current build · Optional image rules fit avatars to 512 px and 256 KiB, portraits to 1,024 px and 512 KiB, and icons to 256 px and 96 KiB. Upload the verified result once. Proposed · Offer a crop before resizing portraits locally. Keep the full image in one click. | Deny PNG output from JPEG and confirm zero writes. Allow a fallback and decode the stored file to check dimensions, alpha and bytes. Check that only the chosen crop is uploaded, with the same limits as a full image. | [#45][45] [#107][107] [#117][117] |
| ADM04 | Map, handout, canvas geometry, artwork and text legibility, opt-in upscaling, aspect ratio, lossless and high-resolution exceptions | SC01 SC03 CA04 JO05 | Current build · Limit map scale and output size with legibility floors. Require explicit bounded enlargement. Pixel art uses integer color blocks. | Compare a tall map, pixel sprite and low-resolution illustration. | [#7][7] [#46][46] |
| ADM05 | Animated media, video and audio optimization, dimensions, bitrate, channels, sampling, duration and codec fallback | CA09 JO06 AU08 | Keep approved motion and audio. Apply per-type encoding budgets only with verified support. | Measure duration, channels, sync, frame rate and final bytes after playback. | [#50][50] |
| ADM06 | PDF, SVG, document, model and specialist-file handling, previews, originals and derived artifacts | JO07 CH03 CA13 FS05 FS07 | Current build preserves PDF and typed specialist bytes. Optional previews share the stored limit. | Compare exact bytes, thumbnail fallback, restricted cards, partial writes and wrong picker categories. | [#51][51] [#58][58] |
| ADM07 | Contextual destinations, paths, backend and bucket constraints, privacy, storage access, Forge and S3 | FS01 FS04 CH03 | Constrain approved paths by purpose and audience. Never widen file access on fallback. | Check private and public destinations, different buckets and a denied path. | [#52][52] |
| ADM08 | Aggregate usage, server enforcement, concurrency, rate limits, reservations, rollback, deduplication and collisions | FS01 FS04 WI06 | Reserve quota before writing. Account for concurrent users, duplicates and failed writes. | Race two users for the last bytes, cancel and retry. Reconcile usage. | [#53][53] |
| ADM09 | Retention, cleanup, stale references, audit, reporting, redaction, backup and restoration | FS10 DI07 CH07 | Current build separates visible references, client writes and optional host measurements. GM review only. | Compare shared previews, unconfirmed writes, stale reports and Player denial. | [#54][54] |
| ADM10 | Enforcement boundaries across pasted, dropped, picked, native editor, linked, system and third-party uploads | ED01 WI07 FS02 EX01 EX03 | Identify which writes a trusted host actually checks. Mark client-only controls clearly. Apply upload permissions and policy to files and destinations requested through the integration API. | Compare native, module, adapter, direct storage and disconnected policy service. Repeat one request in a single paste. Check one write, then try an undeclared subfolder and a revoked permission. Convert two files in the same millisecond and check for distinct filenames in flat and organized folders. A reviewed system JSON action never uploads its input. | [#55][55] [#113][113] [#126][126] [#137][137] |

[1]: https://github.com/sayhiben/foundry-paste-eater/issues/1
[2]: https://github.com/sayhiben/foundry-paste-eater/issues/2
[3]: https://github.com/sayhiben/foundry-paste-eater/issues/3
[4]: https://github.com/sayhiben/foundry-paste-eater/issues/4
[5]: https://github.com/sayhiben/foundry-paste-eater/issues/5
[6]: https://github.com/sayhiben/foundry-paste-eater/issues/6
[7]: https://github.com/sayhiben/foundry-paste-eater/issues/7
[8]: https://github.com/sayhiben/foundry-paste-eater/issues/8
[9]: https://github.com/sayhiben/foundry-paste-eater/issues/9
[10]: https://github.com/sayhiben/foundry-paste-eater/issues/10
[11]: https://github.com/sayhiben/foundry-paste-eater/issues/11
[12]: https://github.com/sayhiben/foundry-paste-eater/issues/12
[13]: https://github.com/sayhiben/foundry-paste-eater/issues/13
[14]: https://github.com/sayhiben/foundry-paste-eater/issues/14
[16]: https://github.com/sayhiben/foundry-paste-eater/issues/16
[17]: https://github.com/sayhiben/foundry-paste-eater/issues/17
[18]: https://github.com/sayhiben/foundry-paste-eater/issues/18
[19]: https://github.com/sayhiben/foundry-paste-eater/issues/19
[20]: https://github.com/sayhiben/foundry-paste-eater/issues/20
[21]: https://github.com/sayhiben/foundry-paste-eater/issues/21
[22]: https://github.com/sayhiben/foundry-paste-eater/issues/22
[23]: https://github.com/sayhiben/foundry-paste-eater/issues/23
[24]: https://github.com/sayhiben/foundry-paste-eater/issues/24
[25]: https://github.com/sayhiben/foundry-paste-eater/issues/25
[26]: https://github.com/sayhiben/foundry-paste-eater/issues/26
[27]: https://github.com/sayhiben/foundry-paste-eater/issues/27
[28]: https://github.com/sayhiben/foundry-paste-eater/issues/28
[29]: https://github.com/sayhiben/foundry-paste-eater/issues/29
[30]: https://github.com/sayhiben/foundry-paste-eater/issues/30
[31]: https://github.com/sayhiben/foundry-paste-eater/issues/31
[33]: https://github.com/sayhiben/foundry-paste-eater/issues/33
[34]: https://github.com/sayhiben/foundry-paste-eater/issues/34
[35]: https://github.com/sayhiben/foundry-paste-eater/issues/35
[36]: https://github.com/sayhiben/foundry-paste-eater/issues/36
[37]: https://github.com/sayhiben/foundry-paste-eater/issues/37
[38]: https://github.com/sayhiben/foundry-paste-eater/issues/38
[39]: https://github.com/sayhiben/foundry-paste-eater/issues/39
[40]: https://github.com/sayhiben/foundry-paste-eater/issues/40
[41]: https://github.com/sayhiben/foundry-paste-eater/issues/41
[42]: https://github.com/sayhiben/foundry-paste-eater/issues/42
[43]: https://github.com/sayhiben/foundry-paste-eater/issues/43
[44]: https://github.com/sayhiben/foundry-paste-eater/issues/44
[45]: https://github.com/sayhiben/foundry-paste-eater/issues/45
[46]: https://github.com/sayhiben/foundry-paste-eater/issues/46
[47]: https://github.com/sayhiben/foundry-paste-eater/issues/47
[48]: https://github.com/sayhiben/foundry-paste-eater/issues/48
[49]: https://github.com/sayhiben/foundry-paste-eater/issues/49
[50]: https://github.com/sayhiben/foundry-paste-eater/issues/50
[51]: https://github.com/sayhiben/foundry-paste-eater/issues/51
[52]: https://github.com/sayhiben/foundry-paste-eater/issues/52
[53]: https://github.com/sayhiben/foundry-paste-eater/issues/53
[54]: https://github.com/sayhiben/foundry-paste-eater/issues/54
[55]: https://github.com/sayhiben/foundry-paste-eater/issues/55
[56]: https://github.com/sayhiben/foundry-paste-eater/issues/56
[57]: https://github.com/sayhiben/foundry-paste-eater/issues/57
[58]: https://github.com/sayhiben/foundry-paste-eater/issues/58
[59]: https://github.com/sayhiben/foundry-paste-eater/issues/59
[60]: https://github.com/sayhiben/foundry-paste-eater/issues/60
[61]: https://github.com/sayhiben/foundry-paste-eater/issues/61
[107]: https://github.com/sayhiben/foundry-paste-eater/issues/107
[113]: https://github.com/sayhiben/foundry-paste-eater/issues/113
[114]: https://github.com/sayhiben/foundry-paste-eater/issues/114
[115]: https://github.com/sayhiben/foundry-paste-eater/issues/115
[116]: https://github.com/sayhiben/foundry-paste-eater/issues/116
[117]: https://github.com/sayhiben/foundry-paste-eater/issues/117
[118]: https://github.com/sayhiben/foundry-paste-eater/issues/118
[119]: https://github.com/sayhiben/foundry-paste-eater/issues/119
[120]: https://github.com/sayhiben/foundry-paste-eater/issues/120
[121]: https://github.com/sayhiben/foundry-paste-eater/issues/121
[122]: https://github.com/sayhiben/foundry-paste-eater/issues/122
[123]: https://github.com/sayhiben/foundry-paste-eater/issues/123
[124]: https://github.com/sayhiben/foundry-paste-eater/issues/124
[126]: https://github.com/sayhiben/foundry-paste-eater/issues/126
[127]: https://github.com/sayhiben/foundry-paste-eater/issues/127
[128]: https://github.com/sayhiben/foundry-paste-eater/issues/128
[129]: https://github.com/sayhiben/foundry-paste-eater/issues/129
[130]: https://github.com/sayhiben/foundry-paste-eater/issues/130
[131]: https://github.com/sayhiben/foundry-paste-eater/issues/131
[132]: https://github.com/sayhiben/foundry-paste-eater/issues/132
[133]: https://github.com/sayhiben/foundry-paste-eater/issues/133
[134]: https://github.com/sayhiben/foundry-paste-eater/issues/134
[135]: https://github.com/sayhiben/foundry-paste-eater/issues/135
[136]: https://github.com/sayhiben/foundry-paste-eater/issues/136
[137]: https://github.com/sayhiben/foundry-paste-eater/issues/137
