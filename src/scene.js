import * as THREE from 'three';

function createSnowman(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 0.6 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xff7b1a, roughness: 0.4 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.6 });

  const b1 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), snowMat);
  b1.position.y = 0.95;
  b1.castShadow = true;
  g.add(b1);

  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 12), snowMat);
  b2.position.y = 2.25;
  b2.castShadow = true;
  g.add(b2);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), snowMat);
  head.position.y = 3.25;
  head.castShadow = true;
  g.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 8), carrotMat);
  nose.rotation.x = Math.PI * 0.5;
  nose.position.set(0, 3.25, 0.56);
  g.add(nose);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.11, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI * 0.5;
  scarf.position.y = 2.82;
  g.add(scarf);

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 14), darkMat);
  hatBrim.position.y = 3.7;
  g.add(hatBrim);

  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.55, 14), darkMat);
  hatTop.position.y = 3.98;
  hatTop.castShadow = true;
  g.add(hatTop);

  return g;
}

function createIgloo(x, y, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const iceBlockMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: 0.72 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x0b1f3a, roughness: 0.9 });

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    iceBlockMat
  );
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 2.6, 12), iceBlockMat);
  tunnel.rotation.x = Math.PI * 0.5;
  tunnel.position.set(0, 1.0, 3.6);
  tunnel.castShadow = true;
  g.add(tunnel);

  const doorway = new THREE.Mesh(new THREE.CircleGeometry(1.0, 12), doorMat);
  doorway.position.set(0, 1.0, 4.92);
  g.add(doorway);

  return g;
}

function createPineTree(x, y, z, scale = 1, isNight = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x623d22, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x0f494e : 0x165e46,
    roughness: 0.8,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf4faff, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.4, 8), trunkMat);
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 3.1, r: 2.3, h: 3.0 },
    { y: 4.8, r: 1.8, h: 2.6 },
    { y: 6.2, r: 1.25, h: 2.2 },
  ];

  tiers.forEach((tier) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 10), leafMat);
    cone.position.y = tier.y;
    cone.castShadow = true;
    g.add(cone);

    const snowTip = new THREE.Mesh(new THREE.ConeGeometry(tier.r * 0.62, tier.h * 0.45, 10), snowCapMat);
    snowTip.position.y = tier.y + tier.h * 0.29;
    g.add(snowTip);
  });

  return g;
}

