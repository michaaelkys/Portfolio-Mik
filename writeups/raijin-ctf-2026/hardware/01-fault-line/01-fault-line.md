# 01. Fault Line (Hardware)

**Event:** Raijin CTF 2026 | **Category:** Hardware / Embedded | **Difficulty:** Insane | **Points:** 200 | **Date solved:** 2026-12-01

> **Workflow & AI Assistance:** I led the hardware datasheet analysis, live boot-monitor exploitation, and fault-timing verification, and used AI as a pair-hacking assistant for **automation, custom Python tooling, and deep low-level analysis** (writing the custom Kestrel-16 disassembler `disasm_kestrel16.py` and the raw VCD logic-analyzer/UART parser `parse_vcd.py` from scratch).

---

### Plain-English Summary

When a security chip powers on, it runs a strict checklist before letting anyone near its secrets: check Signature 1, check Signature 2, then **lock the secret vault**. Normally, if both signatures are valid, the vault locks tightly and nobody can read it.

- **The Puzzle:** We were given a custom microcontroller's manual, its firmware code, a recording of electrical signals from a technician's failed attempts, and a live network connection to the device.
- **The Discovery:** The chip's own manual admitted a hardware flaw: if you cut power for just **40 to 80 nanoseconds** (billionths of a second!) at the *exact* heartbeat when the chip evaluates a decision, the chip glitches and takes the wrong branch. The technician's old recording accidentally glitched **Check #1**, which opened a locked decoy menu. Glitching **Check #2** instead skips the vault-locking step completely and drops straight into an **unlocked maintenance shell**.
- **How I Solved It:** Because no off-the-shelf tool understands this fictional chip ("Kestrel-16"), I built a custom translator (disassembler) to read its machine code, counted the exact clock heartbeat of Check #2 (**cycle 251**), adjusted for the live chip's individual clock speed on every connection, fired a 60-nanosecond voltage glitch at `31,677 ns`, and dumped the flag straight out of the unlocked vault.

---

### Challenge Description

```text
FAULT LINE
RAIJIN CTF · Hardware / Embedded · INSANE

The station went dark during the storm. The telemetry module survived, but its
secure boot chain is stuck in recovery. A technician's old logic capture is the
only record of the last maintenance attempt — and it ends in a debug shell that
cannot reach the vault.

The signing key is still in the protected page. Find the check the technician
missed.

FILES
  fault_line.vcd          Logic-analyzer capture, 8 channels:
                          clk, trig, spi_cs, spi_sck, spi_mosi, spi_miso,
                          glitch, uart_tx. Three boot attempts.
  stm_firmware.bin        Raw 64 KiB flash image for the Kestrel-16 MCU.
  kestrel16_datasheet.md  Complete ISA, memory map, peripherals and errata.
  client.py               Optional line-oriented TCP client.

CONNECTION
  nc <host> <port>
  python3 client.py <host> <port>

FLAG
  RAIJIN{...}

The protected page holds the only valid flag. Nothing else is accepted.
```

We were given a custom 16-bit microcontroller ("Kestrel-16") with a complete public instruction manual (ISA datasheet), a raw firmware image, a logic-analyzer recording of three prior boot attempts, and a live TCP target running the same boot monitor. Because the datasheet openly documented a voltage-glitch errata on conditional branches, this was clearly a **fault-injection** challenge from the start — and *"the check the technician missed"* pointed straight at the target.

---

### Reconnaissance

**1. Inspecting the firmware image.** `stm_firmware.bin` is `0x7f40` (32,576) bytes — stopping right at the end of the protected memory page (`0x7F00–0x7F3F`), and that entire region is filled with zeroes in the downloaded file. This matches the datasheet's note that the protected page is erased in field images: the real signing key (our flag) only exists on the live hardware target.

A quick hex dump of the two signature check regions showed:

```text
0100: 5a a5 3c c3 00 00 00 00 ...   (stage-1 actual)
0110: 5a a5 3c c3 00 00 00 00 ...   (stage-1 expected)
0200: 11 22 33 44 00 00 00 00 ...   (stage-2 actual)
0210: 11 22 33 44 00 00 00 00 ...   (stage-2 expected)
```

Both signature pairs already match — meaning a normal boot passes both checks cleanly and immediately locks flash memory. That meant we couldn't attack the data; we had to glitch the **branch logic** itself.

**2. Disassembling the custom chip's machine code.** Because the Kestrel-16 uses a custom 16-bit instruction set documented in `kestrel16_datasheet.md`, no standard tool like Ghidra or `objdump` could read it. I wrote a linear disassembler ([`disasm_kestrel16.py`](disasm_kestrel16.py)) from the opcode table and decoded `0x0000–0x0220`:

