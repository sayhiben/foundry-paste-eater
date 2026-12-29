# Paste game data in Foundry 14

Use this guide with the development build of [Foundry Paste Eater](../README.md). The versions below identify the formats and interfaces the adapters use. See [client verification](attachment-verification.md) for tested combinations and gaps.

## Start a review

1. For a new Actor, focus **Create Actor** in the Actors directory or a folder. Use Tab to reach the button without opening it. Paste with **Ctrl+V** or **Cmd+V**. A visible sidebar tab alone is insufficient.
2. You can also paste the same **text** on a focused, empty map. Deselect Tokens, Tiles and Notes first. Foundry’s copied objects take priority. When **Paste As…** appears, choose the system action or the usual Journal action.
3. Check the name, destination and changes. Cancel to stop. Some systems open their own importer for a second review. Complete the import there. Close any earlier importer first.

Supply plain text up to 65,536 characters. A rich selection, URL or mixed clipboard can prevent recognition. For systems that accept JSON files, paste one UTF-8 `.json` file up to 2 MiB on the specified control. Choose **Review JSON for this destination** to read it. The world’s attachment limits also apply. Use Foundry’s **Import Data** for full Foundry document exports.

The GM’s **Minimum role for canvas text paste** and paste rules apply to text imports. Creating documents requires the relevant permissions. Sheet updates require an editable document and ownership. If the destination or permissions change during review, start again. Hold your native paste modifier, **Shift** by default, to bypass Paste Eater.

## D&D 5e and Pathfinder 2e editors

Turn on **Convert pasted rules text** in your client settings. In an English client, paste plain English prose at the caret in an editable ProseMirror text Journal page, Item description or supported Actor biography. Undo once to reverse the insertion. Existing links, inline code and rules tags stay intact. This works independently of Actor creation.

| System | Example text | Result |
| --- | --- | --- |
| D&D 5e | `DC 15 Dexterity saving throw`, `7 (2d6) fire damage`, `regains 2d8 + 4 hit points` | Save, damage and healing links. Ability checks can include a skill. |
| Pathfinder 2e | `DC 24 basic Reflex save`, `DC 20 Athletics check`, `5d6 fire damage`, `30-foot cone` | Check, damage and area links. |

**Link D&D conditions** and **Link D&D awards in GM Journals** are separate opt-ins. Pasting never rolls dice or grants an award.

## D&D 5e · 6.1.x

Paste a single NPC block starting with its name. Include numeric Armor Class, Hit Points, Speed and all six ability scores in a table or labeled individually. Check the listed saves, skills, damage traits and basic attacks. Confirming creates one NPC with supported attacks as embedded features. The biography retains the source text. Review complex attacks, conditional effects and omitted details there. The built-in parser does not require a companion.

## Pathfinder 2e · 8.7.x

Open the exact world or embedded **Item**, select **Rules** and click **Focus here and paste Rule Element JSON to review it**. Paste one object, a nonempty array of up to 64 objects, or either inside one JSON code fence. For example, `{"key":"FlatModifier","selector":"ac","value":1}` adds an AC modifier. Confirm to append after the Item’s existing rules. The native JSON editor keeps its own paste behavior.

Your role must meet PF2e’s minimum for the Rules UI. The whole batch must validate. Supported static rules include FlatModifier, RollOption, RollTwice, BaseSpeed, Sense, Resistance, Weakness, Immunity, FastHealing and DamageDice. Use the native editor for grants, choices, custom rules, references and dynamic expressions. Starfinder 2e is outside this adapter’s scope.

## Call of Cthulhu 7e · 9.2

- **Investigator** — Paste Dhole’s House JSON text or a file with a name and all eight characteristics. You need upload permission because CoC7 can import a portrait. Select the original JSON file in **Actors → Actor Importer → Dhole’s House** to complete the native preview. If you only have text, save it as a JSON file first.
- **NPC or creature** — Include at least five distinct numeric characteristic labels, including SIZ and POW. Paste Eater fills a new NPC importer when available. Changing type or language can clear the field, so paste again if needed. Review conversion and pack choices before importing. CoC7 controls the destination folder.

