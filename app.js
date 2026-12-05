import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

// ==========================================
// 1. KONFIGURASI & ELEMEN DOM
// ==========================================
const VRM_URL = './pawi.vrm';
const NUM_STORAGE_KEY = 'tandax_num_adjust_v1';
const NUM_LOCK_KEY = 'tandax_num_adjust_locked_v1';
const SAYA_STORAGE_KEY = 'tandax_saya_adjust_v1';
const SAYA_LOCK_KEY = 'tandax_saya_adjust_locked_v1';
const MAKAN_STORAGE_KEY = 'tandax_makan_adjust_v1';
const MAKAN_LOCK_KEY = 'tandax_makan_adjust_locked_v1';
const MERDEKA_STORAGE_KEY = 'tandax_merdeka_adjust_v1';
const MERDEKA_LOCK_KEY = 'tandax_merdeka_adjust_locked_v1';
const VALID_NUMBERS = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);

const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const teksEl = document.getElementById('teks');
const isyaratEl = document.getElementById('isyarat');
const badgeSignEl = document.getElementById('badge-sign');

const btnAdjust = document.getElementById('btn-adjust');
const tunerPanel = document.getElementById('tuner-panel');
const btnCopyVals = document.getElementById('btn-copy-vals');

const slNumElbow = document.getElementById('sl-num-elbow');
const slNumPalm = document.getElementById('sl-num-palm');

// Nilai asas angka (1 - 10)
const baseNumberArmPose = {
  rUpperX: 0.41,
  rUpperY: 0.00,
  rUpperZ: -0.34,
  rLowerX: 0.00,
  rLowerY: 0.36,
  rLowerZ: 3.11,
  rHandX:  -0.19,
  rHandY:  -2.09,
  rHandZ:  0.31
};

// Nilai asas isyarat SAYA
const baseSayaArmPose = {
  rUpperX: 0.45,
  rUpperY: 0.10,
  rUpperZ: -0.45,
  rLowerX: 0.00,
  rLowerY: 0.35,
  rLowerZ: 2.25,
  rHandX:  -0.15,
  rHandY:  -1.65,
  rHandZ:  0.15
};

// Nilai asas isyarat MAKAN (lima jari menguncup ke arah mulut, tanpa goyang)
const baseMakanArmPose = {
  rUpperX: 0.48,
  rUpperY: 0.12,
  rUpperZ: -0.44,
  rLowerX: 0.00,
  rLowerY: 0.42,
  rLowerZ: 2.65,
  rHandX:  -0.22,
  rHandY:  -1.90,
  rHandZ:  0.18
};

// Nilai asas isyarat MERDEKA (penumbuk kemas bergerak sehala dari bawah ke atas)
const baseMerdekaArmPose = {
  rUpperX: 0.22,
  rUpperY: 0.04,
  rUpperZ: -0.18,
  rLowerX: 0.00,
  rLowerY: 0.28,
  rLowerZ: 2.45,
  rHandX:  -0.20,
  rHandY:  -1.40,
  rHandZ:  0.24
};

const defaultAdjustState = {
  elbowBend: 0,
  palmYaw: 0,
  rUpperX: 0,
  rUpperZ: 0,
  rLowerY: 0,
  rHandX: 0,
  rHandZ: 0
};

function loadSavedState(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...defaultAdjustState };
    const parsed = JSON.parse(raw);
    const next = { ...defaultAdjustState };
    Object.keys(defaultAdjustState).forEach((key) => {
      const n = Number(parsed?.[key]);
      if (!Number.isNaN(n) && Number.isFinite(n)) {
        next[key] = n;
      }
    });
    return next;
  } catch {
    return { ...defaultAdjustState };
  }
}

function saveState(storageKey, data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Abaikan jika storan pelayar disekat
  }
}

function clearSavedState(storageKey) {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Abaikan jika storan pelayar disekat
  }
}

function loadLockState(lockKey) {
  try {
    return localStorage.getItem(lockKey) === 'true';
  } catch {
    return false;
  }
}

function saveLockState(lockKey, locked) {
  try {
    localStorage.setItem(lockKey, String(Boolean(locked)));
  } catch {
    // Abaikan jika storan pelayar disekat
  }
}

const numAdjustState = loadSavedState(NUM_STORAGE_KEY);
const sayaAdjustState = loadSavedState(SAYA_STORAGE_KEY);
const makanAdjustState = loadSavedState(MAKAN_STORAGE_KEY);
const merdekaAdjustState = loadSavedState(MERDEKA_STORAGE_KEY);

let isNumLocked = loadLockState(NUM_LOCK_KEY);
let isSayaLocked = loadLockState(SAYA_LOCK_KEY);
let isMakanLocked = loadLockState(MAKAN_LOCK_KEY);
let isMerdekaLocked = loadLockState(MERDEKA_LOCK_KEY);

let activeSign = 'IDLE';
let refreshTunerUI = null;

// ==========================================
// 2. PANEL ADJUST UNTUK SEMUA ISYARAT
// ==========================================
function getTunableSign() {
  if (activeSign === 'MAKAN') return 'MAKAN';
  if (activeSign === 'SAYA') return 'SAYA';
  if (VALID_NUMBERS.has(activeSign)) return 'ANGKA';
  return 'MERDEKA';
}

