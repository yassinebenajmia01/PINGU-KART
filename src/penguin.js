import * as THREE from 'three';

export const CHARACTER_ROSTER = {
  classic: {
    id: 'classic',
    name: 'Pingu Classic',
    icon: '🐧',
    tagline: 'Balanced Arctic All-Rounder',
    plumageColor: '#173664',
    defaultKartColor: '#1d7afc',
    stats: { speed: 1.0, accel: 1.0, handling: 1.0 },
    statBars: { speed: 4, accel: 4, handling: 4 },
  },
  turbo: {
    id: 'turbo',
    name: 'Turbo Tux',
    icon: '🕶️',
    tagline: 'High Top-Speed Jet Racer',
    plumageColor: '#101828',
    defaultKartColor: '#00bcd4',
    stats: { speed: 1.08, accel: 0.95, handling: 0.96 },
    statBars: { speed: 5, accel: 3, handling: 3 },
  },
  captain: {
    id: 'captain',
    name: 'Captain Chill',
    icon: '🥽',
    tagline: 'Ultra-Easy Steering & Drift',
    plumageColor: '#134e5e',
    defaultKartColor: '#16c79a',
    stats: { speed: 0.97, accel: 1.05, handling: 1.18 },
    statBars: { speed: 3, accel: 4, handling: 5 },
  },
  royal: {
    id: 'royal',
    name: 'Queen Frost',
    icon: '👑',
    tagline: 'Royal Acceleration & Sparkle',
    plumageColor: '#4c164f',
    defaultKartColor: '#ff3b5c',
    stats: { speed: 1.03, accel: 1.1, handling: 1.04 },
    statBars: { speed: 4, accel: 5, handling: 4 },
  },
  chef: {
    id: 'chef',
    name: 'Chef Fishy',
    icon: '👨‍🍳',
    tagline: 'Fish Lover • Quick Boosts',
    plumageColor: '#2c3650',
    defaultKartColor: '#ff7b00',
    stats: { speed: 0.98, accel: 1.14, handling: 1.1 },
    statBars: { speed: 3, accel: 5, handling: 5 },
  },
};

/**
 * Procedural cartoon penguin character built from Three.js geometries.
 * Each character has distinct plumage, proportions, and signature 3D gear.
 */