## Advanced Roleplaying System · 2026.11.30 and 2026.12.20

As GM, paste a compact encounter such as `Chime Moth: AC 4; HD 2; hp 8; THAC0 17; Dmg 1d6; MV 9`. For multiline NPC text, include a name and separate labeled Armor Class, Hit Dice, Attacks and Damage lines. Check the filled text in ARS, choose **Preview**, then review the matched fields and remaining description. Only **Create Actor** in ARS creates the NPC. ARS applies its own rules and destination.

## Savage Worlds · 6.0.4

Paste a named NPC with **Attributes**, all five trait dice, **Pace**, **Parry** and **Toughness**. Compare the repaired PDF headings and dice with the original. The standalone import uses manual Parry, Toughness and armor values on this NPC. Check the proposed custom Skills, Gear, Edges and Hindrances. Special abilities and unmatched text remain in the biography.

With **SWADE NPC Importer 1.0.5** active and its Actors directory button available, the repaired text goes to its own dialog. Review the settings and folder there. Closing that dialog stops the import.

## Shadowdark · 4.1.3

Paste one comma-separated monster block with a name and the full stat line from AC through LV. Review the text in the native monster importer. For a Shadowdarklings character, paste the JSON text or file, check the character and required sources, then **paste the JSON text again** in Shadowdark’s importer. If you used a file, open it as text and copy the contents. Shadowdark creates Actors outside the selected folder.

## Daggerheart · 2.14.2

Paste one adversary or environment as text or supported JSON, including a file. Supply name, tier, role and difficulty. Adversaries need thresholds, HP and Stress. Environments need impulses. Check standard attacks, features and unmapped lines. Potential adversaries link only to unique world Actors you can view. Review unresolved names separately.

For artwork, open an editable domain card, ancestry, community or subclass Item. Focus **Focus here to paste card artwork** and paste one image file. Confirm to upload and replace that Item’s image.

## Shadowrun 2e · JaredStowell 1.0.30

Paste a NullSheen export with `"edition":"SR2"`, street name, attributes, skills and gear as JSON text or a file. You can also paste a printed character block starting with a name and the ordered ratings, such as `B 4 Q 5 S 4 C 3 I 4 W 4 E 5.2 M — R 4 (6)`. Review skill ratings and custom gear. The system calculates derived statistics. Use its importer for omitted extras such as contacts and vehicles.

For a private handout, focus **Create Journal Entry** or an empty map and paste complete Matrix Chatter posts such as `>>>>>[Meet at dusk.]<<<<< -- Fox`. Choose **Create private Shadowland handout**. Only you and GMs can read the new Journal. This action creates no map Note or chat message. Printed blocks and Matrix Chatter each have a 32,768-character limit.

## Swords & Wizardry · vonkow 4.4.2

Paste a named encounter up to 32,768 characters long. Include HD, AC and at least two of attack, movement, save and CL/XP. Paired AC such as `6 [13]` gives both conventions. A single AC follows the world setting. The default action creates one NPC. On a suitable non-hex map, a separate group action can place 2–24 independent, unlinked Tokens for one backing NPC. Supply one HP value per creature or approve the indicated rolls. If placement fails partway through, inspect the scene before adding more.

For treasure, focus **Create Item** or the unidentified treasure paste area in an editable character or NPC’s Equipment tab. Paste a `Magic Item: Name` or `Treasure: Name` line and its description, up to 16,384 characters total. **Keep your own private copy.** The unidentified Item stores neither the secret name nor its lore, even in the GM description.

## LANCER · COMP/CON review

LANCER 3.1.3 declares Foundry 13 as its maximum. A compatible Foundry 14 build is needed for live use. The adapter recognizes COMP/CON v2 and v3 pilot JSON, including **Save Pilot** exports. Use Actors or the focused RM-4 review area on an editable pilot’s Cloud tab for JSON text or a file. Check linked mechs, skill and talent IDs and required Core and LCP packs. This review makes no document changes. Sync manually in RM-4, which can replace the pilot’s Items.
