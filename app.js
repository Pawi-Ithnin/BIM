import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const VRM_URL = './AvatarSample_Z.vrm';

const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const teksEl = document.getElementById('teks');
const isyaratEl = document.getElementById('isyarat');
const badgeSignEl = document.getElementById('badge-sign');

const btnAdjust = document.getElementById('btn-adjust');
const tunerPanel = document.getElementById('tuner-panel');
const btnCopyVals = document.getElementById('btn-copy-vals');

const slJanArc     = document.getElementById('sl-jan-arc');
const slJanHand    = document.getElementById('sl-jan-hand');
const slKitaCircle = document.getElementById('sl-kita-circle');
const slKitaCurl   = document.getElementById('sl-kita-curl');
const slNumElbow   = document.getElementById('sl-num-elbow');
const slNumPalm    = document.getElementById('sl-num-palm');
const slStopLUZ    = document.getElementById('sl-stop-l-uz');
const slStopLLZ    = document.getElementById('sl-stop-l-lz');
const slStopRDrop  = document.getElementById('sl-stop-r-drop');

btnAdjust.addEventListener('click', () => {
  const isOpen = tunerPanel.classList.toggle('open');
  btnAdjust.classList.toggle('active', isOpen);
  btnAdjust.setAttribute('aria-expanded', String(isOpen));
});

