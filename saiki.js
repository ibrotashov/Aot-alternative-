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

function buildHairCapGeometry() {
  const rx = 0.344;
  const ry = 0.376;
  const rz = 0.352;

  const geo = new THREE.SphereGeometry(1, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.68);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;

    // Срезаем передний край колпака выше линии бровей/очков, чтобы не было дыр и ступеньки.
    const frontFactor = Math.max(0, nz);
    const frontLift = frontFactor * 0.24;
    const backDrop = Math.max(0, -nz) * 0.14;

    // Лёгкая зубчатость нижнего края по дуге затылка.
    const angle = Math.atan2(nx, -nz);
    const saw = ny < -0.25 ? Math.sin(angle * 14) * 0.028 * Math.max(0, -nz) : 0;

    v.x = nx * rx;
    v.y = (ny + frontLift * 0.55 - backDrop * 0.35) * ry + saw;
    v.z = nz * rz;

    // Слегка приподнимаем лобную кромку над очками.
    if (nz > 0.35 && v.y < 0.14) {
      v.y = 0.14 + (nz - 0.35) * 0.12;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildSilhouetteShardGeometry() {
  const segLen = 4;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segLen; i += 1) {
    const t = i / segLen;
    const halfW = (1 - Math.pow(t, 1.35)) * 0.044 + 0.004;
    const curveZ = Math.sin(t * Math.PI) * 0.014 - Math.pow(t, 1.6) * 0.022;
    positions.push(-halfW, -t, curveZ, halfW, -t, curveZ);
  }

  for (let i = 0; i < segLen; i += 1) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildHairSilhouetteInstancedMesh() {
  const COUNT = 260; // До 1000 по ТЗ; 260 прядей дают чёткий силуэт поверх колпака за 1 draw call.
  const BANG_COUNT = 88;
  const SIDE_EAR_COUNT = 84;
  // Остальные 88 — зубчики по нижнему краю затылка и у висков.

  const shardGeo = buildSilhouetteShardGeometry();
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.InstancedMesh(shardGeo, hairMat, COUNT);
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);

  const palette = [
    new THREE.Color(0xf26aa7),
    new THREE.Color(0xe64990),
    new THREE.Color(0xd33b81),
  ];

  const dummy = new THREE.Object3D();
  const normal = new THREE.Vector3();
  const color = new THREE.Color();

  const rx = 0.342;
  const ry = 0.372;
  const rz = 0.348;

  for (let i = 0; i < COUNT; i += 1) {
    const r1 = seededHash(i * 7 + 19);
    const r2 = seededHash(i * 13 + 41);
    const r3 = seededHash(i * 17 + 67);
    const r4 = seededHash(i * 29 + 89);

    let theta = 0;
    let phi = 1.0;
    let len = 0.16;
    let width = 1.0;
    let tiltOut = 0.12;
    let yaw = 0;

    if (i < BANG_COUNT) {
      // Чёлка над зелёными очками: плотная, слегка рваная, без проплешины по центру.
      const t = (i + 0.5) / BANG_COUNT;
      theta = (t - 0.5) * 1.48 + (r1 - 0.5) * 0.045;
      phi = 0.86 + r2 * 0.14;
      const arch = Math.min(1, Math.abs(theta) / 0.74);
      len = 0.12 + arch * 0.075 + r3 * 0.065;
      width = 0.78 + r4 * 0.52;
      tiltOut = 0.08 + r2 * 0.08;
      yaw = -theta * 0.25 + (r3 - 0.5) * 0.14;
    } else if (i < BANG_COUNT + SIDE_EAR_COUNT) {
      // Бока и контакт с ушами: до уровня чуть ниже кончика ушей, без «бороды» вниз.
      const side = i % 2 === 0 ? -1 : 1;
      const localU = ((i - BANG_COUNT) >> 1) / (SIDE_EAR_COUNT >> 1);
      theta = side * (1.18 + localU * 0.58 + (r1 - 0.5) * 0.06);
      phi = 0.96 + r2 * 0.24;
      len = 0.11 + (1 - Math.abs(localU - 0.5) * 0.6) * 0.06 + r3 * 0.04;
      width = 0.86 + r4 * 0.44;
      tiltOut = 0.16 + r2 * 0.08;
      yaw = side * 0.16 + (r3 - 0.5) * 0.12;
    } else {
      // Зубчики по нижнему краю затылка.
      const u = (i - BANG_COUNT - SIDE_EAR_COUNT + 0.5) / (COUNT - BANG_COUNT - SIDE_EAR_COUNT);
      const side = r1 < 0.5 ? -1 : 1;
      theta = side * (Math.PI - u * 1.38);
      phi = 1.66 + r2 * 0.24;
      len = 0.08 + r3 * 0.06;
      width = 1.05 + r4 * 0.55;
      tiltOut = 0.22 + r2 * 0.1;
      yaw = (r3 - 0.5) * 0.18;
    }

    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    const px = rx * sinPhi * sinTheta;
    const py = ry * cosPhi + 0.03;
    const pz = rz * sinPhi * cosTheta;

    normal.set(px / (rx * rx), (py - 0.03) / (ry * ry), pz / (rz * rz)).normalize();

    dummy.position.set(px, py, pz);
    dummy.lookAt(px + normal.x, py + normal.y, pz + normal.z);
    dummy.rotateX(-Math.PI * 0.5 + tiltOut);
    dummy.rotateY(yaw);
    dummy.scale.set(width, len, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    const cIdx = Math.min(palette.length - 1, Math.floor(r4 * palette.length));
    color.copy(palette[cIdx]).offsetHSL((r3 - 0.5) * 0.012, 0, (r2 - 0.5) * 0.03);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

function buildLimiter(sign, limiterMountMat, limiterStemMat, limiterBallMat) {
  const group = new THREE.Group();
  // Посадка у верхнего края висков, чтобы шарики и стержни чётко читались поверх волос.
  group.position.set(sign * 0.315, 0.22, 0.04);
  group.rotation.z = -sign * 0.58;

  // Белое крепление у виска (как на референсах).
  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.145, 0.055), limiterMountMat);
  mount.position.set(0, 0.02, 0.01);
  mount.rotation.z = sign * 0.22;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.17, 8), limiterStemMat);
  stem.position.set(0, 0.13, 0.01);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), limiterBallMat);
  ball.position.set(0, 0.24, 0.01);

  group.add(mount, stem, ball);
  return { group, tip: ball };
}

