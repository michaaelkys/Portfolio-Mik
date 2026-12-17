# 01. Last Shift at the Chrome Shrine (Forensics)

**Event:** Raijin CTF 2026 | **Category:** Forensics | **Points:** 200 | **Date solved:** 2026-12-03

> **Workflow & AI Assistance:** I ran the packet triage and investigative steps myself in Kali Linux, and used AI as a pair-hacking assistant for **automation, Python script writing, and deep statistical analysis** (keystroke frequency profiling, byte autocorrelation, and testing all 24 bit-order permutations).

---

### Plain-English Summary

Imagine recording every keystroke typed on a USB keyboard during a late-night shift, expecting to read normal English sentences — except the person never types normal words. Instead, they press **combinations of only five keys at once** (`Space`, `S`, `D`, `F`, `J`), like playing chords on a piano or using a courtroom stenographer's machine.

- **The Puzzle:** We were given `cap_log.pcap` — a raw recording of USB keyboard traffic — and asked what secret message a robot ("Unit 09") left behind.
- **The Discovery:** `Space` was held down in every single chord as a marker so blank chords weren't mistaken for releasing the keys. The other four keys (`S`, `D`, `F`, `J`) acted like four on/off light switches — **4 bits of binary data per press**.
- **How I Solved It:** Converting those key chords into numbers exposed a hidden pattern where each letter was scrambled against the previous letter (a running **XOR** cipher). Unscrambling the stream revealed a 4-stanza poem. Reading the **first letter of every line** spelled out the flag: `RAIJIN{bots_do_dream}`.

---

### Challenge Description

```text
Last Shift at the Chrome Shrine
200

At 03:17, the freight bots of Raijin Ward knelt in their charging racks
beneath the maglev. Unit 09 signed out of Citrix. In the booth above it,
the keys on a battered Razer kept clicking. Several would sink together,
hold for a beat, then rise. Motori knew the rhythm. Her mother used to
take court transcripts that way.

By dawn, Unit 09 was back on the line with a fresh memory image. Motori
found a strip of thermal paper curling out of its receipt printer. If I
ask you tomorrow what I dreamed, read it back to me.

What did Unit 09 leave in the keyboard capture?

Make the spaces underscore and dont forget to add {} and this is case insensitive
```

Given file: `cap_log.pcap` (a **PCAP** — a raw recording of USB keyboard traffic).

---

### Reconnaissance

I started by summarizing what kinds of traffic were inside the capture file using `file` and `tshark` (the command-line counterpart to Wireshark):

```bash
file cap_log.pcap && tshark -r cap_log.pcap -q -z io,phs
```

```text
usb                                      frames:9682 bytes:300162
  text                                   frames:2 bytes:82
  usb.capdata                            frames:4840 bytes:169400
```

Inspecting the USB device details and the first 10 keyboard data frames (`usb.capdata`) showed a single Razer keyboard (`idVendor: 0x1532`, `idProduct: 0xfffe`) sending standard 8-byte keyboard reports from endpoint `1.4.1`. Every key-down chord alternated cleanly with an all-zero key-release frame:

```bash
tshark -r cap_log.pcap -Y "usb.capdata" -T fields -e usb.src -e usb.data_len -e usb.capdata | head -n 10
```

```text
1.4.1   8       00002c1607090d00
1.4.1   8       0000000000000000
1.4.1   8       00002c1607090000
1.4.1   8       0000000000000000
1.4.1   8       00002c1609000000
1.4.1   8       0000000000000000
1.4.1   8       00002c0700000000
1.4.1   8       0000000000000000
1.4.1   8       00002c160d000000
1.4.1   8       0000000000000000
```

Counting every key pressed across the entire capture revealed the core anomaly:

```text
Sources: {'1.4.1': 4840}
Non-empty reports: 2420
Modifiers: {'0x0': 2420}
Keycodes: {'0x7': 1192, '0x9': 1181, '0xd': 1227, '0x16': 1205, '0x2c': 2420}
```

Out of an entire keyboard, only **5 keys** ever appear:
- `0x2c` (`Space`) is pressed in **all 2,420 / 2,420** chords.
- `0x16` (`s`), `0x07` (`d`), `0x09` (`f`), and `0x0d` (`j`) each appear in almost exactly 50% of chords.
- All 16 possible combinations of `(s, d, f, j)` occur evenly (137–177 times each), and all packet timestamps are `0.0` seconds apart.

**Why `Space` is always pressed:** In USB keyboard data, releasing all keys sends `0000000000000000`. By holding `Space` as a constant anchor key, a `0000` data value (just `Space` pressed) stays distinct from a key-release frame. That leaves **2,420 four-bit values ("nibbles") = 1,210 bytes**.

---

### Investigation

**1. Pack the chords into bytes and check for repeating patterns.** Treating `(s=8, d=4, f=2, j=1)` as 4 binary bits per chord and running byte-level autocorrelation (comparing the data against shifted copies of itself) exposed a strong repeating pattern every 4 bytes:

