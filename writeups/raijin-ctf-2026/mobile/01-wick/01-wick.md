# 01. Wick (Mobile)

**Event:** Raijin CTF 2026 | **Category:** Mobile | **Difficulty:** Medium | **Points:** 200 | **Date solved:** 2026-12-01

> **Workflow & AI Assistance:** I unpacked and decompiled the Android app, identified the signature-sealing mechanism, and validated every step in Kali Linux, while using AI as a pair-hacking assistant for **automation, script writing, and deep reverse-engineering analysis** (mapping the custom VM opcode table, checking reversibility of modular multiplication, and writing the backward-execution solver `solve.py`).

---

### Plain-English Summary

Imagine an Android app that asks you for a secret 24-character "vow" before revealing a locked prize. To stop people from tampering with the app, the developer sealed the app's puzzle program using the app's own digital ID badge — AND built a tiny custom mini-computer inside the app to scramble your guess and compare it to a target answer.

- **The Puzzle:** We were given `Wick.apk` (an Android application file) with no phone or emulator needed.
- **The Discovery:** Because an Android APK is just a ZIP file, the app's own digital signature certificate is sitting right inside it (`META-INF/SHAKEIT.RSA`). That meant I could compute the unlock key offline without ever installing the app — and once unlocked, every single math instruction inside the app's mini-computer was **100% reversible**.
- **How I Solved It:** Instead of trying billions of passwords forward, I started from the app's **final target bytes** and ran all 627 instructions **in reverse** — like rewinding a Rubik's Cube move-by-move back to solved. Out popped the exact vow (`frost_reed_cinder_4x1fon`), which immediately unlocked the AES-encrypted flag.

---

### Challenge Description

An Android application (`Wick.apk`). The prompt leans heavily on patience and reading the app carefully:

```text
灯芯 — Raijin lights no flame for a stranger.
A candle sits in your pocket. It will not catch for you. It will not catch
for anyone who does not know the vow, and it has been sealed so that no one
may change its mind.

Be patient. Be methodical. Read what the candle reads.
Flag format: RAIJIN{...}
```

Given file: `Wick.apk`.

---

### Reconnaissance

An Android `.apk` is literally a standard ZIP archive, so I unpacked it and checked what files shipped inside:

```bash
unzip -o Wick.apk -d x
wc -c x/assets/*
file x/assets/*
```

```text
  64 x/assets/flag.enc
2534 x/assets/wick.bin
x/assets/flag.enc: data
x/assets/wick.bin: OpenPGP Secret Key
```

