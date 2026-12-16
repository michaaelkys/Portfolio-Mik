// Email assembly (keeps address out of static HTML without broken href="#")
const EMAIL_ADDRESS = ["michaeloconcepcion2005", "gmail.com"].join("@");

// Non-focus-stealing live status toast (UI/UX Pro Max: toast-accessibility, toast-dismiss, cancellable-state-transitions)
const statusToast = document.getElementById("status-toast");
let toastTimer = null;

function showToast(message) {
  if (!statusToast) return;
  clearTimeout(toastTimer);
  statusToast.textContent = message;
  statusToast.classList.add("is-visible");
  toastTimer = setTimeout(() => {
    statusToast.classList.remove("is-visible");
  }, 3400);
}

document.querySelectorAll("[data-email-action]").forEach((el) => {
  el.addEventListener("click", () => {
    window.location.href = "mailto:" + EMAIL_ADDRESS;
  });
});

document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  const defaultLabel = btn.textContent.trim();
  let resetTimer = null;

  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      btn.textContent = "Email copied";
      showToast("Copied " + EMAIL_ADDRESS + " to clipboard.");
    } catch (err) {
      window.location.href = "mailto:" + EMAIL_ADDRESS;
      return;
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.textContent = defaultLabel;
    }, 1800);
  });
});

// rAF-throttled active sidebar section indicator (UI/UX Pro Max: reduce-reflows, debounce-throttle)
const navLinks = document.querySelectorAll(".side-nav a");
const sections = [...navLinks]
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

let scrollRaf = 0;

function updateActiveNav() {
  scrollRaf = 0;
  if (!sections.length) return;
  const threshold = window.innerHeight * 0.35;
  let current = sections[0];
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= threshold) {
      current = s;
    }
  }
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
    current = sections[sections.length - 1];
  }
  navLinks.forEach((a) => {
    const active = a.getAttribute("href") === "#" + current.id;
    a.classList.toggle("active", active);
    if (active) {
      a.setAttribute("aria-current", "location");
    } else {
      a.removeAttribute("aria-current");
    }
  });
}

function scheduleNavUpdate() {
  if (scrollRaf) return;
  scrollRaf = window.requestAnimationFrame(updateActiveNav);
}

window.addEventListener("scroll", scheduleNavUpdate, { passive: true });
window.addEventListener("resize", scheduleNavUpdate, { passive: true });
updateActiveNav();

// Mobile navigation dialog with focus trap, inert toggle & Escape route (UI/UX Pro Max: dialog-focus)
const menuBtn = document.querySelector(".menu-btn");
const overlay = document.getElementById("overlay");

function toggleMenu(open, restoreFocus = false) {
  if (!menuBtn || !overlay) return;
  overlay.classList.toggle("open", open);
  overlay.setAttribute("aria-hidden", String(!open));
  overlay.inert = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("menu-open", open);

  if (open) {
    const firstLink = overlay.querySelector("a, button");
    if (firstLink) firstLink.focus();
  } else if (restoreFocus) {
    menuBtn.focus();
  }
}

if (menuBtn && overlay) {
  overlay.inert = true;

  menuBtn.addEventListener("click", () => {
    const willOpen = !overlay.classList.contains("open");
    toggleMenu(willOpen, !willOpen);
  });

  overlay.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => toggleMenu(false, false));
  });

  document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      toggleMenu(false, true);
      return;
    }
    if (e.key === "Tab") {
      const focusables = [menuBtn, ...overlay.querySelectorAll("a, button")];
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
  });
}

// Manila live clocks (tabular-nums prevents width jitter)
const clocks = document.querySelectorAll("[data-clock]");
const shortClocks = document.querySelectorAll("[data-clock-short]");

