#!/usr/bin/env python3
"""VCD summarizer for fault_line.vcd — structure only, no interpretation.
Usage: python3 parse_vcd.py fault_line.vcd
"""
import sys
from collections import defaultdict

def parse_vcd(path):
    id_to_name = {}
    events = []  # (time_ns, signal_name, value)
    t = 0
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            if line.startswith("$var"):
                parts = line.split()
                # $var wire 1 ! clk $end
                sig_id = parts[3]
                name = parts[4]
                id_to_name[sig_id] = name
            elif line.startswith("#"):
                t = int(line[1:])
            elif line[0] in "01":
                val = line[0]
                sig_id = line[1:]
                name = id_to_name.get(sig_id, sig_id)
                events.append((t, name, val))
    return events

def baud_decode_uart(events, baud=115200):
    """Very rough UART 8N1 decoder for uart_tx (idle high)."""
    bit_ns = 1_000_000_000 / baud
    tx_events = [(t, v) for t, n, v in events if n == "uart_tx"]
    if not tx_events:
        return []
    chars = []
    i = 0
    while i < len(tx_events):
        t, v = tx_events[i]
        if v == "0":  # start bit
            sample_t = t + bit_ns * 1.5
            byte = 0
            for bit in range(8):
                # find signal value at sample_t
                val = "1"
                for (tt, vv) in tx_events:
                    if tt <= sample_t:
                        val = vv
                    else:
                        break
                byte |= (1 if val == "1" else 0) << bit
                sample_t += bit_ns
            chars.append((t, chr(byte) if 32 <= byte < 127 else f"\\x{byte:02x}"))
            # advance past this frame roughly
            next_t = t + bit_ns * 10
            while i < len(tx_events) and tx_events[i][0] < next_t:
                i += 1
        else:
            i += 1
    return chars

def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "fault_line.vcd"
    events = parse_vcd(path)

    print(f"Total transitions: {len(events)}")

    # clk period estimate
    clk_rises = [t for t, n, v in events if n == "clk" and v == "1"]
    if len(clk_rises) > 2:
        periods = [clk_rises[i+1] - clk_rises[i] for i in range(min(5, len(clk_rises)-1))]
        print(f"clk rising edges (first few): {clk_rises[:5]}")
        print(f"Estimated clk period (ns): {periods}")

    # trig edges -> boot attempt boundaries
    trig_events = [(t, v) for t, n, v in events if n == "trig"]
    print(f"\ntrig transitions: {trig_events}")

    # spi_cs low windows (one per SPI_READ)
    cs_events = [(t, v) for t, n, v in events if n == "spi_cs"]
    print(f"\nspi_cs transitions: {len(cs_events)} total")
    cs_windows = []
    start = None
    for t, v in cs_events:
        if v == "0":
            start = t
        elif v == "1" and start is not None:
            cs_windows.append((start, t))
            start = None
    print(f"spi_cs low windows (start,end,width_ns): count={len(cs_windows)}")
    for w in cs_windows:
        print(f"  {w[0]:>6} - {w[1]:>6}  width={w[1]-w[0]}")

    # glitch pulses
    glitch_events = [(t, v) for t, n, v in events if n == "glitch"]
    print(f"\nglitch transitions: {glitch_events}")
    g_pulses = []
    start = None
    for t, v in glitch_events:
        if v == "1":
            start = t
        elif v == "0" and start is not None:
            g_pulses.append((start, t, t - start))
            start = None
    print("glitch pulses (start_ns, end_ns, width_ns):")
    for p in g_pulses:
        print(f"  start={p[0]} end={p[1]} width={p[2]}")

    # uart decode
    print("\nuart_tx decoded (rough, per boot attempt):")
    chars = baud_decode_uart(events)
    text = "".join(c for _, c in chars)
    print(repr(text))

if __name__ == "__main__":
    main()
