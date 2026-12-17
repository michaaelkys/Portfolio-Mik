#!/usr/bin/env python3
"""
UNIT7000 CTF - "To Print or Not to Print" (reverse-engineering)
Decoder for the Shakespeare Programming Language (SPL) source.

Rules used:
  - A noun = 1 (every noun in this file is positive). Each adjective doubles the value (x2).
  - "the sum of A and B" = A + B ; "the difference between A and B" = A - B.
  - "yourself" = the addressed character's current value (Romeo), i.e. the running value.
  - "Speak your mind" prints chr(value). Juliet addresses Romeo on every line.
  - "summer's day" and "stone wall" are SINGLE two-word nouns - collapse them first
    or the adjective count (and every ASCII value after) is wrong.

Run:  python3 solve.py
"""

# The 26 similes in order (the expression after "as ... as", with trailing "!" dropped).
EXPRESSIONS = [
    # Scene I
    "the sum of a sweet beautiful fair gentle golden noble kingdom and the sum of a pretty proud warm sunny cat and the sum of a honest charming moon and a sky",
    "the difference between yourself and the sum of a little old red green stone wall and the sum of a tiny white yellow summer's day and the sum of a sweet beautiful King and a gentle kingdom",
    "the sum of yourself and the sum of a brave pretty proud warm sunny mighty moon and a charming peaceful town",
    "the difference between yourself and the sum of a little old red green purple tiny summer's day and the sum of a yellow lovely King and the sum of a beautiful kingdom and a pony",
    "the sum of yourself and the sum of a noble brave pretty proud warm moon and the sum of a mighty honest charming peaceful squirrel and a huge little old rose",
    "yourself",
    "the difference between yourself and the sum of a tiny white yellow Lord and the sum of a sweet beautiful plum and a joy",
    "the sum of yourself and the sum of a noble brave pretty proud sky and the sum of a sunny mighty lantern and a squirrel",
    "the difference between yourself and the sum of a big huge little flower and a red green hero",
    "the difference between yourself and the sum of a white yellow lovely sweet beautiful Heaven and the sum of a gentle golden noble brave sky and the sum of a proud warm lantern and a squirrel",
    "the sum of yourself and the sum of a charming peaceful big huge little angel and the sum of a red green purple kingdom and a white yellow joy",
    "the sum of yourself and the sum of a beautiful fair gentle golden sky and a brave pretty proud squirrel",
    "the difference between yourself and the sum of a mighty honest charming peaceful big huge hero and the sum of an old red kingdom and the sum of a purple plum and a joy",
    # Scene II
    "the sum of yourself and the sum of a lovely sweet beautiful fair gentle golden town and a brave squirrel",
    "the difference between yourself and the sum of a warm sunny rose and a honest summer's day",
    "the difference between yourself and a big huge little kingdom",
    "the difference between yourself and the sum of a green purple tiny white yellow tree and the sum of a sweet beautiful fair town and the sum of a golden noble cow and the sum of a pretty morning and a rose",
    "the sum of yourself and the sum of a mighty honest charming peaceful big kingdom and the sum of a little old red Heaven and a purple horse",
    "the difference between yourself and the sum of a yellow lovely sweet beautiful fair squirrel and the sum of a golden noble brave rose and the sum of a proud summer's day and an angel",
    "the sum of yourself and the sum of a honest charming peaceful big huge joy and the sum of an old red green tree and the sum of a tiny sky and a road",
    "the sum of yourself and the sum of a sweet beautiful fair gentle morning and a noble brave summer's day",
    "the sum of yourself and a hero",
    "the difference between yourself and a mighty honest charming peaceful big huge cat",
    "the sum of yourself and the sum of a red green purple tiny white lantern and the sum of a lovely sweet beautiful fair rose and the sum of a golden summer's day and an angel",
    "the difference between yourself and the sum of a proud warm sunny mighty honest joy and the sum of a peaceful big huge little moon and a red green town",
    "the sum of yourself and the sum of a white yellow lovely sweet beautiful fair summer's day and the sum of a golden noble brave Lord and a proud pony",
]

ARTICLES = {"a", "an", "the"}

def tok(s):
    s = s.lower().replace(",", " ").replace("!", " ")
    s = s.replace("summer's day", "summersday").replace("stone wall", "stonewall")
    return s.split()

def parse(t, i, R):
    """Return (value, next_index). R is Romeo's running value (for 'yourself')."""
    if t[i:i+3] == ["the", "sum", "of"]:
        a, i = parse(t, i + 3, R)
        i += 1                       # skip 'and'
        b, i = parse(t, i, R)
        return a + b, i
    if t[i:i+3] == ["the", "difference", "between"]:
        a, i = parse(t, i + 3, R)
        i += 1                       # skip 'and'
        b, i = parse(t, i, R)
        return a - b, i
    if t[i] in ARTICLES:
        i += 1
    if t[i] in ("yourself", "thyself"):
        return R, i + 1
    start = i
    while i < len(t) and t[i] != "and":
        i += 1
    adjectives = len(t[start:i]) - 1  # last word is the noun (= 1)
    return (1 << adjectives), i

def main():
    R, out = 0, []
    for expr in EXPRESSIONS:
        v, _ = parse(tok(expr), 0, R)
        R = v
        out.append(R)
    print("values:", out)
    print("flag:", "".join(chr(v) for v in out))

if __name__ == "__main__":
    main()
