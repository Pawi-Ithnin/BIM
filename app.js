import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const VRM_URL = "./pawi.vrm";
const IDLE_DELAY_MS = 2800;

const IDLE_LEFT_ARM = {
  lUpper: [0.05, 0, -1.32],
  lLower: [0.25, 0, 0.18],
  lHand: [0.08, 0, 0],
  lFingers: [0.25, 0.25, 0.25, 0.25, 0.25],
  lThumbExtra: [0.0, 0.0]
};

const POSES = {
  IDLE: {
    rUpper: [0.05, 0, 1.32],
    rLower: [0.25, 0, -0.18],
    rHand: [0.08, 0, 0],
    ...IDLE_LEFT_ARM,
    fingers: [0.25, 0.25, 0.25, 0.25, 0.25],
    thumbExtra: [0.0, 0.0],
    kitaCircle: false,
    diaSweep: false,
    mataTap: false,
    sepuluhShake: false,
    bolehNod: false,
    dengarCup: false,
    suaraArc: false,
    adaPulse: false,
    surauLift: false
  },
  SATU: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -0.15, 0.04],
    ...IDLE_LEFT_ARM,
    fingers: [0.0, 0.0, 0.95, 0.95, 0.95],
    thumbExtra: [1.6, 1.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  DUA: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -0.15, 0.04],
    ...IDLE_LEFT_ARM,
    fingers: [1.15, 0.0, 0.0, 0.95, 0.95],
    thumbExtra: [0.35, 0.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  TIGA: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -0.15, 0.04],
    ...IDLE_LEFT_ARM,
    fingers: [0.05, 0.0, 0.0, 0.95, 0.95],
    thumbExtra: [-0.25, 0.0],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  EMPAT: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -0.15, 0.04],
    ...IDLE_LEFT_ARM,
    fingers: [1.15, 0.0, 0.0, 0.0, 0.0],
    thumbExtra: [0.35, 0.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  LIMA: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -0.15, 0.04],
    ...IDLE_LEFT_ARM,
    fingers: [0.0, 0.0, 0.0, 0.0, 0.0],
    thumbExtra: [-0.35, -0.1],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  ENAM: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.04, -0.23, 0.05],
    ...IDLE_LEFT_ARM,
    fingers: [0.3, 0.0, 0.0, 0.0, 0.92],
    thumbExtra: [1.47, 0.15],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  TUJUH: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [-0.3, -0.15, 0.05],
    ...IDLE_LEFT_ARM,
    fingers: [1.5, 0.0, 0.0, 0.92, 0.0],
    thumbExtra: [1.6, -1.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  LAPAN: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -1.25, 0.05],
    ...IDLE_LEFT_ARM,
    fingers: [1.05, 0.0, 0.92, 0.0, 0.0],
    thumbExtra: [0.3, 0.15],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  SEMBILAN: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [0.1, -1.25, 0.05],
    ...IDLE_LEFT_ARM,
    fingers: [1.05, 0.92, 0.0, 0.0, 0.0],
    thumbExtra: [0.3, 0.15],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  SEPULUH: {
    rUpper: [0.7, 0, -0.03],
    rLower: [1.08, -1.42, 0],
    rHand: [1.08, -1.5, 0.0],
    ...IDLE_LEFT_ARM,
    fingers: [1.35, 0.95, 0.95, 0.95, 1.0],
    thumbExtra: [0.55, 1.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: true, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  BOLEH: {
    rUpper: [1.74, 0, -0.84],
    rLower: [1.32, -1.65, 0],
    rHand: [-0.03, 0.62, 0.05],
    lUpper: [1.74, 0, 0.84],
    lLower: [1.32, 1.65, 0],
    lHand: [-0.03, -0.62, -0.05],
    fingers: [1.8, 1.65, 1.65, 1.65, 1.65],
    thumbExtra: [1.6, -0.88],
    lFingers: [1.8, 1.65, 1.65, 1.65, 1.65],
    lThumbExtra: [1.6, -0.88],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: true, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  ADA: {
    rUpper: [1.66, 0, -0.69],
    rLower: [1.81, -1.8, 0],
    rHand: [1.62, 0.16, 0.27],
    lUpper: [1.66, 0, 0.69],
    lLower: [1.81, 1.8, 0],
    lHand: [1.62, -0.16, -0.27],
    fingers: [0.03, 1.65, 1.65, 1.65, 1.65],
    thumbExtra: [1.6, 1.2],
    lFingers: [0.03, 1.65, 1.65, 1.65, 1.65],
    lThumbExtra: [1.6, 1.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: true, surauLift: false
  },
  SURAU: {
    rUpper: [1.15, 0, -0.68],
    rLower: [1.95, -1.55, 0],
    rHand: [0.25, 0.45, 0.08],
    lUpper: [1.15, 0, 0.68],
    lLower: [1.95, 1.55, 0],
    lHand: [0.25, -0.45, -0.08],
    fingers: [1.55, 1.65, 1.65, 1.65, 1.65],
    thumbExtra: [1.1, 0.65],
    lFingers: [1.55, 1.65, 1.65, 1.65, 1.65],
    lThumbExtra: [1.1, 0.65],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: true
  },
  DENGAR: {
    rUpper: [0.93, 0, -1.03],
    rLower: [2.27, -1.69, 0],
    rHand: [0.39, 2.04, 0.43],
    ...IDLE_LEFT_ARM,
    fingers: [0.15, 0.06, 0.08, 0.1, 0.12],
    thumbExtra: [-0.35, 0.15],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: true, suaraArc: false, adaPulse: false, surauLift: false
  },
  SUARA: {
    rUpper: [1.85, 0, -0.92],
    rLower: [1.89, -1.84, 0],
    rHand: [-0.76, -1.96, 1.2],
    ...IDLE_LEFT_ARM,
    fingers: [0.0, 0.0, 0.0, 1.65, 1.65],
    thumbExtra: [1.6, 1.2],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: true, adaPulse: false, surauLift: false
  },
  SAYA: {
    rUpper: [1.5, 0, -0.45],
    rLower: [2.18, -1.8, 0],
    rHand: [0.38, -1.43, 0.23],
    ...IDLE_LEFT_ARM,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    thumbExtra: [0.1, 0.05],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  AWAK: {
    rUpper: [1.8, 0, -0.18],
    rLower: [1.48, -0.35, 0],
    rHand: [0.12, -0.25, 0.05],
    ...IDLE_LEFT_ARM,
    fingers: [0.85, 0.0, 0.9, 0.9, 0.9],
    thumbExtra: [0.1, 0.05],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  DIA: {
    rUpper: [1.45, 0, -0.88],
    rLower: [1.18, -0.28, 0],
    rHand: [0.1, -0.15, -0.35],
    ...IDLE_LEFT_ARM,
    fingers: [0.85, 0.0, 0.92, 0.92, 0.92],
    thumbExtra: [0.1, 0.05],
    kitaCircle: false, diaSweep: true, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  KITA: {
    rUpper: [2.97, 0, -0.46],
    rLower: [1.31, -1.42, 0],
    rHand: [1.35, 0.15, 0.12],
    ...IDLE_LEFT_ARM,
    fingers: [0.9, 0.05, 0.9, 0.9, 0.9],
    thumbExtra: [0.1, 0.05],
    kitaCircle: true, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  DADA: {
    rUpper: [1.27, 0, -0.73],
    rLower: [2.2, -2.26, 0],
    rHand: [1.24, 0.2, -0.12],
    ...IDLE_LEFT_ARM,
    fingers: [0.05, 0.0, 0.0, 0.0, 0.0],
    thumbExtra: [-0.25, 0.0],
    kitaCircle: false, diaSweep: false, mataTap: false, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  },
  MATA: {
    rUpper: [0.47, 0, -1.0],
    rLower: [2.35, -1.25, 0],
    rHand: [0.45, -0.95, 0.15],
    ...IDLE_LEFT_ARM,
    fingers: [0.85, 0.0, 0.9, 0.9, 0.9],
    thumbExtra: [0.1, 0.05],
    kitaCircle: false, diaSweep: false, mataTap: true, sepuluhShake: false, bolehNod: false, dengarCup: false, suaraArc: false, adaPulse: false, surauLift: false
  }
};

const ALIASES = {
  "1": "SATU", "2": "DUA", "3": "TIGA", "4": "EMPAT", "5": "LIMA",
  "6": "ENAM", "7": "TUJUH", "8": "LAPAN", "9": "SEMBILAN", "10": "SEPULUH",
  DAPAT: "BOLEH", BISA: "BOLEH",
  WUJUD: "ADA", TERSEDIA: "ADA",
  MUSOLLA: "SURAU",
  MENDENGAR: "DENGAR", AUDIO: "DENGAR",
  BUNYI: "SUARA", VOKAL: "SUARA",
  ANDA: "AWAK", BELIAU: "DIA", KAMI: "KITA"
};

const SLIDER_SECTIONS = [
  {
    title: "Lengan & Tapak (Kanan)",
    items: [
      { id: "rUpperX", label: "Bahu X", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rUpper[0], set: (p, v) => (p.rUpper[0] = v) },
      { id: "rUpperZ", label: "Bahu Z", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rUpper[2], set: (p, v) => (p.rUpper[2] = v) },
      { id: "rLowerX", label: "Siku X", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rLower[0], set: (p, v) => (p.rLower[0] = v) },
      { id: "rLowerY", label: "Lengan Y", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rLower[1], set: (p, v) => (p.rLower[1] = v) },
      { id: "rHandX", label: "Tapak X 360°", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rHand[0], set: (p, v) => (p.rHand[0] = v) },
      { id: "rHandY", label: "Tapak Y 360°", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rHand[1], set: (p, v) => (p.rHand[1] = v) },
      { id: "rHandZ", label: "Tapak Z 360°", min: -3.14, max: 3.14, step: 0.01, get: (p) => p.rHand[2], set: (p, v) => (p.rHand[2] = v) }
    ]
  },
  {
    title: "Jari (Kanan)",
    items: [
      { id: "f0", label: "Ibu Jari", min: 0, max: 1.8, step: 0.01, get: (p) => p.fingers[0], set: (p, v) => (p.fingers[0] = v) },
      { id: "tYaw", label: "Ibu Jari Silang Y", min: -1.6, max: 1.6, step: 0.01, get: (p) => (p.thumbExtra?.[0] ?? 0), set: (p, v) => { p.thumbExtra = p.thumbExtra || [0, 0]; p.thumbExtra[0] = v; } },
      { id: "tPitch", label: "Ibu Jari Pangkal X", min: -1.2, max: 1.2, step: 0.01, get: (p) => (p.thumbExtra?.[1] ?? 0), set: (p, v) => { p.thumbExtra = p.thumbExtra || [0, 0]; p.thumbExtra[1] = v; } },
      { id: "f1", label: "Telunjuk", min: 0, max: 1.65, step: 0.01, get: (p) => p.fingers[1], set: (p, v) => (p.fingers[1] = v) },
      { id: "f2", label: "Jari Tengah", min: 0, max: 1.65, step: 0.01, get: (p) => p.fingers[2], set: (p, v) => (p.fingers[2] = v) },
      { id: "f3", label: "Jari Manis", min: 0, max: 1.65, step: 0.01, get: (p) => p.fingers[3], set: (p, v) => (p.fingers[3] = v) },
      { id: "f4", label: "Kelingking", min: 0, max: 1.65, step: 0.01, get: (p) => p.fingers[4], set: (p, v) => (p.fingers[4] = v) }
    ]
  }
];

const host = document.getElementById("canvasHost");
const statusEl = document.getElementById("status");
const badgeEl = document.getElementById("badge");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const searchResults = document.getElementById("searchResults");
const voiceBtn = document.getElementById("voiceBtn");
const toggleAdjustBtn = document.getElementById("toggleAdjustBtn");
const adjustPanel = document.getElementById("adjustPanel");
const slidersHost = document.getElementById("slidersHost");
const resetPoseBtn = document.getElementById("resetPoseBtn");
const copyJsonBtn = document.getElementById("copyJsonBtn");
const adjustStatus = document.getElementById("adjustStatus");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
const target = new THREE.Vector3(0, 1.25, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.copy(target);

scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.4));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
dirLight.position.set(1.5, 2.8, 2.2);
scene.add(dirLight);

function clonePose(p) {
  const lFingers = p.lFingers || IDLE_LEFT_ARM.lFingers;
  const lThumbExtra = p.lThumbExtra || IDLE_LEFT_ARM.lThumbExtra;
  return {
    rUpper: [...p.rUpper],
    rLower: [...p.rLower],
    rHand: [...p.rHand],
    lUpper: [...p.lUpper],
    lLower: [...p.lLower],
    lHand: [...p.lHand],
    fingers: [...p.fingers],
    thumbExtra: [...(p.thumbExtra || [0, 0])],
    lFingers: [...lFingers],
    lThumbExtra: [...lThumbExtra],
    kitaCircle: Boolean(p.kitaCircle),
    diaSweep: Boolean(p.diaSweep),
    mataTap: Boolean(p.mataTap),
    sepuluhShake: Boolean(p.sepuluhShake),
    bolehNod: Boolean(p.bolehNod),
    dengarCup: Boolean(p.dengarCup),
    suaraArc: Boolean(p.suaraArc),
    adaPulse: Boolean(p.adaPulse),
    surauLift: Boolean(p.surauLift)
  };
}

let currentVrm = null;
let activeSign = "IDLE";
let activePose = clonePose(POSES.IDLE);
let idleTimer = null;
let elapsed = 0;

function resize() {
  if (!host) return;
  const rect = host.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  camera.aspect = w / h;
  camera.position.set(0, 1.3, 2.7);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  controls.target.copy(target);
  controls.update();
  renderer.setSize(w, h, false);
}

new ResizeObserver(resize).observe(host);
resize();

const sliderRefs = {};

function wrapRad(v) {
  let n = v;
  while (n > Math.PI) n -= Math.PI * 2;
  while (n < -Math.PI) n += Math.PI * 2;
  return n;
}

function buildQuickPalmButtons() {
  const bar = document.createElement("div");
  bar.style.display = "flex";
  bar.style.gap = "6px";
  bar.style.marginBottom = "10px";
  bar.style.flexWrap = "wrap";

  const makeBtn = (label, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.flex = "1";
    b.style.minWidth = "90px";
    b.style.padding = "6px 8px";
    b.style.borderRadius = "8px";
    b.style.border = "1px solid rgba(255,255,255,0.2)";
    b.style.background = "rgba(16,185,129,0.2)";
    b.style.color = "#fff";
    b.style.fontSize = "12px";
    b.style.cursor = "pointer";
    b.addEventListener("click", () => {
      clearTimeout(idleTimer);
      onClick();
      syncSliders();
    });
    return b;
  };

  bar.append(
    makeBtn("Hadap Depan", () => {
      activePose.rHand[1] = 0.0;
      adjustStatus.textContent = "Tapak: Hadap Depan (Y = 0.00)";
    }),
    makeBtn("Hadap Belakang", () => {
      activePose.rHand[1] = 3.14;
      adjustStatus.textContent = "Tapak: Hadap Belakang (Y = 3.14)";
    }),
    makeBtn("Pusing +90°", () => {
      activePose.rHand[1] = Number(wrapRad(activePose.rHand[1] + Math.PI / 2).toFixed(2));
      adjustStatus.textContent = `Tapak Y = ${activePose.rHand[1].toFixed(2)}`;
    })
  );

  slidersHost.appendChild(bar);
}

function buildSliders() {
  slidersHost.innerHTML = "";
  buildQuickPalmButtons();

  SLIDER_SECTIONS.forEach((sec) => {
    const head = document.createElement("div");
    head.className = "slider-group";
    head.textContent = sec.title;
    slidersHost.appendChild(head);

    sec.items.forEach((def) => {
      const row = document.createElement("label");
      row.className = "slider-row";

      const nameEl = document.createElement("span");
      nameEl.textContent = def.label;

      const input = document.createElement("input");
      input.type = "range";
      input.min = String(def.min);
      input.max = String(def.max);
      input.step = String(def.step);

      const valEl = document.createElement("span");

      const val = Number(def.get(activePose) ?? 0);
      input.value = val.toFixed(2);
      valEl.textContent = val.toFixed(2);

      input.addEventListener("input", () => {
        clearTimeout(idleTimer);
        const num = parseFloat(input.value);
        def.set(activePose, num);
        valEl.textContent = num.toFixed(2);
      });

      row.append(nameEl, input, valEl);
      slidersHost.appendChild(row);
      sliderRefs[def.id] = { input, valEl, def };
    });
  });
}

function syncSliders() {
  Object.values(sliderRefs).forEach(({ input, valEl, def }) => {
    const val = Number(def.get(activePose) ?? 0);
    input.value = val.toFixed(2);
    valEl.textContent = val.toFixed(2);
  });
}

buildSliders();

function resolveSign(raw) {
  const q = String(raw || "").trim().toUpperCase();
  if (!q) return null;
  if (POSES[q] && q !== "IDLE") return q;
  if (ALIASES[q]) return ALIASES[q];
  return null;
}

function setSign(name, autoIdle = true) {
  const key = POSES[name] ? name : "IDLE";
  activeSign = key;
  activePose = clonePose(POSES[key]);
  badgeEl.textContent = `ISYARAT: ${key}`;
  syncSliders();

  clearTimeout(idleTimer);
  const panelOpen = !adjustPanel.classList.contains("hidden");
  if (autoIdle && key !== "IDLE" && !panelOpen) {
    idleTimer = setTimeout(() => setSign("IDLE", false), IDLE_DELAY_MS);
  }
}

toggleAdjustBtn.addEventListener("click", () => {
  adjustPanel.classList.toggle("hidden");
  const isOpen = !adjustPanel.classList.contains("hidden");
  toggleAdjustBtn.classList.toggle("active", isOpen);
  if (isOpen) {
    clearTimeout(idleTimer);
    syncSliders();
  } else if (activeSign !== "IDLE") {
    idleTimer = setTimeout(() => setSign("IDLE", false), IDLE_DELAY_MS);
  }
});

resetPoseBtn.addEventListener("click", () => {
  activePose = clonePose(POSES[activeSign] || POSES.IDLE);
  syncSliders();
  adjustStatus.textContent = `Direset ke ${activeSign}.`;
});

copyJsonBtn.addEventListener("click", async () => {
  const payload = JSON.stringify({ [activeSign]: activePose }, null, 2);
  try {
    await navigator.clipboard.writeText(payload);
    adjustStatus.textContent = `JSON ${activeSign} disalin.`;
  } catch (_) {
    adjustStatus.textContent = payload;
  }
});

function renderResults(raw) {
  const q = raw.trim().toUpperCase();
  clearSearch.classList.toggle("hidden", !q);
  if (!q) {
    searchResults.classList.add("hidden");
    searchResults.innerHTML = "";
    return;
  }

  const allEntries = [
    ...Object.keys(POSES).filter((k) => k !== "IDLE").map((k) => ({ label: k, sign: k })),
    ...Object.entries(ALIASES).map(([alias, sign]) => ({ label: `${alias} → ${sign}`, sign }))
  ];
  const matches = allEntries.filter((entry) => entry.label.includes(q));

  searchResults.innerHTML = "";
  matches.forEach((entry) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-item";
    btn.textContent = entry.label;
    btn.addEventListener("click", () => {
      searchInput.value = entry.sign;
      setSign(entry.sign, true);
      searchResults.classList.add("hidden");
    });
    searchResults.appendChild(btn);
  });
  searchResults.classList.toggle("hidden", matches.length === 0);

  const exact = resolveSign(q);
  if (exact) setSign(exact, true);
}

searchInput.addEventListener("input", (e) => renderResults(e.target.value));
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const q = searchInput.value.trim().toUpperCase();
    const exact = resolveSign(q);
    if (exact) {
      searchInput.value = exact;
      setSign(exact, true);
      searchResults.classList.add("hidden");
    }
  }
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  renderResults("");
  setSign("IDLE", false);
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) searchResults.classList.add("hidden");
});

function applyFingerCurl(h, prefix, curl, alpha, thumbExtra = [0, 0]) {
  const segs = ["Proximal", "Intermediate", "Distal"];
  const isRight = prefix.startsWith("right");
  const isThumb = prefix.endsWith("Thumb");
  const sign = isRight ? -1 : 1;

  segs.forEach((seg, i) => {
    const bone = h.getNormalizedBoneNode(`${prefix}${seg}`);
    if (!bone) return;

    if (isThumb) {
      const curlScale = i === 0 ? 0.92 : i === 1 ? 1.12 : 1.25;
      const yawBase = i === 0 ? 1.0 : i === 1 ? 0.72 : 0.32;
      const pitchBase = i === 0 ? 0.5 : 0.2;

      const targetZ = sign * curl * curlScale;
      const targetY = sign * (curl * yawBase + thumbExtra[0] * (i === 0 ? 1 : 0.55));
      const targetX = curl * pitchBase + (i === 0 ? thumbExtra[1] : 0);

      bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, targetZ, alpha);
      bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, targetY, alpha);
      bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, targetX, alpha);
      return;
    }

    const scale = i === 0 ? 1.22 : i === 1 ? 1.16 : 1.04;
    const extraGrip = Math.max(0, curl - 0.85);
    const targetZ = sign * curl * scale;
    const targetY = -sign * extraGrip * (i === 0 ? 0.35 : 0.22);

    bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, targetZ, alpha);
    bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, targetY, alpha);
  });
}