function tickClocks() {
  const now = new Date();
  if (clocks.length) {
    const full = now.toLocaleString("en-US", {
      timeZone: "Asia/Manila",
      month: "numeric",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    });
    clocks.forEach((el) => {
      el.textContent = full;
    });
  }
  if (shortClocks.length) {
    const shortTime = now.toLocaleTimeString("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    });
    shortClocks.forEach((el) => {
      el.textContent = shortTime;
    });
  }
}

tickClocks();
setInterval(tickClocks, 1000);

// Shared WAI-ARIA roving tablist helper (ArrowLeft/ArrowRight/Home/End keyboard navigation)
function bindTablist(tabs, panel, onSelect) {
  if (!tabs.length) return;
  const list = [...tabs];

  function activate(btn, moveFocus) {
    list.forEach((t) => {
      const selected = t === btn;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    if (panel && btn.id) {
      panel.setAttribute("aria-labelledby", btn.id);
    }
    onSelect(btn);
    if (moveFocus) btn.focus();
  }

  list.forEach((btn, idx) => {
    btn.addEventListener("click", () => activate(btn, false));
    btn.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % list.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + list.length) % list.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = list.length - 1;
      if (next !== null) {
        e.preventDefault();
        activate(list[next], true);
      }
    });
  });
}

// Interactive CTF Specialties Terminal Tabs (Forensics, Reversing, OSINT)
const WORKFLOWS = {
  forensics: [
    "$ tshark -r capture.pcap -Y http.request -T fields -e ip.src -e http.uri",
    "10.10.14.2   /exfil?token=c2Vzc2lvbl9leGZpbA==",
    "$ binwalk -e evidence.png && exiftool -a -u evidence.png",
    "# Forensics: Wireshark · tshark · CyberChef · binwalk · ExifTool · Volatility"
  ].join("\n"),
  reversing: [
    "$ file crackme && checksec --file=crackme",
    "crackme: ELF 64-bit LSB executable, x86-64, stripped",
    "$ gdb -q ./crackme -ex \"info functions\" -ex \"disass main\"",
    "# Reversing: Ghidra · GDB · radare2 · strings · objdump · Python"
  ].join("\n"),
  osint: [
    "$ exiftool -GPSPosition -CreateDate photo.jpg",
    "GPS Position : 14 deg 35' 22\" N, 120 deg 59' 03\" E",
    "$ sherlock target_handle --timeout 5 && dig +short TXT target.org",
    "# OSINT: ExifTool · Shodan · Sherlock · Maltego · Wayback · Google Dorks"
  ].join("\n")
};

const termTabs = document.querySelectorAll(".term-tabs button");
const termOutput = document.getElementById("term-output");

bindTablist(termTabs, termOutput, (btn) => {
  const key = btn.dataset.term;
  if (!WORKFLOWS[key] || !termOutput) return;
  const codeEl = termOutput.querySelector("code") || termOutput;
  codeEl.textContent = WORKFLOWS[key];
});

// Spotify top 3 track switcher
const trackTabs = document.querySelectorAll(".track-tabs button");
const spotifyPanel = document.getElementById("spotify-panel");
const player = document.querySelector(".spotify-slot iframe");

bindTablist(trackTabs, spotifyPanel, (btn) => {
  if (!player) return;
  const m = btn.dataset.track && btn.dataset.track.match(/track\/([A-Za-z0-9]+)/);
  if (!m) return;
  player.src = `https://open.spotify.com/embed/track/${m[1]}?utm_source=generator&theme=0`;
});

// Optional ambient sound toggle (off by default, calm WebAudio synth only)
const soundBtn = document.querySelector(".sound-toggle");

