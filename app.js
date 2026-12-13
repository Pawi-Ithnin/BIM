import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const VRM_URL = "./pawi.vrm";
const IDLE_DELAY_MS = 2100;

const IDLE_POSE = {
  rUpperX: 0.05,
  rUpperY: 0,
  rUpperZ: 1.32,
  rLowerX: 0.25,
  rLowerY: 0,
  rLowerZ: -0.2,
  rHandX: 0.1,
  rHandY: 0,
  rHandZ: 0,
  lUpperX: 0.05,
  lUpperY: 0,
  lUpperZ: -1.32,
  lLowerX: 0.25,
  lLowerY: 0,
  lLowerZ: 0,
  lHandX: 0.1,
  lHandY: 0,
  lHandZ: 0,
  fingers: [0.3, 0.3, 0.3, 0.3, 0.3],
  lFingers: [0.3, 0.3, 0.3, 0.3, 0.3],
  wave: false,
  chestPulse: false,
  chinRub: false,
  noseWave: false,
  nosePoint: false,
  lipPoint: false,
  toothPoint: false,
  mouthOpen: false,
  todayDown: false,
  blueShake: false,
  yellowShake: false,
  greenShake: false
};

const BASE_POSE = {
  rUpperX: 0.78,
  rUpperY: 0,
  rUpperZ: 0.06,
  rLowerX: 1.35,
  rLowerY: -1.32,
  rLowerZ: 0,
  rHandX: -0.14,
  rHandY: -0.25,
  rHandZ: 0.1,
  lUpperX: 0.05,
  lUpperY: 0,
  lUpperZ: -1.32,
  lLowerX: 0.25,
  lLowerY: 0,
  lLowerZ: 0,
  lHandX: 0.1,
  lHandY: 0,
  lHandZ: 0,
  fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
  lFingers: [0.85, 0.85, 0.85, 0.85, 0.85],
  wave: false,
  chestPulse: false,
  chinRub: false,
  noseWave: false,
  nosePoint: false,
  lipPoint: false,
  toothPoint: false,
  mouthOpen: false,
  todayDown: false,
  blueShake: false,
  yellowShake: false,
  greenShake: false
};

