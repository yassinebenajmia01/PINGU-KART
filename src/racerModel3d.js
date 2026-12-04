import * as THREE from 'three';
import { getRacerDef } from './racersData.js';

function addCartoonEyes(parent, y, z, eyeSpacing = 0.125, eyeRadius = 0.08) {
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b101b });

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius, 12, 10), whiteMat);
    eye.position.set(side * eyeSpacing, y, z);
    parent.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.55, 10, 8), pupilMat);
    pupil.position.set(side * eyeSpacing, y, z + eyeRadius * 0.72);
    parent.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.22, 6, 6), whiteMat);
    glint.position.set(side * eyeSpacing + 0.014, y + 0.018, z + eyeRadius * 1.12);
    parent.add(glint);
  });
}

function build3DPenguin(racerDef) {
  const id = racerDef.id;
  const group = new THREE.Group();

  const plumageMat = new THREE.MeshStandardMaterial({
    color: racerDef.plumage,
    roughness: 0.45,
    metalness: id === 'div' ? 0.35 : 0.05,
  });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.55 });
  const beakMat = new THREE.MeshStandardMaterial({
    color: id === 'div' ? 0xffa600 : 0xff8c1a,
    roughness: 0.35,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: racerDef.accent,
    roughness: 0.3,
    metalness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111722, roughness: 0.5 });

  // Body proportions per penguin personality
  const widthScale = id === 'div' ? 1.12 : id === 'span' ? 0.88 : 1.0;
  const heightScale = id === 'span' ? 0.92 : id === 'button' ? 1.04 : 1.0;

  // Plump Penguin Torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 16), plumageMat);
  torso.scale.set(widthScale, 1.12 * heightScale, 0.92);
  torso.position.y = 0.46;
  torso.castShadow = true;
  group.add(torso);

  // White Penguin Belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), bellyMat);
  belly.scale.set(0.92 * widthScale, 1.02 * heightScale, 0.65);
  belly.position.set(0, 0.44, 0.17);
  group.add(belly);

  // Penguin Head Group
  const head = new THREE.Group();
  head.position.set(0, 0.93 * heightScale, 0.03);
  group.add(head);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 16), plumageMat);
  headSphere.castShadow = true;
  head.add(headSphere);

  // White Cheek/Face Patch
  const facePatch = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bellyMat);
  facePatch.scale.set(0.95, 0.85, 0.65);
  facePatch.position.set(0, -0.03, 0.14);
  head.add(facePatch);

  // Expressive Eyes & Orange Beak
  addCartoonEyes(head, 0.06, 0.26, 0.12, 0.078);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.23, 12), beakMat);
  beak.rotation.x = Math.PI * 0.52;
  beak.position.set(0, -0.02, 0.35);
  beak.castShadow = true;
  head.add(beak);

  // Flapping Penguin Wings/Flippers
  const wingGeo = new THREE.SphereGeometry(0.135, 12, 10);
  const leftWing = new THREE.Mesh(wingGeo, plumageMat);
  leftWing.scale.set(0.55, 1.75, 0.8);
  leftWing.position.set(-0.42 * widthScale, 0.5, 0.04);
  leftWing.rotation.z = 0.38;
  leftWing.castShadow = true;
  group.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, plumageMat);
  rightWing.scale.set(0.55, 1.75, 0.8);
  rightWing.position.set(0.42 * widthScale, 0.5, 0.04);
  rightWing.rotation.z = -0.38;
  rightWing.castShadow = true;
  group.add(rightWing);

  // Signature Accessories Making Each Penguin Distinct!
  if (id === 'div') {
    // Robo-Pingu: Glowing cyan cyber visor + twin antennas
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.13, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0x59ffe1,
        emissive: 0x00d9b8,
        emissiveIntensity: 0.65,
        roughness: 0.15,
      })
    );
    visor.position.set(0, 0.07, 0.27);
    head.add(visor);

    [-1, 1].forEach((side) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), accentMat);
      stalk.position.set(side * 0.2, 0.38, 0);
      stalk.rotation.z = side * -0.25;
      head.add(stalk);

      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), accentMat);
      pod.position.set(side * 0.23, 0.49, 0);
      head.add(pod);
    });
  } else if (id === 'p') {
    // Prof. Pingu: Round glasses, mustache, scholar mortarboard cap
    [-1, 1].forEach((side) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 8, 16), darkMat);
      rim.position.set(side * 0.12, 0.06, 0.31);
      head.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.022), darkMat);
    bridge.position.set(0, 0.07, 0.32);
    head.add(bridge);

    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), darkMat);
    mustache.position.set(0, -0.08, 0.3);
    head.add(mustache);

    const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.14, 12), darkMat);
    capBase.position.set(0, 0.32, 0);
    head.add(capBase);

    const capBoard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), darkMat);
    capBoard.position.set(0, 0.4, 0);
    capBoard.rotation.y = Math.PI * 0.25;
    head.add(capBoard);

    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), accentMat);
    tassel.position.set(0.24, 0.36, 0.24);
    head.add(tassel);
  } else if (id === 'ul') {
    // Punk Pingu: 3-spike neon mohawk + glowing DJ headphones
    [-0.12, 0, 0.12].forEach((zOff, idx) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28 + (idx === 1 ? 0.08 : 0), 8), accentMat);
      spike.position.set(0, 0.41, zOff);
      spike.rotation.x = zOff * 1.4;
      head.add(spike);
    });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.035, 8, 18, Math.PI), darkMat);
    band.position.set(0, 0.04, 0);
    head.add(band);

    [-1, 1].forEach((side) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), accentMat);
      cup.rotation.z = Math.PI * 0.5;
      cup.position.set(side * 0.34, 0.04, 0);
      head.add(cup);
    });
  } else if (id === 'button') {
    // Queen Pingu: Golden 5-point crown + royal collar cape
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0xffd13b,
      roughness: 0.2,
      metalness: 0.72,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.11, 12), crownMat);
    base.position.set(0, 0.34, 0);
    head.add(base);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.14, 8), crownMat);
      spike.position.set(Math.cos(ang) * 0.14, 0.44, Math.sin(ang) * 0.14);
      head.add(spike);
    }

    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.48), accentMat);
    cape.position.set(0, 0.65, -0.34);
    cape.rotation.x = 0.32;
    group.add(cape);
  } else if (id === 'span') {
    // Jet Pingu: Racing helmet + pilot goggles + mini jetpack on back
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      accentMat
    );
    helmet.position.y = 0.03;
    head.add(helmet);

    [-1, 1].forEach((side) => {
      const goggle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.06, 12),
        new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x0088ff, emissiveIntensity: 0.5 })
      );
      goggle.rotation.x = Math.PI * 0.5;
      goggle.position.set(side * 0.12, 0.14, 0.29);
      head.add(goggle);

      const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.34, 10), darkMat);
      thruster.position.set(side * 0.14, 0.52, -0.38);
      thruster.rotation.x = 0.15;
      group.add(thruster);
    });
  } else {
    // Pingu Classic: Cozy scarf + cute head tuft
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.068, 8, 18), accentMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.set(0, 0.71, 0.02);
    group.add(scarf);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.38), accentMat);
    scarfTail.position.set(0.18, 0.68, -0.25);
    scarfTail.rotation.y = -0.3;
    group.add(scarfTail);

    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), plumageMat);
    tuft.position.set(0, 0.35, -0.02);
    tuft.rotation.x = -0.25;
    head.add(tuft);
  }

  return {
    group,
    head,
    leftWing,
    rightWing,
  };
}