if (soundBtn) {
  let soundOn = false;
  let ctx = null;
  try {
    soundOn = localStorage.getItem("sound") === "on";
  } catch (e) {}

  const ambient = (() => {
    let master;
    let filter;
    let delay;
    let running = false;
    let chordTimer;
    let sparkleTimer;
    let voices = [];
    let pausedForSpotify = false;
    let chordIndex = 0;

    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const chords = [
      [45, 52, 60, 64],
      [41, 48, 57, 64],
      [38, 50, 57, 65],
      [40, 47, 55, 62]
    ];
    const sparkleNotes = [69, 72, 74, 76, 79, 81, 84];
    const VOLUME = 0.06;

    function build() {
      master = ctx.createGain();
      master.gain.value = 0;
      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.7;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.05;
      lfoGain.gain.value = 350;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();
      delay = ctx.createDelay(2);
      delay.delayTime.value = 0.48;
      const fb = ctx.createGain();
      fb.gain.value = 0.38;
      delay.connect(fb).connect(delay);
      delay.connect(master);
      filter.connect(master);
      master.connect(ctx.destination);
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.value = midi(33);
      subGain.gain.value = 0.35;
      sub.connect(subGain).connect(master);
      sub.start();
    }

    function playChord() {
      const t = ctx.currentTime;
      const notes = chords[chordIndex++ % chords.length];
      voices.forEach((v) => {
        v.g.gain.cancelScheduledValues(t);
        v.g.gain.setValueAtTime(v.g.gain.value, t);
        v.g.gain.linearRampToValueAtTime(0, t + 5);
        v.oscs.forEach((o) => o.stop(t + 5.2));
      });
      voices = notes.map((n) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.09, t + 5);
        const oscs = [-7, 7].map((detune) => {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = midi(n);
          o.detune.value = detune;
          o.connect(g);
          o.start(t);
          return o;
        });
        g.connect(filter);
        return { g, oscs };
      });
    }

    function sparkle() {
      if (!running) return;
      const t = ctx.currentTime;
      const n = sparkleNotes[Math.floor(Math.random() * sparkleNotes.length)];
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = midi(n);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      o.connect(g);
      g.connect(delay);
      g.connect(master);
      o.start(t);
      o.stop(t + 2.6);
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
      playChord();
      chordTimer = setInterval(playChord, 12000);
      sparkleTimer = setTimeout(sparkle, 3000);
      fadeTo(VOLUME, 4);
    }

    function stop(secs = 2) {
      if (!running) return;
      running = false;
      clearInterval(chordTimer);
      clearTimeout(sparkleTimer);
      fadeTo(0, secs);
    }

    window.addEventListener("blur", () => {
      setTimeout(() => {
        if (document.activeElement && document.activeElement.tagName === "IFRAME" && running) {
          pausedForSpotify = true;
          stop(1.5);
        }
      }, 0);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop(0.5);
      else if (soundOn) start();
    });

    return {
      start,
      stop,
      clearSpotifyPause() {
        pausedForSpotify = false;
      }
    };
  })();

  function setSound(on) {
    soundOn = on;
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.setAttribute("aria-label", on ? "Turn ambient sound off" : "Turn ambient sound on");
    soundBtn.title = "Ambient sound: " + (on ? "on" : "off");
    try {
      localStorage.setItem("sound", on ? "on" : "off");
    } catch (e) {}
    if (on) {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      ambient.start();
    } else {
      ambient.stop();
    }
  }

  setSound(soundOn);

  document.addEventListener(
    "pointerdown",
    () => {
      if (soundOn && ctx && ctx.state === "suspended") ctx.resume();
      if (soundOn) ambient.start();
    },
    { once: true }
  );

  soundBtn.addEventListener("click", () => {
    ambient.clearSpotifyPause();
    setSound(!soundOn);
  });
}

// Framed Gallery Lightbox (directional slide, thumbnails, keyboard focus trap & touch swipe)
const lightbox = document.getElementById("lightbox");

