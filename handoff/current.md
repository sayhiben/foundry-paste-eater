# Foundry Paste Eater Handoff

## Objective
Read the [work log](../WORK_LOG.md) first. Reconcile the entire active phase with this handoff, `handoff/current.json`, live GitHub state and local changes. Update the log at each milestone and reread it before reporting completion or switching phases.

## Current Snapshot

[Foundry Paste Eater 1.6.1](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.6.1) is the latest stable release from `987c393` on `main`. It requires Foundry 14 and was verified on 14.371. Foundry 13 users can install [1.4.2](https://github.com/sayhiben/foundry-paste-eater/releases/download/1.4.2/module.json). RC testers should [reinstall from the stable manifest](../README.md#install).

The local Windows server runs Foundry 14.371 at `http://127.0.0.1:30000`. The Shadowrun 2E 1.0.30 QA world was left running for manual testing. Confirm the session has ended before switching worlds. A junction loads the checkout directly.

For the full suite, the `paste-eater-qa` world uses Universal Tabletop System 1.2.1, two GMs and two Players. The sibling tools directory on this machine contains the local PowerShell 7 launcher `Start-PasteEaterQA.ps1`. Pass `-RunTests` for the complete suite with S3. The server reads its restricted AWS config from the local user data directory. See `test/README.md` for environment variables.

## Current Repo State

[PR #146](https://github.com/sayhiben/foundry-paste-eater/pull/146) fixed Firefox sending paste back to chat after a map or Token click. The [user manual](https://github.com/sayhiben/foundry-paste-eater/wiki) is in the separate wiki repository at `ec61927`. The four remaining issues are unchanged.

Phase 2 merged in [#140](https://github.com/sayhiben/foundry-paste-eater/pull/140) and [#141](https://github.com/sayhiben/foundry-paste-eater/pull/141). Phase 3 started from `fdb2d28`. The [work log](../WORK_LOG.md) tracks all 25 issues, with [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137) tracking combinations across releases.

[PR #142](https://github.com/sayhiben/foundry-paste-eater/pull/142) merged the Foundry 14 batch at `21c1bd9`. GitHub closed 22 of the 26 open issues. The [remaining work](../WORK_LOG.md#remaining-work) covers host verification, compatibility testing and one deferred system. Live Foundry 14.371 checks covered all seven high-priority integrations. See [system imports](../docs/system-imports.md) for supported formats and manual steps. The Phase 2 and 3 changes shipped with [release PR #144](https://github.com/sayhiben/foundry-paste-eater/pull/144). The [work log](../WORK_LOG.md) records verification and outstanding work.

### Earlier work through #139

Merged [PR #125](https://github.com/sayhiben/foundry-paste-eater/pull/125) at fc3861a after CI passed on af02557. The integration registry supports scoped paste actions and lazy uploads. Pending Journal pastes now stop when either entry or page permissions change. [Issue #113](https://github.com/sayhiben/foundry-paste-eater/issues/113) has since closed. No release was published.

The verification update at 973bc60 incorporates [PR #138](https://github.com/sayhiben/foundry-paste-eater/pull/138) from main at 793fd6c. Commit 26433b0 adds the offline guide check, scoped hooks and Playwright discovery. Commit c1b90c7 adds 174 issue links across the two inventories. The combination matrix and pending checks for #137 remain in the [testing guide](../TESTING.md#module-and-system-combinations).

Lint, the guide check and both inventories passed. The checker caught six invalid examples. Eleven hook path selections matched the YAML. One PDF upload assertion failed on the initial run, then passed in isolation and in two complete runs of 265 tests across five files. Playwright discovery selected one private PDF case, one SVG case and nine registry cases without changing the HTML report. No live tests ran for this cleanup.

The checkout notes in the earlier series below describe those sessions. The local edits they mention are now committed.

### Earlier series through #112 at merge

PRs #102 through #106 were already merged. Reproduced all three review findings. Fixed chat audio review and retained SVG bytes in #108, enforced source and output format limits in #109, then integrated both changes through #110, #111 and #112. Verified and merged each of the five remaining PRs into main. All ten issues closed as completed. No approval or release was issued.

Remote main reached 7096196. Its tree matches the clean combined branch codex/54-usage-report at 582dadd. Local main at 796be44 retains the existing uncommitted guidance, inventory, hook and offline checker edits. The live QA module link is restored and the build and QA reservations are free.

### Earlier series at submission through #112

Claimed ten open unassigned enhancements before implementation and opened ten stacked PRs from origin/main 25561ce. All ten passed GitHub CI. The issues remain assigned to sayhiben. The review series is open with no approvals or merges. The coordinator released the runtime build and QA reservations.

Local main remains at 796be44 with uncommitted guidance, inventory and tooling edits, including scripts/check-docs.js. Preserve these changes before integrating upstream. The earlier PRs through #101 have merged upstream. Work on the new series used a separate clean checkout at codex/54-usage-report (af5141d).

Review order is [#102](https://github.com/sayhiben/foundry-paste-eater/pull/102) for #47 (`3e6e471`), [#103](https://github.com/sayhiben/foundry-paste-eater/pull/103) for #59 (`1158bd1`), [#104](https://github.com/sayhiben/foundry-paste-eater/pull/104) for #35 (`fee5845`), [#105](https://github.com/sayhiben/foundry-paste-eater/pull/105) for #39 (`00867e6`), [#106](https://github.com/sayhiben/foundry-paste-eater/pull/106) for #40 (`cd45ca8`), [#108](https://github.com/sayhiben/foundry-paste-eater/pull/108) for #42 (`7dc1d18`), [#109](https://github.com/sayhiben/foundry-paste-eater/pull/109) for #45 (`753ec0a`), [#110](https://github.com/sayhiben/foundry-paste-eater/pull/110) for #46 (`07e136e`), [#111](https://github.com/sayhiben/foundry-paste-eater/pull/111) for #51 (`2e2455d`), [#112](https://github.com/sayhiben/foundry-paste-eater/pull/112) for #54 (`af5141d`).

### Earlier series through #81 at handoff

PR #80 is ready for review at e31c4cc on #79 (1152b66). Commit 853832e fixes denied clipboard reads, filenames without file bytes, late direct reads and the covered sound dialog. The final commit adds the report and two screenshots. CI passed. No approvals or merges. Shared runtime and QA reservations released.

All 1,028 unit tests passed on #80. Windows Foundry 14.371 passed 11 Chrome, four Edge and four Firefox cases. The #81 changes at 5df4da9 applied cleanly on top. That build passed 1,060 unit tests and five live Chrome cases including two-file cancellation and retry. Both builds passed lint, type checks, bundle parity, inventory and 13 Linux browser checks with Foundry stubbed. Physical input, file managers, macOS, native touch, Foundry desktop and Wayland PRIMARY remain open. See the [retest record](https://github.com/sayhiben/foundry-paste-eater/blob/e31c4ccd64f666165ea4cf44a628537adaf586c3/docs/attachment-verification.md#pr-80-verification-on-28-december-2026).

GitHub still showed the earlier base in the #81 preview at verification time. The actual base branch pointed to e31c4cc. A local comparison of the two published tips matched the tested tree with final evidence (cc9779d). The published #81 branch was unchanged.

Local `main` at `796be44` retains the earlier uncommitted guidance, hooks and offline checker. Preserve these edits. The previous series (#62 through #71) has merged upstream. This round used a separate checkout based on `origin/main` at `114c69c`. The clean `codex/5-file-choice` worktree contains the stack through `5df4da9`.

Claimed ten open enhancements before implementation and opened PRs #72 through #81 in order from upstream 114c69c. All ten issues remain assigned to sayhiben. #80 passed the follow-up verification and is ready for review. No approvals, merges or releases. Shared bundle and QA reservations released.

Review order is [#72](https://github.com/sayhiben/foundry-paste-eater/pull/72) for #7, [#73](https://github.com/sayhiben/foundry-paste-eater/pull/73) for #15, [#74](https://github.com/sayhiben/foundry-paste-eater/pull/74) for #13, [#75](https://github.com/sayhiben/foundry-paste-eater/pull/75) for #17, [#76](https://github.com/sayhiben/foundry-paste-eater/pull/76) for #27, [#77](https://github.com/sayhiben/foundry-paste-eater/pull/77) for #41, [#78](https://github.com/sayhiben/foundry-paste-eater/pull/78) for #61, [#79](https://github.com/sayhiben/foundry-paste-eater/pull/79) for #58, [#80](https://github.com/sayhiben/foundry-paste-eater/pull/80) for #20, [#81](https://github.com/sayhiben/foundry-paste-eater/pull/81) for #5. Each PR after #72 targets its predecessor. Recheck and retarget to main as predecessors land.

All ten PR heads passed CI. The combined source at 952d8f6 passed 1,046 unit tests, coverage, lint, types, bundle parity and inventory validation. Final documentation at 5df4da9 passed the guide check. Foundry 14.371 passed focused Chrome and Firefox cases. Automated Ctrl+V with a real Windows file list offered both files in Chrome and Edge. Firefox exposed only the first and uploaded it once. Physical input, other platforms, v13 and alternate storage remain unverified for this series. See [placement and field checks](https://github.com/sayhiben/foundry-paste-eater/blob/1bee8337f7cf0bd9b136d0a854dde70948b39365/docs/attachment-verification.md#placement-and-field-review-series) and [link and clipboard checks](https://github.com/sayhiben/foundry-paste-eater/blob/5df4da9aa9f8250516708fe18d3e41dec8e3f3dd/docs/attachment-verification.md#link-and-clipboard-review-series).

### Previous series at submission

Local `main` at `796be44` has uncommitted [verification guidance](../TESTING.md#pick-a-check), an offline guide checker, scoped pre-commit hooks and text-only test discovery. The runtime, CI and formal release gate are unchanged. The PR notes below describe the original submission. The local `origin/main` ref has since advanced to include #62.

Pushed fixes for the nine open reviews (#63–#71) without rewriting branch history. Updated verification on each PR. All nine heads passed CI and were mergeable against their current bases. #67 and #68 are ready for review. No approvals or merges were performed. See the [review follow-up](https://github.com/sayhiben/foundry-paste-eater/blob/9cc84f6ff4ae58e7ed678115729649d10a76a151/docs/attachment-verification.md#review-follow-up-on-28-december-2026-utc).

At submission, ten open issues were claimed before implementation. One PR per issue was opened in a stack based on 796be44 after the 1.4.2 release. All ten were assigned to sayhiben. No PR was approved or merged during that work. Shared build and QA reservations were released.

Original review order was [#62](https://github.com/sayhiben/foundry-paste-eater/pull/62) for #1, [#63](https://github.com/sayhiben/foundry-paste-eater/pull/63) for #2, [#64](https://github.com/sayhiben/foundry-paste-eater/pull/64) for #9, [#65](https://github.com/sayhiben/foundry-paste-eater/pull/65) for #10, [#66](https://github.com/sayhiben/foundry-paste-eater/pull/66) for #11, [#67](https://github.com/sayhiben/foundry-paste-eater/pull/67) for #19, [#68](https://github.com/sayhiben/foundry-paste-eater/pull/68) for #21, [#69](https://github.com/sayhiben/foundry-paste-eater/pull/69) for #4, [#70](https://github.com/sayhiben/foundry-paste-eater/pull/70) for #6, [#71](https://github.com/sayhiben/foundry-paste-eater/pull/71) for #3. See the [combined test record](https://github.com/sayhiben/foundry-paste-eater/blob/d8c735357763f163a152834e7eeb79e806550d6f/docs/attachment-verification.md#paste-routing-review-series).

Paste Eater 1.4.2 asks for confirmation before uploading a file from a whisper draft. Private PDF Journals limit access to the sender and recipients. Existing Journal permissions and storage access stay unchanged. Unfinished drafts preserve pasted URLs and block automatic file posts. The per-client native paste modifier defaults to Shift and also supports Alt/Option and Disabled.

Both the [latest manifest](https://github.com/sayhiben/foundry-paste-eater/releases/latest/download/module.json) and [versioned ZIP](https://github.com/sayhiben/foundry-paste-eater/releases/download/1.4.2/foundry-paste-eater_1.4.2.zip) matched the local assets by SHA-256. The JSON snapshot records both hashes.

The README walks through a Foundry 14.371 demonstration world. Both package paths include six PNGs under `docs/screenshots/`. The [target inventory](../docs/paste-targets.md) records 133 surfaces and boundaries in 12 categories. The [platform guide](../docs/clipboard-platforms.md) separates real OS paste checks from browser simulations. Use `node scripts/check-paste-targets.js --html` to regenerate the local searchable view.

The [attachment index](../docs/attachments.md) adds 14 URL groups, 18 file and clipboard groups and 10 administrative policy groups. The same command builds `docs/attachments.html`. Use the [client record](../docs/attachment-verification.md) to separate real clipboard behavior from browser simulations.

[Enhancements #1 through #61](https://github.com/sayhiben/foundry-paste-eater/issues?q=is%3Aissue%20label%3Aenhancement) cover follow-up work. Several have active reservations in separate worktrees. The first 17 received additional 14.371 checks. Issues #18 through #40 cover the target inventory. The attachment survey added #41 through #61 and expanded #3, #4, #5, #6, #8, #13, #20, #33, #35 and #38. The release did not claim or close these issues. Check #18 for defaults, #19 for focus, #20 for client verification, #41 for link privacy, #42 for policy precedence and #55 for trusted enforcement.

Read `CONTRIBUTING.md` and the issue and PR skills under `.agents/skills/` before coordinating work. Follow `TESTING.md` and reuse shared results where the tested code still matches.

## User Preferences And Working Norms
- Commit and push serially, never in parallel.
- Take broader coverage when it costs a few seconds. Prefer both relevant test files even if that takes six seconds instead of two. Scope multi-minute runs to specific risks and reserve the full release gate for release candidates, periodic regression and explicit requests.
- Prefer behavior-preserving refactors and explicit reasoning about defaults.
- Keep docs, tests, and runtime aligned.
- Favor practical GM-facing UX and "just works" defaults where safe.
- Defer compatibility claims until validated against a real Foundry instance.
- Avoid brittle test helpers that mutate Foundry editor wrapper DOM; target the actual editable control instead.

## Major Conversation Intent
Release 1.4.0 includes the PDF and audio work described below. Release 1.4.1 verifies compatibility with Foundry 14.371.

- detect audio from files, async clipboard items, direct URLs, URI lists, HTML audio/source/link tags, and plain text URLs
- support Foundry runtime audio formats, including `.aac`, `.flac`, `.m4a`, `.mid`, `.mp3`, `.ogg`, `.opus`, `.wav`, and explicit audio-context `.webm`
- normalize `.midi` filenames to `.mid` when generating upload names
- upload audio under the `audio` context without image/video/PDF coercion
- create chat audio cards and optionally set `ChatMessage.sound`
- create canvas `AmbientSound` documents with default sound vs ambient-loop prompt behavior
- add/update `PlaylistSound` documents, with `Pasted Audio` playlist fallback when the playlist UI is known but no playlist is inferred
- support focused `PlaylistSound.path`, `AmbientSound.path`, and `ChatMessage.sound` fields without hijacking arbitrary `path`/`src` inputs
- include audio references in support/audit/readiness/docs and test coverage

## Key Decisions
- The module now supports Foundry V13 and is verified through Foundry V14.371 with manifest maximum `14`.
- Do not further loosen compatibility claims without another real validation pass.
- PDF paste support uses world Journal PDF pages as the canonical v1 artifact and is committed in `219eb0f`.
- Audio paste support is implemented as a separate content kind, not folded into image/video media helpers, to avoid `.ogg` and `.webm` regressions.
- Audio support follows Foundry runtime audio formats and normalizes `.midi` filenames to `.mid` when generating upload names.
- Audio workflows reuse existing chat media and canvas media role gates; playlist changes rely on actual Playlist/PlaylistSound permissions instead of a new setting.
- Blocked direct audio URL downloads may use the original URL only in explicit audio contexts such as chat audio, AmbientSound, PlaylistSound, or known audio fields.
- No audio Journal page type is added for this release path; canvas audio uses AmbientSound and playlist audio uses PlaylistSound.
- Version 1.4.0 includes audio and PDF workflows.

## Latest Audio Development Summary
Release 1.4.0 included these changes.
- audio helper and detection logic in `src/media.js` and `src/clipboard.js`
- audio upload and remote URL resolution in `src/storage/upload.js` and `src/storage/remote-url.js`
- audio workflow routing in `src/paste/audio-workflows.js` and exports through `src/workflows.js`
- chat audio card rendering in `src/chat.js` and `foundry-paste-eater.css`
- UI routing for paste, drag/drop, chat upload, scene paste, and scene upload flows
- focused audio field and playlist target handling in `src/field-targets.js`
- support/readiness/audit updates and user-facing docs
- unit tests, Playwright smoke tests, and `test/assets/test-audio.wav`
- regenerated `foundry-paste-eater.js`

## Latest Validation

**1.6.1** passed 411 focused unit tests locally and 2,054 tests in 83 files on both GitHub runs. The [Windows browser checks](../docs/attachment-verification.md#returning-from-chat-to-the-canvas) covered an empty editor, an unsent whisper draft, map and Token clicks and returning to chat. Playwright cancelled Ctrl+V during capture to inspect the destination. The released bundle matched the one tested in Chrome and Firefox. The full live suite was skipped for this patch by request.

Lint, type checking, bundle parity, both inventories, guide checks and packaging passed. All 64 files matched the staging directory, including 15 guides and 43 PNGs. Chrome loaded the six README images offline at 390 and 1120 px. All six module files served by Foundry matched the package.

**1.6.0** passed 2,051 tests in 83 files, lint, type checking, both inventories, offline links, bundle parity and packaging. The [release checks](../docs/attachment-verification.md#160-release-checks) cover 192 distinct Chrome passes across the initial run and reruns, seven Firefox checks and nine configurations. The EXIF test caught a blank still preview and verified the fix. Four native Finder checks skipped on Windows. The six files served by the QA world matched the extracted package. Both S3 workflows verified empty test prefixes after cleanup.

### Earlier verification

Runtime `3625d30` passed lint, type checking, 2,051 unit tests in 83 files, coverage thresholds, both inventories, guide checks, bundle parity and packaging. Four targeted Chrome cases passed on the final build. Two earlier Chrome runs passed 23 cases on `5f5e4f4`. The [integration evidence](../docs/attachment-verification.md#phase-3-integration-checks) separates live results, fixture checks and limitations. CI passed on the [PR](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52627567778) and on [main](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52627919470). This earlier run covered the Phase 3 branch before release verification.

Published 1.5.0-rc.1 from d75deb7 with a separate manifest. Updated packaged guides and corrected two Playwright fixtures. The full Windows Chrome run and rerun passed 185 distinct cases including S3. Four Finder cases skipped on Windows. Five Firefox checks passed. See [client checks and the six-module comparison](../docs/attachment-verification.md). Quick Insert 3.8.0 on Universal Tabletop 1.2.1 required disabling its default subtype filters even with Paste Eater disabled. Physical clipboard gestures and native mobile input remain unverified.

Stable 1.5.0 passed 1,641 unit tests in 53 files, lint, type checks, guide checks, both inventories, bundle parity and packaging. The extracted ZIP contained 58 files. All six README screenshots loaded offline at 390 and 1120 px. Foundry 14.371 loaded the ZIP as 1.5.0. Recommended defaults, restricted Player PDF denial, animated Tile creation and scene PDF upload passed. The QA settings and checkout link were restored.

### Earlier verification through #125

All 731 focused tests passed across 15 files. PR CI passed 1,641 tests in 53 files. Main CI also passed. In Windows Chrome 159 on Foundry 14.371 with User Data, a synthetic paste on f315134 wrote to a newly shared page. The fix cancelled that write and allowed a fresh paste. The test removed its Note and Journal. Native gestures and Foundry 13 were not retested. See [PR CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52438947137), [main CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52439093488) and [client evidence](https://github.com/sayhiben/foundry-paste-eater/blob/af02557/docs/attachment-verification.md#ca13--page-permissions-during-paste-as).

### Earlier verification through #112

The final build at 582dadd passed 1,553 tests in 48 files with 99.66% statement coverage, 100% function coverage and 90.47% branch coverage. Lint, type checking, bundle parity, guide links, target inventory and diff checks passed. All five updated PRs and the five corresponding main merges passed CI. Nine combined Windows Chrome 159 tests passed on Foundry 14.371 with Universal Tabletop System 1.2.1, User Data and GM and Player sessions. These include chat audio cancellation and retry, blocked and permitted image conversion, avatar sizing, sprites, maps, two PDF cases and two GM audit cases. Clipboard events were synthetic. Physical input, alternate storage, v13 and mobile clients remain unverified for the fixes. See [main CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52423288251) and [client evidence](https://github.com/sayhiben/foundry-paste-eater/blob/7096196/docs/attachment-verification.md#encoded-image-restrictions).

### Previous combined run

The combined JavaScript at a0e36bd passed all 1,536 tests in 48 files with coverage of 99.68% statements, 100% functions and 90.48% branches. Lint, types, bundle parity, inventory, offline guide links and diff checks passed. Windows Foundry 14.371 with Universal Tabletop System 1.2.1 and User Data passed 20 distinct Chrome cases across the series and four Firefox cases. Follow-up checks included counting saved files on draft failures and preventing audit layout overlap. Synthetic pastes leave native gestures, mobile clients, v13, production providers and alternate storage unverified. See the [combined verification record](https://github.com/sayhiben/foundry-paste-eater/blob/af5141d62ca24d345aa130748d47583d1740fdfe/docs/attachment-verification.md#clipboard-destinations-and-upload-policy).

### Earlier checks

Three checks passed on the #67 runtime at 17876d3 in Windows Chrome 159 on Foundry 14.371. Automated Ctrl+V and Chrome’s title-bar Paste menu each staged one unmodified Windows clipboard URL in a detached PDF sheet. The adjacent title stayed native. The test left no uploads, saved changes or page errors and restored the empty clipboard. Physical keystrokes remain unverified. See the [detached window results](https://github.com/sayhiben/foundry-paste-eater/blob/a89dcf1dff6f518eebd5babf266a7bed2a9e9719/docs/attachment-verification.md#review-follow-up-on-28-december-2026-utc). The documentation commit `a89dcf1` passed CI. The local merge check with #68 was clean.

The combined branch passed 887 unit tests, coverage, lint, types, bundle parity, inventory and diff checks. Foundry 14.371 on Windows passed eight automated window checks, one Chrome menu action with a substituted PDF URL, nine native Region sequences with automated input and five targeted chat checks after correcting the initial test dispatch. No physical OS clipboard or v13 claim. The revised stack ends at `9cc84f6`. The shared QA world is free.

On `796be44` the two complete routing and UI files passed 172 cases in 5.42 seconds. The four-case PDF filter took 1.26 seconds. Prefer the complete files for routine coverage. The two Playwright examples each selected one case offline and left the HTML report intact. No live tests were needed. The offline guide checker, focused ESLint and 14 pre-commit path selections passed. Hook selection was checked against the configuration without installing hooks.

### Combined PR series

CI passed on all ten heads. Every commit reproduced its bundle. The combined branch passed lint, type checking, 825 unit tests, target inventory and diff checks. Windows Chrome 159 on Foundry 14.371 with Universal Tabletop 1.2.1 and User Data passed 35 distinct programmatic cases after corrections. Four isolated browser probes passed. Physical input and v13 remain unverified.

### Released 1.4.2

Lint, 696 unit tests, type checking, inventory, bundle parity and packaging passed. All 16 ZIP entries matched Git. On Foundry 14.371 with Windows Chrome 159, 104 of 108 Playwright cases passed with zero failures and four macOS Finder skips. The three-account private PDF test passed. Live S3 upload, metadata and rendering passed, and the QA prefix was empty after cleanup. The Windows release wrapper could not spawn npm. The same checks ran individually with Node 24, Git Bash and the QA launcher. The packaged runtime matched the one served by Foundry.

### Earlier development checks

The attachment survey used Foundry 14.371 with the local 1.4.2 preview. Eleven focused Playwright cases passed on Windows Chrome, Edge and Playwright Firefox for 33 passes. A Chrome phone profile retained a test article URL without posting. Windows WebKit stopped at Join. Seven isolated profiles reproduced ambiguous file classifications and the single-pass avatar size experiment. Actual OS clipboard and touch checks are pending. No module runtime behavior changed in the survey.

The two inventory views passed responsive, offline and malformed-input checks. Verified 170 local Markdown references, 197 focused unit tests, lint, bundle parity and both packaging paths with all 16 ZIP files matching. See the client record for commands and testing limits.

The target survey used a separate GM browser context on 14.371 with Paste Eater runtime assets suppressed for the core comparison. It examined the 13 sidebar tabs, eight canvas groups, rendered sheets and the local module's field matches. Synthetic document-bound editor probes in Windows Chrome and Firefox used an upload substitute. Verify the actual event file list in Firefox. Desktop and mobile OS clipboard coverage remains separate. The survey changed no module runtime code.

The inventory checker, ten malformed-input fixtures, output escaping, responsive offline filters, 117 local links, 171 focused unit tests, lint, bundle parity and package checks passed. The local ZIP still has 16 entries. CI now checks inventory structure without a live world.

Validated local 1.4.2 on Foundry 14.371. Across the full run and the follow-up on the final bundle, 104 of 108 unique browser cases passed with four macOS Finder skips and zero failures. The initial run passed 103 with four skips. All 36 follow-up cases passed, including a new test with a GM and two Players for PDF card visibility, Journal permissions and reply targeting. S3 upload, metadata, rendering and cleanup passed.

The QA server reported Foundry 14.371 and module 1.4.2 with the canvas active. A live UI pass saved Alt through Configure Settings, verified it after reload, tested URL insertion and Escape cancellation in chat, and restored the original setting.

Lint, type checking, bundle parity, all 696 unit tests and Git Bash packaging passed. Coverage reached 99.59% of statements, 100% of functions and 86.43% of branches.

The later documentation and packaging pass verified 30 targeted unit cases, two browser test selections, four skill headers and 66 local links across 11 files. The extracted README rendered with all six images offline at 390 and 1120 pixels. Bundle verification, Windows copy and Git Bash packaging passed. All 16 ZIP entries matched source. The runtime was unchanged during this pass.

## Release And CI History

- [1.6.1](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.6.1) shipped at `987c393` after [PR CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52653541322) and [main CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52653878518). Both draft assets, both public manifest URLs and the versioned ZIP matched the local files by SHA-256.

- [1.6.0](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.6.0) shipped at `c290b7e` after [PR CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52640981460) and [main CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52641155556). Verified both uploaded assets before publishing and both public manifest URLs and the ZIP afterward.
- `1.3.0` release published from commit `8ab2fc9`.
- Post-`1.3.0` CI coverage-margin fix landed in `f5ac610`.
- Handoff validator lint follow-up landed in `2dd3643`.
- `1.3.1` release published from commit `96868de`.
- `1.3.1` release URL: https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.3.1
- `1.3.1` release assets: `module.json`, `foundry-paste-eater_1.3.1.zip`.
- `1.3.1` release CI run: `24157148547`, status `success`.
- PDF paste support landed in `219eb0f`.
- Audio paste support landed in `2ca2e51`. Release `1.4.0` is tagged at `042fe05`.
- [Release 1.4.1](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.4.1) is tagged at `907a94a`. [GitHub Actions](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52220764431) passed. Both public downloads matched the local `module.json` and `foundry-paste-eater_1.4.1.zip` by SHA-256.
- [Release 1.4.2](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.4.2) is tagged at `90580fd`. [GitHub Actions](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52236232375) passed. The 1.4.2 manifest points at its verified ZIP.
- [Release 1.5.0](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.5.0) follows [1.5.0-rc.1](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.5.0-rc.1). [GitHub Actions](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52468519258) passed for `459b82a`. Both public manifests and the ZIP matched the local release files by SHA-256.

## Open Threads

- Defer [#129](https://github.com/sayhiben/foundry-paste-eater/issues/129) until LANCER supports Foundry 14. This build omits the adapter.
- A standalone Enhanced Journal save followed by a switch to tabs raised the same error after native and module saves.
- [Trusted uploads](../docs/trusted-uploads.md) need independent host and storage verification for [#55](https://github.com/sayhiben/foundry-paste-eater/issues/55) and [#52](https://github.com/sayhiben/foundry-paste-eater/issues/52). The restricted CSV and quota checks used a local SQLite service with fixture identities. Standard Foundry uploads retain advisory checks.
- Check [all 25 Phase 3 rows](../WORK_LOG.md#phase-3--all-25-issues) at every milestone. Record evidence and blockers per issue.
- Track pending module and system checks in [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137). The [comparison plan](../TESTING.md#module-and-system-combinations) describes expected outcomes.
- Run the Finder cases on macOS and record native clipboard and touch checks in [client verification](../docs/attachment-verification.md). See [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20).
- Possible future PDF enhancements: compendium curation/export, deduplication, page-range links, stronger thumbnail generation through bundled PDF.js, and text extraction.
- Refresh issue assignments, related PRs and active worktrees before taking any follow-up.
- Possible future setting: "only allow token replacement for tokens owned by the user".
- Possible future feature: scene drag/drop from Finder/Explorer.

## Immediate Next Step For A New Agent

Read [WORK_LOG.md](../WORK_LOG.md) first. Check the active branch, worktrees, main, issue assignments and open PRs. Reconcile the four issues in [remaining work](../WORK_LOG.md#remaining-work) with GitHub. Check each row against actual merges and outstanding tests. Distinguish development changes from the current stable release.

## Files To Read First
- [WORK_LOG.md](../WORK_LOG.md)
- src/paste/chat-audience.js
- test/unit/chat-privacy.spec.js
- test/playwright/chat-drafts.spec.js
- `AGENTS.md`
- `CONTRIBUTING.md`
- `docs/paste-targets.md`
- `docs/clipboard-platforms.md`
- `scripts/check-paste-targets.js`
- `scripts/check-docs.js`
- `.agents/skills/paste-eater-issue/SKILL.md`
- `.agents/skills/paste-eater-pr-check/SKILL.md`
- `handoff/current.md`
- `handoff/current.json`
- `handoff/history.ndjson`
- `handoff/schema.json`
- `README.md`
- `TESTING.md`
- `module.json`
- `package.json`
- `scripts/validate-handoff.js`
- `src/clipboard.js`
- `src/media.js`
- `src/notes.js`
- `src/chat.js`
- `src/field-targets.js`
- `src/paste/pdf-workflows.js`
- `src/paste/chat-media.js`
- `src/paste/scene-tools.js`
- `src/storage/upload.js`
- `src/storage/remote-url.js`
- `src/ui/paste-events.js`
- `src/ui/chat.js`
- `test/unit/workflows.spec.js`
- `test/unit/journal-and-upload.spec.js`
- `test/unit/media-helpers.spec.js`
- `test/unit/ui-and-hooks.spec.js`
- `test/playwright/smoke.canvas-text.spec.js`
- `test/playwright/smoke.chat.spec.js`
- `test/assets/test-document.pdf`
- `src/paste/audio-workflows.js`
- `src/ui/scene-controls.js`
- `src/support/media-audit.js`
- `test/unit/field-targets.spec.js`
- `test/playwright/smoke.canvas-media.spec.js`
- `test/playwright/smoke.art-fields.spec.js`
- `test/assets/test-audio.wav`

## Compaction Protocol
Read the [work log](../WORK_LOG.md) before resuming. Check it again before any phase change.
When this handoff is refreshed:
- keep the most recent 5-10 user asks verbatim or near-verbatim in the JSON `recent_turns`
- summarize older turns into structured decisions and event entries
- append new milestones to `handoff/history.ndjson`
- never overwrite `summary_lineage`; append a new lineage node

Narrative fields like `recent_turns`, `summary_lineage`, and `compaction_protocol` are still strongly recommended, but the machine validator treats them as guidance-friendly rather than minimum release-blocking structure.

Recommended budgeting heuristics:
- compact when token usage exceeds `0.70 * context_window`
- reserve `0.20 * context_window` for recent turns
- reserve `0.10 * context_window` for summary state
- reserve `0.15 * context_window` as headroom

## Recursive Summary Lineage
- The thread accumulated many assistant close-out summaries during implementation and release work.
- A system carry-forward summary later captured the release-pass state and pending files.
- Canonical handoff files under `handoff/` became the compaction root for future agents.
- The protocol was refined so the validator checks non-handoff repo-state parity, append-only history, and repo-relative file references.
- The `1.3.1` refresh re-anchored the snapshot to the V14 compatibility release and recorded that the V14 ProseMirror chat reset review finding was addressed before handoff.
- The PDF support refresh recorded unreleased PDF paste support, its review fixes, and full local Foundry V14 validation while keeping release state anchored to published version `1.3.1`.
- The audio support refresh recorded unreleased audio paste support on top of committed PDF support, local release-gate validation, and the initial smoke-test limitation caused by no reachable local Foundry runtime.
- This refresh records the follow-up live Foundry smoke pass against `http://127.0.0.1:30014` and the exact-button selector fix for the AmbientSound prompt smoke test.
- The Windows refresh records live validation of 1.4.0 against Foundry 14.371.
- The 1.4.1 release entry records CI, targeted live checks and verification of both public assets.
- The 1.4.2 development entry records chat privacy changes, native paste bypass and regression coverage.
- The guide and workflow refresh records six live screenshots, the issue backlog, adapted skills, testing depth and offline packaging checks.
- The clipboard inventory refresh adds core and system evidence, native boundaries, a generated offline index and coverage through issue #40.
- The attachment survey indexed 42 groups and extended coverage through issue #61.
- The 1.4.2 release entry records the full validation run, CI and verification of both public assets.
- The verification update adapts the sibling project's focused checks and evidence reuse to Foundry.
- Review fixes for #63 through #71 preserve earlier work and add native Foundry window, Region and late chat failure evidence.
- The series #72 through #81 records focused checks and Windows file-list behavior on three browsers.
- The #80 verification follow-up recorded four unresolved behaviors and the observed Windows and Linux coverage.
- The fixes for #80 passed the retest and the combined #81 checks. The branch and evidence are published.
- The December 28 clipboard and upload series records ten open PRs from #102 through #112, excluding issue #107. All ten passed CI.
- The follow-up closes the ten-issue series after fixing review, SVG preservation and output format checks. Remote main reached 7096196.
- Reviewed #125, reproduced and fixed the page permission change, and merged after CI passed. Main reached fc3861a.
- Recorded the verification tools, module and system test plan and inventory links on codex/verification-guidance. Issue #113 closed after the #125 merge.
- Reconciled the verification guidance with PR #138 at 793fd6c. The resulting tree at 973bc60 matches the verified cleanup at b8b7b7c.
- Released 1.5.0 for Foundry 14 after the RC browser checks, extracted ZIP checks and main CI. Verified the public installation files.
- Phase 2 follow-up #141 merged at fdb2d28. Phase 3 runtime 5f5e4f4 on codex/phase-3 addresses all 25 issues. Live checks covered the seven high priorities. See WORK_LOG.md for the MEJ transition error, LANCER version limit, deployment and device gaps. Local only.
- PR #142 merged the Foundry 14 batch at 21c1bd9 and closed 22 of 26 open issues. All seven high-priority integrations ran on 14.371. Read WORK_LOG.md for #52 and #55 host checks, #137 compatibility work and #129 deferred pending Foundry 14 support. The latest release remains 1.5.0.
- Foundry Paste Eater 1.6.0 for Foundry 14 shipped from c290b7e after #144 and main CI passed. Public latest and tagged manifests and the ZIP matched both local assets. Keep #52 and #55 open for independent host checks, #137 for compatibility and #129 deferred until LANCER supports Foundry 14.
- Foundry Paste Eater 1.6.1 shipped from 987c393 after #146 and main CI passed. The public manifests and ZIP matched the tested package. The patch used focused Chrome and Firefox checks and left Shadowrun 2E running.