const POSES = {
  "1": { ...BASE_POSE, fingers: [0.85, 0.05, 0.85, 0.85, 0.85] },
  "2": { ...BASE_POSE, fingers: [0.85, 0.05, 0.05, 0.85, 0.85] },
  "3": { ...BASE_POSE, fingers: [0.1, 0.05, 0.05, 0.85, 0.85] },
  "4": { ...BASE_POSE, fingers: [0.85, 0.05, 0.05, 0.05, 0.05] },
  "5": { ...BASE_POSE, fingers: [0.05, 0.05, 0.05, 0.05, 0.05] },
  "6": { ...BASE_POSE, rHandY: -1.1, fingers: [0.7, 0.05, 0.05, 0.05, 0.05] },
  "7": { ...BASE_POSE, rHandY: -1.1, fingers: [0.05, 0.7, 0.05, 0.05, 0.05] },
  "8": { ...BASE_POSE, rHandY: -1.1, fingers: [0.05, 0.05, 0.7, 0.05, 0.05] },
  "9": { ...BASE_POSE, rHandY: -1.1, fingers: [0.05, 0.05, 0.05, 0.7, 0.05] },
  "10": { ...BASE_POSE, rLowerX: 1.2, fingers: [0.1, 0.85, 0.85, 0.85, 0.85], wave: true },
  "SAYA": {
    ...BASE_POSE,
    rUpperX: 1.5,
    rUpperY: 0,
    rUpperZ: -0.45,
    rLowerX: 2.18,
    rLowerY: -1.8,
    rLowerZ: 0,
    rHandX: 0.38,
    rHandY: -1.43,
    rHandZ: 0.23,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false
  },
  "AWAK": {
    ...BASE_POSE,
    rUpperX: 1.8,
    rUpperY: 0,
    rUpperZ: -1.32,
    rLowerX: 1.48,
    rLowerY: -0.7,
    rLowerZ: 0,
    rHandX: 1.2,
    rHandY: 0.07,
    rHandZ: -0.35,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false
  },
  "DIA": {
    ...BASE_POSE,
    rUpperX: 1.55,
    rUpperY: 0.15,
    rUpperZ: 0.48,
    rLowerX: 1.32,
    rLowerY: -0.95,
    rLowerZ: 0,
    rHandX: 0.65,
    rHandY: -0.55,
    rHandZ: -0.2,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false
  },
  "BAPA": {
    ...BASE_POSE,
    rUpperX: -0.11,
    rUpperY: 0,
    rUpperZ: -0.97,
    rLowerX: 2.07,
    rLowerY: -2.0,
    rLowerZ: 0,
    rHandX: 0.66,
    rHandY: 0.14,
    rHandZ: -0.68,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false
  },
  "IBU": {
    ...BASE_POSE,
    rUpperX: 1.0,
    rUpperY: 0,
    rUpperZ: -1.11,
    rLowerX: 1.82,
    rLowerY: -2.0,
    rLowerZ: 0,
    rHandX: 0.22,
    rHandY: -0.15,
    rHandZ: 1.55,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false
  },
  "PEREMPUAN": {
    ...BASE_POSE,
    rUpperX: 0.99,
    rUpperY: 0.05,
    rUpperZ: -0.90,
    rLowerX: 2.40,
    rLowerY: -2.00,
    rLowerZ: 0,
    rHandX: 0.92,
    rHandY: 0.91,
    rHandZ: 0.42,
    fingers: [0.12, 0.85, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: true
  },
  "AGONG": {
    ...BASE_POSE,
    rUpperX: 0.21,
    rUpperY: 0,
    rUpperZ: -1.06,
    rLowerX: 1.85,
    rLowerY: -1.85,
    rLowerZ: 0,
    rHandX: -0.31,
    rHandY: 1.06,
    rHandZ: 0.59,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false
  },
  "BUSUK": {
    ...BASE_POSE,
    rUpperX: 0.82,
    rUpperY: 0.05,
    rUpperZ: -0.84,
    rLowerX: 2.35,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.75,
    rHandY: 0.85,
    rHandZ: 0.35,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: true
  },
  "BIBIR": {
    ...BASE_POSE,
    rUpperX: 0.91,
    rUpperY: 0.05,
    rUpperZ: -0.88,
    rLowerX: 2.42,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.88,
    rHandY: 0.78,
    rHandZ: 0.38,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    lipPoint: true
  },
  "DADA": {
    ...BASE_POSE,
    rUpperX: 1.62,
    rUpperY: 0.05,
    rUpperZ: -0.78,
    rLowerX: 1.86,
    rLowerY: -1.65,
    rLowerZ: 0,
    rHandX: 1.14,
    rHandY: -0.10,
    rHandZ: 0.22,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    lipPoint: false
  },
  "GIGI": {
    ...BASE_POSE,
    rUpperX: 0.92,
    rUpperY: 0.05,
    rUpperZ: -0.81,
    rLowerX: 2.36,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.84,
    rHandY: 0.78,
    rHandZ: 0.38,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: true
  },
  "HIDUNG": {
    ...BASE_POSE,
    rUpperX: 0.86,
    rUpperY: 0.05,
    rUpperZ: -0.85,
    rLowerX: 2.36,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.78,
    rHandY: 0.82,
    rHandZ: 0.36,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    nosePoint: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: false
  },
  "HARI INI": {
    ...BASE_POSE,
    rUpperX: 0.76,
    rUpperY: 0.05,
    rUpperZ: -0.41,
    rLowerX: 0.95,
    rLowerY: 1.80,
    rLowerZ: 0,
    rHandX: -0.31,
    rHandY: 0.08,
    rHandZ: 0.30,
    lUpperX: 0.76,
    lUpperY: -0.05,
    lUpperZ: 0.41,
    lLowerX: 0.95,
    lLowerY: -1.80,
    lLowerZ: 0,
    lHandX: -0.31,
    lHandY: -0.08,
    lHandZ: -0.30,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    lFingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    nosePoint: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: false,
    todayDown: true
  },
  "BIRU": {
    ...BASE_POSE,
    rUpperX: 0.58,
    rUpperY: 0,
    rUpperZ: 0.14,
    rLowerX: 1.58,
    rLowerY: -1.35,
    rLowerZ: 0,
    rHandX: -0.08,
    rHandY: -0.20,
    rHandZ: 0.05,
    fingers: [0.92, 0.05, 0.05, 0.05, 0.05],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    nosePoint: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: false,
    todayDown: false,
    blueShake: true,
    yellowShake: false,
    greenShake: false
  },
  "KUNING": {
    ...BASE_POSE,
    rUpperX: 0.69,
    rUpperY: 0,
    rUpperZ: -0.15,
    rLowerX: 1.31,
    rLowerY: -1.33,
    rLowerZ: 0,
    rHandX: 1.20,
    rHandY: -0.22,
    rHandZ: 0.28,
    fingers: [0.53, 0.05, 0.59, 1.00, 1.00],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    nosePoint: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: false,
    todayDown: false,
    blueShake: false,
    yellowShake: true,
    greenShake: false
  },
  "HIJAU": {
    ...BASE_POSE,
    rUpperX: 0.84,
    rUpperY: 0,
    rUpperZ: 0.10,
    rLowerX: 1.42,
    rLowerY: -2.00,
    rLowerZ: 0,
    rHandX: 0.25,
    rHandY: -0.10,
    rHandZ: -0.06,
    fingers: [0.85, 0.05, 0.05, 0.85, 0.85],
    wave: false,
    chestPulse: false,
    chinRub: false,
    noseWave: false,
    nosePoint: false,
    lipPoint: false,
    toothPoint: false,
    mouthOpen: false,
    todayDown: false,
    blueShake: false,
    yellowShake: false,
    greenShake: true
  },
  "MERDEKA": {
    ...BASE_POSE,
    rUpperX: 0.95,
    rUpperZ: 0.02,
    rLowerX: 0.85,
    rLowerY: -0.9,
    fingers: [0.85, 0.85, 0.85, 0.85, 0.85]
  }
};

const SEARCH_ALIASES = {
  ANDA: "AWAK",
  AYAH: "BAPA",
  MAK: "IBU",
  WANITA: "PEREMPUAN",
  BAU: "BUSUK",
  HARI: "HARI INI"
};

const SIGN_KEYS = Object.keys(POSES);

const canvasHost = document.getElementById("canvasHost");
const stageStatus = document.getElementById("stageStatus");
const signBadge = document.getElementById("signBadge");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");
const searchResultsEl = document.getElementById("searchResults");
const adjustPanel = document.getElementById("adjustPanel");
const toggleAdjustBtn = document.getElementById("toggleAdjustBtn");
const resetPoseBtn = document.getElementById("resetPoseBtn");
const copyJsonBtn = document.getElementById("copyJsonBtn");
const statusText = document.getElementById("statusText");
const voiceBtn = document.getElementById("voiceBtn");

const SLIDER_KEYS = [
  "rUpperX",
  "rUpperZ",
  "elbowBend",
  "rLowerY",
  "rHandX",
  "rHandZ",
  "palmYaw",
  "fThumb",
  "fIndex",
  "fMiddle",
  "fRing",
  "fLittle"
];

const FINGER_SLIDER_INDEX = {
  fThumb: 0,
  fIndex: 1,
  fMiddle: 2,
  fRing: 3,
  fLittle: 4
};

const sliders = {};
const valueLabels = {};

SLIDER_KEYS.forEach((k) => {
  sliders[k] = document.getElementById(`s_${k}`);
  valueLabels[k] = document.getElementById(`v_${k}`);
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
const lookTarget = new THREE.Vector3(0, 0.96, 0);

let currentVrm = null;
let bones = {};
let activeSign = "TIADA";
let activePose = clonePose(IDLE_POSE);
let elapsed = 0;
let idleTimer = null;
let currentMouthOpenAmount = 0;

function applyCameraFit(vrm = currentVrm) {
  const rect = canvasHost.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || canvasHost.clientWidth || 360));
  const h = Math.max(1, Math.round(rect.height || canvasHost.clientHeight || 300));
  const aspect = w / h;

  camera.aspect = aspect;

  const portraitPadding = aspect < 0.72 ? 1.14 : aspect < 1 ? 1.06 : 0.98;

  if (vrm) {
    vrm.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(vrm.scene);
    if (!box.isEmpty()) {
      const modelHeight = Math.max(0.5, box.max.y - box.min.y);
      const modelWidth = Math.max(0.4, box.max.x - box.min.x);

      const midY = box.min.y + modelHeight * 0.54;
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const halfTanV = Math.tan(fovRad / 2);
      const halfTanH = halfTanV * aspect;

      const distByHeight = ((modelHeight * 1.12) / 2) / halfTanV;
      const distByWidth = ((modelWidth * 1.32) / 2) / Math.max(halfTanH, 0.25);
      const dist = Math.max(distByHeight, distByWidth, 1.85) * portraitPadding;

      lookTarget.set(0, midY, 0);
      camera.position.set(0, midY, dist);
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      return;
    }
  }

  lookTarget.set(0, 0.96, 0);
  camera.position.set(0, 0.96, 2.2 * portraitPadding);
  camera.lookAt(lookTarget);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
canvasHost.appendChild(renderer.domElement);
applyCameraFit(null);

const resizeObserver = new ResizeObserver(() => {
  applyCameraFit(currentVrm);
});
resizeObserver.observe(canvasHost);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x475569, 1.6);
hemiLight.position.set(0, 3, 2);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
dirLight.position.set(1.5, 2.8, 2.5);
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
rimLight.position.set(-1.5, 1.5, 2);
scene.add(rimLight);

function clonePose(p) {
  return {
    ...p,
    fingers: [...(p.fingers || [0.3, 0.3, 0.3, 0.3, 0.3])],
    lFingers: [...(p.lFingers || [0.3, 0.3, 0.3, 0.3, 0.3])]
  };
}

function setStatus(msg) {
  if (statusText) statusText.textContent = msg;
  if (stageStatus) stageStatus.textContent = msg;
}

function getSliderValue(pose, key) {
  if (key in FINGER_SLIDER_INDEX) {
    const idx = FINGER_SLIDER_INDEX[key];
    return Number(pose.fingers?.[idx] ?? 0.3);
  }
  if (key === "elbowBend") {
    return Number(pose.rLowerX ?? 0);
  }
  if (key === "palmYaw") {
    return Number(pose.rHandY ?? 0);
  }
  return Number(pose[key] ?? 0);
}

function setPoseFromSlider(key, num) {
  if (key in FINGER_SLIDER_INDEX) {
    const idx = FINGER_SLIDER_INDEX[key];
    if (!Array.isArray(activePose.fingers)) {
      activePose.fingers = [0.3, 0.3, 0.3, 0.3, 0.3];
    }
    activePose.fingers[idx] = num;
    return;
  }
  if (key === "elbowBend") {
    activePose.rLowerX = num;
  } else if (key === "palmYaw") {
    activePose.rHandY = num;
  } else {
    activePose[key] = num;
  }
}

function syncSlidersFromPose(pose) {
  SLIDER_KEYS.forEach((k) => {
    const val = getSliderValue(pose, k);
    if (sliders[k]) sliders[k].value = val.toFixed(2);
    if (valueLabels[k]) valueLabels[k].textContent = val.toFixed(2);
  });
}

function clearIdleTimer() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function setIdlePose() {
  clearIdleTimer();
  activeSign = "TIADA";
  activePose = clonePose(IDLE_POSE);
  signBadge.textContent = "ISYARAT: TIADA";
  syncSlidersFromPose(activePose);
}

function scheduleIdleReturn() {
  clearIdleTimer();
  if (!adjustPanel.classList.contains("hidden")) return;

  idleTimer = setTimeout(() => {
    setIdlePose();
  }, IDLE_DELAY_MS);
}

function selectSign(key) {
  if (!POSES[key]) {
    setIdlePose();
    return;
  }
  activeSign = key;
  activePose = clonePose(POSES[key]);
  signBadge.textContent = `ISYARAT: ${key}`;
  syncSlidersFromPose(activePose);

  scheduleIdleReturn();
}

function resolveSignFromQuery(rawQuery) {
  const q = rawQuery.trim().toUpperCase();
  if (!q) return null;
  if (POSES[q]) return q;
  if (SEARCH_ALIASES[q] && POSES[SEARCH_ALIASES[q]]) {
    return SEARCH_ALIASES[q];
  }
  return null;
}

function getMatchingSigns(rawQuery) {
  const q = rawQuery.trim().toUpperCase();
  if (!q) return SIGN_KEYS;

  const directMatches = SIGN_KEYS.filter((key) => key.includes(q));
  const aliasMatches = Object.entries(SEARCH_ALIASES)
    .filter(([alias, target]) => alias.includes(q) && POSES[target] && !directMatches.includes(target))
    .map(([, target]) => target);

  return [...directMatches, ...aliasMatches];
}

function hideSearchResults() {
  searchResultsEl.classList.add("hidden");
  searchResultsEl.innerHTML = "";
}

function renderSearchResults(rawQuery = "") {
  const q = rawQuery.trim();
  clearSearchBtn.classList.toggle("hidden", q.length === 0);

  const matches = getMatchingSigns(q);
  searchResultsEl.innerHTML = "";

  if (matches.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "search-empty";
    emptyEl.textContent = `Tiada isyarat padan untuk "${q}"`;
    searchResultsEl.appendChild(emptyEl);
    searchResultsEl.classList.remove("hidden");
    return;
  }

  matches.forEach((key, idx) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "search-item" + (q.length > 0 && idx === 0 ? " active" : "");
    item.setAttribute("role", "option");
    item.textContent = key;
    item.addEventListener("click", () => {
      searchInput.value = key;
      clearSearchBtn.classList.remove("hidden");
      selectSign(key);
      hideSearchResults();
      searchInput.blur();
    });
    searchResultsEl.appendChild(item);
  });

  searchResultsEl.classList.remove("hidden");
}