```text
First 40 nibbles: fea496ccffa598c2d882bce6df85356fd18b3d67
Top byte lags (matches, lag): [(60, 4), (32, 20), (26, 40), (22, 56), (22, 48), ...]
```

**2. Spot the constant `0x5a` pairing.** Printing the bytes in rows showed that almost every pair of bytes was locked together by the same XOR difference (`0x5a` — meaning `odd_byte = even_byte ^ 0x5a`, e.g., `0xd1 ^ 0x8b = 0x5a`, `0xfe ^ 0xa4 = 0x5a`):

```text
Pairs with byte[2i]^byte[2i+1]==0x5a: 604 / 605
Mismatch at pair 25 (byte 50): 78 ^ 62 = 1a
```

Every second byte was just a redundant mirrored copy of the previous byte (except pair 25, which had a single-bit glitch: `0x1a ^ 0x5a = 0x40`). Keeping only the even bytes (`ev = data[0::2]`) cut the data in half to **605 bytes**.

**3. Inspect the individual bit patterns of `ev`.** Counting how often each of the 8 bits in a byte was set to `1` across all 605 bytes exposed two huge structural clues:

```text
Bit-1 counts in ev (605 bytes), MSB..LSB: [300, 309, 288, 605, 302, 293, 301, 311]
```

- **Bit 4 (`0x10`)** was `1` in all 605 out of 605 bytes.
- **Bit 6 (`0x40`)** strictly alternated `1, 0, 1, 0, 1, 0...` for stretches of 30–45 characters (about the width of a thermal receipt line), breaking its rhythm only at specific indices (`25, 38, 79, 112, 149, 170, 178, 210, 245, ...`).

**4. Inspect where the `bit 6` rhythm breaks.** Looking at the raw bytes around every rhythm break revealed the exact cipher:

```text
idx  38 (b6=0): ctx: 7c 3c 39 11 f3   -> 7c ^ 3c = 0x40, 3c ^ 39 = 0x05
idx  79 (b6=1): ctx: 16 56 53 7a 18   -> 16 ^ 56 = 0x40, 56 ^ 53 = 0x05
idx 112 (b6=0): ctx: f9 b9 bc 99 73   -> f9 ^ b9 = 0x40, b9 ^ bc = 0x05
idx 149 (b6=1): ctx: 9e de db f2 1e   -> 9e ^ de = 0x40, de ^ db = 0x05
```

Even though the raw bytes looked totally different at every break, XORing adjacent bytes produced the **exact same two values every time** (`0x40`, then `0x05`). That is the fingerprint of **differential XOR** (`ev[i] = ev[i-1] ^ plaintext[i]`) — where each encoded byte is mixed with the previous byte:
- Every standard English letter flips bit 6 on every step (creating the `101010...` clockbeat).
- Spaces and line breaks do *not* flip bit 6, breaking the alternation.
- Under the reversed `(s, d, f, j)` bit order, `0x05` (`0000 0101`) flips to `0x0a` (a line break, `\n`), and `0x40` flips to `0x20` (a space).

**5. Test all 24 `(s, d, f, j)` bit-orderings automatically.** Because there are only `4! = 24` ways to assign the 4 keys to 4 binary bit positions, a short Python script tested every ordering in under a second:

```bash
tshark -r cap_log.pcap -Y "usb.capdata" -T fields -e usb.capdata | python3 -c '
import sys, itertools
chords = []
for line in sys.stdin:
    b = bytes.fromhex(line.strip())
    if any(b):
        ks = set(b[2:])
        chords.append((0x16 in ks, 0x07 in ks, 0x09 in ks, 0x0d in ks))

for p in itertools.permutations(range(4)):
    ns = [((c[p[0]]<<3)|(c[p[1]]<<2)|(c[p[2]]<<1)|c[p[3]]) for c in chords]
    d = bytes((ns[i]<<4)|ns[i+1] for i in range(0, len(ns), 2))
    ev = d[0::2]
    diff = bytes(ev[i] ^ ev[i-1] for i in range(1, len(ev)))
    if sum(32 <= b <= 126 or b in (9, 10, 13) for b in diff) > 595:
        print(f"HIT! perm={p}")
        print(diff.decode("latin1"))
'
```

`perm=(3, 2, 1, 0)` (LSB-first: `s=1, d=2, f=4, j=8`, where `0x5a` reverses to `0xa5` and `ev[0] ^ 0xa5 = 'R'`) decoded the entire 4-stanza poem (with that 1-bit glitch at pair 25 flipping a lowercase `s` into uppercase `S` in `trainS`):

