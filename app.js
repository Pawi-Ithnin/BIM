import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

const VRM_URL = "./pawi.vrm";
const IDLE_DELAY_MS = 2800;
const RAD_360_MIN = -3.14;
const RAD_360_MAX = 3.14;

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
  greenShake: false,
  fastingSlide: false,
  breakFastMove: false,
  eatMove: false,
  politicsCircle: false,
  crazyCircle: false,
  melakaWave: false,
  selangorTap: false,
  perakTap: false,
  kedahSweep: false,
  sabahMove: false,
  pahangSweep: false,
  perlisArc: false,
  thankYouMove: false,
  tastySweep: false,
  schoolSlide: false,
  keSweep: false,
  islamCrescent: false,
  lawArc: false,
  ifBounce: false,
  noWave: false,
  maybeBounce: false,
  moreLift: false,
  openSweep: false,
  holidayWave: false,
  mustPress: false,
  timeWatchTap: false,
  voiceArc: false,
  waterTapSide: false,
  lectureSweep: false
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
  greenShake: false,
  fastingSlide: false,
  breakFastMove: false,
  eatMove: false,
  politicsCircle: false,
  crazyCircle: false,
  melakaWave: false,
  selangorTap: false,
  perakTap: false,
  kedahSweep: false,
  sabahMove: false,
  pahangSweep: false,
  perlisArc: false,
  thankYouMove: false,
  tastySweep: false,
  schoolSlide: false,
  keSweep: false,
  islamCrescent: false,
  lawArc: false,
  ifBounce: false,
  noWave: false,
  maybeBounce: false,
  moreLift: false,
  openSweep: false,
  holidayWave: false,
  mustPress: false,
  timeWatchTap: false,
  voiceArc: false,
  waterTapSide: false,
  lectureSweep: false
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
  "TERIMA KASIH": {
    ...BASE_POSE,
    rUpperX: 0.69,
    rUpperY: 0.05,
    rUpperZ: -0.76,
    rLowerX: 2.44,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.82,
    rHandY: 0.65,
    rHandZ: 0.32,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    thankYouMove: true
  },
  "SEDAP": {
    ...BASE_POSE,
    rUpperX: 0.86,
    rUpperY: 0.05,
    rUpperZ: -0.82,
    rLowerX: 2.32,
    rLowerY: -1.92,
    rLowerZ: 0,
    rHandX: 0.85,
    rHandY: 0.75,
    rHandZ: 0.35,
    fingers: [0.10, 0.05, 0.90, 0.90, 0.90],
    tastySweep: true
  },
  "SEKOLAH": {
    ...BASE_POSE,
    rUpperX: 0.72,
    rUpperY: 0.05,
    rUpperZ: -0.35,
    rLowerX: 2.25,
    rLowerY: -2.44,
    rLowerZ: 0,
    rHandX: 0.55,
    rHandY: 0.53,
    rHandZ: 0.34,
    lUpperX: 0.72,
    lUpperY: -0.05,
    lUpperZ: 0.35,
    lLowerX: 2.25,
    lLowerY: 2.68,
    lLowerZ: 0,
    lHandX: 0.49,
    lHandY: -0.65,
    lHandZ: 0.10,
    fingers: [0.35, 0.42, 0.45, 0.48, 0.50],
    lFingers: [0.35, 0.42, 0.45, 0.48, 0.50],
    schoolSlide: true
  },
  "KE": {
    ...BASE_POSE,
    rUpperX: 0.34,
    rUpperY: 0.05,
    rUpperZ: -0.38,
    rLowerX: 2.28,
    rLowerY: -2.17,
    rLowerZ: 0,
    rHandX: 1.90,
    rHandY: -0.25,
    rHandZ: 0.25,
    lUpperX: 1.15,
    lUpperY: -0.05,
    lUpperZ: 0.22,
    lLowerX: 2.19,
    lLowerY: 2.36,
    lLowerZ: 0,
    lHandX: 1.09,
    lHandY: -1.09,
    lHandZ: -0.33,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    lFingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    keSweep: true
  },
  "ISLAM": {
    ...BASE_POSE,
    rUpperX: -0.38,
    rUpperY: 0.05,
    rUpperZ: -0.42,
    rLowerX: 2.48,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.99,
    rHandY: 0.12,
    rHandZ: -0.35,
    fingers: [1.00, 0.13, 1.00, 1.00, 1.00],
    islamCrescent: true
  },
  "HUKUM": {
    ...BASE_POSE,
    rUpperX: 2.51,
    rUpperY: 0.05,
    rUpperZ: -1.75,
    rLowerX: 0.65,
    rLowerY: -1.83,
    rLowerZ: 0,
    rHandX: 1.64,
    rHandY: 0.80,
    rHandZ: 0.42,
    lUpperX: 0.05,
    lUpperY: 0,
    lUpperZ: -1.32,
    lLowerX: 0.25,
    lLowerY: 0,
    lLowerZ: 0,
    lHandX: 0.1,
    lHandY: 0,
    lHandZ: 0,
    fingers: [1.00, 1.00, 1.00, 1.00, 1.00],
    lFingers: [0.3, 0.3, 0.3, 0.3, 0.3],
    lawArc: false
  },
  "MAKAN": {
    ...BASE_POSE,
    rUpperX: 0.72,
    rUpperY: 0.05,
    rUpperZ: -0.78,
    rLowerX: 2.34,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 0.92,
    rHandY: 0.68,
    rHandZ: 0.32,
    fingers: [1.00, 0.45, 0.45, 0.45, 0.45],
    eatMove: true
  },
  "POLITIK": {
    ...BASE_POSE,
    rUpperX: -0.42,
    rUpperY: 0.05,
    rUpperZ: -0.15,
    rLowerX: 2.59,
    rLowerY: -2.17,
    rLowerZ: 0,
    rHandX: 0.99,
    rHandY: 0.11,
    rHandZ: -0.42,
    fingers: [1.00, 0.05, 0.56, 1.00, 1.00],
    politicsCircle: true
  },
  "GILA": {
    ...BASE_POSE,
    rUpperX: -0.35,
    rUpperY: 0.05,
    rUpperZ: -0.18,
    rLowerX: 1.98,
    rLowerY: -1.98,
    rLowerZ: 0,
    rHandX: 1.03,
    rHandY: 0.15,
    rHandZ: 0.88,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    crazyCircle: true
  },
  "MELAKA": {
    ...BASE_POSE,
    rUpperX: 0.76,
    rUpperY: 0.05,
    rUpperZ: -1.03,
    rLowerX: 2.02,
    rLowerY: -2.17,
    rLowerZ: 0,
    rHandX: 2.59,
    rHandY: 0.38,
    rHandZ: -1.60,
    fingers: [0.15, 0.05, 0.05, 0.05, 0.05],
    melakaWave: true
  },
  "SELANGOR": {
    ...BASE_POSE,
    rUpperX: -2.36,
    rUpperY: 0.05,
    rUpperZ: 0.65,
    rLowerX: -2.25,
    rLowerY: -1.79,
    rLowerZ: 0,
    rHandX: 1.65,
    rHandY: -0.04,
    rHandZ: 0.08,
    fingers: [0.42, 0.45, 0.45, 0.45, 0.45],
    selangorTap: false
  },
  "PERAK": {
    ...BASE_POSE,
    rUpperX: 0.94,
    rUpperY: 0.05,
    rUpperZ: -0.86,
    rLowerX: 2.32,
    rLowerY: -2.06,
    rLowerZ: 0,
    rHandX: 0.86,
    rHandY: 0.82,
    rHandZ: 0.38,
    fingers: [0.35, 0.48, 0.48, 0.48, 0.48],
    perakTap: true
  },
  "KEDAH": {
    ...BASE_POSE,
    rUpperX: 0.80,
    rUpperY: 0.08,
    rUpperZ: -0.84,
    rLowerX: 2.47,
    rLowerY: -2.08,
    rLowerZ: 0,
    rHandX: 0.96,
    rHandY: 1.64,
    rHandZ: 0.28,
    fingers: [1.00, 0.00, 0.57, 1.00, 0.92],
    kedahSweep: true
  },
  "SABAH": {
    ...BASE_POSE,
    rUpperX: 0.15,
    rUpperY: 0.05,
    rUpperZ: 0.84,
    rLowerX: 1.41,
    rLowerY: -2.17,
    rLowerZ: 0,
    rHandX: 0.08,
    rHandY: 0.42,
    rHandZ: 0.27,
    fingers: [1.00, 1.00, 1.00, 1.00, 1.00],
    sabahMove: true
  },
  "PAHANG": {
    ...BASE_POSE,
    rUpperX: 0.57,
    rUpperY: 0.05,
    rUpperZ: -0.88,
    rLowerX: 2.25,
    rLowerY: -1.92,
    rLowerZ: 0,
    rHandX: 0.28,
    rHandY: 0.55,
    rHandZ: 0.22,
    lUpperX: 0.57,
    lUpperY: -0.05,
    lUpperZ: 0.88,
    lLowerX: 2.25,
    lLowerY: 1.92,
    lLowerZ: 0,
    lHandX: 0.28,
    lHandY: -0.55,
    lHandZ: -0.22,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    lFingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    pahangSweep: true
  },
  "PERLIS": {
    ...BASE_POSE,
    rUpperX: 0.00,
    rUpperY: 0.05,
    rUpperZ: -0.80,
    rLowerX: 2.38,
    rLowerY: -1.98,
    rLowerZ: 0,
    rHandX: 0.46,
    rHandY: 0.23,
    rHandZ: 0.23,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    perlisArc: true
  },
  "PUASA": {
    ...BASE_POSE,
    rUpperX: 0.92,
    rUpperY: 0.05,
    rUpperZ: -0.88,
    rLowerX: 2.36,
    rLowerY: -1.95,
    rLowerZ: 0,
    rHandX: 1.05,
    rHandY: 0.72,
    rHandZ: 0.36,
    fingers: [0.85, 0.00, 0.88, 0.88, 0.88],
    fastingSlide: true
  },
  "BUKA PUASA": {
    ...BASE_POSE,
    rUpperX: 0.15,
    rUpperY: 0.05,
    rUpperZ: 0.49,
    rLowerX: 2.40,
    rLowerY: -2.00,
    rLowerZ: 0,
    rHandX: 0.95,
    rHandY: 0.55,
    rHandZ: 0.32,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    mouthOpen: true,
    breakFastMove: true
  },
  "BUKA": {
    ...BASE_POSE,
    rUpperX: 1.80,
    rUpperY: 0.05,
    rUpperZ: -0.85,
    rLowerX: 1.37,
    rLowerY: -1.27,
    rLowerZ: 0,
    rHandX: 1.20,
    rHandY: -0.20,
    rHandZ: 0.16,
    lUpperX: 1.80,
    lUpperY: -0.05,
    lUpperZ: 0.85,
    lLowerX: 1.37,
    lLowerY: 1.27,
    lLowerZ: 0,
    lHandX: 1.20,
    lHandY: 0.20,
    lHandZ: -0.16,
    fingers: [0.05, 0.00, 0.00, 0.00, 0.00],
    lFingers: [0.05, 0.00, 0.00, 0.00, 0.00],
    openSweep: true
  },
  "CUTI": {
    ...BASE_POSE,
    rUpperX: 0.89,
    rUpperY: 0.05,
    rUpperZ: -0.29,
    rLowerX: 2.40,
    rLowerY: -1.90,
    rLowerZ: 0,
    rHandX: 1.20,
    rHandY: 1.40,
    rHandZ: 0.10,
    lUpperX: 0.89,
    lUpperY: -0.05,
    lUpperZ: 0.29,
    lLowerX: 2.40,
    lLowerY: 1.90,
    lLowerZ: 0,
    lHandX: 1.20,
    lHandY: -1.40,
    lHandZ: -0.10,
    fingers: [0.42, 0.40, 0.48, 0.50, 0.41],
    lFingers: [0.42, 0.40, 0.48, 0.50, 0.41],
    holidayWave: true
  },
  "WAJIB": {
    ...BASE_POSE,
    rUpperX: 0.61,
    rUpperY: 0.05,
    rUpperZ: 0.00,
    rLowerX: 3.08,
    rLowerY: -2.28,
    rLowerZ: 0,
    rHandX: 3.14,
    rHandY: -0.27,
    rHandZ: 0.18,
    fingers: [1.00, 0.35, 0.40, 0.48, 0.50],
    mustPress: true
  },
  "WAKTU": {
    ...BASE_POSE,
    rUpperX: 1.60,
    rUpperY: 0.05,
    rUpperZ: -1.07,
    rLowerX: 1.85,
    rLowerY: -1.45,
    rLowerZ: 0,
    rHandX: 3.14,
    rHandY: -0.45,
    rHandZ: 0.15,
    lUpperX: 2.06,
    lUpperY: -0.05,
    lUpperZ: 1.19,
    lLowerX: 1.56,
    lLowerY: 1.25,
    lLowerZ: 0,
    lHandX: 3.14,
    lHandY: -0.11,
    lHandZ: 0.06,
    fingers: [1.00, 0.00, 1.00, 1.00, 1.00],
    lFingers: [0.85, 0.85, 0.85, 0.85, 0.85],
    timeWatchTap: true
  },
  "SUARA": {
    ...BASE_POSE,
    rUpperX: 0.99,
    rUpperY: 0.05,
    rUpperZ: -0.53,
    rLowerX: 2.25,
    rLowerY: -1.64,
    rLowerZ: 0,
    rHandX: 0.32,
    rHandY: -0.35,
    rHandZ: 0.18,
    fingers: [1.00, 0.00, 0.00, 1.00, 1.00],
    voiceArc: true
  },
  "AIR": {
    ...BASE_POSE,
    rUpperX: 2.66,
    rUpperY: 0.05,
    rUpperZ: -1.60,
    rLowerX: 0.72,
    rLowerY: -2.02,
    rLowerZ: 0,
    rHandX: 0.24,
    rHandY: -0.25,
    rHandZ: 0.12,
    fingers: [0.92, 0.05, 0.05, 0.05, 0.92],
    waterTapSide: true
  },
  "CERAMAH": {
    ...BASE_POSE,
    rUpperX: -0.12,
    rUpperY: 0.05,
    rUpperZ: 0.38,
    rLowerX: 2.51,
    rLowerY: -2.21,
    rLowerZ: 0,
    rHandX: -0.57,
    rHandY: -0.25,
    rHandZ: 0.10,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    lectureSweep: true
  },
  "NIAT": {
    ...BASE_POSE,
    rUpperX: 1.23,
    rUpperY: 0.05,
    rUpperZ: -1.22,
    rLowerX: 2.12,
    rLowerY: -1.85,
    rLowerZ: 0,
    rHandX: 1.03,
    rHandY: 0.98,
    rHandZ: 0.25,
    fingers: [0.05, 0.05, 0.85, 0.85, 0.00],
    chestPulse: false
  },
  "KALAU": {
    ...BASE_POSE,
    rUpperX: 0.59,
    rUpperY: 0.05,
    rUpperZ: -0.55,
    rLowerX: 2.40,
    rLowerY: -2.00,
    rLowerZ: 0,
    rHandX: 0.95,
    rHandY: 0.00,
    rHandZ: 0.15,
    lUpperX: 0.59,
    lUpperY: -0.05,
    lUpperZ: 0.55,
    lLowerX: 2.40,
    lLowerY: 2.00,
    lLowerZ: 0,
    lHandX: 0.95,
    lHandY: 0.00,
    lHandZ: -0.15,
    fingers: [0.65, 0.63, 0.15, 0.15, 0.15],
    lFingers: [0.65, 0.63, 0.15, 0.15, 0.15],
    ifBounce: true
  },
  "TIDAK": {
    ...BASE_POSE,
    rUpperX: 0.81,
    rUpperY: 0.05,
    rUpperZ: 0.05,
    rLowerX: 1.55,
    rLowerY: -1.45,
    rLowerZ: 0,
    rHandX: -0.25,
    rHandY: -0.20,
    rHandZ: 0.15,
    fingers: [0.85, 0.05, 0.85, 0.85, 0.85],
    noWave: true
  },
  "MUNGKIN": {
    ...BASE_POSE,
    rUpperX: 1.79,
    rUpperY: 0.05,
    rUpperZ: -0.35,
    rLowerX: 1.75,
    rLowerY: -1.55,
    rLowerZ: 0,
    rHandX: -0.10,
    rHandY: -0.25,
    rHandZ: 0.10,
    lUpperX: 1.79,
    lUpperY: -0.05,
    lUpperZ: 0.35,
    lLowerX: 1.75,
    lLowerY: 1.55,
    lLowerZ: 0,
    lHandX: -0.10,
    lHandY: 0.25,
    lHandZ: -0.10,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    lFingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    maybeBounce: true
  },
  "LEBIH": {
    ...BASE_POSE,
    rUpperX: 1.15,
    rUpperY: 0.05,
    rUpperZ: -0.32,
    rLowerX: 1.85,
    rLowerY: -1.55,
    rLowerZ: 0,
    rHandX: -1.25,
    rHandY: -0.15,
    rHandZ: 0.10,
    lUpperX: 0.92,
    lUpperY: -0.10,
    lUpperZ: -0.45,
    lLowerX: 1.90,
    lLowerY: 1.65,
    lLowerZ: 0,
    lHandX: -1.20,
    lHandY: 0.20,
    lHandZ: 0.00,
    fingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    lFingers: [0.05, 0.05, 0.05, 0.05, 0.05],
    moreLift: true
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
  TQ: "TERIMA KASIH",
  "THANK YOU": "TERIMA KASIH",
  MEKASIH: "TERIMA KASIH",
  LAZAT: "SEDAP",
  ENAK: "SEDAP",
  YUMMY: "SEDAP",
  SK: "SEKOLAH",
  MADRASAH: "SEKOLAH",
  KELAS: "SEKOLAH",
  SCHOOL: "SEKOLAH",
  MENUJU: "KE",
  "KE ARAH": "KE",
  HINGGA: "KE",
  TO: "KE",
  "AGAMA ISLAM": "ISLAM",
  MUSLIM: "ISLAM",
  MUSLIMAH: "ISLAM",
  HUKUMAN: "HUKUM",
  "UNDANG-UNDANG": "HUKUM",
  SYARIAH: "HUKUM",
  PERATURAN: "HUKUM",
  MAKANAN: "MAKAN",
  SUAP: "MAKAN",
  SARAPAN: "MAKAN",
  "MAKAN TENGAHARI": "MAKAN",
  "MAKAN MALAM": "MAKAN",
  BERPOLITIK: "POLITIK",
  PARTI: "POLITIK",
  KERAJAAN: "POLITIK",
  PARLIMEN: "POLITIK",
  EDAN: "GILA",
  "TERGILA-GILA": "GILA",
  "SAKIT OTAK": "GILA",
  "NEGERI MELAKA": "MELAKA",
  "BANDARAYA MELAKA": "MELAKA",
  MALACCA: "MELAKA",
  "NEGERI SELANGOR": "SELANGOR",
  "SHAH ALAM": "SELANGOR",
  "NEGERI PERAK": "PERAK",
  IPOH: "PERAK",
  "NEGERI KEDAH": "KEDAH",
  "ALOR SETAR": "KEDAH",
  "NEGERI SABAH": "SABAH",
  "KOTA KINABALU": "SABAH",
  "NEGERI PAHANG": "PAHANG",
  KUANTAN: "PAHANG",
  "NEGERI PERLIS": "PERLIS",
  KANGAR: "PERLIS",
  BERPUASA: "PUASA",
  SUNGKAI: "BUKA PUASA",
  BERBUKA: "BUKA PUASA",
  TERBUKA: "BUKA",
  BUKAK: "BUKA",
  BERCUTI: "CUTI",
  REHAT: "CUTI",
  OFF: "CUTI",
  FARDHU: "WAJIB",
  MESTI: "WAJIB",
  PERLU: "WAJIB",
  MASA: "WAKTU",
  JAM: "WAKTU",
  TEMPOH: "WAKTU",
  BUNYI: "SUARA",
  CAKAP: "SUARA",
  SEBUT: "SUARA",
  KATA: "SUARA",
  MINUM: "AIR",
  "AIR MINUM": "AIR",
  SYARAHAN: "CERAMAH",
  UCAPAN: "CERAMAH",
  KULIAH: "CERAMAH",
  TAZKIRAH: "CERAMAH",
  BERNIAT: "NIAT",
  JIKA: "KALAU",
  SEKIRANYA: "KALAU",
  BUKAN: "TIDAK",
  TAK: "TIDAK",
  BARANGKALI: "MUNGKIN",
  MUNGKINKAH: "MUNGKIN",
  BERTAMBAH: "LEBIH",
  TAMBAH: "LEBIH",
  LAGI: "LEBIH"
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

const RIGHT_SLIDER_DEFS = [
  { key: "rUpperX", label: "Bahu X (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "rUpperZ", label: "Bahu Z (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "elbowBend", label: "Siku Bend (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "rLowerY", label: "Lengan Bawah Y (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "rHandX", label: "Tapak X 360° (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "rHandZ", label: "Tapak Z 360° (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "palmYaw", label: "Telapak Yaw 360° (Kanan)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "fThumb", label: "Ibu Jari (Kanan)", min: 0, max: 1, step: 0.01 },
  { key: "fIndex", label: "Jari Telunjuk (Kanan)", min: 0, max: 1, step: 0.01 },
  { key: "fMiddle", label: "Jari Tengah (Kanan)", min: 0, max: 1, step: 0.01 },
  { key: "fRing", label: "Jari Manis (Kanan)", min: 0, max: 1, step: 0.01 },
  { key: "fLittle", label: "Jari Kelingking (Kanan)", min: 0, max: 1, step: 0.01 }
];

const LEFT_SLIDER_DEFS = [
  { key: "lUpperX", label: "Bahu X (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lUpperZ", label: "Bahu Z (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lElbowBend", label: "Siku Bend (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lLowerY", label: "Lengan Bawah Y (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lHandX", label: "Tapak X 360° (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lHandZ", label: "Tapak Z 360° (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lPalmYaw", label: "Telapak Yaw 360° (Kiri)", min: RAD_360_MIN, max: RAD_360_MAX, step: 0.01 },
  { key: "lfThumb", label: "Ibu Jari (Kiri)", min: 0, max: 1, step: 0.01 },
  { key: "lfIndex", label: "Jari Telunjuk (Kiri)", min: 0, max: 1, step: 0.01 },
  { key: "lfMiddle", label: "Jari Tengah (Kiri)", min: 0, max: 1, step: 0.01 },
  { key: "lfRing", label: "Jari Manis (Kiri)", min: 0, max: 1, step: 0.01 },
  { key: "lfLittle", label: "Jari Kelingking (Kiri)", min: 0, max: 1, step: 0.01 }
];

const ALL_SLIDER_DEFS = [...RIGHT_SLIDER_DEFS, ...LEFT_SLIDER_DEFS];
const SLIDER_KEYS = ALL_SLIDER_DEFS.map((d) => d.key);
const SLIDER_DEF_MAP = Object.fromEntries(ALL_SLIDER_DEFS.map((d) => [d.key, d]));

const RIGHT_FINGER_INDEX = {
  fThumb: 0,
  fIndex: 1,
  fMiddle: 2,
  fRing: 3,
  fLittle: 4
};

const LEFT_FINGER_INDEX = {
  lfThumb: 0,
  lfIndex: 1,
  lfMiddle: 2,
  lfRing: 3,
  lfLittle: 4
};

const sliders = {};
const valueLabels = {};

function syncSliderBounds() {
  ALL_SLIDER_DEFS.forEach((def) => {
    const el = document.getElementById(`s_${def.key}`);
    if (!el) return;
    el.min = String(def.min);
    el.max = String(def.max);
    el.step = String(def.step);
  });
}

function ensureDualHandAdjustUI() {
  if (!adjustPanel) return;

  const hasLeftControls = LEFT_SLIDER_DEFS.every((d) => Boolean(document.getElementById(`s_${d.key}`)));
  if (hasLeftControls) {
    syncSliderBounds();
    return;
  }

  const existingCustom = adjustPanel.querySelector('[data-dual-hand-tuner="true"]');
  if (existingCustom) existingCustom.remove();

  const wrapper = document.createElement("div");
  wrapper.setAttribute("data-dual-hand-tuner", "true");
  wrapper.style.marginTop = "12px";
  wrapper.style.paddingTop = "10px";
  wrapper.style.borderTop = "1px solid rgba(148, 163, 184, 0.25)";

  const buildGroup = (title, defs) => {
    const section = document.createElement("div");
    section.style.marginBottom = "12px";

    const heading = document.createElement("div");
    heading.textContent = title;
    heading.style.fontWeight = "700";
    heading.style.fontSize = "0.85rem";
    heading.style.marginBottom = "8px";
    heading.style.color = "#f8fafc";
    section.appendChild(heading);

    defs.forEach((def) => {
      if (document.getElementById(`s_${def.key}`)) return;

      const row = document.createElement("div");
      row.style.display = "grid";
      row.style.gridTemplateColumns = "1fr auto";
      row.style.alignItems = "center";
      row.style.gap = "6px";
      row.style.marginBottom = "8px";

      const label = document.createElement("label");
      label.htmlFor = `s_${def.key}`;
      label.textContent = def.label;
      label.style.fontSize = "0.78rem";
      label.style.color = "#cbd5e1";

      const valSpan = document.createElement("span");
      valSpan.id = `v_${def.key}`;
      valSpan.textContent = "0.00";
      valSpan.style.fontSize = "0.78rem";
      valSpan.style.fontVariantNumeric = "tabular-nums";
      valSpan.style.color = "#f8fafc";

      const input = document.createElement("input");
      input.type = "range";
      input.id = `s_${def.key}`;
      input.min = String(def.min);
      input.max = String(def.max);
      input.step = String(def.step);
      input.value = "0.00";
      input.style.gridColumn = "1 / -1";
      input.style.width = "100%";

      row.appendChild(label);
      row.appendChild(valSpan);
      row.appendChild(input);
      section.appendChild(row);
    });

    return section;
  };

  wrapper.appendChild(buildGroup("Tala Sudut (Tangan Kanan)", RIGHT_SLIDER_DEFS));
  wrapper.appendChild(buildGroup("Tala Sudut (Tangan Kiri)", LEFT_SLIDER_DEFS));

  const actionRow = adjustPanel.querySelector(".adjust-actions, .panel-actions, .btn-row");
  if (actionRow && actionRow.parentElement === adjustPanel) {
    adjustPanel.insertBefore(wrapper, actionRow);
  } else {
    adjustPanel.appendChild(wrapper);
  }

  syncSliderBounds();
}

ensureDualHandAdjustUI();

SLIDER_KEYS.forEach((k) => {
  sliders[k] = document.getElementById(`s_${k}`);
  valueLabels[k] = document.getElementById(`v_${k}`);
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 100);
const lookTarget = new THREE.Vector3(0, 1.04, 0);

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

  if (vrm) {
    vrm.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(vrm.scene);
    if (!box.isEmpty()) {
      const modelHeight = Math.max(0.5, box.max.y - box.min.y);

      const topY = box.min.y + modelHeight * 1.035;
      const bottomY = box.min.y + modelHeight * 0.49;
      const spanHeight = Math.max(0.5, topY - bottomY);
      const midY = (topY + bottomY) * 0.5;

      const signReachWidth = modelHeight * 0.88;

      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const halfTanV = Math.tan(fovRad / 2);
      const halfTanH = halfTanV * aspect;

      const distByHeight = (spanHeight / 2) / halfTanV;
      const distByWidth = (signReachWidth / 2) / Math.max(halfTanH, 0.25);
      const dist = Math.max(distByHeight, distByWidth, 1.3);

      lookTarget.set(0, midY, 0);
      camera.position.set(0, midY, dist);
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      return;
    }
  }

  lookTarget.set(0, 1.04, 0);
  camera.position.set(0, 1.04, 1.65);
  camera.lookAt(lookTarget);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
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
  if (key in RIGHT_FINGER_INDEX) {
    const idx = RIGHT_FINGER_INDEX[key];
    return Number(pose.fingers?.[idx] ?? 0.3);
  }
  if (key in LEFT_FINGER_INDEX) {
    const idx = LEFT_FINGER_INDEX[key];
    return Number(pose.lFingers?.[idx] ?? 0.3);
  }
  if (key === "elbowBend") return Number(pose.rLowerX ?? 0);
  if (key === "palmYaw") return Number(pose.rHandY ?? 0);
  if (key === "lElbowBend") return Number(pose.lLowerX ?? 0.25);
  if (key === "lPalmYaw") return Number(pose.lHandY ?? 0);
  return Number(pose[key] ?? 0);
}

function setPoseFromSlider(key, num) {
  if (key in RIGHT_FINGER_INDEX) {
    const idx = RIGHT_FINGER_INDEX[key];
    if (!Array.isArray(activePose.fingers)) activePose.fingers = [0.3, 0.3, 0.3, 0.3, 0.3];
    activePose.fingers[idx] = num;
    return;
  }
  if (key in LEFT_FINGER_INDEX) {
    const idx = LEFT_FINGER_INDEX[key];
    if (!Array.isArray(activePose.lFingers)) activePose.lFingers = [0.3, 0.3, 0.3, 0.3, 0.3];
    activePose.lFingers[idx] = num;
    return;
  }
  if (key === "elbowBend") activePose.rLowerX = num;
  else if (key === "palmYaw") activePose.rHandY = num;
  else if (key === "lElbowBend") activePose.lLowerX = num;
  else if (key === "lPalmYaw") activePose.lHandY = num;
  else activePose[key] = num;
}

function syncSlidersFromPose(pose) {
  syncSliderBounds();
  SLIDER_KEYS.forEach((k) => {
    const def = SLIDER_DEF_MAP[k];
    const val = getSliderValue(pose, k);
    const clamped = def ? THREE.MathUtils.clamp(val, def.min, def.max) : val;
    if (sliders[k]) sliders[k].value = clamped.toFixed(2);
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
  idleTimer = setTimeout(() => setIdlePose(), IDLE_DELAY_MS);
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
  if (SEARCH_ALIASES[q] && POSES[SEARCH_ALIASES[q]]) return SEARCH_ALIASES[q];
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

searchInput.addEventListener("focus", () => renderSearchResults(searchInput.value));
searchInput.addEventListener("click", () => renderSearchResults(searchInput.value));
searchInput.addEventListener("input", () => {
  const val = searchInput.value;
  renderSearchResults(val);
  const exactKey = resolveSignFromQuery(val);
  if (exactKey) selectSign(exactKey);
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
  if (!e.target.closest(".search-wrap")) hideSearchResults();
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
  ensureDualHandAdjustUI();
  adjustPanel.classList.toggle("hidden");
  if (!adjustPanel.classList.contains("hidden")) {
    clearIdleTimer();
    syncSlidersFromPose(activePose);
  } else if (activeSign !== "TIADA") {
    scheduleIdleReturn();
  }
});

resetPoseBtn.addEventListener("click", () => {
  if (activeSign === "TIADA") setIdlePose();
  else {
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

function applyFingerCurl(prox, mid, dist, curl, dt) {
  const target = curl * 1.15;
  if (prox) prox.rotation.z = damp(prox.rotation.z, target, 14, dt);
  if (mid) mid.rotation.z = damp(mid.rotation.z, target * 0.9, 14, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, target * 0.75, 14, dt);
}

function applyLeftFingerCurl(prox, mid, dist, curl, dt) {
  const target = -curl * 1.15;
  if (prox) prox.rotation.z = damp(prox.rotation.z, target, 14, dt);
  if (mid) mid.rotation.z = damp(mid.rotation.z, target * 0.9, 14, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, target * 0.75, 14, dt);
}

function applyThumbCurl(prox, dist, curl, dt) {
  if (prox) prox.rotation.y = damp(prox.rotation.y, -curl * 0.65, 14, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, curl * 0.7, 14, dt);
}

function applyLeftThumbCurl(prox, dist, curl, dt) {
  if (prox) prox.rotation.y = damp(prox.rotation.y, curl * 0.65, 14, dt);
  if (dist) dist.rotation.z = damp(dist.rotation.z, -curl * 0.7, 14, dt);
}

function updateMouthExpression(vrm, dt) {
  const targetAmount = activePose.mouthOpen ? 0.75 : 0;
  currentMouthOpenAmount = damp(currentMouthOpenAmount, targetAmount, 12, dt);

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

  const waveOffset = activePose.wave ? Math.sin(elapsed * 8) * 0.25 : 0;
  const pulseOffset = activePose.chestPulse ? Math.sin(elapsed * 4.5) * 0.06 : 0;

  const chinRubWave = activePose.chinRub ? Math.sin(elapsed * 7.5) : 0;
  const chinRubUpperX = activePose.chinRub ? chinRubWave * 0.09 : 0;
  const chinRubHandZ = activePose.chinRub ? chinRubWave * 0.14 : 0;

  const noseWaveOffset = activePose.noseWave ? Math.sin(elapsed * 7) * 0.12 : 0;

  const lipPointWave = activePose.lipPoint ? Math.sin(elapsed * 6.5) : 0;
  const lipPointUpperX = activePose.lipPoint ? lipPointWave * 0.05 : 0;
  const lipPointHandY = activePose.lipPoint ? lipPointWave * 0.08 : 0;

  const toothPointWave = activePose.toothPoint ? Math.sin(elapsed * 6.5) : 0;
  const toothPointUpperX = activePose.toothPoint ? toothPointWave * 0.05 : 0;
  const toothPointHandY = activePose.toothPoint ? toothPointWave * 0.08 : 0;

  const todayDownWave = activePose.todayDown ? (Math.sin(elapsed * 6.5) + 1) * 0.5 : 0;
  const todayDownOffset = activePose.todayDown ? -todayDownWave * 0.18 : 0;

  const blueShakeYaw = activePose.blueShake ? Math.sin(elapsed * 11) * 0.18 : 0;
  const blueShakeRoll = activePose.blueShake ? Math.sin(elapsed * 11) * 0.10 : 0;
  const yellowShakePitch = activePose.yellowShake ? Math.sin(elapsed * 8.5) * 0.24 : 0;
  const greenShakeYaw = activePose.greenShake ? Math.sin(elapsed * 10.5) * 0.18 : 0;
  const greenShakeRoll = activePose.greenShake ? Math.sin(elapsed * 10.5) * 0.10 : 0;

  const fastingPull = activePose.fastingSlide ? (Math.sin(elapsed * 3.2) + 1) * 0.5 : 0;
  const fastingUpperZ = activePose.fastingSlide ? fastingPull * 0.65 : 0;

  const breakFastRise = activePose.breakFastMove ? (Math.sin(elapsed * 2.6) + 1) * 0.5 : 0;
  const breakFastUpperX = activePose.breakFastMove ? THREE.MathUtils.lerp(0.85, 0, breakFastRise) : 0;

  const thankYouProg = activePose.thankYouMove ? (Math.sin(elapsed * 2.6) + 1) * 0.5 : 0;
  const thankYouUpperX = activePose.thankYouMove ? THREE.MathUtils.lerp(-0.08, 0.60, thankYouProg) : 0;
  const thankYouLowerX = activePose.thankYouMove ? THREE.MathUtils.lerp(0.04, -0.06, thankYouProg) : 0;

  const tastyProg = activePose.tastySweep ? (Math.sin(elapsed * 3.0) + 1) * 0.5 : 0;
  const tastyUpperZ = activePose.tastySweep ? THREE.MathUtils.lerp(0.0, 0.34, tastyProg) : 0;
  const tastyHandY = activePose.tastySweep ? THREE.MathUtils.lerp(0.0, -0.45, tastyProg) : 0;

  const schoolWave = activePose.schoolSlide ? Math.sin(elapsed * 4.6) : 0;
  const schoolUpperZ = activePose.schoolSlide ? schoolWave * 0.24 : 0;
  const schoolHandY = activePose.schoolSlide ? schoolWave * 0.22 : 0;

  const keProg = activePose.keSweep ? (Math.sin(elapsed * 3.4) + 1) * 0.5 : 0;
  const keUpperZ = activePose.keSweep ? THREE.MathUtils.lerp(-0.18, 0.14, keProg) : 0;
  const keLowerY = activePose.keSweep ? THREE.MathUtils.lerp(-0.10, 0.08, keProg) : 0;

  const islamWave = activePose.islamCrescent ? Math.sin(elapsed * 3.6) : 0;
  const islamHandZ = activePose.islamCrescent ? islamWave * 0.10 : 0;
  const islamUpperZ = activePose.islamCrescent ? islamWave * 0.05 : 0;

  const lawProg = activePose.lawArc ? (Math.sin(elapsed * 2.8) + 1) * 0.5 : 0;
  const lawLUpperX = activePose.lawArc ? THREE.MathUtils.lerp(0.0, 0.04, lawProg) : 0;
  const lawLUpperZ = activePose.lawArc ? THREE.MathUtils.lerp(0.0, -0.06, lawProg) : 0;
  const lawLHandZ = 0;

  const eatProg = activePose.eatMove ? (Math.sin(elapsed * 3.6) + 1) * 0.5 : 0;
  const eatUpperXOffset = activePose.eatMove ? THREE.MathUtils.lerp(0.16, -0.14, eatProg) : 0;
  const eatLowerXOffset = activePose.eatMove ? THREE.MathUtils.lerp(-0.14, 0.16, eatProg) : 0;

  const politicsUpperX = activePose.politicsCircle ? Math.sin(elapsed * 4.5) * 0.08 : 0;
  const politicsUpperZ = activePose.politicsCircle ? Math.cos(elapsed * 4.5) * 0.08 : 0;
  const crazyUpperX = activePose.crazyCircle ? Math.sin(elapsed * 5.2) * 0.09 : 0;
  const crazyUpperZ = activePose.crazyCircle ? Math.cos(elapsed * 5.2) * 0.09 : 0;

  const melakaProg = activePose.melakaWave ? Math.sin(elapsed * 6.5) : 0;
  const melakaUpperX = activePose.melakaWave ? melakaProg * 0.07 : 0;
  const melakaHandZ = activePose.melakaWave ? melakaProg * 0.12 : 0;

  const selangorProg = activePose.selangorTap ? (Math.sin(elapsed * 5.8) + 1) * 0.5 : 0;
  const selangorUpperX = activePose.selangorTap ? THREE.MathUtils.lerp(-0.08, 0.08, selangorProg) : 0;
  const selangorLowerX = activePose.selangorTap ? THREE.MathUtils.lerp(-0.06, 0.06, selangorProg) : 0;

  const perakProg = activePose.perakTap ? (Math.sin(elapsed * 5.5) + 1) * 0.5 : 0;
  const perakUpperX = activePose.perakTap ? THREE.MathUtils.lerp(0.08, -0.07, perakProg) : 0;
  const perakLowerX = activePose.perakTap ? THREE.MathUtils.lerp(-0.06, 0.08, perakProg) : 0;

  const kedahProg = activePose.kedahSweep ? (Math.sin(elapsed * 5.0) + 1) * 0.5 : 0;
  const kedahUpperZ = activePose.kedahSweep ? THREE.MathUtils.lerp(0.04, -0.05, kedahProg) : 0;
  const kedahHandY = activePose.kedahSweep ? THREE.MathUtils.lerp(-0.05, 0.06, kedahProg) : 0;

  const sabahProg = activePose.sabahMove ? (Math.sin(elapsed * 3.8) + 1) * 0.5 : 0;
  const sabahUpperZ = activePose.sabahMove ? THREE.MathUtils.lerp(-0.46, 0.45, sabahProg) : 0;

  const pahangProg = activePose.pahangSweep ? (Math.sin(elapsed * 3.4) + 1) * 0.5 : 0;
  const pahangUpperX = activePose.pahangSweep ? THREE.MathUtils.lerp(-0.12, 0.24, pahangProg) : 0;
  const pahangUpperZ = activePose.pahangSweep ? THREE.MathUtils.lerp(0.0, 0.16, pahangProg) : 0;
  const pahangLowerX = activePose.pahangSweep ? THREE.MathUtils.lerp(0.08, -0.24, pahangProg) : 0;

  const perlisProg = activePose.perlisArc ? (Math.sin(elapsed * 2.6) + 1) * 0.5 : 0;
  const perlisHandXOffset = activePose.perlisArc ? THREE.MathUtils.lerp(0.0, 2.25, perlisProg) : 0;

  const ifUpDownOffset = activePose.ifBounce ? Math.sin(elapsed * 4.5) * 0.35 : 0;

  const noSideWave = activePose.noWave ? Math.sin(elapsed * 6.0) : 0;
  const noUpperZOffset = activePose.noWave ? noSideWave * 0.11 : 0;
  const noLowerYOffset = activePose.noWave ? noSideWave * 0.10 : 0;

  const maybeRightWave = activePose.maybeBounce ? Math.sin(elapsed * 5.2) : 0;
  const maybeLeftWave = activePose.maybeBounce ? Math.sin(elapsed * 5.2 + Math.PI) : 0;
  const maybeRightLowerX = activePose.maybeBounce ? maybeRightWave * 0.22 : 0;
  const maybeLeftLowerX = activePose.maybeBounce ? maybeLeftWave * 0.22 : 0;

  const moreProg = activePose.moreLift ? (Math.sin(elapsed * 3.8) + 1) * 0.5 : 0;
  const moreUpperXOffset = activePose.moreLift ? THREE.MathUtils.lerp(0.24, -0.34, moreProg) : 0;
  const moreLowerXOffset = activePose.moreLift ? THREE.MathUtils.lerp(0.16, -0.22, moreProg) : 0;

  const openProg = activePose.openSweep ? (Math.sin(elapsed * 3.4) + 1) * 0.5 : 0;
  const openUpperZDelta = activePose.openSweep ? THREE.MathUtils.lerp(-0.20, 0.21, openProg) : 0;

  const holidayWave = activePose.holidayWave ? Math.sin(elapsed * 3.8) * 0.08 : 0;

  const mustProg = activePose.mustPress ? (Math.sin(elapsed * 3.2) + 1) * 0.5 : 0;
  const mustUpperXOffset = activePose.mustPress ? THREE.MathUtils.lerp(-0.95, 0.0, mustProg) : 0;
  const mustLowerXOffset = activePose.mustPress ? THREE.MathUtils.lerp(-0.18, 0.0, mustProg) : 0;

  const timeTapProg = activePose.timeWatchTap ? (Math.sin(elapsed * 6.8) + 1) * 0.5 : 0;
  const timeHandXOffset = activePose.timeWatchTap ? THREE.MathUtils.lerp(-0.12, 0.14, timeTapProg) : 0;
  const timeLowerXOffset = activePose.timeWatchTap ? THREE.MathUtils.lerp(-0.08, 0.08, timeTapProg) : 0;

  const voiceProg = activePose.voiceArc ? (Math.sin(elapsed * 3.6) + 1) * 0.5 : 0;
  const voiceUpperZOffset = activePose.voiceArc ? THREE.MathUtils.lerp(0.18, -0.22, voiceProg) : 0;
  const voiceLowerXOffset = activePose.voiceArc ? THREE.MathUtils.lerp(0.14, -0.28, voiceProg) : 0;
  const voiceHandYOffset = activePose.voiceArc ? THREE.MathUtils.lerp(0.16, -0.18, voiceProg) : 0;

  const waterProg = activePose.waterTapSide ? (Math.sin(elapsed * 5.2) + 1) * 0.5 : 0;
  const waterUpperZOffset = activePose.waterTapSide ? THREE.MathUtils.lerp(-0.16, 0.10, waterProg) : 0;
  const waterLowerYOffset = activePose.waterTapSide ? THREE.MathUtils.lerp(-0.14, 0.12, waterProg) : 0;
  const waterHandYOffset = activePose.waterTapSide ? THREE.MathUtils.lerp(-0.12, 0.12, waterProg) : 0;

  const lectureProg = activePose.lectureSweep ? (Math.sin(elapsed * 3.2) + 1) * 0.5 : 0;
  const lectureUpperXOffset = activePose.lectureSweep ? THREE.MathUtils.lerp(-0.11, 0.12, lectureProg) : 0;

  bones.rUpperArm.rotation.x = damp(
    bones.rUpperArm.rotation.x,
    (activePose.rUpperX ?? 0) + pulseOffset + chinRubUpperX + lipPointUpperX + toothPointUpperX + todayDownOffset + breakFastUpperX + thankYouUpperX + eatUpperXOffset + politicsUpperX + crazyUpperX + melakaUpperX + selangorUpperX + perakUpperX + pahangUpperX + ifUpDownOffset + moreUpperXOffset + mustUpperXOffset + lectureUpperXOffset,
    10,
    dt
  );
  bones.rUpperArm.rotation.y = damp(bones.rUpperArm.rotation.y, activePose.rUpperY ?? 0, 10, dt);
  bones.rUpperArm.rotation.z = damp(
    bones.rUpperArm.rotation.z,
    (activePose.rUpperZ ?? 0) + fastingUpperZ + tastyUpperZ + schoolUpperZ + keUpperZ + islamUpperZ + politicsUpperZ + crazyUpperZ + kedahUpperZ + sabahUpperZ + pahangUpperZ + noUpperZOffset + openUpperZDelta + holidayWave + voiceUpperZOffset + waterUpperZOffset,
    10,
    dt
  );

  if (bones.rLowerArm) {
    bones.rLowerArm.rotation.x = damp(
      bones.rLowerArm.rotation.x,
      (activePose.rLowerX ?? 0) + pulseOffset * 1.1 + thankYouLowerX + eatLowerXOffset + selangorLowerX + perakLowerX + pahangLowerX + maybeRightLowerX + moreLowerXOffset + mustLowerXOffset + timeLowerXOffset + voiceLowerXOffset,
      10,
      dt
    );
    bones.rLowerArm.rotation.y = damp(
      bones.rLowerArm.rotation.y,
      (activePose.rLowerY ?? 0) + keLowerY + noLowerYOffset + waterLowerYOffset,
      10,
      dt
    );
    bones.rLowerArm.rotation.z = damp(bones.rLowerArm.rotation.z, activePose.rLowerZ ?? 0, 10, dt);
  }

  if (bones.rHand) {
    bones.rHand.rotation.x = damp(
      bones.rHand.rotation.x,
      (activePose.rHandX ?? 0) + perlisHandXOffset + yellowShakePitch + timeHandXOffset,
      12,
      dt
    );
    bones.rHand.rotation.y = damp(
      bones.rHand.rotation.y,
      (activePose.rHandY ?? 0) + tastyHandY + schoolHandY + noseWaveOffset + lipPointHandY + toothPointHandY + kedahHandY + blueShakeYaw + greenShakeYaw + voiceHandYOffset + waterHandYOffset,
      12,
      dt
    );
    bones.rHand.rotation.z = damp(
      bones.rHand.rotation.z,
      (activePose.rHandZ ?? 0) + waveOffset + chinRubHandZ + islamHandZ + melakaHandZ + blueShakeRoll + greenShakeRoll,
      12,
      dt
    );
  }

  if (bones.lUpperArm) {
    bones.lUpperArm.rotation.x = damp(
      bones.lUpperArm.rotation.x,
      (activePose.lUpperX ?? 0.05) + pahangUpperX + todayDownOffset + ifUpDownOffset + lawLUpperX,
      10,
      dt
    );
    bones.lUpperArm.rotation.y = damp(bones.lUpperArm.rotation.y, activePose.lUpperY ?? 0, 10, dt);
    bones.lUpperArm.rotation.z = damp(
      bones.lUpperArm.rotation.z,
      (activePose.lUpperZ ?? -1.32) + schoolUpperZ - pahangUpperZ - openUpperZDelta - holidayWave + lawLUpperZ,
      10,
      dt
    );
  }
  if (bones.lLowerArm) {
    bones.lLowerArm.rotation.x = damp(
      bones.lLowerArm.rotation.x,
      (activePose.lLowerX ?? 0.25) + pahangLowerX + maybeLeftLowerX,
      10,
      dt
    );
    bones.lLowerArm.rotation.y = damp(bones.lLowerArm.rotation.y, activePose.lLowerY ?? 0, 10, dt);
    bones.lLowerArm.rotation.z = damp(bones.lLowerArm.rotation.z, activePose.lLowerZ ?? 0, 10, dt);
  }
  if (bones.lHand) {
    bones.lHand.rotation.x = damp(bones.lHand.rotation.x, activePose.lHandX ?? 0.1, 12, dt);
    bones.lHand.rotation.y = damp(bones.lHand.rotation.y, (activePose.lHandY ?? 0) - schoolHandY, 12, dt);
    bones.lHand.rotation.z = damp(bones.lHand.rotation.z, (activePose.lHandZ ?? 0) + lawLHandZ, 12, dt);
  }

  const melakaFingerCurl = activePose.melakaWave
    ? ((Math.sin(elapsed * 6.5) + 1) * 0.5) * 0.47
    : 0;

  const baseCurl = activePose.breakFastMove ? THREE.MathUtils.lerp(0.85, 0.05, breakFastRise) : null;
  const [rawThumb, rawIndex, rawMiddle, rawRing, rawLittle] = baseCurl !== null
    ? [baseCurl, baseCurl, baseCurl, baseCurl, baseCurl]
    : activePose.fingers;

  const tastyThumbCurl = activePose.tastySweep ? THREE.MathUtils.lerp(0.85, 0.05, tastyProg) : 0;
  const tastyIndexCurl = activePose.tastySweep ? THREE.MathUtils.lerp(0.05, 0.90, tastyProg) : 0;

  const fThumb = activePose.tastySweep ? tastyThumbCurl : rawThumb;
  const fIndex = activePose.tastySweep ? tastyIndexCurl : THREE.MathUtils.clamp(rawIndex + melakaFingerCurl, 0, 1);
  const fMiddle = THREE.MathUtils.clamp(rawMiddle + melakaFingerCurl, 0, 1);
  const fRing = THREE.MathUtils.clamp(rawRing + melakaFingerCurl, 0, 1);
  const fLittle = THREE.MathUtils.clamp(rawLittle + melakaFingerCurl, 0, 1);

  applyThumbCurl(bones.rThumbProximal, bones.rThumbDistal, fThumb, dt);
  applyFingerCurl(bones.rIndexProximal, bones.rIndexIntermediate, bones.rIndexDistal, fIndex, dt);
  applyFingerCurl(bones.rMiddleProximal, bones.rMiddleIntermediate, bones.rMiddleDistal, fMiddle, dt);
  applyFingerCurl(bones.rRingProximal, bones.rRingIntermediate, bones.rRingDistal, fRing, dt);
  applyFingerCurl(bones.rLittleProximal, bones.rLittleIntermediate, bones.rLittleDistal, fLittle, dt);

  const [lfThumb, lfIndex, lfMiddle, lfRing, lfLittle] = activePose.lFingers || [0.3, 0.3, 0.3, 0.3, 0.3];
  applyLeftThumbCurl(bones.lThumbProximal, bones.lThumbDistal, lfThumb, dt);
  applyLeftFingerCurl(bones.lIndexProximal, bones.lIndexIntermediate, bones.lIndexDistal, lfIndex, dt);
  applyLeftFingerCurl(bones.lMiddleProximal, bones.lMiddleIntermediate, bones.lMiddleDistal, lfMiddle, dt);
  applyLeftFingerCurl(bones.lRingProximal, bones.lRingIntermediate, bones.lRingDistal, lfRing, dt);
  applyLeftFingerCurl(bones.lLittleProximal, bones.lLittleIntermediate, bones.lLittleDistal, lfLittle, dt);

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

    if (VRMUtils.rotateVRM0) VRMUtils.rotateVRM0(vrm);

    vrm.scene.traverse((obj) => {
      if (obj.isMesh) obj.frustumCulled = false;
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

window.addEventListener("resize", () => applyCameraFit(currentVrm));

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;
let restartTimer = null;
let recSessionId = 0;
let consecutiveEmptyEnds = 0;
let lastFinalText = "";
let lastFinalAt = 0;

const VOICE_PHRASES = [
  { sign: "TERIMA KASIH", terms: ["TERIMA KASIH", "MEKASIH", "THANK YOU"] },
  { sign: "BUKA PUASA", terms: ["BUKA PUASA", "SUNGKAI", "BERBUKA"] },
  { sign: "HARI INI", terms: ["HARI INI"] },
  { sign: "SEKOLAH", terms: ["SEKOLAH", "KELAS", "MADRASAH"] },
  { sign: "KE", terms: ["MENUJU", "KE ARAH", "HINGGA", "KE"] },
  { sign: "ISLAM", terms: ["ISLAM", "MUSLIM", "MUSLIMAH"] },
  { sign: "HUKUM", terms: ["HUKUM", "HUKUMAN", "UNDANG-UNDANG", "SYARIAH", "PERATURAN"] },
  { sign: "SEDAP", terms: ["SEDAP", "LAZAT", "ENAK", "YUMMY"] },
  { sign: "SAYA", terms: ["SAYA"] },
  { sign: "AWAK", terms: ["AWAK", "ANDA"] },
  { sign: "DIA", terms: ["DIA"] },
  { sign: "BAPA", terms: ["BAPA", "AYAH"] },
  { sign: "IBU", terms: ["IBU", "MAK"] },
  { sign: "PEREMPUAN", terms: ["PEREMPUAN", "WANITA"] },
  { sign: "AGONG", terms: ["AGONG"] },
  { sign: "BUSUK", terms: ["BUSUK", "BAU"] },
  { sign: "BIBIR", terms: ["BIBIR"] },
  { sign: "BUKA", terms: ["BUKA", "TERBUKA"] },
  { sign: "MAKAN", terms: ["MAKAN", "MAKANAN", "SUAP", "SARAPAN"] },
  { sign: "POLITIK", terms: ["POLITIK", "BERPOLITIK", "PARTI", "KERAJAAN", "PARLIMEN"] },
  { sign: "GILA", terms: ["GILA", "EDAN", "TERGILA-GILA", "SAKIT OTAK"] },
  { sign: "MELAKA", terms: ["MELAKA", "MALACCA"] },
  { sign: "SELANGOR", terms: ["SELANGOR", "SHAH ALAM"] },
  { sign: "PERAK", terms: ["PERAK", "IPOH"] },
  { sign: "KEDAH", terms: ["KEDAH", "ALOR SETAR"] },
  { sign: "SABAH", terms: ["SABAH", "KOTA KINABALU"] },
  { sign: "PAHANG", terms: ["PAHANG", "KUANTAN"] },
  { sign: "PERLIS", terms: ["PERLIS", "KANGAR"] },
  { sign: "CUTI", terms: ["CUTI", "BERCUTI", "REHAT"] },
  { sign: "WAJIB", terms: ["WAJIB", "FARDHU", "MESTI", "PERLU"] },
  { sign: "WAKTU", terms: ["WAKTU", "MASA", "JAM", "TEMPOH"] },
  { sign: "SUARA", terms: ["SUARA", "BUNYI", "CAKAP", "SEBUT", "KATA"] },
  { sign: "AIR", terms: ["AIR", "MINUM"] },
  { sign: "CERAMAH", terms: ["CERAMAH", "SYARAHAN", "UCAPAN", "KULIAH", "TAZKIRAH"] },
  { sign: "PUASA", terms: ["PUASA"] },
  { sign: "NIAT", terms: ["NIAT", "BERNIAT"] },
  { sign: "KALAU", terms: ["KALAU", "JIKA", "SEKIRANYA"] },
  { sign: "TIDAK", terms: ["TIDAK", "BUKAN", "TAK"] },
  { sign: "MUNGKIN", terms: ["MUNGKIN", "BARANGKALI", "MUNGKINKAH"] },
  { sign: "LEBIH", terms: ["LEBIH", "BERTAMBAH", "TAMBAH", "LAGI"] },
  { sign: "DADA", terms: ["DADA"] },
  { sign: "GIGI", terms: ["GIGI"] },
  { sign: "HIDUNG", terms: ["HIDUNG"] },
  { sign: "BIRU", terms: ["BIRU"] },
  { sign: "KUNING", terms: ["KUNING"] },
  { sign: "HIJAU", terms: ["HIJAU"] },
  { sign: "MERDEKA", terms: ["MERDEKA"] }
];

function normalizeTranscript(raw) {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchVoiceSign(transcript) {
  const exact = resolveSignFromQuery(transcript);
  if (exact) return exact;

  for (const entry of VOICE_PHRASES) {
    for (const term of entry.terms) {
      if (term === "KE") {
        if (/\bKE\b/.test(transcript)) return entry.sign;
      } else if (transcript.includes(term)) {
        return entry.sign;
      }
    }
  }

  const numMatch = transcript.match(/\b(10|[1-9])\b/);
  if (numMatch && POSES[numMatch[1]]) return numMatch[1];

  return null;
}

function stopRecognitionSafely() {
  recSessionId += 1;
  consecutiveEmptyEnds = 0;
  if (restartTimer) {
    clearTimeout(restartTimer);
    restartTimer = null;
  }
  const current = recognition;
  recognition = null;
  if (current) {
    current.onstart = null;
    current.onresult = null;
    current.onerror = null;
    current.onend = null;
    try { current.stop(); } catch {}
  }
}

function startRecognitionSession(sessionId) {
  if (!isListening || sessionId !== recSessionId || !SpeechRecognition) return;

  const rec = new SpeechRecognition();
  recognition = rec;
  rec.lang = "ms-MY";
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let sessionHadResult = false;

  rec.onstart = () => {
    if (sessionId !== recSessionId) return;
    setStatus(`Mic aktif (sesi #${sessionId}) — sebut isyarat...`);
  };

  rec.onresult = (event) => {
    if (sessionId !== recSessionId) return;
    sessionHadResult = true;
    consecutiveEmptyEnds = 0;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const transcript = normalizeTranscript(res[0]?.transcript || "");
      if (!transcript) continue;

      if (searchInput) searchInput.value = transcript;
      if (clearSearchBtn) clearSearchBtn.classList.remove("hidden");

      const matched = matchVoiceSign(transcript);
      const now = Date.now();

      if (matched) {
        const isDuplicateFinal = res.isFinal && transcript === lastFinalText && now - lastFinalAt < 900;
        if (!isDuplicateFinal) {
          selectSign(matched);
          if (res.isFinal) {
            lastFinalText = transcript;
            lastFinalAt = now;
          }
        }
        setStatus(`Didengar: "${transcript}" → ${matched}`);
      } else if (res.isFinal) {
        lastFinalText = transcript;
        lastFinalAt = now;
        setStatus(`Didengar: "${transcript}" (tiada isyarat padan)`);
      }
    }
  };

  rec.onerror = (event) => {
    if (sessionId !== recSessionId) return;
    const err = event?.error || "unknown";
    console.warn(`[Voice #${sessionId} error]`, err);

    if (err === "not-allowed" || err === "service-not-allowed") {
      isListening = false;
      stopRecognitionSafely();
      voiceBtn.classList.remove("listening");
      voiceBtn.textContent = "Mula Dengar Suara";
      setStatus("Akses mikrofon disekat — semak kebenaran browser.");
    } else if (err === "no-speech") {
      setStatus("Tiada suara dikesan — menyambung semula...");
    } else {
      setStatus(`Ralat suara (${err}) — reset sesi...`);
    }
  };

  rec.onend = () => {
    if (sessionId !== recSessionId) return;
    if (!isListening) {
      setIdlePose();
      setStatus("Mikrofon dihentikan.");
      return;
    }

    if (!sessionHadResult) consecutiveEmptyEnds += 1;

    const delay = Math.min(2200, 350 + consecutiveEmptyEnds * 450);
    console.info(`[Voice #${sessionId} end] hadResult=${sessionHadResult}, retryIn=${delay}ms`);

    restartTimer = setTimeout(() => {
      if (!isListening || sessionId !== recSessionId) return;
      recSessionId += 1;
      startRecognitionSession(recSessionId);
    }, delay);
  };

  try {
    rec.start();
  } catch (err) {
    console.warn(`[Voice #${sessionId} start failed]`, err);
    setStatus("Mic sangkut — klik Berhenti lalu Mula semula.");
  }
}

voiceBtn.addEventListener("click", () => {
  if (!SpeechRecognition) {
    setStatus("Browser tidak sokong suara.");
    return;
  }

  isListening = !isListening;
  voiceBtn.classList.toggle("listening", isListening);
  voiceBtn.textContent = isListening ? "Berhenti Dengar Suara" : "Mula Dengar Suara";

  if (isListening) {
    lastFinalText = "";
    lastFinalAt = 0;
    stopRecognitionSafely();
    isListening = true;
    recSessionId += 1;
    startRecognitionSession(recSessionId);
  } else {
    stopRecognitionSafely();
    setIdlePose();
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