searchInput.addEventListener("focus", () => {
  renderSearchResults(searchInput.value);
});

searchInput.addEventListener("click", () => {
  renderSearchResults(searchInput.value);
});

searchInput.addEventListener("input", () => {
  const val = searchInput.value;
  renderSearchResults(val);

  const exactKey = resolveSignFromQuery(val);
  if (exactKey) {
    selectSign(exactKey);
  }
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const exactKey = resolveSignFromQuery(searchInput.value);
    const matches = getMatchingSigns(searchInput.value);
    const chosen = exactKey || matches[0];
    if (chosen) {
      searchInput.value = chosen;
      clearSearchBtn.classList.remove("hidden");
      selectSign(chosen);
      hideSearchResults();
      searchInput.blur();
    }
  } else if (e.key === "Escape") {
    hideSearchResults();
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) {
    hideSearchResults();
  }
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  setIdlePose();
  renderSearchResults("");
  searchInput.focus();
});

SLIDER_KEYS.forEach((k) => {
  if (!sliders[k]) return;
  sliders[k].addEventListener("input", () => {
    clearIdleTimer();
    const num = parseFloat(sliders[k].value);
    setPoseFromSlider(k, num);
    if (valueLabels[k]) valueLabels[k].textContent = num.toFixed(2);
  });
});

