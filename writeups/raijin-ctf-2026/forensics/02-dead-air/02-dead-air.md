# 02. Dead Air (Forensics)

**Event:** Raijin CTF 2026 | **Category:** Forensics | **Points:** 200 | **Date solved:** 2026-12-03

> **Workflow & AI Assistance:** I ran the network traffic triage, file carving, password cracking, and decoy verification myself in Kali Linux, and used AI as a pair-hacking assistant for **automation, Python signal-processing script writing, and deep analysis** (building the Robot 36 SSTV FM demodulator in SciPy, Morse timing analysis, and automating the full end-to-end solver pipeline).

---

### Plain-English Summary

This challenge was a multi-layered digital Russian nesting doll hidden inside a simulated corporate network capture — complete with **three fake decoy flags** planted to throw hasty analysts off the trail.

- **The Puzzle:** We were handed `September_29_2087.pcap`, a network recording containing over 12,000 packets of automated corporate chatter.
- **The Discovery:** Out of 1,000 routine tiny text logs, **one single upload stood out**: a 4.3 MB image sent to `/comm_dat_human_traffic`. Tucked quietly behind the official end of that image file was a password-protected ZIP archive.
- **How I Solved It:** Cracking the weak ZIP password (`snowyriver`) unlocked a 37-second stereo MP3 audio track. Splitting the **left and right headphones** into visual sound graphs revealed two hidden transmissions playing at once:
  1. The **Right ear** beeped **Morse code** spelling out a two-character hex key (`D9`).
  2. The **Left ear** played **Slow-Scan Television (SSTV)** — an old ham-radio technique that encodes a picture as audio tones. Turning those tones back into an image revealed a crisp **QR code**.
  3. Scanning the QR code and decrypting its text with the `0xD9` Morse key produced the real flag.

---

### Challenge Description

```text
Dead Air
200

The night Mayumi disappeared, Raijin's night operator kept one packet capture.
His shift report dismissed the traffic as noise.

By morning he'd crossed out that word. In the margin, in smaller handwriting,
he'd written I'd know her anywhere.
```

Given file: `September_29_2087.pcap` (a network packet capture).

---

### Reconnaissance

I started with `file` and `tshark` protocol hierarchy statistics to see what kinds of network traffic were inside the capture:

```bash
file September_29_2087.pcap && tshark -r September_29_2087.pcap -q -z io,phs
```

```text
September_29_2087.pcap: pcap capture file, microsecond ts (little-endian) - version 2.4 (Linux cooked v2, capture length 262144)

sll                                      frames:12262 bytes:5664625
  ip                                     frames:12262 bytes:5664625
    tcp                                  frames:12262 bytes:5664625
      http                               frames:2002 bytes:422608
        json                             frames:1000 bytes:184883
          tcp.segments                   frames:1000 bytes:184883
        png                              frames:1 bytes:64552
          _ws.malformed                  frames:1 bytes:64552
      tls                                frames:56 bytes:108127
```

Two clues jumped out immediately: almost everything was routine HTTP JSON telemetry, except for **one PNG image** that Wireshark flagged as malformed (`_ws.malformed`). Counting every HTTP web endpoint confirmed the exact outlier:

```bash
tshark -r September_29_2087.pcap -Y "http.request" -T fields -e http.request.method -e http.host -e http.request.uri | sort | uniq -c | sort -rn
```

```text
    148 POST    hashimoto.corp.jp       /comm_dat_camera_traffic
    144 POST    hashimoto.corp.jp       /comm_dat_freight_traffic
    128 POST    hashimoto.corp.jp       /comm_dat_badging_traffic
    124 POST    hashimoto.corp.jp       /comm_dat_dispatch_traffic
    120 POST    hashimoto.corp.jp       /comm_dat_transit_traffic
    120 POST    hashimoto.corp.jp       /comm_dat_relay_traffic
    112 POST    hashimoto.corp.jp       /comm_dat_archive_traffic
    104 POST    hashimoto.corp.jp       /comm_dat_switchboard_traffic
      1 POST    hashimoto.corp.jp       /comm_dat_human_traffic
```

