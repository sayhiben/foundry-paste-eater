# Paste targets in Foundry VTT

**Foundry 14.371 · Universal Tabletop System 1.2.1 · Paste Eater 1.5.0 and development changes · reviewed 29 December 2026**

Run `node scripts/check-paste-targets.js --html` in the source checkout and open `docs/paste-targets.html` to search by field, input type, issue number or support. The tables below are the source of truth.

For the reverse lookup, use the [attachment index](attachments.md) to start with a link, file or MIME type. Record real gestures in the [client checklist](attachment-verification.md). The same command builds `docs/attachments.html`.

Paste into the thing you are editing. If you are typing in a Drawing, the words belong in that Drawing. If you are naming a track, they belong in the name. Only an intentional paste on the map should create a pin.

This inventory includes implemented features, possible targets, conditional integrations and places where Paste Eater should stand down. **The proposal column describes design intent.** See the [user guide](../README.md) for current behavior, [input and platform matrix](clipboard-platforms.md) for exact extensions and client checks, and [field evidence](#how-this-was-checked) for the limits of the survey.

[Routing](#routing-and-quick-configuration) · [Windows](#windows-and-intake) · [Chat](#chat-and-sharing) · [Editors](#editors-and-text) · [Journals](#journals-and-handouts) · [Canvas](#canvas-and-selection) · [Scene](#scene-levels-and-palettes) · [Sheets](#actors-items-and-tokens) · [Audio](#audio-and-playlists) · [Combat](#combat-tables-and-cards) · [Directories](#directories-and-imports) · [Storage](#file-picker-and-settings) · [Extensions](#systems-modules-and-protected-surfaces)

## Routing and quick configuration

**Paste defaults** in [#18][18] now cover ordinary paste into chat, canvas, selections, compatible fields and playlists. Missing rules inherit world behavior. A recommended profile is available for review. Further design goals follow. Give the GM a searchable preview of “When I paste *this* into *here*, what happens?” Show the effective choice and its source. Start with recommended behavior. Let the GM change a whole target or just one kind, reset a row, or preview resetting the profile. Offer compatible actions only, including **Use native paste**, **Ask**, and a direct choice. Existing worlds retain explicit settings. Do not make players answer the same setup question on every paste.

| First match wins | Proposed behavior |
| --- | --- |
| A prior handler, native object clipboard, client bypass, input method composition or protected surface owns the event | Defer. Distinguish browser clipboard content from Foundry’s internal object and Region shape buffers. |
| A visible modal, focused input, editor selection or explicitly invoked button names a target | Resolve its window, document, field and permissions. A failed match inside a form ends there. Never continue to the map behind it. |
| A focused row, playable canvas or deliberate selection identifies a compatible operation | Prefer a reversible field edit or a local change. Place new objects only on eligible surfaces. If focus is ambiguous, leave the event alone or expose one nearby action. |
| The operation would publish, broaden access, overwrite multiple documents or run an import | Show scope before committing. Do not remember audiences, consent to broader access or elevated permissions. Never evaluate clipboard code. |

Resolve the item once per gesture. Check type and access before fetching or writing, then recheck after prompts or focus changes. Escape, close or cancel should leave no new content. A second deliberate paste is a separate action. Compare [focus ownership][19], [cancellation][1], [preflight][2] and [format checks][38].

**Integrations in 1.5.0 ([#113][113]).** The [registry](../src/integrations/registry.js) checks the active package, target and input kind. The [paste pipeline](../src/paste/pipeline.js) allows a synchronous veto before choosing an action. An exclusive action takes priority. Otherwise, competing choices appear in **Paste As**. Closing the chooser cancels the paste. Existing fields, editors and private chat retain their own handling. An active package can use [registerIntegration](../src/integrations/index.js) to supply an importer or sheet action.

**In development after 1.5.0.** [Quick Insert][114] keeps search pastes native, including events retargeted to the window. Its own hooks control indexing and visibility. [Tagger][115] adds tags only to editable placeables returned by the chosen creation. The [system registry][126] checks the exact system ID and any required companion. A matching adapter can recognize text on an eligible empty map, a focused directory create control or an explicitly registered sheet control. Individual game importers remain proposals.

### Reading a row

The **Paste Eater** column includes development changes. The **Verify** column and [proposed routing checks](clipboard-platforms.md#proposed-routing-checks) describe tests to run. Record observed results separately in [client verification](attachment-verification.md).

- **Core** describes native behavior or an available control. **L** means the surface was seen live. **S** means evidence from the installed source, templates, schema or documentation. **X** means conditional, unavailable in stock play or dependent on another package. A field, picker or drag target alone does not prove native file paste.
- **Yes** means an existing route, **Some** means a partial or conditional match, **No** means no dedicated handler, and **Guard** marks a deliberate native boundary to test. These labels do not promise a successful upload. Version 1.4.2 adds draft protection, private recipient confirmation and a client setting for native paste.
- **T** plain or rich text, **I** still image, SVG or animation, **V** video, **A** audio, **P** PDF, **R** Foundry document reference, **F** specialist file or structured data. **\*** protects all types. The codes name relevant inputs for the proposed action. **Every omitted kind gets native behavior or a safe refusal, with zero Paste Eater side effects.**
- The same kind covers a compatible file and a standalone direct media URL. A normal link is T. Preserve mixed prose, HTML, UUIDs and captions in an editor. Dedupe alternate representations, select only an unambiguous compatible item, and offer a chooser for distinct candidates. Never open a local path from text. See [#3][3], [#4][4], [#5][5] and [#6][6].
- For **I**, preserve animation only if the destination renders it. Existing GIF texture handling uses a still PNG. For **V** verify decoded frames and audio state. For **A** confirm playback and loop separately. For **P** check the file, page, pin and access as different things. For **F** use the [file categories](clipboard-platforms.md) and check the actual filter. An extension alone is insufficient.

## Windows and intake
[Core clipboard helper](https://foundryvtt.com/api/v14/classes/foundry.helpers.interaction.ClipboardHelper.html) covers copying text. Clipboard input needs the browser gesture. Compare [detachment](https://foundryvtt.com/api/v14/functions/hookEvents.openDetachedWindow.html) and [reattachment](https://foundryvtt.com/api/v14/functions/hookEvents.closeDetachedWindow.html).

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| WI01 | Main game document | **L** Browser paste, Foundry shortcuts | **Yes** Main listener | T,I,V,A,P,R,F – Resolve the event path once in its own document. | Keyboard and menu produce one result. Deny canvas access to a Player and verify that no integration runs. | [#19][19] [#20][20] [#42][42] [#113][113] |
| WI02 | Floating sidebar, sheet or modal | **L** Same DOM, separate applications | **Some** Known editors and fields. Quick Insert keeps its search input | T,I,V,A,P,R,F – Top interactive form wins over stale hover. | With Quick Insert above a selected Tile, paste a query, then a PNG. No upload or Tile edit. Close search and refocus the map to resume normal paste. | [#19][19] [#114][114] [#137][137] |
| WI03 | Detached OS window | **L** Separate owner document | **Some** [PDF field verified in a detached sheet](attachment-verification.md#review-follow-up-on-28-december-2026-utc) | T,I,V,A,P,R,F – Bind once on open, unbind on close. Respect the actual editor. | Move a PDF sheet between windows, reattach and reopen it. Check for one staged change per paste and no unintended writes. With a canvas integration active, confirm the detached field keeps priority. Check Quick Insert focus in each window. | [#19][19] [#113][113] [#114][114] [#137][137] |
| WI04 | Clipboard representations | **S** Event files, HTML, URI lists, plain text | **Yes** Checks batch limits, groups alternate formats per item, keeps linked prose and asks for one of several compatible files | T,I,V,A,P,R,F – Keep prose and actual filenames. Merge duplicate representations. Inspect metadata synchronously before claiming an integration action. | Compare a linked image, a URL caption, a numbered PDF link and two files. Vary flavor order. Check both URLs reach a Note once when HTML includes only the first. Veto two PNGs, then a PNG with a ZIP. Both pastes should stay native without a chooser or upload. | [#4][4] [#5][5] [#20][20] [#44][44] [#113][113] |
| WI05 | Direct link versus text | **S** Browser gives strings or HTML | **Some** Direct public files and optional public chat page checks. Skip hosted players, feeds and stream manifests | T,I,V,A,P,R – Keep ordinary links as text. Stop invalid imports and failed uploads without adding a Note. | Compare redirects, HTML at a PNG URL, partial bodies, blocked fetches and denied writes. | [#3][3] [#4][4] [#41][41] [#44][44] |
| WI06 | Scene Paste tool and manual box | **S** Module control on Tokens, Tiles, Sounds | **Yes** Auto and Never discard direct reads on window blur or after ten seconds. Manual paste or dismissal also stops Auto | I,V,A,P – Honor an explicit target. Manual paste wins over a late read. | Switch windows during a read. Expect no late writes. Compare HTML plus a linked file at the combined input limit and one byte over. Cancel an audio choice, retry and click Ambient sound for one upload. Check that the successful action reports its new documents once without a second chooser. | [#1][1] [#20][20] [#44][44] [#113][113] |
| WI07 | Scene Upload control | **S** OS file chooser | **Yes** Checks selected file metadata and actual format | I,V,A,P – Use the same target and type checks. No implicit clipboard read. | Cancel and retry without pointer coordinates. Upload a PDF and check the decorator receives the Journal, page and pin together. | [#2][2] [#20][20] [#55][55] [#61][61] [#113][113] |
| WI08 | Touch menu and desktop clipboard | **S** Availability depends on client | **Some** Keyboard-independent paste box and upload fallback. Native touch results still pending | T,I,V,A,P,R,F – Never require keydown or poll. Provide a reachable paste box. | Run the platform matrix with real producers. | [#20][20] |
| WI09 | Modifier and native shortcuts | **S** Browser or Foundry can reserve keys | **Yes** Shift, Alt or disabled per client | * – Yield ordinary paste on bypass. Leave explicit tools intact. | Switch focus with modifier held. Check next paste. Confirm no integration inspects the bypassed paste. | [#19][19] [#21][21] [#113][113] [#126][126] [#127][127] [#128][128] |

## Chat and sharing
[Chat messages](https://foundryvtt.com/article/chat/) and [ChatLog](https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.tabs.ChatLog.html) separate the composer from rendered cards. Private visibility cannot revoke access to an underlying upload or URL.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| CH01 | Empty chat composer | **L** Editable ProseMirror | **Yes** Media cards and PDF Journals | I,V,A,P – Honor captured audience. Show thumbnail, playable video, quiet sound or PDF card. Keep GIPHY and Tenor shares editable even with an accompanying image. | With video set to native, leave extensionless video markup alone and keep a PNG link that returns WebM editable. Compare video WebM with competing audio HTML and MP4 named WAV. Check the uploaded name and preview with Sounds active. Cancel audio review, then retry. Verify no write on cancel even with a more specific audio preference. Deny an encoded image format and check zero uploads. Check audience and scene counts. Check that a matching decorator receives the new public message once after a drop or upload. | [#1][1] [#3][3] [#6][6] [#16][16] [#18][18] [#42][42] [#43][43] [#45][45] [#47][47] [#48][48] [#49][49] [#61][61] [#113][113] |
| CH02 | Typed message, commands or inline rolls | **L** Native editing and enrichment | **Some** Keeps links editable and blocks automatic file posts. Attach to draft stages a local file or reviewed text excerpt with the plain caption | T,R,I,V,A,P – Keep text editable. Stage files only via an attachment choice. | Paste a caption into a command. Delay a failed download and type a draft. Check selection, focus, link recovery and no send. Keep draft attachments outside integration callbacks. | [#3][3] [#4][4] [#16][16] [#48][48] [#60][60] [#113][113] |
| CH03 | Whisper, reply, GM or Players draft | **S** Core resolves recipients | **Some** Private links and recognized social posts stay editable. Confirms recipients for a separate file or one captioned message | T,R,I,V,A,P – Preserve draft. Confirm named audience. Block unresolved recipients. | Sender, recipient and bystander check message and PDF rights. No thumbnail upload. Verify zero integration callbacks for a confirmed whisper and its PDF Journal. | [#1][1] [#16][16] [#41][41] [#48][48] [#51][51] [#52][52] [#113][113] |
| CH04 | Blind, self and other visibility modes | **S** Message mode determines audience | **Some** Keeps the original mode for quick uploads. Blocks reviewed attachments on mode changes | I,V,A,P – Fail closed on unknown visibility. Never silently widen access. | Change mode during an audio prompt. Verify listeners. Check that private messages stay out of document notifications. | [#1][1] [#16][16] [#113][113] |
| CH05 | Notification composer, popout and detached chat | **S** Composer can move | **Some** Reuses the attachment button. Reviews stop on a changed editor or window | T,I,V,A,P,R – Keep one draft and listener across moves. | Reopen twice. Send once. Check no duplicate. | [#16][16] [#19][19] |
| CH06 | Chat file drop, Upload or Attach to draft button | **L** Module UI beside composer | **Yes** Checks file contents before upload. Multiple dropped files use the same single-file choice as paste | I,V,A,P – Follow the same audience and draft policy without reading clipboard. | Compare typed WebM by paste, drop and chooser with Tokens and Sounds active. | [#5][5] [#6][6] [#16][16] [#56][56] [#61][61] |
| CH07 | Posted message, chat log or action button | **L** Viewer, links and controls | **Guard** No dedicated edit target | * – Require an active composer or explicit supported edit form. | Copy message text. No repost, roll or sound. Audit visible cards without fetching thumbnails. | [#19][19] [#54][54] |
| CH08 | Message configuration sound | **X** ChatMessage.sound needs a matching form | **Some** Field matcher exists | A – Stage a source only in a verified editable sheet. | Use a real extension fixture and a lookalike input. | [#36][36] |

## Editors and text
Check the [editor creation hook](https://foundryvtt.com/api/v14/functions/hookEvents.createProseMirrorEditor.html) and [native image plugin](https://foundryvtt.com/api/v14/classes/foundry.prosemirror.ProseMirrorImagePlugin.html). Verify the registered plugins, not just the appearance of the editor.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| ED01 | Document-bound rich editor | **L** Native image-file and embedded HTML image handling | **Guard** Defer native images | T,I,R – Preserve editor transactions, text, marks and native insertion. | Paste rich HTML, PNG and inline images. One upload per image. Compare plain text in an opted-in system editor and its neighbor. | [#4][4] [#23][23] [#47][47] [#55][55] [#58][58] [#123][123] [#126][126] [#127][127] [#128][128] [#137][137] |
| ED02 | Same editor, other files | **L** File events can be consumed without inserts | **Some** Single local file as an undoable link | V,A,P – Insert supported controls or a link at the caret, paused. Preserve access. | Undo, save, reopen and play or open as another user. | [#23][23] |
| ED03 | Sheet descriptions and unbound rich editors | **L** Descriptions vary by owner and edit mode | **Some** Standard description on an editable, known sheet | T,I,V,A,P,R – Keep text native. Require a known schema and owner for inserts. | Try Effect, Playlist, track, table and card descriptions. | [#23][23] [#36][36] [#121][121] |
| ED04 | Secrets, tables and collaborative editing | **S** Editor selection has document context | **Guard** One inline selection only. Abort on changed content or cursor | T,I,V,A,P,R – Keep insertion inside the selection boundary. Recheck after remote edits. | Verify no secret leak or cursor jump on another client. | [#23][23] |
| ED05 | Insert Image dialog | **S** Source picker, alt text and size | **Some** Stages the source when tied to a live document editor | I – Fill only the image source. Let Insert commit. | Change alt text first. Cancel and retry. | [#24][24] |
| ED06 | Insert Link and reference dialogs | **S** Native URL and label fields | **Guard** Keep native text | T,R – Preserve label, relative reference and selection. | Paste URL and link label. No external request. | [#24][24] [#31][31] [#43][43] |
| ED07 | HTML, Markdown, Handlebars or code editor | **S** Source modes vary by sheet | **Guard** Text only | * – Keep text and indentation literal. No render, fetch or execution. | Paste a command, JSON and URL. Undo in editor. | [#19][19] [#35][35] [#128][128] [#136][136] [#137][137] |
| ED08 | Search, chat filters, names, descriptions in plain inputs | **L** Browser text controls | **Guard** Native text, including Quick Insert searches | * – Respect composition, selection and undo. No media classification. | Paste a contact as literal text and an image URL into search, then a PNG into a secondary textarea beside the chat composer. Repeat through a shadow host. Expect zero uploads or posts. | [#4][4] [#19][19] [#60][60] [#114][114] [#124][124] [#137][137] |
| ED09 | Formula, dice, numeric, color, HUD and shortcut fields | **S** Typed validation and key capture | **Guard** Core owns the value | * – Leave native validation, hotkeys and formulas untouched. | No rolls, key reassignment or canvas note on paste. | [#19][19] |
| ED10 | Ordinary file path or URL field with unknown owner | **L** Input names repeat across forms | **Guard** No generic file routing | * – Require owner, exact field and capability before taking a file. | Try unrelated src, img, path and sound controls. | [#19][19] [#36][36] |

## Journals and handouts
[Journal entries](https://foundryvtt.com/article/journal/) have four stock page types here. A [video source](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.journal.JournalEntryPageVideoSheet.html) can have provider-specific handling. Audio needs a text-page link or an extension.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| JO01 | Journal directory or focused folder | **L** Core document creation and drop | **Some** Review a first page before creating a Journal | T,I,V,A,P – Offer an entry draft in that folder, typed first page and explicit sharing. | Check folder, page type and ownership on cancel and save. With Quick Insert, check who can find the new Journal by UUID. In Ask mode cancel an SVG with Escape and retry in Keep SVG mode. | [#25][25] [#114][114] [#126][126] [#134][134] [#137][137] |
| JO02 | Entry, table of contents or category | **L** Entry and page navigation | **Some** Add from clipboard appends a reviewed page | T,I,V,A,P – Add a page in that entry or category. Audio uses a paused control or link. | Try a non-first category. Check order and no pin. Switch to Ask before submitting an SVG and verify no upload. On confirmation, report only the new page to directory integrations. | [#25][25] [#113][113] |
| JO03 | Existing page row, read-only viewer or shared handout | **L** Viewing or navigation | **Guard** Avoid overwrite | * – Require Edit or Add Page. Never grant access when viewing. | Test a temporarily shared page as a Player. | [#19][19] [#25][25] |
| JO04 | Journal text page | **L** ProseMirror sheet and alternative editors | **Some** File links in editable paragraphs. Core images and text | T,I,V,A,P,R – Use ED01–07 for the actual editor. Preserve headings and links. | Test text selection, undo and reopening. | [#23][23] [#43][43] [#56][56] [#127][127] [#137][137] |
| JO05 | Image page source | **L** src image picker | **Yes** Stage verified images with optional handout rules | I – Stage image while preserving caption and page layout. | GIF, PNG and wrong video. Check reopened page and label detail. | [#24][24] [#45][45] [#46][46] [#123][123] |
| JO06 | Video page source | **L** src video picker | **Yes** Stage playable video, leave provider links editable and review local caption text | V – Stage a video. Preserve supported provider URLs and options. | Try MP4, video WebM, provider link and audio-only WebM. | [#6][6] [#24][24] [#49][49] [#50][50] [#59][59] |
| JO07 | PDF page source | **L** src text-category picker | **Yes** Stage the original PDF with page, role and upload checks | P – Leave saving to the editor, independent of map notes. Skip unused previews. | Disable map notes. Compare viewer and editor, cancel, save and count uploads. | [#13][13] [#51][51] |
| JO08 | Journal category titles, captions and headings | **S** Native form fields | **Guard** Text only | * – Leave captions and navigation labels intact. | Paste prose with an image link. Check no upload. | [#4][4] [#19][19] |
| JO09 | Custom Journal or system page | **X** Requires package page type and sheet | **No** Requires an adapter | T,I,V,A,P,R,F – Only registered capabilities. No implied core audio page. | Remove package and check core fallback. | [#36][36] [#123][123] |

## Canvas and selection
[Game controls](https://foundryvtt.com/article/controls/), [placeable clipboard](https://foundryvtt.com/api/v14/classes/foundry.canvas.layers.PlaceablesLayer.html), [Regions](https://foundryvtt.com/article/scene-regions/) and the [Placeables sidebar](https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.tabs.PlaceableDirectory.html) have different selection rules. A focused field wins over all of them.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| CA01 | Native copied or cut objects | **S** Active layer owns object buffer | **Some** Checks copied placeables | * – Prefer native paste. Explicit module tools bypass that buffer. | Copy a Token with a PNG available. Compare ordinary paste and explicit Paste Media. Check that the copied object takes priority over registered actions. | [#21][21] [#113][113] |
| CA02 | Copied Region shape, cut and template mode | **L** Region has a separate shape path | **Guard** [Foundry handles Region gestures](attachment-verification.md#review-follow-up-on-28-december-2026-utc) | * – Defer to native shape editing and placement. | Copy or cut a shape with an unrelated PNG available. Check paste, Shift, Alt and undo with and without a controlled Region. | [#21][21] |
| CA03 | Empty Tokens layer | **L** Map placement | **Yes** Creates Token with optional linked Actor | I,V – Choose an allowed backing type once. Keep video scene-local for replacement. | Try Escape, close and Cancel. Count folders, uploads and Actors. Confirm one type choice. Expect one Tagger update for the new Token. Check that Quick Insert indexes a visible backing Actor once. | [#1][1] [#18][18] [#107][107] [#114][114] [#115][115] [#122][122] [#135][135] [#137][137] |
| CA04 | Empty Tiles or Notes layer | **L** Core placement tools | **Yes** New Tiles fit both axes inside scene padding. Stored size follows optional image rules | I,V – Fit both axes. Keep aspect ratio. Start video muted and looping. | Try panorama, portrait SVG and animation at padded edge. Compare a passive vector, PNG conversion and refused external dependency. Offer an integration alongside Create Tile in Paste As. Cancel with no uploads, then choose Create Tile and check one notification and one Tagger update for the new Tile. A PNG fallback for a video link should notify only image observers. | [#7][7] [#8][8] [#46][46] [#58][58] [#113][113] [#115][115] [#116][116] [#122][122] [#137][137] |
| CA05 | Empty eligible map, text | **L** Scene Note and Journal system | **Some** Ordinary links, including CSV and JSON references, can become Notes without fetching the file or requiring upload or media permissions | T,R – Apply the text setting and Journal and Note rights independently of media switches. For a recognized system format, keep the Note option alongside a reviewed import. | Check independent text and image overrides before canceling the event. Disable art creation or deny upload. Compare a page link, plain CSV URL, PNG URL and extensionless HTML image. Repeat without Note rights. Compare a matching system adapter with an unrelated system and with a Note selected. | [#2][2] [#3][3] [#4][4] [#10][10] [#18][18] [#38][38] [#126][126] [#127][127] [#129][129] [#130][130] [#131][131] [#132][132] [#133][133] [#134][134] [#135][135] [#136][136] [#137][137] |
| CA06 | Empty map, PDF | **L** Notes can link to Journal pages | **Yes** PDF page and map pin | P – Check new sharing and preview fallback separately. | Open pin with and without preview as a Player. | [#2][2] [#11][11] |
| CA07 | Selected linked Tokens | **L** Token and Actor are separate owners | **Some** Eligible set prompts for scope unless configured otherwise. Optional Token image limits | I,V – Count selected Tokens, unique Actors and additional linked Tokens here and elsewhere. Hide inaccessible scope. For still images, offer one crop for the whole selection. | Select two Tokens for one Actor. Relink during the prompt to stop upload. Relink during an Actor update and check the Token is unchanged and completed writes are reported. | [#1][1] [#2][2] [#9][9] [#18][18] [#45][45] [#107][107] [#116][116] [#117][117] [#119][119] [#122][122] [#124][124] [#137][137] |
| CA08 | Selected unlinked or mixed Tokens | **S** Eligibility varies by document | **Some** Scene route or strict rejection | I,V – Preserve dimensions. Never update a base Actor by inference. | Replace video, try strict image mode and locked selection. | [#2][2] [#9][9] [#107][107] [#117][117] [#122][122] |
| CA09 | Selected Tile or Tiles | **L** Editable scene texture | **Yes** In-place replacement with optional pixel-art scaling | I,V – Keep placement and dimensions, even for animation. | Compare a locked Tile and an editable Tile. Neither imports a reaction CDN link. Check uploads, geometry, SVG conversion cancellation and playback. Existing Tagger tags stay unchanged. | [#2][2] [#7][7] [#8][8] [#38][38] [#46][46] [#47][47] [#50][50] [#58][58] [#115][115] [#118][118] [#119][119] [#124][124] [#137][137] |
| CA10 | Selected Token or Tile, prose | **L** Existing module association | **Some** Reuses linked note | T,R – Append once per destination. Preserve paragraph and heading. | Disable media replacement. Paste a caption and link. Retry with a locked Tile, locked pin or read-only page and check for zero writes. | [#4][4] [#10][10] [#11][11] |
| CA11 | Selected Token or Tile, handout | **S** No native object PDF field | **Yes** Choose linked Journals or one separate handout. Keep text pages and sharing intact. | P – Offer associated Journal or standalone pin without altering art. | Text, PDF, text. Compare pin and page associations. | [#12][12] |
| CA12 | Selected Note icon | **L** Note has a texture | **Yes** Replaces image only | I – Replace icon without changing page, label or visibility. | Try WebM as a file and link. Check zero fetches and uploads. Retry with a PNG. | [#2][2] |
| CA13 | Selected Note or shared pins | **S** Linked entry and optional page | **Some** Appends text or adds a PDF with a generic pin icon | T,P,R – Once per text page or PDF entry. Point chosen pins at the PDF. Keep access. | Try a shared page, two pages in one Journal and one denied entry. Change the link, Journal readers or page readers during Paste As or PDF file selection and verify zero writes. Relink a pin during a write. Preserve the edit and report pages written. | [#10][10] [#11][11] [#31][31] [#51][51] [#113][113] |
| CA14 | Mixed selections, stale targets and Level changes | **S** Active layer orders selection | **Some** Token, Tile and Note resolver | I,V,T,A,P – Freeze exact target, then revalidate. Never redirect denied edits. | Switch Level during page creation. Compare releasing the selection with selecting another Tile during explicit paste. Check for stray writes. Change the selection while Paste As is open. Verify no adapter upload or fallback creation. | [#2][2] [#9][9] [#21][21] [#113][113] [#124][124] |
| CA15 | Selected or in-progress Drawing | **S** Fill and text are distinct | **Some** Review plain text during a single active Drawing edit or focus the palette fill explicitly. Selection alone leaves the map untouched. | T,I – Inline editing gets prose. Offer a deliberate fill edit on a selected Drawing. | Compare multiline text, undo, cancel, composition, a changed session and selection alone. | [#29][29] [#30][30] [#119][119] |
| CA16 | Walls, lighting, Region tools, ruler and other active tools | **L** Eight canvas groups | **Some** Generic Tile or Note creation possible | * – Protect specialized interactions. Permit deliberate scene tools or GM opt-in. | Paste at an active tool with pointer over the map. | [#18][18] [#21][21] |
| CA17 | Placeables sidebar row, layer locks and HUD | **L** Directory lists placed documents | **Some** Explicit keyboard action for one visible editable row. Drawing and door actions focus the field | I,V,A,T,P – Require an explicit object edit action. Use the corresponding selected-object rules. | Filter, hidden row, lock, HUD bar and stale selection. Confirm a new text handout and check that only the row integration receives its documents. | [#19][19] [#21][21] [#40][40] [#107][107] [#113][113] |
| CA18 | Canvas sound placement or existing zone | **L** Sounds layer and sound sheets | **Yes** Offer replacement on a single controlled sound or create a separate zone. | A – See AU01–03. Never replace from proximity alone. | Try the same clip over an unrelated Token and a verified sound. Only a new zone gets Tagger tags. | [#14][14] [#115][115] [#137][137] |
| CA19 | Legacy MeasuredTemplate | **X** V14 uses Region tools, compatibility class remains | **Guard** No stock texture target assumed | I,V – Only explicit compatible older-version or package fields. | Verify the actual client and field before enabling. | [#21][21] [#36][36] [#119][119] |

## Scene, levels and palettes
[Scene settings](https://foundryvtt.com/article/scenes/), [SceneConfig](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.SceneConfig.html) and [LevelConfig](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.LevelConfig.html) can refer to different layers of the same map. [Palettes](https://foundryvtt.com/api/v14/modules/foundry.applications.sheets.palette.html) may set future defaults or apply to several objects.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| SC01 | Scene Basics, background.src | **L** Default Level texture | **Yes** Stage compatible textures in SceneConfig with optional square-grid limits | I,V,F – Stage compatible artwork, including validated compressed textures. Preserve offsets. | Save on default Level with another Level visible. | [#17][17] [#38][38] [#46][46] [#58][58] |
| SC02 | Scene Visibility, fog.overlay | **L** Default Level fog texture | **Yes** Stage Scene overlay artwork | I,V,F – Change the overlay only. Preserve exploration. | Test two users and compare explored fog. | [#17][17] |
| SC03 | Level background.src and foreground.src | **L** Separate texture pickers | **Yes** Stage compatible textures on this Level with optional map limits | I,V,F – Target only the chosen plane of that Level. | Save foreground. Compare both backgrounds. | [#17][17] [#38][38] [#46][46] |
| SC04 | Level fog.src | **L** Level-specific texture | **Yes** Stage compatible textures on this Level with optional map limits | I,V,F – Stage only the chosen Level overlay. | Cancel once and compare Scene alias and second Level. | [#17][17] |
| SC05 | Scene Journal and page selectors | **S** Linked references | **Yes** Stage a readable reference or create and select a handout | T,P,R – Prefer a readable matching reference. Offer deliberate handout creation. | Verify parent, page, access and unchanged unrelated links. | [#31][31] [#39][39] |
| SC06 | Scene Playlist and sound selectors | **S** Parent and track references | **Some** Stage a Playlist or track reference, or attach a stopped recording on an inactive Scene | A,R – Select an existing reference or explicitly attach a new recording. | Do not activate the Scene or play the track. | [#31][31] [#39][39] |
| SC07 | Scene navigation, thumbnail and grid configuration | **S** Scene.thumb generated, grid controls typed | **Guard** No thumbnail paste | * – Keep navigation, grid, weather, color and auto-thumbnail native. | No activation, geometry change or regenerated art. | [#19][19] |
| SC08 | Tile sheet texture.src | **L** TEXTURE picker | **Yes** Stage images, video or decoded 2D textures in TileConfig | I,V,F – Accept compatible textures. Leave scale and transform alone. | Compare picker, save, cancel and disabled state. | [#17][17] [#38][38] [#118][118] |
| SC09 | Tile palette | **L** No source control | **Guard** No implicit source editing | * – Keep current brush and selection settings. | Compare with SC08. No unsolicited new Tile. | [#17][17] [#19][19] |
| SC10 | Note sheet and palette, icon.custom | **L** Image picker maps to texture.src | **Yes** Custom mode only, with palette confirmation | I – Stage custom icon for the explicit scope only. | Compare existing Note, preset and next new Note. | [#29][29] |
| SC11 | Note link, label and page anchor | **S** Selectors plus ordinary label | **Some** Stage an entry or page under the selected parent | T,R – Text edits the label. A compatible entry or page reference targets its selector. | Check no extra Journal and unchanged label after relink. | [#31][31] |
| SC12 | Drawing fill and palette texture | **L** Image-only picker | **Yes** Fill picker on a sheet or confirmed palette | I – Update the intended fill. Preserve geometry and type. | Compare palette defaults versus explicit bulk Apply. | [#29][29] |
| SC13 | Drawing text and palette text | **L** Text field | **Guard** Native editing | T – Edit only the active string. Inline map editing is CA15. | Paste Unicode in palette versus existing sheet. | [#30][30] |
| SC14 | Wall or door animation.texture and palette | **L** Image-only picker | **Yes** Enabled door animation only | I – Respect enabled door mode. Do not treat doorSound as a raw audio path. | Preserve wall endpoints, locks and sound selection. | [#29][29] |
| SC15 | Region behaviors, macros and references | **L** Region and scrolling-text configuration | **Some** Stage Region, Active Effect or Macro tags for the matching behavior | T,R – Native text. Validate explicit effect, destination or Macro reference only. | No script, teleport or triggered effect. Test mismatches. | [#19][19] [#31][31] |
| SC16 | Lighting, environment, shapes and Region palette | **L** Light and Region controls, no general file picker | **Guard** Core settings only | * – Keep typed colors, geometry, weather and presets native. | No fallback to a Tile or note behind the controls. | [#19][19] [#21][21] |

## Actors, items and tokens
[Token controls](https://foundryvtt.com/article/tokens/) and [prototype configuration](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.PrototypeTokenConfig.html) differ from an Actor portrait. Check the [actual sheet](https://foundryvtt.com/api/v14/modules/foundry.applications.sheets.html) supplied by the system.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| AR01 | Actor and Item img path input | **X** Requires an editable named field | **Yes** Image-only field logic with optional local fitting | I – Fill that field. Keep animation where supported. | Try an image, video URL and read-only twin. Close the sheet during retrieval. | [#2][2] [#19][19] [#26][26] [#45][45] [#57][57] [#58][58] [#107][107] |
| AR02 | Actor and Item image header | **L** UTS renders a clickable img action | **Yes** Focusable V2 editImage header with confirmation before immediate save and optional local fitting | I – Offer a focusable paste affordance. Keep original chooser. | Tab to action. Change one portrait without linked art changes. | [#26][26] [#45][45] [#107][107] [#117][117] [#121][121] [#131][131] [#137][137] |
| AR03 | Synthetic Actor or owned Item | **X** System sheet and embedded permissions | **Some** Named field or editable V2 header | I – Verify real owner. Do not promote a local edit to the base Actor. | Compare linked, synthetic and inventory documents. | [#26][26] [#36][36] [#107][107] [#117][117] [#121][121] [#131][131] |
| AR04 | Active Effect icon and description | **L** Image button plus rich editor | **Some** V2 header icon accepts images | I,T – Stage the icon or edit description at caret. No effect application. | Check actor and item effects. Retain duration and changes. | [#23][23] [#26][26] |
| AR05 | Placed Token texture.src | **L** Image/video picker | **Yes** Real picker matched | I,V – Preserve preview and form state. Leave ring and Actor unchanged. | Paste PNG, WebM, GIF. Cancel and save separately. | [#8][8] [#27][27] [#107][107] |
| AR06 | Prototype Token texture.src | **L** Own prototype application | **Yes** Stage on the standalone or Actor-prefixed form | I,V – Resolve prototype from its Actor. No live Token fan-out. | Compare wildcard, owner denial and existing placed copies. | [#27][27] [#107][107] |
| AR07 | Placed or prototype ring.subject.texture | **L** Separate image control | **Yes** Images in the enabled ring field | I – Preserve scale, token art and ring colors. | Test disabled ring, wrong video and hidden tab. | [#27][27] [#107][107] |
| AR08 | Token or prototype turnMarker.src | **L** Conditional image/video control | **Yes** Custom mode in the active Resources tab | I,V – Honor local override versus inherited value. | Verify texture, current turn and inherited default. | [#28][28] |
| AR09 | Actor type prototype overrides | **L** Type-specific turnMarker.src | **Yes** Custom mode in the active GM marker subtab | I,V – Edit only enabled type tab, with GM scope. | Save second tab. Check first and new Tokens. | [#28][28] |
| AR10 | User profile avatar | **L** avatar image picker | **Yes** Editable User image picker with optional avatar limits | I – Fill only authorized user avatar. Keep linked character. | Player edits self. Reject another user and video. | [#26][26] [#42][42] [#45][45] [#57][57] [#107][107] |
| AR11 | Linked character selector and embedded relations | **S** Document references or selectors | **Some** User character selector accepts an available Actor | R – Resolve existing compatible references only where editable. | Do not transfer ownership or implicitly import. | [#31][31] [#36][36] |

## Audio and playlists
[Ambient Sounds](https://foundryvtt.com/article/ambient-sound/) belong to a Scene. [Playlists](https://foundryvtt.com/article/playlists/) and tracks have separate identities. A source field is a narrower target than the sheet holding it.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| AU01 | Empty map or active Sounds layer | **L** Sound placement and palette | **Yes** New Ambient Sound or loop with an optional world default. The paste box hides during confirmation. | A – Default to non-looping with per-world override. Use palette defaults. | Cancel before upload. Retry both playback choices. Compare position, radius and loop. Check saved Tagger tags after reload. | [#1][1] [#14][14] [#18][18] [#20][20] [#115][115] [#116][116] [#137][137] |
| AU02 | Existing sound zone or Placeables row | **S** Stable selection varies by client | **Some** Confirm path-only replacement for one editable sound on the active Sounds layer. No row action. | A – Replace only on explicit sound target. Otherwise create or defer. | Preserve location, volume, walls, effects and other zones. | [#14][14] |
| AU03 | Ambient Sound path | **L** Audio picker | **Yes** Real control matched | A – Stage only this recording. Preserve loop and radius. | Compare unnamed WAV, audio WebM and video WebM. Check filename and reopen the saved zone. | [#6][6] [#14][14] [#49][49] |
| AU04 | Ambient Sound palette | **L** No path control | **Guard** No implicit clip | * – Leave radius, walls and preview native. | No extra sound on field paste. | [#14][14] [#19][19] |
| AU05 | Playlist directory background | **L** Sidebar and folder creation | **Yes** Pasted Audio on the focused background | A – Use fallback only for a deliberate empty-area action. | Check first create, reuse and denied Player. Check that only the first successful paste reports the Playlist itself. | [#15][15] [#113][113] |
| AU06 | Playlist header, folder or open Playlist | **S** Parent reference and rich description | **Some** Adds when parent resolved | A,T – Add to a specific Playlist. A folder needs an explicit destination. Keep description text native. | Compare header with nested control and description. Refuse stream manifests. | [#15][15] [#23][23] [#59][59] |
| AU07 | Sound row or currently playing list | **S** Separate track and parent IDs | **Yes** Choose replace or add to the named parent | A – Name the track and parent. Offer deliberate replace or add. | Test two same-named tracks and stale playing row. | [#15][15] |
| AU08 | Playlist Sound sheet and path | **L** path audio picker | **Yes** Path matched, track choice on the sheet | A – Input edits stage the path. Preserve settings on replacement. | Paste WAV on the focused sheet, then inside its path. Only the sheet paste updates the track before Save. Check volume, loop, fade, playback and cancel. | [#6][6] [#15][15] [#19][19] [#50][50] |
| AU09 | Playback, volume, filter or device controls | **L** Typed inputs and action buttons | **Guard** Avoid playlist inference | * – No clip insertion, playback or device switch. | Paste near playing list while a filter is active. | [#15][15] [#19][19] |

## Combat, tables and cards
See [combat](https://foundryvtt.com/article/combat/), [roll tables](https://foundryvtt.com/article/roll-tables/), [cards](https://foundryvtt.com/article/cards/) and [card configuration](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.CardConfig.html). A schema allowing video does not establish that every preview renders it.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| CT01 | Combat Tracker settings | **L** Global turnMarker.src picker | **Yes** Enabled GM tracker picker | I,V – Edit enabled marker only. Keep Token overrides. | Check inherited marker during a turn without advancing. | [#28][28] |
| CT02 | Combatant img | **L** Image picker | **Yes** Editable Combatant image picker | I – Stage encounter portrait only. | Compare Token, Actor and tracker before and after. | [#26][26] [#107][107] |
| CT03 | Combatant group img | **X** Schema exists, generic sheet in tested system | **Some** Requires an editable group image picker | I – Require a real editable group control. | Reject absent control and read-only group. | [#26][26] [#36][36] [#107][107] |
| CT04 | Tracker row, initiative, effects or turn controls | **L** Tracker and actions | **Guard** No implicit combat action | * – Keep numeric and command input native. Require explicit configuration. | No roll, combat start or turn advance. | [#19][19] [#28][28] |
| CT05 | RollTable cover and description | **L** Header image and rich text | **No** Missing table-art receiver | I,T – Apply image to cover only. Route description through ED03. | Compare cover, rows, formula and permissions. | [#23][23] [#33][33] |
| CT06 | TableResult icon and indexed row | **L** Result config img picker, row type matters | **Some** Stage UUID on a document result only | I,T,R – Resolve a stable row. Honor document-backed overrides. | Reorder or switch type mid-paste. Check exact row. | [#31][31] [#33][33] |
| CT07 | RollTable result list | **S** Core creates results manually | **No** Missing list receiver | T,F – Preview lines, CSV or TSV as new results by explicit action. | Quoted cells, blanks, weights, ranges, cancel and apply. | [#33][33] |
| CT08 | Cards deck, hand or pile cover | **L** Deck header action, stack types vary | **No** Missing stack-art receiver | I,V – Respect actual preview capability and stack access. | Try image and video. No draw or deal. | [#32][32] |
| CT09 | Individual Card faces and back | **L** faces.N.img and back.img pickers | **No** Missing indexed receiver | I,V – Keep the side, face identity and visibility fixed. | Two faces plus back. Check concealed side as Player. | [#32][32] [#45][45] |
| CT10 | Card description and side text | **L** Rich description, face and back fields | **Guard** Normal editor | T,R – Use native text and ED03 only for verified editors. | Try text with a link. No art or orientation changes. | [#23][23] [#32][32] |
| CT11 | Draw, flip, reveal, deal and roll buttons | **S** Explicit game actions | **Guard** No automatic action | * – Never infer an action or destination from hover. | Check deck and table state and chat count. | [#19][19] |

## Directories and imports
[Sidebar tabs](https://foundryvtt.com/api/v14/modules/foundry.applications.sidebar.tabs.html), [compendia](https://foundryvtt.com/article/compendium/) and [macros](https://foundryvtt.com/article/macros/) mix viewers, editable records and operations. A highlighted or last-hovered row alone should never authorize a write.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| DI01 | Scenes directory or folder | **L** Create and organize Scenes | **Some** Measured image or video background draft | I,V – Offer an inactive Scene draft with background and dimensions. | Check folder, preview and no navigation or activation. Cancel an SVG before measuring it in Ask mode. | [#34][34] [#120][120] |
| DI02 | Actors directory or folder | **L** Create and organize Actors | **Some** Image and type draft | I,T,F – Draft an Actor using a valid system type. Review recognized statblocks and character exports at the create control. No linked Token creation. | Try two Actor types and a restricted role. Compare an enabled system receiver at Create Actor with the search input. Switch to Ask before submitting an SVG. | [#34][34] [#107][107] [#126][126] [#127][127] [#129][129] [#130][130] [#131][131] [#132][132] [#133][133] [#134][134] [#135][135] [#136][136] [#137][137] |
| DI03 | Items directory or folder | **L** System-defined Item types | **Some** Image and type draft | I,T – Draft an Item in the chosen folder. Preview unidentified loot from the player’s perspective. No inferred inventory change. | Cancel an SVG draft with Escape and retry with Keep SVG. Save with a different sheet open. A system import requires the focused create control and Item creation rights. | [#34][34] [#126][126] [#135][135] |
| DI04 | Journal, Playlists, Cards and Tables directories | **L** Creation controls, filters and rows | **Some** Journal creation and Playlist audio | T,I,V,A,P,F – Use JO01 and AU05. For Cards or Tables require a specific stack, face or result action. | Filter first. Confirm one intentional destination. | [#15][15] [#25][25] [#32][32] [#33][33] [#134][134] |
| DI05 | Existing document row or folder settings | **S** Row actions, search and typed settings | **Guard** No general overwrite | T,R – Open a deliberate document action. Leave folder labels, color and sorting native. | Never replace art or create a sibling by hover. | [#19][19] [#34][34] |
| DI06 | Compendium directory, search and locked entries | **L** Pack listing and search | **Guard** No implicit import | * – Search stays native. Locked and foreign packs remain untouched. | Verify no unlock, copy, import or index mutation. | [#19][19] [#34][34] |
| DI07 | Writable pack, matching folder or entry | **S** Permissions and pack type restrict changes | **Some** Journal, Actor, Item and Scene drafts in writable packs | T,I,V,A,P,R,F – Require an explicit supported creation or edit action for that type. | Try wrong pack type, locked pack, permission loss and cancel. Audit only visible loaded indexes. | [#25][25] [#34][34] [#35][35] [#54][54] |
| DI08 | Adventure exporter cover, caption and description | **X** Requires eligible pack and exporter | **Some** GM cover picker in unlocked exporter | I,T – Stage only editable cover or text. Preserve included documents. | Reopen pack draft and compare all contents. | [#23][23] [#26][26] |
| DI09 | Adventure importer or preview | **L** Importer is a separate application | **Guard** No automatic import | * – Leave preview and import decisions to core. | Pasted JSON cannot trigger import. | [#19][19] [#35][35] |
| DI10 | Explicit Import Data dialog | **S** Core asks for file and confirmation | **Some** Review one matching world export in a supported directory’s Import Data dialog | T,F – Validate matching export and show create or replace before approval. | Wrong document, invalid JSON, deny, cancel, apply. | [#35][35] [#129][129] [#130][130] [#132][132] |
| DI11 | Macro sheet icon | **L** Clickable img action | **Yes** Editable V2 header icon | I – Preserve command and type. Only stage artwork. | Check no command execution, message or hotbar change. | [#26][26] |
| DI12 | Macro directory, command editor and hotbar | **L** Macro tab, command editor and slots | **Guard** Preserve native code and commands | T,R – Text stays literal. Only an explicit assign action may take an existing Macro reference. | No execution or silent slot replacement. | [#19][19] [#31][31] [#61][61] [#119][119] |
| DI13 | Scene navigation, context menu, permissions and ownership | **S** Controls dispatch actions | **Guard** No automatic choices | * – Do not paste through a menu into the underlying map. | Check no activation, sharing or ownership changes. | [#19][19] |

## File Picker and settings
See the [File Picker](https://foundryvtt.com/article/file-picker/), [picker element](https://foundryvtt.com/api/v14/classes/foundry.applications.elements.HTMLFilePickerElement.html), [file categories](https://foundryvtt.com/api/v14/variables/CONST.FILE_CATEGORIES.html) and [in-game Edit World](https://foundryvtt.com/api/v14/classes/foundry.applications.sidebar.apps.WorldConfig.html).

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| FS01 | Writable picker list or explicit upload area | **L** File list, upload and filter | **Yes** Paste to a focused Foundry 14 grid. Select File stays manual | I,V,A,P,F – Upload once to the visible source and folder, select for review. | Check allowed file, name collision, folder switch and exact bucket. | [#22][22] [#38][38] [#44][44] [#53][53] [#61][61] |
| FS02 | Typed file picker embedded in a form | **L** Host name and inner text input differ | **Some** Only allowlisted document fields | I,V,A,P,F – Resolve owning app and filter. Change just the field. | Check disabled twin and stale application after upload. | [#19][19] [#22][22] [#38][38] [#118][118] |
| FS03 | Filename, URL, search, path or folder-only chooser | **L** Native text and browse controls | **Guard** Preserve text and folder selection | * – Leave strings editable. No folder upload, path traversal or source switch. | Paste local path, URL and filename. No network. | [#19][19] [#22][22] [#61][61] |
| FS04 | Protected source, favorites or bucket selector | **S** Permissions and source-specific controls | **Guard** No implicit redirection | * – Never infer a writable source or expose credentials. | Deny upload. No default-folder retry. | [#22][22] [#52][52] |
| FS05 | Compressed texture receiver | **S** TEXTURE includes BASIS and KTX2 | **Some** Scene, Level and Tile texture pickers require a single 2D texture accepted by the client decoder | F – Require declared texture support and actual decoding. No image conversion. | Compare Tile and Level with Token and portrait. Decline external codebooks and unsupported decoders. | [#17][17] [#38][38] [#51][51] |
| FS06 | Font configuration file source | **L** src font picker and preview | **No** Missing font path handler | F – Stage compatible OTF, TTF, WOFF or WOFF2 only. | Verify preview, cancel and saved family without global switch. | [#37][37] [#38][38] |
| FS07 | Text data, model or graphics file picker | **S** Category support varies by picker | **Some** Typed UTF-8 data and standalone GLB or OBJ files | F – Store allowed assets only. No model placement, script execution or sidecar fetch. | Try GLB, OBJ, CSV, XML, JSON, rejected template and wrong filter. | [#22][22] [#38][38] [#51][51] [#58][58] |
| FS08 | In-world Edit World | **L** Background image and description | **No** Missing background matcher | I,T – Only authorized GM edits the background or description. | Cancel then save. Compare world settings and other roles. | [#23][23] [#37][37] |
| FS09 | Core and package settings with typed file paths | **X** Setting registration and scope matter | **Guard** Uploads previews policy without treating settings as destinations | I,V,A,P,F – Only a registered type and owner can stage a compatible value. | Check world versus client scope, reset and no autosave. | [#36][36] [#37][37] [#42][42] |
| FS10 | Module upload destination and diagnostics | **S** Directory, bucket, reports and switches | **Guard** Read-only usage and retention review | * – Keep directory configuration and report controls native. | No upload when pasting a bucket or signed URL. Check GM refresh, redacted export and Player denial. | [#19][19] [#22][22] [#54][54] |
| FS11 | Permission grid, keybindings, device, font family and generic settings | **S** Configuration menus | **Guard** Native settings only | * – Do not treat a label, checkbox or arbitrary string as a file receiver. | No configuration submission or device change. | [#19][19] [#37][37] |

## Systems, modules and protected surfaces
[ApplicationV2](https://foundryvtt.com/api/v14/classes/foundry.applications.api.ApplicationV2.html) identifies a window. Its package must still describe what an unfamiliar field accepts. Do not imply an integration is installed because a schema exists.

| ID | Surface | Core | Paste Eater | Proposed behavior | Verify | Issues |
| --- | --- | --- | --- | --- | --- | --- |
| EX01 | Custom sheet tab, editor, shadow control or older sheet | **X** System or module supplies UI | **Some** Exact file controls and custom editors can opt in | T,I,V,A,P,R,F – Require one registered owner, eligible types, preview and cancel. Prefer existing handlers. Bind sheet actions to the exact editable application. | Try legacy and modern sheets, rerender and two competing handlers. A focused editor and a second identical sheet must keep their own paste. With Quick Insert open above either, only the search query changes. | [#19][19] [#36][36] [#55][55] [#113][113] [#114][114] [#118][118] [#121][121] [#126][126] [#128][128] [#129][129] [#137][137] |
| EX02 | System resources, spells, inventory rows and ability icons | **X** Meaning depends on ruleset | **Some** An exact system receiver requires a matching game system and an editable document | I,R,T,F – Use exact embedded context only. Review system rules or character data before updating the chosen document. Keep values and formulas native. | Compare a matching and unrelated system, lookalike field, missing companion and denied owner. No write if access changes during review. | [#26][26] [#31][31] [#36][36] [#60][60] [#126][126] [#128][128] [#129][129] [#131][131] [#134][134] [#135][135] [#137][137] |
| EX03 | Custom audio pages, 3D boards, animation, map or game system importers | **X** Needs a registered package or importer | **Some** A registered owner can stage audio, PDF, a supported texture or clip-specific captions | T,I,V,A,P,R,F – Respect declared formats only. Disable integration when package unloads. Only offer Universal VTT imports to an active canvas adapter. | Disable a required package and paste the same file. No fallback placement. Compare a map-only drop with mixed files, a Foundry document drag and missing Scene creation rights. With native canvas paste enabled, only the explicit map drop should reach the adapter. | [#36][36] [#38][38] [#49][49] [#59][59] [#61][61] [#113][113] [#116][116] [#120][120] [#126][126] [#130][130] [#132][132] [#133][133] [#136][136] [#137][137] |
| EX04 | Image popout, shared content, embedded viewers and foreign frames | **L** ImagePopout renders a viewer | **Guard** No implicit edit | * – Let viewer or frame own paste. No file processing behind it. | Close viewer with selected Token behind it. No art change. | [#19][19] |
| EX05 | AV tiles, player list, pause, loading, support and stream-only UI | **S** No general editable media surface | **Guard** No inference from background | * – Require explicit editable form or composer before handling. | Check no chat, playback or placement on inactive UI. | [#19][19] |
| EX06 | Setup, join, package install, user management outside a world | **X** In-world module unavailable | **Guard** Outside scope | * – Keep core browser paste for manifests, names, passwords and keys. | Check navigation boundaries. No listener or clipboard logging. | [#19][19] |
| EX07 | Secrets, authentication, private settings and inaccessible sheets | **S** Native protected controls | **Guard** Never inspect for media | * – No raw clipboard capture, logging, links or backend probing. | Use harmless dummy data and inspect redacted diagnostics. | [#19][19] [#37][37] [#41][41] [#61][61] |

## How this was checked

**Build and scope.** Compared the [14.371 release](https://foundryvtt.com/releases/14.371), linked v14 documentation, installed templates and document schemas, and [the module router](../src/ui/paste-events.js), [field allowlist](../src/field-targets.js) and [selection logic](../src/canvas/selection.js). The live GM session used Chrome on Windows, with a second editor probe in Firefox with Universal Tabletop System 1.2.1. Foundry needs a game system. Actor and Item results here describe that system.

**Native baseline.** In a separate QA browser context, suppressed only Paste Eater's JavaScript and stylesheet and checked that its runtime API was absent. The installed module record remained. Visited all 13 sidebar tabs and identified all eight control groups. Opened core controls with disposable in-memory documents and compared pickers, clickable art, editors and disabled fields. The Tile palette was checked with its layer active. Adventure export needs a suitable pack, so that row remains conditional.

**Probe results.** Dispatched synthetic clipboard events in the isolated client. In a document-bound ProseMirror test editor, an instrumented upload substitute counted one image request for PNG and none for WAV, WebM or PDF even though the editor consumed their file events. The sampled configuration path inputs and portrait buttons did not consume file paste natively. In Firefox, constructing the synthetic event left its file list empty. Repeating with an explicit test data transfer and calling the plugin directly both reproduced the same image-only upload behavior. Verify the file list reaching the handler before scoring a simulated case. These probes measure handler decisions. They cannot prove operating-system clipboard delivery, decoding or durable storage.

**Module comparison.** Loaded the local 1.4.2 build normally and ran its field-target helpers against rendered controls. Token texture, PDF page source and both sound paths matched. The live prototype and Actor/Item image buttons did not. Other statuses combine code inspection, earlier workflow coverage and documentation. A live form finding is not an end-to-end pass for every input, role, system or browser.

**Automated coverage for [#113][113].** The [registry tests](../test/unit/integration-registry.spec.js) exercise activation, vetoes and error isolation. The [pipeline tests](../test/unit/paste-pipeline.spec.js) cover synchronous claims, cancellation, target changes and map file batches. The [creation tests](../test/unit/created-documents.spec.js) and [explicit workflows](../test/unit/explicit-integrations.spec.js) distinguish new documents from updates, cancellations and private messages. The [Playwright scenarios](../test/playwright/integration-registry.spec.js) cover the chooser, a new Tile, whisper privacy, a detached field and Player permissions. Record browser observations separately in [client verification](attachment-verification.md).

**Development checks.** The [Quick Insert tests](../test/unit/integrations/quick-insert.spec.js) cover focus and native event handling. The [Tagger tests](../test/unit/integrations/tagger.spec.js) cover new documents, replacement and permission changes. For [#137][137], follow the [combination matrix](../TESTING.md#module-and-system-combinations) with the same focus, selection and gesture. Distinguish a test adapter from a real package and a synthetic event from native input.

## Validation and maintenance

1. For each row, test each listed kind as a permitted user, an incompatible kind and a denied or read-only path. Use the [platform checks](clipboard-platforms.md) for real gestures. For guards, try text, a file and a URL with chat and a selected Token behind the control.
2. Verify the target, caret or affected document IDs, number of uploads, actual rendering or playback, cancellation, Save and reopen. Count unintended chat messages, placements, permission changes and network requests. A declined action should produce none. Test public and private access from a second client.
3. Start with the [smallest useful check](../TESTING.md#pick-a-check). Compare the nearest competing route. Use [field tests](../test/playwright/smoke.art-fields.spec.js), [canvas tests](../test/playwright/smoke.canvas-media.spec.js), [chat drafts](../test/playwright/chat-drafts.spec.js) or [permissions](../test/playwright/permissions.spec.js) as appropriate. Record real OS paste separately from synthetic events.
4. Keep IDs stable. On Foundry or system upgrades, recheck actual controls, native keybindings, registered page types, media categories and permissions. Split a row if the owner or outcome differs. Link the relevant [enhancement](../CONTRIBUTING.md#file-an-enhancement), add the observable check, and change current support only when implementation evidence exists.
5. Keep the seven column layout, evidence and support prefixes, media list and numbered issue references consistent. Run `node scripts/check-paste-targets.js` after edits. The index is developer documentation and stays outside the installed module.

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
[15]: https://github.com/sayhiben/foundry-paste-eater/issues/15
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
[32]: https://github.com/sayhiben/foundry-paste-eater/issues/32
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