export function createSaikiModel(initialOutfit = 'school') {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf3d1bc, roughness: 0.68 });
  const earMat = new THREE.MeshStandardMaterial({ color: 0xeac2aa, roughness: 0.72 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x2f193d, roughness: 0.25 });

  const glassesMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x0f3f21,
    roughness: 0.18,
    metalness: 0.2,
    transparent: true,
    opacity: 0.7,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.35,
    metalness: 0.25,
  });

  const hairCapMat = new THREE.MeshStandardMaterial({
    color: 0xe85a9c,
    roughness: 0.5,
    metalness: 0.04,
  });

  const limiterMountMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fb,
    roughness: 0.4,
  });
  const limiterStemMat = new THREE.MeshStandardMaterial({
    color: 0xf1b5cf,
    roughness: 0.38,
  });
  const limiterBallMat = new THREE.MeshStandardMaterial({
    color: 0xf38ab8,
    emissive: 0x421229,
    roughness: 0.26,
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

  const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.328, 20, 18), skinMat);
  headCore.scale.set(0.96, 1.07, 0.99);
  headCore.position.y = 0.03;
  headGroup.add(headCore);

  // Уши с лёгким контактом по краю боковых прядей.
  [-1, 1].forEach((sign) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), earMat);
    ear.scale.set(0.55, 1.15, 0.85);
    ear.position.set(sign * 0.315, -0.02, -0.01);
    headGroup.add(ear);
  });

  function buildEye(sign) {
    const eye = new THREE.Group();
    eye.position.set(sign * 0.122, -0.01, 0.308);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), eyeWhiteMat);
    sclera.scale.set(1.18, 0.78, 0.45);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), pupilMat);
    pupil.position.set(0, 0, 0.018);
    eye.add(sclera, pupil);
    return eye;
  }
  headGroup.add(buildEye(-1), buildEye(1));

  // Зелёные очки в светлой оправе, прижатые к лицу.
  const lensGeo = new THREE.BoxGeometry(0.195, 0.102, 0.012);
  const frameGeo = new THREE.BoxGeometry(0.214, 0.122, 0.01);
  const leftFrame = new THREE.Mesh(frameGeo, frameMat);
  leftFrame.position.set(-0.122, -0.01, 0.33);
  const rightFrame = new THREE.Mesh(frameGeo, frameMat);
  rightFrame.position.set(0.122, -0.01, 0.33);
  const leftLens = new THREE.Mesh(lensGeo, glassesMat);
  leftLens.position.set(-0.122, -0.01, 0.337);
  const rightLens = new THREE.Mesh(lensGeo, glassesMat);
  rightLens.position.set(0.122, -0.01, 0.337);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.026, 0.014), frameMat);
  bridge.position.set(0, 0.002, 0.332);
  headGroup.add(leftFrame, rightFrame, leftLens, rightLens, bridge);

  // Гибрид: гладкий колпак под затылок/макушку + InstancedMesh для силуэта чёлки, боков и зубчиков.
  const hairCap = new THREE.Mesh(buildHairCapGeometry(), hairCapMat);
  hairCap.position.y = 0.03;
  headGroup.add(hairCap);

  const hairSilhouette = buildHairSilhouetteInstancedMesh();
  headGroup.add(hairSilhouette);

  const leftLimiter = buildLimiter(-1, limiterMountMat, limiterStemMat, limiterBallMat);
  const rightLimiter = buildLimiter(1, limiterMountMat, limiterStemMat, limiterBallMat);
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
