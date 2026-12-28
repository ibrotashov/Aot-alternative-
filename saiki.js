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

function buildHairInstancedMesh() {
  const STRAND_COUNT = 1000;
  const CROWN_COUNT = 150;
  const BACK_SIDE_COUNT = 750;

  const strandGeo = new THREE.ConeGeometry(0.026, 1.0, 4, 1, false);
  strandGeo.translate(0, 0.5, 0);

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.54,
    metalness: 0.04,
  });

  const mesh = new THREE.InstancedMesh(strandGeo, hairMat, STRAND_COUNT);
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);

  const palette = [
    new THREE.Color(0xf28ab6),
    new THREE.Color(0xe879a9),
    new THREE.Color(0xd35f92),
  ];

  const dummy = new THREE.Object3D();
  const dir = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const crossAxis = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 1, 0);
  const fallbackAxis = new THREE.Vector3(1, 0, 0);
  const qAlign = new THREE.Quaternion();
  const qTilt = new THREE.Quaternion();
  const color = new THREE.Color();

  const rx = 0.325;
  const ry = 0.36;
  const rz = 0.335;

  for (let i = 0; i < STRAND_COUNT; i += 1) {
    const r1 = seededHash(i * 7 + 11);
    const r2 = seededHash(i * 13 + 29);
    const r3 = seededHash(i * 17 + 47);
    const r4 = seededHash(i * 23 + 73);
    const r5 = seededHash(i * 31 + 97);

    let theta;
    let phi;
    let length;
    let thickness;
    let backBias;

    if (i < CROWN_COUNT) {
      theta = r1 * Math.PI * 2;
      phi = Math.acos(1 - r2 * 0.24);
      length = 0.11 + r3 * 0.06;
      thickness = 0.85 + r4 * 0.45;
      backBias = 0.42 + r5 * 0.22;
    } else if (i < CROWN_COUNT + BACK_SIDE_COUNT) {
      const sideSign = r1 < 0.5 ? -1 : 1;
      const arcSpan = Math.PI - 1.02;
      theta = sideSign * (Math.PI - r2 * arcSpan);

      const minPhi = 0.62;
      const maxPhi = 2.18;
      phi = minPhi + Math.pow(r3, 0.88) * (maxPhi - minPhi);

      const nearNeck = Math.max(
