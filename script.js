"use strict";

/* ============================================================
   Wild Color Studio
   - 6 animals, each an SVG with named clickable parts
   - tap a color, then tap a part to fill it
   - save colored animals to a localStorage-backed "Zoo"
   ============================================================ */

const PALETTE = [
  "#e53935", // red
  "#fb8c00", // orange
  "#fdd835", // yellow
  "#43a047", // green
  "#00897b", // teal
  "#29b6f6", // sky
  "#1e88e5", // blue
  "#8e24aa", // purple
  "#ec407a", // pink
  "#8d6e63", // brown
  "#212121", // black
  "#ffffff", // white
];

const BLANK = "#ffffff";

/* Each animal: emoji, label, viewBox, build(fillFn) returns SVG inner markup,
   and a `preview` map of nice default colors used for home/gallery thumbnails. */
const ANIMALS = {
  peacock: {
    emoji: "🦚",
    label: "peacock",
    viewBox: "0 0 220 220",
    preview: { tail: "#00897b", body: "#1e88e5", head: "#29b6f6", crest: "#43a047", beak: "#fb8c00" },
    build: (f) => `
      <ellipse data-part="tail" cx="110" cy="105" rx="100" ry="95" fill="${f("tail")}" stroke="#222" stroke-width="3"/>
      <circle cx="60" cy="70" r="11" fill="#fff" stroke="#222" stroke-width="3"/>
      <circle cx="160" cy="70" r="11" fill="#fff" stroke="#222" stroke-width="3"/>
      <circle cx="60" cy="150" r="11" fill="#fff" stroke="#222" stroke-width="3"/>
      <circle cx="160" cy="150" r="11" fill="#fff" stroke="#222" stroke-width="3"/>
      <ellipse data-part="body" cx="110" cy="135" rx="34" ry="58" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <circle data-part="head" cx="110" cy="78" r="26" fill="${f("head")}" stroke="#222" stroke-width="3"/>
      <path data-part="crest" d="M110 52 L104 30 M110 52 L116 30 M110 52 L110 26" fill="none" stroke="${f("crest")}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="103" cy="74" r="4" fill="#222"/>
      <circle cx="117" cy="74" r="4" fill="#222"/>
      <polygon data-part="beak" points="110,86 100,98 120,98" fill="${f("beak")}" stroke="#222" stroke-width="3"/>`,
  },

  tiger: {
    emoji: "🐯",
    label: "tiger",
    viewBox: "0 0 220 220",
    preview: { face: "#fb8c00", leftEar: "#fb8c00", rightEar: "#fb8c00", muzzle: "#ffffff", nose: "#ec407a", stripes: "#212121" },
    build: (f) => `
      <ellipse data-part="leftEar" cx="58" cy="58" rx="26" ry="26" fill="${f("leftEar")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="rightEar" cx="162" cy="58" rx="26" ry="26" fill="${f("rightEar")}" stroke="#222" stroke-width="3"/>
      <circle data-part="face" cx="110" cy="115" r="86" fill="${f("face")}" stroke="#222" stroke-width="3"/>
      <g data-part="stripes" fill="${f("stripes")}">
        <path d="M110 30 l-8 28 l16 0 z"/>
        <path d="M58 70 l22 14 l-6 12 l-24 -12 z"/>
        <path d="M162 70 l-22 14 l6 12 l24 -12 z"/>
        <rect x="36" y="120" width="26" height="9" rx="4"/>
        <rect x="158" y="120" width="26" height="9" rx="4"/>
        <rect x="40" y="140" width="22" height="9" rx="4"/>
        <rect x="158" y="140" width="22" height="9" rx="4"/>
      </g>
      <ellipse data-part="muzzle" cx="110" cy="148" rx="44" ry="32" fill="${f("muzzle")}" stroke="#222" stroke-width="3"/>
      <circle cx="86" cy="104" r="6" fill="#222"/>
      <circle cx="134" cy="104" r="6" fill="#222"/>
      <polygon data-part="nose" points="110,132 98,124 122,124" fill="${f("nose")}" stroke="#222" stroke-width="3"/>
      <path d="M110 138 v14 M110 152 q-12 8 -22 2 M110 152 q12 8 22 2" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>`,
  },

  elephant: {
    emoji: "🐘",
    label: "elephant",
    viewBox: "0 0 220 220",
    preview: { body: "#90a4ae", ear: "#78909c", trunk: "#90a4ae", tusk: "#ffffff" },
    build: (f) => `
      <ellipse data-part="ear" cx="74" cy="110" rx="48" ry="58" fill="${f("ear")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="body" cx="128" cy="120" rx="78" ry="74" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <path data-part="trunk" d="M96 150 q-30 10 -28 44 q2 24 24 22 q16 -2 12 -20 q-3 -12 -12 -10" fill="${f("trunk")}" stroke="#222" stroke-width="3"/>
      <path data-part="tusk" d="M118 168 q-2 26 -16 30" fill="none" stroke="${f("tusk")}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="120" cy="96" r="7" fill="#222"/>`,
  },

  parrot: {
    emoji: "🦜",
    label: "parrot",
    viewBox: "0 0 220 220",
    preview: { tail: "#43a047", wing: "#1e88e5", body: "#e53935", head: "#fdd835", beak: "#fb8c00", belly: "#fb8c00" },
    build: (f) => `
      <path data-part="tail" d="M120 150 q40 30 70 60 q-30 -2 -50 -16 q4 18 -2 34 q-18 -22 -26 -56 z" fill="${f("tail")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="body" cx="108" cy="130" rx="50" ry="60" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="belly" cx="92" cy="140" rx="26" ry="40" fill="${f("belly")}" stroke="#222" stroke-width="3"/>
      <path data-part="wing" d="M130 96 q42 6 40 60 q-26 -6 -44 -28 z" fill="${f("wing")}" stroke="#222" stroke-width="3"/>
      <circle data-part="head" cx="100" cy="64" r="38" fill="${f("head")}" stroke="#222" stroke-width="3"/>
      <circle cx="92" cy="58" r="6" fill="#222"/>
      <path data-part="beak" d="M64 64 q-26 4 -22 22 q18 4 26 -8 z" fill="${f("beak")}" stroke="#222" stroke-width="3"/>`,
  },

  owl: {
    emoji: "🦉",
    label: "owl",
    viewBox: "0 0 220 220",
    preview: { body: "#8d6e63", belly: "#fdd835", leftWing: "#6d4c41", rightWing: "#6d4c41", beak: "#fb8c00", eyes: "#ffffff" },
    build: (f) => `
      <ellipse data-part="body" cx="110" cy="118" rx="80" ry="90" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <path data-part="leftWing" d="M40 100 q-12 50 18 88 q14 -50 8 -86 z" fill="${f("leftWing")}" stroke="#222" stroke-width="3"/>
      <path data-part="rightWing" d="M180 100 q12 50 -18 88 q-14 -50 -8 -86 z" fill="${f("rightWing")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="belly" cx="110" cy="150" rx="44" ry="52" fill="${f("belly")}" stroke="#222" stroke-width="3"/>
      <path d="M70 56 l-16 -34 q22 6 30 28 z" fill="#222"/>
      <path d="M150 56 l16 -34 q-22 6 -30 28 z" fill="#222"/>
      <circle data-part="eyes" cx="82" cy="92" r="30" fill="${f("eyes")}" stroke="#222" stroke-width="3"/>
      <circle data-part="eyes" cx="138" cy="92" r="30" fill="${f("eyes")}" stroke="#222" stroke-width="3"/>
      <circle cx="82" cy="92" r="11" fill="#222"/>
      <circle cx="138" cy="92" r="11" fill="#222"/>
      <polygon data-part="beak" points="110,104 98,124 122,124" fill="${f("beak")}" stroke="#222" stroke-width="3"/>`,
  },

  butterfly: {
    emoji: "🦋",
    label: "butterfly",
    viewBox: "0 0 220 220",
    preview: { topLeft: "#ec407a", topRight: "#8e24aa", bottomLeft: "#fb8c00", bottomRight: "#29b6f6", body: "#212121" },
    build: (f) => `
      <path data-part="topLeft" d="M106 100 q-70 -78 -96 -30 q-14 40 30 56 q40 14 66 -10 z" fill="${f("topLeft")}" stroke="#222" stroke-width="3"/>
      <path data-part="topRight" d="M114 100 q70 -78 96 -30 q14 40 -30 56 q-40 14 -66 -10 z" fill="${f("topRight")}" stroke="#222" stroke-width="3"/>
      <path data-part="bottomLeft" d="M106 108 q-50 56 -80 36 q-18 -22 6 -48 q34 -28 74 -2 z" fill="${f("bottomLeft")}" stroke="#222" stroke-width="3"/>
      <path data-part="bottomRight" d="M114 108 q50 56 80 36 q18 -22 -6 -48 q-34 -28 -74 -2 z" fill="${f("bottomRight")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="body" cx="110" cy="104" rx="11" ry="56" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <path d="M110 50 q-14 -18 -26 -22 M110 50 q14 -18 26 -22" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>
      <circle cx="84" cy="26" r="6" fill="#222"/>
      <circle cx="136" cy="26" r="6" fill="#222"/>`,
  },

  witch: {
    emoji: "🧙‍♀️",
    label: "witch",
    viewBox: "0 0 220 220",
    preview: { hat: "#8e24aa", hair: "#5d4037", face: "#ffe0b2", robe: "#5e35b1" },
    build: (f) => `
      <polygon data-part="robe" points="74,150 146,150 180,214 40,214" fill="${f("robe")}" stroke="#222" stroke-width="3"/>
      <path data-part="hair" d="M68 84 q42 -30 84 0 q16 54 4 116 q-22 -8 -28 -38 l-36 0 q-6 30 -28 38 q-12 -62 4 -116 z" fill="${f("hair")}" stroke="#222" stroke-width="3"/>
      <circle data-part="face" cx="110" cy="104" r="40" fill="${f("face")}" stroke="#222" stroke-width="3"/>
      <ellipse cx="94" cy="102" rx="7" ry="11" fill="#fff" stroke="#222" stroke-width="2"/>
      <ellipse cx="126" cy="102" rx="7" ry="11" fill="#fff" stroke="#222" stroke-width="2"/>
      <circle cx="94" cy="104" r="5" fill="#222"/>
      <circle cx="126" cy="104" r="5" fill="#222"/>
      <circle cx="96" cy="100" r="2" fill="#fff"/>
      <circle cx="128" cy="100" r="2" fill="#fff"/>
      <circle cx="80" cy="116" r="6" fill="#ffb3c1"/>
      <circle cx="140" cy="116" r="6" fill="#ffb3c1"/>
      <path d="M104 122 q6 7 12 0" fill="none" stroke="#c1694f" stroke-width="3" stroke-linecap="round"/>
      <path data-part="hat" d="M38 64 q72 -22 144 0 q-10 18 -72 18 q-62 0 -72 -18 z M70 62 q22 -66 40 -60 q4 30 22 60 z" fill="${f("hat")}" stroke="#222" stroke-width="3"/>`,
  },

  wizard: {
    emoji: "🧙",
    label: "wizard",
    viewBox: "0 0 220 220",
    preview: { hat: "#1e88e5", beard: "#eceff1", robe: "#3949ab", face: "#ffe0b2" },
    build: (f) => `
      <polygon data-part="robe" points="76,148 144,148 176,214 44,214" fill="${f("robe")}" stroke="#222" stroke-width="3"/>
      <circle data-part="face" cx="110" cy="100" r="38" fill="${f("face")}" stroke="#222" stroke-width="3"/>
      <ellipse cx="96" cy="96" rx="6" ry="9" fill="#fff" stroke="#222" stroke-width="2"/>
      <ellipse cx="124" cy="96" rx="6" ry="9" fill="#fff" stroke="#222" stroke-width="2"/>
      <circle cx="96" cy="98" r="4" fill="#222"/>
      <circle cx="124" cy="98" r="4" fill="#222"/>
      <path d="M80 84 q14 -9 28 -2 M140 84 q-14 -9 -28 -2" fill="none" stroke="#cfd8dc" stroke-width="4" stroke-linecap="round"/>
      <path data-part="beard" d="M76 106 q2 76 34 84 q32 -8 34 -84 q-34 26 -68 0 z" fill="${f("beard")}" stroke="#222" stroke-width="3"/>
      <path data-part="hat" d="M60 74 q50 -16 100 0 q-10 16 -50 16 q-40 0 -50 -16 z M82 72 q16 -74 28 -66 q12 -8 28 66 z" fill="${f("hat")}" stroke="#222" stroke-width="3"/>`,
  },

  sprite: {
    emoji: "🧚",
    label: "sprite",
    viewBox: "0 0 220 220",
    preview: { wings: "#b2ebf2", body: "#aed581", leaf: "#43a047", face: "#fff3e0" },
    build: (f) => `
      <ellipse data-part="wings" cx="64" cy="124" rx="34" ry="50" fill="${f("wings")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="wings" cx="156" cy="124" rx="34" ry="50" fill="${f("wings")}" stroke="#222" stroke-width="3"/>
      <ellipse data-part="body" cx="110" cy="140" rx="40" ry="52" fill="${f("body")}" stroke="#222" stroke-width="3"/>
      <circle data-part="face" cx="110" cy="86" r="40" fill="${f("face")}" stroke="#222" stroke-width="3"/>
      <ellipse cx="95" cy="86" rx="6" ry="11" fill="#222"/>
      <ellipse cx="125" cy="86" rx="6" ry="11" fill="#222"/>
      <circle cx="97" cy="82" r="2" fill="#fff"/>
      <circle cx="127" cy="82" r="2" fill="#fff"/>
      <circle cx="84" cy="98" r="5" fill="#ffb3c1"/>
      <circle cx="136" cy="98" r="5" fill="#ffb3c1"/>
      <path d="M104 100 q6 6 12 0" fill="none" stroke="#c1694f" stroke-width="2" stroke-linecap="round"/>
      <path data-part="leaf" d="M110 48 q-30 -8 -42 -36 q36 -2 48 22 q12 -24 48 -22 q-12 28 -42 36 z" fill="${f("leaf")}" stroke="#222" stroke-width="3"/>`,
  },

  princess: {
    emoji: "👸",
    label: "princess",
    viewBox: "0 0 220 220",
    preview: { crown: "#fdd835", hair: "#6d4c41", face: "#ffe0b2", dress: "#ec407a" },
    build: (f) => `
      <polygon data-part="dress" points="78,150 142,150 186,214 34,214" fill="${f("dress")}" stroke="#222" stroke-width="3"/>
      <path data-part="hair" d="M68 84 q42 -32 84 0 q16 56 4 118 q-22 -8 -28 -38 l-36 0 q-6 30 -28 38 q-12 -62 4 -118 z" fill="${f("hair")}" stroke="#222" stroke-width="3"/>
      <circle data-part="face" cx="110" cy="102" r="40" fill="${f("face")}" stroke="#222" stroke-width="3"/>
      <ellipse cx="94" cy="100" rx="7" ry="11" fill="#fff" stroke="#222" stroke-width="2"/>
      <ellipse cx="126" cy="100" rx="7" ry="11" fill="#fff" stroke="#222" stroke-width="2"/>
      <circle cx="94" cy="102" r="5" fill="#222"/>
      <circle cx="126" cy="102" r="5" fill="#222"/>
      <circle cx="96" cy="98" r="2" fill="#fff"/>
      <circle cx="128" cy="98" r="2" fill="#fff"/>
      <circle cx="80" cy="114" r="6" fill="#ffb3c1"/>
      <circle cx="140" cy="114" r="6" fill="#ffb3c1"/>
      <path d="M103 120 q7 7 14 0" fill="none" stroke="#e57373" stroke-width="3" stroke-linecap="round"/>
      <path data-part="crown" d="M78 60 l6 -30 l15 20 l11 -26 l11 26 l15 -20 l6 30 z" fill="${f("crown")}" stroke="#222" stroke-width="3"/>`,
  },
};

