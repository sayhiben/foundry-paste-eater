# Foundry Paste Eater work log

**Phase 2 implementation and live checks complete. Phase 3 reviewed locally on `codex/phase-3`. Verification gaps remain.** Read this file with the [handoff](handoff/current.md) and [snapshot](handoff/current.json) before planning, resuming or reporting completion. Check the working tree, GitHub status and [client evidence](docs/attachment-verification.md) against each row. A merged batch covers only the rows it actually delivered.

## Phase 1 · Released

[1.5.0](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.5.0) shipped at `459b82a` with the packaging and guide fixes. Target Foundry 14, verified on 14.371. Keep 1.4.2 available for Foundry 13.

## Phase 2 · All ten priorities

| Rank | Issue and intended result | State and evidence |
| --- | --- | --- |
| 1 | [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137) · Verify combinations across modules and systems | Phase 2 [comparison plan](TESTING.md#module-and-system-combinations) and [results](docs/attachment-verification.md#phase-2-integration-checks) cover three real systems, competing actions and role checks. Keep this tracker open for later adapters and native device checks. |
| 2 | [#126](https://github.com/sayhiben/foundry-paste-eater/issues/126) · Scope paste actions by game system and optional companion | Merged in [#140](https://github.com/sayhiben/foundry-paste-eater/pull/140). Verified matching, unrelated, companion and stale registrations. |
| 3 | [#115](https://github.com/sayhiben/foundry-paste-eater/issues/115) · Tag only new editable placeables | Merged in #140. Verified new Tile, backed Token and sound, replacement and reload. |
| 4 | [#114](https://github.com/sayhiben/foundry-paste-eater/issues/114) · Keep Quick Insert search and visibility intact | Merged in #140. Universal Tabletop requires disabling Quick Insert's default subtype filters. |
| 5 | [#116](https://github.com/sayhiben/foundry-paste-eater/issues/116) · Play Sequencer effects and sounds or attach effects to selected Tokens | Implemented. [Canvas checks](docs/attachment-verification.md#canvas-effects-and-trigger-tiles) passed including one-shot playback and two persistent effects from one upload. |
| 6 | [#118](https://github.com/sayhiben/foundry-paste-eater/issues/118) · Stage a picker value or add a file or sound to a trigger Tile | Implemented. [Trigger checks](docs/attachment-verification.md#canvas-effects-and-trigger-tiles) passed solo and with Tagger and Sequencer. |
| 7 | [#107](https://github.com/sayhiben/foundry-paste-eater/issues/107) · Preview cropping for Token, portrait and avatar art | Implemented. [Framing checks](docs/attachment-verification.md#image-framing) passed for crop pixels, EXIF rotation, batch undo, permission boundaries and saved preferences. |
| 8 | [#121](https://github.com/sayhiben/foundry-paste-eater/issues/121) · Paste portraits on Tidy 5e sheets | Implemented. [D&D 5e checks](docs/attachment-verification.md#dd-5e-artwork) passed for four Actor types, Item, protected sheets, Player permissions and Quick Insert. |
| 9 | [#117](https://github.com/sayhiben/foundry-paste-eater/issues/117) · Send pasted art to Tokenizer | Implemented. [D&D 5e checks](docs/attachment-verification.md#dd-5e-artwork) passed for competing portrait actions, editor cancel, linked and synthetic saves and reload. |
| 10 | [#132](https://github.com/sayhiben/foundry-paste-eater/issues/132) · Shadowdark character and monster import previews | Implemented. [Native comparisons](docs/attachment-verification.md#shadowdark-import-review) passed for Player and NPC. Version 4.1.3 requires pasting the JSON text again in its character importer. |

## Phase 3 · All 25 issues

Runtime `5f5e4f4` covers all 25 rows. All seven high-priority integrations ran on Foundry 14.371. See [client evidence](docs/attachment-verification.md#phase-3-integration-checks) for the exact versions and the standalone Journal error. LANCER is limited to a manual handoff on this Foundry target. The four [host-dependent features](docs/trusted-uploads.md) need separate deployment and verification. Native macOS, phone and selected combination checks remain open. No Phase 3 PR or release yet.

Track each result separately. [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137) continues across the integrations. Distinguish unit coverage, live checks, unsupported versions and checks that still need a host or device.

| Priority | Issue and intended result | State and evidence |
| --- | --- | --- |
| High | [#127](https://github.com/sayhiben/foundry-paste-eater/issues/127) · D&D 5e prose and NPCs | 6.1.2 live pass for supported English rules and single NPCs. GM and Player prose, cancel, creation and reopened attack. No companion importer tested. |
| High | [#128](https://github.com/sayhiben/foundry-paste-eater/issues/128) · PF2e rules and prose | 8.7.2 live pass alone and with MEJ and Mass Edit. Static rules, permissions and prose. Dynamic rules, grants and choices stay native. |
| High | [#119](https://github.com/sayhiben/foundry-paste-eater/issues/119) · Token Magic FX presets | Passed two-Tile filter and Macro isolation on 0.8.4. Other selections in unit coverage. |
| High | [#124](https://github.com/sayhiben/foundry-paste-eater/issues/124) · Mass Edit textures and conflicts | Passed two-Tile cancel, replace and undo on 3.3.9. Mixed native control unavailable in this run. |
| High | [#120](https://github.com/sayhiben/foundry-paste-eater/issues/120) · Battlemap Importer | Passed on Foundry 14.371 with dd-import 6.1.2. See [client evidence](docs/attachment-verification.md#phase-3-integration-checks). |
| High | [#122](https://github.com/sayhiben/foundry-paste-eater/issues/122) · Item Piles | D&D companion passed with and without Tagger. Companion disabled produced one ordinary Token with one upload. |
| High | [#123](https://github.com/sayhiben/foundry-paste-eater/issues/123) · Enhanced Journal | Tabbed slides, Person, editor and Undo passed. Standalone save passed. Switching to tabs raised the same error after native and adapter saves. |
| Medium | [#32](https://github.com/sayhiben/foundry-paste-eater/issues/32) · Cards | 14.371 deck cover, face and back image staging and save passed. Stock displays are image-only. |
| Medium | [#33](https://github.com/sayhiben/foundry-paste-eater/issues/33) · RollTables | 14.371 table, row, result sheet and reviewed append passed. Strict delimited input covered by units. |
| Medium | [#37](https://github.com/sayhiben/foundry-paste-eater/issues/37) · Typed settings | World background passed on 14.371. Font and declared setting tested in jsdom. |
| Medium | [#130](https://github.com/sayhiben/foundry-paste-eater/issues/130) · Call of Cthulhu | 9.2 live pass. NPC staged. Dhole’s House opens its native picker for manual file selection. |
| Medium | [#136](https://github.com/sayhiben/foundry-paste-eater/issues/136) · AD&D | 2026.12.20 live pass. Both modes matched native import previews. |
| Medium | [#133](https://github.com/sayhiben/foundry-paste-eater/issues/133) · Savage Worlds | 6.0.4 live pass alone and with NPC Importer 1.0.5. |
| Medium | [#129](https://github.com/sayhiben/foundry-paste-eater/issues/129) · LANCER | Guided manual handoff only. LANCER 3.1.3 is capped at Foundry 13. No direct hydration or live run on 14. |
| Medium | [#131](https://github.com/sayhiben/foundry-paste-eater/issues/131) · Daggerheart | 2.14.2 live pass. Adversary, linked environment and reviewed card art. |
| Medium | [#134](https://github.com/sayhiben/foundry-paste-eater/issues/134) · Shadowrun 2e | 1.0.30 live pass after dismissing first-run modal. Runner, NPC and private Journal verified. |
| Medium | [#135](https://github.com/sayhiben/foundry-paste-eater/issues/135) · Swords & Wizardry | 4.4.2 live pass alone and with Tagger. NPC, independent group and unidentified loot. |
| Later | [#50](https://github.com/sayhiben/foundry-paste-eater/issues/50) · Multimedia budgets | Local media limits and refusal implemented. Tested variable rate, WebM alpha, PCM, shortest GIF delay, timeout and memory bounds. |
| Later | [#8](https://github.com/sayhiben/foundry-paste-eater/issues/8) · Animated GIFs | Chrome passed two decoded WebM frames, cancel and static Token and Tile paths. Native Finder pending. |
| Later | [#57](https://github.com/sayhiben/foundry-paste-eater/issues/57) · Phone photos and artwork | Chrome passed synthetic EXIF JPEG and motion pair, merged PSD and unsupported formats. Real phone pending. |
| Later | [#43](https://github.com/sayhiben/foundry-paste-eater/issues/43) · Article previews | Passed in native ProseMirror. Opt-in public text snapshot, native send and re-render with one intercepted request and zero uploads. |
| Host | [#55](https://github.com/sayhiben/foundry-paste-eater/issues/55) · Trusted enforcement | Optional host service and client capability checks passed locally. Deployment still needs host authentication, authorization, inspection and reader checks. |
| Host | [#52](https://github.com/sayhiben/foundry-paste-eater/issues/52) · Storage routing | Client verified four route selections, private readers and changed roles. Tested local vault delivery. No enforcement on native providers. |
| Host | [#53](https://github.com/sayhiben/foundry-paste-eater/issues/53) · Concurrent quotas | Two 700 KiB requests against 1 MiB accepted exactly one. Verified cancellation, retry bytes, expiry and restart with SQLite. |
| Host | [#56](https://github.com/sayhiben/foundry-paste-eater/issues/56) · Download cards | Restricted TXT round trip passed. Client tests cover CSV, TSV, denied office files, Journal and chat. Real host and viewer checks remain. |

## Activity

- **2026-12-29 UTC.** Merged the first Phase 2 batch [#140](https://github.com/sayhiben/foundry-paste-eater/pull/140) at `bbe731e` after [CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52481906314) passed on `87f0f00`. Fast-forwarded local main and confirmed tree parity. That batch closed three issues and advanced #137.
- **2026-12-29 UTC.** Reconciled the original ten Phase 2 priorities and 25 Phase 3 issues. Continued the six outstanding features on `codex/phase-2-carryover` from `bbe731e`. One coordinator owns bundle builds and the disposable QA world.
- **2026-12-29 UTC.** Added the six feature implementations. Verified #116 and #118 with the released modules on Foundry 14.371. The remaining four need live evidence before counting this batch as finished.
- **2026-12-29 UTC.** Completed the four remaining live checks. Verified framing, D&D 5e artwork and both Shadowdark importers. Corrected Escape handling, preserved default prototype art and allowed repeat imports after closing the native window. The follow-up branch is `codex/phase-2-carryover`. Confirm its [PR and merge status](https://github.com/sayhiben/foundry-paste-eater/pulls?q=is%3Apr+head%3Acodex%2Fphase-2-carryover) before resuming. No new version was released.
- **2026-12-29 UTC.** Runtime commit `999a0ca` passed lint, typecheck, 1,828 unit tests in 62 files with full function coverage, bundle parity and packaging. The series exercised 28 distinct Playwright cases across targeted runs, including reruns after fixes. See [client evidence](docs/attachment-verification.md#phase-2-integration-checks) for package versions and limits. Restored the original QA world. The stable release remains 1.5.0.

- **2026-12-29 UTC.** Phase 2 follow-up [#141](https://github.com/sayhiben/foundry-paste-eater/pull/141) merged at `fdb2d28`. Started Phase 3 from that clean base on `codex/phase-3`. Matched all 25 rows to open issues plus #137, with no open PRs. Started the seven high-priority integrations first. One coordinator owns shared routing, the runtime build and the disposable QA server.
- **2026-12-29 UTC.** First 113 tests passed across D&D, Battlemap Importer, editor files, routing and pipeline. Local QA packages staged outside the repository.
- **2026-12-29 UTC.** Verified #120 in Chrome with and without dd-import. Native submit produced one wall and one light, with one upload. Started the native Card, Table and setting controls against the installed 14.371 templates.
- **2026-12-29 UTC.** Passed #119 and #124 separately and together with Sequencer and Tagger. CodeMirror owned its own paste. Verified the editor text directly. Recorded the unavailable mixed selection. New exact-field and ProseMirror tests passed 16/16.
- **2026-12-29 UTC.** D&D 5e and Daggerheart standalone live tests passed. Added per-field and format limits with bounded local metadata reads. Existing uploads keep their bytes when allowed. No transcoding service configured.
- **2026-12-29 UTC.** Registered all 14 new adapters. Passed D&D prose with MEJ, Item Piles with and without Tagger and tabbed MEJ checks. Standalone MEJ raised a close error after the art saved. Started the six remaining live system runs.
- **2026-12-29 UTC.** First broad run passed 1,978 unit cases in 80 files. Coverage, type and lint fixes remain. Two-connection SQLite tests passed for reservation, expiry, recovery, retry bytes and denied reads. This service is not deployed to Foundry.
- **2026-12-29 UTC.** Completed the live system matrix for eight Foundry 14 systems. LANCER has no compatible release in the checked packages. Added the systems guide. Reviewing host ACL changes, reservation retries and support redaction before sign-off.
- **2026-12-29 UTC.** Live stock form staging and synthetic photo checks passed on the restored Universal world. Added host usage documentation and verified client and server checks independently. Further review tightened upload and read access, stale approvals and reservations for multi-file writes.
- **2026-12-29 UTC.** Verified #43 on the actual ProseMirror composer after correcting paste interception. The 2,008-test run passed assertions. Adding tests for uncovered callbacks and verifying the thresholds before packaging.
- **2026-12-29 UTC.** Passed seven Chrome cases covering GIFs, URLs, article snapshots and focused art fields. Local checks passed for four destination rules, role changes, a restricted TXT download and a denied bystander. Preserved the host policy and track limits in Recommended Defaults. Added controls for stale Journal permissions.
- **2026-12-29 UTC.** All 16 further Playwright cases passed, including registry, whispers, Journal and role checks. Rechecked Cards, RollTables, World settings and photos after the final routing changes. Reproduced the standalone-to-tab MEJ error with a native update. The Item Piles fallback passed on a second run with its D&D companion disabled. Fixed a test that left the upload picker open after teardown.
- **2026-12-29 UTC.** Local runtime `5f5e4f4` passed lint, typecheck, 2,027 tests in 84 files with 99.63% statements, 100% functions and 90.37% branches, both inventories, guide checks, bundle parity and packaging. All 23 targeted Playwright cases passed across two runs. The original Universal QA world is running again. Rechecked all 25 GitHub issues and #137. All remain open with no open PRs. No push, release or production service deployment.