btnCopyVals.addEventListener('click', async () => {
  const summary = [
    `janArc: ${parseFloat(slJanArc.value).toFixed(2)}`,
    `janHand: ${parseFloat(slJanHand.value).toFixed(2)}`,
    `stopLUZ: ${parseFloat(slStopLUZ.value).toFixed(2)}`,
    `stopLLZ: ${parseFloat(slStopLLZ.value).toFixed(2)}`,
    `stopRDrop: ${parseFloat(slStopRDrop.value).toFixed(2)}`,
    `elbowBend: ${parseFloat(slNumElbow.value).toFixed(2)}`,
    `palmYaw: ${parseFloat(slNumPalm.value).toFixed(2)}`,
    `kitaCircle: ${parseFloat(slKitaCircle.value).toFixed(2)}`,
    `kitaCurl: ${parseFloat(slKitaCurl.value).toFixed(2)}`
  ].join(', ');

  try {
    await navigator.clipboard.writeText(summary);
    btnCopyVals.textContent = 'Disalin!';
    setTimeout(() => { btnCopyVals.textContent = 'Salin Nilai'; }, 1400);
  } catch {
    btnCopyVals.textContent = summary;
  }
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, stage.clientWidth / stage.clientHeight, 0.1, 30);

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

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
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

let activeSign = 'IDLE';

const leftIdleArm = {
  lUpperX: 0.05, lUpperY: 0.0, lUpperZ: 1.25,
  lLowerX: 0.0,  lLowerY: 0.0, lLowerZ: 0.0,
  lHandX:  0.0,  lHandY:  0.0, lHandZ:  0.0
};

const openHandFingers = { thumb: 0.0, index: 0.0, middle: 0.0, ring: 0.0, little: 0.0 };
const noSpread = { index: 0, middle: 0, ring: 0, little: 0 };

const lockedSayaPose = {
  rUpperX: 1.20, rUpperY: -0.45, rUpperZ: -0.25,
  rLowerX: -0.15, rLowerY: -2.20, rLowerZ: -1.30,
  rHandX:  0.15, rHandY:  -0.35, rHandZ:  0.30,
  ...leftIdleArm,
  fingers: { thumb: 0.90, index: 0.0, middle: 1.40, ring: 1.40, little: 1.40 },
  leftFingers: openHandFingers,
  spread: noSpread
};

function getSayaPose() {
  return lockedSayaPose;
}

function getKitaPose(elapsed) {
  const radius = parseFloat(slKitaCircle.value);
  const curlOther = parseFloat(slKitaCurl.value);
  const angle = elapsed * 3.2;
  const cx = Math.cos(angle) * radius;
  const cz = Math.sin(angle) * radius;

  return {
    rUpperX: 0.75 + cx, rUpperY: -0.25, rUpperZ: -0.75 + cz,
    rLowerX: 0.35 + cz * 0.5, rLowerY: -0.35, rLowerZ: -0.65 + cx * 0.5,
    rHandX:  0.85, rHandY:  -0.15, rHandZ:  -0.35,
    ...leftIdleArm,
    fingers: {
      thumb: curlOther * 0.8,
      index: 0.0,
      middle: curlOther,
      ring: curlOther,
      little: curlOther
    },
    leftFingers: openHandFingers,
    spread: noSpread
  };
}

function getBerhentiPose(elapsed) {
  const lUZ = parseFloat(slStopLUZ.value);
  const lLZ = parseFloat(slStopLLZ.value);
  const rDropMax = parseFloat(slStopRDrop.value);

  const tapWave = 0.5 - 0.5 * Math.cos(elapsed * 5.2);
  const reach = tapWave * rDropMax;

  return {
    rUpperX: 0.55 + reach * 0.45,
    rUpperY: -0.25,
    rUpperZ: 0.35 + reach * 0.25,
    rLowerX: 0.0,
    rLowerY: -1.40,
    rLowerZ: -1.10 - reach * 0.65,
    rHandX:  -0.25 - reach * 0.25,
    rHandY:  -0.95,
    rHandZ:  0.10,

    lUpperX: 0.45,
    lUpperY: 0.15,
    lUpperZ: lUZ,
    lLowerX: 0.0,
    lLowerY: 1.25,
    lLowerZ: lLZ,
    lHandX:  0.0,
    lHandY:  0.55,
    lHandZ:  0.0,

    fingers: { thumb: 0.10, index: 0.0, middle: 0.0, ring: 0.0, little: 0.0 },
    leftFingers: openHandFingers,
    spread: { index: -0.02, middle: 0.0, ring: 0.0, little: 0.02 }
  };
}

function getNumberPose(num, elapsed) {
  const elbowBend = parseFloat(slNumElbow.value);
  const palmYaw   = parseFloat(slNumPalm.value);

  const baseArm = {
    rUpperX: -0.35,
    rUpperY: -0.15,
    rUpperZ: -0.95,
    rLowerX: 0.0,
    rLowerY: -1.35,
    rLowerZ: elbowBend,
    rHandX:  -0.35,
    rHandY:  palmYaw,
    rHandZ:  -0.10,
    ...leftIdleArm,
    leftFingers: openHandFingers
  };

  // 1, 2, 4, 6, 7, 8, 9: ibu jari dilipat masuk (1.50)
  // 3, 5, 10: ibu jari kekal pada posisi isyarat masing-masing
  const fingerConfigs = {
    '1':  { thumb: 1.50,  index: 0.0,   middle: 1.50, ring: 1.50, little: 1.50 },
    '2':  { thumb: 1.50,  index: 0.0,   middle: 0.0,  ring: 1.50, little: 1.50 },
    '3':  { thumb: -0.20, index: 0.0,   middle: 0.0,  ring: 1.50, little: 1.50 },
    '4':  { thumb: 1.50,  index: 0.0,   middle: 0.0,  ring: 0.0,  little: 0.0  },
    '5':  { thumb: -0.25, index: 0.0,   middle: 0.0,  ring: 0.0,  little: 0.0  },
    '6':  { thumb: 1.50,  index: 0.0,   middle: 0.0,  ring: 0.0,  little: 1.50 },
    '7':  { thumb: 1.50,  index: 0.0,   middle: 0.0,  ring: 1.50, little: 0.0  },
    '8':  { thumb: 1.50,  index: 0.0,   middle: 1.50, ring: 0.0,  little: 0.0  },
    '9':  { thumb: 1.50,  index: 1.50,  middle: 0.0,  ring: 0.0,  little: 0.0  },
    '10': { thumb: -0.30, index: 1.50,  middle: 1.50, ring: 1.50, little: 1.50 }
  };

  const spreadConfigs = {
    '4': { index: 0.14, middle: 0.04, ring: -0.06, little: -0.16 }
  };

  if (num === '10') {
    const shake = Math.sin(elapsed * 8.0) * 0.25;
    return {
      ...baseArm,
      rLowerY: -1.55,
      rHandX: -0.20,
      rHandY: 0.30 + shake,
      rHandZ: -0.45,
      fingers: fingerConfigs['10'],
      spread: noSpread
    };
  }

  return {
    ...baseArm,
    fingers: fingerConfigs[num] || fingerConfigs['1'],
    spread: spreadConfigs[num] || noSpread
  };
}

function getAlphaPose(letter) {
  const elbowBend = parseFloat(slNumElbow.value);
  const palmYaw   = parseFloat(slNumPalm.value);

  const baseArm = {
    rUpperX: -0.35,
    rUpperY: -0.15,
    rUpperZ: -0.95,
    rLowerX: 0.0,
    rLowerY: -1.35,
    rLowerZ: elbowBend,
    rHandX:  -0.35,
    rHandY:  palmYaw,
    rHandZ:  -0.10,
    ...leftIdleArm,
    leftFingers: openHandFingers
  };

  // B, D, E: ibu jari ditutup masuk ke tapak tangan
  // A: ibu jari kekal di tepi genggam
  const alphaConfigs = {
    'A': { thumb: -0.20, index: 1.50, middle: 1.50, ring: 1.50, little: 1.50 },
    'B': { thumb: 1.60,  index: 0.0,  middle: 0.0,  ring: 0.0,  little: 0.0  },
    'D': { thumb: 1.50,  index: 0.0,  middle: 1.25, ring: 1.30, little: 1.35 },
    'E': { thumb: 1.50,  index: 1.35, middle: 1.35, ring: 1.35, little: 1.35 }
  };

  const spreadConfigs = {
    'B': { index: -0.04, middle: -0.01, ring: 0.02, little: 0.05 }
  };

  return {
    ...baseArm,
    fingers: alphaConfigs[letter] || alphaConfigs['A'],
    spread: spreadConfigs[letter] || noSpread
  };
}

function getMonthPose(month, elapsed) {
  if (month === 'JANUARI' || month === 'FEBRUARI' || month === 'MARCH') {
    const arcMax = parseFloat(slJanArc.value);
    const handUp = parseFloat(slJanHand.value);
    const progress = 0.5 - 0.5 * Math.cos(elapsed * 3.8);
    const lift = progress * arcMax;
    const curveLeft = Math.sin(progress * Math.PI) * 0.25;

    let fingers = { thumb: 1.50, index: 0.0, middle: 1.50, ring: 1.50, little: 1.50 };
    let spread = noSpread;

    if (month === 'FEBRUARI') {
      fingers = { thumb: 1.50, index: 0.0, middle: 0.0, ring: 1.50, little: 1.50 };
      spread = { index: 0.14, middle: -0.14, ring: 0.0, little: 0.0 };
    } else if (month === 'MARCH') {
      fingers = { thumb: -0.25, index: 0.0, middle: 0.0, ring: 1.50, little: 1.50 };
      spread = { index: 0.12, middle: -0.12, ring: 0.0, little: 0.0 };
    }

    return {
      rUpperX: -0.25 + lift * 0.35,
      rUpperY: -0.15 - curveLeft * 0.35,
      rUpperZ: -0.85 - curveLeft * 0.45,
      rLowerX: 0.0,
      rLowerY: -1.45,
      rLowerZ: 1.85 - lift * 0.45,
      rHandX:  -0.35,
      rHandY:  -0.85,
      rHandZ:  -handUp + lift * 0.20,

      lUpperX: 0.55,
      lUpperY: 0.25,
      lUpperZ: 0.85,
      lLowerX: 0.0,
      lLowerY: 1.45,
      lLowerZ: 1.55,
      lHandX:  -0.25,
      lHandY:  0.20,
      lHandZ:  -0.15,

      fingers,
      leftFingers: { thumb: -0.35, index: 0.0, middle: 0.0, ring: 0.0, little: 0.0 },
      spread
    };
  }

  return idlePose;
}

const idlePose = {
  rUpperX: 0.05, rUpperY: 0.0, rUpperZ: -1.25,
  rLowerX: 0.0,  rLowerY: 0.0, rLowerZ: 0.0,
  rHandX:  0.0,  rHandY:  0.0, rHandZ:  0.0,
  ...leftIdleArm,
  fingers: openHandFingers,
  leftFingers: openHandFingers,
  spread: noSpread
};

function updateSliderLabels() {
  document.getElementById('val-jan-arc').textContent     = parseFloat(slJanArc.value).toFixed(2);
  document.getElementById('val-jan-hand').textContent    = parseFloat(slJanHand.value).toFixed(2);
  document.getElementById('val-stop-l-uz').textContent   = parseFloat(slStopLUZ.value).toFixed(2);
  document.getElementById('val-stop-l-lz').textContent   = parseFloat(slStopLLZ.value).toFixed(2);
  document.getElementById('val-stop-r-drop').textContent = parseFloat(slStopRDrop.value).toFixed(2);
  document.getElementById('val-kita-circle').textContent = parseFloat(slKitaCircle.value).toFixed(2);
  document.getElementById('val-kita-curl').textContent   = parseFloat(slKitaCurl.value).toFixed(2);
  document.getElementById('val-num-elbow').textContent   = parseFloat(slNumElbow.value).toFixed(2);
  document.getElementById('val-num-palm').textContent    = parseFloat(slNumPalm.value).toFixed(2);
}

[slJanArc, slJanHand, slStopLUZ, slStopLLZ, slStopRDrop, slKitaCircle, slKitaCurl, slNumElbow, slNumPalm].forEach((el) => {
  el.addEventListener('input', () => {
    updateSliderLabels();
    if (activeSign !== 'IDLE') {
      isyaratEl.textContent = `ISYARAT: ${activeSign} (dilaras)`;
    }
  });
});

updateSliderLabels();

function setSign(name) {
  activeSign = name;
  const label = name === 'IDLE' ? 'IDLE' : `ISYARAT: ${name}`;
  isyaratEl.textContent = label;
  badgeSignEl.textContent = label;
}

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
    statusEl.textContent = 'Sedia! Sebut "saya", "kita", "berhenti", "1"-"10", "A, B, D, E", atau "Januari, Februari, Mac/March".';
  },
  undefined,
  (err) => {
    console.error(err);
    statusEl.textContent = 'Gagal muat AvatarSample_Z.vrm.';
  }
);