function applyPose(vrm, dt) {
  const h = vrm?.humanoid;
  if (!h) return;

  const pose = activePose;
  const alpha = 1 - Math.exp(-10 * dt);

  const circleAngle = pose.kitaCircle ? elapsed * 2.8 : 0;
  const circleZ = pose.kitaCircle ? Math.cos(circleAngle) * 0.42 : 0;
  const circleX = pose.kitaCircle ? Math.sin(circleAngle) * 0.14 : 0;
  const lowerYOffset = pose.kitaCircle ? Math.sin(circleAngle) * 0.55 : 0;

  const sweepWave = pose.diaSweep ? Math.sin(elapsed * 3.0) : 0;
  const sweepUpperZ = pose.diaSweep ? sweepWave * 0.16 : 0;
  const sweepHandZ = pose.diaSweep ? sweepWave * 0.18 : 0;

  const tapWave = pose.mataTap ? Math.abs(Math.sin(elapsed * 4.5)) : 0;
  const tapLowerX = pose.mataTap ? -tapWave * 0.12 : 0;

  const shakeWave = pose.sepuluhShake ? Math.sin(elapsed * 7.5) : 0;
  const shakeHandZ = pose.sepuluhShake ? shakeWave * 0.22 : 0;

  const nodWave = pose.bolehNod ? Math.abs(Math.sin(elapsed * 4.2)) : 0;
  const nodLowerX = pose.bolehNod ? nodWave * 0.24 : 0;
  const nodHandX = pose.bolehNod ? nodWave * 0.22 : 0;

  const dengarPush = pose.dengarCup ? Math.abs(Math.sin(elapsed * 3.6)) : 0;
  const dengarUpperZ = pose.dengarCup ? dengarPush * 0.14 : 0;
  const dengarHandZ = pose.dengarCup ? -dengarPush * 0.16 : 0;

  const suaraPhase = pose.suaraArc ? (Math.sin(elapsed * 2.6) + 1) * 0.5 : 0;
  const suaraUpperZ = pose.suaraArc ? -suaraPhase * 0.28 : 0;
  const suaraLowerX = pose.suaraArc ? -suaraPhase * 0.35 : 0;

  const adaWave = pose.adaPulse ? Math.abs(Math.sin(elapsed * 3.8)) : 0;
  const adaUpperZ = pose.adaPulse ? adaWave * 0.18 : 0;

  const surauPhase = pose.surauLift ? (Math.sin(elapsed * 2.8) + 1) * 0.5 : 0;
  const surauUpperX = pose.surauLift ? surauPhase * 0.45 : 0;
  const surauLowerX = pose.surauLift ? -surauPhase * 0.35 : 0;

  const map = [
    ["rightUpperArm", [pose.rUpper[0] + circleX + surauUpperX, pose.rUpper[1], pose.rUpper[2] + circleZ + sweepUpperZ + dengarUpperZ + suaraUpperZ + adaUpperZ]],
    ["rightLowerArm", [pose.rLower[0] + tapLowerX + nodLowerX + suaraLowerX + surauLowerX, pose.rLower[1] + lowerYOffset, pose.rLower[2]]],
    ["rightHand", [pose.rHand[0] + nodHandX, pose.rHand[1], pose.rHand[2] + sweepHandZ + shakeHandZ + dengarHandZ]],
    ["leftUpperArm", [pose.lUpper[0] + surauUpperX, pose.lUpper[1], pose.lUpper[2] - adaUpperZ]],
    ["leftLowerArm", [pose.lLower[0] + nodLowerX + surauLowerX, pose.lLower[1], pose.lLower[2]]],
    ["leftHand", [pose.lHand[0] + nodHandX, pose.lHand[1], pose.lHand[2]]]
  ];

  map.forEach(([boneName, rot]) => {
    const bone = h.getNormalizedBoneNode(boneName);
    if (!bone || !rot) return;
    bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, rot[0], alpha);
    bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, rot[1], alpha);
    bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, rot[2], alpha);
  });

  const fingerNames = ["Thumb", "Index", "Middle", "Ring", "Little"];
  fingerNames.forEach((name, idx) => {
    applyFingerCurl(h, `right${name}`, pose.fingers[idx], alpha, pose.thumbExtra);
    applyFingerCurl(h, `left${name}`, pose.lFingers[idx], alpha, pose.lThumbExtra);
  });
}