function getActiveAdjustConfig() {
  const mode = getTunableSign();
  if (mode === 'MAKAN') {
    return {
      label: 'MAKAN',
      constName: 'baseMakanArmPose',
      basePose: baseMakanArmPose,
      state: makanAdjustState,
      storageKey: MAKAN_STORAGE_KEY,
      isLocked: () => isMakanLocked,
      setLocked: (val) => {
        isMakanLocked = val;
        saveLockState(MAKAN_LOCK_KEY, isMakanLocked);
      }
    };
  }
  if (mode === 'SAYA') {
    return {
      label: 'SAYA',
      constName: 'baseSayaArmPose',
      basePose: baseSayaArmPose,
      state: sayaAdjustState,
      storageKey: SAYA_STORAGE_KEY,
      isLocked: () => isSayaLocked,
      setLocked: (val) => {
        isSayaLocked = val;
        saveLockState(SAYA_LOCK_KEY, isSayaLocked);
      }
    };
  }
  if (mode === 'ANGKA') {
    return {
      label: `ANGKA (${activeSign})`,
      constName: 'baseNumberArmPose',
      basePose: baseNumberArmPose,
      state: numAdjustState,
      storageKey: NUM_STORAGE_KEY,
      isLocked: () => isNumLocked,
      setLocked: (val) => {
        isNumLocked = val;
        saveLockState(NUM_LOCK_KEY, isNumLocked);
      }
    };
  }
  return {
    label: 'MERDEKA',
    constName: 'baseMerdekaArmPose',
    basePose: baseMerdekaArmPose,
    state: merdekaAdjustState,
    storageKey: MERDEKA_STORAGE_KEY,
    isLocked: () => isMerdekaLocked,
    setLocked: (val) => {
      isMerdekaLocked = val;
      saveLockState(MERDEKA_LOCK_KEY, isMerdekaLocked);
    }
  };
}

function getCombinedPoseValues(basePose, state) {
  return {
    rUpperX: +(basePose.rUpperX + state.rUpperX).toFixed(2),
    rUpperY: +basePose.rUpperY.toFixed(2),
    rUpperZ: +(basePose.rUpperZ + state.rUpperZ).toFixed(2),
    rLowerX: +basePose.rLowerX.toFixed(2),
    rLowerY: +(basePose.rLowerY + state.rLowerY).toFixed(2),
    rLowerZ: +(basePose.rLowerZ + state.elbowBend).toFixed(2),
    rHandX:  +(basePose.rHandX  + state.rHandX).toFixed(2),
    rHandY:  +(basePose.rHandY  + state.palmYaw).toFixed(2),
    rHandZ:  +(basePose.rHandZ  + state.rHandZ).toFixed(2)
  };
}

