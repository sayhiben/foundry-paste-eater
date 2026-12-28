# Foundry Paste Eater Handoff

## Objective
Carry forward the long-running implementation, validation, release, and support thread for `foundry-paste-eater` without relying on the full chat history. The next agent should treat this file plus `handoff/current.json` as canonical session state, then inspect the live repo before making changes.

## Current Snapshot

Release `1.4.1` is tagged at `907a94a` on `main`. The module supports Foundry 13 and 14 and lists `14.371` as verified.

The local Windows server runs Foundry 14.371 at `http://127.0.0.1:30000`. The `paste-eater-qa` world uses Universal Tabletop System 1.2.1, two GMs and two Players. A junction loads the checkout directly. The sibling tools directory on this machine contains the local PowerShell 7 launcher `Start-PasteEaterQA.ps1`. Pass `-RunTests` for the complete suite with S3. The server reads its restricted AWS config from the local user data directory. See `test/README.md` for environment variables.

## Current Repo State

The release includes updated tests for the join form, Windows Chrome rendering, organized player uploads and Actor sheets. The generated runtime is unchanged. All changes outside `handoff/` are committed and pushed.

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

The final Chrome 159 run on Foundry 14.371 passed 96 of 100 Playwright cases with four macOS Finder skips and zero failures. The S3 test verified the upload, rendered texture and object metadata. The QA prefix was empty after cleanup. Packaging passed via Git Bash.

Lint, type checking, bundle verification and 648 unit tests passed. Coverage reached 99.59% of statements, 100% of functions and 85.60% of branches.

On Windows, `npm run verify:release` failed to launch npm (`ENOENT`). The individual checks passed. The full browser run preceded the version bump. All three 1.4.1 checks passed for defaults, canvas paste and S3 upload. The S3 test prefix was empty after cleanup.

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

## Open Threads

- Track feedback and issues for 1.4.1.
- Possible future PDF enhancements: compendium curation/export, deduplication, page-range links, stronger thumbnail generation through bundled PDF.js, and text extraction.
- Possible future Codex Skills or multi-agent review workflow for specialized review perspectives after the PDF/audio review path is closed.
- Possible future setting: "only allow token replacement for tokens owned by the user".
- Possible future feature: scene drag/drop from Finder/Explorer.
- Possible future experiment: GIF to WebM conversion on canvas, but only as an opt-in feature if ever implemented.

## Immediate Next Step For A New Agent

Read `AGENTS.md` and the handoff snapshots, then inspect the checkout for changes since release `1.4.1`.

## Files To Read First
- `AGENTS.md`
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
