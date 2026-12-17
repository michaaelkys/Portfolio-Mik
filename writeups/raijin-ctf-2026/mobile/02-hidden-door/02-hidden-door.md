# 02. Hidden Door (Mobile)

**Event:** Raijin CTF 2026 | **Category:** Mobile | **Difficulty:** Medium | **Points:** 200 | **Date solved:** 2026-12-01

> **Workflow & AI Assistance:** I unpacked and decompiled the Android app, audited its components and server API flow, and verified the solve against the live instance, while using AI as a pair-hacking assistant for **automation, Python script writing, and deep code analysis** (deobfuscating the XOR-hidden constants, tracing the HMAC chain, and writing the standalone HTTP solver `solve.py`).

---

### Plain-English Summary

On the surface, this Android app looked like an elaborate obstacle course: install the app on a phone, send three hidden "knock" broadcasts behind the scenes, unlock a secret flag on the device, and launch an invisible deep link (`raijin://keeper`) with a special token.

- **The Puzzle:** We were given `HiddenDoor.apk` and a live web server instance, plus the hint: *"The way in was never on the screen."*
- **The Discovery:** Reading the app's source code revealed a classic mobile security flaw: **all of those secret knocks and deep-link gates only ran on the phone itself.** The server never verified whether you actually knocked or even used an Android phone — it simply let any client **invent and register its own secret key** via `/api/register`, and then checked a cryptographic math signature (`HMAC`) computed from that very same key.
- **How I Solved It:** I skipped Android emulators and the app UI entirely. Using a 50-line Python script, I registered my own freshly generated secret key directly with the server, asked for a one-time challenge code, signed it using the app's exact HMAC formula, and received the flag over plain HTTP.

---

### Challenge Description

An Android application paired with a per-player live networked instance:

```text
門 — Raijin does not use the front door.
A shrine stands behind a door with no handle. Install the app, tell the door
your instance address, and ask yourself why a door with no handle has a keeper.

Be patient. Be thorough. The way in was never on the screen.
Flag format: RAIJIN{...}

Lan Domain: 361-ffd26dd1-5746-416d-8762-972b1d8d8488
```

Given file: `HiddenDoor.apk`. My live instance resolved to `http://ffd26dd1-5746-416d-8762-972b1d8d8488.ctf.raijin-ctf-2026.online:8001`.

---

### Reconnaissance

Unpacking `HiddenDoor.apk` showed just a manifest (`AndroidManifest.xml`) and one small `classes.dex` — no asset files and no native libraries.

Reading the Android manifest revealed four app components:
- **`MainActivity`** — the visible home screen where you enter your instance URL and register the phone.
- **`KeeperActivity`** — an invisible screen exported via a custom deep link, `raijin://keeper` (`VIEW` + `BROWSABLE` + `DEFAULT`). It has no launcher icon — *"the door with no handle."*
- **`KnockReceiver`** — an exported background listener (`BroadcastReceiver`) waiting for the custom event `com.raijin.hiddendoor.KNOCK` — *"the keeper."*
- **`DoorFiles`** — an Android `ContentProvider` (file-sharing interface) under `com.raijin.hiddendoor.files`.

Running `strings` on `classes.dex` uncovered four hardcoded hex strings alongside `HmacSHA256`. Every single one decoded cleanly when XORed with the byte `0x5A`:

```text
12373b3909121b686f6c      -> HmacSHA256
3134353931                -> knock
313f3f2a3f28772e35313f34  -> keeper-token
60352a3f3460              -> :open:
```

The crucial realization: entry was gated by a chained **HMAC cryptographic proof**, and *"the way in was never on the screen"* meant we should inspect the raw API protocol instead of clicking around the phone UI.

---

### Solution

**1. Decompile the APK and audit what the server actually checks.**

```bash
jadx --no-res -d jx HiddenDoor.apk
```

Reading `Door.java`, `MainActivity.java`, `KeeperActivity.java`, and `KnockReceiver.java` revealed the entire architecture:

- On first launch, `Door.secret()` and `Door.iid()` **generate** a random 32-byte secret and 4-byte ID right on the phone, then send both to the server via `POST /api/register`. **The client invents its own key.**
- Every authentication token is built using `HMAC-SHA256(key = raw secret bytes, message)`, trimmed to `N` hex characters:

```java
knock(s,i) = mac(s, "knock"+i, 8)
chain(s)   = mac(s, knock(s,1)+knock(s,2)+knock(s,3), 12)
token(s)   = mac(s, "keeper-token", 12)
resp(s,c)  = mac(s, c + ":open:" + token(s) + ":" + chain(s), 16)
```

