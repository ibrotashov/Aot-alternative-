import * as THREE from 'three';

export const OUTFITS = Object.freeze({
  school: {
    id: 'school',
    label: 'Школьная форма',
    torso: 0x2a3246,
    accent: 0x4f6494,
    pants: 0x1b202d,
    sock: 0xdbe2ee,
    shoe: 0x2b1d17,
    sole: 0x121316,
    trim: 0xe879a9,
    shoeStyle: 'loafer',
    showLapels: true,
    showPocket: true,
    showStripe: false,
    showCuffs: true,
    showBelt: true,
    showAuraTrim: false,
  },
  casual: {
    id: 'casual',
    label: 'Повседневная',
    torso: 0xe7ebf2,
    accent: 0x3b4863,
    pants: 0x2a364d,
    sock: 0xf4f6fa,
    shoe: 0x394b6b,
    sole: 0xf4f6fa,
    trim: 0xe879a9,
    shoeStyle: 'sneaker',
    showLapels: false,
    showPocket: true,
    showStripe: false,
    showCuffs: true,
    showBelt: true,
    showAuraTrim: false,
  },
  sport: {
    id: 'sport',
    label: 'Спортивный костюм',
    torso: 0x1a1f2b,
    accent: 0x27b58d,
    pants: 0x141822,
    sock: 0xffffff,
    shoe: 0xe879a9,
    sole: 0xdbe2ee,
    trim: 0x48e5b8,
    shoeStyle: 'runner',
    showLapels: false,
    showPocket: false,
    showStripe: true,
    showCuffs: true,
    showBelt: false,
    showAuraTrim: false,
  },
  psychic: {
    id: 'psychic',
    label: 'Экстрасенс',
    torso: 0x3b1a38,
    accent: 0xa855f7,
    pants: 0x161224,
    sock: 0x7ef9c8,
    shoe: 0x24193b,
    sole: 0x7ef9c8,
    trim: 0xf472b6,
    shoeStyle: 'boots',
    showLapels: true,
    showPocket: false,
    showStripe: true,
    showCuffs: true,
    showBelt: true,
    showAuraTrim: true,
  },
});

function resolveOutfit(outfitId) {
  if (!outfitId || outfitId === 'default') return OUTFITS.school;
  return OUTFITS[outfitId] || OUTFITS.school;
}

function seededHash(n) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function buildStrandRibbonGeometry() {
  const SEGMENTS_LEN = 6;
  const SEGMENTS_WIDTH = 2;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= SEGMENTS_LEN; i += 1) {
    const t = i / SEGMENTS_LEN;
    const widthProfile =
      t < 0.72
        ? 1.0 - 0.36 * (t / 0.72)
        : Math.max(0.08, 0.64 * Math.cos(((t - 0.72) / 0.28) * (Math.PI * 0.46)));
    const curveZ = Math.pow(t, 1.45) * 