function setupAdjustPanel() {
  if (!tunerPanel) return;

  document.getElementById('extra-angle-tuner')?.remove();
  document.getElementById('number-only-tuner')?.remove();
  document.getElementById('saya-only-tuner')?.remove();
  document.getElementById('makan-only-tuner')?.remove();
  document.getElementById('active-sign-tuner')?.remove();

  Array.from(tunerPanel.children).forEach((child) => {
    const hasSlider = child.querySelector?.('#sl-num-elbow, #sl-num-palm') ||
      child.id === 'sl-num-elbow' ||
      child.id === 'sl-num-palm';
    if (!hasSlider) {
      child.style.display = 'none';
    }
  });

  const wrap = document.createElement('div');
  wrap.id = 'active-sign-tuner';
  wrap.style.display = 'grid';
  wrap.style.gap = '10px';
  wrap.style.marginTop = '8px';

  const headerRow = document.createElement('div');
  headerRow.style.display = 'flex';
  headerRow.style.alignItems = 'center';
  headerRow.style.justifyContent = 'space-between';
  headerRow.style.gap = '8px';

  const title = document.createElement('div');
  title.id = 'sign-tuner-title';
  title.style.fontWeight = '700';
  title.style.fontSize = '13px';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Salin Nilai';
  copyBtn.style.padding = '5px 10px';
  copyBtn.style.fontSize = '12px';
  copyBtn.style.cursor = 'pointer';
  copyBtn.addEventListener('click', () => copyActiveValues(copyBtn));

  headerRow.appendChild(title);
  headerRow.appendChild(copyBtn);
  wrap.appendChild(headerRow);

  const controlsMeta = [
    {
      key: 'elbowBend',
      label: 'Sudut Lipatan Siku (Z)',
      min: -3.14,
      max: 3.14,
      step: 0.05,
      syncSlider: slNumElbow,
      syncLabelId: 'val-num-elbow'
    },
    {
      key: 'palmYaw',
      label: 'Arah Tapak / Penumbuk (Y)',
      min: -3.14,
      max: 3.14,
      step: 0.05,
      syncSlider: slNumPalm,
      syncLabelId: 'val-num-palm'
    },
    {
      key: 'rUpperX',
      label: 'Lengan Atas Depan / Belakang (X)',
      min: -3.14,
      max: 3.14,
      step: 0.05
    },
    {
      key: 'rUpperZ',
      label: 'Ketinggian Lengan Atas (Z)',
      min: -3.14,
      max: 3.14,
      step: 0.05
    },
    {
      key: 'rLowerY',
      label: 'Putaran Lengan Bawah (Y)',
      min: -3.14,
      max: 3.14,
      step: 0.05
    },
    {
      key: 'rHandX',
      label: 'Condong Pergelangan Tangan (X)',
      min: -3.14,
      max: 3.14,
      step: 0.05
    },
    {
      key: 'rHandZ',
      label: 'Senget Tangan (Z)',
      min: -3.14,
      max: 3.14,
      step: 0.05
    }
  ];

  const inputsByKey = {};

  function applySliderValue(key, rawVal) {
    const cfg = getActiveAdjustConfig();
    if (cfg.isLocked()) return;

    const val = parseFloat(rawVal) || 0;
    cfg.state[key] = val;
    saveState(cfg.storageKey, cfg.state);

    const item = inputsByKey[key];
    if (item) {
      item.slider.value = val.toFixed(2);
      item.valEl.textContent = val.toFixed(2);
      if (item.meta.syncSlider) {
        item.meta.syncSlider.value = val.toFixed(2);
      }
      if (item.meta.syncLabelId) {
        const externalVal = document.getElementById(item.meta.syncLabelId);
        if (externalVal) externalVal.textContent = val.toFixed(2);
      }
    }

    const targetSign = VALID_NUMBERS.has(activeSign) ? activeSign : cfg.label;
    if (activeSign !== targetSign) {
      setSign(targetSign);
    }
    if (isyaratEl) {
      isyaratEl.textContent = `ISYARAT: ${targetSign} (tersimpan)`;
    }
  }

  controlsMeta.forEach((meta) => {
    const row = document.createElement('label');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '1fr auto';
    row.style.gap = '6px';
    row.style.alignItems = 'center';
    row.style.fontSize = '12px';

    const labelText = document.createElement('span');
    labelText.textContent = meta.label;

    const valEl = document.createElement('strong');
    valEl.textContent = '0.00';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = String(meta.min);
    slider.max = String(meta.max);
    slider.step = String(meta.step);
    slider.value = '0.00';
    slider.style.gridColumn = '1 / -1';
    slider.style.width = '100%';

    slider.addEventListener('input', () => applySliderValue(meta.key, slider.value));

    inputsByKey[meta.key] = { slider, valEl, meta };

    row.appendChild(labelText);
    row.appendChild(valEl);
    row.appendChild(slider);
    wrap.appendChild(row);
  });

  [
    { slider: slNumElbow, key: 'elbowBend' },
    { slider: slNumPalm, key: 'palmYaw' }
  ].forEach(({ slider, key }) => {
    if (!slider) return;
    slider.addEventListener('input', () => applySliderValue(key, slider.value));
  });

  const actionRow = document.createElement('div');
  actionRow.style.display = 'grid';
  actionRow.style.gridTemplateColumns = '1fr 1fr';
  actionRow.style.gap = '6px';
  actionRow.style.marginTop = '4px';

  const btnLockActive = document.createElement('button');
  btnLockActive.type = 'button';
  btnLockActive.style.padding = '7px 10px';
  btnLockActive.style.fontSize = '12px';
  btnLockActive.style.fontWeight = '700';
  btnLockActive.style.cursor = 'pointer';

  const btnCopyCode = document.createElement('button');
  btnCopyCode.type = 'button';
  btnCopyCode.style.padding = '7px 10px';
  btnCopyCode.style.fontSize = '12px';
  btnCopyCode.style.cursor = 'pointer';
  btnCopyCode.addEventListener('click', () => copyActiveBaseCode(btnCopyCode));

  const btnResetActive = document.createElement('button');
  btnResetActive.type = 'button';
  btnResetActive.style.gridColumn = '1 / -1';
  btnResetActive.style.padding = '7px 10px';
  btnResetActive.style.fontSize = '12px';
  btnResetActive.style.cursor = 'pointer';
  btnResetActive.addEventListener('click', () => {
    const cfg = getActiveAdjustConfig();
    if (cfg.isLocked()) return;

    Object.keys(cfg.state).forEach((k) => {
      cfg.state[k] = 0;
    });
    clearSavedState(cfg.storageKey);

    Object.values(inputsByKey).forEach(({ slider, valEl, meta }) => {
      slider.value = '0.00';
      valEl.textContent = '0.00';
      if (meta.syncSlider) meta.syncSlider.value = '0.00';
      if (meta.syncLabelId) {
        const externalVal = document.getElementById(meta.syncLabelId);
        if (externalVal) externalVal.textContent = '0.00';
      }
    });

    if (activeSign !== 'IDLE') {
      setSign(activeSign);
    }
  });

  function syncTunerFromActiveSign() {
    const cfg = getActiveAdjustConfig();
    const locked = cfg.isLocked();

    title.textContent = locked
      ? `Larasan ${cfg.label} (TERKUNCI)`
      : `Larasan ${cfg.label} (Auto-Simpan)`;

    btnCopyCode.textContent = `Salin Kod ${cfg.label.split(' ')[0]}`;
    btnResetActive.textContent = `Reset ${cfg.label.split(' ')[0]} (0.00)`;
    btnLockActive.textContent = locked ? '🔒 Terkunci (Buka)' : '🔓 Kunci Adjust';

    Object.entries(inputsByKey).forEach(([key, { slider, valEl, meta }]) => {
      const val = Number(cfg.state[key] || 0);
      slider.value = val.toFixed(2);
      valEl.textContent = val.toFixed(2);
      slider.disabled = locked;

      if (meta.syncSlider) {
        meta.syncSlider.value = val.toFixed(2);
        meta.syncSlider.disabled = locked;
      }
      if (meta.syncLabelId) {
        const externalVal = document.getElementById(meta.syncLabelId);
        if (externalVal) externalVal.textContent = val.toFixed(2);
      }
    });

    btnResetActive.disabled = locked;
    btnResetActive.style.opacity = locked ? '0.5' : '1';
    btnResetActive.style.cursor = locked ? 'not-allowed' : 'pointer';
  }

  btnLockActive.addEventListener('click', () => {
    const cfg = getActiveAdjustConfig();
    cfg.setLocked(!cfg.isLocked());
    syncTunerFromActiveSign();
  });

  refreshTunerUI = syncTunerFromActiveSign;
  syncTunerFromActiveSign();

  actionRow.appendChild(btnLockActive);
  actionRow.appendChild(btnCopyCode);
  wrap.appendChild(actionRow);
  wrap.appendChild(btnResetActive);

  tunerPanel.appendChild(wrap);
}

