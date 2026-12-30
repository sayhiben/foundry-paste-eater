# Testing Guide

**Take the extra coverage when it costs a few seconds.** For routine code changes, run the relevant unit files together. If a filter takes two seconds and the complete files take six, run the complete files. Save filters for debugging and for checks that would otherwise take several minutes.

Before starting a multi-minute run, identify what it would prove beyond the fast checks and existing evidence. Select the cases that answer that question. Include setup, repeated logins and extra browsers in the time estimate. A real permission or rendering risk still needs a live check.

## Pick a check

Read the diff, including local and untracked inputs. Use the [command examples](#verification-commands) to cover the affected behavior and nearby cases that should stay unchanged. If no row fits, reproduce the behavior directly and record what remains uncertain.

| Change | First check | When to go further |
| --- | --- | --- |
| Guides, agent instructions, templates or skills | `npm run check:docs` and compare changed claims with the source. | Walk through one example for a changed procedure. Inspect the rendered view for layout or image changes. Prose needs no Foundry setup. |
| File type, URL parsing or text extraction | Run `media-helpers` or `text-helpers`. For WebM, compare an explicit audio context with an extension alone. | Use `smoke.direct-urls` for browser retrieval, decoding or blocked-host fallback. |
| Routing, focus or native paste | Try the affected decision in `paste-routing`, `field-targets` or `ui-and-hooks`. Check which handler yields. | Use the affected browser entry point for real focus, event cancellation or copied objects. Native clipboard claims need the actual gesture. |
| Module or system adapter, shared paste actions or creation callbacks | Identify the competing handler and [choose combinations](#module-and-system-combinations) as you implement the route. Exercise the adapter and registry tests together. | Compare the affected packages individually and together in Foundry. Repeat affected cases after routing changes. |
| Canvas, art, notes or scene tools | Run the relevant `context`, `workflows` or `journal-and-upload` files. Check the intended change and absence of a fallback write. | Use the relevant `smoke.canvas-media`, `smoke.canvas-text`, `smoke.art-fields`, `smoke.misc` or `config` case for real document updates, prompts or rendering. |
| Chat, audio or PDF | Use `chat-privacy` or `workflows` for audience, draft and cancellation rules. Check for unintended uploads or posts. | Use `smoke.chat` or `chat-drafts` for the editor or message. For private PDF access, send as one user and check the card and Journal as both the recipient and an excluded player. |
| Settings and roles | Choose `settings-schema` for defaults, `settings-policy` for allowed and denied decisions, or `ui-and-hooks` for registration. | Exercise new settings and changed persistence in `config`. Use `permissions` with real users for ownership or enforcement. Manually check UI or notifications the selected case misses. |
| Uploads and rendering | Check path or name construction in `journal-and-upload` or `media-helpers`. | Verify writes on the affected backend. Use a focused Firefox case for SVG sizing, filename reuse or texture caching. Inspect the rendered asset. Use live S3 for S3 integration risks or an explicit run. |
| Support, readiness, audit or errors | Run `support` or `diagnostics`. For redaction, check direct and embedded signed URLs. | Typecheck changed report contracts. Use the matching live `support` case for panel behavior or downloads, or `error-reporting` for notifications and relay. |
| Tests, harness or verification tools | Run the edited case or one representative consumer. For a checker, try a known good and bad input. | Sample another consumer if setup differs, such as a separate Player session. Test a changed command with the real runner. |
| Bundle, packaging or manifest | Check the changed output. Use `npm run verify:bundle` for parity, `npm run copy` for installed files or `npm run zip` for the archive. | Inspect changed packaged paths and open affected assets offline. Verify startup on the actual Foundry build before expanding compatibility. |

Short names identify `test/unit/<name>.spec.js` in the first check and `test/playwright/<name>.spec.js` for live cases.

For routine clipboard changes, select the affected [target IDs](docs/paste-targets.md), [attachment cases](docs/attachments.md) and [platform checks](docs/clipboard-platforms.md). Expand across devices, roles or hosts only where the change or compatibility claim depends on them. After inventory edits run `node scripts/check-paste-targets.js`. Add `--html` only to regenerate the local views. Check issue status on GitHub when coordinating work. Record browser and device observations in [client verification](docs/attachment-verification.md), separating synthetic events, emulation and native gestures.

## When to run more

Start with Quick for routine code changes. Treat these estimates as planning guidance. Let selected cases finish.

| Depth | Use it for | Time to plan |
| --- | --- | --- |
| [Quick](#quick) | Whole relevant unit files, lint and applicable contract checks | Usually seconds on a warm checkout |
| [Targeted](#targeted) | Reproducing a failure, iterating on one case or checking prose | Seconds |
| [Integration](#integration) | A boundary that needs Foundry, a browser, real users or storage | Minutes for selected cases |
| [Full](#full) | An explicit request, periodic regression after `main` changes or a release candidate | Allow the whole suite to finish |

- **While editing**, reproduce the failure first. Prefer one regression that fails before the fix and passes afterward. For a new rule, assert observable outcomes near its owner. Reuse existing cases for a refactor. For a visual change, repeat the action in the affected view and capture the result.
- **Before review**, cover both sides of a changed boundary. Include inexpensive neighboring cases. Add live checks for specific gaps and skip manual repeats when automation observes the same outcome.
- **During review**, compare existing evidence with the diff first. [CI](.github/workflows/ci.yml) already runs lint, inventory, unit coverage, types, bundle parity and packaging on PRs and pushes to main. It leaves live Foundry checks to the team. Avoid repeating matching jobs locally.
- **For performance work**, time the affected operation against a comparable baseline with the same fixture, browser and settings. Routine reviews need no benchmarks.
- **At the next periodic regression**, skip `main` if its revision already passed. Reproduce a failed stage narrowly before repeating the wider run. **For release**, run [Full](#full) on the actual candidate and complete the [release checklist](#release-checklist).

## Checking several changes together

Default to one combined run for related changes. Check existing results and work underway in other worktrees first. Keep separate issue commits and PRs. Use the stack tip or a temporary checkout with the changes applied in order on a known base. One coordinator builds each needed runtime once and runs each missing case once. For live tests reserve the linked module directory, generated runtime, users and storage prefix. Keep one Playwright worker and one run per disposable QA world.

Link the shared result from each PR with the base, ordered commits, combined revision and behavior covered here. A later fix can hide a failure on an earlier head. Check that dependency before reusing the result. Split a run only to isolate a failure, fill a gap or answer a request for individual measurements. A new PR alone requires no repeat.

## Module and system combinations

**Test the combinations that can change the outcome of this paste.** Start with the adapter issue and the [compatibility matrix in #137](https://github.com/sayhiben/foundry-paste-eater/issues/137). Identify the [target](docs/paste-targets.md), [input](docs/attachments.md), expected handler and nearest control that should keep its native behavior. Prioritize packages that share focus, accept the same format, upload to the same destination or observe the same new document.

See the [Phase 3 results](docs/attachment-verification.md#phase-3-integration-checks) for the exact combinations tested. The [system guide](docs/system-imports.md) lists eligible receivers and known limits. Exercise the [trusted upload service](docs/trusted-uploads.md) separately. Run `npm exec -- vitest run test/unit/authority.spec.js test/unit/host-service.spec.js` on Node 24 for the client and SQLite checks. A deployment also needs a local test of its own authentication, authorization and file inspection callbacks.

### Choose the level

| Level | What to compare | When |
| --- | --- | --- |
| 1. Baseline | Paste Eater alone on the chosen game system. Check the intended target and its neighbor. | Establish the reference for each affected route. |
| 2. Individual | Enable one integration with its dependencies, then disable it and repeat. For a system adapter, try the same input in an unrelated system's world. | Each adapter PR. |
| 3. Pairs | Run A alone, B alone and both together, keeping required dependencies enabled. | Two handlers can affect the same gesture or result. |
| 4. Groups | Exercise a real workflow with three or more modules. Repeat on a second supported system where relevant. | Shared routing changes or a specific interaction risk. |
| 5. Populated world | Record a compatible set spanning search, sheets, editors, canvas and imports. Reload and replay representative gestures. Disable modules in groups to isolate a failure. | Periodic regression and release candidates. |

For a routine PR, explain which rows apply and run the smallest set that covers the risk. [Reuse matching results](#checking-several-changes-together) and rerun affected combinations as the implementation changes. A full sweep of every pairing is unnecessary.

### Run a comparison

1. **Prepare the world.** You are authorized and encouraged to download, install and enable compatible systems, modules, plugins and dependencies from official listings or upstream releases in the [disposable test environment](test/README.md#configuration). Use a separate [isolated world](#scene-isolation) per system, one runner per world and synthetic fixtures. Keep live campaigns untouched and downloaded packages, licenses, credentials and private data out of Git.
2. **Repeat the gesture.** Restore the same starting documents, settings, focus, layer, selection and clipboard input between runs. Change only the package set under comparison. Check as a GM or authorized owner and a restricted Player. Where applicable exercise native bypass (WI09), copied objects (CA01), a private draft (CH03), cancellation before upload, loss of focus or permission during review and disabling the competing package.
3. **Count the effects.** Check that Paste Eater yields to protected controls and conflicting field registrations. For competing eligible actions, check for one **Paste As…** chooser unless an exclusive action wins. Verify one chosen action, at most one upload per file and destination, and one notification per newly created document per observer. Updates emit no creation notifications. Cancelling the chooser writes nothing. A failed action must never trigger another import, chat post, Note, Actor or scene change.

### Cases to exercise

These are expected results to verify as adapters become available. Use the combination checks in each issue for additional cases.

| Packages and inventory IDs | Try this | Expected result |
| --- | --- | --- |
| Sequencer + Monk’s Active Tile Triggers + Tagger · CA04, CA09, AU01, FILE07, FILE08 | Paste an OGG or WAV on an editable trigger Tile. Cancel, add a trigger, then play separately. Trigger the saved Tile after reload. Attach a WebM to two Tokens, reload, then choose core Tile creation on an empty map. | Adding the trigger stays silent. One-shot playback starts and ends without creating a placeable. Both attachments persist from one upload. Only the new Tile gets tagged, once. |
| Shadowdark · CA05, DI02, FILE01, FILE12 | Compare one monster and a synthetic Shadowdarklings export at Create Actor with an empty map, an unrelated system and an open importer. Try malformed input, an unavailable source, bypass and a Player without creation rights. | Only a recognized, permitted input opens review. The native form owns the final import. No silent Actor edits, uploads or duplicate Notes. |
| Image framing · AR02, AR10, CA03, CA07, CA17, DI02, ADM03 | Run the framing, portrait, avatar and directory specs. With a Token selected, test a changed selection, a batch, Escape and retry. Compare the same PNG in chat. | Inspect the stored pixels, alpha and JPEG orientation. A crop uploads only the result. Changes to visibility, scope or permissions stop a stale paste. Chat bypasses framing. |
| Mass Edit + Token Magic FX · CA07, CA09, ED07, FILE03, FILE12 | Paste a preset in the Preset Browser and a code editor. On an owned canvas selection try the preset, then a valid filter. Paste a PNG on two editable Tiles and undo. | Native controls keep their paste. The preset never becomes a filter. The filter applies once without an upload or Note. The Tiles share one upload, retain geometry and undo together. |
| D&D 5e + Quick Insert + Tidy 5e + Tokenizer · ED08, AR02, WI03, FILE01, FILE03 | Open search over an owned Tidy sheet with a Token selected behind it. Paste a query, close search and paste a PNG on the portrait. Cancel, then try each eligible action separately. Repeat in a detached window where supported. | Only the query changes during search. When both art actions qualify, one chooser opens. Only the selected art changes on save. |
| Monk’s Enhanced Journal + D&D 5e or PF2e · JO04, ED01, FILE01, FILE03 | In each world paste prose into an editable page with enrichment off and on. Paste a PNG separately. | Default prose stays native. An opted-in supported view gets one undoable conversion, preserving existing tags. The image inserts once without a duplicate upload. |
| Item Piles + system companion + Tagger · CA03, CA04, FILE03 | In D&D 5e and PF2e, create a pile from an image, then update its state art. Repeat with Tagger off and check the missing companion path. | Tagger sees the new Token once and never retags a replacement. A missing companion cannot cause a pile write. |
| SWADE NPC Importer and Universal Battlemap Importer · EX02, EX03, FILE01, FILE12, FILE13 | Toggle each importer separately. Try the same NPC text in SWADE and an unrelated world. Paste and drop a Universal VTT map on the canvas. Cancel each available handoff. | Only the matching system offers the NPC action. A map reaches its enabled importer once per gesture. Cancellation causes no second import or fallback placement. |
| vonkow’s Swords & Wizardry and JaredStowell’s Shadowrun 2e · CA03, CA05, JO01, FILE01 | Place an encounter with Tagger on and off. Create a private Matrix handout in the SR2 world. Swap the inputs between worlds. | Each new encounter Token gets tagged once when enabled. The handout creates one private Journal and no Token. The unrelated adapter stays silent. |

### Record compatibility evidence

Use the [client verification record](docs/attachment-verification.md#how-to-add-real-evidence) and link it from the PR. Include the tested revision, Foundry build, system and package IDs and versions, enabled set, relevant settings, browser, role, gesture, delivered formats, target and selection. Compare expected and actual handlers, upload counts, document changes and fallback. Separate [native gestures, emulation and synthetic events](docs/clipboard-platforms.md) (FILE18). Identify real packages and test adapters separately. A simulated pass alone cannot establish package compatibility.

Record **pass**, **fail**, **blocked** or **pending** for each selected case with a reason and a link to the issue or PR. If a version or adapter is unavailable, name the missing prerequisite and continue with the available cases. For failures, report the smallest reproducing combination. Distinguish optional future coverage from missing checks required for this PR.

## PR evidence

In the [PR template](.github/pull_request_template.md) distinguish the published head from the tested revision and local inputs. Give the command or action, actual count or observation and gaps for each risk. Include Foundry build, browser, roles and backend when relevant. Sanitize logs and captures. Count overlapping cases once.

| Result | Evidence |
| --- | --- |
| Passed | The intended cases ran and the observations, diagnostics and exit status agree. |
| Reused | Link the result and explain why the relevant implementation, tests, assets and environment still match. |
| Failed | Give the first unexpected result, even after a zero exit. Record intermittent failures before retrying. |
| Blocked | A prerequisite prevented the check. State what would unblock it. |
| Pending | A planned combination awaits an adapter or compatible version. Link the prerequisite and [record what ran](#record-compatibility-evidence). |
| Skipped | The runner skipped a case or it was outside scope. List pending work separately. |
| Unverified | Inputs or results are uncertain. Discovery, zero matches and a build alone prove no behavior. |

At handoff compare the final diff and relevant upstream changes with the tested inputs. Repeat an edited assertion, recheck affected callers of a changed rule and keep runtime evidence after a prose edit. Leave a PR in draft when required verification failed or is missing. Unrelated checks can stay out of scope.

## Automated Coverage

The [Playwright setup guide](test/README.md) covers the `test/playwright/smoke.*.spec.js` domain files and the dedicated `chat-drafts`, `config`, `permissions`, `error-reporting`, `support` and opt-in `s3` specs.

The automated suite is intended to cover stable browser-driven workflows such as:
- Canvas image paste into tiles and tokens
- Selected token and tile replacement, including multi-selection updates
- Selected note icon replacement
- Canvas video paste and selected tile video replacement
- Mixed media-and-text clipboard payloads
- Contextual text note creation, append, tile-linked notes, selected-note append, and multi-placeable text paste
- Focused Actor, Item, and token-config art-field routing
- Chat image and video paste, drag/drop, and upload
- Chat drafts, private recipients, private PDF Journal access and native paste bypass
- PDF handouts in chat, on the map and in focused Journal page fields
- Ambient Sounds, Playlists, audio cards and focused sound fields
- Chat non-media URL fallback
- Direct media URL creation and replacement
- HTML media URL extraction, hidden-mode paste, scene-control fallbacks, and copied-object priority
- GM-facing readiness and support flows, including support-bundle download and uploaded-media audit rendering

Keep the manual checklist for:
- Real `navigator.clipboard.read()` permission behavior
- Cross-browser prompt differences
- Safari, iOS, and Android specific UX
- Forge or S3-compatible storage integrations
- Remote-host CORS or download failures
- Visual playback validation for animation and video
- Human review of support-bundle contents when a real deployment uses unusual auth or reverse-proxy URL shapes

## Scene Isolation

**Use a dedicated QA world.** Browser tests can modify QA users and world settings. By default `beginClipboardRun` clears the active scene's tokens, tiles and notes. Use a disposable scene and keep real campaign data out of this world.

Many workflows choose between replacement and creation based on the current scene state. Stale placeables from an earlier test can change the result and make a regression look like a false failure.

## Test Environment

For a focused live check, prepare only the roles, fixtures and browsers that the case needs. Use Foundry VTT 14 with the module enabled.

For release validation, start as GM on the builds under review. The [manifest](module.json) targets Foundry 14 and lists `14.371` as the verified build.

Prepare a world with:
- One scene with a visible grid
- At least 2 tokens
- At least 2 tiles
- Notes enabled on the scene
- Chat docked and visible

Prepare these sample inputs:
- A static `.png` or `.jpg`
- A large image that exceeds normal token or tile sizes
- An animated `.gif`
- An animated `.webp`
- Browser-supported video media such as `.webm`, `.mp4`, `.m4v` or `.ogv`
- A small `.pdf`
- A direct media URL
- A direct PDF URL
- One small supported audio file, such as `.mp3`, `.wav`, or `.ogg`
- A plain non-media URL
- One-line plain text
- Multi-line plain text with blank lines

If you support multiple browsers or hosts, test at least:
- Chrome or Edge desktop
- Firefox desktop
- Safari on macOS if available
- A mobile or touch browser if mobile support matters for the release

## Core Principles

These flows should stay true across the test matrix:

1. Chat-targeted paste should not also create scene content.
2. Canvas-targeted media paste should create or replace scene content, not chat content.
3. When `Canvas text paste mode` is enabled, canvas-targeted plain text should create or update Journal-backed scene notes.
4. Scene-control `Paste Media, PDF, or Audio` and `Upload Media, PDF, or Audio` actions are media, PDF, and audio-only tools.
5. Existing token or tile replacements must preserve position and dimensions.
6. New uploads should respect the configured upload destination.
7. Failed clipboard or remote-download paths should fail clearly without leaving partial scene state behind.
8. Settings and permission gates should disable features cleanly instead of rerouting paste into a different target unexpectedly.
9. Readiness and audit tooling must stay read-only. They may summarize or export current state, but they must not mutate settings, storage, or world content except when the GM explicitly opens another existing settings tool from the panel.
10. Support exports must never include secrets, signed URLs, or raw credential material.

## Verification Commands

Run from a source checkout. Use `npm ci` to install dependencies when needed. PowerShell users can substitute `npm.cmd` for `npm`. Pick the example that fits the risk.

### Quick

For registry changes, exercise competing actions, vetoes, teardown and upload reuse. Include the relevant adapter tests in the same run.

```sh
npm exec -- vitest run test/unit/integration-registry.spec.js test/unit/paste-pipeline.spec.js test/unit/gesture-uploads.spec.js
```

Vitest loads `src/index.js` directly. For a PDF routing change, run both the routing and event handler files together. This also covers neighboring chat, canvas and editable-field behavior.

```sh
npm exec -- vitest run test/unit/paste-routing.spec.js test/unit/ui-and-hooks.spec.js
```

Use `npm run lint` for JavaScript and `npm run typecheck` for [support, report and shared test contracts](tsconfig.typecheck.json). Use `npm test` when whole-suite unit coverage is quick or the change affects the harness or coverage collection. It runs without Foundry. Check [installed hooks](.pre-commit-config.yaml) and CI before duplicating their results.

Regenerate `foundry-paste-eater.js` with `npm run build:runtime` for changed runtime code before live checks or handoff. Review the diff. `npm run verify:bundle` rebuilds and compares against the pre-run working file. A stale bundle fails and leaves the rebuilt file on disk. Use existing matching parity results when available.

### Targeted

For debugging, isolate the failing example with `-t`. Once fixed, run the relevant files together for regression coverage.

```sh
npm exec -- vitest run test/unit/chat-privacy.spec.js -t "confirmed image"
```

For prose, `npm run check:docs` checks local Markdown links, heading fragments, images and skill entries offline with Git and Node. Include linked files in the change, since the checker can also see new untracked files. For the inventory use `node scripts/check-paste-targets.js`.

### Integration

For registry changes, confirm the [disposable QA world](#scene-isolation) before running `npm run test:smoke -- integration-registry.spec.js`. This exercises the browser pipeline with a test adapter. Run the selected [real package cases](#cases-to-exercise) separately.

Preview a filter offline if selection is uncertain. For example, the private PDF access case uses three accounts. The `confirmed recipient` filter alone selects different cases.

```sh
npm run test:list -- chat-drafts.spec.js -g "only the intended player"
```

For the actual run, confirm the [disposable QA world](#scene-isolation), loaded bundle, module version, accounts and [browser configuration](test/README.md#configuration). On Windows with Foundry 14.371 use installed Chrome via `PW_CHROMIUM_CHANNEL=chrome`. Choose **one** way to run the selected test.

```sh
npm run test:smoke -- chat-drafts.spec.js -g "only the intended player"
```

The optional local PowerShell 7 launcher supplies server and browser settings, including opt-in S3. Pass the same file and filter.

```powershell
& ..\foundry-paste-eater-tools\Start-PasteEaterQA.ps1 -RunTests -TestFiles @('chat-drafts.spec.js', '-g', 'only the intended player')
```

For Firefox set `PW_BROWSER=firefox` and choose the affected case, for example `npm run test:smoke -- smoke.canvas-media.spec.js -g "intrinsic square SVG"`. For live S3 use `npm run test:smoke:s3` with a dedicated test prefix, approved credentials and [S3 configuration](test/README.md#configuration). Verify upload, rendering and cleanup. Keep private configuration outside the checkout.

### Full

On the prepared revision, `npm run verify:release` runs lint, unit coverage, type checking, bundle verification, packaging and then Playwright if the configured server is reachable. Confirm the intended QA world first. Check for skipped smoke tests. If the live suite was missed, run `npm run test:smoke` against that world. Record platform and optional storage gaps. Before publication run the [manual release checks](#release-checklist), build `npm run zip` and inspect the archive and its offline README images.

Use `npm.cmd run verify:release` in Windows PowerShell. The configured local Windows launcher with `-RunTests` and no filter runs the complete browser suite including S3. For a release, run `npm run zip` from a Git checkout. It runs the same copy step as `npm run copyWin`, includes tracked guides and screenshots, and checks local links inside `dist/`. Links to source files open the release tag on GitHub. Inspect the extracted archive before publishing. Check that the ZIP URL includes the release tag. Stable releases use `releases/latest/download/module.json` for updates. Prereleases use their own tagged manifest.

## Release Checklist

Include the [level 5 populated world check](#choose-the-level) for release candidates. Record the enabled packages and any combinations still awaiting verification.

### 1. Canvas Media Creation

1. Leave the default settings in place, activate the Tiles layer, clear selection, and paste a static image.
   Expected: a new tile appears at the mouse position.
2. Set `Default empty-canvas paste target` to `Token`, clear selection, and paste a static image.
   Expected: a new token appears snapped to the grid, with its shortest side normalized to one grid square.
3. Leave the default `Create backing Actors for pasted tokens` setting enabled and inspect a newly pasted token.
   Expected: the token-creation prompt appears with `Scene token only` and `System default`, plus any additional Actor types exposed by the current system.
4. Choose `Scene token only` from that prompt and inspect the created token.
   Expected: the token is actorless, does not unexpectedly create a world Actor, and has rotation locked by default.
5. Repeat the same paste and choose `System default` from the prompt.
   Expected: the token has a backing world Actor, is linked to it, opens normally for editing, and keeps rotation locked by default.
6. If your game system exposes multiple Actor types, choose a non-default Actor type from the prompt and inspect the created Actor.
   Expected: the backing Actor uses the selected Actor type instead of the system default, and its prototype token keeps rotation locked when that setting is enabled.
7. Disable `Create backing Actors for pasted tokens`, paste another token, and inspect it.
   Expected: the token is created immediately as an actorless scene token without the prompt.
8. Set `Default empty-canvas paste target` to `Tile`, then paste a large image onto the Tiles layer.
   Expected: the created tile scales down to fit roughly one-third of the scene width while preserving aspect ratio.
9. Hold `Caps Lock` during media paste on the canvas.
   Expected: the newly created tile or token is hidden.
10. Copy a Foundry placeable, then paste media on the canvas with the normal keyboard or browser paste path.
   Expected: Foundry's copied-object buffer takes priority and the module does not create media.

### 2. Media Replacement

1. Leave `Selected token image paste mode` at its default `Ask each time`, select one linked token, and paste a static image.
   Expected: the prompt appears with `Scene token only` and `Actor portrait + linked token art`.
2. Choose `Scene token only` from that prompt.
   Expected: only that token's texture updates; size and position stay unchanged.
3. Set `Selected token image paste mode` to `Actor portrait + linked token art`, select one linked token, and paste a static image.
   Expected: the selected token updates, the Actor portrait updates, and the Actor's linked-token default art updates.
4. Set `Selected token image paste mode` to `Actor portrait + linked token art`, select an unlinked token, and paste a static image.
   Expected: the paste fails clearly, the token is unchanged, and the Actor is unchanged.
5. Select one tile and paste a static image.
   Expected: only that tile's texture updates; size and position stay unchanged.
6. Select multiple tokens and paste media.
   Expected: every selected token updates in place.
7. Select multiple tiles and paste media.
   Expected: every selected tile updates in place.
8. Select one scene note and paste static image media.
   Expected: only that note's icon or texture updates in place and no new tile is created.
9. Arrange a case where both tokens and tiles are selected on different layers, then paste once with Tokens active and once with Tiles active.
   Expected: the active layer's supported selection wins each time.

### 3. Animated And Video Media

1. Paste an animated `.gif` onto the canvas.
   Expected: it is accepted as image media without errors.
2. Paste an animated `.webp` onto the canvas.
   Expected: it is accepted as image media without errors.
3. Paste a supported video file onto the Tiles layer.
   Expected: a video tile is created with autoplay and loop enabled and muted volume.
4. Paste a supported video file onto the Tokens layer.
   Expected: a video-backed token is created, or a selected token is updated in place.
5. Replace a selected tile with video media.
   Expected: the tile keeps its size and position while the texture changes to the uploaded video.

### 4. Direct Media URL Handling

1. Paste a direct media URL onto the Tiles layer.
   Expected: the remote file is downloaded, uploaded into the configured destination, and created as a tile.
2. Paste a direct media URL onto the Tokens layer.
   Expected: the remote file is downloaded, uploaded, and created as a token or used for replacement if tokens are selected.
3. Paste a direct media URL that resolves to video.
   Expected: it follows the same create or replace rules as uploaded video media.
4. Paste a remote URL from a host that blocks browser-side downloads.
   Expected: canvas paste warns and does not create broken scene content; chat paste does not create an empty media message and instead leaves the original URL text in the chat input.

### 5. Contextual Plain-Text Notes

Leave the default `Canvas text paste mode = Scene notes` setting enabled before running this section.

1. Select one token and paste one line of plain text onto the canvas.
   Expected: a Journal-backed scene note is created or reused for that token.
2. Paste more plain text onto the same token.
   Expected: the same linked note is reused and the Journal page content is appended.
3. Select one tile and paste plain text.
   Expected: the tile receives the same Journal-backed note behavior.
4. Select one scene note and paste plain text.
   Expected: the selected note reuses its linked Journal entry or page and appends the pasted text.
5. Select multiple supported placeables on the active layer and paste plain text.
   Expected: each selected placeable receives the pasted text in its linked note.
6. Clear selection and paste plain text onto open map space.
   Expected: a standalone scene note is created at the mouse position.
7. Paste multi-line text with blank lines onto open map space.
   Expected: paragraph breaks and line breaks are preserved in the created Journal page.
8. Move a token or tile that already has a linked note, then paste more text onto it.
   Expected: the same linked note is reused and its scene note position stays in sync with the placeable update flow.
9. Paste a plain non-media URL onto the canvas.
   Expected: it is treated as text for note creation rather than media.
10. Select a scene note linked to an updateable Journal entry and paste a PDF.
    Expected: the PDF is uploaded, a PDF page is added to that existing Journal entry, the note points at the new page, and the Journal entry's existing ownership is preserved.
11. As a non-GM, select a scene note linked to a Journal entry the user cannot update and paste a PDF.
    Expected: the workflow fails before upload, no PDF page is created, and the scene note is unchanged.

### 6. Focused Document Fields

1. Open an Actor or Item sheet and focus the portrait field.
   Expected: pasting image media updates the focused art field instead of creating canvas or chat content.
2. Open a token-configuration style app with a `texture.src` or `prototypeToken.texture.src` field focused and paste media.
   Expected: image or video media updates the focused field and visible preview instead of creating canvas or chat content.
3. Paste a direct media URL into a focused supported art field.
   Expected: the remote file is downloaded, uploaded, and the field value is updated to the uploaded path.
4. Paste a remote media URL into a focused art field from a host that blocks browser-side downloads.
   Expected: the original direct media URL is inserted into the field instead of creating broken canvas content.
5. Focus a known audio document field such as `PlaylistSound.path`, `AmbientSound.path`, or `ChatMessage.sound`, then paste audio.
   Expected: the field receives an uploaded audio path and no canvas or chat content is created.
6. Focus an unrelated `path` or `src` input and paste audio.
   Expected: the module ignores the field so native Foundry form behavior is preserved.

### 6B. Canvas And Playlist Audio

1. Activate the Sounds layer, clear selection, and paste audio onto the canvas.
   Expected: a prompt offers `Ambient sound` and `Ambient loop`; the default creates a non-repeating AmbientSound at the paste position.
2. Repeat that paste and choose `Ambient loop`.
   Expected: the created AmbientSound has repeat/loop behavior enabled and otherwise uses Foundry palette defaults when available.
3. Paste a direct audio URL onto the canvas from a host that blocks browser-side downloads.
   Expected: if the URL is clearly audio-like, the AmbientSound can use the original URL instead of creating broken visual scene content.
4. Paste audio into a specific Playlist or PlaylistSound UI context.
   Expected: the targeted playlist receives a new sound, or the targeted PlaylistSound path is updated.
5. Paste audio inside the playlist UI when no playlist can be confidently inferred.
   Expected: a `Pasted Audio` playlist is created or reused, the new sound is added there, and playback does not start automatically.

### 7. Chat Media

In Chrome and Firefox, click the chat editor, then click the board and paste. Repeat after selecting text in an unsent whisper. Confirm the paste targets the canvas, the draft stays unchanged and clicking chat restores normal editing. Use [the keyboard focus test](test/playwright/chat-focus.spec.js) to check the browser's event destination before testing file contents.

Start each posting check with an empty editor. Clear any leftover text from URL fallback tests.

1. Focus the chat input and paste a static image.
   Expected: chat posts a media message with a clickable thumbnail and an `Open full media` link.
2. Focus the chat input and paste an animated `.gif` or `.webp`.
   Expected: chat posts the uploaded media without creating canvas content.
3. Focus the chat input and paste supported video media.
   Expected: chat posts an inline video preview with an `Open full media` link.
4. Paste a direct media URL into chat.
   Expected: the remote file is downloaded, uploaded, and posted as chat media.
5. Paste a direct media URL into chat from a host that blocks browser-side downloads.
   Expected: no broken or empty media message is created, and the original URL text remains in the chat input.
6. Drag and drop image or video media onto the chat input.
   Expected: the dropped file is uploaded and posted as chat media.
7. Paste a direct PDF URL into chat.
   Expected: it creates a Journal PDF page and posts a chat PDF reference; if browser download is blocked for a clearly PDF-like URL, the Journal page uses the original URL.
8. Drag and drop image, video, or PDF files onto the chat input.
   Expected: the dropped file is uploaded and posted as chat media or a PDF reference.
9. Paste or drop an audio file into chat.
   Expected: a prompt offers `Audio card only` and `Audio card + play once now`; the default audio card posts without creating canvas content.
10. Paste a direct audio URL into chat from a host that blocks browser-side downloads.
   Expected: if the URL is clearly audio-like, the chat audio card can use the original URL instead of creating an empty message.
11. Use the chat `Upload Chat Media, PDF, or Audio` button.
   Expected: the file picker accepts image, video, PDF, and audio files and posts the selected content.

### 7B. Private media and drafts

1. In Public mode, enter `/w [Clipboard QA 2] clue` and paste an image. Check the recipient shown. Cancel, then repeat and confirm. Only the confirmed attempt should upload a file. Verify the image arrives in a separate whisper and the original draft is untouched.
2. Repeat with a PDF. Verify the sender owns the Journal entry, the recipient has observer access, and the default is None. Sign in as a different Player and verify the message and Journal content are hidden.
3. Check `/gm`, `/players`, `/reply`, a list containing an unknown name, and a user lacking whisper permission. Check that an unresolved or denied whisper stops before upload.
4. Type an ordinary draft. Paste an image URL at the cursor, then try a local file, a drop, and the chat upload button. The URL should stay in the text. No file should upload or post.
5. In an empty editor, choose Self, paste audio, switch back to Public during the prompt, then post the card. Only the sender should receive it.

### 7C. Native paste modifier

1. With the default Shift setting, hold Shift while pasting in chat, in a supported artwork field, and on the canvas. Verify that Paste Eater leaves the event to Foundry or the browser. Release Shift and check normal routing again.
2. Change `Native paste modifier` to `Alt / Option`, then `Disabled`. Check the configured key, key release, and focus loss. Verify another client retains its own preference.
3. Verify that drag and drop, explicit scene tools, and upload buttons still follow their normal paths.

### 8. Chat Plain Text

1. Focus the chat input and paste plain text.
   Expected: it remains normal chat text.
2. Focus the chat input and paste a plain non-media URL.
   Expected: it remains normal chat text instead of being intercepted as media.
3. Focus the chat input and paste text that contains a non-direct media page URL.
   Expected: the module does not swallow the text or create broken chat media output.

### 9. Scene Controls And Fallback Paths

1. Use the scene-control `Paste Media, PDF, or Audio` button with image data in the clipboard.
   Expected: it creates or replaces media without depending on keyboard shortcuts.
2. Use the scene-control `Paste Media, PDF, or Audio` button with PDF data in the clipboard.
   Expected: it creates a Journal PDF page and a scene Note reference.
3. Use the scene-control `Paste Media, PDF, or Audio` button with audio data in the clipboard.
   Expected: it prompts for a normal AmbientSound or ambient loop and creates the selected sound without starting playback elsewhere.
4. Use the scene-control `Paste Media, PDF, or Audio` button when direct clipboard reads cannot expose the media, PDF, or audio payload.
   Expected: a focused paste prompt opens instead of creating broken content.
5. With that prompt open, use `Cmd+V` or `Ctrl+V` with copied local media, PDF, or audio data.
   Expected: the prompt captures the native paste event, creates or replaces media, creates a PDF Note, or creates an AmbientSound, and closes itself.
6. Use the scene-control `Paste Media, PDF, or Audio` button when no reliable mouse position is available.
   Expected: fallback placement uses canvas center when appropriate.
7. Use the scene-control `Upload Media, PDF, or Audio` button.
   Expected: the selected file is uploaded and created with the same placement logic as pasted media, PDF notes, or AmbientSounds.
8. Confirm that scene-control `Paste Media, PDF, or Audio` and `Upload Media, PDF, or Audio` do not create Journal notes from plain text.
   Expected: those tools stay media, PDF, and audio-only.

### 10. Upload Destination

1. Leave the upload destination and upload-path organization at their default values and paste media.
   Expected: uploads land beneath `pasted_images/<context>/<user-id>/<YYYY-MM>/`.
2. Change the upload destination to a world-scoped folder such as `worlds/<world-name>/pasted_images`.
   Expected: new uploads are created in that folder.
3. Enable `Upload path organization` and paste one canvas image, one chat image, one focused art-field image, one PDF, and one audio file.
   Expected: uploads land under context-specific subfolders such as `canvas/<user-id>/<YYYY-MM>/`, `chat/<user-id>/<YYYY-MM>/`, `document-art/<user-id>/<YYYY-MM>/`, `pdf/<user-id>/<YYYY-MM>/`, and `audio/<user-id>/<YYYY-MM>/` beneath the configured base folder.
3. If your deployment uses The Forge or S3, switch to that source and paste media.
   Expected: directory creation and upload respect the configured FilePicker source.
4. For S3-compatible storage, confirm the upload-destination config shows the expected endpoint or base URL from Foundry's server configuration.
   Expected: the displayed endpoint matches the current provider configuration.
5. For S3-compatible storage, test a missing or invalid bucket selection.
   Expected: the module reports a clear upload error and does not create broken content.
6. Review your storage retention plan after enabling organized upload paths.
   Expected: lifecycle or cleanup policy is handled by the backend or GM workflow, not by the module deleting files automatically.

### 10B. Readiness, Support, And Audit

1. Open `Readiness & Support` from the module settings.
   Expected: the panel renders client capability, storage readiness, player upload readiness, and default-profile drift sections with only `Pass`, `Warn`, or `Fail` statuses.
2. Use the panel action to open `Upload destination`.
   Expected: the existing upload-destination config opens from the panel without changing settings automatically.
3. Use the panel action to open `Apply recommended defaults`.
   Expected: the existing recommended-defaults review opens from the panel without changes being applied automatically.
4. Download a support bundle from the panel.
   Expected: the file name matches `foundry-paste-eater-support-<timestamp>.json`, includes module/world/settings/readiness/log data, and omits secrets such as cookies, passwords, tokens, signed query strings, or raw AWS credential material.
5. Change the upload destination, reopen the panel, and review the exported support bundle.
   Expected: known upload roots include both the old and new configured roots without mutating storage content.
6. Open `Uploaded Media Audit`.
   Expected: the panel groups current references by upload root, upload context, and document type.
7. Export the uploaded-media audit as JSON.
   Expected: the export groups references by anonymous file label. Compare recent client writes with separately measured host totals. Check a stale snapshot and a missing provider. Remaining space should be unknown in both cases.
8. Filter by a historical root, preview, sharing status and minimum age. Refresh and export. Check that settings, world documents and files are unchanged. Try all three report methods as a Player and expect denial. Use the [usage contract](docs/attachment-policy.md#adm09--reporting-and-retention) to test temporary staging with measured and unknown sharing.

### 11A. Error Reporting

1. Force a real module failure, such as selecting S3-compatible storage without a bucket and then pasting media.
   Expected: the acting user gets a short popup notification.
2. Repeat that failure while a GM is connected from another client.
   Expected: the GM receives a richer Foundry Paste Eater error dialog with a downloadable module logfile link.
3. Force a player-side upload permission denial by removing the player's core file permissions.
   Expected: the acting user and connected GM guidance explicitly says `Game Settings -> Configure Permissions`, `Use File Browser`, and `Upload Files`.
4. Enable `Verbose logging` on a client, then trigger the same failure again.
   Expected: that client automatically downloads a verbose Foundry Paste Eater logfile in addition to the normal alert.

### 11. Browser And Platform Validation

1. In Chrome or Edge, test `Ctrl+V`, browser paste, direct media URLs, text-note creation, and upload fallback.
2. On macOS, test `Cmd+V` for both media and contextual text paste.
   Expected: native keyboard paste works through the browser `paste` event, including Finder-copied local media files.
3. In Firefox, test browser paste events plus the upload fallback.
   Expected: if direct clipboard reads are unavailable or prompt-gated, browser paste and upload still cover the workflow.
4. On Safari or a touch-oriented browser, test the explicit scene-control buttons and chat upload path.
   Expected: touch-friendly controls remain usable even when async clipboard reads are restricted.
5. On an untrusted origin or raw IP address, test explicit paste and upload actions.
   Expected: clipboard-read restrictions fail gracefully while browser paste gestures or uploads still work where supported.

### 12. Settings And Permission Gates

1. Raise `Minimum role for canvas media paste` above the current user's role and try canvas media paste.
   Expected: no token or tile is created or replaced.
2. Raise `Minimum role for canvas text paste` above the current user's role and try canvas text paste.
   Expected: no Journal note is created or updated.
3. Raise `Minimum role for chat media paste` above the current user's role and try chat media, PDF, or audio paste and chat upload.
   Expected: no chat media, PDF, or audio post is created and the chat upload button is hidden if chat media, PDF, and audio handling is disabled.
4. Disable token creation and paste media with no selection while token creation would otherwise be targeted.
   Expected: the paste is ignored rather than silently creating a tile.
5. Disable tile creation and paste media with no selection while tile creation would otherwise be targeted.
   Expected: the paste is ignored rather than silently creating a token.
6. Disable token replacement and paste onto selected tokens.
   Expected: selected tokens are not changed.
7. Disable tile replacement and paste onto selected tiles.
   Expected: selected tiles are not changed.
8. Log in as a player who owns one token and try selected-token replacement.
   Expected: owned tokens can still be replaced when token replacement is enabled.
9. As that same player, try replacing a token or tile the player does not own.
   Expected: the paste does not replace that placeable.
10. Toggle `Allow non-GMs to use scene controls`.
   Expected: scene-control buttons hide or appear accordingly for eligible non-GM users.
11. Toggle `Default empty-canvas paste target` between active layer, tile, and token.
   Expected: new pasted media follows the configured target consistently.
12. Toggle `Create backing Actors for pasted tokens`.
   Expected: when enabled, newly pasted tokens open normally for editing and are linked to their backing Actor; when disabled, pasted tokens are actorless.
13. Toggle `Backing Actor type for pasted tokens` between `Ask each time`, `System default`, and another Actor type while `Create backing Actors for pasted tokens` is enabled.
   Expected: `Ask each time` opens the creation prompt, `System default` creates a backing Actor without prompting, and an explicit Actor type creates that type without prompting.
14. Toggle `Lock pasted token rotation by default`.
   Expected: when enabled, newly pasted tokens and generated prototype tokens keep `lockRotation`; when disabled, newly pasted tokens can rotate normally.
15. Toggle `Selected token image paste mode` between `Scene token only`, `Actor portrait + linked token art`, and `Ask each time`.
   Expected: selected-token image pastes follow the configured behavior without affecting tile replacement or non-token canvas creation.
16. Toggle `Chat media display`.
   Expected: chat posts switch between full preview, thumbnail preview, and link-only output.
17. Toggle `Canvas text paste mode` to `Disabled`.
   Expected: plain text canvas paste no longer creates scene notes.
18. Toggle `Scene Paste Media prompt mode` between `Auto`, `Always show prompt`, and `Never show prompt`.
   Expected: the explicit scene-control paste button follows the configured behavior.
19. Open `Apply recommended defaults` from the module settings menu on a world that already has custom behavior settings.
   Expected: the review dialog lists only configurable world-setting diffs, applying it resets those behavior settings to the shipped defaults, and it does not change the upload destination or client-only `Verbose logging`.

### 13. Regression Watchlist

Review the browser console while testing and confirm:
- With `Verbose logging` enabled, foundry-paste-eater logs clearly describe clipboard parsing, upload destination, media download, paste routing, and create vs replace outcomes
- No unhandled exceptions are emitted in successful flows
- Expected failures show clear notifications
- Expected failures reach the acting user, connected GMs, and verbose-debug clients through the new error-reporting flow
- Chat-targeted paste never duplicates onto the canvas
- Selected-placeable replacement never resizes or repositions existing tokens or tiles
- Contextual text paste never creates duplicate note pins for the same linked placeable unless intended
- Focused supported art fields take precedence over canvas and chat routing
- Upload destination changes apply to new uploads without breaking prior assets
- Feature toggles disable the intended workflow without redirecting paste into some other create path
- If `vtta-tokenizer` is open, media paste is still suppressed as intended

## Suggested Test Passes

Use these groupings to plan manual checks alongside the [full release gate](#full).

For a quick sanity pass before a small release:
- One browser on desktop
- Canvas image create and replace
- Canvas video create
- Chat image and video paste
- Text note create and append
- Upload destination override

For a fuller release pass:
- Chrome or Edge
- Firefox
- macOS `Cmd+V`, including Finder-copied local media files
- Explicit scene-control paste and upload
- Direct media URL success and failure cases
- Mobile or touch-friendly upload flow

## Notes For Contributors

When adding a new paste target, media type, or browser fallback:
- Add at least one happy-path case to this guide
- Add at least one failure-mode or regression case if the new path can fail due to browser permissions, remote hosts, or destination configuration
- Update the README if the user-facing workflow changes