document.getElementById('btn-saya').onclick = () => {
  teksEl.textContent = 'saya (butang uji)';
  setSign('SAYA');
};

document.getElementById('btn-kita').onclick = () => {
  teksEl.textContent = 'kita (butang uji)';
  setSign('KITA');
};

document.getElementById('btn-berhenti').onclick = () => {
  teksEl.textContent = 'berhenti (butang uji)';
  setSign('BERHENTI');
};

document.getElementById('btn-reset').onclick = () => {
  teksEl.textContent = '-';
  setSign('IDLE');
};

document.querySelectorAll('.btn-num').forEach((btn) => {
  btn.onclick = () => {
    const num = btn.getAttribute('data-num');
    teksEl.textContent = `Angka ${num} (butang uji)`;
    setSign(num);
  };
});

document.querySelectorAll('.btn-alpha').forEach((btn) => {
  btn.onclick = () => {
    const letter = btn.getAttribute('data-alpha');
    teksEl.textContent = `Huruf ${letter} (butang uji)`;
    setSign(letter);
  };
});

document.querySelectorAll('.btn-month').forEach((btn) => {
  btn.onclick = () => {
    const month = btn.getAttribute('data-month');
    teksEl.textContent = `Bulan ${month} (butang uji)`;
    setSign(month);
  };
});

