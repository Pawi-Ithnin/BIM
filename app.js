import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const VRM_URL = "./pawi.vrm";

const dom = {
  signBadge: document.getElementById("signBadge"),
  toggleAdjustBtn: document.getElementById("toggleAdjustBtn"),
  adjustPanel: document.getElementById("adjustPanel"),
  resetPoseBtn: document.getElementById("resetPoseBtn"),
  copyJsonBtn: document.getElementById("copyJsonBtn"),
  searchInput: document.getElementById("searchInput"),
  clearSearch: document.getElementById("clearSearch"),
  searchResults: document.getElementById("searchResults"),
  canvasHost: document.getElementById("canvasHost"),
  stageStatus: document.getElementById("stageStatus"),
  statusText: document.getElementById("vrmStatusText") || document.getElementById("statusText"),
  voiceBtn: document.getElementById("voiceBtn"),
  transcriptDisplay: document.getElementById("transcriptDisplay"),
  outputWord: document.getElementById("outputWord")
};

const SLIDER_KEYS = [
  "rUpperX", "rUpperZ", "elbowBend", "rLowerY",
  "rHandX", "rHandZ", "palmYaw",
  "fThumb", "fIndex", "fMiddle", "fRing", "fLittle"
];

const sliders = {};
const valueLabels = {};
for (const key of SLIDER_KEYS) {
  sliders[key] = document.getElementById(`s_${key}`);
  valueLabels[key] = document.getElementById(`v_${key}`);
}

const DEFAULT_POSE = {
  rUpperX: 0.78,
  rUpperZ: 0.06,
  rLowerX: 0.0,
  elbowBend: 1.35,
  rLowerY: -1.32,
  rHandX: -0.14,
  rHandY: 0.0,
  rHandZ: 0.10,
  palmYaw: -0.25,
  fThumb: 0.30,
  fIndex: 0.30,
  fMiddle: 0.30,
  fRing: 0.30,
  fLittle: 0.30
};

