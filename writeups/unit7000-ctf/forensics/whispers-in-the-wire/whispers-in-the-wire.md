# Whispers in the Wire (Forensics)

**Event:** UNIT7000 CTF | **Category:** Investigating evidence | **Difficulty:** Hard | **Date solved:** 29 Nov 2026

---

### In plain English
Someone had quietly smuggled data out of a company network by hiding it inside ordinary-looking internet address lookups. I went through a recording of the network traffic, spotted the odd lookups, ignored a fake decoy message, and pieced the real hidden message back together.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description
> Can you wire in the shark? Our IDS flagged a workstation for unusual behavior, but the firewall logs show nothing left the network. We grabbed a packet capture. What did they steal?

```text
capture.pcap: 1,602 packets, ~312 KB, classic little-endian pcap (magic d4c3b2a1)
```

The framing is a clue: "firewall logs show nothing left the network" points at a channel the firewall doesn't treat as egress: DNS.

---

### Reconnaissance
I parsed the pcap directly in Python. Traffic breakdown:

```text
1602 packets: TCP 974, UDP 442, ICMP 186
Top dst ports: 443 (600), 53 (221), 80 (6)
Main host: 10.0.0.23   gateway 10.0.0.1
```

Most of it is HTTPS browsing (Google, Fastly, GitHub, Microsoft), encrypted and useless. Three things were not-normal-browsing: a handful of plain HTTP packets, 221 DNS packets, and 186 ICMP packets. Scanning the DNS query names, two domains did not belong next to stackoverflow/wikipedia/github:

```text
update-cdn.net        with numbered subdomains 01..05.<random>
telemetry-sync.com    with numbered subdomains 01..03.<base64-looking>
```

The numeric prefixes are sequence numbers for a payload split across queries. That is DNS exfiltration, and it matches the hint: DNS leaves over port 53 to the resolver, so the firewall's egress logs look clean.

---

### Investigation

1. **Read the HTTP beacon (port 80).** One request/response pair gave me the whole roadmap:
   ```http
   GET /config HTTP/1.1
   Host: update-cdn.net

   HTTP/1.1 200 OK
   X-Session: c4ptur3d
   {"status":"ok","interval":30,"channel":"dns","v":"2.4.1"}
   ```
   Two gifts: `"channel":"dns"` (exfil is over DNS) and `X-Session: c4ptur3d` (a likely key).

2. **Decoded channel 1: `telemetry-sync.com`.** Its labels are mixed-case = Base64:
   ```text
   VTd7bjFjM190 + cnlfYnV0X24w + fQ  ->  base64  ->  U7{n1c3_try_but_n0}
   ```
   It decodes cleanly to a taunt. Decoy.

3. **Decoded channel 2: `update-cdn.net`.** Its labels are lowercase + digits only. That matters: DNS is case-insensitive, so real exfil uses **Base32**, not Base64. So the Base64 channel is the fake one and this is the real channel.
   ```text
   01..05: gybqwea3i5 wfkvtldzca clkzcfleal ysiuagycsx lfbucca
   ```
   Base32 alone gave garbage, so it is wrapped. I XOR'd the Base32 output with the `X-Session` value `c4ptur3d`:
   ```text
   concat -> base32 decode -> XOR "c4ptur3d"  ->  U7{dn5_15_n0t_ju5t_f0r_n4m35}
   ```

4. **Confirmed the DNS exfil behaviour:** the `update-cdn.net` subdomains return no usable A records; the data is in the question, not the answer.

Everything cross-references: the config names the channel, the session header is the XOR key, and the encoding choice (Base32 vs Base64) tells me which of the two channels is real.

---

### Pivots & Dead Ends
- **Tried:** treating the 186 ICMP packets as a covert channel → **Result:** every payload is the standard ping pattern `0x10 0x11 … 0x3f` → **Why it failed:** it's ordinary ping, a red herring → **Pivot to:** the DNS traffic.
- **Tried:** `telemetry-sync.com` Base64 → `U7{n1c3_try_but_n0}` and calling it done → **Result:** a flag-shaped string that literally reads "nice try but no" → **What it taught me:** CTFs plant clean-decoding decoys; stop-at-first-decode is the trap → **Pivot to:** the other DNS domain.
- **Tried:** Base32-decoding the `update-cdn.net` labels directly → **Result:** non-printable garbage bytes → **Why it failed:** the data is XOR-wrapped → **Pivot to:** XOR the Base32 output with `c4ptur3d` from the HTTP `X-Session` header.
- **Tried:** reading TLS SNI for more clues → **Result:** none captured (all 443 traffic is application data, no ClientHello) → **Why:** nothing to pull → **Pivot to:** rely on the HTTP config + DNS, which was enough.

---

### Solver Script
Full script at `whispers-in-the-wire/solve.py`. It parses the pcap, pulls the `update-cdn.net` chunks in order, Base32-decodes, and XORs with the key.

```python
# whispers-in-the-wire/solve.py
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
    if l3[9] != 17: continue                      # UDP only
    pay = l3[ihl:]
    if len(pay) < 8 or struct.unpack("!H", pay[2:4])[0] != 53: continue  # dst port 53
    dns = pay[8:]
    if len(dns) < 12: continue
    qd = struct.unpack("!H", dns[4:6])[0]; o = 12
    for _ in range(qd):
        nm, o = dns_qname(dns, o); o += 4
        p = nm.split(".")
        if len(p) >= 4 and p[-2] == DOMAIN:       # NN.<label>.update-cdn.net
            chunks[p[0]] = p[1]                    # keyed by the 01..05 sequence number

blob = "".join(chunks[k] for k in sorted(chunks)).upper()
blob += "=" * ((8 - len(blob) % 8) % 8)           # pad to a Base32 boundary
raw = base64.b32decode(blob)
flag = bytes(c ^ KEY[i % len(KEY)] for i, c in enumerate(raw))
print(flag.decode())
```

---

### Flag
`U7{dn5_15_n0t_ju5t_f0r_n4m35}`

---

### Tools Used
- Python 3: custom pcap parser, DNS query extraction, Base32/Base64, XOR
- `base64` / manual Base32: decoding both DNS channels

---

### Key Takeaways
- Separate signal from noise: 600 encrypted HTTPS packets were a wall; the answer lived in 6 HTTP packets and a handful of odd DNS queries.
- "Firewall logs show nothing left" is a prompt-level tell for DNS exfil, since DNS to the resolver isn't counted as egress.
- Encoding fits the medium: DNS is case-insensitive, so Base32 is the real exfil and the Base64 channel is the tell for a decoy.
- Never stop at the first clean decode; the taunt flag exists to catch exactly that.
