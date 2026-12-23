"use strict";

const WRITEUPS = [

  {
    slug: "last-shift-at-the-chrome-shrine",
    num: "01",
    title: "Last Shift at the Chrome Shrine",
    event: "raijin",
    category: "Forensics",
    difficulty: null,
    points: 200,
    date: "2026-12-03",
    dir: "raijin-ctf-2026/forensics/01-last-shift-at-the-chrome-shrine/",
    md: "raijin-ctf-2026/forensics/01-last-shift-at-the-chrome-shrine/01-last-shift-at-the-chrome-shrine.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "USB HID nibble & differential XOR solver" }
    ]
  },
  {
    slug: "dead-air",
    num: "02",
    title: "Dead Air",
    event: "raijin",
    category: "Forensics",
    difficulty: null,
    points: 200,
    date: "2026-12-03",
    dir: "raijin-ctf-2026/forensics/02-dead-air/",
    md: "raijin-ctf-2026/forensics/02-dead-air/02-dead-air.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Full PCAP -> ZIP -> SSTV -> QR solver" },
      { label: "spec.jpg", path: "img/spec.jpg", type: "image", desc: "Stereo spectrogram (SSTV + Morse)" },
      { label: "sstv.jpg", path: "img/sstv.jpg", type: "image", desc: "Decoded Robot 36 SSTV QR code" }
    ]
  },
  {
    slug: "fault-line",
    num: "03",
    title: "Fault Line",
    event: "raijin",
    category: "Hardware",
    difficulty: "Insane",
    points: 200,
    date: "2026-12-01",
    dir: "raijin-ctf-2026/hardware/01-fault-line/",
    md: "raijin-ctf-2026/hardware/01-fault-line/01-fault-line.md",
    assets: [
      { label: "disasm_kestrel16.py", path: "disasm_kestrel16.py", type: "code", desc: "Custom Kestrel-16 16-bit disassembler" },
      { label: "parse_vcd.py", path: "parse_vcd.py", type: "code", desc: "Logic-analyzer VCD & UART parser" }
    ]
  },
  {
    slug: "wick",
    num: "04",
    title: "Wick",
    event: "raijin",
    category: "Mobile",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-01",
    dir: "raijin-ctf-2026/mobile/01-wick/",
    md: "raijin-ctf-2026/mobile/01-wick/01-wick.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Cert key derivation & reverse-VM solver" }
    ]
  },
  {
    slug: "hidden-door",
    num: "05",
    title: "Hidden Door",
    event: "raijin",
    category: "Mobile",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-01",
    dir: "raijin-ctf-2026/mobile/02-hidden-door/",
    md: "raijin-ctf-2026/mobile/02-hidden-door/02-hidden-door.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Direct HTTP HMAC-chain protocol solver" }
    ]
  },
  {
    slug: "jeepney-dispatch",
    num: "06",
    title: "Jeepney Dispatch",
    event: "raijin",
    category: "Pwn",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-02",
    dir: "raijin-ctf-2026/pwn/01-jeepney-dispatch/",
    md: "raijin-ctf-2026/pwn/01-jeepney-dispatch/01-jeepney-dispatch.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Pure-socket ret2win + stack alignment exploit" }
    ]
  }
  ,
  {
    slug: "gatekeeper",
    event: "unit7000",
    num: "01",
    title: "Gatekeeper",
    category: "Boot2Root",
    difficulty: "Medium",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/boot2root/gatekeeper/",
    md: "unit7000-ctf/boot2root/gatekeeper/gatekeeper.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "phalanx-cipher",
    event: "unit7000",
    num: "02",
    title: "Phalanx Cipher",
    category: "Crypto",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/cryptography/phalanx-cipher/",
    md: "unit7000-ctf/cryptography/phalanx-cipher/phalanx-cipher.md",
    assets: []
  },
  {
    slug: "whispers-in-the-wire",
    event: "unit7000",
    num: "03",
    title: "Whispers in the Wire",
    category: "Forensics",
    difficulty: "Hard",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/forensics/whispers-in-the-wire/",
    md: "unit7000-ctf/forensics/whispers-in-the-wire/whispers-in-the-wire.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "shield-metadata",
    event: "unit7000",
    num: "04",
    title: "Shield Metadata",
    category: "Forensics",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/forensics/shield-metadata/",
    md: "unit7000-ctf/forensics/shield-metadata/shield-metadata.md",
    assets: [
      { label: "01-shield.png", path: "img/01-shield.png", type: "image", desc: "The shield image" }
    ]
  },
  {
    slug: "hextravaganza",
    event: "unit7000",
    num: "05",
    title: "HEXtravaganza",
    category: "Forensics",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/forensics/hextravaganza/",
    md: "unit7000-ctf/forensics/hextravaganza/hextravaganza.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "field-notebook",
    event: "unit7000",
    num: "06",
    title: "Field Notebook",
    category: "OSINT",
    difficulty: "Hard",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/osint/field-notebook/",
    md: "unit7000-ctf/osint/field-notebook/field-notebook.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "cards-are-for-nerds",
    event: "unit7000",
    num: "07",
    title: "Cards are for Nerds",
    category: "OSINT",
    difficulty: "Medium",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/osint/cards-are-for-nerds/",
    md: "unit7000-ctf/osint/cards-are-for-nerds/cards-are-for-nerds.md",
    assets: []
  },
  {
    slug: "new-business-venture",
    event: "unit7000",
    num: "08",
    title: "New Business Venture",
    category: "OSINT",
    difficulty: "Medium",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/osint/new-business-venture/",
    md: "unit7000-ctf/osint/new-business-venture/new-business-venture.md",
    assets: []
  },
  {
    slug: "thefounder",
    event: "unit7000",
    num: "09",
    title: "TheFounder",
    category: "OSINT",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/osint/thefounder/",
    md: "unit7000-ctf/osint/thefounder/thefounder.md",
    assets: []
  },
  {
    slug: "to-print-or-not-to-print",
    event: "unit7000",
    num: "10",
    title: "To Print or Not to Print",
    category: "Reversing",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/reversing/to-print-or-not-to-print/",
    md: "unit7000-ctf/reversing/to-print-or-not-to-print/to-print-or-not-to-print.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "fort-pilar-archive",
    event: "unit7000",
    num: "11",
    title: "Fort Pilar Archive",
    category: "Web",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/web/fort-pilar-archive/",
    md: "unit7000-ctf/web/fort-pilar-archive/fort-pilar-archive.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "roster-leak",
    event: "unit7000",
    num: "12",
    title: "Roster Leak",
    category: "Web",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/web/roster-leak/",
    md: "unit7000-ctf/web/roster-leak/roster-leak.md",
    assets: [
      { label: "solve.js", path: "solve.js", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "vinta-dispatch",
    event: "unit7000",
    num: "13",
    title: "Vinta Dispatch",
    category: "Web",
    difficulty: "Easy",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/web/vinta-dispatch/",
    md: "unit7000-ctf/web/vinta-dispatch/vinta-dispatch.md",
    assets: [
      { label: "solve.js", path: "solve.js", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "shield-wall",
    event: "unit7000",
    num: "14",
    title: "Shield Wall",
    category: "Web",
    difficulty: "Medium",
    points: null,
    date: "2026-11-29",
    dir: "unit7000-ctf/web/shield-wall/",
    md: "unit7000-ctf/web/shield-wall/shield-wall.md",
    assets: [
      { label: "solve.py", path: "solve.py", type: "code", desc: "Solver script" }
    ]
  },
  {
    slug: "scada-pulse",
    event: "starquest",
    num: "01",
    title: "SCADA Pulse",
    category: "Crypto",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/cryptography/",
    md: "starquest-ctf-2026/cryptography/01-scada-pulse.md",
    assets: []
  },
  {
    slug: "ticket-sentinel",
    event: "starquest",
    num: "02",
    title: "Ticket Sentinel",
    category: "Crypto",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/cryptography/",
    md: "starquest-ctf-2026/cryptography/02-ticket-sentinel.md",
    assets: []
  },
  {
    slug: "echo-kem",
    event: "starquest",
    num: "03",
    title: "Echo KEM",
    category: "Crypto",
    difficulty: "Hard",
    points: 300,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/cryptography/",
    md: "starquest-ctf-2026/cryptography/03-echo-kem.md",
    assets: []
  },
  {
    slug: "sticky-fingers",
    event: "starquest",
    num: "04",
    title: "Sticky Fingers",
    category: "Forensics",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/forensics/",
    md: "starquest-ctf-2026/forensics/04-sticky-fingers.md",
    assets: []
  },
  {
    slug: "chronos-anomaly",
    event: "starquest",
    num: "05",
    title: "Chronos Anomaly",
    category: "Forensics",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/forensics/",
    md: "starquest-ctf-2026/forensics/05-chronos-anomaly.md",
    assets: []
  },
  {
    slug: "beacon-in-the-dark",
    event: "starquest",
    num: "06",
    title: "Beacon in the Dark",
    category: "Networking",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/networking/",
    md: "starquest-ctf-2026/networking/06-beacon-in-the-dark.md",
    assets: [
      { label: "solve.py", path: "beacon-in-the-dark/solve.py", type: "code", desc: "BMSP UDP stream reassembler" }
    ]
  },
  {
    slug: "echoes-of-exfiltration",
    event: "starquest",
    num: "07",
    title: "Echoes of Exfiltration",
    category: "Networking",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/networking/",
    md: "starquest-ctf-2026/networking/07-echoes-of-exfiltration.md",
    assets: [
      { label: "solve.py", path: "echoes-of-exfiltration/solve.py", type: "code", desc: "DNS tunnel & SHA-256 keystream extractor" }
    ]
  },
  {
    slug: "silent-wire",
    event: "starquest",
    num: "08",
    title: "Silent Wire",
    category: "Networking",
    difficulty: "Hard",
    points: 300,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/networking/",
    md: "starquest-ctf-2026/networking/08-silent-wire.md",
    assets: []
  },
  {
    slug: "bastion-sentinel",
    event: "starquest",
    num: "09",
    title: "Bastion Sentinel",
    category: "Reversing",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/reverse-engineering/",
    md: "starquest-ctf-2026/reverse-engineering/09-bastion-sentinel.md",
    assets: [
      { label: "solve.py", path: "bastion-sentinel/solve.py", type: "code", desc: "16-state machine key solver" }
    ]
  },
  {
    slug: "spectre-core",
    event: "starquest",
    num: "10",
    title: "Spectre Core",
    category: "Reversing",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/reverse-engineering/",
    md: "starquest-ctf-2026/reverse-engineering/10-spectre-core.md",
    assets: [
      { label: "disasm.py", path: "spectre-core/disasm.py", type: "code", desc: "Custom VM disassembler" },
      { label: "solve.py", path: "spectre-core/solve.py", type: "code", desc: "Feistel cipher solver" }
    ]
  },
  {
    slug: "hyperion-aegis",
    event: "starquest",
    num: "11",
    title: "Hyperion Aegis",
    category: "Reversing",
    difficulty: "Hard",
    points: 300,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/reverse-engineering/",
    md: "starquest-ctf-2026/reverse-engineering/11-hyperion-aegis.md",
    assets: [
      { label: "decrypt_jit.py", path: "hyperion-aegis/decrypt_jit.py", type: "code", desc: "In-memory JIT payload decryptor" },
      { label: "solve.py", path: "hyperion-aegis/solve.py", type: "code", desc: "Z3 MBA constraint solver" }
    ]
  },
  {
    slug: "chimera-gate",
    event: "starquest",
    num: "12",
    title: "Chimera Gate",
    category: "Stego",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/steganography/",
    md: "starquest-ctf-2026/steganography/12-chimera-gate.md",
    assets: []
  },
  {
    slug: "covert-pixel-dispatcher",
    event: "starquest",
    num: "13",
    title: "Covert Pixel Dispatcher",
    category: "Stego",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/steganography/",
    md: "starquest-ctf-2026/steganography/13-covert-pixel-dispatcher.md",
    assets: [
      { label: "solve.py", path: "covert-pixel-dispatcher/solve.py", type: "code", desc: "IHDR-CRC seeded PRNG LSB extractor" }
    ]
  },
  {
    slug: "silent-resonance",
    event: "starquest",
    num: "14",
    title: "Silent Resonance",
    category: "Stego",
    difficulty: "Hard",
    points: 300,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/steganography/",
    md: "starquest-ctf-2026/steganography/14-silent-resonance.md",
    assets: [
      { label: "solve.py", path: "silent-resonance/solve.py", type: "code", desc: "Ultrasonic FSK demodulator" }
    ]
  },
  {
    slug: "shadow-courier",
    event: "starquest",
    num: "15",
    title: "Shadow Courier",
    category: "Mobile",
    difficulty: "Easy",
    points: 100,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/mobile/",
    md: "starquest-ctf-2026/mobile/15-shadow-courier.md",
    assets: [
      { label: "solve.py", path: "shadow-courier/solve.py", type: "code", desc: "Vault AES decryptor" }
    ]
  },
  {
    slug: "rogue-mdm-core",
    event: "starquest",
    num: "16",
    title: "Rogue MDM Core",
    category: "Mobile",
    difficulty: "Medium",
    points: 200,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/mobile/",
    md: "starquest-ctf-2026/mobile/16-rogue-mdm-core.md",
    assets: [
      { label: "solve.py", path: "rogue-mdm-core/solve.py", type: "code", desc: "JNI S-box/XOR passcode solver" }
    ]
  },
  {
    slug: "stealth-drm-guard",
    event: "starquest",
    num: "17",
    title: "Stealth DRM Guard",
    category: "Mobile",
    difficulty: "Hard",
    points: 300,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/mobile/",
    md: "starquest-ctf-2026/mobile/17-stealth-drm-guard.md",
    assets: [
      { label: "solve.py", path: "stealth-drm-guard/solve.py", type: "code", desc: "ChaCha20 stage2 DEX decryptor & solver" },
      { label: "LicenseManager.java", path: "stealth-drm-guard/LicenseManager.java", type: "code", desc: "Decompiled stage-2 license verifier" }
    ]
  },
  {
    slug: "iron-monolith",
    event: "starquest",
    num: "18",
    title: "Iron Monolith",
    category: "Web",
    difficulty: "Medium",
    points: null,
    date: "2026-12-19",
    dir: "starquest-ctf-2026/web/",
    md: "starquest-ctf-2026/web/05-iron-monolith-ftp-parity-cipher.md",
    assets: [
      { label: "solve.py", path: "iron-monolith/solve.py", type: "code", desc: "Parity-bit liner-note cipher decoder" }
    ]
  }
];

const EVENTS = {
  starquest: { name: "ASEAN StarQuest CTF 2026", short: "StarQuest 2026", path: "~/writeups/starquest-ctf-2026/" },
  raijin: { name: "Raijin CTF 2026", short: "Raijin 2026", path: "~/writeups/raijin-ctf-2026/" },
  unit7000: { name: "UNIT7000 CTF", short: "UNIT7000", path: "~/writeups/unit7000-ctf/" }
};
const EVENT_ORDER = ["starquest", "raijin", "unit7000"];

function resolveStateFromParams(params) {
  const slugParam = params.get("post");
  const eventParam = params.get("event");
  const viewParam = params.get("view") === "raw" ? "raw" : "rendered";
  const matched = slugParam ? WRITEUPS.find((w) => w.slug === slugParam) : null;
  const event = matched
    ? matched.event
    : EVENTS[eventParam]
      ? eventParam
      : "starquest";
  const list = WRITEUPS.filter((w) => w.event === event);
  const slug = matched ? matched.slug : list[0].slug;
  return { event, slug, view: viewParam };
}

let currentEvent = "starquest";
const inEvent = () => WRITEUPS.filter((w) => w.event === currentEvent);

const toastEl = document.getElementById("status-toast");
const eventTabsEl = document.getElementById("event-tabs");
const pillsEl = document.getElementById("writeup-pills");
const activeMdPathEl = document.getElementById("active-md-path");
const renderedEl = document.getElementById("md-rendered");
const rawWrapEl = document.getElementById("md-raw-wrap");
const rawCodeEl = document.getElementById("md-raw-code");
const modeRenderedBtn = document.getElementById("mode-rendered");
const modeRawBtn = document.getElementById("mode-raw");
const copyMdBtn = document.getElementById("copy-md-btn");
const openRawLink = document.getElementById("open-raw-link");
const assetsWrap = document.getElementById("reader-assets");
const assetsList = document.getElementById("reader-assets-list");
const pagerPrev = document.getElementById("pager-prev");
const pagerPrevTitle = document.getElementById("pager-prev-title");
const pagerNext = document.getElementById("pager-next");
const pagerNextTitle = document.getElementById("pager-next-title");

const assetModal = document.getElementById("asset-modal");
const assetModalTitle = document.getElementById("asset-modal-title");
const assetModalKicker = document.getElementById("asset-modal-kicker");
const assetCodeContent = document.getElementById("asset-code-content");
const assetCopyBtn = document.getElementById("asset-copy-btn");
const assetRawLink = document.getElementById("asset-raw-link");
const assetCloseBtn = document.getElementById("asset-close-btn");

const mdLightbox = document.getElementById("md-lightbox");
const mdLightboxImg = document.getElementById("md-lightbox-img");
const mdLightboxTitle = document.getElementById("md-lightbox-title");
const mdLightboxOpen = document.getElementById("md-lightbox-open");
const mdLightboxClose = document.getElementById("md-lightbox-close");

let currentWriteup = WRITEUPS[0];
let currentRawMd = "";
let currentAssetCode = "";
let currentMode = "rendered";
let loadSeq = 0;
let assetSeq = 0;
let toastTimer = null;
let lastFocus = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label + " copied to clipboard");
  } catch (e) {
    showToast("Copy blocked by browser — select text directly");
  }
}