const POSES = {
  IDLE: { ...DEFAULT_POSE },
  ADA: {
    ...DEFAULT_POSE,
    rUpperX: 1.39,
    rUpperZ: -0.52,
    rLowerX: 2.18,
    elbowBend: 1.55,
    rLowerY: -1.75,
    rHandX: 1.20,
    rHandY: -0.40,
    rHandZ: 1.73,
    palmYaw: -0.45,
    fThumb: 0.25,
    fIndex: 0.15,
    fMiddle: 0.15,
    fRing: 0.15,
    fLittle: 0.15
  },
  SAYA: {
    ...DEFAULT_POSE,
    rUpperX: 0.95,
    rUpperZ: -0.20,
    elbowBend: 1.65,
    rLowerY: -1.45,
    palmYaw: -0.85,
    fThumb: 0.85,
    fIndex: 0.85,
    fMiddle: 0.85,
    fRing: 0.85,
    fLittle: 0.85
  },
  AWAK: {
    ...DEFAULT_POSE,
    rUpperX: 1.15,
    rUpperZ: 0.05,
    elbowBend: 0.45,
    rLowerY: -0.35,
    palmYaw: 0.0,
    fThumb: 0.70,
    fIndex: 0.02,
    fMiddle: 0.85,
    fRing: 0.85,
    fLittle: 0.85
  },
  KITA: {
    ...DEFAULT_POSE,
    rUpperX: 1.05,
    rUpperZ: -0.15,
    elbowBend: 1.20,
    rLowerY: -1.10,
    palmYaw: -0.55,
    fThumb: 0.35,
    fIndex: 0.10,
    fMiddle: 0.10,
    fRing: 0.10,
    fLittle: 0.10
  },
  TIDAK: {
    ...DEFAULT_POSE,
    rUpperX: 1.10,
    rUpperZ: 0.12,
    elbowBend: 0.85,
    rLowerY: -0.75,
    palmYaw: 0.35,
    fThumb: 0.80,
    fIndex: 0.05,
    fMiddle: 0.05,
    fRing: 0.90,
    fLittle: 0.90
  },
  "TERIMA KASIH": {
    ...DEFAULT_POSE,
    rUpperX: 1.25,
    rUpperZ: -0.10,
    elbowBend: 1.10,
    rLowerY: -0.95,
    palmYaw: -0.65,
    fThumb: 0.08,
    fIndex: 0.08,
    fMiddle: 0.08,
    fRing: 0.08,
    fLittle: 0.08
  },
  MAKAN: {
    ...DEFAULT_POSE,
    rUpperX: 1.32,
    rUpperZ: -0.18,
    elbowBend: 1.85,
    rLowerY: -1.55,
    palmYaw: -0.90,
    fThumb: 0.45,
    fIndex: 0.45,
    fMiddle: 0.45,
    fRing: 0.45,
    fLittle: 0.45
  },
  SEKOLAH: {
    ...DEFAULT_POSE,
    rUpperX: 1.18,
    rUpperZ: -0.05,
    elbowBend: 1.35,
    rLowerY: -1.15,
    palmYaw: -0.35,
    fThumb: 0.40,
    fIndex: 0.25,
    fMiddle: 0.25,
    fRing: 0.25,
    fLittle: 0.25
  },
  MALAYSIA: {
    ...DEFAULT_POSE,
    rUpperX: 1.02,
    rUpperZ: 0.08,
    elbowBend: 0.95,
    rLowerY: -0.80,
    palmYaw: 0.15,
    fThumb: 0.20,
    fIndex: 0.12,
    fMiddle: 0.12,
    fRing: 0.12,
    fLittle: 0.12
  },
  ISLAM: {
    ...DEFAULT_POSE,
    rUpperX: 1.20,
    rUpperZ: -0.12,
    elbowBend: 1.40,
    rLowerY: -1.20,
    palmYaw: -0.45,
    fThumb: 0.85,
    fIndex: 0.85,
    fMiddle: 0.85,
    fRing: 0.85,
    fLittle: 0.85
  },
  HUKUM: {
    ...DEFAULT_POSE,
    rUpperX: 1.12,
    rUpperZ: 0.02,
    elbowBend: 1.05,
    rLowerY: -0.90,
    palmYaw: 0.0,
    fThumb: 0.75,
    fIndex: 0.05,
    fMiddle: 0.85,
    fRing: 0.85,
    fLittle: 0.85
  },
  TUNJUK: {
    ...DEFAULT_POSE,
    rUpperX: 1.18,
    rUpperZ: 0.06,
    elbowBend: 0.40,
    rLowerY: -0.30,
    palmYaw: 0.05,
    fThumb: 0.75,
    fIndex: 0.0,
    fMiddle: 0.90,
    fRing: 0.90,
    fLittle: 0.90
  },
  "BUKA PUASA": {
    ...DEFAULT_POSE,
    rUpperX: 1.28,
    rUpperZ: -0.14,
    elbowBend: 1.50,
    rLowerY: -1.25,
    palmYaw: -0.55,
    fThumb: 0.30,
    fIndex: 0.20,
    fMiddle: 0.20,
    fRing: 0.20,
    fLittle: 0.20
  },
  LEBIH: {
    ...DEFAULT_POSE,
    rUpperX: 1.14,
    rUpperZ: 0.04,
    elbowBend: 1.15,
    rLowerY: -0.95,
    palmYaw: 0.25,
    fThumb: 0.35,
    fIndex: 0.15,
    fMiddle: 0.85,
    fRing: 0.85,
    fLittle: 0.85
  },
  "1": { ...DEFAULT_POSE, fThumb: 0.85, fIndex: 0.02, fMiddle: 0.90, fRing: 0.90, fLittle: 0.90 },
  "2": { ...DEFAULT_POSE, fThumb: 0.85, fIndex: 0.02, fMiddle: 0.02, fRing: 0.90, fLittle: 0.90 },
  "3": { ...DEFAULT_POSE, fThumb: 0.05, fIndex: 0.02, fMiddle: 0.02, fRing: 0.90, fLittle: 0.90 },
  "4": { ...DEFAULT_POSE, fThumb: 0.85, fIndex: 0.02, fMiddle: 0.02, fRing: 0.02, fLittle: 0.02 },
  "5": { ...DEFAULT_POSE, fThumb: 0.05, fIndex: 0.05, fMiddle: 0.05, fRing: 0.05, fLittle: 0.05 },
  "6": { ...DEFAULT_POSE, fThumb: 0.45, fIndex: 0.85, fMiddle: 0.85, fRing: 0.85, fLittle: 0.85 },
  "7": { ...DEFAULT_POSE, fThumb: 0.45, fIndex: 0.05, fMiddle: 0.85, fRing: 0.85, fLittle: 0.85 },
  "8": { ...DEFAULT_POSE, fThumb: 0.45, fIndex: 0.05, fMiddle: 0.05, fRing: 0.85, fLittle: 0.85 },
  "9": { ...DEFAULT_POSE, fThumb: 0.45, fIndex: 0.05, fMiddle: 0.05, fRing: 0.05, fLittle: 0.85 },
  "10": { ...DEFAULT_POSE, elbowBend: 1.45, palmYaw: -0.60, fThumb: 0.85, fIndex: 0.85, fMiddle: 0.85, fRing: 0.85, fLittle: 0.85 },
  A: { ...DEFAULT_POSE, fThumb: 0.25, fIndex: 0.90, fMiddle: 0.90, fRing: 0.90, fLittle: 0.90 },
  B: { ...DEFAULT_POSE, fThumb: 0.85, fIndex: 0.02, fMiddle: 0.02, fRing: 0.02, fLittle: 0.02 },
  C: { ...DEFAULT_POSE, fThumb: 0.45, fIndex: 0.45, fMiddle: 0.45, fRing: 0.45, fLittle: 0.45 },
  D: { ...DEFAULT_POSE, fThumb: 0.55, fIndex: 0.02, fMiddle: 0.85, fRing: 0.85, fLittle: 0.85 },
  E: { ...DEFAULT_POSE, fThumb: 0.88, fIndex: 0.88, fMiddle: 0.88, fRing: 0.88, fLittle: 0.88 }
};