const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
let lastSpokenSign = "";
let lastSpokenAt = 0;
let finalTranscriptBuffer = "";

function extractSignFromText(clean) {
  const ordered = [
    ["SEPULUH", /\b(SEPULUH|10)\b/], ["SEMBILAN", /\b(SEMBILAN|9)\b/],
    ["LAPAN", /\b(LAPAN|8)\b/], ["TUJUH", /\b(TUJUH|7)\b/],
    ["ENAM", /\b(ENAM|6)\b/], ["LIMA", /\b(LIMA|5)\b/],
    ["EMPAT", /\b(EMPAT|4)\b/], ["TIGA", /\b(TIGA|3)\b/],
    ["DUA", /\b(DUA|2)\b/], ["SATU", /\b(SATU|1)\b/],
    ["BOLEH", /\b(BOLEH|DAPAT|BISA)\b/],
    ["ADA", /\b(ADA|WUJUD|TERSEDIA)\b/],
    ["SURAU", /\b(SURAU|MUSOLLA)\b/],
    ["DENGAR", /\b(DENGAR|MENDENGAR|AUDIO)\b/],
    ["SUARA", /\b(SUARA|BUNYI|VOKAL)\b/],
    ["KITA", /\b(KITA|KAMI)\b/], ["AWAK", /\b(AWAK|ANDA)\b/],
    ["DIA", /\b(DIA|BELIAU)\b/], ["DADA", /\bDADA\b/],
    ["MATA", /\bMATA\b/], ["SAYA", /\bSAYA\b/]
  ];
  const hit = ordered.find(([, re]) => re.test(clean));
  return hit ? hit[0] : null;
}