function resolveAssetPath(baseDir, relPath) {
  if (/^(https?:|mailto:|#)/i.test(relPath)) return relPath;
  const clean = relPath.replace(/^\.\//, "");
  return baseDir + clean;
}

function codeKickerForFile(filename) {
  const ext = (filename.split(".").pop() || "").toLowerCase();
  const labels = {
    py: "Python Solver Script",
    js: "JavaScript Solver",
    java: "Java Source File",
    sh: "Shell Script",
    c: "C Source File",
    cpp: "C++ Source File",
    json: "JSON Asset"
  };
  return labels[ext] || "Challenge Asset";
}

function setMode(mode) {
  currentMode = mode === "raw" ? "raw" : "rendered";
  const isRaw = currentMode === "raw";
  modeRenderedBtn.setAttribute("aria-selected", String(!isRaw));
  modeRawBtn.setAttribute("aria-selected", String(isRaw));
  renderedEl.hidden = isRaw;
  rawWrapEl.hidden = !isRaw;
}

function unescapeMd(str) {
  return str.replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, "$1");
}

// =========================================================
// Safe DOM-based Markdown renderer (zero innerHTML, strict CSP)
// =========================================================
function appendInline(parent, text, baseDir) {
  // Tokenize: inline code, images, links, bold, italic
  const pattern = /(`[^`]+`|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(unescapeMd(text.slice(lastIndex, match.index))));
    }
    const token = match[0];

    if (token.startsWith("`")) {
      const code = document.createElement("code");
      code.textContent = token.slice(1, -1);
      parent.appendChild(code);
    } else if (token.startsWith("![")) {
      const m = token.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (m) {
        const src = resolveAssetPath(baseDir, m[2].trim());
        parent.appendChild(buildImageFigure(src, m[1]));
      }
    } else if (token.startsWith("[")) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const label = m[1];
        const href = m[2].trim();
        const a = document.createElement("a");
        a.className = "inline";
        const resolved = resolveAssetPath(baseDir, href);
        a.href = resolved;

        if (/\.(py|js|java|c|cpp|h|sh|txt|json)$/i.test(href) && !/^https?:/i.test(href)) {
          const fname = href.split("/").pop();
          a.addEventListener("click", (e) => {
            e.preventDefault();
            openCodeAsset(resolved, fname, codeKickerForFile(fname));
          });
        } else if (/^https?:/i.test(href)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        appendInline(a, label, baseDir);
        parent.appendChild(a);
      }
    } else if (token.startsWith("**")) {
      const strong = document.createElement("strong");
      appendInline(strong, token.slice(2, -2), baseDir);
      parent.appendChild(strong);
    } else if (token.startsWith("*")) {
      const em = document.createElement("em");
      appendInline(em, token.slice(1, -1), baseDir);
      parent.appendChild(em);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(unescapeMd(text.slice(lastIndex))));
  }
}