const SIGN_KEYS = Object.keys(POSES).filter((k) => k !== "IDLE");

let currentSign = "TIADA";
let currentPose = { ...DEFAULT_POSE };
let targetPose = { ...DEFAULT_POSE };
let vrm = null;
let activeSearchIndex = -1;
let filteredSigns = [...SIGN_KEYS];

// ==========================================
// 1. THREE.JS & VRM SETUP
// ==========================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
camera.position.set(0, 1.35, 1.85);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
if (dom.canvasHost) {
  dom.canvasHost.appendChild(renderer.domElement);
}

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.25, 0);
controls.enableDamping = true;
controls.update();

const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
dirLight.position.set(1.5, 2.5, 2.0);
scene.add(dirLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.85));

function setStatusMessage(msg) {
  if (dom.stageStatus) dom.stageStatus.textContent = msg;
  if (dom.statusText && dom.statusText !== dom.stageStatus) dom.statusText.textContent = msg;
}

function resizeRenderer() {
  if (!dom.canvasHost) return;
  const w = dom.canvasHost.clientWidth || 320;
  const h = dom.canvasHost.clientHeight || 340;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

window.tandaXResize = resizeRenderer;
window.addEventListener("resize", resizeRenderer);

const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

loader.load(
  VRM_URL,
  (gltf) => {
    const loadedVrm = gltf.userData.vrm;
    if (!loadedVrm) {
      setStatusMessage("Gagal membaca data VRM.");
      return;
    }
    VRMUtils.removeUnnecessaryVertices(gltf.scene);
    VRMUtils.removeUnnecessaryJoints(gltf.scene);
    VRMUtils.rotateVRM0(loadedVrm);
    vrm = loadedVrm;
    scene.add(vrm.scene);
    resizeRenderer();
    setStatusMessage("Sedia • ./pawi.vrm dimuatkan");
  },
  undefined,
  (err) => {
    console.error("Ralat memuatkan VRM:", err);
    setStatusMessage("Gagal memuatkan ./pawi.vrm");
  }
);

// ==========================================
// 2. POSE & SLIDER SYNC
// ==========================================
function syncSlidersFromPose(pose) {
  for (const key of SLIDER_KEYS) {
    const val = Number(pose[key] ?? 0);
    if (sliders[key]) sliders[key].value = val.toFixed(2);
    if (valueLabels[key]) valueLabels[key].textContent = val.toFixed(2);
  }
}

function applyPoseToVrm(pose, delta) {
  if (!vrm?.humanoid) return;
  const lerpFactor = Math.min(1, delta * 10);

  const rUpper = vrm.humanoid.getNormalizedBoneNode("rightUpperArm");
  const rLower = vrm.humanoid.getNormalizedBoneNode("rightLowerArm");
  const rHand = vrm.humanoid.getNormalizedBoneNode("rightHand");

  if (rUpper) {
    rUpper.rotation.x = THREE.MathUtils.lerp(rUpper.rotation.x, pose.rUpperX, lerpFactor);
    rUpper.rotation.z = THREE.MathUtils.lerp(rUpper.rotation.z, pose.rUpperZ, lerpFactor);
  }
  if (rLower) {
    rLower.rotation.x = THREE.MathUtils.lerp(rLower.rotation.x, -(pose.elbowBend || 0) + (pose.rLowerX || 0), lerpFactor);
    rLower.rotation.y = THREE.MathUtils.lerp(rLower.rotation.y, pose.rLowerY, lerpFactor);
  }
  if (rHand) {
    rHand.rotation.x = THREE.MathUtils.lerp(rHand.rotation.x, pose.rHandX, lerpFactor);
    rHand.rotation.y = THREE.MathUtils.lerp(rHand.rotation.y, (pose.rHandY || 0) + (pose.palmYaw || 0), lerpFactor);
    rHand.rotation.z = THREE.MathUtils.lerp(rHand.rotation.z, pose.rHandZ, lerpFactor);
  }

  const fingerMap = [
    ["thumb", pose.fThumb],
    ["index", pose.fIndex],
    ["middle", pose.fMiddle],
    ["ring", pose.fRing],
    ["little", pose.fLittle]
  ];

  for (const [finger, curl] of fingerMap) {
    for (const seg of ["Proximal", "Intermediate", "Distal"]) {
      const node = vrm.humanoid.getNormalizedBoneNode(`right${finger[0].toUpperCase()}${finger.slice(1)}${seg}`);
      if (node) {
        node.rotation.z = THREE.MathUtils.lerp(node.rotation.z, -(curl || 0) * 1.15, lerpFactor);
      }
    }
  }
}

function selectSign(signName) {
  const key = String(signName || "").trim().toUpperCase();
  const pose = POSES[key] || POSES.IDLE;
  currentSign = key || "IDLE";
  targetPose = { ...pose };
  syncSlidersFromPose(targetPose);
  if (dom.signBadge) dom.signBadge.textContent = `ISYARAT: ${currentSign}`;
  if (dom.outputWord) dom.outputWord.textContent = `Isyarat: ${currentSign}`;
  setStatusMessage(`Memaparkan isyarat: ${currentSign}`);
}

function setIdle() {
  currentSign = "TIADA";
  targetPose = { ...DEFAULT_POSE };
  syncSlidersFromPose(targetPose);
  if (dom.signBadge) dom.signBadge.textContent = "ISYARAT: TIADA";
  setStatusMessage("Mod Idle");
}

window.tandaXSelectSign = selectSign;
window.tandaXSetIdle = setIdle;

// ==========================================
// 3. SEARCH & ADJUST PANEL
// ==========================================
function renderSearchResults(query = "") {
  if (!dom.searchResults) return;
  const q = query.trim().toUpperCase();
  filteredSigns = q ? SIGN_KEYS.filter((k) => k.includes(q)) : [...SIGN_KEYS];
  activeSearchIndex = -1;

  if (!filteredSigns.length) {
    dom.searchResults.innerHTML = `<div class="vrm-search-empty">Tiada isyarat ditemui.</div>`;
    dom.searchResults.classList.remove("hidden");
    return;
  }

  dom.searchResults.innerHTML = filteredSigns
    .map((key, idx) => `<button type="button" class="vrm-search-item" data-index="${idx}" role="option">${key}</button>`)
    .join("");
  dom.searchResults.classList.remove("hidden");
}

dom.searchInput?.addEventListener("focus", () => renderSearchResults(dom.searchInput.value));
dom.searchInput?.addEventListener("input", (e) => {
  const val = e.target.value;
  dom.clearSearch?.classList.toggle("hidden", !val.length);
  renderSearchResults(val);
});

dom.searchResults?.addEventListener("click", (e) => {
  const item = e.target.closest(".vrm-search-item");
  if (!item) return;
  const chosen = filteredSigns[Number(item.dataset.index)];
  if (chosen) {
    if (dom.searchInput) dom.searchInput.value = chosen;
    dom.clearSearch?.classList.remove("hidden");
    dom.searchResults.classList.add("hidden");
    selectSign(chosen);
  }
});

dom.clearSearch?.addEventListener("click", () => {
  if (dom.searchInput) dom.searchInput.value = "";
  dom.clearSearch.classList.add("hidden");
  dom.searchResults?.classList.add("hidden");
  setIdle();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".vrm-search-wrap")) {
    dom.searchResults?.classList.add("hidden");
  }
});

