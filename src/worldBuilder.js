import * as THREE from 'three';

function createStylizedTree(x, y, z, scale = 1, style = 'pine') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
  if (style === 'palm') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 6.5, 8), trunkMat);
    trunk.position.y = 3.2;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1fc763, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 3.2), leafMat);
      frond.position.set(Math.cos(ang) * 1.4, 6.2, Math.sin(ang) * 1.4);
      frond.rotation.y = -ang + Math.PI * 0.5;
      frond.rotation.x = 0.25;
      frond.castShadow = true;
      g.add(frond);
    }
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.5, 8), trunkMat);
    trunk.position.y = 1.2;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x26ab58, roughness: 0.75 });
    [
      { y: 3.2, r: 2.2 },
      { y: 4.8, r: 1.7 },
      { y: 6.1, r: 1.1 },
    ].forEach((t) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, 2.7, 10), leafMat);
      cone.position.y = t.y;
      cone.castShadow = true;
      g.add(cone);
    });
  }
  return g;
}

function createCactus(x, y, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const mat = new THREE.MeshStandardMaterial({ color: 0x28a745, roughness: 0.7 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 4.2, 10), mat);
  stem.position.y = 2.1;
  stem.castShadow = true;
  g.add(stem);

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 8), mat);
  armL.position.set(-0.85, 2.6, 0);
  armL.rotation.z = 0.4;
  g.add(armL);

  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.4, 8), mat);
  armR.position.set(0.85, 2.1, 0);
  armR.rotation.z = -0.4;
  g.add(armR);

  return g;
}

function createDivPyramid(x, y, z, size = 14) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd99b43, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x00c49a, roughness: 0.4 });

  // Stepped square <div> pyramid
  for (let i = 0; i < 4; i++) {
    const w = size * (1 - i * 0.22);
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, w), i === 3 ? trimMat : sandMat);
    step.position.y = 1.3 + i * 2.5;
    step.castShadow = true;
    step.receiveShadow = true;
    g.add(step);
  }
  return g;
}

function createSkyscraper(x, y, z, w, h, d, neonColor) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x162040,
    roughness: 0.35,
    metalness: 0.5,
  });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
  tower.position.y = h * 0.5;
  tower.castShadow = true;
  g.add(tower);

  // Glowing neon horizontal trim bands
  const neonMat = new THREE.MeshBasicMaterial({ color: neonColor });
  for (let bandY = 5; bandY < h - 2; bandY += 7) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35), neonMat);
    band.position.y = bandY;
    g.add(band);
  }
  return g;
}

function createBrowserBillboard(text, bgHex, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 26);

  // Browser dots
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + i * 16, 13, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 124);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 76);

  return new THREE.CanvasTexture(canvas);
}