- `KeeperActivity` requests a random one-time challenge (`c`) from `GET /api/challenge?iid=...`, sends `{iid, c, resp}` to `POST /api/open`, and prints the `flag` returned by the server.
- Meanwhile, `KnockReceiver`, the local `door_open` boolean, and the `raijin://keeper` deep link are **purely client-side gates**. The server *never* sees or verifies any phone knocks — it only checks whether `resp` matches the `secret` you registered.

**2. Replay the exact HTTP protocol directly in Python.** Using [`solve.py`](solve.py), I generated a fresh random `iid` and `secret`, registered them at `/api/register`, fetched the nonce `c` from `/api/challenge`, computed the HMAC chain `resp`, and called `/api/open`:

```bash
python3 solve.py http://ffd26dd1-5746-416d-8762-972b1d8d8488.ctf.raijin-ctf-2026.online:8001
```

```text
iid    = f0465574
secret = 4a72badb1bee514f222f5ba67aed373657f3e71152ccfc7b51873c17aa6797cd
register: {"message":"The door knows you now.","ok":true}
challenge c = ce2149b28389f00a
open -> {"flag": "RAIJIN{7464041d-7561-4f5c-a155-aecd1f761e47}", "message": "The door opens.", "ok": true}

FLAG: RAIJIN{7464041d-7561-4f5c-a155-aecd1f761e47}
```

The returned UUID flag is dynamically generated per live container instance.

---

### Pivots & Dead Ends

- **Tried:** Mapping out how to drive the app inside an Android emulator — sending the `KNOCK` broadcast three times, flipping `door_open`, and launching `raijin://keeper` with the computed `token` extra → **Result:** Completely unnecessary → **Why it failed as a plan:** Every knock check happens locally inside the app; the server only checks the final `resp` HMAC → **Pivot to:** Calling `/api/register`, `/api/challenge`, and `/api/open` directly over HTTP.
- **Tried:** Checking the `DoorFiles` `ContentProvider` (`com.raijin.hiddendoor.files`) as a file-leak vector — its sanitization uses a single non-recursive `path.replace("../", "")`, which can be bypassed with `....//` → **Result:** Not needed → **Why it failed as a path:** It could steal `.door_secret` from an existing phone, but since we can register our own secret directly, there is nothing to steal → **Pivot to:** Logging it as a decoy primitive and moving on.
- **Tried:** Checking `adb shell run-as ...` to inspect local Android `shared_prefs` → **Result:** `adb` wasn't installed → **Why it didn't matter:** No phone or emulator was required at all → **Pivot to:** Pure Python HTTP client (`urllib.request`).

---

### Solver Script

See [`solve.py`](solve.py). Uses only the Python standard library to deobfuscate the `0x5A`-XOR constants, generate a fresh `iid` + `secret`, register them with the server, compute the full HMAC-SHA256 chain, and retrieve the flag.

---

### Flag

`RAIJIN{7464041d-7561-4f5c-a155-aecd1f761e47}`

---

### Tools Used

- `apktool` / `jadx` — inspecting `AndroidManifest.xml` and decompiling `classes.dex` to Java
- `strings` — surfacing the hardcoded XOR-obfuscated hex constants
- `python3` (`hmac`, `hashlib`, `urllib.request`) — deobfuscating strings, reproducing the HMAC chain, and automating the API calls

---

### Key Takeaways

- **Client-chosen secrets break trust boundaries:** When an API lets any caller mint and register its own signing key without authentication, anyone can speak the protocol directly without touching the official app.
- **Audit server enforcement before reversing UI ceremony:** Exported receivers, deep links, and local state checks are often theater if the backend API never enforces them.
- **Decode obfuscated constants early:** Single-byte XOR (`0x5A` here) is a lightweight string-hiding trick; decoding those four hex strings immediately revealed the exact API protocol names.
- **AppSec / Detection Angle:** Never rely on client-side workflow enforcement ("the user tapped 3 buttons in the app") to protect a backend API. Enforce state transitions server-side, require real authentication before device key registration, and beware of non-recursive path-traversal filters like `replace("../", "")` (which fail against `....//`).

---

### Plain-English Glossary

| Term | What it means |
|---|---|
| **Android Manifest** | The app's blueprint listing every screen (`Activity`), background listener (`BroadcastReceiver`), and file interface (`ContentProvider`). |
| **Deep link** | A custom URL (like `raijin://keeper`) that jumps directly to a hidden screen inside an app. |
| **HMAC-SHA256** | A keyed digital stamp proving the sender knows a secret key without ever sending the key itself over the network. |
| **Client-side gate** | A security check enforced only inside the user's app or browser — trivially bypassed by talking straight to the server API. |
| **Nonce (`c`)** | A random one-time number issued by a server so an attacker can't simply replay an old recorded login request. |
| **Path traversal (`../`)** | A file-path trick used to escape an allowed folder and read restricted files in parent directories. |