dom.toggleAdjustBtn?.addEventListener("click", () => {
  dom.adjustPanel?.classList.toggle("hidden");
});

dom.resetPoseBtn?.addEventListener("click", () => {
  targetPose = { ...DEFAULT_POSE };
  syncSlidersFromPose(targetPose);
  setStatusMessage("Pose direset ke lalai.");
});

dom.copyJsonBtn?.addEventListener("click", async () => {
  const text = JSON.stringify(targetPose, null, 2);
  try {
    await navigator.clipboard.writeText(text);
    setStatusMessage("Nilai pose disalin ke clipboard.");
  } catch {
    setStatusMessage("Gagal menyalin pose.");
  }
});

for (const key of SLIDER_KEYS) {
  sliders[key]?.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    targetPose[key] = val;
    if (valueLabels[key]) valueLabels[key].textContent = val.toFixed(2);
  });
}

// ==========================================
// 4. VOICE BUTTON (ms-MY)
// ==========================================
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let vrmRec = null;
let vrmListening = false;

if (SpeechRec) {
  vrmRec = new SpeechRec();
  vrmRec.lang = "ms-MY";
  vrmRec.interimResults = true;
  vrmRec.continuous = true;

  vrmRec.onresult = (event) => {
    let text = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }
    const clean = text.trim().toUpperCase();
    if (dom.transcriptDisplay) dom.transcriptDisplay.textContent = text.trim();
    const match = SIGN_KEYS.find((k) => clean.includes(k));
    if (match) selectSign(match);
  };

  vrmRec.onend = () => {
    if (vrmListening) {
      try { vrmRec.start(); } catch { vrmListening = false; }
    }
  };
}

dom.voiceBtn?.addEventListener("click", () => {
  if (!vrmRec) {
    setStatusMessage("Pengecaman suara tidak disokong pada pelayar ini.");
    return;
  }
  if (!vrmListening) {
    vrmListening = true;
    dom.voiceBtn.textContent = "Henti Dengar Suara";
    dom.voiceBtn.classList.add("listening");
    try { vrmRec.start(); } catch {}
    setStatusMessage("Sedang mendengar (ms-MY)...");
  } else {
    vrmListening = false;
    dom.voiceBtn.textContent = "Mula Dengar Suara";
    dom.voiceBtn.classList.remove("listening");
    try { vrmRec.stop(); } catch {}
    setIdle();
  }
});

// ==========================================
// 5. RENDER LOOP
// ==========================================
const clock = new THREE.Clock();
syncSlidersFromPose(DEFAULT_POSE);
resizeRenderer();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  for (const key of Object.keys(DEFAULT_POSE)) {
    currentPose[key] = THREE.MathUtils.lerp(currentPose[key], targetPose[key], Math.min(1, delta * 10));
  }

  applyPoseToVrm(currentPose, delta);
  if (vrm) vrm.update(delta);

  controls.update();
  renderer.render(scene, camera);
}

animate();