toggleAdjustBtn.addEventListener("click", () => {
  adjustPanel.classList.toggle("hidden");
  if (!adjustPanel.classList.contains("hidden")) {
    clearIdleTimer();
  } else if (activeSign !== "TIADA") {
    scheduleIdleReturn();
  }
});

resetPoseBtn.addEventListener("click", () => {
  if (activeSign === "TIADA") {
    setIdlePose();
  } else {
    activePose = clonePose(POSES[activeSign]);
    syncSlidersFromPose(activePose);
  }
});

copyJsonBtn.addEventListener("click", async () => {
  const payload = JSON.stringify({ [activeSign]: activePose }, null, 2);
  try {
    await navigator.clipboard.writeText(payload);
    setStatus(`Disalin: ${activeSign}`);
  } catch {
    setStatus(payload);
  }
});

function extractBones(vrm) {
  const h = vrm.humanoid;
  const get = (name) => h.getNormalizedBoneNode(name) || h.getRawBoneNode(name);
  return {
    rUpperArm: get("rightUpperArm"),
    rLowerArm: get("rightLowerArm"),
    rHand: get("rightHand"),
    lUpperArm: get("leftUpperArm"),
    lLowerArm: get("leftLowerArm"),
    lHand: get("leftHand"),
    rThumbProximal: get("rightThumbMetacarpal") || get("rightThumbProximal"),
    rThumbDistal: get("rightThumbDistal"),
    rIndexProximal: get("rightIndexProximal"),
    rIndexIntermediate: get("rightIndexIntermediate"),
    rIndexDistal: get("rightIndexDistal"),
    rMiddleProximal: get("rightMiddleProximal"),
    rMiddleIntermediate: get("rightMiddleIntermediate"),
    rMiddleDistal: get("rightMiddleDistal"),
    rRingProximal: get("rightRingProximal"),
    rRingIntermediate: get("rightRingIntermediate"),
    rRingDistal: get("rightRingDistal"),
    rLittleProximal: get("rightLittleProximal"),
    rLittleIntermediate: get("rightLittleIntermediate"),
    rLittleDistal: get("rightLittleDistal"),
    lThumbProximal: get("leftThumbMetacarpal") || get("leftThumbProximal"),
    lThumbDistal: get("leftThumbDistal"),
    lIndexProximal: get("leftIndexProximal"),
    lIndexIntermediate: get("leftIndexIntermediate"),
    lIndexDistal: get("leftIndexDistal"),
    lMiddleProximal: get("leftMiddleProximal"),
    lMiddleIntermediate: get("leftMiddleIntermediate"),
    lMiddleDistal: get("leftMiddleDistal"),
    lRingProximal: get("leftRingProximal"),
    lRingIntermediate: get("leftRingIntermediate"),
    lRingDistal: get("leftRingDistal"),
    lLittleProximal: get("leftLittleProximal"),
    lLittleIntermediate: get("leftLittleIntermediate"),
    lLittleDistal: get("leftLittleDistal")
  };
}

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function applyFingerCurl(prox, mid, dist, curl, dt, lambda = 26) {
  const target = curl * 1.15;
  if (prox) prox.rotation.z = damp(prox.rotation.z, target, lambda, dt);
  if (mid) mid.rotation.z = damp(mid.rotation.z, target * 0.9, lambda, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, target * 0.75, lambda, dt);
}

