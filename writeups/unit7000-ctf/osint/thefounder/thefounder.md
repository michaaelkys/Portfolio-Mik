# TheFounder (OSINT)

**Event:** UNIT7000 CTF | **Category:** Research with public info | **Difficulty:** Easy | **Points:** 90  (150 base − 2 hints × 30) | **Date solved:** 29 Nov 2026

---

### In plain English
A riddle pointed to the event founder's personal website. I followed their public username to a GitHub-hosted page that looks like a computer terminal and found the hidden file there. Its flag uses a different prefix from the rest of the event.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

> **Hints used** (−30 pts each): flag format `hunt{.*}`; "one of the founder's GitHub sites."

### Challenge Description

```text
Slug: whoishuntsman
"Beneath the velvet cloak of the browser's gaze, where light bends and pixels
dream, there lies a whisper in the wire. The founder left a secret for you to
seek, a flag hidden not in plain sight, but in the hollows of the interface.
The terminal waits, cold and command-line, offering no hand, only a prompt."

Hints:
- flag format: hunt{.*}
- One of the founder's github sites.
```

No files, no connection string, just the riddle and the slug.

---

### Reconnaissance

- The slug `whoishuntsman` is the real pivot: find the user **huntsman**.
- On the platform scoreboard the only match is **`@superhuntsman`**, whose profile role is **Admin**, the founder.
- The riddle's "terminal... only a prompt" / "hollows of the interface" points at an **interactive terminal** site, and the hint confirms it's one of the founder's **GitHub Pages** sites.

---

### Investigation

1. OSINT'd the handle `huntsman` → GitHub user **`HuntsmanSec`**:
   ```text
   https://github.com/HuntsmanSec
   ```

2. The profile has a Pages repo `HuntsmanSec.github.io`, hosting the founder's site:
   ```text
   Repo: https://github.com/HuntsmanSec/HuntsmanSec.github.io
   Site: https://huntsmansec.github.io/
   ```

3. The site is an **interactive terminal**. I listed files:
   ```text
   ls
   -> flag.txt
   ```

4. Read it:
   ```text
   cat flag.txt
   -> hunt{p0w3r_b3l0ngs_2d_p30pl3_th4t_t4k3_it}
   ```


---

### Pivots & Dead Ends

- **Tried:** searching "UNIT7000 founder huntsman" → **Result:** surfaced *Team Hunter* (`hunter-frontend.pages.dev`, Amrita Univ., India) → **Why it failed:** unrelated, a fuzzy name match; UNIT7000 is the **Zamboanga** Cyber Defenders group (confirmed via `unit7000.org` meta description) → **Pivot to:** the slug handle, not a web team.
- **Tried:** image metadata/stego on `hunt3r_logo.jpeg`, `favicon.png`, `unit7000-og.png` (exiftool/strings/binwalk) → **Result:** all clean → **Why:** "pixels dream" was a red herring → **Pivot to:** other surfaces.
- **Tried:** DNS TXT / `whois` on unit7000.org and subdomains (the slug *looked* like a `whois` pun) → **Result:** only SPF → **Pivot to:** the platform profile.
- **Tried:** the founder's profile API `/api/users/<id>` for superhuntsman → **Result:** clean JSON (`bio:null`, `socials:{}`) and clean response headers, no flag → **Why:** nothing hidden in the profile object → **Pivot to:** the GitHub-sites hint.
- **Tried:** `flag-*.js` preloaded on `unit7000.org` → **Result:** just the Lucide "flag" **icon** chunk (Vite code-splits icons) → decoy.
- **Tried:** guessing `ritzmondia.github.io`, `superhuntsman.github.io` → **Result:** 404 → **Pivot to:** OSINT the handle properly → `HuntsmanSec`.

---

### Flag

`hunt{p0w3r_b3l0ngs_2d_p30pl3_th4t_t4k3_it}`

---

### Tools Used

- Platform scoreboard: identified the Admin/founder `@superhuntsman`
- GitHub (profile + Pages repo): found `HuntsmanSec.github.io`
- The site's interactive terminal (`ls`, `cat`): read `flag.txt`

---

### Key Takeaways

- In OSINT the **slug/username is usually the literal pivot**: `whoishuntsman` meant "find the user *huntsman*." Chase the handle (scoreboard → GitHub) before deep technical recon.
- A hacker's **GitHub Pages terminal portfolio** is a classic hiding spot. Once in a fake shell, just `ls` / `cat`; the flag is often a plain `flag.txt`.
- Confirm the **org identity early**: one meta-description check would have killed the wrong "Team Hunter" rabbit hole immediately.
- Read the **flag-format hint first**: I grepped `U7{` for a while when the format was `hunt{}`.