export function createRacerKartModel(racerId = 'pingu') {
  const def = getRacerDef(racerId);
  const root = new THREE.Group();
  const bodyVisual = new THREE.Group();
  root.add(bodyVisual);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: def.color,
    roughness: 0.3,
    metalness: 0.22,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 0.35 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1a2233, roughness: 0.5, metalness: 0.55 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: def.accent, roughness: 0.28, metalness: 0.55 });

  // Kart Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 2.5), primaryMat);
  chassis.position.set(0, 0.42, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyVisual.add(chassis);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.72), trimMat);
  nose.position.set(0, 0.42, 1.38);
  nose.rotation.x = 0.14;
  nose.castShadow = true;
  bodyVisual.add(nose);

  const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.55, 10), darkMetalMat);
  bumper.rotation.z = Math.PI * 0.5;
  bumper.position.set(0, 0.32, 1.72);
  bodyVisual.add(bumper);

  [-0.86, 0.86].forEach((x) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.25, 1.5), trimMat);
    pod.position.set(x, 0.42, -0.05);
    bodyVisual.add(pod);
  });

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16), darkMetalMat);
  steeringWheel.position.set(0, 0.9, 0.44);
  steeringWheel.rotation.x = -0.6;
  bodyVisual.add(steeringWheel);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.09, 0.42), primaryMat);
  spoiler.position.set(0, 1.06, -1.16);
  spoiler.rotation.x = 0.15;
  spoiler.castShadow = true;
  bodyVisual.add(spoiler);

  [-0.52, 0.52].forEach((x) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.18), darkMetalMat);
    strut.position.set(x, 0.8, -1.12);
    bodyVisual.add(strut);
  });

  const boostFlames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x3bf0ff });
  [-0.36, 0.36].forEach((x) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 10), darkMetalMat);
    pipe.rotation.x = Math.PI * 0.5 - 0.18;
    pipe.position.set(x, 0.55, -1.35);
    bodyVisual.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.78, 10), flameMat);
    flame.rotation.x = -Math.PI * 0.5;
    flame.position.set(x, 0.58, -1.85);
    flame.visible = false;
    bodyVisual.add(flame);
    boostFlames.push(flame);
  });

  const wheelMeshes = [];
  const frontSteerPivots = [];
  [
    { x: -0.95, y: 0.34, z: 0.98, radius: 0.34, front: true },
    { x: 0.95, y: 0.34, z: 0.98, radius: 0.34, front: true },
    { x: -0.98, y: 0.38, z: -0.88, radius: 0.38, front: false },
    { x: 0.98, y: 0.38, z: -0.88, radius: 0.38, front: false },
  ].forEach((cfg) => {
    const pivot = new THREE.Group();
    pivot.position.set(cfg.x, cfg.y, cfg.z);

    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.radius, cfg.radius, 0.32, 16),
      tireMat
    );
    tire.rotation.z = Math.PI * 0.5;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.radius * 0.56, cfg.radius * 0.56, 0.34, 12),
      rimMat
    );
    rim.rotation.z = Math.PI * 0.5;
    wheelGroup.add(rim);

    pivot.add(wheelGroup);
    root.add(pivot);
    wheelMeshes.push(wheelGroup);
    if (cfg.front) frontSteerPivots.push(pivot);
  });

  const penguin = build3DPenguin(def);
  penguin.group.position.set(0, 0.45, -0.08);
  bodyVisual.add(penguin.group);

  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.78, 22, 18),
    new THREE.MeshStandardMaterial({
      color: 0x5beaff,
      emissive: 0x19a8ff,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
    })
  );
  shieldMesh.position.set(0, 0.95, 0.08);
  shieldMesh.visible = false;
  root.add(shieldMesh);

  let wheelAngle = 0;

  function updateVisuals(dt, {
    speed,
    steerInput,
    driftDir,
    isBoosting,
    hasShield,
    jumpOffset,
    spinAngle,
    time,
  }) {
    wheelAngle += (speed * dt) / 0.36;
    for (let i = 0; i < wheelMeshes.length; i++) {
      wheelMeshes[i].rotation.x = wheelAngle;
    }

    const visualSteer = THREE.MathUtils.clamp(steerInput, -1, 1);
    for (let i = 0; i < frontSteerPivots.length; i++) {
      frontSteerPivots[i].rotation.y = THREE.MathUtils.lerp(
        frontSteerPivots[i].rotation.y,
        visualSteer * 0.42,
        0.25
      );
    }
    steeringWheel.rotation.z = -visualSteer * 0.65;

    bodyVisual.position.y = jumpOffset + Math.sin(time * 24) * Math.min(0.02, Math.abs(speed) * 0.0006);
    bodyVisual.rotation.y = THREE.MathUtils.lerp(bodyVisual.rotation.y, driftDir * 0.25, 0.18) + spinAngle;
    bodyVisual.rotation.z = THREE.MathUtils.lerp(bodyVisual.rotation.z, -visualSteer * 0.08, 0.15);

    // Penguin driver steering lean, head look & wing flapping
    penguin.group.rotation.z = THREE.MathUtils.lerp(penguin.group.rotation.z, visualSteer * 0.24, 0.16);
    penguin.head.rotation.y = THREE.MathUtils.lerp(penguin.head.rotation.y, visualSteer * 0.34, 0.16);
    const flap = isBoosting ? Math.sin(time * 24) * 0.42 : Math.sin(time * 7) * 0.09;
    penguin.leftWing.rotation.z = 0.38 + flap;
    penguin.rightWing.rotation.z = -0.38 - flap;

    const flamePulse = 0.8 + Math.sin(time * 45) * 0.25;
    for (let i = 0; i < boostFlames.length; i++) {
      boostFlames[i].visible = isBoosting;
      if (isBoosting) boostFlames[i].scale.set(1, flamePulse * 1.4, 1);
    }

    shieldMesh.visible = hasShield;
    if (hasShield) {
      shieldMesh.rotation.y += dt * 1.8;
      shieldMesh.scale.setScalar(1 + Math.sin(time * 8) * 0.035);
    }
  }

  return {
    mesh: root,
    updateVisuals,
  };
}