function applyLeftFingerCurl(prox, mid, dist, curl, dt, lambda = 26) {
  const target = -curl * 1.15;
  if (prox) prox.rotation.z = damp(prox.rotation.z, target, lambda, dt);
  if (mid) mid.rotation.z = damp(mid.rotation.z, target * 0.9, lambda, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, target * 0.75, lambda, dt);
}

function applyThumbCurl(prox, dist, curl, dt, lambda = 26) {
  if (prox) prox.rotation.y = damp(prox.rotation.y, -curl * 0.65, lambda, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, curl * 0.7, lambda, dt);
}

function applyLeftThumbCurl(prox, dist, curl, dt, lambda = 26) {
  if (prox) prox.rotation.y = damp(prox.rotation.y, curl * 0.65, lambda, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, -curl * 0.7, lambda, dt);
}

function updateMouthExpression(vrm, dt) {
  const targetAmount = activePose.mouthOpen ? 0.75 : 0;
  currentMouthOpenAmount = damp(currentMouthOpenAmount, targetAmount, 18, dt);

  const em = vrm.expressionManager;
  if (!em) return;

  const candidates = ["aa", "oh", "a", "ou"];
  for (const name of candidates) {
    try {
      em.setValue(name, name === "aa" ? currentMouthOpenAmount : 0);
    } catch {}
  }
}