function triggerVoiceSign(sign) {
  if (!sign) return;
  const now = Date.now();
  if (sign === lastSpokenSign && now - lastSpokenAt < 900) return;
  lastSpokenSign = sign;
  lastSpokenAt = now;
  setSign(sign, true);
}

voiceBtn.addEventListener("click", () => {
  if (!SpeechRec) {
    statusEl.textContent = "Browser tidak sokong pengecaman suara.";
    return;
  }

  if (!rec) {
    rec = new SpeechRec();
    rec.lang = "ms-MY";
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      statusEl.textContent = "Mic aktif (ms-MY) — sila bercakap...";
    };

    rec.onerror = (event) => {
      if (event.error === "no-speech") {
        statusEl.textContent = "Tiada suara dikesan, menunggu...";
        return;
      }
      if (event.error === "aborted") return;
      statusEl.textContent = `Ralat mic: ${event.error}`;
    };

    rec.onresult = (event) => {
      let interimText = "";
      let newFinalText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res[0]?.transcript || "";
        if (res.isFinal) {
          newFinalText += ` ${transcript}`;
        } else {
          interimText += ` ${transcript}`;
        }
      }

      if (newFinalText.trim()) {
        finalTranscriptBuffer = `${finalTranscriptBuffer} ${newFinalText}`.trim();
      }

      const displayText = (interimText.trim() || finalTranscriptBuffer).toUpperCase();
      if (!displayText) return;

      searchInput.value = displayText;
      clearSearch.classList.remove("hidden");
      statusEl.textContent = `Didengar: "${displayText}"`;

      const words = displayText.split(/\s+/);
      const tailText = words.slice(-4).join(" ");
      const sign = extractSignFromText(tailText) || extractSignFromText(displayText);
      triggerVoiceSign(sign);
    };

    rec.onend = () => {
      if (!listening) return;
      setTimeout(() => {
        if (!listening) return;
        try {
          rec.start();
        } catch (_) {
          listening = false;
          voiceBtn.classList.remove("listening");
          voiceBtn.textContent = "Mula Dengar Suara (ms-MY)";
        }
      }, 250);
    };
  }

  if (!listening) {
    listening = true;
    finalTranscriptBuffer = "";
    lastSpokenSign = "";
    lastSpokenAt = 0;
    voiceBtn.classList.add("listening");
    voiceBtn.textContent = "Henti Dengar Suara";
    try {
      rec.start();
    } catch (_) {}
  } else {
    listening = false;
    voiceBtn.classList.remove("listening");
    voiceBtn.textContent = "Mula Dengar Suara (ms-MY)";
    try {
      rec.stop();
    } catch (_) {}
    setSign("IDLE", false);
  }
});