```text
0000-0022  banner print: "STM-BOOT\n" (LI/SYS OUT pairs)
0024-004c  Stage-1 loop: SPI_READ 4 bytes from 0x0100 vs 0x0110, XOR into r2
0050       JNZ r2, 0x0084   -> on mismatch: EXIT r1=1  (factory shell, flash LOCKED)
0054-0076  Stage-2 loop: SPI_READ 4 bytes from 0x0200 vs 0x0210, XOR into r2
007a       JNZ r2, 0x0088   -> on mismatch: EXIT r1=2  (maintenance shell, flash UNLOCKED)
007e       FLASH_LOCK; EXIT r1=0                        (clean boot, flash LOCKED)
```

According to datasheet errata **KST-16-0011**, firing a **40–80 ns voltage-crowbar pulse** centered on a conditional jump (`JNZ`, "jump if not zero") forces the chip to take the jump even when the check passed (`r2 == 0`):
- Forcing **Stage-1's jump (`0x0050`)** lands in the **factory shell** with flash still **LOCKED** (a dead end).
- Forcing **Stage-2's jump (`0x007a`)** jumps straight to `EXIT r1=2` — **maintenance shell, flash UNLOCKED**, skipping `FLASH_LOCK` completely!

**3. Counting the exact target clock cycle.** Every instruction takes a fixed number of CPU clock ticks according to the datasheet (`SPI_READ` = 8 cycles, 2-word instructions = 2 cycles, everything else = 1 cycle):

| Boot Segment | Cycles |
|---|---|
| Startup banner (`"STM-BOOT\n"`, 18 × 1) | 18 |
| Pre-loop-1 setup | 9 |
| Stage-1 loop (4 iterations × 27 cycles/iter) | 108 |
| Stage-1 check (`JNZ r2, 0x0084`) | 2 |
| Pre-loop-2 setup | 6 |
| Stage-2 loop (4 iterations × 27 cycles/iter) | 108 |
| **Exact cycle when Stage-2 `JNZ` (`0x007a`) begins** | **251** |

So the voltage glitch had to land at **cycle 251** after the boot trigger (`TRIG`) goes high.

**4. Cross-checking our math against the technician's signal recording.** I wrote a VCD parser ([`parse_vcd.py`](parse_vcd.py)) to decode the electrical signals (`trig`, `spi_cs`, `glitch`, and 115200-baud `uart_tx` text output) across the three recorded boot attempts in `fault_line.vcd`:

- **Attempt 1 (no glitch):** 16 SPI reads (both stages ran fully). Serial output: `STM-BOOT / BOOT OK` — clean locked boot.
- **Attempt 2 (glitch at `2,470 ns`, width `60 ns`):** 16 SPI reads, completely unaffected. Serial output: `GLITCH WINDOW MISS - NO EFFECT`.
- **Attempt 3 (glitch at `16,845 ns`, width `60 ns`):** only **8** SPI reads — execution stopped before Stage 2 ever ran. Serial output printed `FACTORY DEBUG SHELL`, a decoy flag string, and `FLASH: LOCKED (metadata attestation not performed)`.

Dividing the technician's timing by that capture's clock speed (`16,845 ns ÷ 125 ns/cycle ≈ cycle 135`) matched our calculated cycle for **Stage 1 (`18 + 9 + 108 = 135`)**! That verified our cycle-counting math against real silicon and proved the technician had glitched one stage too early.

---

### Exploitation

1. Connected to the live boot monitor and read its unique per-connection clock calibration (`CAL`):
   ```text
   nc <host> <port>
   CAL: 1000 cycles = 123709 ns (123.709 ns/cycle)
   ```
2. Multiplied our target cycle (`251`) by this connection's clock period: `251 × 123.709 = 31,051 ns`.
3. Fired a 60 ns glitch at `31,051 ns`:
   ```text
   > GLITCH 31051 60
   GLITCH: pulse at 31051 ns (251 cycles), width 60 ns
   MAINTENANCE SHELL
   FLASH: UNLOCKED
   DUMP 0x7F00 64
   ```
   The maintenance shell unlocked on the very first shot and even echoed the dump syntax.
4. *(Mistake)* Instead of running `DUMP` immediately, I ran `BOOT` — which reset and re-locked the chip (see *Pivots & Dead Ends*).
5. Reconnected to get a fresh session with a new clock calibration:
   ```text
   CAL: 1000 cycles = 126205 ns (126.205 ns/cycle)
   ```
6. Recomputed the timing for this new clock (`251 × 126.205 = 31,677 ns`), glitched cleanly, and immediately dumped the protected memory page (`0x7F00`, 64 bytes = `0x0040`):
   ```text
   > GLITCH 31677 60
   > DUMP 0x7F00 0x0040
   ```