function updateAvatarPose(dt) {
  if (!currentVrm || !bones.rUpperArm) return;

  const isIdle = activeSign === "TIADA";
  const armLambda = isIdle ? 11 : 24;
  const handLambda = isIdle ? 13 : 26;
  const fingerLambda = isIdle ? 14 : 28;

  const waveOffset = activePose.wave ? Math.sin(elapsed * 8) * 0.25 : 0;
  const pulseOffset = activePose.chestPulse ? Math.sin(elapsed * 4.5) * 0.06 : 0;

  // Geselan atas ke bawah (naik/turun di sepanjang dagu)
  const chinRubWave = activePose.chinRub ? Math.sin(elapsed * 7.5) : 0;
  const chinRubUpperX = activePose.chinRub ? chinRubWave * 0.09 : 0;
  const chinRubHandZ = activePose.chinRub ? chinRubWave * 0.14 : 0;

  // Gerakan kecil di hadapan hidung untuk isyarat BUSUK
  const noseWaveOffset = activePose.noseWave ? Math.sin(elapsed * 7) * 0.12 : 0;

  // Gerakan kecil jari tunjuk di hadapan bibir untuk isyarat BIBIR
  const lipPointWave = activePose.lipPoint ? Math.sin(elapsed * 6.5) : 0;
  const lipPointUpperX = activePose.lipPoint ? lipPointWave * 0.05 : 0;
  const lipPointHandY = activePose.lipPoint ? lipPointWave * 0.08 : 0;

  // Gerakan kecil jari tunjuk menghala ke gigi untuk isyarat GIGI
  const toothPointWave = activePose.toothPoint ? Math.sin(elapsed * 6.5) : 0;
  const toothPointUpperX = activePose.toothPoint ? toothPointWave * 0.05 : 0;
  const toothPointHandY = activePose.toothPoint ? toothPointWave * 0.08 : 0;

  // Pergerakan ke bawah berulang secara serentak pada kedua-dua belah tangan untuk HARI INI
  const todayDownWave = activePose.todayDown ? (Math.sin(elapsed * 6.5) + 1) * 0.5 : 0;
  const todayDownOffset = activePose.todayDown ? -todayDownWave * 0.18 : 0;

  // Goncangan kecil pergelangan tangan (bentuk tangan B) untuk isyarat BIRU
  const blueShakeYaw = activePose.blueShake ? Math.sin(elapsed * 11) * 0.18 : 0;
  const blueShakeRoll = activePose.blueShake ? Math.sin(elapsed * 11) * 0.10 : 0;

  // Pusing depan-belakang pada tapak tangan untuk isyarat KUNING
  const yellowShakePitch = activePose.yellowShake ? Math.sin(elapsed * 8.5) * 0.24 : 0;

  // Goncangan kecil pergelangan tangan untuk isyarat HIJAU
  const greenShakeYaw = activePose.greenShake ? Math.sin(elapsed * 10.5) * 0.18 : 0;
  const greenShakeRoll = activePose.greenShake ? Math.sin(elapsed * 10.5) * 0.10 : 0;

  bones.rUpperArm.rotation.x = damp(
    bones.rUpperArm.rotation.x,
    (activePose.rUpperX ?? 0) + pulseOffset + chinRubUpperX + lipPointUpperX + toothPointUpperX + todayDownOffset,
    armLambda,
    dt
  );
  bones.rUpperArm.rotation.y = damp(bones.rUpperArm.rotation.y, activePose.rUpperY ?? 0, armLambda, dt);
  bones.rUpperArm.rotation.z = damp(bones.rUpperArm.rotation.z, activePose.rUpperZ ?? 0, armLambda, dt);

  if (bones.rLowerArm) {
    bones.rLowerArm.rotation.x = damp(bones.rLowerArm.rotation.x, (activePose.rLowerX ?? 0) + pulseOffset * 1.1, armLambda, dt);
    bones.rLowerArm.rotation.y = damp(bones.rLowerArm.rotation.y, activePose.rLowerY ?? 0, armLambda, dt);
    bones.rLowerArm.rotation.z = damp(bones.rLowerArm.rotation.z, activePose.rLowerZ ?? 0, armLambda, dt);
  }

  if (bones.rHand) {
    bones.rHand.rotation.x = damp(
      bones.rHand.rotation.x,
      (activePose.rHandX ?? 0) + yellowShakePitch,
      handLambda,
      dt
    );
    bones.rHand.rotation.y = damp(
      bones.rHand.rotation.y,
      (activePose.rHandY ?? 0) + noseWaveOffset + lipPointHandY + toothPointHandY + blueShakeYaw + greenShakeYaw,
      handLambda,
      dt
    );
    bones.rHand.rotation.z = damp(
      bones.rHand.rotation.z,
      (activePose.rHandZ ?? 0) + waveOffset + chinRubHandZ + blueShakeRoll + greenShakeRoll,
      handLambda,
      dt
    );
  }

  if (bones.lUpperArm) {
    bones.lUpperArm.rotation.x = damp(
      bones.lUpperArm.rotation.x,
      (activePose.lUpperX ?? 0.05) + todayDownOffset,
      armLambda,
      dt
    );
    bones.lUpperArm.rotation.y = damp(bones.lUpperArm.rotation.y, activePose.lUpperY ?? 0, armLambda, dt);
    bones.lUpperArm.rotation.z = damp(bones.lUpperArm.rotation.z, activePose.lUpperZ ?? -1.32, armLambda, dt);
  }
  if (bones.lLowerArm) {
    bones.lLowerArm.rotation.x = damp(bones.lLowerArm.rotation.x, activePose.lLowerX ?? 0.25, armLambda, dt);
    bones.lLowerArm.rotation.y = damp(bones.lLowerArm.rotation.y, activePose.lLowerY ?? 0, armLambda, dt);
    bones.lLowerArm.rotation.z = damp(bones.lLowerArm.rotation.z, activePose.lLowerZ ?? 0, armLambda, dt);
  }
  if (bones.lHand) {
    bones.lHand.rotation.x = damp(bones.lHand.rotation.x, activePose.lHandX ?? 0.1, handLambda, dt);
    bones.lHand.rotation.y = damp(bones.lHand.rotation.y, activePose.lHandY ?? 0, handLambda, dt);
    bones.lHand.rotation.z = damp(bones.lHand.rotation.z, activePose.lHandZ ?? 0, handLambda, dt);
  }

  const [fThumb, fIndex, fMiddle, fRing, fLittle] = activePose.fingers;
  applyThumbCurl(bones.rThumbProximal, bones.rThumbDistal, fThumb, dt, fingerLambda);
  applyFingerCurl(bones.rIndexProximal, bones.rIndexIntermediate, bones.rIndexDistal, fIndex, dt, fingerLambda);
  applyFingerCurl(bones.rMiddleProximal, bones.rMiddleIntermediate, bones.rMiddleDistal, fMiddle, dt, fingerLambda);
  applyFingerCurl(bones.rRingProximal, bones.rRingIntermediate, bones.rRingDistal, fRing, dt, fingerLambda);
  applyFingerCurl(bones.rLittleProximal, bones.rLittleIntermediate, bones.rLittleDistal, fLittle, dt, fingerLambda);

  const [lfThumb, lfIndex, lfMiddle, lfRing, lfLittle] = activePose.lFingers || [0.3, 0.3, 0.3, 0.3, 0.3];
  applyLeftThumbCurl(bones.lThumbProximal, bones.lThumbDistal, lfThumb, dt, fingerLambda);
  applyLeftFingerCurl(bones.lIndexProximal, bones.lIndexIntermediate, bones.lIndexDistal, lfIndex, dt, fingerLambda);
  applyLeftFingerCurl(bones.lMiddleProximal, bones.lMiddleIntermediate, bones.lMiddleDistal, lfMiddle, dt, fingerLambda);
  applyLeftFingerCurl(bones.lRingProximal, bones.lRingIntermediate, bones.lRingDistal, lfRing, dt, fingerLambda);
  applyLeftFingerCurl(bones.lLittleProximal, bones.lLittleIntermediate, bones.lLittleDistal, lfLittle, dt, fingerLambda);

  updateMouthExpression(currentVrm, dt);
  currentVrm.update(dt);
}

