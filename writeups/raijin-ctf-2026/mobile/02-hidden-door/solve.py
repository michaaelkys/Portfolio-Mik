#!/usr/bin/env python3
"""
Raijin CTF 2026 - Hidden Door (Mobile / RE + API)

The app lets the *client* generate its own secret + instance id and register
them with the server. Entry is proven by an HMAC chain derived from that
secret alone - the knock/keeper/deep-link machinery on the device is never
checked server-side. So we register our own secret and answer the challenge
directly over HTTP. No emulator required.

Usage:
    python3 solve.py http://<instance-host>:<port>
"""
import sys, json, hmac, hashlib, secrets, urllib.request

BASE = sys.argv[1].rstrip("/")

def d(h):   # app hides its constants with a single-byte XOR (0x5A)
    return bytes(int(h[i:i+2], 16) ^ 0x5A for i in range(0, len(h), 2)).decode()
KNOCK = d("3134353931")                 # "knock"
OPEN  = d("60352a3f3460")               # ":open:"
TOKEN = d("313f3f2a3f28772e35313f34")   # "keeper-token"

def mac(secret_hex, msg, n):            # HMAC-SHA256(key=bytes(secret), msg)[:n] hex chars
    return hmac.new(bytes.fromhex(secret_hex), msg.encode(), hashlib.sha256).hexdigest()[:n]

def token(s):   return mac(s, TOKEN, 12)
def knock(s, i): return mac(s, KNOCK + str(i), 8)
def chain(s):   return mac(s, knock(s, 1) + knock(s, 2) + knock(s, 3), 12)
def resp(s, c): return mac(s, c + OPEN + token(s) + ":" + chain(s), 16)

def post(path, obj):
    r = urllib.request.Request(BASE + path, data=json.dumps(obj).encode(),
                               headers={"Content-Type": "application/json"}, method="POST")
    return urllib.request.urlopen(r, timeout=10).read().decode()

def get(path):
    return urllib.request.urlopen(BASE + path, timeout=10).read().decode()

iid    = secrets.token_hex(4)           # 4 bytes, like Door.iid()
secret = secrets.token_hex(32)          # 32 bytes, like Door.secret()
print("iid    =", iid)
print("secret =", secret)

print("register:", post("/api/register", {"iid": iid, "secret": secret}))
c = json.loads(get(f"/api/challenge?iid={iid}"))["c"]
print("challenge c =", c)
out = json.loads(post("/api/open", {"iid": iid, "c": c, "resp": resp(secret, c)}))
print("open ->", json.dumps(out))
print("\nFLAG:", out.get("flag", out.get("message", "?")))