const STORAGE_KEY = "wildColorStudio.zoo";

/* ---------- State ---------- */
let currentAnimal = null;     // key into ANIMALS
let currentFills = {};        // partId -> color
let selectedColor = PALETTE[0];

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);

function svgMarkup(animalKey, fills) {
  const a = ANIMALS[animalKey];
  const fillFn = (part) => fills[part] || BLANK;
  return `<svg viewBox="${a.viewBox}" xmlns="http://www.w3.org/2000/svg">${a.build(fillFn)}</svg>`;
}

function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $("#screen-" + name).classList.add("active");
  if (name === "gallery") renderGallery();
}

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 1600);
}

/* ---------- Storage ---------- */
function loadZoo() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function saveZoo(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/* ---------- Home ---------- */
function renderHome() {
  const grid = $("#animal-grid");
  grid.innerHTML = "";
  Object.keys(ANIMALS).forEach((key) => {
    const a = ANIMALS[key];
    const card = document.createElement("button");
    card.className = "animal-card";
    card.innerHTML = `${svgMarkup(key, a.preview)}<div class="name">${a.label}</div>`;
    card.addEventListener("click", () => openColoring(key));
    grid.appendChild(card);
  });
}

/* ---------- Coloring ---------- */
function openColoring(key) {
  currentAnimal = key;
  currentFills = {};
  $("#color-title").textContent = "Color the " + ANIMALS[key].label + "!";
  drawStage();
  showScreen("color");
}

function drawStage() {
  const stage = $("#svg-stage");
  stage.innerHTML = svgMarkup(currentAnimal, currentFills);
  stage.querySelectorAll("[data-part]").forEach((el) => {
    el.addEventListener("click", () => {
      const part = el.getAttribute("data-part");
      currentFills[part] = selectedColor;
      // a part may be split across multiple elements sharing the same data-part
      stage
        .querySelectorAll(`[data-part="${part}"]`)
        .forEach((node) => node.setAttribute("fill", selectedColor));
    });
  });
}

function renderPalette() {
  const pal = $("#palette");
  pal.innerHTML = "";
  PALETTE.forEach((color) => {
    const sw = document.createElement("button");
    sw.className = "swatch" + (color === selectedColor ? " selected" : "");
    sw.style.background = color;
    sw.setAttribute("aria-label", "color " + color);
    sw.addEventListener("click", () => {
      selectedColor = color;
      pal.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
      sw.classList.add("selected");
    });
    pal.appendChild(sw);
  });
}

/* ---------- Gallery ---------- */
function renderGallery() {
  const grid = $("#gallery-grid");
  const zoo = loadZoo();
  grid.innerHTML = "";
  $("#gallery-empty").style.display = zoo.length ? "none" : "block";
  zoo.forEach((item, idx) => {
    if (!ANIMALS[item.animal]) return;
    const card = document.createElement("div");
    card.className = "gallery-card";
    card.innerHTML =
      `${svgMarkup(item.animal, item.fills || {})}` +
      `<div class="name">${ANIMALS[item.animal].label}</div>` +
      `<button class="btn btn-trash" title="Remove" aria-label="Remove">🗑</button>`;
    card.querySelector(".btn-trash").addEventListener("click", () => {
      const list = loadZoo();
      list.splice(idx, 1);
      saveZoo(list);
      renderGallery();
    });
    grid.appendChild(card);
  });
}

/* ---------- Wiring ---------- */
function init() {
  renderHome();
  renderPalette();

  document.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.getAttribute("data-go")));
  });

  $("#btn-reset").addEventListener("click", () => {
    currentFills = {};
    drawStage();
  });

  $("#btn-save").addEventListener("click", () => {
    const zoo = loadZoo();
    zoo.push({ animal: currentAnimal, fills: { ...currentFills } });
    saveZoo(zoo);
    showToast("Saved to your Zoo! 🦁");
  });
}

document.addEventListener("DOMContentLoaded", init);