export function createPenguinModel({
  accentColor = '#1d7afc',
  style = 'classic',
} = {}) {
  const charDef = CHARACTER_ROSTER[style] || CHARACTER_ROSTER.classic;
  const root = new THREE.Group();
  root.name = `Penguin_${charDef.id}`;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(charDef.plumageColor).lerp(new THREE.Color(accentColor), 0.18),
    roughness: 0.48,
    metalness: 0.05,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbff,
    roughness: 0.55,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xff8c1a,
    roughness: 0.35,
  });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b101b });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.35,
  });

  // Character-specific body proportions
  const widthScale = style === 'chef' ? 1.12 : style === 'turbo' ? 0.94 : 1.0;

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), bodyMat);
  torso.scale.set(widthScale, 1.15, 0.92);
  torso.position.y = 0.46;
  torso.castShadow = true;
  root.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), bellyMat);
  belly.scale.set(0.92 * widthScale, 1.05, 0.65);
  belly.position.set(0, 0.44, 0.18);
  root.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0.03);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 16), bodyMat);
  head.castShadow = true;
  headGroup.add(head);

  const facePatch = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), bellyMat);
  facePatch.scale.set(0.95, 0.85, 0.65);
  facePatch.position.set(0, -0.03, 0.15);
  headGroup.add(facePatch);

  // Expressive Eyes
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), eyeWhiteMat);
    eye.position.set(side * 0.125, 0.06, 0.27);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pupilMat);
    pupil.position.set(side * 0.125, 0.06, 0.33);
    headGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), eyeWhiteMat);
    glint.position.set(side * 0.14, 0.08, 0.365);
    headGroup.add(glint);
  });

  // Orange Beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 12), beakMat);
  beak.rotation.x = Math.PI * 0.52;
  beak.position.set(0, -0.02, 0.37);
  beak.castShadow = true;
  headGroup.add(beak);

  // Wings
  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.4 * widthScale, 0.62, 0.02);
  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.4 * widthScale, 0.62, 0.02);

  const wingGeo = new THREE.SphereGeometry(0.14, 12, 10);
  const leftWing = new THREE.Mesh(wingGeo, bodyMat);
  leftWing.scale.set(0.55, 1.8, 0.8);
  leftWing.position.set(-0.08, -0.15, 0.06);
  leftWing.rotation.z = 0.35;
  leftWing.castShadow = true;
  leftWingPivot.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, bodyMat);
  rightWing.scale.set(0.55, 1.8, 0.8);
  rightWing.position.set(0.08, -0.15, 0.06);
  rightWing.rotation.z = -0.35;
  rightWing.castShadow = true;
  rightWingPivot.add(rightWing);
  root.add(leftWingPivot, rightWingPivot);

  // Distinct Character Signature Gear
  if (style === 'turbo') {
    // Sleek racing helmet + neon visor + aero fin
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.365, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      accentMat
    );
    helmet.position.y = 0.03;
    headGroup.add(helmet);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.22),
      new THREE.MeshStandardMaterial({
        color: 0x3bf0ff,
        emissive: 0x1680ff,
        emissiveIntensity: 0.45,
        roughness: 0.1,
        metalness: 0.6,
      })
    );
    visor.position.set(0, 0.07, 0.28);
    headGroup.add(visor);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.42), accentMat);
    fin.position.set(0, 0.38, -0.14);
    fin.rotation.x = -0.3;
    headGroup.add(fin);
  } else if (style === 'captain' || style === 'goggles') {
    // Fuzzy explorer hat + snow goggles
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.355, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), accentMat);
    cap.position.y = 0.04;
    headGroup.add(cap);

    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bellyMat);
    puff.position.set(0, 0.42, -0.02);
    headGroup.add(puff);

    [-1, 1].forEach((side) => {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.18), accentMat);
      flap.position.set(side * 0.34, -0.04, 0);
      headGroup.add(flap);

      const goggle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14),
        new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xff8c00, emissiveIntensity: 0.25 })
      );
      goggle.rotation.x = Math.PI * 0.5;
      goggle.position.set(side * 0.125, 0.13, 0.29);
      headGroup.add(goggle);
    });
  } else if (style === 'royal' || style === 'crown') {
    // Golden Crown + Royal Scarf
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0xffd13b,
      roughness: 0.2,
      metalness: 0.7,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.11, 12), crownMat);
    base.position.set(0, 0.35, 0);
    headGroup.add(base);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 8), crownMat);
      spike.position.set(Math.cos(angle) * 0.14, 0.45, Math.sin(angle) * 0.14);
      headGroup.add(spike);
    }

    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 10, 20), accentMat);
    scarfRing.rotation.x = Math.PI * 0.5;
    scarfRing.position.set(0, 0.74, 0.03);
    root.add(scarfRing);

    const capeTail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.46), accentMat);
    capeTail.position.set(0, 0.71, -0.32);
    capeTail.rotation.x = 0.25;
    root.add(capeTail);
  } else if (style === 'chef') {
    // Tall White Chef Hat + Cute Bow Tie
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 14), bellyMat);
    hatBand.position.set(0, 0.38, 0);
    headGroup.add(hatBand);

    const hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), bellyMat);
    hatPuff.position.set(0, 0.56, 0);
    headGroup.add(hatPuff);

    const bowLeft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), accentMat);
    bowLeft.rotation.z = -Math.PI * 0.5;
    bowLeft.position.set(-0.08, 0.72, 0.32);
    root.add(bowLeft);

    const bowRight = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), accentMat);
    bowRight.rotation.z = Math.PI * 0.5;
    bowRight.position.set(0.08, 0.72, 0.32);
    root.add(bowRight);
  } else {
    // Classic cute crest + cozy scarf
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 8), accentMat);
    tuft.position.set(0, 0.36, -0.02);
    tuft.rotation.x = -0.25;
    headGroup.add(tuft);

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.065, 10, 18), accentMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.set(0, 0.74, 0.03);
    root.add(scarf);
  }

  function updateAnimation(time, steer, speedRatio, isBoosting) {
    const lean = steer * 0.26;
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, lean, 0.16);
    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, steer * 0.35, 0.16);
    headGroup.position.y = 0.96 + Math.sin(time * (6 + speedRatio * 8)) * 0.018;

    const flap = isBoosting ? Math.sin(time * 22) * 0.45 : Math.sin(time * 6) * 0.08;
    leftWingPivot.rotation.z = 0.15 + flap + steer * 0.2;
    rightWingPivot.rotation.z = -0.15 - flap + steer * 0.2;
  }

  return {
    mesh: root,
    updateAnimation,
  };
}
