# Foundry Paste Eater work log

**Phase 2 implementation and live checks complete. Phase 3 deferred.** Read this file with the [handoff](handoff/current.md) and [snapshot](handoff/current.json) before planning, resuming or reporting completion. Check the working tree, GitHub status and [client evidence](docs/attachment-verification.md) against each row. A merged batch covers only the rows it actually delivered.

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

## Phase 3 · Deferred backlog of 25

Keep these groups separate from the Phase 2 work above. Change the scope only on an explicit new direction.

| Priority | Issues |
| --- | --- |
| High | [#127](https://github.com/sayhiben/foundry-paste-eater/issues/127) D&D 5e and [#128](https://github.com/sayhiben/foundry-paste-eater/issues/128) PF2e |
| High | [#119](https://github.com/sayhiben/foundry-paste-eater/issues/119) Token Magic FX and [#124](https://github.com/sayhiben/foundry-paste-eater/issues/124) Mass Edit |
| High | [#120](https://github.com/sayhiben/foundry-paste-eater/issues/120) Battlemap Importer, [#122](https://github.com/sayhiben/foundry-paste-eater/issues/122) Item Piles and [#123](https://github.com/sayhiben/foundry-paste-eater/issues/123) Enhanced Journal |
| Medium | [#32](https://github.com/sayhiben/foundry-paste-eater/issues/32) Cards, [#33](https://github.com/sayhiben/foundry-paste-eater/issues/33) RollTables and [#37](https://github.com/sayhiben/foundry-paste-eater/issues/37) typed settings |
| Medium | [#130](https://github.com/sayhiben/foundry-paste-eater/issues/130) Call of Cthulhu, [#136](https://github.com/sayhiben/foundry-paste-eater/issues/136) AD&D and [#133](https://github.com/sayhiben/foundry-paste-eater/issues/133) Savage Worlds |
| Medium | [#129](https://github.com/sayhiben/foundry-paste-eater/issues/129) LANCER, [#131](https://github.com/sayhiben/foundry-paste-eater/issues/131) Daggerheart, [#134](https://github.com/sayhiben/foundry-paste-eater/issues/134) Shadowrun and [#135](https://github.com/sayhiben/foundry-paste-eater/issues/135) Swords & Wizardry |
| Later | [#50](https://github.com/sayhiben/foundry-paste-eater/issues/50) multimedia budgets, [#8](https://github.com/sayhiben/foundry-paste-eater/issues/8) animated GIFs and [#57](https://github.com/sayhiben/foundry-paste-eater/issues/57) phone photos |
| Later | [#43](https://github.com/sayhiben/foundry-paste-eater/issues/43) article previews |
| Host support needed | [#55](https://github.com/sayhiben/foundry-paste-eater/issues/55) trusted enforcement, [#52](https://github.com/sayhiben/foundry-paste-eater/issues/52) storage routing, [#53](https://github.com/sayhiben/foundry-paste-eater/issues/53) quotas and [#56](https://github.com/sayhiben/foundry-paste-eater/issues/56) download cards |

## Activity

- **2026-12-29 UTC.** Merged the first Phase 2 batch [#140](https://github.com/sayhiben/foundry-paste-eater/pull/140) at `bbe731e` after [CI](https://github.com/sayhiben/foundry-paste-eater/actions/runs/52481906314) passed on `87f0f00`. Fast-forwarded local main and confirmed tree parity. That batch closed three issues and advanced #137.
- **2026-12-29 UTC.** Reconciled the original ten Phase 2 priorities and 25 Phase 3 issues. Continued the six outstanding features on `codex/phase-2-carryover` from `bbe731e`. One coordinator owns bundle builds and the disposable QA world.
- **2026-12-29 UTC.** Added the six feature implementations. Verified #116 and #118 with the released modules on Foundry 14.371. The remaining four need live evidence before counting this batch as finished.
- **2026-12-29 UTC.** Completed the four remaining live checks. Verified framing, D&D 5e artwork and both Shadowdark importers. Corrected Escape handling, preserved default prototype art and allowed repeat imports after closing the native window. The follow-up branch is `codex/phase-2-carryover`. Confirm its [PR and merge status](https://github.com/sayhiben/foundry-paste-eater/pulls?q=is%3Apr+head%3Acodex%2Fphase-2-carryover) before resuming. No new version was released.
- **2026-12-29 UTC.** Runtime commit `999a0ca` passed lint, typecheck, 1,828 unit tests in 62 files with full function coverage, bundle parity and packaging. The series exercised 28 distinct Playwright cases across targeted runs, including reruns after fixes. See [client evidence](docs/attachment-verification.md#phase-2-integration-checks) for package versions and limits. Restored the original QA world. The stable release remains 1.5.0.