export function buildTrackWorld(track) {
  const def = track.trackDef;
  const id = track.trackId;
  const isCity = id === 'browser_city';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.skyColor);
  scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(
    isCity ? 0x62a8ff : 0xffffff,
    def.groundColor,
    def.ambientIntensity
  );
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(isCity ? 0x99d6ff : 0xfff7e2, def.sunIntensity);
  dirLight.position.set(110, 150, 90);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 20;
  dirLight.shadow.camera.far = 420;
  const d = 180;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0006;
  scene.add(dirLight);

  // Ground
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(460, 48),
    new THREE.MeshStandardMaterial({ color: def.groundColor, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = -0.45;
  ground.receiveShadow = true;
  scene.add(ground);

  // Distant Horizon Hills / City Skyline
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const dist = 235 + (i % 3) * 24;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;

    if (isCity) {
      const neonColors = [0x00e5ff, 0xff2e93, 0xffd13b, 0x9b51e0];
      scene.add(createSkyscraper(x, -0.4, z, 20, 42 + (i % 5) * 16, 20, neonColors[i % 4]));
    } else if (id === 'div_desert') {
      scene.add(createDivPyramid(x, -0.4, z, 28));
    } else {
      const hillColor = id === 'ul_jungle' ? 0x15522c : 0x45a358;
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(34, 42 + (i % 4) * 14, 7),
        new THREE.MeshStandardMaterial({ color: hillColor, roughness: 0.9 })
      );
      hill.position.set(x, 18, z);
      scene.add(hill);
    }
  }

  // Stars for Browser City
  if (isCity) {
    const starPositions = new Float32Array(280 * 3);
    for (let i = 0; i < 280; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 210 + Math.random() * 140;
      starPositions[i * 3] = Math.cos(ang) * rad;
      starPositions[i * 3 + 1] = 45 + Math.random() * 130;
      starPositions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5 })));
  }

  const isNearTrack = (x, z, minClearance) => track.getClosestTrackInfo({ x, z }).distance < minClearance;

  // Scenery Props safely outside track
  const rockMat = new THREE.MeshStandardMaterial({
    color: id === 'div_desert' ? 0xc27d38 : 0x7b8c9e,
    roughness: 0.85,
  });

  for (let i = 0; i < 115; i++) {
    const angle = i * 2.39996;
    const radius = 26 + ((i * 19) % 175);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (isNearTrack(x, z, track.halfWidth + 7.5)) continue;

    if (isCity) {
      const neonColors = [0x00e5ff, 0xff2e93, 0xffd13b, 0x00ffaa];
      scene.add(createSkyscraper(x, -0.4, z, 8 + (i % 3) * 3, 16 + (i % 4) * 9, 8 + (i % 2) * 3, neonColors[i % 4]));
    } else if (id === 'div_desert') {
      if (i % 4 === 0) {
        scene.add(createDivPyramid(x, -0.4, z, 9 + (i % 3) * 3));
      } else {
        scene.add(createCactus(x, -0.4, z, 0.9 + (i % 3) * 0.25));
      }
    } else if (id === 'ul_jungle') {
      if (i % 6 === 0) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 0), rockMat);
        rock.position.set(x, 0.6, z);
        rock.castShadow = true;
        scene.add(rock);
      } else {
        scene.add(createStylizedTree(x, -0.4, z, 0.9 + (i % 4) * 0.25, 'palm'));
      }
    } else {
      // HTML Circuit
      if (i % 6 === 0) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), rockMat);
        rock.position.set(x, 0.5, z);
        scene.add(rock);
      } else {
        scene.add(createStylizedTree(x, -0.4, z, 0.85 + (i % 4) * 0.25, 'pine'));
      }
    }
  }

  // Trackside Browser Billboards / HTML Monument Signs
  const billboardTexts =
    id === 'browser_city'
      ? ['200 OK', '404 FAST', '<TURBO/>', 'HTTP/3']
      : id === 'div_desert'
        ? ['<DIV>', 'FLEXBOX', 'GRID-X', 'RAMPS!']
        : id === 'ul_jungle'
          ? ['<UL>', '<LI> GO!', 'JUNGLE', 'JUMP!']
          : ['<HTML>', '<BODY>', 'PINGU', 'KART!'];

  const signFloats = [];
  billboardTexts.forEach((txt, idx) => {
    const t = 0.1 + idx * 0.23;
    const s = track.getSampleAt(t);
    const side = idx % 2 === 0 ? 1 : -1;
    const pos = s.point.clone().addScaledVector(s.right, side * (track.halfWidth + 5.5));
    const yaw = Math.atan2(s.tangent.x, s.tangent.z);

    const signGroup = new THREE.Group();
    signGroup.position.set(pos.x, pos.y + 4.8, pos.z);
    signGroup.rotation.y = yaw + Math.PI * 0.5 * side;

    const tex = createBrowserBillboard(txt, '#14203d', def.curbA);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 3.5, 0.4),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    signGroup.add(board);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.25, 5.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x2a3547 })
    );
    post.position.y = -3.6;
    signGroup.add(post);

    scene.add(signGroup);
    signFloats.push({ group: signGroup, baseY: pos.y + 4.8, phase: idx * 1.4 });
  });

  // Track-Edge Moving Obstacles (Bouncing Boulders / Crates on select curves)
  const roadObstacles = [];
  const movingTs = id === 'div_desert' || id === 'browser_city' ? [0.22, 0.56, 0.80] : [0.56, 0.80];
  const obsMat = new THREE.MeshStandardMaterial({
    color: id === 'browser_city' ? 0xff2e93 : id === 'div_desert' ? 0xe08d3c : 0x705030,
    emissive: id === 'browser_city' ? 0x6b0040 : 0x000000,
    roughness: 0.5,
  });

  movingTs.forEach((t, idx) => {
    const s = track.getSampleAt(t);
    const obsMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), obsMat);
    obsMesh.castShadow = true;
    obsMesh.position.copy(s.point).add(new THREE.Vector3(0, 1.05, 0));
    scene.add(obsMesh);

    roadObstacles.push({
      mesh: obsMesh,
      position: obsMesh.position.clone(),
      centerPos: s.point.clone(),
      rightVec: s.right.clone(),
      sweepAmp: track.halfWidth - 2.6,
      sweepSpeed: 1.25 + idx * 0.35,
      phase: idx * 2.0,
      radius: 1.3,
      hitCooldown: 0,
      moving: true,
    });
  });

  scene.add(track.group);

  function updateEnvironment(dt, time) {
    for (let i = 0; i < signFloats.length; i++) {
      const sf = signFloats[i];
      sf.group.position.y = sf.baseY + Math.sin(time * 2.0 + sf.phase) * 0.28;
    }
    for (let i = 0; i < roadObstacles.length; i++) {
      const obs = roadObstacles[i];
      if (!obs.moving) continue;
      const offset = Math.sin(time * obs.sweepSpeed + obs.phase) * obs.sweepAmp;
      obs.position.copy(obs.centerPos).addScaledVector(obs.rightVec, offset);
      obs.position.y = obs.centerPos.y + 1.05;
      obs.mesh.position.copy(obs.position);
      obs.mesh.rotation.y += dt * 1.8;
    }
  }

  return {
    scene,
    dirLight,
    roadObstacles,
    updateEnvironment,
  };
}