const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

loader.load(
  VRM_URL,
  (gltf) => {
    const vrm = gltf.userData.vrm;
    if (!vrm) {
      setStatus("Fail VRM tidak sah.");
      return;
    }

    if (VRMUtils.rotateVRM0) {
      VRMUtils.rotateVRM0(vrm);
    }

    vrm.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.frustumCulled = false;
      }
    });

    vrm.scene.position.set(0, 0, 0);
    vrm.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(vrm.scene);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      vrm.scene.position.x -= center.x;
      vrm.scene.position.z -= center.z;
      vrm.scene.position.y -= box.min.y;
      vrm.scene.updateMatrixWorld(true);
    }

    scene.add(vrm.scene);
    currentVrm = vrm;
    bones = extractBones(vrm);
    applyCameraFit(vrm);
    setStatus("Sedia (pawi.vrm dimuatkan).");
  },
  (progress) => {
    if (progress.total > 0) {
      const pct = Math.round((progress.loaded / progress.total) * 100);
      setStatus(`Memuatkan ./pawi.vrm (${pct}%)...`);
    }
  },
  (err) => {
    console.error(err);
    setStatus("Gagal muat ./pawi.vrm — semak fail & pelayan.");
  }
);

window.addEventListener("resize", () => {
  applyCameraFit(currentVrm);
});

