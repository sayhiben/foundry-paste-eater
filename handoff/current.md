# Foundry Paste Eater Handoff

## Objective
Carry forward the long-running implementation, validation, release, and support thread for `foundry-paste-eater` without relying on the full chat history. The next agent should treat this file plus `handoff/current.json` as canonical session state, then inspect the live repo before making changes.

## Current Snapshot

[Foundry Paste Eater 1.4.2](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.4.2) is published from `90580fd` on `main`. The module supports Foundry 13 and 14 with `14.371` verified.

The local Windows server runs Foundry 14.371 at `http://127.0.0.1:30000`. The `paste-eater-qa` world uses Universal Tabletop System 1.2.1, two GMs and two Players. A junction loads the checkout directly. The sibling tools directory on this machine contains the local PowerShell 7 launcher `Start-PasteEaterQA.ps1`. Pass `-RunTests` for the complete suite with S3. The server reads its restricted AWS config from the local user data directory. See `test/README.md` for environment variables.

## Current Repo State

Paste Eater 1.4.2 asks for confirmation before uploading a file from a whisper draft. Private PDF Journals limit access to the sender and recipients. Existing Journal permissions and storage access stay unchanged. Unfinished drafts preserve pasted URLs and block automatic file posts. The per-client native paste modifier defaults to Shift and also supports Alt/Option and Disabled.

Both the [latest manifest](https://github.com/sayhiben/foundry-paste-eater/releases/latest/download/module.json) and [versioned ZIP](https://github.com/sayhiben/foundry-paste-eater/releases/download/1.4.2/foundry-paste-eater_1.4.2.zip) matched the local assets by SHA-256. The JSON snapshot records both hashes.

The README walks through a Foundry 14.371 demonstration world. Both package paths include six PNGs under `docs/screenshots/`. The [target inventory](../docs/paste-targets.md) records 133 surfaces and boundaries in 12 categories. The [platform guide](../docs/clipboard-platforms.md) separates real OS paste checks from browser simulations. Use `node scripts/check-paste-targets.js --html` to regenerate the local searchable view.

The [attachment index](../docs/attachments.md) adds 14 URL groups, 18 file and clipboard groups and 10 administrative policy groups. The same command builds `docs/attachments.html`. Use the [client record](../docs/attachment-verification.md) to separate real clipboard behavior from browser simulations.

[Enhancements #1 through #61](https://github.com/sayhiben/foundry-paste-eater/issues?q=is%3Aissue%20label%3Aenhancement) cover follow-up work. Several have active reservations in separate worktrees. The first 17 received additional 14.371 checks. Issues #18 through #40 cover the target inventory. The attachment survey added #41 through #61 and expanded #3, #4, #5, #6, #8, #13, #20, #33, #35 and #38. The release did not claim or close these issues. Check #18 for defaults, #19 for focus, #20 for client verification, #41 for link privacy, #42 for policy precedence and #55 for trusted enforcement.

Read `CONTRIBUTING.md` and the issue and PR skills under `.agents/skills/` before coordinating work. Choose the smallest meaningful check in `TESTING.md` and reuse shared results where the tested code still matches.

## User Preferences And Working Norms
- Commit and push serially, never in parallel.
- Prefer strong verification before declaring work complete.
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
- [Release 1.4.2](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.4.2) is tagged at `90580fd`. [GitHub Actions](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52236232375) passed. The latest public manifest points at the verified ZIP.

## Open Threads

- Run the Finder cases on macOS and record native clipboard and touch checks in [client verification](../docs/attachment-verification.md). See [#20](https://github.com/sayhiben/foundry-paste-eater/issues/20).
- Possible future PDF enhancements: compendium curation/export, deduplication, page-range links, stronger thumbnail generation through bundled PDF.js, and text extraction.
- Refresh issue assignments, related PRs and active worktrees before taking any follow-up.
- Possible future setting: "only allow token replacement for tokens owned by the user".
- Possible future feature: scene drag/drop from Finder/Explorer.
- [Issue #8](https://github.com/sayhiben/foundry-paste-eater/issues/8) tracks optional animated GIF conversion on video-capable targets.

## Immediate Next Step For A New Agent

Check open issues, branch reservations and active worktrees before taking on a follow-up. Verify the QA world is free and serves the intended bundle before running browser checks.

## Files To Read First
- src/paste/chat-audience.js
- test/unit/chat-privacy.spec.js
- test/playwright/chat-drafts.spec.js
- `AGENTS.md`
- `CONTRIBUTING.md`
- `docs/paste-targets.md`
- `docs/clipboard-platforms.md`
- `scripts/check-paste-targets.js`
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
