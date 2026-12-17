#!/usr/bin/env python3
"""
Solver for RAIJIN CTF 2026 — Last Shift at the Chrome Shrine (Forensics)

Extracts 4-bit chorded keystrokes (s, d, f, j + Space anchor) from cap_log.pcap,
decodes the LSB-first paired differential XOR stream (IV = 0xa5), prints the
thermal receipt poem, and extracts the acrostic flag.

Usage:
    python3 solve.py [cap_log.pcap]
"""

import subprocess
import sys

# USB HID keycodes mapped LSB-first: s=1, d=2, f=4, j=8
KEY_BITS = (
    (0x16, 1),  # s -> bit 0
    (0x07, 2),  # d -> bit 1
    (0x09, 4),  # f -> bit 2
    (0x0D, 8),  # j -> bit 3
)
IV = 0xA5


def extract_nibbles(pcap_path: str) -> list[int]:
    cmd = ["tshark", "-r", pcap_path, "-Y", "usb.capdata", "-T", "fields", "-e", "usb.capdata"]
    out = subprocess.check_output(cmd, text=True)
    nibbles = []
    for line in out.splitlines():
        raw = line.strip()
        if not raw:
            continue
        report = bytes.fromhex(raw)
        if not any(report):
            continue  # key-release frame
        keys = set(report[2:])
        val = 0
        for code, bit in KEY_BITS:
            if code in keys:
                val |= bit
        nibbles.append(val)
    return nibbles


def decode_poem(nibbles: list[int]) -> str:
    data = bytes((nibbles[i] << 4) | nibbles[i + 1] for i in range(0, len(nibbles), 2))
    # Every odd byte is even_byte ^ 0xa5 (in LSB-first bit order), except a 1-bit glitch at pair 25
    ev = data[0::2]
    plain = bytearray([ev[0] ^ IV])
    for i in range(1, len(ev)):
        plain.append(ev[i] ^ ev[i - 1])
    return plain.decode("latin1")


def extract_acrostic_flag(poem: str) -> str:
    stanzas = []
    current = []
    for line in poem.splitlines():
        stripped = line.strip()
        if stripped:
            current.append(stripped[0])
        elif current:
            stanzas.append("".join(current))
            current = []
    if current:
        stanzas.append("".join(current))

    prefix = stanzas[0].upper()
    body = "_".join(stanzas[1:]).lower()
    return f"{prefix}{{{body}}}"


def main() -> None:
    pcap_path = sys.argv[1] if len(sys.argv) > 1 else "cap_log.pcap"
    nibbles = extract_nibbles(pcap_path)
    poem = decode_poem(nibbles)
    print(poem)
    print("-" * 40)
    print("Flag:", extract_acrostic_flag(poem))


if __name__ == "__main__":
    main()
