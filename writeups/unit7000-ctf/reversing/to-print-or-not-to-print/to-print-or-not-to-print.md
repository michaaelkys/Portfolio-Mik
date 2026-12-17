# To Print or Not to Print (Reverse Engineering)

**Event:** UNIT7000 CTF | **Category:** Figuring out how something works | **Difficulty:** Easy | **Date solved:** 29 Nov 2026

---

### In plain English
A text file that reads like a Shakespeare play is actually a computer program written in a joke programming language. The flowery comparisons are arithmetic, and the resulting numbers turn into letters. I worked out the rules and wrote a small helper to spell out the message.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description

A single text file that looks like a Shakespeare play, with two hints:

```text
Just a normal script for a play.
This is an old timey language you are reading.
```

The file (`To Print or Not to Print.txt`) opens like this:

```text
All the World's a Stage.

Romeo, a young man who would be heard.
Juliet, a lady who speaketh in numbers.

                    Act I: The Prologue of Secrets.
                    Scene I: A Balcony at Midnight.

[Enter Romeo and Juliet]

Juliet:
 You are as lovely as the sum of a sweet beautiful fair gentle golden noble kingdom and the sum of a pretty proud warm sunny cat and the sum of a honest charming moon and a sky! Speak your mind!
 ...
```

There are 26 `You are as ... ! Speak your mind!` lines across two scenes.

---

### Reconnaissance

The "script for a play" framing (named characters (Romeo, Juliet), `Act`/`Scene`, `[Enter ...]` / `[Exeunt]` stage directions, and dialogue built from flowery similes), plus the "old timey language" hint is the fingerprint of the **Shakespeare Programming Language (SPL)**: the play *is* the program. The repeated `Speak your mind!` is SPL's "output a character," so the program prints a string one character at a time: the flag.

The value rules I needed to read it:

- Juliet speaks and addresses Romeo, so `You are as X as VALUE` assigns `VALUE` to Romeo.
- A noun = `1` (every noun here is positive); each adjective doubles the value. So `a sweet beautiful fair gentle golden noble kingdom` = `2^6 = 64`.
- `the sum of A and B` = `A + B`; `the difference between A and B` = `A - B`; `yourself` = Romeo's current (running) value.
- `Speak your mind` prints `chr(Romeo)`.

---

### Solution

1. Hand-checked line 1 (which is absolute, no `yourself`) to confirm the rules before scripting:

   ```text
   sweet beautiful fair gentle golden noble kingdom -> 2^6 = 64
   pretty proud warm sunny cat                      -> 2^4 = 16
   honest charming moon                             -> 2^2 =  4
   sky                                              -> 2^0 =  1
                                              total = 85 = 'U'
   ```

   Line 2 uses `the difference between yourself and ...` → `85 - 30 = 55 = '7'`, line 3 → `55 + 68 = 123 = '{'`. That `U7{` prefix matches the platform's flag format, so the approach was right.

2. Rather than decode all 26 lines by hand, I wrote a small recursive parser (`solve.py`) that evaluates each simile and prints the characters in order. Key detail: `summer's day` and `stone wall` are **single two-word nouns**, so I collapse each to one token before counting adjectives, otherwise every character after them shifts.

3. Ran it:

   ```bash
   python3 solve.py
   # values: [85, 55, 123, 52, 108, 108, 95, 116, 104, 51, ...]
   # flag:   U7{4ll_th3_w0rld5_4_st4g3}
   ```

Reads as *"all the world's a stage"*, the play's own opening line.

Alternative path (didn't need it): install an SPL interpreter and run the file directly: `pip install shakespearelang`, then `shakespeare run "To Print or Not to Print.spl"`.

---

### Pivots & Dead Ends

- **Tried:** scanning the file with `strings` / eyeballing for a literal `U7{...}` → **Result:** nothing, the file is all prose → **Why it failed:** the flag is computed at runtime, not stored as text → **Pivot to:** treat the file as SPL source and evaluate it.
- **Tried:** counting every word before a noun as an adjective → **Result:** garbled output after the first `summer's day` → **Why it failed:** `summer's day` and `stone wall` are each a single two-word noun, so I was over-counting adjectives and doubling the value an extra time → **Pivot to:** collapse those two phrases to one token each before counting.

---

### Solver Script

`to-print-or-not-to-print/solve.py`

```python
#!/usr/bin/env python3
# Decoder for the SPL source. Full notes in the file header.
# noun = 1, each adjective x2; "sum of"=+, "difference between"=-, "yourself"=running value.
# "summer's day" and "stone wall" are single two-word nouns - collapse before counting.

EXPRESSIONS = [  # the 26 similes in order (expression after "as ... as")
    "the sum of a sweet beautiful fair gentle golden noble kingdom and the sum of a pretty proud warm sunny cat and the sum of a honest charming moon and a sky",
    "the difference between yourself and the sum of a little old red green stone wall and the sum of a tiny white yellow summer's day and the sum of a sweet beautiful King and a gentle kingdom",
    # ... remaining 24 lines ... (see solve.py)
]

ARTICLES = {"a", "an", "the"}

def tok(s):
    s = s.lower().replace(",", " ").replace("!", " ")
    s = s.replace("summer's day", "summersday").replace("stone wall", "stonewall")
    return s.split()

def parse(t, i, R):                       # R = Romeo's running value (for 'yourself')
    if t[i:i+3] == ["the", "sum", "of"]:
        a, i = parse(t, i + 3, R); i += 1; b, i = parse(t, i, R); return a + b, i
    if t[i:i+3] == ["the", "difference", "between"]:
        a, i = parse(t, i + 3, R); i += 1; b, i = parse(t, i, R); return a - b, i
    if t[i] in ARTICLES: i += 1
    if t[i] in ("yourself", "thyself"): return R, i + 1
    start = i
    while i < len(t) and t[i] != "and": i += 1
    return (1 << (len(t[start:i]) - 1)), i   # last word is the noun (= 1)

R, out = 0, []
for expr in EXPRESSIONS:
    v, _ = parse(tok(expr), 0, R); R = v; out.append(R)
print("".join(chr(v) for v in out))
```

---

### Flag

`U7{4ll_th3_w0rld5_4_st4g3}`

---

### Tools Used

- Python 3: wrote a recursive parser to evaluate the SPL arithmetic and print the characters
- shakespearelang (optional): SPL interpreter that runs the file directly, if you'd rather not hand-roll a parser

---

### Key Takeaways

- A "play" with Romeo/Juliet, Acts/Scenes and `Enter`/`Exeunt` = Shakespeare Programming Language; `Speak your mind` = print a character.
- SPL value model in one line: noun = ±1, each adjective ×2, `sum`/`difference` combine, `yourself` is the running value.
- Watch for multi-word nouns (`summer's day`, `stone wall`): miscounting their adjectives shifts every character after them. When output turns to garbage partway through, suspect a tokenization bug like this.
