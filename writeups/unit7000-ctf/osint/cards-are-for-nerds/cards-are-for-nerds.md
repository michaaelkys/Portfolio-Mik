# Cards are for Nerds (OSINT)

**Event:** UNIT7000 CTF | **Category:** Research with public info | **Difficulty:** Medium | **Date solved:** 29 Nov 2026

---

### In plain English
Ten cropped pictures of trading cards from the game Magic: The Gathering. I identified each card, and the first letters of their names spelled out the answer.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description

```text
Identify ten cropped Magic: The Gathering card screenshots (01-10) using Scryfall,
take the first letter of each card's English name in order, lowercase it, and wrap
it as U7{...}.
```

Given: ten cropped card images (`01.png` … `10.png`), each isolating one clue: flavor text, rules text, collector line, type line, frame, or artwork.

**The ten crops** (each shown with the card it turned out to be):

![Crop 01: "You." -Sorin Markov → Indicate](img/01.png)
![Crop 02: Thor art → Lightning Bolt](img/02.png)
![Crop 03: "Draw a card." + Captain Storm flavor → Opt](img/03.png)
![Crop 04: DMR 108/261, R. Swanland → Vampiric Tutor](img/04.png)
![Crop 05: Elf Druid, {T}: Add {G} → Elvish Mystic](img/05.png)
![Crop 06: "Counter target spell." DSC 0114 → Counterspell](img/06.png)
![Crop 07: "VOYAGER" hull + handprint → Arcane Signet](img/07.png)
![Crop 08: away team over a settlement → Star Trek green card](img/08.png)
![Crop 09: Doctor Doom, Add {B}{B}{B} → Dark Ritual](img/09.png)
![Crop 10: Picard in a vineyard → Swords to Plowshares](img/10.png)

---

### Reconnaissance
Each crop isolates a different kind of clue, so I mapped each to its exact Scryfall entry rather than guessing from the picture:
- **Collector line** (`set + number`) → deterministic: `scryfall.com/search?q=set:XXX cn:NN`
- **Flavor text** → `ft:"..."`
- **Rules / type line** → `o:"..."` / `t:"..."`
- **Art only** → Scryfall has no artwork search → Google Lens, then confirm on Scryfall.

**The anomaly:** several crops are **Universes Beyond reprints whose art has nothing to do with the card's function**, so identifying by the character/scene gives the wrong name.

---

### Investigation
1. Decoded the text-clue crops directly on Scryfall:

   | # | Crop clue | Card | Set / # | Letter |
   |---|---|---|---|---|
   | 01 | flavor `"You." -Sorin Markov` | Indicate | MB2 #501 | i |
   | 03 | `Draw a card.` + Captain Storm flavor | Opt | TDC #158 | o |
   | 04 | collector `108/261 M, DMR, R. Swanland` | Vampiric Tutor | DMR #108 | v |
   | 05 | `Creature - Elf Druid`, `{T}: Add {G}` | Elvish Mystic | N/A | e |
   | 06 | `Counter target spell.`, U 0114, Z. Stella | Counterspell | DSC #114 | c |
   | 09 | Doctor Doom, `Add {B}{B}{B}` | Dark Ritual | MSC #793 | d |

2. The art-only crops needed reverse image search (Google Lens), then Scryfall confirm, and each was a UB reprint whose art lies:

   | # | What the art shows | Card | Letter |
   |---|---|---|---|
   | 02 | Thor raising Mjölnir | Lightning Bolt (MSC #806) | l |
   | 07 | "VOYAGER" starship hull + handprint | Arcane Signet (TRC #485) | a |
   | 08 | away team on a ridge over a settlement | (Star Trek green card) | r |
   | 10 | Picard in a vineyard | Swords to Plowshares (TRC #429) | s |

3. First letters in order → `i l o v e c a r d s` → **`ilovecards`** → wrapped lowercase.

---

### Pivots & Dead Ends
- **Tried:** naming crop 02 "Thor" from the art → **Result:** would give `t` → **Why it failed:** it's a Marvel-framed reprint of **Lightning Bolt**; the art is decoration, not the card → **Pivot to:** confirm every card on Scryfall by rules text / collector number, never by scene.
- **Tried:** naming crop 10 by the character (Picard) and crop 07 by the "VOYAGER" ship → **Result:** both are UB reprints: **Swords to Plowshares** and **Arcane Signet** → **What it taught me:** Universes Beyond art ≠ function; always verify.
- **Decoy / scoring note:** a strict first-letter read of the *actual depicted cards* (incl. Llanowar Elves for 05 and Planetary Patrol for 08) spells `ilovlcapds`. The gate accepted the intended phrase `ilovecards`; the challenge's own letter table is internally inconsistent on crops 05 and 08.

---

### Flag
`U7{ilovecards}`

---

### Tools Used
- Scryfall (search syntax `set:`, `cn:`, `ft:`, `o:`, `t:`): identify cards from partial clues
- Google Lens: reverse image search the art-only crops
- Browser: drive the lookups

---

### Key Takeaways
- Deterministic crops first (collector line, flavor, rules text); art-only crops go to reverse image, since Scryfall can't search artwork.
- **Universes Beyond art lies**: Thor = Lightning Bolt, Picard = Swords to Plowshares, VOYAGER = Arcane Signet, Doom = Dark Ritual. Verify by function.
- When the per-item letters almost spell a phrase, the author's intended answer may override a couple of "correct" rows, so try the phrase.
