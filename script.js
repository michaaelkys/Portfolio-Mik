function buzz(pattern) {
  const active = navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
  try { if (active && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

const phrases = [
  "whoami",
  "./hack --legally",
  "cat focus.txt # red team",
  "ls certs/ | wc -l # 7",
  "nmap -p intern me # open"
];
const typedEl = document.getElementById("typed");
let p = 0, c = 0, deleting = false;
function type() {
  const text = phrases[p];
  typedEl.textContent = text.slice(0, c);
  if (!deleting && c < text.length) { c++; setTimeout(type, 55); }
  else if (!deleting) { deleting = true; setTimeout(type, 1900); }
  else if (c > 0) { c--; setTimeout(type, 25); }
  else { deleting = false; p = (p + 1) % phrases.length; setTimeout(type, 300); }
}
type();

const spot = document.querySelector(".spotlight");
window.addEventListener("pointermove", (e) => {
  spot.style.setProperty("--x", e.clientX + "px");
  spot.style.setProperty("--y", e.clientY + "px");
});

const navLinks = document.querySelectorAll(".side-nav a");
const sections = [...navLinks].map(a => document.querySelector(a.getAttribute("href")));
function setActive() {
  let current = sections[0];
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) current = s;
  }
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
  navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current.id));
  if (window.onSectionChange && current.id !== window.lastSection) {
    if (window.lastSection) window.onSectionChange(current.id);
  }
  window.lastSection = current.id;
}
window.addEventListener("scroll", setActive, { passive: true });
setActive();

const menuBtn = document.querySelector(".menu-btn");
const overlay = document.getElementById("overlay");
function toggleMenu(open) {
  overlay.classList.toggle("open", open);
  overlay.setAttribute("aria-hidden", !open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "Close" : "Menu";
  buzz([15, 40, 15]);
}
menuBtn.addEventListener("click", () => toggleMenu(!overlay.classList.contains("open")));
overlay.querySelectorAll("a").forEach(a => a.addEventListener("click", () => toggleMenu(false)));

const clocks = document.querySelectorAll("[data-clock]");
function tick() {
  const now = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Manila", month: "numeric", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", second: "2-digit"
  });
  clocks.forEach(el => el.textContent = now);
}
tick();
setInterval(tick, 1000);

const emailLink = document.getElementById("email-link");
emailLink.href = "mailto:" + "michaeloconcepcion2005" + "@" + "gmail.com";

const tabs = document.querySelectorAll(".track-tabs button");
const player = document.querySelector(".spotify-slot iframe");
tabs.forEach((btn) => btn.addEventListener("click", () => {
  const m = btn.dataset.track.match(/track\/([A-Za-z0-9]+)/);
  if (!m) return;
  tabs.forEach(t => t.setAttribute("aria-selected", t === btn));
  player.src = `https://open.spotify.com/embed/track/${m[1]}?utm_source=generator&theme=0`;
}));

const cover = document.querySelector(".cover");
const word = document.querySelector(".wordmark");
const kicker = document.querySelector(".kicker");
function layoutCover() {
  const cr = cover.getBoundingClientRect();
  const fs = parseFloat(getComputedStyle(word).fontSize);
  const wr = word.getBoundingClientRect();
  const glyphBottom = wr.top - cr.top + wr.height / 2 + fs * 0.36;
  const figTop = glyphBottom + fs * 0.06;
  cover.style.setProperty("--fig-top", figTop + "px");
  cover.style.setProperty("--side-top", (figTop + 30) + "px");
  kicker.style.top = (glyphBottom + 14) + "px";
}
layoutCover();
window.addEventListener("resize", layoutCover);
document.fonts && document.fonts.ready.then(layoutCover);

const logLines = [
  "$ nmap -sV -p- michaaelkys.github.io",
  "Starting Nmap 7.94 ( https://nmap.org )",
  "Nmap scan report for michaaelkys.github.io",
  "PORT      STATE  SERVICE   VERSION",
  "22/tcp    open   ssh       OpenSSH 9.6",
  "80/tcp    open   http      nginx",
  "443/tcp   open   https     nginx",
  "1337/tcp  open   internship  ready-to-learn 1.0",
  "",
  "$ gobuster dir -u http://target -w common.txt",
  "/admin                (Status: 403)",
  "/login                (Status: 200)",
  "/backup               (Status: 301)",
  "",
  "$ john --wordlist=rockyou.txt hash.txt",
  "Loaded 1 password hash (Raw-MD5)",
  "password123      (admin)",
  "",
  "$ sqlmap -u 'http://target/item?id=1' --batch",
  "[INFO] GET parameter 'id' is vulnerable",
  "",
  "$ nc -lvnp 4444",
  "listening on [any] 4444 ...",
  "",
  "$ cat flag.txt",
  "flag{br34k_1t_t0_d3f3nd_1t}",
  "",
  "$ tshark -r capture.pcap -Y http.request",
  "  1 0.000  10.10.14.2 -> 10.10.10.5  HTTP GET /",
  "",
];
const block = logLines.join("\n");
document.getElementById("scroll-log").textContent = (block + "\n").repeat(6);

