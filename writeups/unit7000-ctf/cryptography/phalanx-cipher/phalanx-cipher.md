# Phalanx Cipher (Cryptography)

**Event:** UNIT7000 CTF | **Category:** Secret codes | **Difficulty:** Easy | **Date solved:** 29 Nov 2026

---

### In plain English
A short message had been scrambled using a very short repeating password. Every flag in this event starts with the same three characters, so I could work backwards from that to the password and unscramble the whole message.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description

> A short repeating key guards the order. Break it.
>
> The phalanx sends its orders scrambled with a short repeating XOR key. We caught one message (hex).
>
> All UNIT7000 flags start with `U7{`. That is all you need.

Ciphertext:

```text
c93500ef6a14ee7624f76702ef5d1dfd6e17c3314eab304af8351af83506
```

---

### Reconnaissance

- The ciphertext is 60 hex characters, so 30 bytes.
- The cipher is repeating-key XOR: `C[i] = P[i] ⊕ K[i mod L]`.
- I know the first 3 plaintext bytes, `U7{`. With XOR, `K[i] = C[i] ⊕ P[i]`, so every known plaintext byte gives me the key byte at that position.
- **The anomaly:** the hint says the key is "short" and that the `U7{` prefix is "all you need". That suggests the key length is 3, the same length as the prefix. If so, the prefix gives me the whole key.

---

### Solution

1. **Recover the key from the known prefix.** I XORed the first 3 ciphertext bytes with `U7{`.

   | i | C[i] | P[i] | K[i] = C ⊕ P |
   |---|---|---|---|
   | 0 | `c9` | `U` (`55`) | `9c` |
   | 1 | `35` | `7` (`37`) | `02` |
   | 2 | `00` | `{` (`7b`) | `7b` |

   In CyberChef:

   ```text
   Input:  c93500
   Recipe: From Hex → XOR (Key: U7{, UTF8, Standard) → To Hex
   Output: 9c 02 7b
   ```

2. **Decrypt the whole message with the repeating key.**

   ```text
   Input:  c93500ef6a14ee7624f76702ef5d1dfd6e17c3314eab304af8351af83506
   Recipe: From Hex → XOR (Key: 9c027b, HEX, Standard)
   ```

   The output was clean, readable text in the `U7{...}` format, ending with `}`. That confirmed the key length is 3.

   **Gotcha:** set the XOR key format to **HEX**. If the key `9c027b` is entered as UTF8, CyberChef XORs with the ASCII characters `'9','c','0',...` and the output is garbage.


---

### Pivots & Dead Ends

- **Tried:** guessing with a flag prefix from a different event, for key lengths 1–8 → **Result:** garbage for every key length → **Why it failed / what it taught me:** wrong flag format, since this event uses `U7{`. I hadn't read the flag format before starting. → **Pivot to:** recovering the key without assuming any flag format.
- **Tried:** for each key length L = 1–12, keeping only the key bytes that turn their whole column into flag characters `[A-Za-z0-9_{}-!]` → **Result:** only L = 3 (and its multiples 6, 9, 12) survived, with 15 possible 3-byte keys. Only `9c027b` decrypted to English. The third key byte was always `7b`, which decrypts to `{` at position 2. → **Why it worked but was slow:** it brute-forced a key that the given prefix already reveals in one XOR. → **Pivot to:** the intended method, a known-plaintext attack with `U7{` (see Solution).

---

### Solver Script

No script was needed for the final solve. It took two CyberChef operations.

---

### Flag

`U7{short_keys_fall_35721d7ad7}`

---

### Tools Used

- CyberChef: From Hex + XOR, to recover the key and decrypt the message
- Python: the charset-filter brute force during the dead end above

---

### Key Takeaways

- With repeating-key XOR, an n-byte known plaintext gives the whole key whenever the key length is n or less. The flag prefix is a free crib.
- Tell-tale sign: "short key" + "the prefix is all you need" means the key is as long as the prefix.
- Check the event's flag format before guessing (here it is `U7{`).
- If the format is unknown, filter key bytes per column by printable or flag characters. The correct key length has the smallest key space, and its multiples also pass.
