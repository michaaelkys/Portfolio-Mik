#!/usr/bin/env python3
"""Linear disassembler for the Kestrel-16 ISA (kestrel16_datasheet.md).
Usage: python3 disasm_kestrel16.py stm_firmware.bin [start] [end]
"""
import sys

def u16(data, off):
    return data[off] | (data[off + 1] << 8)

def disasm(data, start=0x0000, end=0x0220):
    off = start
    while off < end and off + 1 < len(data):
        word = u16(data, off)
        op = (word >> 12) & 0xF
        rd = (word >> 8) & 0xF
        rs = (word >> 4) & 0xF
        imm4 = word & 0xF
        imm8 = word & 0xFF
        addr = off

        if op == 0x0:
            print(f"{addr:04x}: NOP")
            off += 2
        elif op == 0x1:
            print(f"{addr:04x}: LI r{rd}, {imm8:#04x}   ; '{chr(imm8) if 32<=imm8<127 else '.'}'")
            off += 2
        elif op == 0x2:
            print(f"{addr:04x}: MOV r{rd}, r{rs}")
            off += 2
        elif op == 0x3:
            print(f"{addr:04x}: ADD r{rd}, r{rs}")
            off += 2
        elif op == 0x4:
            print(f"{addr:04x}: XOR r{rd}, r{rs}")
            off += 2
        elif op == 0x5:
            print(f"{addr:04x}: AND r{rd}, r{rs}")
            off += 2
        elif op == 0x6:
            print(f"{addr:04x}: OR  r{rd}, r{rs}")
            off += 2
        elif op == 0x7:
            print(f"{addr:04x}: SHL r{rd}, {imm4}")
            off += 2
        elif op == 0x8:
            print(f"{addr:04x}: SHR r{rd}, {imm4}")
            off += 2
        elif op == 0x9:
            print(f"{addr:04x}: LD  r{rd}, [r{rs}]")
            off += 2
        elif op == 0xA:
            print(f"{addr:04x}: ST  [r{rd}], r{rs}")
            off += 2
        elif op == 0xB:
            imm16 = u16(data, off + 2)
            print(f"{addr:04x}: LDI r{rd}, {imm16:#06x}")
            off += 4
        elif op == 0xC:
            addr16 = u16(data, off + 2)
            print(f"{addr:04x}: JMP {addr16:#06x}")
            off += 4
        elif op == 0xD:
            addr16 = u16(data, off + 2)
            print(f"{addr:04x}: JZ  r{rd}, {addr16:#06x}   <-- CONDITIONAL BRANCH (glitch target candidate)")
            off += 4
        elif op == 0xE:
            addr16 = u16(data, off + 2)
            print(f"{addr:04x}: JNZ r{rd}, {addr16:#06x}   <-- CONDITIONAL BRANCH (glitch target candidate)")
            off += 4
        elif op == 0xF:
            names = {0x01: "OUT", 0x02: "SPI_READ", 0x03: "FLASH_LOCK", 0x04: "EXIT"}
            name = names.get(imm8, f"UNKNOWN({imm8:#04x})")
            print(f"{addr:04x}: SYS {imm8:#04x}         ; {name}")
            off += 2
        else:
            print(f"{addr:04x}: ??? word={word:#06x}")
            off += 2

if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "stm_firmware.bin"
    start = int(sys.argv[2], 0) if len(sys.argv) > 2 else 0x0000
    end = int(sys.argv[3], 0) if len(sys.argv) > 3 else 0x0220
    data = open(path, "rb").read()
    disasm(data, start, end)
