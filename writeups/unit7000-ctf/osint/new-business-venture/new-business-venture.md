# New Business Venture (OSINT)

**Event:** UNIT7000 CTF | **Category:** Research with public info | **Difficulty:** Medium | **Date solved:** 29 Nov 2026

> **One of the hardest challenges of the event for me.** The photo had its GPS stripped, the rickshaw wasn't even in the frame, and the one sign that could have named the town was hidden. The whole solve came down to geolocating a small roadside stall from its brand name alone.

---

### In plain English
Starting from one photo of a roadside food stall with its location data removed, I worked out which town it was in and found a vehicle dealer's public phone number there, using only information anyone can look up.

> A **flag** is the secret code word hidden in each challenge. Finding it proves the challenge was solved.

### The detailed walkthrough
The rest of this page is the step-by-step version, with the commands I used.

---

### Challenge Description

```text
White Ride
A 3-wheeler white rickshaw was for sale. But all I got is the picture of a chicken joy
food stall where we ate. Can you help me identify the company and their phone number?
Flag format: U7{DEALERSHIPNAME_MOBILENUMBER}
```

Given: one photo (`jolobee.jpg`) of a roadside fried-chicken stall.


---

### Reconnaissance
1. Ran the metadata/forensics pass on the image first:
   ```python
   from PIL import Image, ExifTags
   im = Image.open('jolobee.jpg'); ex = im.getexif()
   # IFD0 / get_ifd(0x8769) EXIF / get_ifd(0x8825) GPS
   ```
   - Device **iPhone 15 Pro Max**, taken **2026-02-16 14:14:35**, offset **+08:00** → Philippines.
   - **GPS IFD empty**: coordinates stripped. No trailing data after `FFD9`, nothing in XMP, nothing in `strings`. The answer is not in the file.
2. Read the scene by zooming the 3024×4032 original region by region:
   - Stall is **"JoLo Fried Chicken House / JoLobee"**: a Jollibee knockoff (bee mascot, "Chicken Joy", "Sarap to the bones").
   - Behind it a **"\_\_\_ VULCANIZING SHOP"** banner: name occluded by the Jolobee signboard.
   - **No rickshaw in frame.** So the dealer is found by *location*, not read off the photo.

**The anomaly:** GPS is stripped, so the brand names in the frame are the real coordinates. The stall geolocates the area; the dealer is a nearby business.

---

### Investigation
1. Googled `"JoLo Fried Chicken House"` → a small franchise in **Zamboanga del Norte** (branches: Liloy/Brgy Compra, Dapitan, Polanco, Piñan). Region matches UNIT7000 = *Zamboanga* group.
2. Searched `white rickshaw OR tricycle dealer "Zamboanga del Norte"` → **28 ARC Trading**, a motorcycle **and three-wheeler** dealer (sells the white TVS King auto-rickshaw), advertising "unit for sale + mobile number" along ZDN national highways.
3. 28 ARC has a branch in nearly every ZDN town, each with its own number, so the flag depends on the **stall's town**. Cross-referenced JoLo towns against 28 ARC towns; only two overlap:

   | Town | 28 ARC branch | Number |
   |---|---|---|
   | **Liloy** (P3 Fatima, National Highway, "besides PlayStation") | 28 ARC Trading Liloy | **09461090951** |
   | Dapitan (Bagting) | 28 ARC Trading Dapitan | 09633335559 |

4. The photo is an unmistakably **rural national-highway** scene (roadside coconut palms, open cement road, tin-roof tire shop), which fits rural **Liloy**, not the urban Dapitan city centre. Chose Liloy → confirmed correct.

---

### Pivots & Dead Ends
- **Tried:** reading the dealership + number straight off the photo → **Result:** no rickshaw and no dealer signage in frame; the hanging tarps ("LOWEST ANG PRICE") were sun-blown and unreadable → **Why it failed:** "all I got is the picture of the stall", so the rickshaw isn't shown → **Pivot to:** treat it as geolocation: find the dealer near the stall's town.
- **Tried:** reading the **vulcanizing shop name** to pin the exact town → **Result:** the name is physically hidden behind the Jolobee signboard → **Pivot to:** narrow the town by scene type (rural vs urban) instead.
- **Tried:** Google Maps for a pin of the stall → **Result:** no listing (too small) → **Pivot to:** town-by-intersection (JoLo ∩ 28 ARC = {Liloy, Dapitan}) + rural-scene tiebreak → Liloy.

---

### Flag
`U7{28ARCTRADING_09461090951}`

---

### Tools Used
- Python (PIL): EXIF/GPS extraction, high-res crop & zoom of signage
- `strings`: scan file for embedded flag/number (negative)
- Google Search: identify the chain, the dealer, and branch numbers

---

### Key Takeaways
- Run the metadata pass first; when GPS is stripped, the **brand names in the frame** are the coordinates.
- Geolocate by **intersection**: list the towns a chain and a second local business each operate in, and take the overlap.
- One readable brand (JoLo) was enough once the overlap collapsed to two towns and the landscape (rural vs urban) broke the tie.
