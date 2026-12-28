import * as THREE from 'three';

export const OUTFITS = Object.freeze({
  default: {
    id: 'default',
    label: 'Школьная форма',
    torso: 0x2c3345,
    accent: 0x5c6f9c,
    pants: 0x1d222e,
    shoes: 0x3b2820,
    scarfOrTrim: 0xd96b9a,
  },
  casual: {
    id: 'casual',
    label: 'Повседневная',
    torso: 0xe6e8ee,
    accent: 0x232733,
    pants: 0x2b3548,
    shoes: 0xf2f4f8,
    scarfOrTrim: 0xd96b9a,
  },
  sport: {
    id: 'sport',
    label: 'Спортивный костюм',
    torso: 0x1b1e26,
    accent: 0xf2f4f8,
    pants: 0x151820,
    shoes: 0xd96b9a,
    scarfOrTrim: 0x48d1a6,
  },
  psychic: {
    id: 'psychic',
    label: 'Экстрасенс',
    torso: 0x4a2040,
    accent: 0xd96b9a,
    pants: 0x181524,
    shoes: 0x8b5cf6,
    scarfOrTrim: 0x7ef9c8,
  },
});

export function createSaikiModel(initialOutfit = 'default') {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf3d2be, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xe879a9, roughness: 0.55 });
  const glassesMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x0b3b1e,
    roughness: 0.25,
    metalness: 0.35,
  });
  const antennaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x5c4200,
    roughness: 0.3,
  });

  const torsoMat = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  const accentMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
  const shoesMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const trimMat = new THREE.MeshStandardMaterial({ roughness: 0.5 });

  // Ноги
  const legGeo = new THREE.CapsuleGeometry(0.14, 0.62, 6, 10);
  const shoeGeo = new THREE.BoxGeometry(0.32, 0.18, 0.46);

  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.22, 0.52, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.22, 0.52, 0);

  const leftShoe = new THREE.Mesh(shoeGeo, shoesMat);
  leftShoe.position.set(-0.22, 0.1, 0.06);
  const rightShoe = new THREE.Mesh(shoeGeo, shoesMat);
  rightShoe.position.set(0.22, 0.1, 0.06);

  root.add(leftLeg, rightLeg, leftShoe, rightShoe);

  // Тело
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.58, 8, 12), torsoMat);
  torso.position.set(0, 1.32, 0);
  root.add(torso);

  // Полоса/акцент на груди
  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.56), accentMat);
  chestStripe.position.set(0, 1.46, 0.04);
  const collarTrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.52), trimMat);
  collarTrim.position.set(0, 1.66, 0.03);
  root.add(chestStripe, collarTrim);

  // Руки
  const armGeo = new THREE.CapsuleGeometry(0.11, 0.52, 6, 10);
  const handGeo = new THREE.SphereGeometry(0.12, 10, 10);

  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.48, 1.62, 0);
  const leftArm = new THREE.Mesh(armGeo, accentMat);
  leftArm.position.y = -0.32;
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.64;
  leftArmGroup.add(leftArm, leftHand);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.48, 1.62, 0);
  const rightArm = new THREE.Mesh(armGeo, accentMat);
  rightArm.position.y = -0.32;
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.64;
  rightArmGroup.add(rightArm, rightHand);

  root.add(leftArmGroup, rightArmGroup);

  // Голова
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.15, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 16), skinMat);
  head.scale.set(0.96, 1.04, 0.96);
  headGroup.add(head);

  // Розовые волосы (шапка + пряди)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.41, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.set(0, 0.06, -0.02);
  headGroup.add(hairCap);

  const fringeGeo = new THREE.ConeGeometry(0.11, 0.28, 6);
  for (let i = -2; i <= 2; i += 1) {
    const strand = new THREE.Mesh(fringeGeo, hairMat);
    strand.position.set(i * 0.13, 0.16, 0.31);
    strand.rotation.x = Math.PI - 0.35;
    strand.rotation.z = -i * 0.12;
    headGroup.add(strand);
  }

  // Зелёные очки
  const lensGeo = new THREE.BoxGeometry(0.24, 0.14, 0.06);
  const leftLens = new THREE.Mesh(lensGeo, glassesMat);
  leftLens.position.set(-0.14, 0.02, 0.36);
  const rightLens = new THREE.Mesh(lensGeo, glassesMat);
  rightLens.position.set(0.14, 0.02, 0.36);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.05), glassesMat);
  bridge.position.set(0, 0.03, 0.36);
  headGroup.add(leftLens, rightLens, bridge);

  // Две антенны-ограничители
  const stemGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.28, 8);
  const tipGeo = new THREE.OctahedronGeometry(0.085, 0);

  const leftAntenna = new THREE.Group();
  leftAntenna.position.set(-0.14, 0.42, 0.04);
  leftAntenna.rotation.z = 0.22;
  const leftStem = new THREE.Mesh(stemGeo, antennaMat);
  leftStem.position.y = 0.14;
  const leftTip = new THREE.Mesh(tipGeo, antennaMat);
  leftTip.position.y = 0.31;
  leftAntenna.add(leftStem, leftTip);

  const rightAntenna = new THREE.Group();
  rightAntenna.position.set(0.14, 0.42, 0.04);
  rightAntenna.rotation.z = -0.22;
  const rightStem = new THREE.Mesh(stemGeo, antennaMat);
  rightStem.position.y = 0.14;
  const rightTip = new THREE.Mesh(tipGeo, antennaMat);
  rightTip.position.y = 0.31;
  rightAntenna.add(rightStem, rightTip);

  headGroup.add(leftAntenna, rightAntenna);
  root.add(headGroup);

  // Подставка для ориентации в меню
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.95, 0.08, 28),
    new THREE.MeshStandardMaterial({ color: 0x263044, roughness: 0.5, metalness: 0.2 })
  );
  pedestal.position.y = -0.02;
  root.add(pedestal);

  function applyOutfit(outfitId) {
    const preset = OUTFITS[outfitId] || OUTFITS.default;
    torsoMat.color.setHex(preset.torso);
    accentMat.color.setHex(preset.accent);
    pantsMat.color.setHex(preset.pants);
    shoesMat.color.setHex(preset.shoes);
    trimMat.color.setHex(preset.scarfOrTrim);
  }

  function updateIdle(elapsed, autoRotate = true) {
    if (autoRotate) {
      root.rotation.y += 0.008;
    }
    root.position.y = Math.sin(elapsed * 2.1) * 0.035;
    leftAntenna.rotation.x = Math.sin(elapsed * 3.4) * 0.08;
    rightAntenna.rotation.x = Math.cos(elapsed * 3.4) * 0.08;
  }

  applyOutfit(initialOutfit);

  return {
    group: root,
    applyOutfit,
    updateIdle,
  };
}