That single `POST /comm_dat_human_traffic` carried a 4.3 MB `image/png` upload — completely out of place among ~180-byte automated JSON logs.

---

### Investigation

**1. Extract `human.png` and carve the hidden ZIP archive.** Every valid PNG image ends with a special 4-byte marker called `IEND` followed by a 4-byte checksum. Any extra data glued *after* `IEND` is ignored by normal image viewers, making it a classic place to hide files. Exporting the uploaded image and inspecting it with `exiftool` caught that exact warning:

```bash
tshark -r September_29_2087.pcap -Y 'http.request.uri == "/comm_dat_human_traffic"' -T fields -e http.file_data | xxd -r -p > human.png
exiftool human.png | grep -E "File Size|Image Size|Warning"
```

```text
File Size                       : 4.3 MB
Warning                         : [minor] Trailer data after PNG IEND chunk
Image Size                      : 1254x1254
```

Slicing off everything after `IEND` (+ 8 bytes) produced `trailer.bin` — an AES-encrypted ZIP archive containing two files: an MP3 audio track and a JPEG photo:

```bash
python3 -c '
d = open("human.png", "rb").read()
idx = d.index(b"IEND") + 8
open("trailer.bin", "wb").write(d[idx:])
print("PNG ends:", idx, "Trailer:", len(d) - idx)
' && binwalk trailer.bin
```

```text
PNG ends: 3802376 Trailer: 497685

DECIMAL       HEXADECIMAL     DESCRIPTION
--------------------------------------------------------------------------------
0             0x0             Zip archive data, at least v2.0 to extract, name: 0CC90E29F8F92491147488B2760D1CA6/
63            0x3F            Zip archive data, encrypted compressed size: 357918, uncompressed size: 599808, name: 0CC90E29F8F92491147488B2760D1CA6/8085528199802465af5d223976f463c7fa1f93c1cebf0b59dc38f7c1e00bda1b.mp3
358123        0x576EB         Zip archive data, encrypted compressed size: 138999, uncompressed size: 141644, name: 0CC90E29F8F92491147488B2760D1CA6/tokyo_nights.jpg
```

**2. Crack the AES-128 ZIP password.** After verifying no password was hidden in the PCAP's JSON logs, HTTP headers, TLS hostnames, or `human.png` metadata, I extracted the archive's password hash with `zip2john` and tested it against the standard `rockyou.txt` wordlist using John the Ripper (`john`). It cracked in 7 seconds:

```bash
zip2john trailer.bin > zip.hash
john --wordlist=/usr/share/wordlists/rockyou.txt zip.hash
```

```text
snowyriver       (trailer.bin/0CC90E29F8F92491147488B2760D1CA6/tokyo_nights.jpg)
snowyriver       (trailer.bin/0CC90E29F8F92491147488B2760D1CA6/8085528199802465af5d223976f463c7fa1f93c1cebf0b59dc38f7c1e00bda1b.mp3)
```

**3. Inspect the extracted files and plot a stereo spectrogram.** Extracting `trailer.bin` with `7z x -psnowyriver trailer.bin` unpacked `tokyo_nights.jpg` (whose metadata description held a fake decoy flag) and a 37.49-second stereo MP3. Converting the MP3 to uncompressed audio (`mpg123 -w audio.wav *.mp3`) and plotting a **spectrogram** (a visual heat-map showing sound pitch over time) for Left and Right channels separately exposed two completely independent signals:

![Stereo spectrogram of audio.wav showing Left-channel SSTV scanlines and Right-channel Morse code bursts](img/spec.jpg)

- **Left channel (`0–37.5s`):** Continuous `1500–2300 Hz` frequency-modulated scanlines preceded by a `1900 Hz` / `1200 Hz` calibration header — **SSTV (Slow-Scan Television)**, a radio protocol that transmits images as sound.
- **Right channel (`12–27.5s`):** Clean `~550 Hz` short and long tone bursts separated by silence — **Morse code**.