async function copyActiveValues(targetBtn) {
  const cfg = getActiveAdjustConfig();
  const summary = Object.entries(cfg.state)
    .map(([k, v]) => `${k}: ${v.toFixed(2)}`)
    .join(', ');

  try {
    await navigator.clipboard.writeText(`${cfg.label} -> ${summary}`);
    if (targetBtn) {
      targetBtn.textContent = 'Disalin!';
      setTimeout(() => { targetBtn.textContent = 'Salin Nilai'; }, 1400);
    }
  } catch {
    if (targetBtn) targetBtn.textContent = summary;
  }
}

async function copyActiveBaseCode(targetBtn) {
  const cfg = getActiveAdjustConfig();
  const c = getCombinedPoseValues(cfg.basePose, cfg.state);

  const snippet = [
    `const ${cfg.constName} = {`,
    `  rUpperX: ${c.rUpperX.toFixed(2)},`,
    `  rUpperY: ${c.rUpperY.toFixed(2)},`,
    `  rUpperZ: ${c.rUpperZ.toFixed(2)},`,
    `  rLowerX: ${c.rLowerX.toFixed(2)},`,
    `  rLowerY: ${c.rLowerY.toFixed(2)},`,
    `  rLowerZ: ${c.rLowerZ.toFixed(2)},`,
    `  rHandX:  ${c.rHandX.toFixed(2)},`,
    `  rHandY:  ${c.rHandY.toFixed(2)},`,
    `  rHandZ:  ${c.rHandZ.toFixed(2)}`,
    '};'
  ].join('\n');

  try {
    await navigator.clipboard.writeText(snippet);
    if (targetBtn) {
      targetBtn.textContent = 'Kod Disalin!';
      setTimeout(() => { refreshTunerUI?.(); }, 1400);
    }
  } catch {
    if (targetBtn) targetBtn.textContent = snippet;
  }
}

setupAdjustPanel();

btnAdjust?.addEventListener('click', () => {
  const isOpen = tunerPanel?.classList.toggle('open');
  btnAdjust.classList.toggle('active', Boolean(isOpen));
  btnAdjust.setAttribute('aria-expanded', String(Boolean(isOpen)));
  if (isOpen && activeSign === 'IDLE') {
    setSign('MERDEKA');
  } else {
    refreshTunerUI?.();
  }
});

btnCopyVals?.addEventListener('click', () => copyActiveValues(btnCopyVals));

// ==========================================
// 3. THREE.JS & VRM SETUP
// ==========================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, stage.clientWidth / stage.clientHeight, 0.1, 30);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