function buildImageFigure(src, alt) {
  const fig = document.createElement("figure");
  fig.className = "md-figure";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "md-figure-btn";
  btn.setAttribute("aria-label", "Inspect full-size screenshot: " + (alt || "Screenshot"));

  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "";
  img.loading = "lazy";
  img.decoding = "async";
  btn.appendChild(img);

  btn.addEventListener("click", () => openImageLightbox(src, alt || "Challenge screenshot"));
  fig.appendChild(btn);

  if (alt) {
    const cap = document.createElement("figcaption");
    cap.textContent = alt + " · Click to zoom";
    fig.appendChild(cap);
  }
  return fig;
}

function buildCodeBlock(lang, codeText) {
  const wrap = document.createElement("div");
  wrap.className = "md-codeblock";

  const bar = document.createElement("div");
  bar.className = "md-codeblock-bar";

  const langTag = document.createElement("span");
  langTag.className = "md-codeblock-lang";
  langTag.textContent = lang || "output";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "md-codeblock-copy";
  copyBtn.textContent = "Copy";
  copyBtn.addEventListener("click", () => copyText(codeText, (lang || "Code") + " block"));

  bar.appendChild(langTag);
  bar.appendChild(copyBtn);

  const pre = document.createElement("pre");
  const code = document.createElement("code");
  code.textContent = codeText;
  pre.appendChild(code);

  wrap.appendChild(bar);
  wrap.appendChild(pre);
  return wrap;
}