**4. Decode the Right-channel Morse key.** Measuring the loudness bursts in 10-millisecond windows showed clean `0.06s` dots and `0.18s` dashes at `~550 Hz`, repeating the same three characters five times in a row:

```text
-..  ----.  --..--   ->   D9,   (repeated 5x: "D9, D9, D9, D9, D9,")
```

That gave a single-byte hexadecimal decryption key: **`0xD9`**.

**5. Demodulate the Left-channel SSTV audio into an image.** Every SSTV recording starts with a brief 10-bit digital header (the **VIS code**) that tells the receiver which picture format to use. Reading the header tones between `1.11s` and `1.41s` (`1300 Hz` = 0, `1100 Hz` = 1) identified **VIS code `8` = Robot 36 Color** (`320 × 240` pixels, `150 ms` per horizontal line, with a `1200 Hz` sync pulse at the start of every line). Using Python and `scipy.signal.hilbert` to track the instantaneous audio frequency and paint each pixel produced `sstv.png` — a sharp, scannable QR code:

![Decoded Robot 36 SSTV image revealing a QR code](img/sstv.jpg)

**6. Scan the QR code and decrypt its payload.** Scanning `sstv.png` with `zbarimg` returned 216 ASCII characters arranged in 72 three-character groups, all starting with `>`:

```bash
zbarimg -q sstv.png
```