function fitCameraToStage() {
  const w = stage.clientWidth || 360;
  const h = stage.clientHeight || 300;
  const aspect = w / h;
  camera.aspect = aspect;
  camera.position.set(0, 1.24, aspect < 1.15 ? 2.55 : 2.30);
  camera.lookAt(0, 1.15, 0);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

fitCameraToStage();

const dirLight = new THREE.DirectionalLight(0xffffff, 1.9);
dirLight.position.set(1.5, 3, 2.5);
scene.add(dirLight);

const ambLight = new THREE.AmbientLight(0xffffff, 1.0);
scene.add(ambLight);

let currentVrm = null;
let rUpper = null, lUpper = null;
let rLower = null, lLower = null;
let rHand = null, lHand = null;

let rIndexProx = null, rIndexInter = null, rIndexDist = null;
let rMiddleProx = null, rMiddleInter = null, rMiddleDist = null;
let rRingProx = null, rRingInter = null, rRingDist = null;
let rLittleProx = null, rLittleInter = null, rLittleDist = null;
let rThumbProx = null, rThumbDist = null;

let lIndexProx = null, lIndexInter = null, lIndexDist = null;
let lMiddleProx = null, lMiddleInter = null, lMiddleDist = null;
let lRingProx = null, lRingInter = null, lRingDist = null;
let lLittleProx = null, lLittleInter = null, lLittleDist = null;
let lThumbProx = null, lThumbDist = null;

// ==========================================
// 4. POSE MERDEKA, MAKAN, SAYA, ANGKA 1 - 10 & IDLE
// ==========================================
const leftIdleArm = {
  lUpperX: 0.05, lUpperY: 0.0, lUpperZ: -1.25,
  lLowerX: 0.0,  lLowerY: 0.0, lLowerZ: 0.0,
  lHandX:  0.0,  lHandY:  0.0, lHandZ:  0.0
};

const openHandFingers = { thumb: 0.0, index: 0.0, middle: 0.0, ring: 0.0, little: 0.0 };
const noSpread = { index: 0, middle: 0, ring: 0, little: 0 };

const idlePose = {
  rUpperX: 0.05, rUpperY: 0.0, rUpperZ: 1.25,
  rLowerX: 0.0,  rLowerY: 0.0, rLowerZ: 0.0,
  rHandX:  0.0,  rHandY:  0.0, rHandZ:  0.0,
  ...leftIdleArm,
  fingers: openHandFingers,
  leftFingers: openHandFingers,
  spread: noSpread
};

// Isyarat MERDEKA: genggaman penumbuk bergerak sehala dari bawah ke atas berulang
function getMerdekaPose(elapsedTime = 0) {
  const riseProgress = (elapsedTime * 1.15) % 1;
  const fistFingers = { thumb: 1.65, index: 1.85, middle: 1.85, ring: 1.85, little: 1.85 };

  return {
    rUpperX: baseMerdekaArmPose.rUpperX + merdekaAdjustState.rUpperX + riseProgress * 0.34,
    rUpperY: baseMerdekaArmPose.rUpperY,
    rUpperZ: baseMerdekaArmPose.rUpperZ + merdekaAdjustState.rUpperZ - riseProgress * 0.58,
    rLowerX: baseMerdekaArmPose.rLowerX,
    rLowerY: baseMerdekaArmPose.rLowerY + merdekaAdjustState.rLowerY,
    rLowerZ: baseMerdekaArmPose.rLowerZ + merdekaAdjustState.elbowBend - riseProgress * 0.85,
    rHandX:  baseMerdekaArmPose.rHandX  + merdekaAdjustState.rHandX,
    rHandY:  baseMerdekaArmPose.rHandY  + merdekaAdjustState.palmYaw,
    rHandZ:  baseMerdekaArmPose.rHandZ  + merdekaAdjustState.rHandZ,
    ...leftIdleArm,
    fingers: fistFingers,
    leftFingers: openHandFingers,
    spread: noSpread
  };
}

const numberFingerConfigs = {
  '1':  { thumb: 1.50,  index: 0.0,  middle: 1.50, ring: 1.50, little: 1.50 },
  '2':  { thumb: 1.50,  index: 0.0,  middle: 0.0,  ring: 1.50, little: 1.50 },
  '3':  { thumb: -0.20, index: 0.0,  middle: 0.0,  ring: 1.50, little: 1.50 },
  '4':  { thumb: 1.50,  index: 0.0,  middle: 0.0,  ring: 0.0,  little: 0.0  },
  '5':  { thumb: 0.0,   index: 0.0,  middle: 0.0,  ring: 0.0,  little: 0.0  },
  '6':  { thumb: 1.35,  index: 0.0,  middle: 0.0,  ring: 0.0,  little: 1.55 },
  '7':  { thumb: 1.35,  index: 0.0,  middle: 0.0,  ring: 1.55, little: 0.0  },
  '8':  { thumb: 1.35,  index: 0.0,  middle: 1.55, ring: 0.0,  little: 0.0  },
  '9':  { thumb: 1.35,  index: 1.55, middle: 0.0,  ring: 0.0,  little: 0.0  },
  '10': { thumb: -0.25, index: 1.65, middle: 1.65, ring: 1.65, little: 1.65 }
};

const numberSpreadConfigs = {
  '1':  noSpread,
  '2':  { index: 0.08,  middle: -0.08, ring: 0,     little: 0     },
  '3':  { index: 0.10,  middle: 0.0,   ring: 0,     little: 0     },
  '4':  { index: 0.10,  middle: 0.03,  ring: -0.03, little: -0.10 },
  '5':  { index: 0.14,  middle: 0.05,  ring: -0.05, little: -0.14 },
  '6':  { index: 0.08,  middle: 0.0,   ring: -0.08, little: 0     },
  '7':  { index: 0.08,  middle: -0.08, ring: 0,     little: 0     },
  '8':  { index: 0.06,  middle: 0,     ring: -0.06, little: 0     },
  '9':  noSpread,
  '10': noSpread
};

function getSayaPose() {
  return {
    rUpperX: baseSayaArmPose.rUpperX + sayaAdjustState.rUpperX,
    rUpperY: baseSayaArmPose.rUpperY,
    rUpperZ: baseSayaArmPose.rUpperZ + sayaAdjustState.rUpperZ,
    rLowerX: baseSayaArmPose.rLowerX,
    rLowerY: baseSayaArmPose.rLowerY + sayaAdjustState.rLowerY,
    rLowerZ: baseSayaArmPose.rLowerZ + sayaAdjustState.elbowBend,
    rHandX:  baseSayaArmPose.rHandX  + sayaAdjustState.rHandX,
    rHandY:  baseSayaArmPose.rHandY  + sayaAdjustState.palmYaw,
    rHandZ:  baseSayaArmPose.rHandZ  + sayaAdjustState.rHandZ,
    ...leftIdleArm,
    fingers: { thumb: 1.35, index: 0.0, middle: 1.50, ring: 1.50, little: 1.50 },
    leftFingers: openHandFingers,
    spread: noSpread
  };
}

function getMakanPose() {
  return {
    rUpperX: baseMakanArmPose.rUpperX + makanAdjustState.rUpperX,
    rUpperY: baseMakanArmPose.rUpperY,
    rUpperZ: baseMakanArmPose.rUpperZ + makanAdjustState.rUpperZ,
    rLowerX: baseMakanArmPose.rLowerX,
    rLowerY: baseMakanArmPose.rLowerY + makanAdjustState.rLowerY,
    rLowerZ: baseMakanArmPose.rLowerZ + makanAdjustState.elbowBend,
    rHandX:  baseMakanArmPose.rHandX  + makanAdjustState.rHandX,
    rHandY:  baseMakanArmPose.rHandY  + makanAdjustState.palmYaw,
    rHandZ:  baseMakanArmPose.rHandZ  + makanAdjustState.rHandZ,
    ...leftIdleArm,
    fingers: { thumb: 1.25, index: 1.20, middle: 1.25, ring: 1.30, little: 1.35 },
    leftFingers: openHandFingers,
    spread: noSpread
  };
}

function getNumberPose(num) {
  return {
    rUpperX: baseNumberArmPose.rUpperX + numAdjustState.rUpperX,
    rUpperY: baseNumberArmPose.rUpperY,
    rUpperZ: baseNumberArmPose.rUpperZ + numAdjustState.rUpperZ,
    rLowerX: baseNumberArmPose.rLowerX,
    rLowerY: baseNumberArmPose.rLowerY + numAdjustState.rLowerY,
    rLowerZ: baseNumberArmPose.rLowerZ + numAdjustState.elbowBend,
    rHandX:  baseNumberArmPose.rHandX  + numAdjustState.rHandX,
    rHandY:  baseNumberArmPose.rHandY  + numAdjustState.palmYaw,
    rHandZ:  baseNumberArmPose.rHandZ  + numAdjustState.rHandZ,
    ...leftIdleArm,
    fingers: numberFingerConfigs[num] || numberFingerConfigs['1'],
    leftFingers: openHandFingers,
    spread: numberSpreadConfigs[num] || noSpread
  };
}

function getPoseForSign(sign, elapsedTime = 0) {
  if (sign === 'MERDEKA') return getMerdekaPose(elapsedTime);
  if (sign === 'MAKAN') return getMakanPose();
  if (sign === 'SAYA') return getSayaPose();
  if (VALID_NUMBERS.has(sign)) return getNumberPose(sign);
  return idlePose;
}

function setSign(name) {
  activeSign = name;
  const label = name === 'IDLE' ? 'IDLE' : `ISYARAT: ${name}`;
  if (isyaratEl) isyaratEl.textContent = label;
  if (badgeSignEl) badgeSignEl.textContent = label;
  if (name === 'MERDEKA' || name === 'MAKAN' || name === 'SAYA' || VALID_NUMBERS.has(name)) {
    refreshTunerUI?.();
  }
}

// ==========================================
// 5. MUAT MODEL VRM
// ==========================================
const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

loader.load(
  VRM_URL,
  (gltf) => {
    const vrm = gltf.userData.vrm;
    VRMUtils.rotateVRM0(vrm);
    currentVrm = vrm;
    scene.add(vrm.scene);

    const h = vrm.humanoid;
    rUpper = h.getNormalizedBoneNode('rightUpperArm');
    lUpper = h.getNormalizedBoneNode('leftUpperArm');
    rLower = h.getNormalizedBoneNode('rightLowerArm');
    lLower = h.getNormalizedBoneNode('leftLowerArm');
    rHand  = h.getNormalizedBoneNode('rightHand');
    lHand  = h.getNormalizedBoneNode('leftHand');

    rIndexProx  = h.getNormalizedBoneNode('rightIndexProximal');
    rIndexInter = h.getNormalizedBoneNode('rightIndexIntermediate');
    rIndexDist  = h.getNormalizedBoneNode('rightIndexDistal');

    rMiddleProx  = h.getNormalizedBoneNode('rightMiddleProximal');
    rMiddleInter = h.getNormalizedBoneNode('rightMiddleIntermediate');
    rMiddleDist  = h.getNormalizedBoneNode('rightMiddleDistal');

    rRingProx  = h.getNormalizedBoneNode('rightRingProximal');
    rRingInter = h.getNormalizedBoneNode('rightRingIntermediate');
    rRingDist  = h.getNormalizedBoneNode('rightRingDistal');

    rLittleProx  = h.getNormalizedBoneNode('rightLittleProximal');
    rLittleInter = h.getNormalizedBoneNode('rightLittleIntermediate');
    rLittleDist  = h.getNormalizedBoneNode('rightLittleDistal');

    rThumbProx = h.getNormalizedBoneNode('rightThumbProximal');
    rThumbDist = h.getNormalizedBoneNode('rightThumbDistal');

    lIndexProx  = h.getNormalizedBoneNode('leftIndexProximal');
    lIndexInter = h.getNormalizedBoneNode('leftIndexIntermediate');
    lIndexDist  = h.getNormalizedBoneNode('leftIndexDistal');

    lMiddleProx  = h.getNormalizedBoneNode('leftMiddleProximal');
    lMiddleInter = h.getNormalizedBoneNode('leftMiddleIntermediate');
    lMiddleDist  = h.getNormalizedBoneNode('leftMiddleDistal');

    lRingProx  = h.getNormalizedBoneNode('leftRingProximal');
    lRingInter = h.getNormalizedBoneNode('leftRingIntermediate');
    lRingDist  = h.getNormalizedBoneNode('leftRingDistal');

    lLittleProx  = h.getNormalizedBoneNode('leftLittleProximal');
    lLittleInter = h.getNormalizedBoneNode('leftLittleIntermediate');
    lLittleDist  = h.getNormalizedBoneNode('leftLittleDistal');

    lThumbProx = h.getNormalizedBoneNode('leftThumbProximal');
    lThumbDist = h.getNormalizedBoneNode('leftThumbDistal');

    setSign('IDLE');
    if (statusEl) statusEl.textContent = 'Sedia! Sebut atau tekan "Merdeka", "Makan", "Saya", atau angka "1"–"10".';
  },
  undefined,
  (err) => {
    console.error(err);
    if (statusEl) statusEl.textContent = 'Gagal muat pawi.vrm.';
  }
);

// ==========================================
// 6. KAWALAN BUTANG & SUARA
// ==========================================
document.getElementById('btn-hujan')?.remove();
document.getElementById('btn-berhenti')?.remove();
document.getElementById('btn-kita')?.remove();

document.getElementById('btn-reset')?.addEventListener('click', () => {
  if (teksEl) teksEl.textContent = '-';
  setSign('IDLE');
});

document.getElementById('btn-merdeka')?.addEventListener('click', () => {
  if (teksEl) teksEl.textContent = 'merdeka (butang uji)';
  setSign('MERDEKA');
});

document.getElementById('btn-makan')?.addEventListener('click', () => {
  if (teksEl) teksEl.textContent = 'makan (butang uji)';
  setSign('MAKAN');
});

document.getElementById('btn-saya')?.addEventListener('click', () => {
  if (teksEl) teksEl.textContent = 'saya (butang uji)';
  setSign('SAYA');
});

document.querySelectorAll('button').forEach((btn) => {
  const txt = (btn.textContent || '').trim().toLowerCase();
  if (txt.includes('hujan') || txt.includes('berhenti') || txt.includes('kita')) {
    btn.remove();
    return;
  }
  if (txt.includes('uji: merdeka') || txt === 'merdeka') {
    btn.onclick = () => {
      if (teksEl) teksEl.textContent = 'merdeka (butang uji)';
      setSign('MERDEKA');
    };
  } else if (txt.includes('uji: makan') || txt === 'makan') {
    btn.onclick = () => {
      if (teksEl) teksEl.textContent = 'makan (butang uji)';
      setSign('MAKAN');
    };
  } else if (txt.includes('uji: saya') || txt === 'saya') {
    btn.onclick = () => {
      if (teksEl) teksEl.textContent = 'saya (butang uji)';
      setSign('SAYA');
    };
  }
});

document.querySelectorAll('.btn-num').forEach((btn) => {
  const num = btn.getAttribute('data-num');
  if (!VALID_NUMBERS.has(num)) {
    btn.remove();
    return;
  }
  btn.onclick = () => {
    if (teksEl) teksEl.textContent = `Angka ${num} (butang uji)`;
    setSign(num);
  };
});

document.querySelectorAll('.btn-alpha, .btn-month').forEach((btn) => btn.remove());

function matchWordOrLetter(text, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s|[^a-z0-9])${escaped}($|\\s|[^a-z0-9])`, 'i').test(text);
}

const voiceMap = [
  { keys: ['merdeka'], sign: 'MERDEKA' },
  { keys: ['makan'], sign: 'MAKAN' },
  { keys: ['saya'], sign: 'SAYA' },
  { keys: ['sepuluh', '10'], sign: '10' },
  { keys: ['sembilan', '9'], sign: '9' },
  { keys: ['lapan', '8'],    sign: '8' },
  { keys: ['tujuh', '7'],    sign: '7' },
  { keys: ['enam', '6'],     sign: '6' },
  { keys: ['lima', '5'],     sign: '5' },
  { keys: ['empat', '4'],    sign: '4' },
  { keys: ['tiga', '3'],     sign: '3' },
  { keys: ['dua', '2'],      sign: '2' },
  { keys: ['satu', '1'],     sign: '1' }
];

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const btnMic = document.getElementById('btn-mic');

if (SR && btnMic) {
  const rec = new SR();
  rec.lang = 'ms-MY';
  rec.continuous = true;
  rec.interimResults = true;
  let active = false;

  rec.onstart = () => {
    active = true;
    btnMic.textContent = '⏹ Hentikan Suara';
    if (statusEl) statusEl.textContent = 'Sedang mendengar suara (ms-MY)... sebut "merdeka", "makan", "saya", atau angka "1"–"10".';
  };

  rec.onresult = (e) => {
    const latestResult = e.results[e.results.length - 1][0].transcript.toLowerCase().trim();
    const fullTxt = Array.from(e.results).map((r) => r[0].transcript).join(' ').toLowerCase().trim();

    if (teksEl) teksEl.textContent = fullTxt || '-';

    for (const item of voiceMap) {
      if (item.keys.some((k) => matchWordOrLetter(latestResult, k))) {
        setSign(item.sign);
        break;
      }
    }
  };

  rec.onerror = (e) => {
    if (statusEl) statusEl.textContent = 'Ralat suara: ' + e.error;
  };

  rec.onend = () => {
    active = false;
    btnMic.textContent = '🎤 Mula Dengar Suara';
    if (statusEl?.textContent.startsWith('Sedang mendengar')) {
      statusEl.textContent = 'Sedia! Tekan "Mula Dengar Suara" untuk mula semula.';
    }
  };

  btnMic.onclick = () => {
    if (active) rec.stop();
    else {
      if (teksEl) teksEl.textContent = '-';
      rec.start();
    }
  };
} else if (statusEl) {
  statusEl.textContent = 'Pelayar tidak menyokong Web Speech API.';
}

// ==========================================
// 7. GELUNG ANIMASI (RENDER LOOP)
// ==========================================
window.addEventListener('resize', fitCameraToStage);
window.addEventListener('orientationchange', () => setTimeout(fitCameraToStage, 120));

const clock = new THREE.Clock();
const speed = 0.16;

function lerpBone(bone, rx, ry, rz) {
  if (!bone) return;
  bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, rx, speed);
  bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, ry, speed);
  bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, rz, speed);
}

function setFingerCurl(prox, inter, dist, amount, spreadX = 0) {
  if (prox) {
    prox.rotation.z = THREE.MathUtils.lerp(prox.rotation.z, amount, speed);
    prox.rotation.x = THREE.MathUtils.lerp(prox.rotation.x, spreadX, speed);
  }
  if (inter) inter.rotation.z = THREE.MathUtils.lerp(inter.rotation.z, amount * 1.05, speed);
  if (dist)  dist.rotation.z  = THREE.MathUtils.lerp(dist.rotation.z,  amount * 0.95, speed);
}

function setThumbCurl(prox, dist, amount, side = 1) {
  if (prox) {
    prox.rotation.y = THREE.MathUtils.lerp(prox.rotation.y, amount * 0.95 * side, speed);
    prox.rotation.x = THREE.MathUtils.lerp(prox.rotation.x, amount * 0.55, speed);
    prox.rotation.z = THREE.MathUtils.lerp(prox.rotation.z, amount * 0.25 * side, speed);
  }
  if (dist) {
    dist.rotation.y = THREE.MathUtils.lerp(dist.rotation.y, amount * 0.85 * side, speed);
    dist.rotation.x = THREE.MathUtils.lerp(dist.rotation.x, amount * 0.35, speed);
  }
}

(function loop() {
  requestAnimationFrame(loop);
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;

  const target = getPoseForSign(activeSign, elapsed);

  lerpBone(rUpper, target.rUpperX, target.rUpperY, target.rUpperZ);
  lerpBone(rLower, target.rLowerX, target.rLowerY, target.rLowerZ);
  lerpBone(rHand,  target.rHandX,  target.rHandY,  target.rHandZ);
  lerpBone(lUpper, target.lUpperX, target.lUpperY, target.lUpperZ);
  lerpBone(lLower, target.lLowerX, target.lLowerY, target.lLowerZ);
  lerpBone(lHand,  target.lHandX,  target.lHandY,  target.lHandZ);

  const f = target.fingers;
  const sp = target.spread || noSpread;
  setFingerCurl(rIndexProx,  rIndexInter,  rIndexDist,  f.index,  sp.index);
  setFingerCurl(rMiddleProx, rMiddleInter, rMiddleDist, f.middle, sp.middle);
  setFingerCurl(rRingProx,   rRingInter,   rRingDist,   f.ring,   sp.ring);
  setFingerCurl(rLittleProx, rLittleInter, rLittleDist, f.little, sp.little);
  setThumbCurl(rThumbProx, rThumbDist, f.thumb, 1);

  const lf = target.leftFingers || openHandFingers;
  setFingerCurl(lIndexProx,  lIndexInter,  lIndexDist,  lf.index,  0);
  setFingerCurl(lMiddleProx, lMiddleInter, lMiddleDist, lf.middle, 0);
  setFingerCurl(lRingProx,   lRingInter,   lRingDist,   lf.ring,   0);
  setFingerCurl(lLittleProx, lLittleInter, lLittleDist, lf.little, 0);
  setThumbCurl(lThumbProx, lThumbDist, lf.thumb, -1);

  if (currentVrm) currentVrm.update(delta);
  renderer.render(scene, camera);
})();