function matchWordOrLetter(text, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s|[^a-z0-9])${escaped}($|\\s|[^a-z0-9])`, 'i').test(text);
}

const voiceMap = [
  { keys: ['januari', 'january'], sign: 'JANUARI' },
  { keys: ['februari', 'february'], sign: 'FEBRUARI' },
  { keys: ['march', 'mac'], sign: 'MARCH' },
  { keys: ['sepuluh', '10'], sign: '10' },
  { keys: ['sembilan', '9'], sign: '9' },
  { keys: ['lapan', '8'], sign: '8' },
  { keys: ['tujuh', '7'], sign: '7' },
  { keys: ['enam', '6'], sign: '6' },
  { keys: ['lima', '5'], sign: '5' },
  { keys: ['empat', '4'], sign: '4' },
  { keys: ['tiga', '3'], sign: '3' },
  { keys: ['dua', '2'], sign: '2' },
  { keys: ['satu', '1'], sign: '1' },
  { keys: ['berhenti', 'stop'], sign: 'BERHENTI' },
  { keys: ['kita'], sign: 'KITA' },
  { keys: ['saya'], sign: 'SAYA' },
  { keys: ['e', 'i'], sign: 'E' },
  { keys: ['d', 'di'], sign: 'D' },
  { keys: ['b', 'bi'], sign: 'B' },
  { keys: ['a', 'ei'], sign: 'A' }
];

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const btnMic = document.getElementById('btn-mic');

if (SR) {
  const rec = new SR();
  rec.lang = 'ms-MY';
  rec.continuous = true;
  rec.interimResults = true;
  let active = false;

  rec.onstart = () => {
    active = true;
    btnMic.textContent = '⏹ Hentikan Suara';
    statusEl.textContent = 'Sedang mendengar suara (ms-MY)... sebut "saya", "kita", "berhenti", "1"-"10", "A, B, D, E", atau "Januari, Februari, Mac/March"';
  };

  rec.onresult = (e) => {
    const latestResult = e.results[e.results.length - 1][0].transcript.toLowerCase().trim();
    const fullTxt = Array.from(e.results).map((r) => r[0].transcript).join(' ').toLowerCase().trim();

    teksEl.textContent = fullTxt || '-';

    for (const item of voiceMap) {
      if (item.keys.some((k) => matchWordOrLetter(latestResult, k))) {
        setSign(item.sign);
        break;
      }
    }
  };

  rec.onerror = (e) => {
    statusEl.textContent = 'Ralat suara: ' + e.error;
  };

  rec.onend = () => {
    active = false;
    btnMic.textContent = '🎤 Mula Dengar Suara';
    if (statusEl.textContent.startsWith('Sedang mendengar')) {
      statusEl.textContent = 'Sedia! Tekan "Mula Dengar Suara" untuk mula semula.';
    }
  };

  btnMic.onclick = () => {
    if (active) rec.stop();
    else {
      teksEl.textContent = '-';
      rec.start();
    }
  };
} else {
  statusEl.textContent = 'Pelayar tidak menyokong Web Speech API.';
}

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

const validNumbers = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
const validLetters = new Set(['A', 'B', 'D', 'E']);
const validMonths  = new Set(['JANUARI', 'FEBRUARI', 'MARCH']);

(function loop() {
  requestAnimationFrame(loop);
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;

  let target = idlePose;
  if (activeSign === 'SAYA') {
    target = getSayaPose();
  } else if (activeSign === 'KITA') {
    target = getKitaPose(elapsed);
  } else if (activeSign === 'BERHENTI') {
    target = getBerhentiPose(elapsed);
  } else if (validNumbers.has(activeSign)) {
    target = getNumberPose(activeSign, elapsed);
  } else if (validLetters.has(activeSign)) {
    target = getAlphaPose(activeSign);
  } else if (validMonths.has(activeSign)) {
    target = getMonthPose(activeSign, elapsed);
  }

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