if (lightbox) {
  const lbTitle = document.getElementById("lightbox-title");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbPdf = document.getElementById("lightbox-pdf");
  const lbPicture = document.getElementById("lightbox-picture");
  const lbImg = document.getElementById("lightbox-img");
  const lbThumbs = document.getElementById("lightbox-thumbs");
  const lbStage = document.getElementById("lightbox-stage");
  const lbCloseBtn = lightbox.querySelector(".lightbox-close");
  const lbPrevBtn = document.getElementById("lightbox-prev");
  const lbNextBtn = document.getElementById("lightbox-next");

  let activeItems = [];
  let activeIndex = 0;
  let lastTrigger = null;

  lightbox.inert = true;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function preloadAround(idx) {
    if (activeItems.length < 2) return;
    const nextIdx = (idx + 1) % activeItems.length;
    const prevIdx = (idx - 1 + activeItems.length) % activeItems.length;
    [nextIdx, prevIdx].forEach((i) => {
      const preload = new Image();
      preload.src = activeItems[i].webp || activeItems[i].src;
    });
  }

  function renderSlide(idx, direction = "fade") {
    const item = activeItems[idx];
    if (!item) return;
    activeIndex = idx;

    lbPicture.classList.remove("is-slide-next", "is-slide-prev", "is-fade");
    lbImg.src = item.webp || item.src;
    lbImg.alt = item.alt;

    // Force reflow cleanly so rapid clicks restart directional slide animation reliably
    void lbPicture.offsetWidth;
    if (direction === "next") lbPicture.classList.add("is-slide-next");
    else if (direction === "prev") lbPicture.classList.add("is-slide-prev");
    else lbPicture.classList.add("is-fade");

    lbCounter.textContent = `${pad2(idx + 1)} / ${pad2(activeItems.length)}`;
    if (lbTitle && item.title) {
      lbTitle.textContent = item.title;
    }
    if (lbPdf) {
      if (item.pdf) {
        lbPdf.href = item.pdf;
        lbPdf.hidden = false;
      } else {
        lbPdf.hidden = true;
      }
    }

    const thumbBtns = lbThumbs.querySelectorAll(".lightbox-thumb");
    thumbBtns.forEach((btn, i) => {
      const selected = i === idx;
      btn.setAttribute("aria-selected", String(selected));
      if (selected) {
        btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    });

    preloadAround(idx);
  }

  function buildThumbs() {
    lbThumbs.innerHTML = "";
    activeItems.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lightbox-thumb";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(i === activeIndex));
      btn.setAttribute("aria-label", `Show photo ${i + 1} of ${activeItems.length}`);

      const img = document.createElement("img");
      img.src = item.webp || item.src;
      img.alt = "";
      btn.appendChild(img);

      btn.addEventListener("click", () => {
        if (i === activeIndex) return;
        const dir = i > activeIndex ? "next" : "prev";
        renderSlide(i, dir);
      });
      lbThumbs.appendChild(btn);
    });
  }

  function openLightbox(items, startIdx, title, triggerEl) {
    activeItems = items;
    activeIndex = startIdx;
    lastTrigger = triggerEl || null;
    if (lbTitle) lbTitle.textContent = title || "Photo gallery";

    buildThumbs();
    renderSlide(startIdx, "fade");

    lightbox.inert = false;
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.classList.add("open");
    document.body.classList.add("lightbox-open");

    if (lbCloseBtn) lbCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.inert = true;
    document.body.classList.remove("lightbox-open");
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  function stepSlide(delta) {
    if (!activeItems.length) return;
    const next = (activeIndex + delta + activeItems.length) % activeItems.length;
    renderSlide(next, delta > 0 ? "next" : "prev");
  }

  document.querySelectorAll("[data-gallery]").forEach((galleryEl) => {
    const fallbackTitle = galleryEl.getAttribute("data-gallery") || "Photo gallery";
    const links = [...galleryEl.querySelectorAll(".gallery-item")];
    const items = links.map((a) => {
      const img = a.querySelector("img");
      return {
        src: a.getAttribute("href"),
        webp: a.getAttribute("data-webp") || "",
        title: a.getAttribute("data-title") || fallbackTitle,
        pdf: a.getAttribute("data-pdf") || "",
        alt: img ? img.getAttribute("alt") || "" : ""
      };
    });

    links.forEach((a, idx) => {
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openLightbox(items, idx, items[idx].title, a);
      });
    });
  });

  lightbox.querySelectorAll("[data-lightbox-close]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  if (lbPrevBtn) lbPrevBtn.addEventListener("click", () => stepSlide(-1));
  if (lbNextBtn) lbNextBtn.addEventListener("click", () => stepSlide(1));
  lightbox.querySelectorAll("[data-lightbox-prev]").forEach((el) => {
    el.addEventListener("click", () => stepSlide(-1));
  });
  lightbox.querySelectorAll("[data-lightbox-next]").forEach((el) => {
    el.addEventListener("click", () => stepSlide(1));
  });

  // Keyboard navigation + focus trap inside dialog
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepSlide(1);
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepSlide(-1);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      if (activeIndex !== 0) renderSlide(0, "prev");
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      const last = activeItems.length - 1;
      if (activeIndex !== last) renderSlide(last, "next");
      return;
    }
    if (e.key === "Tab") {
      const focusables = [...lightbox.querySelectorAll("button, a[href]")].filter(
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
  });

  // Touch swipe navigation on mobile (45px threshold)
  if (lbStage) {
    let touchStartX = 0;
    let touchStartY = 0;

    lbStage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    lbStage.addEventListener(
      "touchend",
      (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepSlide(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }
}