export function buildWinterScene(track) {
  const def = track.levelDef;
  const isNight = track.levelId === 'aurora';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.skyColor);
  scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(
    isNight ? 0x66f7d8 : 0xeef8ff,
    isNight ? 0x172b52 : 0x3b638c,
    def.ambientIntensity
  );
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(isNight ? 0x9ef7ff : 0xfff7e8, def.sunIntensity);
  dirLight.position.set(110, 150, 90);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 20;
  dirLight.shadow.camera.far = 420;
  const d = 175;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0006;
  scene.add(dirLight);

  // Aurora Borealis Glowing Ribbons + Stars for Aurora Glacier level
  const auroraMeshes = [];
  if (isNight) {
    const ribbonColors = [0x3bf0ff, 0x26ffa6, 0xb85cff];
    for (let i = 0; i < 3; i++) {
      const ribbon = new THREE.Mesh(
        new THREE.TorusGeometry(135 + i * 24, 3.8, 8, 42, Math.PI * 1.1),
        new THREE.MeshBasicMaterial({
          color: ribbonColors[i],
          transparent: true,
          opacity: 0.42,
        })
      );
      ribbon.position.set(0, 68 + i * 10, -40);
      ribbon.rotation.x = 0.65;
      ribbon.rotation.z = -0.4 + i * 0.35;
      scene.add(ribbon);
      auroraMeshes.push(ribbon);
    }

    // Starfield
    const starPositions = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 220 + Math.random() * 140;
      starPositions[i * 3] = Math.cos(ang) * rad;
      starPositions[i * 3 + 1] = 45 + Math.random() * 140;
      starPositions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5 })));
  }

  // Snowy Ground Plane
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(460, 48),
    new THREE.MeshStandardMaterial({
      color: isNight ? 0x89b3db : 0xe6f3ff,
      roughness: 0.95,
    })
  );
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = -0.45;
  ground.receiveShadow = true;
  scene.add(ground);

  // Frozen Lakes
  const lakeMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x26b6ff : 0x7fd8ff,
    emissive: isNight ? 0x0a386b : 0x000000,
    roughness: 0.12,
    metalness: 0.35,
  });
  [
    { x: 45, z: 32, rx: 32, rz: 22 },
    { x: -135, z: 25, rx: 38, rz: 28 },
    { x: 52, z: -58, rx: 24, rz: 18 },
  ].forEach((lk) => {
    const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 28), lakeMat);
    lake.rotation.x = -Math.PI * 0.5;
    lake.scale.set(lk.rx, lk.rz, 1);
    lake.position.set(lk.x, -0.35, lk.z);
    lake.receiveShadow = true;
    scene.add(lake);
  });

  // Distant Mountain Ring
  const mountainMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x2f4d78 : 0x7296bd,
    roughness: 0.9,
  });
  const peakMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.85 });
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const dist = 235 + (i % 3) * 28;
    const h = (track.levelId === 'summit' ? 62 : 42) + (i % 4) * 18;
    const r = 28 + (i % 3) * 10;
    const mx = Math.cos(angle) * dist;
    const mz = Math.sin(angle) * dist;

    const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mountainMat);
    mtn.position.set(mx, h * 0.45, mz);
    scene.add(mtn);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.48, h * 0.45, 7), peakMat);
    cap.position.set(mx, h * 0.72, mz);
    scene.add(cap);
  }

  const isNearTrack = (x, z, minClearance) => {
    const info = track.getClosestTrackInfo({ x, z });
    return info.distance < minClearance;
  };

  // Pine Trees & Glowing Crystals (Aurora) / Snow Rocks
  const rockMat = new THREE.MeshStandardMaterial({
    color: isNight ? 0x45f0ff : 0x8599ad,
    emissive: isNight ? 0x0b588f : 0x000000,
    roughness: isNight ? 0.25 : 0.88,
  });
  for (let i = 0; i < 120; i++) {
    const angle = i * 2.39996;
    const radius = 26 + ((i * 19) % 175);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    if (isNearTrack(x, z, track.halfWidth + 7.5)) continue;

    if (i % 5 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6 + (i % 3) * 0.7, 0), rockMat);
      rock.position.set(x, 0.5, z);
      rock.castShadow = true;
      rock.receiveShadow = true;
      scene.add(rock);
    } else {
      scene.add(createPineTree(x, -0.4, z, 0.85 + (i % 4) * 0.28, isNight));
    }
  }

  // Igloos
  [
    { x: 48, z: 62, rot: -0.8 },
    { x: -34, z: -8, rot: 0.5 },
    { x: 84, z: -80, rot: -2.1 },
    { x: -128, z: -45, rot: 1.2 },
  ].forEach((ig) => {
    if (!isNearTrack(ig.x, ig.z, track.halfWidth + 6.5)) {
      scene.add(createIgloo(ig.x, -0.4, ig.z, ig.rot));
    }
  });

  // Interactive Road Obstacles: Static edge snowmen + Moving sliding giant snowballs!
  const roadObstacles = [];
  const edgeObstacleTs = [0.29, 0.64, 0.84];
  edgeObstacleTs.forEach((t, idx) => {
    const s = track.getSampleAt(t);
    const side = idx % 2 === 0 ? 1 : -1;
    const pos = s.point.clone().addScaledVector(s.right, side * (track.halfWidth - 2.3));
    const snowman = createSnowman(pos.x, pos.y, pos.z);
    snowman.scale.setScalar(0.85);
    scene.add(snowman);
    roadObstacles.push({
      mesh: snowman,
      position: pos,
      radius: 1.35,
      hitCooldown: 0,
      moving: false,
    });
  });

  // Moving Giant Snowball Boulders that sweep gently across wide track zones
  const movingTs = track.levelId === 'summit' ? [0.19, 0.47, 0.75] : [0.47, 0.75];
  const boulderMat = new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.75 });
  movingTs.forEach((t, idx) => {
    const s = track.getSampleAt(t);
    const boulder = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 12), boulderMat);
    boulder.castShadow = true;
    boulder.position.copy(s.point).add(new THREE.Vector3(0, 1.35, 0));
    scene.add(boulder);

    roadObstacles.push({
      mesh: boulder,
      position: boulder.position.clone(),
      centerPos: s.point.clone(),
      rightVec: s.right.clone(),
      sweepAmp: track.halfWidth - 2.4,
      sweepSpeed: 1.35 + idx * 0.35,
      phase: idx * 2.1,
      radius: 1.35,
      hitCooldown: 0,
      moving: true,
    });
  });

  // Scenic Snowmen outside the track
  [
    { x: 18, z: 12 },
    { x: -24, z: 32 },
    { x: 96, z: 45 },
    { x: -58, z: -56 },
  ].forEach((sm) => {
    if (!isNearTrack(sm.x, sm.z, track.halfWidth + 5)) {
      scene.add(createSnowman(sm.x, -0.4, sm.z));
    }
  });

  scene.add(track.group);

  function updateEnvironment(dt, time) {
    for (let i = 0; i < auroraMeshes.length; i++) {
      auroraMeshes[i].rotation.y = Math.sin(time * 0.25 + i) * 0.2;
    }
    for (let i = 0; i < roadObstacles.length; i++) {
      const obs = roadObstacles[i];
      if (!obs.moving) continue;
      const offset = Math.sin(time * obs.sweepSpeed + obs.phase) * obs.sweepAmp;
      obs.position.copy(obs.centerPos).addScaledVector(obs.rightVec, offset);
      obs.position.y = obs.centerPos.y + 1.35;
      obs.mesh.position.copy(obs.position);
      obs.mesh.rotation.z -= Math.cos(time * obs.sweepSpeed + obs.phase) * dt * 2.4;
    }
  }

  return {
    scene,
    dirLight,
    roadObstacles,
    updateEnvironment,
  };
}