function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);

  const cells = [];
  let cur = "";
  let inCode = false;
  for (let idx = 0; idx < s.length; idx++) {
    const ch = s[idx];
    if (ch === "\\" && idx + 1 < s.length && s[idx + 1] === "|") {
      cur += "|";
      idx += 1;
    } else if (ch === "`") {
      inCode = !inCode;
      cur += ch;
    } else if (ch === "|" && !inCode) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isTableSeparator(line) {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

function buildTable(lines, startIndex, baseDir) {
  const headers = splitTableRow(lines[startIndex]);
  let i = startIndex + 2;
  const rows = [];
  while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
    rows.push(splitTableRow(lines[i]));
    i += 1;
  }

  const wrap = document.createElement("div");
  wrap.className = "md-table-wrap";
  const table = document.createElement("table");
  table.className = "md-table";

  const thead = document.createElement("thead");
  const htr = document.createElement("tr");
  headers.forEach((h) => {
    const th = document.createElement("th");
    appendInline(th, h, baseDir);
    htr.appendChild(th);
  });
  thead.appendChild(htr);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    r.forEach((cell) => {
      const td = document.createElement("td");
      appendInline(td, cell, baseDir);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  return { node: wrap, nextIndex: i };
}

function leadingSpaces(line) {
  const m = line.match(/^ */);
  return m ? m[0].length : 0;
}

function consumeListItemChildren(lines, i, li, baseDir, baseIndent) {
  const minChildIndent = baseIndent + 2;
  while (i < lines.length) {
    // Peek past blank lines to check if indented children follow
    let peek = i;
    while (peek < lines.length && lines[peek].trim() === "") peek += 1;
    if (peek >= lines.length) break;

    const nextLine = lines[peek];
    const nextTrim = nextLine.trim();
    const nextIndent = leadingSpaces(nextLine);
    if (nextIndent < minChildIndent) break;

    i = peek;

    // Indented fenced code block
    const fence = nextTrim.match(/^```([\w-]*)\s*$/);
    if (fence) {
      const lang = fence[1] || "text";
      const buf = [];
      const stripRe = new RegExp("^ {1," + nextIndent + "}");
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i].replace(stripRe, ""));
        i += 1;
      }
      i += 1;
      li.appendChild(buildCodeBlock(lang, buf.join("\n")));
      continue;
    }

    // Indented pipe table
    if (nextTrim.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const tbl = buildTable(lines, i, baseDir);
      li.appendChild(tbl.node);
      i = tbl.nextIndex;
      continue;
    }

    // Nested unordered list
    if (/^[-*]\s+/.test(nextTrim)) {
      const subUl = document.createElement("ul");
      const subIndent = nextIndent;
      while (i < lines.length) {
        if (lines[i].trim() === "") {
          let p2 = i;
          while (p2 < lines.length && lines[p2].trim() === "") p2 += 1;
          if (p2 < lines.length && leadingSpaces(lines[p2]) === subIndent && /^[-*]\s+/.test(lines[p2].trim())) {
            i = p2;
          } else {
            break;
          }
        }
        if (leadingSpaces(lines[i]) < subIndent || !/^[-*]\s+/.test(lines[i].trim())) break;
        const subLi = document.createElement("li");
        let subText = lines[i].trim().replace(/^[-*]\s+/, "");
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          leadingSpaces(lines[i]) > subIndent &&
          !/^[-*]\s+/.test(lines[i].trim()) &&
          !/^\d+\.\s+/.test(lines[i].trim()) &&
          !/^(#{1,4}|```|---|\>)/.test(lines[i].trim())
        ) {
          subText += " " + lines[i].trim();
          i += 1;
        }
        appendInline(subLi, subText, baseDir);
        i = consumeListItemChildren(lines, i, subLi, baseDir, subIndent);
        subUl.appendChild(subLi);
      }
      li.appendChild(subUl);
      continue;
    }

    // Indented continuation paragraph inside list item
    const pLines = [nextTrim];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      leadingSpaces(lines[i]) >= minChildIndent &&
      !/^([-*]\s|\d+\.\s|```|---$|>)/.test(lines[i].trim()) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    const p = document.createElement("p");
    appendInline(p, pLines.join(" "), baseDir);
    li.appendChild(p);
  }
  return i;
}

function renderMarkdown(md, baseDir) {
  const frag = document.createDocumentFragment();
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fence = trimmed.match(/^```([\w-]*)\s*$/);
    if (fence) {
      const lang = fence[1] || "text";
      const buf = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // consume closing ```
      frag.appendChild(buildCodeBlock(lang, buf.join("\n")));
      continue;
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed)) {
      const hr = document.createElement("hr");
      hr.className = "md-hr";
      frag.appendChild(hr);
      i += 1;
      continue;
    }

    // Headings (# .. ###### -> h1..h4)
    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = Math.min(4, heading[1].length);
      const el = document.createElement("h" + level);
      appendInline(el, heading[2], baseDir);
      frag.appendChild(el);
      i += 1;
      continue;
    }

    // Standalone image line
    const imgLine = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgLine) {
      const src = resolveAssetPath(baseDir, imgLine[2].trim());
      frag.appendChild(buildImageFigure(src, imgLine[1]));
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const bq = document.createElement("blockquote");
      bq.className = "md-callout";
      const p = document.createElement("p");
      appendInline(p, qLines.join(" "), baseDir);
      bq.appendChild(p);
      frag.appendChild(bq);
      continue;
    }

    // Pipe table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const tbl = buildTable(lines, i, baseDir);
      frag.appendChild(tbl.node);
      i = tbl.nextIndex;
      continue;
    }

    // Unordered list (supports nested sub-bullets, indented code blocks, tables & continuations)
    if (/^[-*]\s+/.test(trimmed)) {
      const ul = document.createElement("ul");
      const baseIndent = leadingSpaces(line);
      while (i < lines.length) {
        if (lines[i].trim() === "") {
          let peek = i;
          while (peek < lines.length && lines[peek].trim() === "") peek += 1;
          if (peek < lines.length && leadingSpaces(lines[peek]) === baseIndent && /^[-*]\s+/.test(lines[peek].trim())) {
            i = peek;
          } else {
            break;
          }
        }
        if (leadingSpaces(lines[i]) !== baseIndent || !/^[-*]\s+/.test(lines[i].trim())) break;

        const li = document.createElement("li");
        let itemText = lines[i].trim().replace(/^[-*]\s+/, "");
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          !/^[-*]\s+/.test(lines[i].trim()) &&
          !/^\d+\.\s+/.test(lines[i].trim()) &&
          !/^(#{1,6}\s|```|---$|>)/.test(lines[i].trim()) &&
          !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
        ) {
          itemText += " " + lines[i].trim();
          i += 1;
        }
        const p = document.createElement("p");
        appendInline(p, itemText, baseDir);
        li.appendChild(p);
        i = consumeListItemChildren(lines, i, li, baseDir, baseIndent);
        ul.appendChild(li);
      }
      frag.appendChild(ul);
      continue;
    }

    // Ordered list (supports nested sub-bullets, indented code blocks, indented tables & continuations)
    if (/^\d+\.\s+/.test(trimmed)) {
      const ol = document.createElement("ol");
      const baseIndent = leadingSpaces(line);
      while (i < lines.length) {
        if (lines[i].trim() === "") {
          let peek = i;
          while (peek < lines.length && lines[peek].trim() === "") peek += 1;
          if (peek < lines.length && leadingSpaces(lines[peek]) === baseIndent && /^\d+\.\s+/.test(lines[peek].trim())) {
            i = peek;
          } else {
            break;
          }
        }
        if (leadingSpaces(lines[i]) !== baseIndent || !/^\d+\.\s+/.test(lines[i].trim())) break;

        const li = document.createElement("li");
        const stepP = document.createElement("p");
        let itemText = lines[i].trim().replace(/^\d+\.\s+/, "");
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() !== "" &&
          !/^[-*]\s+/.test(lines[i].trim()) &&
          !/^\d+\.\s+/.test(lines[i].trim()) &&
          !/^(#{1,6}\s|```|---$|>)/.test(lines[i].trim()) &&
          !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
        ) {
          itemText += " " + lines[i].trim();
          i += 1;
        }
        appendInline(stepP, itemText, baseDir);
        li.appendChild(stepP);
        i = consumeListItemChildren(lines, i, li, baseDir, baseIndent);
        ol.appendChild(li);
      }
      frag.appendChild(ol);
      continue;
    }

    // Standard paragraph
    const pLines = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,6}\s|```|---$|>|[-*]\s|\d+\.\s|!\[)/.test(lines[i].trim()) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    const p = document.createElement("p");
    appendInline(p, pLines.join(" "), baseDir);
    frag.appendChild(p);
  }

  return frag;
}

// =========================================================
// Asset Code Modal & Image Zoom Lightbox
// =========================================================
async function openCodeAsset(url, filename, kicker) {
  const seq = ++assetSeq;
  lastFocus = document.activeElement;
  assetModalTitle.textContent = filename;
  assetModalKicker.textContent = kicker || codeKickerForFile(filename);
  assetRawLink.href = url;
  assetCodeContent.textContent = "Loading " + filename + "...";
  currentAssetCode = "";

  assetModal.classList.add("open");
  assetModal.setAttribute("aria-hidden", "false");
  assetModal.inert = false;
  document.body.classList.add("no-scroll");
  assetCloseBtn.focus();

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (seq !== assetSeq) return;
    currentAssetCode = text;
    assetCodeContent.textContent = currentAssetCode;
  } catch (err) {
    if (seq !== assetSeq) return;
    assetCodeContent.textContent = "Could not load " + filename + " (" + err.message + ").";
  }
}

function closeCodeAsset() {
  if (!assetModal.classList.contains("open")) return;
  assetModal.classList.remove("open");
  assetModal.setAttribute("aria-hidden", "true");
  assetModal.inert = true;
  document.body.classList.remove("no-scroll");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function openImageLightbox(src, title) {
  lastFocus = document.activeElement;
  mdLightboxImg.src = src;
  mdLightboxImg.alt = title;
  mdLightboxTitle.textContent = title;
  mdLightboxOpen.href = src;

  mdLightbox.classList.add("open");
  mdLightbox.setAttribute("aria-hidden", "false");
  mdLightbox.inert = false;
  document.body.classList.add("no-scroll");
  mdLightboxClose.focus();
}

function closeImageLightbox() {
  if (!mdLightbox.classList.contains("open")) return;
  mdLightbox.classList.remove("open");
  mdLightbox.setAttribute("aria-hidden", "true");
  mdLightbox.inert = true;
  document.body.classList.remove("no-scroll");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function trapModalFocus(modalEl, e) {
  if (!modalEl.classList.contains("open") || e.key !== "Tab") return;
  const focusables = [...modalEl.querySelectorAll("button, a[href]")].filter(
    (el) => !el.hidden && el.offsetParent !== null && !el.disabled
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

// =========================================================
// Navigation, Event Switcher & Loader
// =========================================================
function buildEventTabs() {
  if (!eventTabsEl) return;
  eventTabsEl.textContent = "";
  EVENT_ORDER.forEach((evKey) => {
    const count = WRITEUPS.filter((w) => w.event === evKey).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "reader-event-tab";
    btn.setAttribute("role", "tab");
    btn.dataset.event = evKey;
    btn.textContent = EVENTS[evKey].short + " (" + count + ")";
    btn.addEventListener("click", () => {
      if (currentEvent === evKey) return;
      currentEvent = evKey;
      syncEventUI();
      loadWriteup(inEvent()[0].slug, true);
    });
    eventTabsEl.appendChild(btn);
  });
}

function syncEventUI() {
  const evInfo = EVENTS[currentEvent];
  const evLbl = document.getElementById("event-lbl");
  const evPill = document.getElementById("event-pill");
  const evBack = document.getElementById("back-link");
  if (evLbl) evLbl.textContent = evInfo.name + " \u00b7 " + inEvent().length + " Write-ups";
  if (evPill) evPill.textContent = evInfo.name;
  if (evBack) evBack.href = "../index.html#" + currentEvent + "-writeups";
  if (eventTabsEl) {
    eventTabsEl.querySelectorAll(".reader-event-tab").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.event === currentEvent));
    });
  }
  buildPills();
}

function buildPills() {
  pillsEl.textContent = "";
  inEvent().forEach((w) => {
    const a = document.createElement("a");
    a.className = "reader-pill";
    a.href = "?event=" + w.event + "&post=" + encodeURIComponent(w.slug);
    a.dataset.slug = w.slug;
    a.setAttribute("role", "listitem");

    const cat = document.createElement("span");
    cat.className = "reader-pill-cat";
    cat.textContent = w.category;

    const title = document.createElement("span");
    title.className = "reader-pill-title";
    title.textContent = w.title;

    a.appendChild(cat);
    a.appendChild(title);

    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      loadWriteup(w.slug, true);
    });
    pillsEl.appendChild(a);
  });
}

function renderAssetsBar(w) {
  assetsList.textContent = "";
  if (!w.assets || !w.assets.length) {
    assetsWrap.hidden = true;
    return;
  }
  assetsWrap.hidden = false;

  w.assets.forEach((asset) => {
    const fullUrl = resolveAssetPath(w.dir, asset.path);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "asset-chip";
    btn.title = asset.desc;

    const badge = document.createElement("span");
    badge.className = "asset-chip-kind";
    badge.textContent = asset.type === "image" ? "IMG" : (asset.label.split(".").pop() || "code").toUpperCase();

    const lbl = document.createElement("span");
    lbl.textContent = asset.label;

    btn.appendChild(badge);
    btn.appendChild(lbl);

    btn.addEventListener("click", () => {
      if (asset.type === "image") {
        openImageLightbox(fullUrl, w.title + " · " + asset.desc);
      } else {
        openCodeAsset(fullUrl, asset.label, w.title + " · " + asset.desc);
      }
    });
    assetsList.appendChild(btn);
  });
}

function updatePager(index) {
  const list = inEvent();
  if (index > 0) {
    const prev = list[index - 1];
    pagerPrev.hidden = false;
    pagerPrev.href = "?event=" + prev.event + "&post=" + encodeURIComponent(prev.slug);
    pagerPrevTitle.textContent = prev.title + " (" + prev.category + ")";
    pagerPrev.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      loadWriteup(prev.slug, true);
    };
  } else {
    pagerPrev.hidden = true;
  }

  if (index < list.length - 1) {
    const next = list[index + 1];
    pagerNext.hidden = false;
    pagerNext.href = "?event=" + next.event + "&post=" + encodeURIComponent(next.slug);
    pagerNextTitle.textContent = next.title + " (" + next.category + ")";
    pagerNext.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      loadWriteup(next.slug, true);
    };
  } else {
    pagerNext.hidden = true;
  }
}

async function loadWriteup(slug, pushHistory) {
  const seq = ++loadSeq;
  const globalMatch = WRITEUPS.find((item) => item.slug === slug);
  if (globalMatch && globalMatch.event !== currentEvent) {
    currentEvent = globalMatch.event;
    syncEventUI();
  }
  const list = inEvent();
  const idx = Math.max(0, list.findIndex((w) => w.slug === slug));
  const w = list[idx];
  currentWriteup = w;

  if (pushHistory) {
    const url = new URL(window.location.href);
    url.searchParams.set("event", w.event);
    url.searchParams.set("post", w.slug);
    if (currentMode === "raw") url.searchParams.set("view", "raw");
    else url.searchParams.delete("view");
    history.pushState({ event: w.event, slug: w.slug }, "", url.toString());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.title = w.title + " (" + w.category + ") · " + EVENTS[w.event].name + " | Mik";
  activeMdPathEl.textContent = "~/writeups/" + w.md;
  openRawLink.href = w.md;

  pillsEl.querySelectorAll(".reader-pill").forEach((pill) => {
    const isActive = pill.dataset.slug === w.slug;
    pill.classList.toggle("active", isActive);
    if (isActive) pill.setAttribute("aria-current", "page");
    else pill.removeAttribute("aria-current");
  });

  renderAssetsBar(w);
  updatePager(idx);

  renderedEl.textContent = "";
  const loading = document.createElement("p");
  loading.className = "md-loading";
  loading.textContent = "Loading " + w.md + "...";
  renderedEl.appendChild(loading);

  try {
    const res = await fetch(w.md);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (seq !== loadSeq) return;
    currentRawMd = text;
    rawCodeEl.textContent = currentRawMd;
    renderedEl.textContent = "";
    renderedEl.appendChild(renderMarkdown(currentRawMd, w.dir));
  } catch (err) {
    if (seq !== loadSeq) return;
    renderedEl.textContent = "";
    const errP = document.createElement("p");
    errP.className = "md-loading";
    errP.textContent = "Could not load write-up Markdown (" + err.message + ").";
    renderedEl.appendChild(errP);
  }
}

// Event wiring
modeRenderedBtn.addEventListener("click", () => setMode("rendered"));
modeRawBtn.addEventListener("click", () => setMode("raw"));
copyMdBtn.addEventListener("click", () => {
  if (currentRawMd) copyText(currentRawMd, currentWriteup.title + " Markdown");
});
assetCopyBtn.addEventListener("click", () => {
  if (currentAssetCode) copyText(currentAssetCode, assetModalTitle.textContent);
});
assetCloseBtn.addEventListener("click", closeCodeAsset);
assetModal.addEventListener("click", (e) => {
  if (e.target === assetModal) closeCodeAsset();
});
mdLightboxClose.addEventListener("click", closeImageLightbox);
mdLightbox.addEventListener("click", (e) => {
  if (e.target === mdLightbox) closeImageLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCodeAsset();
    closeImageLightbox();
    return;
  }
  trapModalFocus(assetModal, e);
  trapModalFocus(mdLightbox, e);
});

window.addEventListener("popstate", () => {
  const next = resolveStateFromParams(new URLSearchParams(window.location.search));
  setMode(next.view);
  if (next.event !== currentEvent) {
    currentEvent = next.event;
    syncEventUI();
  }
  loadWriteup(next.slug, false);
});

// Initialize
const initState = resolveStateFromParams(new URLSearchParams(window.location.search));
currentEvent = initState.event;
buildEventTabs();
syncEventUI();
setMode(initState.view);
loadWriteup(initState.slug, false);
