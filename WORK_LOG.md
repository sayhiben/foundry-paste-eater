# Foundry Paste Eater work log

**Current phase — 2 of 3.** Finish the original ten-issue integration series. Phase 3 is deferred. Read this file with the [handoff](handoff/current.md) and [snapshot](handoff/current.json) before planning, resuming or reporting completion. Check the working tree, GitHub status and [client evidence](docs/attachment-verification.md) against each row. A merged batch covers only the rows it actually delivered.

## Phase 1 · Released

[1.5.0](https://github.com/sayhiben/foundry-paste-eater/releases/tag/1.5.0) shipped at `459b82a` with the packaging and guide fixes. Target Foundry 14, verified on 14.371. Keep 1.4.2 available for Foundry 13.

## Phase 2 · All ten priorities

| Rank | Issue and intended result | State and evidence |
| --- | --- | --- |
| 1 | [#137](https://github.com/sayhiben/foundry-paste-eater/issues/137) · Verify combinations across modules and systems | Ongoing across the series. [Comparison plan](TESTING.md#module-and-system-combinations) and [first results](docs/attachment-verification.md#phase-2-integration-checks) landed. Keep this tracker open for combinations that depend on later adapters. |
| 2 | [#126](https://github.com/sayhiben/foundry-paste-eater/issues/126) · Scope paste actions by game system and optional companion | Merged in [#140](https://github.com/sayhiben/foundry-paste-eater/pull/140). Verified matching, unrelated, companion and stale registrations. |
| 3 | [#115](https://github.com/sayhiben/foundry-paste-eater/issues/115) · Tag only new editable placeables | Merged in #140. Verified new Tile, backed Token and sound, replacement and reload. |
| 4 | [#114](https://github.com/sayhiben/foundry-paste-eater/issues/114) · Keep Quick Insert search and visibility intact | Merged in #140. Universal Tabletop requires disabling Quick Insert's default subtype filters. |
| 5 | [#116](https://github.com/sayhiben/foundry-paste-eater/issues/116) · Play Sequencer effects and sounds or attach effects to selected Tokens | In progress. Check playback, persistence, uploads and cancellation. |
| 6 | [#118](https://github.com/sayhiben/foundry-paste-eater/issues/118) · Stage a picker value or add a file or sound to a trigger Tile | In progress. Check saved flags and real playback after a trigger. |
| 7 | [#107](https://github.com/sayhiben/foundry-paste-eater/issues/107) · Preview cropping for Token, portrait and avatar art | Pending. Preserve replacement scope and opt-out. |
| 8 | [#121](https://github.com/sayhiben/foundry-paste-eater/issues/121) · Paste portraits on Tidy 5e sheets | Pending. Check real editable and protected sheets. |
| 9 | [#117](https://github.com/sayhiben/foundry-paste-eater/issues/117) · Send pasted art to Tokenizer | Pending. Verify competing portrait actions and cancellation. |
| 10 | [#132](https://github.com/sayhiben/foundry-paste-eater/issues/132) · Shadowdark character and monster import previews | Pending. Exercise the actual system and a nonmatching world. |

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
