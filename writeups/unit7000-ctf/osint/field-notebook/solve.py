#!/usr/bin/env python3
# 01-field-notebook/solve.py
# Decode six different coordinate formats to latitude/longitude (no external libraries).
# The LGU (city/municipality) each point falls in was then looked up on a map;
# the first letters of those cities, in line order, spell the answer word.
import math

# ---- #6 NMEA GGA: ddmm.mmmm -> decimal degrees ----
def nmea(coord, deg_len):
    d = float(coord[:deg_len]); m = float(coord[deg_len:]); return d + m / 60

# ---- #2 Geohash ----
def geohash(gh):
    b32 = "0123456789bcdefghjkmnpqrstuvwxyz"
    lat = [-90.0, 90.0]; lon = [-180.0, 180.0]; even = True
    for c in gh:
        cd = b32.index(c)
        for mask in (16, 8, 4, 2, 1):
            if even: lon[0 if cd & mask else 1] = (lon[0] + lon[1]) / 2
            else:    lat[0 if cd & mask else 1] = (lat[0] + lat[1]) / 2
            even = not even
    return (lat[0] + lat[1]) / 2, (lon[0] + lon[1]) / 2

# ---- #5 Open Location Code (Plus Code) ----
def olc(code):
    A = "23456789CFGHJMPQRVWX"; code = code.replace("+", "")
    lat = -90.0; lon = -180.0; r = 20.0
    for j in range(0, 10, 2):
        lat += A.index(code[j]) * r; lon += A.index(code[j + 1]) * r; r /= 20
    rh = r; rw = r
    for c in code[10:]:
        i = A.index(c); rh /= 4; rw /= 5; lat += (i // 5) * rh; lon += (i % 5) * rw
    return lat, lon

# ---- #4/#1 UTM inverse (WGS84) ----
def utm(e, n, zone, north=True):
    a = 6378137.0; f = 1 / 298.257223563; e2 = f * (2 - f); k0 = 0.9996
    x = e - 500000.0; y = n - (0 if north else 1e7); m = y / k0
    mu = m / (a * (1 - e2 / 4 - 3 * e2**2 / 64 - 5 * e2**3 / 256))
    e1 = (1 - math.sqrt(1 - e2)) / (1 + math.sqrt(1 - e2))
    phi = (mu + (3*e1/2 - 27*e1**3/32) * math.sin(2*mu)
           + (21*e1**2/16 - 55*e1**4/32) * math.sin(4*mu)
           + (151*e1**3/96) * math.sin(6*mu))
    ep2 = e2 / (1 - e2); C = ep2 * math.cos(phi)**2; T = math.tan(phi)**2
    N = a / math.sqrt(1 - e2 * math.sin(phi)**2)
    R = a * (1 - e2) / (1 - e2 * math.sin(phi)**2)**1.5
    D = x / (N * k0)
    lat = phi - (N * math.tan(phi) / R) * (D**2/2 - (5 + 3*T + 10*C - 4*C**2 - 9*ep2)*D**4/24
          + (61 + 90*T + 298*C + 45*T**2 - 252*ep2 - 3*C**2)*D**6/720)
    lon = (D - (1 + 2*T + C)*D**3/6 + (5 - 2*C + 28*T - 3*C**2 + 8*ep2 + 24*T**2)*D**5/120) / math.cos(phi)
    return math.degrees(lat), math.degrees(math.radians((zone-1)*6 - 180 + 3) + lon)

# ---- #1 MGRS -> UTM easting/northing ----
def mgrs(zone, sq, e, n):
    cols = ["ABCDEFGH", "JKLMNPQR", "STUVWXYZ"][(zone - 1) % 3]
    easting = (cols.index(sq[0]) + 1) * 100000 + e
    rows = "ABCDEFGHJKLMNPQRSTUV" if zone % 2 else "FGHJKLMNPQRSTUVABCDE"
    base = rows.index(sq[1]) * 100000 + n
    for k in range(25):                       # choose the 2000 km band inside 51P (8-16 N)
        la, lo = utm(easting, base + 2000000 * k, zone, True)
        if 8 <= la <= 16:
            return la, lo

# ---- #3 Maidenhead extended locator ----
def maiden(loc):
    lon = (-180 + (ord(loc[0].upper()) - 65) * 20 + int(loc[2]) * 2
           + (ord(loc[4].lower()) - 97) * (2/24) + int(loc[6]) * (2/240)
           + (ord(loc[8].lower()) - 97) * (2/5760))
    lat = (-90 + (ord(loc[1].upper()) - 65) * 10 + int(loc[3])
           + (ord(loc[5].lower()) - 97) * (1/24) + int(loc[7]) * (1/240)
           + (ord(loc[9].lower()) - 97) * (1/5760))
    return lat, lon

points = [
    ("1 MGRS",       mgrs(51, "YN", 18972, 43423)),      # Tacloban
    ("2 Geohash",    geohash("w9zjhb4sy")),               # Iloilo
    ("3 Maidenhead", maiden("PK13op20LS")),               # Naga
    ("4 UTM",        utm(303588, 1613490, 51, True)),     # Antipolo
    ("5 Plus Code",  olc("6QR7456C+WQ")),                 # General Santos
    ("6 NMEA",       (nmea("1449.8840", 2), nmea("12017.0100", 3))),  # Olongapo
]
for name, (la, lo) in points:
    print(f"{name:13} {la:.4f}, {lo:.4f}")
# First letters of the cities, line order 1..6 -> T I N A G O
