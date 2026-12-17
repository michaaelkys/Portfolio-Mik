#!/usr/bin/env python3
"""
Raijin CTF 2026 - Wick (Mobile / RE)
Recover the 24-byte "vow" by inverting the in-app bytecode VM, then AES-CBC
decrypt the flag. Self-contained: run from the APK's unzipped `x/` directory.

Layout expected:
    x/assets/wick.bin     RC4-encrypted VM program
    x/assets/flag.enc      IV(16) || AES-CBC ciphertext
    x/META-INF/SHAKEIT.RSA signing block (source of the RC4 key)
"""
import hashlib, subprocess

# --- sealKey(): first 16 bytes of SHA-256 over the signing cert DER ---------
cert = subprocess.run(
    "openssl pkcs7 -inform DER -in x/META-INF/SHAKEIT.RSA -print_certs "
    "| openssl x509 -outform DER",
    shell=True, capture_output=True).stdout
key = hashlib.sha256(cert).digest()[:16]

def rc4(k, data):
    S = list(range(256)); j = 0
    for i in range(256):
        j = (j + S[i] + k[i % len(k)]) % 256
        S[i], S[j] = S[j], S[i]
    i = j = 0; out = bytearray()
    for b in data:
        i = (i + 1) % 256; j = (j + S[i]) % 256
        S[i], S[j] = S[j], S[i]
        out.append(b ^ S[(S[i] + S[j]) % 256])
    return bytes(out)

prog = rc4(key, open("x/assets/wick.bin", "rb").read())

# --- decode the VM program --------------------------------------------------
# header: u16 little-endian instruction count, then n*4-byte instructions,
# then 24 target bytes. VmMap.OP maps the raw opcode byte -> case number.
n = prog[0] | (prog[1] << 8)
OP = {0xdf: "XORI", 0xb0: "ADDI", 0xbf: "ROL", 0x12: "MULI",
      0x8d: "ADDR", 0x2d: "XORR", 0x4c: "SWAP"}   # everything else = NOP
ins = [(OP.get(prog[2 + 4*i]), prog[3 + 4*i], prog[4 + 4*i]) for i in range(n)]

# --- run the program backwards from the target state ------------------------
r = list(prog[2 + 4*n : 2 + 4*n + 24])
for op, a, c in reversed(ins):
    if   op == "XORI": r[a] ^= c
    elif op == "ADDI": r[a] = (r[a] - c) & 255
    elif op == "ROL":  s = c & 7; r[a] = ((r[a] >> s) | (r[a] << (8 - s))) & 255
    elif op == "MULI": r[a] = (r[a] * pow(c, -1, 256)) & 255   # c is always odd
    elif op == "ADDR": r[a] = (r[a] - r[c]) & 255
    elif op == "XORR": r[a] ^= r[c]
    elif op == "SWAP": r[a], r[c] = r[c], r[a]
vow = bytes(r)
print("vow :", vow.decode())

# --- AES-CBC: key = SHA-256(vow), IV = flag.enc[:16] ------------------------
enc = open("x/assets/flag.enc", "rb").read()
flag = subprocess.run(
    ["openssl", "enc", "-d", "-aes-256-cbc",
     "-K", hashlib.sha256(vow).hexdigest(), "-iv", enc[:16].hex()],
    input=enc[16:], capture_output=True).stdout
print("flag:", flag.decode())
