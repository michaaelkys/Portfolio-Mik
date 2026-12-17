# HEXtravaganza (Forensics)

**Event:** UNIT7000 CTF | **Category:** Investigating evidence | **Difficulty:** Easy | **Date solved:** 29 Nov 2026

---

### In plain English
A zip file claimed to be password-protected even though no password had ever been set. One switch inside the file wrongly said it was locked. Switching it off opened the file with no password at all.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description
> I zipped a file yesterday, but today there's a password locking me out, and I don't remember setting one. The README opens fine, I don't know what the problem is.

```text
Flag.zip: Flag.txt (shows as password-protected) + readme.txt (opens fine)
```

---

### Reconnaissance
`readme.txt` extracted without a password, so I started there. The archive marks `Flag.txt` as encrypted even though no password was ever set. That mismatch is the whole challenge. I looked at the raw header with a hex editor:

```bash
xxd Flag.zip | head -n 2
# 00000000: 504b 0304 1400 0900 0800 ...
#                        ^^^^ general-purpose bit flag = 0x0009
```

`0x09` = bit 3 (data descriptor) **+ bit 0 (encrypted)**. That bit 0 is the only thing claiming the file is locked, and it appears **twice** because the flag is stored in both the local file header and the central directory.

---

### Investigation
1. Decoded the README's clues.
   - Clue 1 was Base64:
     ```text
     Maybe the password is the friends we made along the way?
     ```
   - Clue 2 was Base64, then ROT13:
     ```text
     My favorite number is 08, but why does my ZIP hex have two 09's?
     ```
2. Clue 2 is the real instruction: `08` is the normal value (DEFLATE / data-descriptor), but the bit flag reads `09` in two places because bit 0 (encryption) was set. Clear it and the "password" disappears.

---

### Exploitation
1. Opened the ZIP in a hex editor and found the two `09` values: the general-purpose bit flag in the local file header (offset `0x06`) and in the central directory (offset `0x16C`).
2. Changed both `09` → `08`, clearing the encryption bit.
3. Saved and reopened: no password prompt. Extracted `Flag.txt` and read the flag.

Automated version (finds and clears both automatically) in `hextravaganza/solve.py`.

---

### Pivots & Dead Ends
- **Tried:** taking clue 1 literally ("the friends we made along the way" as the password) → **Result:** nothing opened → **Why it failed:** it's a troll hint; there is no real password → **Pivot to:** clue 2.
- **Tried:** cracking it as a real password: `zip2john Flag.zip > hash && john --wordlist=rockyou.txt hash` → **Result:** John ran through all of rockyou and cracked nothing → **What it taught me:** you can't crack a password that was never set; the encryption flag is fake → **Pivot to:** editing the header bytes.
- **Tried:** `zip -FF Flag.zip --out fixed.zip` to "repair" the archive → **Result:** it salvaged `readme.txt` but `Flag.txt` still prompted for a password → **Why:** `-FF` rebuilds structure, it doesn't touch the encryption bit → **Pivot to:** clearing bit 0 by hand in both headers.

---

### Solver Script
`hextravaganza/solve.py`:
```python
# Clear bit 0 (0x01) of the general-purpose flag in every local file header (+6)
# and central directory header (+8). Then: unzip clean.zip
d = bytearray(open("Flag.zip", "rb").read())
i = 0
while i < len(d) - 4:
    if   d[i:i+4] == b"PK\x03\x04": d[i+6] &= ~0x01   # local file header GP flag
    elif d[i:i+4] == b"PK\x01\x02": d[i+8] &= ~0x01   # central directory GP flag
    i += 1
open("clean.zip", "wb").write(d)
```

---

### Flag
`U7{f4k3_3ncrypt10n_1s_n0t_r34l}`

---

### Tools Used
- Base64 decoder: clue 1, and first stage of clue 2
- ROT13 decoder: second stage of clue 2
- Hex editor (`xxd` / `hexedit`): find and clear the encryption bit
- `zip2john` + John the Ripper: confirmed there is no real password (dead end)

---

### Key Takeaways
- The ZIP general-purpose bit flag's bit 0 (`0x01`) marks an entry encrypted; set it on an unencrypted file and every tool demands a password that can never work.
- That flag lives in two places: local header (offset +6) and central directory (offset +8), so you must clear both.
- "I didn't set a password" + an encrypted flag = fake encryption: edit the header, don't waste time cracking.
