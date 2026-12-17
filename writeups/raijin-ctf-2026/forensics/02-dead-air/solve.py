#!/usr/bin/env python3
"""
Solver for RAIJIN CTF 2026 — Dead Air (Forensics)

Full chain:
  1. Carve human.png from HTTP POST /comm_dat_human_traffic in September_29_2087.pcap
  2. Carve AES-128 ZIP trailer appended after PNG IEND (+8 bytes)
  3. Extract stereo MP3 using cracked password 'snowyriver' (7z) and decode to WAV (mpg123)
  4. Demodulate Left channel (Robot 36 Color SSTV, VIS=8, 320x240, 150ms/line) -> sstv.png
  5. Read QR payload (zbarimg), XOR bytes with Right-channel Morse key 0xD9 ('D9,'),
     decode 3-byte UTF-8, and subtract constant codepoint offset 0x7c09 (31753).

Usage:
    python3 solve.py [September_29_2087.pcap]
"""

import glob
import os
import subprocess
import sys
import tempfile
import wave

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.signal import hilbert

ZIP_PASSWORD = "snowyriver"
MORSE_XOR_KEY = 0xD9          # Right-channel 550 Hz Morse: "-.. ----. --..--" ("D9,")
CODEPOINT_OFFSET = 0x7C09     # Constant Unicode offset verified via known prefix "RAIJIN{"


def decode_robot36(wav_path: str, out_png: str) -> None:
    with wave.open(wav_path) as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, ch)

    # Left channel holds Robot 36 SSTV
    x = raw[:, 0].astype(float)
    z = hilbert(x)
    inst_f = np.angle(z[1:] * np.conj(z[:-1])) * (sr / (2 * np.pi))
    inst_f = np.convolve(inst_f, np.ones(10) / 10, mode="same")

    # Line 0 sync pulse starts right after VIS stop bit (~1.41s)
    s0 = int(1.40 * sr)
    sync_idx = np.where(inst_f[s0 : s0 + int(0.05 * sr)] < 1300)[0]
    line0 = s0 + sync_idx[0]

    width, height = 320, 240
    Y = np.zeros((height, width))
    Cr = np.full((height, width), 128.0)
    Cb = np.full((height, width), 128.0)

    def sample_seg(start_s: float, dur_s: float, n: int) -> np.ndarray:
        idx = np.linspace(start_s, start_s + dur_s, n, endpoint=False).astype(int)
        idx = np.clip(idx, 0, len(inst_f) - 1)
        return np.clip((inst_f[idx] - 1500.0) / 800.0 * 255.0, 0, 255)

    line_len = 0.150 * sr  # 150 ms per Robot 36 scanline (7200 samples @ 48 kHz)
    for row in range(height):
        base = line0 + row * line_len
        Y[row] = sample_seg(base + 0.012 * sr, 0.088 * sr, width)   # 9ms sync + 3ms porch, 88ms Y
        c = sample_seg(base + 0.106 * sr, 0.044 * sr, width)        # +4.5ms sep + 1.5ms porch, 44ms C
        if row % 2 == 0:
            Cr[row] = c
        else:
            Cb[row] = c

    Cr[1::2] = Cr[0::2]
    Cb[0::2] = Cb[1::2]

    R = np.clip(Y + 1.402 * (Cr - 128), 0, 255)
    G = np.clip(Y - 0.344136 * (Cb - 128) - 0.714136 * (Cr - 128), 0, 255)
    B = np.clip(Y + 1.772 * (Cb - 128), 0, 255)
    img = np.stack([R, G, B], axis=-1).astype(np.uint8)
    plt.imsave(out_png, img)


def decode_qr_cipher(qr_bytes: bytes) -> str:
    utf8_str = bytes(b ^ MORSE_XOR_KEY for b in qr_bytes).decode("utf-8")
    offset = ord(utf8_str[0]) - ord("R")
    assert offset == CODEPOINT_OFFSET, f"Unexpected offset: {offset:#x}"
    return "".join(chr(ord(c) - offset) for c in utf8_str)


def main() -> None:
    pcap_path = sys.argv[1] if len(sys.argv) > 1 else "September_29_2087.pcap"
    with tempfile.TemporaryDirectory() as tmp:
        # 1. Extract PNG from /comm_dat_human_traffic
        hex_png = subprocess.check_output(
            [
                "tshark", "-r", pcap_path,
                "-Y", 'http.request.uri == "/comm_dat_human_traffic"',
                "-T", "fields", "-e", "http.file_data",
            ],
            text=True,
        ).strip()
        png_bytes = bytes.fromhex(hex_png)

        # 2. Carve appended AES-128 ZIP after PNG IEND (+ 4-byte chunk type + 4-byte CRC)
        iend_end = png_bytes.index(b"IEND") + 8
        zip_path = os.path.join(tmp, "trailer.bin")
        with open(zip_path, "wb") as f:
            f.write(png_bytes[iend_end:])

        # 3. Extract MP3 with 7z and decode to WAV with mpg123
        subprocess.check_call(
            ["7z", "x", f"-p{ZIP_PASSWORD}", f"-o{tmp}", zip_path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        mp3_path = glob.glob(os.path.join(tmp, "**", "*.mp3"), recursive=True)[0]
        wav_path = os.path.join(tmp, "audio.wav")
        subprocess.check_call(
            ["mpg123", "-q", "-w", wav_path, mp3_path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        # 4. Decode Robot 36 SSTV -> sstv.png -> scan QR with zbarimg
        sstv_png = os.path.join(tmp, "sstv.png")
        decode_robot36(wav_path, sstv_png)
        qr_raw = subprocess.check_output(["zbarimg", "--raw", "-q", sstv_png]).rstrip(b"\r\n")

        # 5. XOR with 0xD9 + subtract Unicode offset -> Flag
        print("Flag:", decode_qr_cipher(qr_raw))


if __name__ == "__main__":
    main()
