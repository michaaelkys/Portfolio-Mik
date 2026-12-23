# Field Notebook (OSINT)

**Event:** UNIT7000 CTF | **Category:** Research with public info | **Difficulty:** Hard | **Date solved:** 29 Nov 2026

---

### In plain English
Six lines of coordinates, each written in a different map format, each pointing to a city in the Philippines. I decoded them all, took the first letter of each city to spell a word meaning hidden, then worked out which famous place carries that name.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description
I was handed one page from a field agent's notebook: six lines, no labels. Each line pins one spot in the Philippines. The task: take the first letter of the city or municipality (the LGU, not the barangay or district) each point falls in, in order. The six letters spell a word for something hidden.

```text
1. 51P YN 18972 43423
2. w9zjhb4sy
3. PK13op20LS
4. 51P 303588 1613490
5. 6QR7456C+WQ
6. $GPGGA,063012.00,1449.8840,N,12017.0100,E,1,09,0.9,11.4,M,47.1,M,,*54
```

---

### Reconnaissance
Each line is a **different** coordinate format. I identified them by shape before decoding anything:

| # | String | Format | Tell |
|---|---|---|---|
| 1 | `51P YN 18972 43423` | MGRS | zone + 2-letter 100km square + easting/northing |
| 2 | `w9zjhb4sy` | Geohash | short lowercase base32 string, no spaces |
| 3 | `PK13op20LS` | Maidenhead locator | letters-digits-letters-digits grid pattern |
| 4 | `51P 303588 1613490` | UTM | zone + 6-digit easting + 7-digit northing |
| 5 | `6QR7456C+WQ` | Open Location Code | the `+` is the Plus Code separator |
| 6 | `$GPGGA,...` | NMEA 0183 | `$GPGGA` GPS fix sentence |

The anomaly that framed the whole solve: `51P` shows up in both #1 and #4, so they're the same UTM zone but two different notations, not the same point.

---

### Investigation