const shortClocks = document.querySelectorAll("[data-clock-short]");
function tickShort() {
  const t = new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit", second: "2-digit" });
  shortClocks.forEach(el => el.textContent = t);
}
tickShort(); setInterval(tickShort, 1000);

const soundBtn = document.querySelector(".sound-toggle");
let soundOn = false, ctx = null, lastHover = null, lastHoverTime = 0;
try { soundOn = localStorage.getItem("sound") === "on"; } catch (e) {}

function tone(freq, dur, type = "sine", vol = 0.04, slideTo = null) {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
const hoverBlip = () => tone(1400, 0.035, "sine", 0.025);
const clickSound = () => { tone(520, 0.05, "triangle", 0.06, 900); setTimeout(() => tone(1100, 0.04, "sine", 0.03), 35); };

function setSound(on) {
  soundOn = on;
  soundBtn.setAttribute("aria-pressed", on);
  soundBtn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
  soundBtn.title = "Sound: " + (on ? "on" : "off");
  try { localStorage.setItem("sound", on ? "on" : "off"); } catch (e) {}
  if (on) {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  }
  if (window.ambient) on ? window.ambient.start() : window.ambient.stop();
}
setSound(soundOn);
document.addEventListener("pointerdown", () => {
  if (soundOn && ctx && ctx.state === "suspended") ctx.resume();
  if (soundOn && window.ambient) window.ambient.start();
}, { once: true });

soundBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setSound(!soundOn);
  if (soundOn) clickSound();
  buzz(10);
});

const HOVER_TARGETS = "a, button, .row, .float-tag, .notes li, .tags li";
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest(HOVER_TARGETS);
    if (!el || el === lastHover || el === soundBtn) return;
    lastHover = el;
    const now = performance.now();
    if (now - lastHoverTime < 45) return;
    lastHoverTime = now;
    hoverBlip();
  });
  document.addEventListener("pointerout", (e) => {
    if (lastHover && !lastHover.contains(e.relatedTarget)) lastHover = null;
  });
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("a, button");
  if (!el || el === soundBtn || el === menuBtn) return;
  clickSound();
  buzz(10);
});
menuBtn.addEventListener("click", () => clickSound());

window.onSectionChange = () => buzz(6);

window.ambient = (() => {
  let master, filter, delay, running = false, chordTimer, sparkleTimer, voices = [], pausedForSpotify = false;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const chords = [[45, 52, 60, 64], [41, 48, 57, 64], [38, 50, 57, 65], [40, 47, 55, 62]];
  const sparkleNotes = [69, 72, 74, 76, 79, 81, 84];
  let chordIndex = 0;
  const VOLUME = 0.07;

  function build() {
    master = ctx.createGain(); master.gain.value = 0;
    filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900; filter.Q.value = 0.7;
    const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05; lfoGain.gain.value = 350;
    lfo.connect(lfoGain).connect(filter.frequency); lfo.start();
    delay = ctx.createDelay(2); delay.delayTime.value = 0.48;
    const fb = ctx.createGain(); fb.gain.value = 0.38;
    delay.connect(fb).connect(delay);
    delay.connect(master);
    filter.connect(master);
    master.connect(ctx.destination);
    const sub = ctx.createOscillator(), subGain = ctx.createGain();
    sub.type = "sine"; sub.frequency.value = midi(33); subGain.gain.value = 0.35;
    sub.connect(subGain).connect(master); sub.start();
  }

  function playChord() {
    const t = ctx.currentTime, notes = chords[chordIndex++ % chords.length];
    voices.forEach(v => { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + 5); v.oscs.forEach(o => o.stop(t + 5.2)); });
    voices = notes.map((n) => {
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 5);
      const oscs = [-7, 7].map((detune) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = midi(n); o.detune.value = detune;
        o.connect(g); o.start(t); return o;
      });
      g.connect(filter);
      return { g, oscs };
    });
  }

  function sparkle() {
    if (!running) return;
    const t = ctx.currentTime, n = sparkleNotes[Math.floor(Math.random() * sparkleNotes.length)];
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = midi(n);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    o.connect(g); g.connect(delay); g.connect(master);
    o.start(t); o.stop(t + 2.6);
    sparkleTimer = setTimeout(sparkle, 4000 + Math.random() * 6000);
  }

  function fadeTo(v, secs) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + secs);
  }

  function start() {
    if (!ctx || running || pausedForSpotify || document.hidden) return;
    if (ctx.state === "suspended") ctx.resume();
    if (!master) build();
    running = true;
    playChord(); chordTimer = setInterval(playChord, 12000);
    sparkleTimer = setTimeout(sparkle, 3000);
    fadeTo(VOLUME, 4);
  }

  function stop(secs = 2) {
    if (!running) return;
    running = false;
    clearInterval(chordTimer); clearTimeout(sparkleTimer);
    fadeTo(0, secs);
  }

  window.addEventListener("blur", () => {
    setTimeout(() => {
      if (document.activeElement && document.activeElement.tagName === "IFRAME" && running) {
        pausedForSpotify = true; stop(1.5);
      }
    }, 0);
  });
  soundBtn.addEventListener("click", () => { pausedForSpotify = false; if (soundOn) start(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(0.5); else if (soundOn) start();
  });

  return { start, stop };
})();