```text
QR-Code:>hB>hS>hK>hJ>hK>hN>k]>hw>ie>hr>i`>hu>id>id>ib>h[>hX>hv>hu>ic>hu>ic>id>h[>hs>hv>hr>hv>id>hu>hX>h[>h[>if>hv>hr>h[>ib>id>ib>hY>hs>hw>id>ic>hw>id>if>id>h[>hr>h[>ie>id>hu>hs>id>h[>ig>h[>h[>ic>hr>hY>hX>ig>ib>hr>hX>ig>ig>k_
```

Notice groups 3 and 5 are both `>hK` — matching the two repeated `I` letters in `RAIJIN{`. XORing the raw QR bytes with the Right-channel Morse key `0xD9` turned each 3-byte group into a valid **3-byte UTF-8** Unicode character. Checking those characters against the known prefix `RAIJIN{` showed every single character was simply shifted up by the exact same constant offset (`31753`, or `0x7c09`):

```bash
zbarimg --raw -q sstv.png | tr -d '\n' | python3 -c '
import sys
raw = sys.stdin.buffer.read()
u = bytes(b ^ 0xd9 for b in raw).decode("utf-8")
print("Offsets from RAIJIN{:", [ord(u[i]) - ord("RAIJIN{"[i]) for i in range(7)])
off = ord(u[0]) - ord("R")
print("Decoded:", "".join(chr(ord(c) - off) for c in u))
'
```

```text
Offsets from RAIJIN{: [31753, 31753, 31753, 31753, 31753, 31753, 31753]
Decoded: RAIJIN{<redacted>}
```

Fitting the challenge title *Dead Air*, the 64-character hex string inside the flag is the **SHA-256 fingerprint of an empty string (`""`)** — literally "nothing."

---

### Pivots & Dead Ends

- **Tried:** Scanning the 1,000 JSON logs for unusual fields → **Result:** Found two extra `operator_note` entries (`RAIJIN{Mayumi-dead-body}` in Frame 666 and `RAIJIN{mayumi_survives}` in Frame 7364) → **Why it failed:** Both were fake decoy flags and neither unlocked `trailer.bin` → **Pivot to:** Treating the JSON logs as background noise and focusing on `human.png` + `trailer.bin`.
- **Tried:** Hunting for the ZIP password hidden inside `human.png` (visual check, PNG chunks, `zsteg`), HTTP headers, TLS handshakes, and trying to crack the MD5 folder name `0CC90E29F8F92491147488B2760D1CA6` → **Result:** Nothing hidden there → **Why it failed:** The archive simply used a weak dictionary password rather than an embedded clue → **Pivot to:** `zip2john` + `john` with `rockyou.txt`, cracking `snowyriver` in 7 seconds.
- **Tried:** Submitting `RAIJIN{You_f0und_m3}` from `tokyo_nights.jpg`'s EXIF description and running `steghide` on it → **Result:** Rejected (decoy #3), and `steghide` found no hidden payload → **Why it failed:** `tokyo_nights.jpg` was bait placed next to the real stereo MP3 → **Pivot to:** Plotting separate Left/Right spectrograms of the audio file.

---

### Solver Script

See [`solve.py`](solve.py). Automates the entire recovery chain from `September_29_2087.pcap`: carves `human.png` and `trailer.bin`, extracts and decodes the MP3, demodulates the Robot 36 SSTV image using `scipy.signal.hilbert`, scans the QR code with `zbarimg`, and applies the `0xD9` XOR + `0x7c09` Unicode shift.

---

### Flag

`RAIJIN{e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855}`

---

### Tools Used

- `tshark` — protocol summary, HTTP endpoint triage, JSON inspection, and exporting `human.png`
- `exiftool` / `binwalk` / `zsteg` — catching trailing data after PNG `IEND`, inspecting the encrypted ZIP, and spotting the EXIF decoy
- `zip2john` / `john` / `7z` — cracking the WinZip AES-128 archive (`snowyriver`) and extracting its files
- `mpg123` + `python3` (`numpy`, `scipy`, `matplotlib`) — MP3 decoding, stereo spectrogram plotting, Morse analysis, Robot 36 SSTV demodulation, and UTF-8/`0xD9` decryption
- `zbarimg` — scanning the QR payload from the decoded SSTV picture

---

### Key Takeaways

- **Always plot stereo channels separately:** Merging stereo audio to mono can completely drown a quiet Morse tone underneath a loud full-band SSTV signal. Splitting Left and Right immediately revealed both halves of the puzzle (encrypted QR on Left, `0xD9` key on Right).
- **Stay disciplined around decoys:** Three separate `RAIJIN{...}` decoys were planted across JSON logs and EXIF metadata. Whenever a high-effort artifact (like a custom 37-second stereo MP3) hasn't been used yet, earlier easy flags are almost always bait.
- **3-byte repeating prefixes signal XORed UTF-8:** Seeing 3-byte chunks that all begin with the same byte (`>`) and stay inside narrow ranges is a telltale fingerprint of 3-byte UTF-8 characters scrambled with a single-byte XOR key.
- **SOC / Detection Angle:** Data exfiltration hiding inside noisy telemetry (`POST /comm_dat_*_traffic`) stands out through **endpoint rarity** (`1` request to `/comm_dat_human_traffic` vs. `100+` to automated endpoints), **size and content-type anomalies** (`4.3 MB` PNG vs. ~180-byte JSON logs), and **polyglot file structure** (an archive appended past a PNG's `IEND` boundary). Network detection rules alerting on rare outbound URIs, upload size spikes, or trailing archive signatures catch this pattern immediately.

---

### Plain-English Glossary

| Term | What it means |
|---|---|
| **File carving** | Slicing a hidden file out of the middle or end of another file using its structural start/end markers (like PNG's `IEND`). |
| **Spectrogram** | A visual graph of audio where time runs left-to-right, pitch runs bottom-to-top, and brightness shows loudness — letting you "see" hidden signals. |
| **SSTV (Slow-Scan TV)** | An amateur radio technique that converts a still picture into audible tones, scanning line-by-line like an old fax machine. |
| **Wordlist attack (`john`)** | Testing millions of common human passwords from a dictionary file (`rockyou.txt`) against an extracted password hash offline. |
| **EXIF metadata** | Hidden text tags stored inside photos (camera model, date, or custom comments). |
| **SHA-256** | A one-way cryptographic fingerprint that turns any input — even an empty string `""` — into a unique 64-character hex code. |
