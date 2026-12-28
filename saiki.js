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

function buildHairShellGeometry() {
  const geo = new THREE.SphereGeometry(0.358, 28, 22);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);

    const x = v.x;
    const y = v.y;
    const z = v.z;
    const angleXZ = Math.atan2(x, z);

    // Срезаем переднюю «маску» ниже линии глаз/носа, чтобы лицо оставалось открытым.
    if (z > 0.14 && y < 0.09) {
      const t = Math.min(1, (0.09 - y) / 0.24);
      z * (1 - t * 0.65);
      v.z = z * (1 - t * 0.65);
    }

    // Рваная чёлка по переднему краю (ровно по референсу, без разделения сторон).
    if (z > 0.1 && y > 0.01 && y < 0.24) {
      const bangWave =
        Math.sin(angleXZ * 9.0) * 0.045 +
        Math.cos(angleXZ * 17.0 + 0.8) * 0.028 +
        Math.sin(angleXZ * 5.0 - 0.5) * 0.032;
      v.y += bangWave;
    }

    // Заострённые пряди по нижнему краю (бока + затылок, единый контур).
    if (y < -0.04) {
      const spike =
        Math.abs(Math.sin(angleXZ * 13.0 + 0.4)) * 0.075 +
        Math.abs(Math.cos(angleXZ * 23.0)) * 0.035;
      const edgeMask = Math.min(1, (-0.04 - y) / 0.28);
      v.y -= spike * edgeMask;
      v.x *= 1 + 0.06 * edgeMask * Math.sin(angleXZ * 13.0);
      v.z *= 1 + 0.06 * edgeMask * Math.cos(angleXZ * 13.0);
    }

    // Лёгкие пучки на макушке.
    if (y > 0.26) {
      v.x += Math.sin(angleXZ * 7.0) * 0.022;
      v.z += Math.cos(angleXZ * 7.0) * 0.022;
    }

    // Лёгкое вытягивание затылка.
    if (z < -0.12) {
      v.z *= 1.07;
    }

    pos.setXYZ(i, v.x * 0.98, v.y * 1.06, v.z * 1.01);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildLimiter(sign, mountMat, stemMat, ballMat) {
  const group = new THREE.Group();
  // Симметричная посадка у висков как на референсах.
  group.position.set(sign * 0.33, 0.19, 0.03);
  group.rotation.z = -sign * 0.62;

  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.145, 0.055), mountMat);
  mount.position.set(0, 0.01, 0.01);
  mount.rotation.z = sign * 0.22;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.16, 8), stemMat);
  stem.position.set(0, 0.125, 0.01);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 14), ballMat);
  ball.position.set(0, 0.24, 0.01);

  group.add(mount, stem, ball);
  return { group, tip: ball };
}

export function createSaikiModel(initialOutfit = 'school') {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4d4be, roughness: 0.7 });
  const earMat = new THREE.MeshStandardMaterial({ color: 0xebc4ac, roughness: 0.74 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x2d173a, roughness: 0.25 });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xe94696,
    roughness: 0.46,
    metalness: 0.03,
  });

  const glassesMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x104424,
    roughness: 0.16,
    metalness: 0.18,
    transparent: true,
    opacity: 0.72,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.35,
    metalness: 0.2,
  });

  const limiterMountMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
  });
  const limiterStemMat = new THREE.MeshStandardMaterial({
    color: 0xf4b8d3,
    roughness: 0.35,
  });
  const limiterBallMat = new THREE.MeshStandardMaterial({
    color: 0xf27cb0,
    emissive: 0x3b0f24,
    roughness: 0.25,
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
  const rightLapel = new THREE.Mesh(new THREE.BoxGeometry(0.11  , 0.28, 0.04), accentMat);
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

  const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.326, 20, 18), skinMat);
  headCore.scale.set(0.96, 1.07, 0.99);
  headCore.position.y = 0.03;
  headGroup.add(headCore);

  [-1, 1].forEach((sign) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 10), earMat);
    ear.scale.set(0.55, 1.15, 0.85);
    ear.position.set(sign * 0.312, -0.03, -0.01);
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

  const hairShell = new THREE.Mesh(buildHairShellGeometry(), hairMat);
  hairShell.position.y = 0.045;
  headGroup.add(hairShell);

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

