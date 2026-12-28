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

      const nearNeck = Math.max(0, (phi - 1.55) / 0.65);
length = 0.16 + nearNeck * 0.11 + r4 * 0.08;
thickness = 1.0 + r5 * 0.65;
backBias = 0.52 + r2 * 0.25;
} else {
const t = (i - CROWN_COUNT - BACK_SIDE_COUNT) / 100;
const asym = (r1 - 0.5) * 0.14;
const rawAngle = (t - 0.5) * 1.58 + asym;
const gapPenalty = Math.abs(rawAngle) < 0.08 ? 0.12 * Math.sign(rawAngle || 1) : 0;
theta = rawAngle + gapPenalty;
phi = 0.68 + r2 * 0.34;
const edgeDrop = Math.min(1, Math.abs(theta) / 0.78);
length = 0.17 + edgeDrop * 0.09 + r3 * 0.07;
thickness = 0.58 + r4 * 0.32;
backBias = 0.22 + r5 * 0.16;
}
const sinPhi = Math.sin(phi);
const cosPhi = Math.cos(phi);
const sinTheta = Math.sin(theta);
const cosTheta = Math.cos(theta);
const px = rx * sinPhi * sinTheta;
const py = ry * cosPhi;
const pz = rz * sinPhi * cosTheta;
dir.set(px / (rx * rx), py / (ry * ry), pz / (rz * rz)).normalize();
qAlign.setFromUnitVectors(upRef, dir);
tangent.set(sinTheta * 0.22, -0.92, -0.32).normalize();
crossAxis.crossVectors(dir, tangent);
if (crossAxis.lengthSq() > 1e-4) {
crossAxis.normalize();
} else {
crossAxis.copy(fallbackAxis);
}
const tiltAngle = backBias + (r4 - 0.5) * 0.24;
qTilt.setFromAxisAngle(crossAxis, tiltAngle);
dummy.position.set(px, py + 0.03, pz);
dummy.quaternion.copy(qAlign).multiply(qTilt);
dummy.rotateY((r5 - 0.5) * 0.9);
dummy.scale.set(thickness, length, thickness * 0.75);
dummy.updateMatrix();
mesh.setMatrixAt(i, dummy.matrix);
const toneIdx = Math.min(palette.length - 1, Math.floor(r3 * palette.length));
color
.copy(palette[toneIdx])
.offsetHSL((r4 - 0.5) * 0.02, (r5 - 0.5) * 0.06, (r2 - 0.5) * 0.05);
mesh.setColorAt(i, color);
}
mesh.instanceMatrix.needsUpdate = true;
if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
return mesh;
}
export function createSaikiModel(initialOutfit = 'school') {
const root = new THREE.Group();
const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2cfb9, roughness: 0.68 });
const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
const pupilMat = new THREE.MeshStandardMaterial({ color: 0x3b1d4a, roughness: 0.25 });
const glassesMat = new THREE.MeshStandardMaterial({
color: 0x22c55e,
emissive: 0x0d3b1e,
roughness: 0.18,
metalness: 0.25,
transparent: true,
opacity: 0.68,
});
const frameMat = new THREE.MeshStandardMaterial({
color: 0x14532d,
roughness: 0.4,
metalness: 0.4,
});
const limiterStemMat = new THREE.MeshStandardMaterial({
color: 0xe879a9,
roughness: 0.42,
metalness: 0.12,
});
const limiterTipMat = new THREE.MeshStandardMaterial({
color: 0xf9a8d4,
emissive: 0x4a1632,
roughness: 0.3,
metalness: 0.18,
});
const limiterPlugMat = new THREE.MeshStandardMaterial({
color: 0xd35f92,
roughness: 0.55,
});
const torsoMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
const accentMat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
const pantsMat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
const sockMat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
const shoeMat = new THREE.MeshStandardMaterial({ roughness: 0.52 });
const soleMat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
const trimMat = new THREE.MeshStandardMaterial({ roughness: 0.45 });
function buildLeg(side) {
const sign = side === 'left' ? -1 : 1;
const legGroup = new THREE.Group();
legGroup.position.set(sign * 0.21, 0, 0);
const trouser = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.78, 14), pantsMat);
trouser.position.y = 0.58;
legGroup.add(trouser);
const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.06, 14), pantsMat);
cuff.position.y = 0.22;
legGroup.add(cuff);
const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.108, 0.14, 14), sockMat);
sock.position.y = 0.15;
legGroup.add(sock);
const shoeGroup = new THREE.Group();
shoeGroup.position.set(0, 0.04, 0.07);
const sole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.48), soleMat);
sole.position.y = 0.035;
shoeGroup.add(sole);
const loaferUpper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.44), shoeMat);
loaferUpper.position.set(0, 0.11, -0.01);
const loaferStrap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.04, 0.08), trimMat);
loaferStrap.position.set(0, 0.15, 0.08);
const sneakerUpper = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.14, 0.46), shoeMat);
sneakerUpper.position.set(0, 0.12, 0);
const sneakerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.04, 0.34), accentMat);
sneakerStripe.position.set(0, 0.1, 0);
const runnerUpper = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.13, 0.48), shoeMat);
runnerUpper.position.set(0, 0.115, 0.01);
const runnerFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.14), trimMat);
runnerFin.position.set(0, 0.14, -0.2);
const bootsUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.24, 14), shoeMat);
bootsUpper.position.set(0, 0.16, -0.05);
const bootsToe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), shoeMat);
bootsToe.scale.set(1.02, 0.72, 1.35);
bootsToe.position.set(0, 0.11, 0.1);
shoeGroup.add(
loaferUpper,
loaferStrap,
sneakerUpper,
sneakerStripe,
runnerUpper,
runnerFin,
bootsUpper,
bootsToe
);
legGroup.add(shoeGroup);
return {
group: legGroup,
setStyle(style) {
loaferUpper.visible = style === 'loafer';
loaferStrap.visible = style === 'loafer';
sneakerUpper.visible = style === 'sneaker';
sneakerStripe.visible = style === 'sneaker';
runnerUpper.visible = style === 'runner';
runnerFin.visible = style === 'runner';
bootsUpper.visible = style === 'boots';
bootsToe.visible = style === 'boots';
},
};
}
const leftLeg = buildLeg('left');
const rightLeg = buildLeg('right');
root.add(leftLeg.group, rightLeg.group);
const shouldersGroup = new THREE.Group();
shouldersGroup.position.set(0, 1.35, 0);
root.add(shouldersGroup);
const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.78, 16), torsoMat);
torso.position.y = 0.02;
shouldersGroup.add(torso);
const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.08, 16), accentMat);
belt.position.y = -0.34;
const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.05), trimMat);
buckle.position.set(0, -0.34, 0.28);
shouldersGroup.add(belt, buckle);
const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 10, 20), trimMat);
collar.rotation.x = Math.PI / 2;
collar.position.y = 0.41;
shouldersGroup.add(collar);
const leftLapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.04), accentMat);
leftLapel.position.set(-0.11, 0.24, 0.29);
leftLapel.rotation.z = -0.22;
const rightLapel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.04), accentMat);
rightLapel.position.set(0.11, 0.24, 0.29);
rightLapel.rotation.z = 0.22;
shouldersGroup.add(leftLapel, rightLapel);
const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.04), accentMat);
pocket.position.set(-0.15, 0.04, 0.3);
shouldersGroup.add(pocket);
const leftStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.74, 0.08), trimMat);
leftStripe.position.set(-0.3, 0.02, 0);
const rightStripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.74, 0.08), trimMat);
rightStripe.position.set(0.3, 0.02, 0);
shouldersGroup.add(leftStripe, rightStripe);
const auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 32), trimMat);
auraRing.rotation.x = Math.PI / 2;
auraRing.position.y = 0.16;
shouldersGroup.add(auraRing);
function buildArm(side) {
const sign = side === 'left' ? -1 : 1;
const pivot = new THREE.Group();
pivot.position.set(sign * 0.39, 0.27, 0);
const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), torsoMat);
pivot.add(shoulderJoint);
const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.34, 12), torsoMat);
upperArm.position.y = -0.19;
pivot.add(upperArm);
const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.06, 12), accentMat);
cuff.position.y = -0.35;
pivot.add(cuff);
const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.088, 0.28, 12), skinMat);
forearm.position.y = -0.5;
pivot.add(forearm);
const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skinMat);
hand.position.y = -0.66;
pivot.add(hand);
return { pivot, cuff };
}
const leftArm = buildArm('left');
const rightArm = buildArm('right');
shouldersGroup.add(leftArm.pivot, rightArm.pivot);
const headGroup = new THREE.Group();
headGroup.position.set(0, 2.13, 0);
const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 16), skinMat);
headCore.scale.set(0.98, 1.09, 1.01);
headCore.position.y = 0.03;
headGroup.add(headCore);
function buildEye(sign) {
const eye = new THREE.Group();
eye.position.set(sign * 0.125, -0.01, 0.312);
const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), eyeWhiteMat);
sclera.scale.set(1.15, 0.82, 0.45);
const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), pupilMat);
pupil.position.set(0, 0, 0.018);
eye.add(sclera, pupil);
return eye;
}
headGroup.add(buildEye(-1), buildEye(1));
const lensGeo = new THREE.BoxGeometry(0.195, 0.105, 0.014);
const frameGeo = new THREE.BoxGeometry(0.212, 0.122, 0.01);
const leftFrame = new THREE.Mesh(frameGeo, frameMat);
leftFrame.position.set(-0.125, -0.01, 0.336);
const rightFrame = new THREE.Mesh(frameGeo, frameMat);
rightFrame.position.set(0.125, -0.01, 0.336);
const leftLens = new THREE.Mesh(lensGeo, glassesMat);
leftLens.position.set(-0.125, -0.01, 0.343);
const rightLens = new THREE.Mesh(lensGeo, glassesMat);
rightLens.position.set(0.125, -0.01, 0.343);
const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.026, 0.014), frameMat);
bridge.position.set(0, 0.004, 0.338);
headGroup.add(leftFrame, rightFrame, leftLens, rightLens, bridge);
const hairInstanced = buildHairInstancedMesh();
headGroup.add(hairInstanced);
function buildLimiter(sign) {
const group = new THREE.Group();
group.position.set(sign * 0.285, 0.18, 0.02);
group.rotation.z = -sign * 0.44;
const rootPlug = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), limiterPlugMat);
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.2, 6), limiterStemMat);
stem.position.y = 0.1;
const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), limiterTipMat);
tip.position.y = 0.22;
group.add(rootPlug, stem, tip);
return { group, tip };
}
const leftLimiter = buildLimiter(-1);
const rightLimiter = buildLimiter(1);
headGroup.add(leftLimiter.group, rightLimiter.group);
root.add(headGroup);
const pedestal = new THREE.Mesh(
new THREE.CylinderGeometry(0.78, 0.9, 0.08, 32),
new THREE.MeshStandardMaterial({ color: 0x222c3f, roughness: 0.55, metalness: 0.2 })
);
pedestal.position.y = -0.02;
root.add(pedestal);
function applyOutfit(outfitId) {
const preset = resolveOutfit(outfitId);
torsoMat.color.setHex(preset.torso);
accentMat.color.setHex(preset.accent);
pantsMat.color.setHex(preset.pants);
sockMat.color.setHex(preset.sock);
shoeMat.color.setHex(preset.shoe);
soleMat.color.setHex(preset.sole);
trimMat.color.setHex(preset.trim);
leftLapel.visible = preset.showLapels;
rightLapel.visible = preset.showLapels;
pocket.visible = preset.showPocket;
leftStripe.visible = preset.showStripe;
rightStripe.visible = preset.showStripe;
leftArm.cuff.visible = preset.showCuffs;
rightArm.cuff.visible = preset.showCuffs;
belt.visible = preset.showBelt;
buckle.visible = preset.showBelt;
auraRing.visible = preset.showAuraTrim;
leftLeg.setStyle(preset.shoeStyle);
rightLeg.setStyle(preset.shoeStyle);
}
function updateIdle(elapsed, autoRotate = true) {
if (autoRotate) {
root.rotation.y += 0.007;
}
root.position.y = Math.sin(elapsed * 2.0) * 0.025;
shouldersGroup.rotation.y = Math.sin(elapsed * 1.35) * 0.07;
leftArm.pivot.rotation.z = 0.06 + Math.sin(elapsed * 1.8) * 0.04;
rightArm.pivot.rotation.z = -0.06 - Math.sin(elapsed * 1.8) * 0.04;
leftLimiter.tip.rotation.y = elapsed * 1.6;
rightLimiter.tip.rotation.y = -elapsed * 1.6;
if (auraRing.visible) {
auraRing.rotation.z = elapsed * 0.8;
}
}
applyOutfit(initialOutfit);
return {
group: root,
applyOutfit,
updateIdle,
};
}