const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

loader.load(
  VRM_URL,
  (gltf) => {
    const vrm = gltf.userData.vrm;
    if (!vrm) {
      statusEl.textContent = "Fail VRM tidak sah.";
      badgeEl.textContent = "STATUS: RALAT";
      return;
    }

    if (typeof VRMUtils.removeUnnecessaryVertices === "function") {
      VRMUtils.removeUnnecessaryVertices(gltf.scene);
    }
    if (typeof VRMUtils.combineSkeletons === "function") {
      VRMUtils.combineSkeletons(gltf.scene);
    }
    if (vrm.meta?.metaVersion === "0" && typeof VRMUtils.rotateVRM0 === "function") {
      VRMUtils.rotateVRM0(vrm);
    }

    vrm.scene.rotation.y = 0;
    scene.add(vrm.scene);
    currentVrm = vrm;
    statusEl.textContent = "pawi.vrm sedia — taip, sebut, atau tekan Adjust.";
    setSign("IDLE", false);
  },
  (ev) => {
    if (ev.total > 0) {
      const pct = Math.round((ev.loaded / ev.total) * 100);
      statusEl.textContent = `Memuatkan ./pawi.vrm (${pct}%)...`;
    }
  },
  (err) => {
    console.error(err);
    statusEl.textContent = "Gagal muat ./pawi.vrm.";
    badgeEl.textContent = "STATUS: GAGAL";
  }
);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  if (currentVrm) {
    applyPose(currentVrm, dt);
    currentVrm.update(dt);
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();