```text
Rain blurs the last trainS windows.
At the crossing, a street-cleaning bot
Idles with its brushes raised.
Just under one wheel, a paper boat
Is taking on water. A girl
Nudges it free with her boot.

By dawn the gutters have dried.
Off duty, the bot folds in its brushes.
The little boat comes back to it,
Still afloat, the girl aboard.

Downriver, she cups her hands.
Over the hum of its fan, it hears her.

Do you want to come along?
Rusty brushes dip like oars.
Even the moon gets a little wet,
And the girl laughs hard enough to rock it.
Morning can wait one more bend.
```

**6. Read the acrostic.** Taking the **first letter of each line**, grouped by stanza, spells out the four words hinted at by *"If I ask you tomorrow what I dreamed, read it back to me"*:
- **R-A-I-J-I-N** (`Rain / At / Idles / Just / Is / Nudges`)
- **B-O-T-S** (`By / Off / The / Still`)
- **D-O** (`Downriver / Over`)
- **D-R-E-A-M** (`Do / Rusty / Even / And / Morning`)

Replacing spaces with underscores and wrapping the body in braces gives the flag.

---

### Pivots & Dead Ends

- **Tried:** Treating the chorded keystrokes as courtroom stenography (Plover) or a Morse-like timing channel ("hold for a beat") → **Result:** Only 5 keys appeared, all 16 combinations of `(s, d, f, j)` occurred uniformly, and every packet had a `0.0`s timing gap → **Why it failed:** The "court transcripts" clue only hinted at pressing keys simultaneously, not a full 22-key steno keyboard → **Pivot to:** Treating each chord as a 4-bit binary number with `Space` as the presence anchor.
- **Tried:** Scanning all 24 `(s, d, f, j)` bit-orderings (plus bit inversion and nibble swap) for standard file signatures (`PNG`, `JPEG`, `ZIP`, `GZIP`, etc.) → **Result:** No file headers found → **Why it failed:** The payload was paired, differentially XOR-encoded text rather than a binary file → **Pivot to:** Byte-level autocorrelation and column statistics.
- **Tried:** Cracking the 605-byte `ev` stream with standard 1-byte and 2-byte repeating XOR keys → **Result:** Garbled output with repeated double/triple letters (`@@@`, `SSS`) right before each bit-6 break → **Why it failed:** A repeating key cannot reverse a running/differential XOR (`ev[i] = ev[i-1] ^ p[i]`) → **Pivot to:** Inspecting raw bytes around each bit-6 break, which immediately revealed the constant adjacent XOR (`0x40`, `0x05`).

---

### Solver Script

See [`solve.py`](solve.py). Uses `tshark` and the Python standard library to extract the LSB-first 4-bit chords, unwrap the `0xa5` byte pairing and differential XOR, print the decoded poem, and assemble the acrostic flag automatically.

---

### Flag

`RAIJIN{bots_do_dream}`

---

### Tools Used

- `file` — quick file-type identification
- `tshark` — USB protocol breakdown, device descriptor inspection, and `usb.capdata` extraction
- `python3` — keystroke frequency profiling, autocorrelation, 24-permutation search, and differential XOR decoding

---

### Key Takeaways

- **Anchor keys in keyboard covert channels:** When hiding raw bits inside simultaneous keypresses, one constant key (`Space` in 100% of chords) is required so an all-zero data value (`0000`) isn't discarded as a key-release frame.
- **Alternating bit-6 is a differential-XOR tell:** In differential XOR over English text, letters constantly flip bit 6 (`101010...`), while spaces and newlines leave it unchanged. Always check `b[i] ^ b[i-1]` when a single bit alternates like a metronome.
- **Look at the shape of decoded text:** When a forensic solve produces a poem without a literal `RAIJIN{...}`, check acrostics (first letters of lines and stanzas) and re-read formatting clues in the prompt.
- **SOC / Detection Angle:** Real-world USB covert exfiltration or BadUSB keystroke-injection attacks leave unmistakable endpoint telemetry: unusual USB Vendor/Product ID pairs (here Razer VID `0x1532` with unknown PID `0xfffe`), zero-jitter inter-keystroke timing (`0.0`s gaps), and humanly impossible multi-key chords. Endpoint Detection & Response (EDR) USB policies and keystroke-dynamics alerts catch this behavior quickly.

---

### Plain-English Glossary

| Term | What it means |
|---|---|
| **PCAP** | A recording of raw digital traffic (network packets or USB messages) captured off a wire. |
| **USB HID** | *Human Interface Device* — the standard protocol keyboards and mice use to send keypresses to a computer. |
| **Nibble** | Half of a byte (4 binary bits, holding values `0` through `15`). Two nibbles make one byte. |
| **XOR (`^`)** | A reversible bit-by-bit operation widely used in puzzles and encryption: applying the same key twice brings back the original value. |
| **Differential XOR** | A chain where each byte is XORed with the previous encoded byte instead of a fixed password. |
| **Acrostic** | A hidden message formed by reading the first letter of each line in a poem or passage. |