1. **NMEA (#6)** is readable by hand. `1449.8840,N` = 14° 49.8840′ = **14.8314° N**; `12017.0100,E` = 120° 17.0100′ = **120.2835° E**.
2. **The rest I decoded in Python.** I implemented each decoder in pure Python from first principles, with no geo libraries (MGRS/UTM inverse Transverse Mercator, geohash base32, OLC grid, Maidenhead). Script in `field-notebook/solve.py`.
3. **Decoded coordinates and the LGU each lands in:**

| # | Format | Lat, Lon | LGU | First letter |
|---|---|---|---|---|
| 1 | MGRS | 11.2414, 125.0057 | Tacloban City | **T** |
| 2 | Geohash | 10.7235, 122.5562 | Iloilo City | **I** |
| 3 | Maidenhead | 13.6281, 123.1872 | Naga City (Cam. Sur) | **N** |
| 4 | UTM | 14.5875, 121.1768 | Antipolo City | **A** |
| 5 | Plus Code | 6.1122, 125.1719 | General Santos City | **G** |
| 6 | NMEA | 14.8314, 120.2835 | Olongapo City | **O** |

4. **Verification:** every point lands essentially on a city centre, which is also the check that my hand-written MGRS and Maidenhead decoders are correct.
5. **Read the acrostic**, lines 1 to 6: **T-I-N-A-G-O**. *Tinago* is Filipino for "hidden", which is exactly "a word for something hidden", so the city list confirms itself.
6. **Find the city for the second half of the flag.** TINAGO was only half the answer; the flag also needed a city, and that was the real wall. My first idea was that the puzzle wanted a city that has a **Barangay Tinago**, so I submitted `U7{tinago_naga}` and `U7{tinago_iloilo}`. Both were wrong (see Pivots).
7. **Re-read *tinago* as a place, not a barangay.** The six letters spell "something hidden", and the most famous "hidden" thing in the Philippines is **Tinago Falls**, literally "the hidden falls". Tinago Falls is the landmark everyone ties to **Iligan City** (Lanao del Norte). That gave `U7{tinago_iligan}`, which was accepted.

---

### Pivots & Dead Ends
- **Tried:** reading line 3 `PK13op20LS` as a Mapcode/geohash variant → **Result:** the alphabet and length didn't fit either → **Why it failed:** it's a Maidenhead extended locator (grid-square pattern), not a mapcode → **Pivot to:** Maidenhead decode, which gave a sane Bicol coordinate.
- **Tried:** mapping each point to its province only → **Result:** fast but useless → **Why it failed:** the puzzle asks for the LGU (city/municipality); the first letters need the city name → **Pivot to:** resolving each coordinate to the actual city.
- **Tried:** calling #4 (14.5875, 121.1768) by nearest big name → **Result:** it sits right on the Antipolo/Taytay/Cainta edge → **What it taught me:** border points need the exact centre; Taytay/Cainta sit ~121.13 (west), the point is ~121.177 = Antipolo → **Pivot to:** Antipolo, whose "A" completes TINAGO.
- **Tried:** MGRS northing straight from the grid letters → **Result:** ambiguous (northing repeats every 2,000 km) → **Why:** you must pick the band that lands in 51P's latitude range → **Pivot to:** constrain to 8–16° N, which fixes Tacloban.
- **Tried:** `U7{tinago_naga}` and `U7{tinago_iloilo}`, reading the city as one with a Barangay Tinago → **Result:** both rejected → **Why it failed:** *tinago* isn't pointing at a barangay name; the puzzle wants the place the word itself is famous for → **Pivot to:** treat TINAGO as a landmark.
- **Tried:** thinking of *tinago* as "hidden" + a landmark → **Result:** **Tinago Falls** ("the hidden falls") in **Iligan City** → `U7{tinago_iligan}` accepted → **What it taught me:** when the decoded word is a common Filipino word, check what famous place carries that name before guessing administrative units.

---

### Solver Script
Full script at `field-notebook/solve.py`. It decodes all six formats to latitude/longitude (no external libraries); the LGU lookup I did by map.

```python
# field-notebook/solve.py: decode six coordinate formats to lat/lon
import math

# ---- #6 NMEA GGA: ddmm.mmmm -> decimal degrees ----
def nmea(coord, deg_len):
    d = float(coord[:deg_len]); m = float(coord[deg_len:]); return d + m/60
# ---- #2 Geohash ----
def geohash(gh):
    b32="0123456789bcdefghjkmnpqrstuvwxyz"; lat=[-90,90]; lon=[-180,180]; even=True
    for c in gh:
        cd=b32.index(c)
        for mask in (16,8,4,2,1):
            if even: lon[0 if cd&mask else 1]=(lon[0]+lon[1])/2
            else:    lat[0 if cd&mask else 1]=(lat[0]+lat[1])/2
            even=not even
    return (lat[0]+lat[1])/2,(lon[0]+lon[1])/2
# ---- #5 Open Location Code ----
def olc(code):
    A="23456789CFGHJMPQRVWX"; code=code.replace("+",""); lat=-90.0; lon=-180.0; r=20.0
    for j in range(0,10,2):
        lat+=A.index(code[j])*r; lon+=A.index(code[j+1])*r; r/=20
    rh=r; rw=r
    for c in code[10:]:
        i=A.index(c); rh/=4; rw/=5; lat+=(i//5)*rh; lon+=(i%5)*rw
    return lat,lon
# ---- #4/#1 UTM inverse ----
def utm(e,n,zone,north=True):
    a=6378137.0; f=1/298.257223563; e2=f*(2-f); k0=0.9996
    x=e-500000.0; y=n-(0 if north else 1e7); m=y/k0
    mu=m/(a*(1-e2/4-3*e2**2/64-5*e2**3/256))
    e1=(1-math.sqrt(1-e2))/(1+math.sqrt(1-e2))
    phi=(mu+(3*e1/2-27*e1**3/32)*math.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*math.sin(4*mu)
         +(151*e1**3/96)*math.sin(6*mu))
    ep2=e2/(1-e2); C=ep2*math.cos(phi)**2; T=math.tan(phi)**2
    N=a/math.sqrt(1-e2*math.sin(phi)**2); R=a*(1-e2)/(1-e2*math.sin(phi)**2)**1.5
    D=x/(N*k0)
    lat=phi-(N*math.tan(phi)/R)*(D**2/2-(5+3*T+10*C-4*C**2-9*ep2)*D**4/24
         +(61+90*T+298*C+45*T**2-252*ep2-3*C**2)*D**6/720)
    lon=(D-(1+2*T+C)*D**3/6+(5-2*C+28*T-3*C**2+8*ep2+24*T**2)*D**5/120)/math.cos(phi)
    return math.degrees(lat), math.degrees(math.radians((zone-1)*6-180+3)+lon)
# ---- #1 MGRS -> UTM easting/northing (zone 51, square YN) ----
def mgrs(zone,sq,e,n):
    cols=["ABCDEFGH","JKLMNPQR","STUVWXYZ"][(zone-1)%3]
    easting=(cols.index(sq[0])+1)*100000+e
    rows=("ABCDEFGHJKLMNPQRSTUV" if zone%2 else "FGHJKLMNPQRSTUVABCDE")
    base=rows.index(sq[1])*100000+n
    for k in range(25):                      # pick the band that lands in 51P (8-16N)
        la,lo=utm(easting,base+2000000*k,zone,True)
        if 8<=la<=16: return la,lo
# ---- #3 Maidenhead extended locator ----
def maiden(loc):
    lon=-180+(ord(loc[0].upper())-65)*20 + int(loc[2])*2 + (ord(loc[4].lower())-97)*(2/24) \
        + int(loc[6])*(2/240) + (ord(loc[8].lower())-97)*(2/5760)
    lat=-90 +(ord(loc[1].upper())-65)*10 + int(loc[3])   + (ord(loc[5].lower())-97)*(1/24) \
        + int(loc[7])*(1/240) + (ord(loc[9].lower())-97)*(1/5760)
    return lat,lon

pts = [
    ("MGRS",     mgrs(51,"YN",18972,43423)),
    ("Geohash",  geohash("w9zjhb4sy")),
    ("Maidenhead", maiden("PK13op20LS")),
    ("UTM",      utm(303588,1613490,51,True)),
    ("Plus Code", olc("6QR7456C+WQ")),
    ("NMEA",     (nmea("1449.8840",2), nmea("12017.0100",3))),
]
for name,(la,lo) in pts:
    print(f"{name:11} {la:.4f}, {lo:.4f}")
# -> Tacloban / Iloilo / Naga / Antipolo / General Santos / Olongapo
#    first letters in line order 1..6 -> T I N A G O
```

---

### Flag
`U7{tinago_iligan}`

---

### Tools Used
- Python 3: hand-rolled decoders for MGRS, UTM, geohash, Maidenhead, Open Location Code, NMEA
- Google Maps: confirming which LGU each coordinate falls in
- Online UTM/MGRS and geohash converters: cross-checking the hand-decoded coordinates

---

### Key Takeaways
- Recognise coordinate formats on sight: MGRS (zone+square+digits), UTM (zone+6/7 digits), geohash (short lowercase), Maidenhead (AA00aa), Plus Code (`+`), NMEA (`$GPGGA`).
- Map to the exact administrative unit the puzzle asks for; border points need the city centre, not the province.
- A decoded word can be a clue in its own right: TINAGO pointed to Tinago Falls, so the city came from the landmark, not from a barangay list.
- The target answer doubles as a checksum: a real word falling out of the first letters means the city list is right.
- Next time I'd script the whole convert-and-plot step and drop the points on a map in one pass instead of checking cities one by one.
