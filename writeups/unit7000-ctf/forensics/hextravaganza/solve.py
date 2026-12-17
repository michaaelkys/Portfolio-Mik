#!/usr/bin/env python3
# 13-hextravaganza/solve.py
# The ZIP is marked "encrypted" by a flipped bit, not a real password.
# Clear bit 0 (0x01) of the general-purpose flag in every local file header
# (+6) and central directory header (+8), then the archive opens with no password.
d = bytearray(open("Flag.zip", "rb").read())
i = 0
while i < len(d) - 4:
    if   d[i:i+4] == b"PK\x03\x04": d[i+6] &= ~0x01   # local file header GP flag
    elif d[i:i+4] == b"PK\x01\x02": d[i+8] &= ~0x01   # central directory GP flag
    i += 1
open("clean.zip", "wb").write(d)
print("wrote clean.zip  ->  now run: unzip clean.zip")
