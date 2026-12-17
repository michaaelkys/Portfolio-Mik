#!/usr/bin/env python3
# 02-whispers-in-the-wire/solve.py
# Parse the pcap, pull the update-cdn.net DNS exfil chunks in order,
# Base32-decode, then XOR with the key from the HTTP X-Session header.
import struct, base64

PCAP   = "capture.pcap"
KEY    = b"c4ptur3d"
DOMAIN = "update-cdn"

d = open(PCAP, "rb").read(); off = 24; pkts = []
while off + 16 <= len(d):
    ts_s, ts_u, incl, orig = struct.unpack("<IIII", d[off:off+16]); off += 16
    pkts.append(d[off:off+incl]); off += incl

def dns_qname(b, o):
    out = []
    while o < len(b):
        l = b[o]
        if l == 0: o += 1; break
        if l & 0xc0 == 0xc0: o += 2; break
        out.append(b[o+1:o+1+l].decode("latin1")); o += 1 + l
    return ".".join(out), o

chunks = {}
for data in pkts:
    if len(data) < 14: continue
    l3 = data[14:]; ihl = (l3[0] & 0xf) * 4
    if l3[9] != 17: continue                       # UDP only
    pay = l3[ihl:]
    if len(pay) < 8 or struct.unpack("!H", pay[2:4])[0] != 53: continue   # dst port 53
    dns = pay[8:]
    if len(dns) < 12: continue
    qd = struct.unpack("!H", dns[4:6])[0]; o = 12
    for _ in range(qd):
        nm, o = dns_qname(dns, o); o += 4
        p = nm.split(".")
        if len(p) >= 4 and p[-2] == DOMAIN:        # NN.<label>.update-cdn.net
            chunks[p[0]] = p[1]                     # keyed by 01..05 sequence number

blob = "".join(chunks[k] for k in sorted(chunks)).upper()
blob += "=" * ((8 - len(blob) % 8) % 8)            # pad to a Base32 boundary
raw = base64.b32decode(blob)
flag = bytes(c ^ KEY[i % len(KEY)] for i, c in enumerate(raw))
print(flag.decode())
