# Attachment client verification

[Living checklist on GitHub](https://github.com/sayhiben/foundry-paste-eater/issues/20) · [Attachment cases](attachments.md) · [Target IDs](paste-targets.md) · [Client and input guide](clipboard-platforms.md)

**Baseline on 28 December 2026.** Windows host, Foundry VTT 14.371, Universal Tabletop 1.2.1, GM account, local build of Paste Eater 1.4.2. Record newer results alongside their versions. Count a native check only for the exact producer, gesture, target, role and device tested. Keep failures and blocked cases visible. A blank platform history means pending.

## Returning from chat to the canvas

**30 December 2026 UTC · Windows · Foundry 14.371 · Shadowrun 2E 1.0.30 · Player · WI01, CH01–CH03, CA03, CA07.** On 1.6.0, clicking the board after clicking the chat composer focused the game in both Chrome 159.0.8154.113 and Firefox 146.0.1. Firefox still dispatched Ctrl+V to the chat editor, even after a second board click. Chrome dispatched it to the game.

With the local fix, the [browser regression](../test/playwright/chat-focus.spec.js) passed in both browsers for an empty chat caret and a selected, unsent whisper draft. A separate check clicked a visible Token and confirmed one controlled Token. Ctrl+V went to the game, the draft stayed intact and clicking chat restored chat paste. Playwright issued the clicks and keystrokes. The checks cancelled the browser's paste event during capture without reading the clipboard, uploading a file or sending a message. Manual keyboard, menu and touch checks remain separate.

## 1.6.0 release checks

**29 December 2026 UTC · Windows · Foundry 14.371 · Universal Tabletop System 1.2.1.** Chrome 159.0.8154.113 and Firefox 146.0.1 used a disposable world with GM and Player accounts. Clipboard events and test files were synthetic. The additional touch checks used Chrome emulation.

### Photo review and cropping

- **EXIF orientation · FILE03, FILE04, CA03.** The first run waited for cropping while the still-image review was open. Checking the preview itself then exposed a zero-width image. Foundry removed the local image URL from the dialog markup. Paste Eater now assigns the verified PNG after render. Chrome and Firefox displayed 80 × 240 pixels before any Token creation. After approval the saved crop had the expected blue and red edges. The Token framing preference survived reload.
- **Phone pair and artwork · [#57](https://github.com/sayhiben/foundry-paste-eater/issues/57).** Chrome displayed the [rotated 48 × 64 still](review/target-57.png) and a 2 × 1 merged PSD. Cancel made no upload. Each approval uploaded one PNG. The motion payload and test metadata stayed out of the resulting image. Physical phone inputs remain pending.
- **JPEG conversion · ADM03, CH01.** Chrome’s canvas encoder included a color profile, opening photo review before the optimizer. A metadata-free JPEG exercised the intended format restrictions directly. Chrome and Firefox verified zero writes for the denied output and one 64 × 32 PNG for the allowed output.

### Browser and storage results

- **Chrome · 192 distinct cases passed across the full run and reruns.** The first run passed 180 of 196 cases. Four failed, eight more in the same serial chat file did not run, and Windows skipped four macOS Finder checks. The two JPEG cases are described above. The chat-to-canvas test now chooses **Still PNG** for an animated GIF before checking for one new Token and no second message. On the fixed build (JavaScript SHA-256 prefix `b5cad456f37b`), all 23 cases in the four affected files passed together. The change to the runtime was confined to the photo preview.
- **S3 · FS01, FS04.** An interrupted framing test left the canvas targeting Tokens. The first canvas upload check stopped at Token creation. The rerun set and restored the active-layer policy. Both the focused picker and canvas cases verified PNG metadata in the designated bucket and empty test prefixes after cleanup. The uploaded Tile texture rendered with its expected dimensions.
- **Firefox · seven checks passed.** In addition to both JPEG checks, verified square SVG sizing, external SVG rejection and local conversion, chat upload, scene upload and manual paste after clipboard denial. The first EXIF test delivered an empty transfer in Firefox. Assigning the test clipboard explicitly, as in the shared helper, delivered the intended file.
- **Chrome supplemental checks.** Cancelling both group whispers kept the drafts and made no upload. Scene-only, default and Chess Piece Token creation respected rotation choices. Verified animated WebP on a Tile, PDFs through the scene prompt and picker, and scene and chat uploads with touch emulation. An observer-only Journal blocked the Player’s PDF before upload. Recommended defaults preserved the destination, client values and hidden settings.

### Populated world · [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137)

Chrome passed nine configurations. Start and finish with Paste Eater alone. Check Quick Insert 3.8.0 and Monk’s Enhanced Journal 14.02 individually and together. Do the same with Tagger 1.6.0 and Sequencer 4.3.2. For the populated world, enable all four plus Monk’s Active Tile Triggers 14.01 and Universal Battlemap Importer 6.1.2.

- The GM’s Shift bypass left the scene unchanged. PNG creation and replacement each uploaded once. Replacement preserved Tile dimensions and position. A restricted Player could do neither. Quick Insert owned its search field. No additional Notes, Actors or chat messages appeared.
- The first Tagger run counted an extra Tile update. Inspecting the changes separately confirmed a single `paste-eater` tag on creation. The texture update on replacement preserved that tag.
- Quick Insert failed to initialize with its default subtype filters on Universal Tabletop. The search checks passed after disabling **Add default filters for subtypes** and reloading. The original module set and setting were restored. See the [earlier comparison](#phase-2-integration-checks) for the baseline without Paste Eater.

## Phase 2 integration checks

**29 December 2026 UTC · development after 1.5.0 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · User Data.** The [combination plan](../TESTING.md#module-and-system-combinations) tracks [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137). These are automated UI and synthetic clipboard tests. Native keyboard, menu and mobile paste remain unverified.

In separate disposable worlds, use a GM and a Player. On Universal Tabletop System 1.2.1, compare Paste Eater alone, [Tagger 1.6.0](https://github.com/fantasycalendar/FoundryVTT-Tagger/releases/tag/1.6.0), [Quick Insert 3.8.0](https://gitlab.com/fvtt-modules-lab/quick-insert/-/tree/3.8.0) and both together. Repeat the pair on [D&D 5e 6.1.2](https://github.com/foundryvtt/dnd5e/releases/tag/release-6.1.2). Reload after changing the module set. Use active-layer creation, backing Actors, the Assistant minimum for canvas media, Shift bypass and default paste rules.

| Cases | Observed result |
| --- | --- |
| CA03, CA04, CA09, AU01, FILE03, FILE08, ADM01 · [#115](https://github.com/sayhiben/foundry-paste-eater/issues/115) | **Pass.** As GM, paste a PNG to create a Tile, replace its texture, create a backed Token and confirm a WAV as an AmbientSound. Four uploads in each run. With Tagger enabled, `paste-eater, qa-{type}, {date}, qa-{type}` gave three distinct tags per new placeable and one tag update each. Tags persisted after reload. Tile position, size and existing tags survived replacement. No backing Actor tags. With Tagger disabled, no setting or tag updates. Shift and the restricted Player produced no upload or write. |
| WI02, WI03, ED08, EX01, FILE01, FILE18 · [#114](https://github.com/sayhiben/foundry-paste-eater/issues/114) | **Pass with configuration.** Open Quick Insert with Ctrl+Space, including over a sheet with a Token selected. Plain text, text plus HTML, text plus file and a root-targeted paste propagated once with focus intact. Separate keyboard input reached search. The GM saw the new backing Actor once without reload. The Player saw no match. Two visible Actors created in bulk appeared once each for both users. No unintended uploads or document changes. |
| EX02, DI02, FILE12 · [#126](https://github.com/sayhiben/foundry-paste-eater/issues/126) | **Pass with test adapters.** Focus the Actor directory create button. Cancel a plain-text score and accept a single JSON file. A D&D-only test adapter saw neither paste on Universal Tabletop. In D&D it reviewed both and simulated one confirmed write. A second test adapter requiring Tagger only inspected with Tagger enabled. A legacy module registration initialized on both systems. Zero uploads or document changes. The public companion test also rejected a stale chooser and left a textarea alone on both systems. |

**Setup findings.** Quick Insert's default subtype filters failed on Universal Tabletop, including when re-enabling the option. Disable **Add default filters for subtypes** there and reload. D&D 5e passed with its normal filters. The first reload checks also exposed a test helper setting the canvas pointer to null. Keeping it outside the scene resolved Foundry's mouse-move error. Module settings and enabled sets were restored.

The initial structured tests use a synthetic score recognizer in a test-only build. The package-specific runs below use the development runtime. Keep untested combinations in the [comparison plan](../TESTING.md#module-and-system-combinations).

### Canvas effects and trigger Tiles

On the same Foundry and Universal Tabletop builds, compare Paste Eater alone, Sequencer 4.3.2 alone, Monk’s Active Tile Triggers 14.01 alone and both with Tagger 1.6.0. Use synthetic browser paste events with the WebM, PNG and WAV fixtures. These checks count upload requests and inspect documents, saved state and playback hooks. They do not measure speaker output or exercise a native OS paste.

The three-module repeat used the same OGG on one controlled trigger Tile. Choosing Sequencer produced one upload, one start and one end on each of the GM and Player clients. The Tile and its tags were unchanged. Choosing Monk’s added the action silently and played on the later trigger. Motion playback was checked with WebM. Animated WebP depends on a loader that can play it.

- **Pass · [#116](https://github.com/sayhiben/foundry-paste-eater/issues/116) · CA03, CA04, CA07, AU01, FILE07, FILE08.** The baseline WebM created one Tile. Sequencer offered playback beside the core action. Cancel produced zero uploads. One-shot WebM and sound each started and ended once, with one upload and no new placeable, Actor, Note or message. Two controlled Tokens shared one upload and retained two separate attached effects after reload. Choosing core created one WebM Tile with one tag when Tagger was active. The initial positional sound did not finish without a listening Token. The final one-shot action explicitly plays for everyone.
- **Pass · [#118](https://github.com/sayhiben/foundry-paste-eater/issues/118) · CA09, AU01, WI09, FILE03, FILE08.** On a configured Tile, the restricted Player, Shift bypass and cancelled chooser or sound review produced no upload or edit. Appending an image and a Play Sound action produced two uploads and two flag changes, preserving the texture, geometry, existing entries and tags. The competing Sequencer action remained visible. Staging the real action picker emitted one input and change event. Saving and cancelling each staged one upload without an early Tile write. After reload, one manual trigger played the saved sound once on both GM and Player clients at volume 1 with looping off. No extra upload or Ambient Sound appeared.

### Image framing

[View the combined Token scope and framing dialog](review/target-107.png). The screenshot uses the test fixture and shows the scene-only default before a choice.

**Pass · [#107](https://github.com/sayhiben/foundry-paste-eater/issues/107) · CA03, CA07, CA17, AR02, AR03, AR10, DI02, ADM03.** In Chrome on Universal Tabletop, run [image framing](../test/playwright/image-framing.spec.js) with the config, directory, portrait, Player upload and optimization cases. A 240 × 80 synthetic PNG cropped to the rightmost 80 × 80 retained red corners and a transparent center. One request stored the crop. Batch mode then stored the complete 240 × 80 image on the same Token. Undo restored review. A changed selection stopped before upload. Chat accepted the PNG without framing. A JPEG marked Orientation 6 produced upright 80 × 240 pixels. Saving just the Token override survived reload.

The combined chooser kept scene-only replacement as its default. Escape initially reached the game menu. After the fix, Escape cancelled before storage and allowed a retry. The synthetic Actor confirmation left the base Actor and Token art alone. The Actor draft and Player avatar staged successfully. A 10 MB avatar kept its transparency after resizing. The live Placeables check used a Tile. Token row scope, pointer capture and closing a window mid-review also have unit coverage. Native clipboard, physical touch and detached framing remain separate manual checks.

### D&D 5e artwork

**Pass · [#121](https://github.com/sayhiben/foundry-paste-eater/issues/121), [#117](https://github.com/sayhiben/foundry-paste-eater/issues/117) · AR02, AR03, ED08, WI09, FILE03.** Compare D&D 5e 6.1.2 alone, Tidy 5e Sheets 15.3.0, Tokenizer 5.0.3, then both with Quick Insert 3.8.0. Tokenizer’s packaged manifest lists Foundry 13 as verified. These results describe this particular Foundry 14.371 pairing.

- With an NPC sheet over a selected Token, the baseline stayed native. On an editable Tidy sheet, a synthetic PNG paste offered Tidy and Tokenizer together. Quick Insert retained its search query. Shift bypass, play mode, a restricted Item and chooser cancellation caused no upload. A Player owning the Actor could cancel the choice when granted upload permissions. Without those permissions the paste stayed unclaimed.
- Confirming the Tidy action changed only the NPC portrait in one upload. The first run exposed Foundry’s automatic update to a default prototype. The fix preserved that texture, both placed Tokens and a synthetic portrait override. Character, group and vehicle checks passed with Tidy alone. The registered header command used a mocked clipboard read. The Item action required confirmation and one upload.
- Tokenizer received a single stored input. Its own paste handler added one layer. Closing the editor kept existing art. With only Token output enabled, the linked save changed the prototype and the unlinked save changed just the placed texture. Each used one input upload and one Tokenizer output. Changes survived reload. Wildcard and disabled output guards also have unit coverage. Detached Tidy sheets and native OS clipboard gestures remain manual checks.

### Shadowdark import review

**Pass · [#132](https://github.com/sayhiben/foundry-paste-eater/issues/132) · CA05, DI02, FILE01, FILE12.** Shadowdark 4.1.3 reported `Player` and `NPC` in its Actor data models. Use a four-line synthetic monster and a Shadowdarklings export with empty inventory and a class available in the installed packs. Compare direct native import with text at **Create Actor**, a single JSON file there and monster text on the empty canvas. Count changes after both clients finish signing in.

The system mapped Bard to its installed legacy variant. The character matched the native result including ancestry, class, 12 gear slots and seven embedded items. The CS6 variant was unavailable in these packs even during direct native import. Character review needs a second explicit paste of the JSON into the system form. A file reached review and could be cancelled. The monster field was prefilled and the final NPC matched the direct import. No Actor existed until native submission. No upload, chat, scene or Journal write accompanied the imports.

A restricted Player, missing score or modifier, two monsters, Shift bypass, an invalid file, missing source, an already open importer and cancellation produced no unintended write. Repeating after a native import exposed a closed window retained by Foundry. The repeat passed after ignoring the stale window. The browser events were synthetic. The native forms and system callbacks were real.

## 1.5.0-rc.1 release checks

**29 December 2026 UTC · Windows build 26300 · Foundry 14.371 · Universal Tabletop System 1.2.1.** Chrome 159.0.8154.113 ran the full Playwright suite with GM and Player accounts, User Data and S3. The served runtime matched the packaged JavaScript (SHA-256 prefix `5e3b8d32789e`). Browser checks used synthetic clipboard events, automated UI actions and test files unless noted otherwise.

| Check | Result |
| --- | --- |
| Chrome · 189 cases | **185 distinct passes** across the full run and a focused rerun. Four macOS Finder cases skipped on Windows. The first run passed 180, failed two and left three in the serial error suite unrun. |
| Chat recovery and error reports | **6 passed on rerun**, including one repeat. The original local PDF URL was outside the allowed static folders. With a delayed 404 under the module path, the newer draft and selection survived. Player tests now use an owned Token because empty Tile creation requires scene rights. Verified errors with and without a connected GM, denied file permissions and a rejected backend write. These changes affected fixtures only. |
| S3 · FS01, FS04 | **Pass.** Focused picker and canvas uploads used the configured destination. The PNG metadata matched and the disposable prefix contained zero objects after cleanup. |
| Firefox 146.0.1 | **5 passed.** Square SVG sizing, external SVG rejection and local conversion, chat upload, scene upload and manual paste after clipboard denial. |
| Additional Chrome checks | **Pass.** Cancelling `/gm` and `/players` confirmations preserved both drafts with no upload. A restricted Player's PDF stopped at Note update rights. Applying recommended defaults preserved the upload destination, client preferences and hidden settings. |
| Canvas and controls | **Pass.** Scene-only, default and Chess Piece Token creation respected the rotation setting. A two-frame WebP was accepted as Tile art. The scene paste prompt and upload button each produced one PDF Journal and Note. Chat and scene uploads also passed with Chrome touch emulation. |

### Module combinations for [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137)

In Chrome, reload after changing the enabled set. Start with Paste Eater alone, then try Tagger 1.6.0 and Sequencer 4.3.2 separately and together. Repeat with Quick Insert 3.8.0 and Monk’s Enhanced Journal 14.02 separately and together. For the populated world, enable all four plus Monk’s Active Tile Triggers 14.01 and Universal Battlemap Importer 6.1.2. Repeat with the original set after disabling the extra modules.

- **Pass · CA04, CA09, WI09, FILE03.** With the Tiles layer active and the minimum canvas role set to Assistant, the GM's Shift bypass produced no upload. A 25,658-byte `image/png` created one Tile with one upload. Replacing the controlled Tile uploaded once and preserved position and dimensions. The restricted Player produced no upload or write. No extra Notes, Actors or messages appeared.
- **Pass with configuration · ED08, EX01, FILE01.** With a Journal open and a Tile selected, the Quick Insert input retained a synthetic `text/plain` paste. The event was left unconsumed. Separate keyboard input reached the query. No upload or scene change followed.
- **Upstream startup failure · [#114](https://github.com/sayhiben/foundry-paste-eater/issues/114).** Quick Insert 3.8.0 could not initialize its default subtype filters because this system omitted Item subtypes. This also reproduced with Paste Eater disabled. Turning off **Add default filters for subtypes** and reloading enabled search for the comparisons above. Original settings were restored after testing.

These checks cover coexistence with real packages. The registry suite below uses a test adapter. Automatic tags, effect playback, trigger editing and other proposed adapter actions remain pending. Foundry 13, physical gestures, macOS Finder and native mobile input were not verified for this candidate.

## Integration actions · [#113](https://github.com/sayhiben/foundry-paste-eater/issues/113)

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · User Data.** Playwright served the branch JS and CSS to an isolated test browser in the disposable world. A test adapter used the public API. File transfers came from synthetic paste and drop events. These checks do not establish native OS clipboard behavior, Foundry 13 compatibility or compatibility with a specific third-party module.

| Target | Observed result |
| --- | --- |
| CA04, FILE03, ADM01 | Escape closed [Paste As…](review/target-113.png) with zero uploads. Two concurrent requests from the winning action returned the same path after one POST. A separate run required upload approval and wrote once after the dialog closed. |
| CA04, EX03 | Selecting core creation returned the live Tile to the decorator once. The competing action did not run. |
| FILE13, EX02 | The board handed a synthetic external `.uvtt` file to the test action with no upload. The test stopped at handoff and did not import a map. |
| CH03, WI01, WI03, EX01 | A cancelled whisper kept its draft private. The exact field in a detached Scene sheet received one preview and cancellation. Neither reached canvas inspection. A Player below the canvas role could not trigger the integration. |

The original [integration suite](../test/playwright/integration-registry.spec.js) covered seven cases. Five companion checks exercised a whispered PDF with two Players, Region mode, ordinary Tile creation, chat audio review and existing exact-field registration and teardown.

### PR 125 review fixes

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · GM and Player · User Data.** All nine integration cases passed on the [updated branch](https://github.com/sayhiben/foundry-paste-eater/pull/125) in the same disposable world. Playwright served the rebuilt runtime and stylesheet to the browser. These checks used synthetic events and a test adapter.

- Changing Journal readers while Paste As… was open prevented the pending append. A fresh paste to the same Note succeeded.
- A veto on two PNGs ran once and left the paste event untouched. No chooser opened, no upload started and no Tile appeared.
- With the native canvas paste rule, the browser kept the `.uvtt` paste. Dropping the same file invoked the adapter once without uploading or importing it.

The fixed-clock filename checks used a mocked S3 destination. Live S3, native clipboard gestures, Foundry 13 and third-party modules remain unverified.

### CA13 · Page permissions during Paste As…

On 28 December 2026, a GM used Chrome 159 on Windows with Foundry 14.371 and User Data. Playwright dispatched a synthetic text paste to a Note linked to a private text page in a player-readable Journal. While the chooser was open, the GM granted Observer access on the page alone. Foundry confirmed that a Player could now read it. On `f315134`, the pending text was appended. With the page ownership check, the pending paste made no change and a fresh paste succeeded. The test removed its Note and Journal.

## Clipboard destinations and upload policy

**28 December 2026 · Windows · Foundry 14.371 · Universal Tabletop System 1.2.1 · User Data.** One Playwright worker used the disposable world. Chrome 159.0.8154.113 passed 20 distinct cases across the builds below. Firefox 146.0.1 passed four of those cases on the final runtime. Tests used a GM unless noted. Clipboard payloads were synthetic.

| Issue and target | Observed in Chrome |
| --- | --- |
| [#47](review/target-47.png) · URL05 | A Tenor GIF link with a companion PNG remained editable. No provider request, upload, post or canvas change. |
| [#59](review/target-59.png) · FILE09, EX03 | A test integration staged the English cue starting at 500 ms for the registered clip. Without permission to store it, review showed the transcript and left the field intact. |
| [#35](review/target-35.png) · DI10, FILE13 | Import Data rejected the wrong document type. Cancel preserved the Item. Applying a matching Item export kept its ownership and document count. |
| [#39](review/target-39.png) · SC05, SC06 | Canceled a PDF. Created a text page and a stopped track, saved the links to an inactive Scene and checked the active Scene stayed unchanged. Only the recording counted as a write. |
| [#40](review/target-40.png) · CA17 | Enter opened review on the second Tile while the first stayed selected. Cancel left both intact. Applying changed only the second texture, then text added one linked page. |
| [#42](review/target-42.png) · ADM01 | A GM saved a Player chat exception and canceled another edit. A Player could still stage an avatar while the chat upload was blocked. The initial run lacked a writable test folder. The GM prepared it on retry. |
| #45 · ADM03, AR10 | One 4,000 × 3,000 PNG over 9 MB produced one stored 512 × 384 image within 256 KiB. Alpha samples were 0 and 255. Closing the sheet preserved the saved avatar. |
| #46 · ADM04, CA09, SC01, SC03 | The 16 px sprite doubled with exact color blocks and unchanged Tile geometry. The reopened Scene retained its placement and grid. Its 2,048 × 1,024 background preserved label ink and the sampled grid intersection. |
| #51 · ADM06, FILE10, JO07 | Under a tight budget the canvas PDF matched the original bytes and had no thumbnail. The source-only field stayed staged without a preview. A separate whisper check confirmed the intended Player could read the card and Journal while another Player could not. |
| [#54](review/target-54.png) · ADM09, FS10 | Refreshed and exported the GM audit with a 30-day preview filter. Missing measurements remained unknown. Export omitted test filenames and document names. The support panel launched settings and stripped a signed query from its bundle. A Player was denied all three report methods. |
| #54 · FILE06 | Retested cancellation and retry of SVG drafts for Journal, Scene, Actor and Item creation after adding draft accounting. Each successful retry wrote one file. |

The first 16 Chrome cases passed on `f88e32c`. Review then found that draft saves bypassed accounting. The Scene link test passed again with a write count assertion alongside four SVG draft cases. A screenshot showed the audit controls overlapping the next group. The corrected layout passed an overflow assertion and visual inspection on `f7e6700`. Firefox repeated the avatar, sprite, map and audit checks at `73f0406`. The last two builds share runtime SHA-256 prefix `7eb060dd0f4e`. All 1,536 unit tests in 48 files passed with coverage, lint, type checks, bundle parity and inventory validation.

Provider snapshots, partial failures and shared roots used fixtures. Live provider APIs, external caption storage, raw storage access as a bystander, alternate backends, Foundry 13, native clipboard gestures and physical mobile clients remain unverified.

## Map and sprite resizing · ADM04, SC01 and CA09

**28 December 2026 · Windows · browser-only.** With stubbed settings and permissions, Chrome 159.0.8154.113, Firefox 146.0.1 and Windows WebKit 26.0 ran the #46 optimizer on generated PNGs. Each reopened a 16 px sprite at 32 px with three exact colors including transparency. One blue source pixel occupied the expected 2 × 2 block. Bicubic enlargement of the same image gave nine colors. A requested 3× enlargement stopped at the configured 2× cap.

The synthetic 32 × 16 grid map shrank from 4,096 × 2,048 to 2,048 × 1,024 at 64 px per square. A four-pixel-wide line became two dark pixels at positions 64 and 65, with white at 63 and 66. A 32-byte output cap stopped the same conversion. These are in-memory browser results. They do not establish readability of individual labels, Foundry placement, real device gestures or storage behavior.

## Encoded image restrictions

**28 December 2026, Windows Chrome 159, Foundry 14.371, Universal Tabletop System 1.2.1, GM, User Data.** Runtime SHA-256 prefix `088d056600a1`. Two Playwright cases passed. A synthetic 128 x 64 JPEG paste with PNG as the sole output and PNG denied produced zero uploads and no chat message. Denying WebP by MIME while permitting PNG produced one message and one stored PNG. Decoding it confirmed the output-specific 64 x 32 dimensions. The large avatar case still produced one 512 x 384 image within 256 KiB. No physical gesture was tested.

## Local image processing · ADM03, AR10 and AR02

**28 December 2026 · Windows · browser-only.** Playwright ran the #45 source helpers with stubbed permissions and settings. Generated 4,000 × 3,000 PNGs had a transparent corner and a noisy band. Each avatar and portrait reopened as WebP at 512 × 384 and 1,024 × 768 respectively. Transparent and opaque samples measured alpha 0 and 255. Adding a required credit produced PNG. The separate icon probe used a smaller source because the 10 MB fixture exceeded the 8 MiB icon limit and was refused as intended.

| Browser | Source bytes | Avatar bytes | Portrait bytes | Credited avatar bytes |
| --- | --- | --- | --- | --- |
| Chrome 159.0.8154.113 | 10,104,490 | 10,738 | 69,742 | 134,817 |
| Firefox 146.0.1 | 10,208,919 | 30,184 | 115,858 | 169,579 |
| Windows WebKit 26.0 | 9,989,224 | 33,014 | 125,988 | 165,012 |

Firefox initially rejected the rotated JPEG Blob. The image-element fallback then passed. All three decoded the 100 × 80 orientation-6 JPEG as 80 × 100, red above blue, with no EXIF marker in the output. Half-transparent green composited over black and white within one channel level of the expected colors. These checks used generated files in memory. They do not verify upload destinations, real phone cameras, native gestures or actual Safari devices.

## Upload review for shared files

**28 December 2026, Windows Chrome 159, Foundry 14.371, Universal Tabletop System 1.2.1, GM, User Data.** Runtime SHA-256 prefix `5f98409169fc`. Two Playwright cases passed with synthetic WAV pastes. With the recommended audio rule and a chat review rule, canceling upload review sent no file or message. A retry with confirmation sent one file and one chat card. The ordinary audio card case passed with no new canvas objects. The first attempt found the dialog title only as a heading. The rerun located it that way. Native clipboard gestures remain unverified.

Unit checks reproduced the missing confirmation and changed SVG bytes before the fix. Chat and picker tests now compare a retained viewBox-only SVG byte for byte. For a profile allowing normalization, the review shows the final stored size.

## Review fixes for paste rules and SVG drafts

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · Universal Tabletop System 1.2.1.** One Playwright worker used a GM in the disposable world with User Data. The browser loaded the candidate JavaScript and CSS locally. Paste events were synthetic. The checks below cover five distinct cases. They do not verify a physical clipboard gesture.

| Review | Build | Observed result |
| --- | --- | --- |
| [#92](https://github.com/sayhiben/foundry-paste-eater/pull/92) · CA05, CH01, URL02 | `c867de8` and combined | A canvas article URL with native text enabled left the paste event alone. In empty public chat a fixture served WebM at a PNG URL. The video rule kept the URL editable after one request, with zero uploads, messages or scene changes. Unit tests also checked extensionless video markup, CSV links, fallback images, focused fields and explicit scene reads. |
| [#100](https://github.com/sayhiben/foundry-paste-eater/pull/100) · JO01, FILE06 | `7f14a26` and combined | The [Journal draft](review/draft-svg.png) showed PNG and SVG options in its guidance. Escape closed the draft without uploading or creating a Journal. Switching back to Ask before submission kept Cancel usable. After setting Keep SVG, pasting again in the same draft created one Journal with one upload. |
| [#101](https://github.com/sayhiben/foundry-paste-eater/pull/101) · DI01–03, FILE06 | Combined | Repeated the cancellation, setting change and retry for Scene, Actor and Item drafts. Each stopped twice without a write, then uploaded once and created one document pointing to that upload. |

The combined build merged the fixes from `7f14a26` into `9ef1199`. Its runtime SHA-256 starts with `07c82e1cde28`. All 1,405 unit tests in 41 files passed, along with lint, type checking, bundle parity and inventory validation. The original checks follow.

## Paste defaults and document targets

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · Universal Tabletop System 1.2.1.** A single Playwright worker delivered synthetic paste events to the disposable world. The local harness served the candidate JavaScript and CSS in the test browser. Foundry handled the sheets, documents, permissions and uploads. The GM used User Data unless specified. The Player check used a second login.

Starting at `6f96f7c`, the ordered changes were [#18](https://github.com/sayhiben/foundry-paste-eater/issues/18) `fd446d7`, [#36](https://github.com/sayhiben/foundry-paste-eater/issues/36) `6d45e23`, [#26](https://github.com/sayhiben/foundry-paste-eater/issues/26) `60446d9`, [#28](https://github.com/sayhiben/foundry-paste-eater/issues/28) `171b4c5`, [#29](https://github.com/sayhiben/foundry-paste-eater/issues/29) `562ef70` and `2d62570`, [#22](https://github.com/sayhiben/foundry-paste-eater/issues/22) `0fd2da4`, [#31](https://github.com/sayhiben/foundry-paste-eater/issues/31) `6d2d165`, [#23](https://github.com/sayhiben/foundry-paste-eater/issues/23) `4845062`, [#25](https://github.com/sayhiben/foundry-paste-eater/issues/25) `089e19f`, [#34](https://github.com/sayhiben/foundry-paste-eater/issues/34) `f7a8781`. The shared runtime at `f7a8781` had SHA-256 prefix `5b06b8075b05`. All 1,388 unit tests in 41 files passed, with 99.80% statement, 100% function and 90.49% branch coverage. Lint, type checking, bundle parity, inventory validation, diff checks and packaging through Git Bash passed.

**21 distinct live checks passed**, counting each case once after corrections. The builds below were tested as the changes accumulated. Later directory changes did not alter earlier field or editor implementations.

| Target and capture | Revision | Result |
| --- | --- | --- |
| [AU01, CH01](review/target-18.png) | fd446d7, f7a8781 | Saved only the canvas audio exception. After reload two WAV pastes created two looping sounds and no post. A first assertion compared an encoded path to a raw name. Comparing new sound IDs fixed that test. |
| EX01 | 171b4c5 | A test system registration on an editable Scene sheet staged a PNG. Teardown left the next paste alone. |
| [AR02, AR03](review/target-26.png) | 171b4c5, f7a8781 | Canceled and then confirmed a synthetic Actor portrait change. Base Actor, prototype and placed Token artwork stayed intact. The repeat used a short fictional name for the capture. |
| [AR08, AR09, CT01](review/target-28.png) | 171b4c5 | Three cases checked placed Token image cancellation and WebM save, a staged tracker marker and an Actor-type override cancellation. |
| [SC10, SC12, SC14, CA15](review/target-29.png) | 2d62570 with the picker changes, f7a8781 | Four checks saved only the intended artwork and staged two Drawing fills until Apply. Foundry serialized an unset door sound as an empty value. Retested with a configured sound and confirmed it stayed unchanged. |
| [FS01, FS04](review/target-22.png) | 0fd2da4 | Two checks. A focused grid selected PNG, WebM, WAV and PDF in User Data without submitting the parent. With the default still on User Data a focused S3 picker wrote one PNG. Object type and size matched. The test verified its previously empty prefix was empty after cleanup. |
| [SC11](review/target-31.png) | 6d2d165, f7a8781 | Rejected a different parent, canceled a full page reference, then saved a relative link without creating a Note. |
| [ED02, JO04](review/target-23.png) and [JO02](review/target-25.png) | 089e19f with directory changes | Four checks. Inserted and undid audio and video links, saved and reopened a PDF link, then checked a separate WAV page in the second category with the same readers. Neighboring Journal media sources and Insert Image kept their normal save boundaries. |
| [DI01–03](review/target-34.png) | f7a8781 | Three checks. The first Scene had dimensions but no background. Setting the initial Level fixed it. The system's only Item type was filtered out. Accepting the sole base type fixed that case. A canceled review wrote nothing. Verified a 512 × 512 inactive Scene, one Actor and one Item in their intended destinations. |
| Player, AU01 and AR02 | f7a8781 | A separate local scenario confirmed the canvas loop setting and unchanged chat prompt. The Player lacked Scene update rights and two pastes created no sounds. Confirming an owned Actor portrait updated the portrait and preserved prototype art. |

**Still open for verification.** No physical keyboard, OS menu, mobile client, other operating system, Foundry 13 or second system was tested in this series. Successful sound creation was exercised as GM. Other pack permissions, specialist picker formats, concurrent editor changes and package conflicts have unit coverage. Direct storage beyond the tested User Data and S3 paths remains unverified.

## Clipboard budget and canvas link retest

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · Universal Tabletop 1.2.1 · GM · User Data.** Both findings were reproduced before the fixes. The retest used the same disposable world and local module routing as the [original series](#attachment-and-targeting-series). Only the harness routed assets locally. The candidate JS bundle had SHA-256 prefix `121489d7b9e7`. The direct clipboard read was stubbed and the browser paste events were synthetic. Physical clipboard gestures remain pending.

The source under test was `51123ea3ce` before adding this record. The stack follows `main` at `48c96204cd` through #84 `ab309b8cd6`, #85 `4292a362c9`, #86 `52818b41a9`, #87 `e8563f3632`, #88 `cece32dc8b`, #89 `2cb00ed2e8`, #90 `4cb75d3401` and #91 `51123ea3ce`. The two fixes propagate through the six dependent branches. Their individual feature changes are unchanged.

| Finding | Before | Verified result |
| --- | --- | --- |
| [#84](https://github.com/sayhiben/foundry-paste-eater/pull/84#issuecomment-8165224308) · ADM02 WI06 | A 46-byte HTML representation and a 25,658-byte download each fit a 25,703-byte input cap on their own. The scene tool accepted both together. | The direct scene action warned at 25,703 with zero uploads and no document changes. At 25,704 it uploaded once and created one Tile. Unit tests also cover the PNG fallback for an animated link and the other representations read before choosing a PDF or audio URL. |
| [#85](https://github.com/sayhiben/foundry-paste-eater/pull/85#issuecomment-8165225056) · CA05 URL01 | Plain CSV and JSON URLs hit file validation and produced no Note. | An article, CSV and JSON link each produced one Note linked to one Journal containing the original URL. Zero requests to the URL host, zero uploads and no Token or Tile changes. Unit tests also checked explicit imports, private links and disabled canvas text. |

All six selected Playwright cases passed with no skips. The two cases above ran alongside ADM02 network and output limits, SC08 picker restrictions, URL06 gallery links and URL08/URL14 hosted video and manifests. The combined run passed 1,275 tests across 31 unit files, coverage, lint, type checks and inventory validation. Each topic branch passed bundle parity and patch whitespace checks. No other browser, device or storage provider was exercised in this retest.

## Attachment and targeting series

**28 December 2026 · Windows · Chrome 159.0.8154.113 · Foundry 14.371 · Universal Tabletop 1.2.1 · User Data.** Playwright used a GM and, for private delivery, two Player sessions in a disposable world. These were synthetic browser events and file choices. No native keyboard or mobile gesture was tested.

The shared run started from `4ea6cf21bd` with [#48](https://github.com/sayhiben/foundry-paste-eater/issues/48), [#49](https://github.com/sayhiben/foundry-paste-eater/issues/49), [#44](https://github.com/sayhiben/foundry-paste-eater/issues/44), [#38](https://github.com/sayhiben/foundry-paste-eater/issues/38), [#24](https://github.com/sayhiben/foundry-paste-eater/issues/24), [#30](https://github.com/sayhiben/foundry-paste-eater/issues/30), [#12](https://github.com/sayhiben/foundry-paste-eater/issues/12), [#14](https://github.com/sayhiben/foundry-paste-eater/issues/14), [#16](https://github.com/sayhiben/foundry-paste-eater/issues/16), [#60](https://github.com/sayhiben/foundry-paste-eater/issues/60) in that order. The tested source was `ecdc80da29` before this evidence was added. The browser harness routed only the module script and stylesheet to the local candidate (SHA-256 prefixes `aba7a358eb2a` and `3f936662c3f5`). Test-specific remote URL fixtures were intercepted separately. Foundry handled the actual forms, documents, messages and storage. Local routing and the two extra texture probes are outside the published diff.

**Local checks.** All 1,265 tests in 31 files passed with coverage. Lint, type checks, target inventory and packaging passed. Each of the ten commits rebuilt its checked-in bundle without changes. The Windows default command shell lacked the Unix utilities for `npm run copy`. Git Bash ran the same package script successfully.

**Chrome checks.** The focused run covered 15 cases across the specifications below, plus two independent texture probes. Counts refer to distinct cases, excluding repeated runs. The Drawing screenshot comes from an earlier pass with the same dialog, before the chat changes. The repeat confirmed the behavior but caught the pause overlay during the screenshot.

| Issue and test | Observations |
| --- | --- |
| [#48](https://github.com/sayhiben/foundry-paste-eater/issues/48) · `smoke.direct-urls` URL06 | Reddit gallery text, HTML and a companion PNG left the exact link editable, even on an approved host. Zero gallery or thumbnail requests and unchanged document counts. |
| [#49](https://github.com/sayhiben/foundry-paste-eater/issues/49) · `smoke.direct-urls` URL08, URL14 | YouTube retained the time and playlist in chat. The canvas declined an HLS link. Zero requests to either host and unchanged document counts. |
| [#44](https://github.com/sayhiben/foundry-paste-eater/issues/44) · `smoke.direct-urls` ADM02 | One intercepted 17-byte response exceeded the 16-byte network limit. A local PNG exceeded the 8-byte output limit. Each warning named the limit. Zero uploads or document changes. |
| [#38](https://github.com/sayhiben/foundry-paste-eater/issues/38) · `media-capabilities` SC08, FILE03, FILE07 | The Tile picker rejected ICO and MPEG before contacting the host. A PNG named as JPEG uploaded once as PNG with matching bytes and left the Tile unsaved. Two local probes repeated the field and byte checks with synthetic 16×16 ETC1S textures using the client decoders. KTX2 returned `image/ktx2` and BASIS returned `application/octet-stream`. |
| [#24](https://github.com/sayhiben/foundry-paste-eater/issues/24) · `journal-media` JO05, JO06, ED05 | Staged a GIF and a WebM, checked saved pages after reopening and compared originals. A wrong-kind sound did not replace the source. The video field kept a provider URL native. Insert Image preserved alt text and waited for explicit insertion. |
| [#30](https://github.com/sayhiben/foundry-paste-eater/issues/30) · `drawing-text` CA15 | [Reviewed a Drawing label](review/drawing.png), canceled and retried Unicode text. The label changed only after confirmation and Foundry commit. No Note appeared. |
| [#12](https://github.com/sayhiben/foundry-paste-eater/issues/12) · `linked-handouts` CA11 | [Attached a PDF](review/handout.png) between two text pastes on a Token and a Tile. The original text page, pin count, Journal ownership, art and geometry survived. |
| [#14](https://github.com/sayhiben/foundry-paste-eater/issues/14) · `sound-replacement` AU02 | [Canceled and then replaced a recording](review/replace-sound.png). Only the path changed apart from Foundry bookkeeping. The hidden sound loaded a playable buffer and stayed silent. |
| [#16](https://github.com/sayhiben/foundry-paste-eater/issues/16) · `draft-attachment` CH02, CH03, FILE03, FILE10 | [Removed and canceled a staged PNG](review/caption-review.png) before retrying. PNG, WebM and WAV each produced one upload and one captioned message. The players had controls and no autoplay attribute. A private PDF produced one upload, one restricted Journal and one message. The intended Player saw the handout and the bystander could not. |
| [#60](https://github.com/sayhiben/foundry-paste-eater/issues/60) · `draft-attachment` FILE15 | [Reviewed a fictional calendar excerpt](review/excerpt-review.png). No field was selected initially. Cancel kept the draft. Only the chosen title and caption reached the intended Player, with no upload, Journal, external image request or visible message for the bystander. |

**Corrections during verification.** Early link tests exposed a circular import and overly broad handling of a citation fragment. The parser now lives with the transfer helpers and ordinary citation text keeps its existing route. The first handout test pasted again while the dialog was closing. It now waits for dismissal and checks that the next paste was handled. The first playback assertion matched “autoplay” in the test folder name. It now checks each media element directly. The review dialog also keeps the Remove label on one line.

**Pending.** Real clipboard producers and device gestures remain open under [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20). This run did not cover other browser engines, v13, every codec or alternate storage. Player clients checked delivery and access. Changes of authority during a workflow and several failure paths were simulated in unit tests.

## PR 80 verification on 28 December 2026

[PR #80](https://github.com/sayhiben/foundry-paste-eater/pull/80) for [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20) · WI01, WI04, WI06–08, FILE18. **Initial verification failed.** Head `e1232fd27b`, base `1152b66630`. The targeted run passed all 504 existing tests in `ui-and-hooks`, `media-helpers`, `paste-routing`, `workflows` and `chat-privacy`. [GitHub CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52338485556) passed. The extra checks below used a local test harness. No change to the candidate runtime or stylesheet.

### Retest after the four fixes

**Passed on `853832e`.** The JavaScript bundle had SHA-256 prefix `95866aa3c611`. The same Windows environment and local routes described below loaded that bundle and the updated CSS. All 1,028 unit tests passed with coverage. Lint, type checks, bundle parity and the target inventory passed. Playwright passed 11 distinct cases in Chrome, four in Edge and four in Firefox. The Chrome count includes the delayed-read case once across two runs.

| Finding | Retest and result |
| --- | --- |
| Denied transfer access | Simulated exceptions on canvas paste, chat paste and chat drop produced no errors, network fetches or writes in unit tests. The unfinished draft survived. In all three browsers a simulated unreadable transfer produced no Note or upload. |
| Filename without bytes | With a `Files` marker and no accessible bytes the simulated filename produced no Journal or Note. The plain-text control without the marker still created one of each in the unit test. |
| Late direct read | Separate blur and timeout tests discarded a late PDF in **Never show prompt**. The immediate control succeeded. In Chrome a controlled PNG returned after a real tab blur and 10.5 seconds caused zero uploads or document changes. |
| Covered audio dialog | Automated Ctrl+V with the Windows MP3 in the manual box opened the [unobstructed sound dialog](review/ambient-sound-choice.png) in Chrome. Confirming produced one upload and one Ambient Sound in each browser. Canceling a programmatic WAV restored focus to the box and retrying succeeded. |

All three browsers repeated the Windows file, bitmap, text and private chat checks below with the same results. Chrome also repeated the menu, browser denial, cancellation, manual paste race and upload fallback checks. The extra client probes used a local harness. The WAV cancel and retry case is in [the smoke suite](../test/playwright/smoke.misc.spec.js).

**Dependent [PR #81](https://github.com/sayhiben/foundry-paste-eater/pull/81).** Applied the changes from `e1232fd` through `5df4da9` over `853832e` in a separate checkout. The combined build (`63528dcabbbc`) passed all 1,060 unit tests with coverage, lint, type checks, bundle parity, inventory and five Chrome cases. The checks covered asynchronous choice, denied transfers, late reads and audio, plus a Windows file list. Two trusted Ctrl+V events delivered a PNG (25,658 bytes) and GIF (147 bytes) to the manual box. Cancel restored focus without writing. Retrying and choosing the PNG uploaded once and created one Tile.

Both source trees passed the 12 Linux keyboard cases and the X11 PRIMARY check described below. These used actual Linux clipboards with Foundry stubbed. The outstanding platform checks below remain open.

### Initial failures

- **Unreadable formats.** A denied virtual file plus a throwing `getData` raised `NotAllowedError` during canvas paste, chat paste and chat drop. The protected-link check read data before the guarded extractor.
- **Missing file bytes.** A transfer advertising `Files` and a plain filename with no accessible files created a Journal and Note. Without the file marker the same text correctly followed ordinary canvas text handling.
- **Late reads.** In **Never show prompt**, a simulated PDF delivered after blur or 10,001 ms still caused one upload, one Journal and one Note each. The immediate PDF control passed. These six failures and two passing controls reproduced in jsdom on both the head and the base. In a live Chrome check with **Never show prompt**, a controlled PNG read returned after a trusted tab blur and a 10.5-second delay. It still uploaded once and created one Tile. The first attempt saw no blur under focus emulation. The confirmed run disabled focus emulation during the tab switch.
- **Audio choice.** In Windows Chrome, Ctrl+V in the manual box delivered one MP3 (`audio/mpeg`, 2,298 bytes). Foundry opened **Create Ambient Sound** behind the paste box. The textarea intercepted the click on **Ambient sound** for the entire five-second attempt. A second run confirmed that the [paste prompt covered the dialog](review/pr80-audio-dialog.png) at the center of the button.

### Initial Windows checks

Windows build 26300, Foundry 14.371, Universal Tabletop 1.2.1, GM, User Data, Paste Eater 1.4.2 preview. The disposable world loaded the checkout's JavaScript (SHA-256 prefix `31c03cbe4c0b`) and CSS through local Playwright routes. A Windows Forms producer supplied harmless files, a bitmap or text. Playwright sent Ctrl+V in headed Chrome 159.0.8154.113, Edge 159.0.4402.78 and Firefox 146.0.1. Events were trusted and reached the intended editor. The system clipboard returned to its original empty state.

| Input and focus | Result in all three browsers |
| --- | --- |
| Manual scene box, path or filename (`text/plain`), rich text (`text/html` and `text/plain`) | Pass. No uploads or document changes. The upload option stayed available. |
| Same box, PNG file (25,658 bytes), bitmap as PNG (25,577 bytes on Chrome and Edge, 25,658 on Firefox), WebM (1,056 bytes) | Pass. Each gesture delivered one file and produced one upload and one Tile. |
| Same box, PDF (586 bytes) | Pass. One upload, one Journal and one Note. No extra scene or chat writes. |
| PNG in unfinished chat, PDF in a whisper canceled at confirmation | Pass. Both drafts remained intact with zero uploads, posts or document changes. |

In Chrome the native browser **Paste** menu delivered one bitmap with no V keydown. With browser read permission denied, the inline fallback accepted Ctrl+V once. Both cases produced one upload and one Tile. In three separate Chrome checks using mocked reads, cancel discarded the delayed result, manual paste beat the delayed result and the upload picker worked after denial. Upload and Tile counts were 0, 1 and 1. The delayed items were never read.

Harness notes. Clearing the pointer position initially caused a Foundry mouse-move error. Retesting used a valid position. The PDF assertion initially required an optional preview that this fixture did not produce. The first browser-denial test generated a folder name containing the word “permission” and hit the storage error classifier. A neutral name passed with browser denial unchanged. Initial attempts to target Chrome's native menu missed the control. The passing run used Windows UI Automation on the QA browser only.

### Initial Linux browser checks

Ubuntu 22.04.3 on WSL2, Playwright 1.58.2, headed Chrome for Testing 145.0.7632.6, source extractors from the PR with Foundry stubbed. Twelve Ctrl+V checks passed across isolated X11 (Xvfb 21.1.4, xclip 0.13) and Wayland (Weston 9.0.0 nested on Xvfb, wl-copy 2.0.0). Both preserved ordinary text, discarded a plain file path and a plain file URI, exposed one PNG for an actual file URI list and for raw image bytes, and produced no candidate for shell-only metadata. X11 middle-click delivered PRIMARY independently of Ctrl+V. Weston lacked PRIMARY support. These were Linux browser checks outside Foundry.

**Pending or blocked** — macOS and Safari, native touch menus, Foundry desktop, Wayland PRIMARY, physical input and file managers. The Windows checks used automated input. They do not certify other roles, clients or producers.

## Review follow-up on 28 December 2026 (UTC)

**Detached PDF sheet · WI02, WI03, JO07 · [#19](https://github.com/sayhiben/foundry-paste-eater/issues/19).** On Windows, headless Chrome for Testing 159.0.8154.6 ran Foundry 14.371 with Universal Tabletop 1.2.1, a GM and User Data. The bundle was `3188224` (SHA-256 prefix `5a7f950e49ab`). In the first probe the second window was still loading during the move. Waiting for its document before moving the sheet fixed the probe.

Eight automated checks passed on a real, unsaved PDF sheet. Playwright sent Ctrl+V in the workspace, after detaching, beside a nonmodal dialog, after moving to a second detached window, after reattaching and after detaching again. Chromium's Paste editing command also worked in a detached window. Each of these seven actions delivered one trusted `text/plain` event, one blocked local PDF request and one staged URL change. Ctrl+V in the adjacent title field stayed native with no request. Foundry opened and closed three detached windows. No uploads, persisted document changes or page errors occurred. These actions used the isolated browser clipboard.

**Windows clipboard in a detached PDF sheet · WI03, JO07 · [#19](https://github.com/sayhiben/foundry-paste-eater/issues/19).** Three checks passed in Chrome 159.0.8154.113 on Foundry 14.371 with Universal Tabletop 1.2.1, a GM and User Data. The runtime at `17876d3` matched the bundle above. Windows supplied a different local PDF URL for each paste. The probe compared the original `text/plain` data with the expected URL without replacing it.

- Playwright sent Ctrl+V to the detached sheet’s **File Path**. A separate desktop action chose **Paste** from the detached Chrome window’s title-bar menu. Each delivered one trusted paste event, one blocked local request and one input/change pair that staged the exact URL. Only the shortcut produced a Ctrl+V keydown.
- Ctrl+V in the adjacent page title inserted the text normally with no request. Closing the unsaved sheet left no detached windows, uploads, saved changes or page errors. The Windows clipboard returned to its initial empty state.

The first key counter stopped at the Control key. A desktop shortcut attempt also failed to reach the field. The final run counted all keydowns and used Playwright for the shortcuts. Keyboard and menu input were automated. Physical keystrokes remain unverified.

**Browser menu with a substituted payload.** In Windows Chrome 159.0.8154.113, choosing **Find and edit → Paste** on the focused PDF path in the main window delivered one trusted paste event with no Ctrl+V keydown. The probe substituted a local `text/plain` PDF URL during capture to leave the system clipboard private. One request and one input/change pair staged that URL. There were no uploads, document count changes or page errors. The detached Edge window offered no context menu. This earlier check covered only the main window with substituted data.

**Region shapes · CA02 · [#21](https://github.com/sayhiben/foundry-paste-eater/issues/21).** Nine live checks passed as GM on Foundry 14.371 with Universal Tabletop 1.2.1, User Data and Windows headless Chrome 159. Playwright sent keyboard events using `5db0840` (bundle SHA-256 prefix `6f5144271a85`). The browser's isolated clipboard held an unrelated PNG throughout. Foundry handled the shortcuts before any DOM paste event.

On both gridless and square-grid scenes, Ctrl+C followed by Ctrl+V, Ctrl+Shift+V or Ctrl+Alt+V added one shape. Ctrl+X followed by Ctrl+V moved one shape. Ctrl+Z restored the original geometry in all eight sequences. Plain and Alt paste snapped on the square grid, while Shift bypassed snapping. With no controlled Region, nothing changed. No extra Regions, non-Region count changes, uploads or page errors were observed. This checks Foundry's native operations with automated input. Physical shortcuts remain unverified.

**Chat recovery · CH01, CH02, URL02 · [#3](https://github.com/sayhiben/foundry-paste-eater/issues/3).** On Windows Chrome 159.0.8154.113, Foundry 14.371, Universal Tabletop 1.2.1 and User Data, a GM ran five distinct Playwright checks with programmatic paste. In the first delayed-response test, ProseMirror inserted the URL as text before the module could make a request. Dispatching at the chat root with the actual editor focused exercised the module route. A delayed PDF 404 preserved the newer draft, its selection and focus. The [recovery control](review/chat-link-recovery.png) exposed the original link on request and dismissed without uploading, posting or creating a Journal. A blocked image link returned to the unchanged editor, and video with Sounds active posted only to chat. All three passed on `421c1ab` (bundle `92d2bd8e159f`). Two earlier checks on `1b6f326ee9c2` verified the unfinished draft bypass and no PDF request or document creation for linked prose. Only the recovery label and layout changed afterward in the runtime.

## Paste routing review series

On 28 December 2026 (UTC), the review build started at `796be44` and applied #1, #2, #9, #10, #11, #19, #21, #4, #6 and #3 in that order. These results apply to the combined changes. The following release and platform sections retain the earlier 1.4.2 baseline.

**Live Foundry with programmatic input.** Windows Chrome 159.0.8154.113, Foundry 14.371, Universal Tabletop 1.2.1, GM and Player accounts, Foundry User Data. Playwright used a single worker and served the generated bundle for the test sessions only. The first build (`d3e583d39b15`, SHA-256 prefix) covered the scene, document and media workflows. The updated build (`d5b743a1eb72`) corrected chat editor focus and page-link handling without upload rights. The affected checks were repeated. **35 distinct cases passed after corrections**, counting overlapping runs once. These included returning focus to the canvas, ordinary chat links, file drop and the chat upload button.

- **#1, #2 and #9.** Escape during Token creation and Ambient Sound placement left file and document counts unchanged. Confirmed retries wrote once. A selected Note refused video and accepted a replacement PNG. Two selected Tokens shared one Actor and the preview counted one more linked Token on another scene. Ineligible images and video stayed scene-local. See the [Token](review/cancel-token.png), [sound](review/cancel-sound.png) and [linked Actor](review/actor-scope.png) dialogs.
- **#10 and #11.** A Player exercised text and image gates on an owned Token and checked Journal access. Shared pins produced one text append per page and one new PDF page per Journal.
- **#19 and #21.** Search, toolbar controls, the bypass modifier, a focused portrait, a Playlist row, the Regions layer, the copied-object buffer, explicit upload and direct clipboard reads were exercised. ProseMirror moved focus to a temporary element during paste, initially suppressing five private-chat cases. After preserving the originating editor, all seven chat-draft cases passed. A recipient could read the private PDF and Journal, another Player could read neither, and a mode change left self-only audio private.
- **#4, #6 and #3.** Pasting a paragraph with a PDF link produced no PDF request or new message, Journal or scene object. Editor insertion and undo were outside that check. Chat video with Sounds active, an audio card, animated chat media, a blocked portrait link, an ordinary page link and direct image and video Tiles passed. The first redirect test left the error dialog open, blocking its second paste. After dismissing it and following a real local redirect, HTML at a PNG URL created nothing and the valid extensionless PNG produced one Tile.

**Isolated browser checks.** `node scripts/probe-attachments.js chrome msedge firefox webkit` on Windows used constructed clipboard data on Chrome 159, Edge 159 and Playwright WebKit 26.0, with the constructor workaround on Playwright Firefox 146.0.1. All four classified typed audio and video WebM separately, rejected HTML at a PNG address and a 404, and decoded the extensionless PNG. The probe now restricts its HTTP fixture interception to the fixture host so WebKit can load browser-created blob URLs.

**Scope of the original run.** Detached-window lifecycle was simulated with a second DOM document. Physical clipboard gestures, native Region copy, cut and undo, detached-window moves, v13, mobile devices, macOS and the complete codec matrix were outside this run.

## 1.4.2 release verification

On 28 December 2026 (UTC), the full Playwright suite ran on Windows Chrome 159.0.8154.113 with Foundry 14.371 and Universal Tabletop 1.2.1. **104 passed, four macOS Finder cases skipped, zero failures.** The 11 Chrome cases below overlap this run. Paste events used programmatic inputs. Native keyboard, menu and touch verification remains pending.

- **CH02–CH04, URL11 and FILE10.** A GM confirmed a separate PDF whisper. The intended player could read the card and Journal. A second player could see neither. Cancellation preserved the draft without an upload. A self-only audio card kept its audience across a mode change.
- **WI09.** Shift and Alt each left the canvas event untouched when configured. With the shortcut disabled, the same Shift test created a note.
- **Storage.** The S3 check verified the upload, PNG metadata and rendered Tile. The test prefix was empty after cleanup.

## Client matrix

| Platform and client | Live Foundry with programmatic inputs | Isolated browser probe | Actual OS clipboard |
| --- | --- | --- | --- |
| Windows Chrome 159.0.8154.113 | 11/11 | Completed | Pending |
| Windows Edge 159.0.4402.78 | 11/11 | Completed | Pending |
| Windows Firefox, Playwright 146.0.1 | 11/11 | Completed with constructor workaround | Pending in regular Firefox |
| Windows Safari | No current release | Inapplicable | Inapplicable |
| macOS Chrome | Pending | Pending | Pending |
| macOS Firefox | Pending | Pending | Pending |
| macOS Safari | Pending | Pending | Pending |
| macOS Edge | Pending | Pending | Pending |
| Android Chrome | Pending | Windows simulation below | Pending |
| Android Firefox, Edge, Samsung Internet | Pending per client | Pending | Pending per client |
| iPhone Safari | Pending | Windows simulation below | Pending |
| iPad Safari | Pending | Windows simulation below | Pending for touch and keyboard |
| iOS Chrome, Edge, Firefox | Pending per client | Pending | Pending per client |
| Linux Chrome and Firefox | Pending | Pending | Pending per client on X11 and Wayland |
| Foundry desktop app | Pending | Inapplicable | Pending per OS and app build |

[Foundry's requirements](https://foundryvtt.com/article/requirements/) set the host baseline. Treat mobile and Safari as exploratory and document any blocker before the paste step. [Apple no longer supplies current Safari for Windows](https://support.apple.com/en-us/102665). A [Playwright browser build](https://playwright.dev/docs/browsers) or [device descriptor](https://playwright.dev/docs/emulation) on Windows cannot establish Safari, Android, iOS, OS permission or native clipboard behavior.

## What ran

The same 11 targeted cases ran on each of three desktop clients. **33 passed** in the live test world. The tests supplied programmatic paste events, drag data or file selections. None read personal clipboard contents. This is a focused sample of existing behavior.

- Chat image, PDF, audio and video cards, file drop and upload button.
- Ordinary URL as editable text, animated direct URL alongside a rasterized clipboard copy, and a blocked media URL left editable.
- Direct URL in an unfinished draft and canceling a private PDF without a write.

A separate Pixel 7 profile on **Windows Chrome 159** reached the live world at 412 × 839 after dismissing Foundry's size warning. A synthetic article link backed by intercepted HTML stayed in the composer and produced no new message. An unhandled synthetic sentence did not cause browser text insertion. Native insertion requires a real gesture. The bundled Chromium 145 profile had version and size warnings covering Join. **Windows WebKit 26.0** stopped at Join with a missing `BiquadFilterNode` on desktop, iPhone 15 and iPad (7th generation) profiles. These runs give no evidence for touch Paste or for actual Safari.

### Reproduce the live sample

Use a disposable world with the [project test configuration](../test/README.md#configuration). Set `PW_BROWSER=chromium` with `PW_CHROMIUM_CHANNEL=chrome` or `msedge`, then `PW_BROWSER=firefox` for the third pass. Use the normal test login and run one client at a time.

```sh
node node_modules/@playwright/test/cli.js test smoke.chat.spec.js smoke.direct-urls.spec.js chat-drafts.spec.js --workers=1 --grep "posts chat media on image|posts chat PDFs|posts chat audio cards|posts chat media on video|leaves a non-media URL|accepts dropped chat media|uses the chat upload button|prefers an animated media url over a rasterized pasted blob in chat|leaves the original url text in chat|a direct media URL in an unfinished draft|canceling a private PDF"
```

### Isolated recognition and size experiments

Run any available subset of these profiles with the checkout dependencies and matching browser binaries. The [probe](../scripts/probe-attachments.js) bundles the clipboard and URL helpers into an isolated page with stubbed Foundry imports. HTTP responses are local fixtures. It makes no provider requests or uploads. Output is one JSON object per profile.

```sh
node scripts/probe-attachments.js chrome msedge firefox webkit android-emulated iphone-emulated ipad-emulated
```

- **FILE02–FILE09, FILE14.** Dummy files tested recognition only. HEIC and KTX2 were visual candidates even without proof of decoding. A WebM named `voice.webm` with type `audio/webm` matched both visual and audio extractors. With an empty type, WebM matched visual only. An M3U8 manifest labeled `audio/x-mpegurl` matched audio. This demonstrates ambiguous classification, without establishing two posts or playable content. PDF matched its own extractor. CSV and generic binary matched none of these three. See [#6](https://github.com/sayhiben/foundry-paste-eater/issues/6), [#38](https://github.com/sayhiben/foundry-paste-eater/issues/38) and [#59](https://github.com/sayhiben/foundry-paste-eater/issues/59).
- **FILE18.** The Firefox synthetic ClipboardEvent constructor retained 0 of 10 supplied files. The harness supplied the same DataTransfer as a property before inspecting the extractors. The other profiles retained all 10. No conclusion about real Firefox paste follows from the constructor.
- **URL02, URL10.** An extensionless PNG decoded. An article with no file suffix and a 404 were rejected by the image helper. HTML served at `misleading.png` was returned as `image/png` and failed decoding. Validate the bytes before any upload or document mutation. See [#3](https://github.com/sayhiben/foundry-paste-eater/issues/3).
- **ADM03.** A generated noisy 1,800 × 1,620 PNG with a transparent corner was resized once to 512 × 461 using high-quality canvas smoothing and [WebP encoding](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) at 0.86. Each output decoded as WebP and stayed below the proposed 256 KiB file budget. A sample of the corner remained transparent. This isolated experiment does not measure portrait detail, camera orientation, peak memory, animated frames, or storage enforcement. Automatic resizing is proposed in [#45](https://github.com/sayhiben/foundry-paste-eater/issues/45).

| Windows browser or profile | PNG bytes | WebP bytes |
| --- | ---: | ---: |
| Chrome 159 | 10,004,954 | 102,152 |
| Edge 159 | 10,004,954 | 102,152 |
| Playwright Firefox 146 | 10,096,127 | 154,838 |
| WebKit 26.0 | 10,069,889 | 168,120 |
| Pixel 7 emulation, Chromium 145 | 10,004,954 | 103,362 |
| iPhone 15 emulation, WebKit 26.0 | 10,069,889 | 168,120 |
| iPad emulation, WebKit 26.0 | 10,069,889 | 168,120 |

## How to add real evidence

Use harmless fixtures with no credentials or private URLs. Start with one source and one destination. A result for one row can stand on its own. Complete a client's checklist after covering the applicable gesture, source, target and permission paths below. Mark unavailable paths with a reason.

1. **Delivery.** Compare Ctrl+V or Cmd+V, browser Edit or context menu, touch long-press Paste, paste box and explicit picker. Include the native bypass modifier, denied or unavailable [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), delayed permission, focus change and canceled upload. Compare paste with drop on desktop. Check for a single action without repeated prompts.
2. **Producer.** Try a screenshot, browser Copy Image, Copy Link, rich selection with Unicode, right-to-left text and emoji, Finder or Explorer files, a phone photo, a PDF, MP3 and WebM. Include multiple files, duplicate HTML and text representations, an empty MIME, filename-only data and an unsupported binary. Record which formats were actually delivered.
3. **Destination.** Try empty chat, a draft, a whisper, a Journal editor, art field, map, file picker and an incompatible neighbor. Check native handling with the module disabled where practical. Repeat as a permitted player and a denied player. Confirm focus, audience, undo, fallback, duplicate count and that declined input never lands on the canvas.
4. **Limits.** Use the [policy scenarios](attachment-policy.md) for raw, decoded and stored sizes. For transformations verify the actual stored bytes, decoded dimensions, orientation, readability, alpha and metadata. Compare a large portrait with a detailed map and an impossible budget. Check both client behavior and the host's independent response.
5. **Report.** Add a dated result here or on [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20) and link the affected issue. Use `pass`, `fail`, `blocked` or `pending`. Exclude clipboard contents, names, cookies, storage keys, private URLs and raw logs.

```text
Date / OS and build / browser and version / physical, emulated or synthetic
Foundry / system / module or commit / role / other relevant modules
Source ID / producer / gesture / permission state / MIME and sizes
Target ID / focused control / audience / expected result
Observed result / uploads / messages / document changes / fallback
Status / reason or gap / related issue
```

## Placement and field review series

The series starts at `114c69c`. Review [#7][tile-issue], [#15][track-issue], [#13][pdf-issue], [#17][scene-issue] and [#27][prototype-issue] in that order. The combined source and tests at `d29b1e0` passed 922 Vitest cases with coverage, lint, type checks and inventory validation. Each topic regenerated its runtime.

Windows Chrome 159, Foundry 14.371, Universal Tabletop 1.2.1, disposable GM and User Data. Playwright loaded each checkout's bundle via a local route override. The eight passing cases below use programmatic file paste. No native keyboard, clipboard menu, device, v13, live Player or alternate storage claim.

| Runtime SHA-256 prefix | Inputs and targets | Observations |
| --- | --- | --- |
| `0efa4db93440` through #13 | CA04 CA09, JO07 FILE10, AU02 AU08 | Three passed. A new PNG Tile stopped at the playable corner and replacement kept its geometry. An editable PDF page staged one original per attempt with Notes disabled and no preview. Cancel and save differed as expected. Ambient and Playlist sound paths populated in the field harness. |
| `fc828c556a80` through #17 | SC01–04, SC08, FILE03 FILE07 | Two passed. Separate Scene and Level pickers preserved the other Level. Tile video preview, cancel and save left a separately selected Tile alone. |
| `5c35e0494ba1` through #27 | AR05–07, AU06–07 | Three passed. Prototype, placed texture and ring fields changed independently. The [track prompt](review/playlist-track.png) replaced just the recording, keeping playback off and preserving volume and loop. A header paste added a track. |

The initial track test timed out twice during pointer hit testing on a clipped label. The passing test explicitly expands the real Playlist, dispatches a mouse-down on the label, checks row focus and pastes. The header and track cases then passed together. Earlier results apply to the same source paths. The Playlist test edits changed no runtime. Physical pointer interaction with a transitioning row remains unverified.

[tile-issue]: https://github.com/sayhiben/foundry-paste-eater/issues/7
[track-issue]: https://github.com/sayhiben/foundry-paste-eater/issues/15
[pdf-issue]: https://github.com/sayhiben/foundry-paste-eater/issues/13
[scene-issue]: https://github.com/sayhiben/foundry-paste-eater/issues/17
[prototype-issue]: https://github.com/sayhiben/foundry-paste-eater/issues/27

## Link and clipboard review series

Continue from the placement and field series above in this order. [#41](https://github.com/sayhiben/foundry-paste-eater/issues/41) covers link privacy, [#61](https://github.com/sayhiben/foundry-paste-eater/issues/61) local file checks, [#58](https://github.com/sayhiben/foundry-paste-eater/issues/58) SVG, [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20) fallback and [#5](https://github.com/sayhiben/foundry-paste-eater/issues/5) file choice. The combined tree at `952d8f6` passed 1,046 Vitest cases with coverage, ESLint, type checks, inventory checks and bundle parity.

### Automated browser inputs

Windows, Chrome 159 unless specified, Foundry 14.371, Universal Tabletop 1.2.1, GM, User Data, local 1.4.2 preview. Playwright served the indicated runtime and stylesheet from the tested checkout in a disposable world. These are programmatic pastes, drops, picker inputs or simulated direct reads. Repeats below cover changes in shared paths.

| Revision and runtime SHA-256 prefix | Passing cases | Observations |
| --- | --- | --- |
| `3bd71d7` · `21668e65ed18` | 5 | Ordinary chat URL stayed editable. A permitted local static asset created a Tile. A blocked direct file left the URL in the art field or chat and created no broken scene content. |
| `4f13b86` · `94c7d9483141` | 4 | URL01, URL02, URL12, URL13. [Keep link](review/check-link.png) and a signed link sent zero requests. The redirect produced no second request. A disguised ZIP paste, unsupported chat drop and script picker selection caused no upload or change to the selected Tile. |
| `29e6c73` · `276f466adfdf` | 1 | A square SVG kept its intrinsic size. |
| `e1232fd` · `31c03cbe4c0b` | 2 | External SVG, cancellation, [PNG conversion and Keep SVG](review/svg-format.png) passed together. WI06 FILE18 showed a [manual fallback](review/fallback.png) on denial. A file URI did nothing and a real PNG fixture created one Tile. |
| Working tree after `e1232fd` · `e6fee2e078d3` | 7 | PDF field, Token art fields, Playlist track, signed link, file rejection, manual fallback and [one file choice](review/file-choice.png). Canceling the direct choice created nothing. The empty PDF was disabled. Selecting the second PNG produced one Tile and no extra sound or Journal. |
| `952d8f6` · `1974457b70b7` | 3 Chrome, 2 Firefox 146 | Chrome repeated SVG conversion, manual fallback and file choice after adding guards for denied items and sensitive thumbnails. Firefox passed square SVG placement and conversion. On both browsers the portrait PNG measured 50 × 100, with alpha 255 and 0 at the two sample points. Tile geometry stayed fixed. The synthetic Actor field kept a vector and the external SVG reference triggered zero requests. |

The first Chrome link confirmation returned before Foundry restored focus. The fix in `594559c` waits for the dialog to close before inserting text. The first SVG conversion case tried to focus the Actor field while the previous dialog was closing. The test in `1152b66` waits for closure and checks focus. The review image was captured after the opening animation.

A separate browser-only probe on Windows Chrome 159 and Firefox 146 ran 11 checks each using the file and SVG helpers with mock settings and permissions. It accepted PNG, three SVGs, WAV, WebM video and PDF with generic binary MIME, rejected a renamed ZIP and two unsafe SVGs, and checked the PNG dimensions and alpha. No Foundry world or native clipboard was involved.

### Windows system clipboard

Windows build 26300, same Foundry world, GM and User Data as above, `952d8f6`. A local Windows Forms producer put a PNG (25,658 bytes) and GIF (147 bytes) on the initially empty system clipboard as a file list. Playwright sent Ctrl+V to the focused manual **Paste Media** box on the Tiles layer. The probe recorded trust, file types and sizes without substituting data. Each run returned the clipboard to empty.

- Headed Chrome 159.0.8154.113 and Edge 159.0.4402.78 each delivered a trusted `Files` event with both files. Selecting the PNG produced one upload, one new Tile and no extra Journal or message.
- The first harness launch lacked a usable shell for the fixture script. A PowerShell 7 launch succeeded. Headless Chrome delivered a trusted event with **no formats or files**. The headed result above is the applicable system clipboard check.
- Headed Playwright Firefox 146.0.1 failed the two-file expectation. The trusted event advertised `application/x-moz-file` and `Files` but exposed only one PNG. A second run inspected both the item list and file list. Each contained just the PNG. The single-file path uploaded it once and created one Tile without a chooser or extra Journal or message. Use the upload picker to select a specific file if a browser exposes only the first.

This tests an automated shortcut with an OS file list. Physical keyboard and menu actions, Explorer and other producers, private chat, non-GM roles, alternate storage, macOS, Linux X11 and Wayland, touch devices, Foundry desktop and Foundry 13 remain unverified for this series. See the living checklist in [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20).

## Phase 3 integration checks

Windows and headless Chrome 159 on Foundry 14.371. The checks below use synthetic events in disposable worlds. They do not establish native keyboard, OS file drag, touch or clipboard compatibility.

- **#120** · On Universal Tabletop 1.2.1 with Paste Eater alone the map file did not start an import. With [Universal Battlemap Importer 6.1.2](https://foundryvtt.com/packages/dd-import), two files retained their order and a default Scene name. Cancel left document and upload counts unchanged. Text staging accepted valid map data and refused a malformed grid. After a board drop, deliberate native submission produced a Scene with one level, a 100 px grid, one wall, one light and one upload.

- **#119 and #124** · Same Universal Tabletop world with [Token Magic FX 0.8.4](https://foundryvtt.com/packages/tokenmagic) and [Mass Edit 3.3.9](https://foundryvtt.com/packages/multi-token-edit), independently and together with Tagger and Sequencer. Kept libWrapper 1.13.5.1 active when required. One synthetic glow preset set one filter on each of two Tiles without uploads, Notes, Journals or chat. Macro CodeMirror inserted the text itself. A Preset export fixture and the live Preset Browser kept their paste. Cancel uploaded nothing. The batch changed both textures with one upload, preserved geometry and restored both with Undo batch. The baseline core replacement also used one upload. The client released one selection on layer change. For a separate mixed test the harness briefly simulated an active Token layer to control one actorless Token alongside two Tiles, then restored the native layer before pasting. Foundry showed a placeholder on the Token after the write. The first check caught a difference between its displayed and stored texture. After switching the batch to compare stored paths, all three documents shared one upload and **Undo batch** restored the three stored values. This establishes recovery for a constructed selection with Mass Edit alone and with Token Magic, Sequencer and Tagger. A native mixed gesture remains unverified.

- **#127** · [D&D 5e 6.1.2](https://foundryvtt.com/packages/dnd5e) alone. Owner GM and Player checks covered disabled prose, native bypass, inline rendering and one undo. Restricted Player could not create. Incomplete and cancelled NPC reviews made no writes. One approved NPC reopened with AC 15, HP 18 and a synthetic attack roll at +5. No uploads. No compatible companion importer was verified.
- **#131** · [Daggerheart 2.14.2](https://foundryvtt.com/packages/daggerheart) alone. An earlier type lookup mismatch sent the test block to a Note. After fixing the lookup, cancelling made no writes. The approved adversary had HP 0/6, stress 0/3, a +2 d8 attack and passive, action and reaction features. One environment link resolved to that Actor. Reviewed Domain Card artwork used one upload. The optional importer targets Foundry 13.

- **#122** · [Item Piles 3.4.0](https://foundryvtt.com/packages/item-piles), itempilesdnd5e 1.2.0, libWrapper 1.13.5.1 and socketlib 1.1.4 on D&D 5e 6.1.2. With and without Tagger, cancellation preceded upload and three approved uploads covered creation, opened and empty art. Opening and closing preserved closed art. Tagger decorated the created Token once. With Paste Eater alone one upload created a Token. With the D&D companion disabled, a repeat on the Token layer showed no pile choice, made one upload and created one ordinary Token.
- **#123** · [Monk’s Enhanced Journal 14.02](https://foundryvtt.com/packages/monks-enhanced-journal) on D&D 5e 6.1.2. Tabbed slideshow appended two images in order. Person artwork and one editor image with Undo passed. GM and Player D&D prose checks passed again. Standalone Person art saved. Closing that sheet and opening a tabbed slideshow produced an ApplicationV2 detached-element error. Repeating the sequence with a native `page.update` and no paste on the standalone sheet raised the same error at the same Foundry stack frames. Opening the tabbed sheet independently passed. In a separate playback run one existing slide retained its transition, and two pasted slides cost exactly two uploads. After a client reload, native Play decoded all three slides in sequence. Verified each slide ID, resolved image pathname and nonzero dimensions. The first probe compared the full source URL and missed a matching image. After Stop and a second reload, the slides and settings still matched.

- **#128** · [PF2e 8.7.2](https://foundryvtt.com/packages/pf2e) alone and with MEJ and Mass Edit. A world Item rejected invalid data and kept Shift bypass and cancellation. Reviewed rules appended once and persisted on reopen. A two-rule embedded append preserved order, changed synthetic AC from 10 to 11 and activated the test option. Restricted Player and owner prose, rendering and Undo passed. No uploads. Grant and choice references remain unsupported. SF2e is disabled.
- **#130 and #136** · [Call of Cthulhu 9.2](https://foundryvtt.com/packages/CoC7) staged both NPC and Creature data in separate native previews and opened the native file selection for Dhole’s House JSON from both clipboard text and a file. The user must select that file. [ARS 2026.12.20](https://foundryvtt.com/packages/ars) matched native previews in statblock and NPC text modes. Verified cancellation and restricted Player behavior. No uploads or residual document writes.
- **#133** · [SWADE 6.0.4](https://foundryvtt.com/packages/swade) created a standalone synthetic NPC. With [swade-npc-importer 1.0.5](https://foundryvtt.com/packages/swade-npc-importer) the repaired block reached one native dialog. Cancellation, Shift bypass, ordinary prose and restricted Player checks passed without uploads.

- **#134** · [Shadowrun 2E 1.0.30](https://foundryvtt.com/packages/shadowrun2e) required dismissing its first-run import modal. With that modal open paste was correctly unclaimed. Once dismissed, the runner matched native Essence 5.2 and skill ratings 2, 4 and 6. On the reopened sheet, the base, concentration and specialization dialogs offered dice pools of 2, 4 and 6. Cancelled without rolling. A separate review checked cancellation, runner-only creation and explicit creation of a contact, vehicle, drone and deck, including comparison with the native contact. Checked gear count, cyberware, Force and bio-index, a printed NPC and creator-only styled Journal with timestamp. Cancel made no writes. No bulk data import or roll.
- **#135** · [Swords & Wizardry 4.4.2](https://foundryvtt.com/packages/swords-wizardry) alone and with Tagger 1.6.0. NPC-only created no Token. HD 3+1, HP 15 and AC 6 matched the native parser. A test pointer in map padding could not offer group placement. Inside the Scene, three Tokens had distinct positions and HP, with one tag each only when enabled. Unidentified inventory retained no name or lore.
- **#129** · [LANCER 3.1.3](https://foundryvtt.com/packages/lancer) declares a maximum of Foundry 13. Excluded from the Foundry 14 runtime. No live check or pilot write.

- **#32, #33 and #37** · Universal Tabletop 1.2.1 on Foundry 14.371. Deck cover staged without early save. A face and back survived save with orientation and the other face unchanged. Table cover and one row staged independently. A reviewed list retained the formula and existing weight. A separate result icon and current World background each staged one image. Font decode and explicitly declared client and world settings have jsdom coverage only. Card templates display images even where a source picker offers video, so the adapter declines video.
- **#8 and #50** · The automated Chromium test [reviewed the rendition choices](review/target-8.png), cancelled without upload, then read two differently colored frames on a muted looping Tile. A MIME-less GIF on a Token and a still Tile rendition also passed. Native Finder coverage skipped on Windows. In chat a 25 fps VP9/WebM fixture at a 24 fps limit produced zero uploads and no message. Raising the limit to 25 fps produced one upload and one message. The retrieved bytes matched the fixture exactly and the canvas was unchanged. The unit suite measures PCM/WAV and VP9/WebM fixture tracks and simulated animation timing.
- **#57** · Local Chrome synthetic files only. Rejected unusable HEIC, JXL and DNG. The JPEG and motion pair produced one oriented 48 × 64 PNG. A merged PSD produced a 2 × 1 PNG with alpha 125 and 255. Two uploads, no document creation. Tested cancellation and a read-only field. Real phone delivery and client HEIF support still need native evidence.
- **#43** · On Universal Tabletop 1.2.1 the first document-level check missed the real editor. After fixing the ProseMirror handler, the public draft retained its link and the reviewed snapshot appeared on native send and re-render. One intercepted source request and zero uploads. No live third-party article was sent.

### Local storage tests

- **#55, #52, #53 and #56** · Node 24 with simulated host identities and a local SQLite database. The client and host exchanged a restricted TXT file through Web Requests. The approved user received the original bytes as an attachment. An unrelated reader was denied. Two Player sessions on independent database connections requested 700 KiB each under one 1 MiB world cap. Exactly one succeeded. Only its owner could release the reservation, after which the other session succeeded. Separate tests covered retry accounting, expiry, restart, unavailable approval, changed settings, explicit chat send, Journal selection and cancel. These checks used fixture callbacks. No production authentication, remote storage gateway or native picker enforcement was tested. See [deployment requirements](trusted-uploads.md).

- **#56 · Three Foundry sessions.** In Chrome 159 on 14.371, a Player selected GM mode in an empty composer. The first review was cancelled with zero uploads. Approval sent one CSV to the SQLite vault and one message. No native upload occurred. The sender and GM received the original bytes with attachment disposition. A separate Player saw no link and received 403 on direct retrieval. Revoking access blocked the GM's next read. [The test](../test/playwright/trusted-downloads.spec.js) routes requests through a local test harness that binds identities to the three browser contexts. Real authentication and production delivery remain unverified.