const VOICE_SIGN_MAP = {
  SAYA: ["SAYA"],
  AWAK: ["AWAK", "ANDA"],
  DIA: ["DIA"],
  BAPA: ["BAPA", "AYAH"],
  IBU: ["IBU", "MAK"],
  PEREMPUAN: ["PEREMPUAN", "WANITA"],
  AGONG: ["AGONG"],
  BUSUK: ["BUSUK", "BAU"],
  BIBIR: ["BIBIR"],
  DADA: ["DADA"],
  GIGI: ["GIGI"],
  HIDUNG: ["HIDUNG"],
  "HARI INI": ["HARI INI", "HARI"],
  BIRU: ["BIRU"],
  KUNING: ["KUNING"],
  HIJAU: ["HIJAU"],
  MERDEKA: ["MERDEKA"]
};

const WORD_TO_NUMBER = {
  SATU: "1",
  DUA: "2",
  TIGA: "3",
  EMPAT: "4",
  LIMA: "5",
  ENAM: "6",
  TUJUH: "7",
  LAPAN: "8",
  SEMBILAN: "9",
  SEPULUH: "10"
};

const SORTED_VOICE_ENTRIES = Object.entries(VOICE_SIGN_MAP).sort(
  (a, b) => Math.max(...b[1].map((w) => w.length)) - Math.max(...a[1].map((w) => w.length))
);

function hasPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, "i").test(text);
}

function findSignInText(rawText) {
  const clean = (rawText || "")
    .toUpperCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return null;

  for (const [signKey, keywords] of SORTED_VOICE_ENTRIES) {
    if (!POSES[signKey]) continue;
    if (keywords.some((kw) => hasPhrase(clean, kw))) {
      return signKey;
    }
  }

  const digitMatch = clean.match(/\b(10|[1-9])\b/);
  if (digitMatch && POSES[digitMatch[1]]) {
    return digitMatch[1];
  }

  for (const [word, numKey] of Object.entries(WORD_TO_NUMBER)) {
    if (hasPhrase(clean, word) && POSES[numKey]) {
      return numKey;
    }
  }

  return null;
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;
let lastTriggeredSign = null;
let lastTriggeredAt = 0;

function triggerSignImmediate(signKey, spokenText, isFinal) {
  if (!signKey || !POSES[signKey]) return;
  const now = performance.now();

  if (signKey === lastTriggeredSign && now - lastTriggeredAt < 350) {
    return;
  }

  lastTriggeredSign = signKey;
  lastTriggeredAt = now;

  selectSign(signKey);
  if (searchInput) {
    searchInput.value = signKey;
    clearSearchBtn?.classList.remove("hidden");
  }
  setStatus(isFinal ? `Suara: "${spokenText}" → ${signKey}` : `Dikesan: "${spokenText}" → ${signKey}`);
}

function stopVoiceMode(resetToIdle = true) {
  isListening = false;
  lastTriggeredSign = null;
  voiceBtn.classList.remove("listening");
  voiceBtn.textContent = "Mula Dengar Suara";
  if (recognition) {
    try {
      recognition.stop();
    } catch {}
  }
  if (resetToIdle) {
    setIdlePose();
  }
}

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "ms-MY";
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  recognition.onstart = () => {
    setStatus("Mendengar suara (ms-MY)...");
  };

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const isFinal = Boolean(res.isFinal);

      for (let alt = 0; alt < res.length; alt++) {
        const transcript = (res[alt]?.transcript || "").trim();
        if (!transcript) continue;

        const matchedSign = findSignInText(transcript);
        if (matchedSign) {
          triggerSignImmediate(matchedSign, transcript, isFinal);
          return;
        }
      }

      const primaryText = (res[0]?.transcript || "").trim();
      if (primaryText) {
        setStatus(isFinal ? `Suara: "${primaryText}"` : `Mendengar: "${primaryText}"...`);
      }
    }
  };

  recognition.onerror = (event) => {
    if (event.error === "no-speech") return;
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      setStatus("Akses mikrofon disekat.");
      stopVoiceMode(false);
    } else if (event.error === "audio-capture") {
      setStatus("Mikrofon tidak dijumpai.");
      stopVoiceMode(false);
    } else if (event.error !== "aborted") {
      setStatus(`Ralat suara: ${event.error}`);
    }
  };

  recognition.onend = () => {
    if (!isListening) return;
    setTimeout(() => {
      if (!isListening) return;
      try {
        recognition.start();
      } catch {
        stopVoiceMode(false);
        setStatus("Suara terhenti. Tekan Mula Dengar Suara.");
      }
    }, 60);
  };
}

voiceBtn.addEventListener("click", () => {
  if (!recognition) {
    setStatus("Pelayar tidak menyokong suara.");
    return;
  }

  if (!isListening) {
    isListening = true;
    lastTriggeredSign = null;
    voiceBtn.classList.add("listening");
    voiceBtn.textContent = "Berhenti Dengar Suara";
    try {
      recognition.start();
    } catch {
      stopVoiceMode(false);
      setStatus("Gagal mula dengar suara.");
    }
  } else {
    stopVoiceMode(true);
    setStatus("Dengar suara dihentikan.");
  }
});

setIdlePose();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  updateAvatarPose(dt);
  renderer.render(scene, camera);
}

animate();