There were only two asset files (`flag.enc` and `wick.bin`) and a single `classes.dex` file (Android's compiled app code), with no native `lib/` binaries — meaning 100% of the app's logic lived in Java/Dalvik bytecode. Notice `flag.enc` is 64 bytes (an exact multiple of 16 bytes, typical of AES encryption). `file` guessed `wick.bin` was an "OpenPGP Secret Key," which turned out to be a false positive.

Scanning readable strings inside `classes.dex` pointed straight to the architecture:

```bash
strings -n 6 x/classes.dex
```

```text
AES/CBC/PKCS5Padding
sealKey
signatures
getPackageInfo
Lcom/raijin/wick/VmCore;
Lcom/raijin/wick/VmMap;
Lcom/raijin/wick/Wick;
```

That revealed the entire blueprint in seconds: **AES-CBC encryption**, a key "sealed" to the app's own signing certificate (`getPackageInfo(...).signatures`), and a custom bytecode interpreter (`VmCore` / `VmMap`). That is what *"sealed so that no one may change its mind"* meant — if you tried to patch and re-sign the APK, its signature would change and decryption would break.

---

### Solution

**1. Decompile the Android app to readable Java code.**

```bash
jadx -d jx Wick.apk
```

Reading `Wick.light()` showed the exact verification chain:
- The input ("vow") must be **exactly 24 bytes** long.
- `wick.bin` is decrypted using **RC4** with `sealKey` to produce a custom virtual machine (VM) program.
- `VmCore.check(program, vow)` runs that program on your 24-byte input to check if it matches.
- Only if it passes does the app decrypt `flag.enc` using **AES-256-CBC**, with `key = SHA-256(vow)`, `IV = flag.enc[0:16]`, and `ciphertext = flag.enc[16:]`.

Here is how `sealKey()` builds the RC4 key:

```java
static byte[] sealKey(Context c) throws Exception {
    byte[] out = new byte[16];
    System.arraycopy(MessageDigest.getInstance("SHA-256").digest(
        c.getPackageManager().getPackageInfo(c.getPackageName(), 64)
         .signatures[0].toByteArray()), 0, out, 0, 16);
    return out;
}
```

So `sealKey` is simply the **first 16 bytes of `SHA-256(signing certificate)`**. Because every signed APK includes its signing certificate right inside `META-INF/SHAKEIT.RSA`, I could compute the exact key offline without running Android at all.

**2. Extract the signing certificate and decrypt `wick.bin`.**

```bash
openssl pkcs7 -inform DER -in x/META-INF/SHAKEIT.RSA -print_certs \
  | openssl x509 -outform DER -out cert.der
sha256sum cert.der
```

```text
d116958b2d227403ef002e53a868e97df7dc54728a2f3c9cd8bda9b0a3200a69  cert.der
```

Taking the first 16 bytes (`d116958b2d227403ef002e53a868e97d`) and RC4-decrypting `wick.bin` immediately produced clean 4-byte structured records — confirming the key was right (`73 02` in little-endian = `627` instructions, and `2 + 627 × 4 + 24 = 2,534` bytes, matching `wick.bin`'s exact file size):

```text
7302 2d00 0700 df0c 5e00 6513 7e6b df0c 5e00 2d0f 0100 bf03 0200 ...
```

**3. Understand the custom mini-computer (VM).** Reading `VmCore.java` and `VmMap.java` showed a clean, compact design:
- **File layout:** 2-byte instruction count (`n = 627`), then `n` instructions of 4 bytes each, then **24 target bytes** at the end (`total length = n*4 + 26`).
- **Memory:** 24 single-byte slots ("registers"), initialized with the 24 characters of the user's vow.
- **Instructions:** `[opcode][register][operand][unused]` — the 4th byte is ignored padding.
- **Instruction table (`VmMap.OP[]`):**

| Raw byte | Operation | Forward effect | How to undo it (reverse) |
|---|---|---|---|
| `df` | `XORI` | `r[a] ^= imm` | Same XOR (`r[a] ^= imm`) |
| `b0` | `ADDI` | `r[a] += imm` | Subtract (`r[a] -= imm`) |
| `bf` | `ROL` | Rotate bits left by `imm & 7` | Rotate bits right by `imm & 7` |
| `12` | `MULI` | `r[a] *= imm` (mod 256) | Multiply by modular inverse `pow(imm, -1, 256)` |
| `8d` | `ADDR` | `r[a] += r[imm]` | Subtract (`r[a] -= r[imm]`) |
| `2d` | `XORR` | `r[a] ^= r[imm]` | Same XOR (`r[a] ^= r[imm]`) |
| `4c` | `SWAP` | Swap `r[a]` and `r[imm]` | Swap again |
| anything else | `NOP` | Does nothing (decoy padding) | Skip |

Success condition: after running all 627 instructions, all 24 registers must equal the 24 target bytes at the end of `wick.bin`.

**4. Run the VM backward.** Every single operation has an exact inverse:
- `XORI`, `ADDI`, `ROL`, and `SWAP` undo directly.
- Every `MULI` multiplier in the program is **odd**, which guarantees a unique modular inverse modulo 256 (`pow(c, -1, 256)`).
- No `ADDR` or `XORR` instruction references the same slot on both sides (`a != imm`), so `r[imm]` is untouched and can be subtracted or XORed straight back out.

Starting from the 24 target bytes and stepping from instruction #627 back to #1 recovered the exact vow instantaneously — no brute force, no SAT solver required:

```text
vow : frost_reed_cinder_4x1fon
```

**5. Decrypt `flag.enc`.** Plugging `SHA-256("frost_reed_cinder_4x1fon")` and the 16-byte IV into AES-256-CBC via [`solve.py`](solve.py) revealed the flag:

```bash
python3 solve.py
```

```text
vow : frost_reed_cinder_4x1fon
flag: RAIJIN{w1ck_l1t_und3r_th3_st0rm_d85d8e72}
```

---

### Pivots & Dead Ends

- **Tried:** Running `gpg --list-packets x/assets/wick.bin` → **Result:** `"no valid OpenPGP data found"` → **Why it failed:** The `file` utility guesses format from the first few bytes, and `wick.bin` happened to start with `0x97`, which resembles an old OpenPGP secret-key header → **Pivot to:** Treating `wick.bin` as the RC4-encrypted bytecode blob referenced in `Wick.java`.
- **Tried:** Interpreting recurring `65 rr hh ll` patterns as 16-bit comparison instructions → **Result:** Didn't fit the 4-byte VM structure → **Why it failed:** `VmMap.OP[0x65]` maps to case `7` (the default do-nothing/NOP branch) — they were decoy padding bytes meant to clutter manual reading → **Pivot to:** Decoding only the 7 real opcodes and skipping all NOPs.

---

### Solver Script

See [`solve.py`](solve.py). Automatically extracts the signing certificate DER bytes, derives the RC4 key, decrypts `wick.bin`, executes all 627 VM instructions in reverse to recover the vow, and decrypts `flag.enc` with AES-256-CBC.

---

### Flag

`RAIJIN{w1ck_l1t_und3r_th3_st0rm_d85d8e72}`

---

### Tools Used

- `unzip` / `file` / `strings` — unpacking and triaging the Android APK
- `jadx` — decompiling Android `classes.dex` bytecode into readable Java source
- `openssl` / `sha256sum` — extracting the signing certificate and running AES-256-CBC decryption
- `python3` — implementing RC4, reversing the custom VM bytecode, and automating the full solve

---

### Key Takeaways

- **Client-side signature checks aren't secret keys:** Any key derived from `getPackageInfo().signatures` is publicly extractable from `META-INF/*.RSA` inside the APK — no phone, root access, or dynamic hooking needed.
- **Reversible VMs fold backwards:** Whenever every instruction in a custom virtual machine is invertible, running it backward from the target bytes solves it in milliseconds without heavy constraint solvers.
- **Don't trust `file` blindly:** A single random byte (`0x97`) tricked `file` into labeling encrypted bytecode as an OpenPGP key. Always cross-check against the actual code reading the file.
- **Security / AppSec Angle:** Embedding secrets or offline license validation inside a mobile app — even wrapped in signature checks and custom bytecode obfuscation — only slows down reverse engineering ("security through obscurity"). Sensitive secrets and authorization decisions belong on a server, never inside a shipped APK.

---

### Plain-English Glossary

| Term | What it means |
|---|---|
| **APK** | *Android Package Kit* — the installer file for an Android app (structurally just a ZIP folder containing code, assets, and a digital signature). |
| **Decompiler (`jadx`)** | A tool that turns compiled Android app code (`classes.dex`) back into readable Java source code. |
| **RC4 / AES-CBC** | Two well-known encryption algorithms used to lock and unlock data with a secret key. |
| **Custom VM (Virtual Machine)** | A mini fictional processor built in software to hide simple password checks behind unfamiliar instructions. |
| **NOP (No-Op)** | An instruction that intentionally does nothing, often sprinkled in as decoy clutter to distract reverse engineers. |