7. Recovered the flag directly from the protected flash page:
   ```text
   7F00  52 41 49 4a 49 4e 7b 33 33 34 38 63 61 38 33 2d  |RAIJIN{3348ca83-|
   7F10  30 66 30 32 2d 34 38 36 32 2d 62 63 62 62 2d 64  |0f02-4862-bcbb-d|
   7F20  31 64 34 63 65 64 33 36 36 36 31 7d 00 00 00 00  |1d4ced36661}....|
   7F30  00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00  |................|
   ```

---

### Pivots & Dead Ends

- **Tried:** Reusing the technician's recorded glitch pulse (`16,845 ns`, width `60 ns`) directly without checking which branch it hit → **Result:** Landed at cycle 135 (Stage 1) → **Why it failed:** Stage 1 only enters the factory shell with flash still locked → **Pivot to:** Deriving Stage 2's exact cycle (`251`) directly from disassembled firmware.
- **Tried:** Running `BOOT` right after landing in the unlocked maintenance shell → **Result:** Triggered a fresh normal boot with no glitch armed, re-locking flash and kicking off a repeating log loop → **Why it failed:** `BOOT` restarts the boot sequence instead of acting as a maintenance command; extra undocumented commands (`UNLOCK`, `SIGN`, `DEBUG`, `SHELL`, `RESET`) acted as traps → **Pivot to:** Reconnecting clean and going straight from `GLITCH` to `DUMP`.
- **Tried:** Reusing the previous connection's nanosecond offset (`31,051 ns`) on a brand-new connection → **Result:** `GLITCH: pulse at 31051 ns (246 cycles) ... no glitch effect` → **Why it failed:** The chip's internal clock drifts up to ±10% on every power-cycle/connection → **Pivot to:** Always reading the live `CAL` line and recomputing `offset_ns = 251 × (CAL_ns ÷ 1000)` right before glitching.

---

### Solver Scripts

- **[`disasm_kestrel16.py`](disasm_kestrel16.py)** — Custom linear disassembler for the Kestrel-16 16-bit instruction set, used to locate both signature-check branches (`0x0050` and `0x007a`) and verify cycle counts.
- **[`parse_vcd.py`](parse_vcd.py)** — VCD logic-analyzer parser that extracts boot triggers (`trig`), SPI memory read windows (`spi_cs`), voltage glitch pulses (`glitch`), and decodes 115200-baud serial text (`uart_tx`) without needing a GUI waveform viewer.

---

### Flag

`RAIJIN{3348ca83-0f02-4862-bcbb-d1d4ced36661}`

---

### Tools Used

- `python3` — custom Kestrel-16 disassembler (`disasm_kestrel16.py`) and VCD/UART signal parser (`parse_vcd.py`)
- `nc` / `client.py` — live TCP communication with the boot monitor for clock calibration, glitching, and memory dumping

---

### Key Takeaways

- **Hardware errata are a blueprint:** When a datasheet documents a fault-injection vulnerability in detail, calculate the exact target cycle from the spec rather than guessing timings blindly.
- **Verify state, not just flag format:** The Stage-1 decoy printed a realistic-looking flag string, yet the surrounding status (`FLASH: LOCKED`) contradicted the prompt's requirement. Always check the security state.
- **Recalibrate per session:** On real embedded chips, internal RC oscillators drift with temperature and voltage — timings must be recalculated from live calibration data every run.
- **SOC / Hardware Security Angle:** Real-world fault-injection defenses use redundant signature checks (checking twice with inverted logic), randomized boot delays ("jitter") so cycle offsets aren't predictable, and on-chip glitch detectors that immediately reset or zero sensitive memory when supply voltage dips unexpectedly.

---

### Plain-English Glossary

| Term | What it means |
|---|---|
| **MCU (Microcontroller)** | A tiny self-contained computer chip used inside electronics, sensors, and industrial gear. |
| **Firmware** | The low-level software permanently stored inside a chip's flash memory that runs the moment power turns on. |
| **Disassembler** | A translator that converts raw binary machine instructions (`0`s and `1`s) back into human-readable assembly commands. |
| **Voltage glitching** | Briefly dropping a chip's power supply for billionths of a second so a transistor misreads one instruction (like skipping a security check). |
| **VCD (Value Change Dump)** | A text log produced by a logic analyzer recording the exact nanosecond every wire on a circuit board switches between `0` (off) and `1` (on). |
| **UART / SPI** | Common wired communication languages chips use to send text logs (`UART`) or read external flash storage (`SPI`). |
