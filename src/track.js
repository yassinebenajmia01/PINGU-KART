import * as THREE from 'three';

export const LEVEL_DEFS = {
  frostbite: {
    id: 'frostbite',
    name: 'Frostbite Circuit',
    icon: '🌲',
    desc: 'Sunny Alpine Forest • Wide Beginner Turns',
    roadColor: '#334d6e',
    curbA: '#1d7afc',
    curbB: '#ff3b5c',
    skyColor: 0x9fd8ff,
    fogColor: 0xbde4ff,
    fogDensity: 0.003,
    ambientIntensity: 0.95,
    sunIntensity: 1.45,
    roadWidth: 18,
    boostLocations: [
      { t: 0.11, lateral: 0 },
      { t: 0.33, lateral: -2.8 },
      { t: 0.69, lateral: 2.5 },
      { t: 0.88, lateral: 0 },
    ],
    iceLocations: [
      { t: 0.25, lateral: 2.4, radius: 3.4 },
      { t: 0.49, lateral: -2.2, radius: 3.8 },
      { t: 0.77, lateral: 0.5, radius: 3.5 },
    ],
    controlPoints: [
      [0, 0, 0],
      [0, 0.2, 58],
      [28, 1.5, 108],
      [82, 3.0, 118],
      [124, 2.2, 76],
      [114, 0.8, 24],
      [144, 1.4, -32],
      [132, 3.2, -96],
      [68, 2.4, -124],
      [8, 1.0, -96],
      [-48, 0.4, -112],
      [-96, 1.8, -74],
      [-82, 1.2, -16],
      [-34, 0.2, -46],
      [-4, 0, -48],
    ],
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Glacier',
    icon: '🌌',
    desc: 'Northern Lights Night • Extra Boost Pads',
    roadColor: '#1d3257',
    curbA: '#3bf0ff',
    curbB: '#a84cff',
    skyColor: 0x0b1736,
    fogColor: 0x132752,
    fogDensity: 0.0036,
    ambientIntensity: 0.75,
    sunIntensity: 1.1,
    roadWidth: 17.5,
    boostLocations: [
      { t: 0.08, lateral: 0 },
      { t: 0.24, lateral: 2.4 },
      { t: 0.42, lateral: -2.4 },
      { t: 0.58, lateral: 0 },
      { t: 0.76, lateral: 2.2 },
      { t: 0.91, lateral: 0 },
    ],
    iceLocations: [
      { t: 0.18, lateral: -2.5, radius: 3.5 },
      { t: 0.51, lateral: 2.6, radius: 3.6 },
      { t: 0.83, lateral: -1.8, radius: 3.4 },
    ],
    controlPoints: [
      [0, 0, 0],
      [4, 0.6, 62],
      [58, 2.2, 92],
      [112, 3.8, 56],
      [96, 1.4, -4],
      [138, 2.8, -62],
      [94, 4.0, -118],
      [24, 1.8, -94],
      [-28, 3.4, -128],
      [-98, 2.0, -92],
      [-112, 0.8, -28],
      [-64, 1.6, 22],
      [-78, 2.6, 76],
      [-28, 0.6, 46],
      [-8, 0, -46],
    ],
  },
  summit: {
    id: 'summit',
    name: 'Blizzard Summit',
    icon: '🏔️',
    desc: 'Steep Mountain Hills • Wild Obstacles',
    roadColor: '#3f5670',
    curbA: '#ff7b00',
    curbB: '#ffd13b',
    skyColor: 0x7cb6db,
    fogColor: 0xa8d4f0,
    fogDensity: 0.0044,
    ambientIntensity: 0.9,
    sunIntensity: 1.3,
    roadWidth: 17,
    boostLocations: [
      { t: 0.14, lateral: 0 },
      { t: 0.37, lateral: 0 },
      { t: 0.63, lateral: -2.5 },
      { t: 0.86, lateral: 2.2 },
    ],
    iceLocations: [
      { t: 0.22, lateral: 2.5, radius: 3.8 },
      { t: 0.45, lateral: 0, radius: 4.0 },
      { t: 0.68, lateral: 2.4, radius: 3.6 },
      { t: 0.91, lateral: -2.0, radius: 3.4 },
    ],
    controlPoints: [
      [0, 0, 0],
      [0, 2.8, 64],
      [44, 7.2, 114],
      [108, 8.8, 96],
      [132, 4.0, 32],
      [92, 1.2, -18],
      [136, 5.5, -78],
      [88, 9.0, -132],
      [18, 5.2, -108],
      [-48, 8.2, -124],
      [-108, 4.4, -76],
      [-94, 1.4, -10],
      [-128, 5.0, 48],
      [-66, 2.2, 52],
      [-12, 0.2, -52],
    ],
  },
};

function createRoadTexture(level) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = level.roadColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 238, 255, 0.08)' : 'rgba(20, 35, 58, 0.12)';
    ctx.fillRect(x, y, 4 + Math.random() * 8, 10 + Math.random() * 20);
  }

  ctx.fillStyle = '#e7f5ff';
  ctx.fillRect(0, 0, 34, 512);
  ctx.fillRect(478, 0, 34, 512);

  const stripes = 8;
  const stripeH = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? level.curbA : '#ffffff';
    ctx.fillRect(34, i * stripeH, 20, stripeH);
    ctx.fillStyle = i % 2 === 0 ? level.curbB : '#ffffff';
    ctx.fillRect(458, i * stripeH, 20, stripeH);
  }

  ctx.fillStyle = 'rgba(220, 244, 255, 0.55)';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(251, y, 10, 36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 46);
  tex.anisotropy = 4;
  return tex;
}

function createCheckerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const size = 32;
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#101828';
      ctx.fillRect(x * size, y * size, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBoostPadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#072a4a';
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = '#3bf0ff';
  ctx.lineWidth = 14;
  for (let y = 50; y <= 220; y += 72) {
    ctx.beginPath();
    ctx.moveTo(20, y + 26);
    ctx.lineTo(64, y - 14);
    ctx.lineTo(108, y + 26);
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffd13b';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 248);

  return new THREE.CanvasTexture(canvas);
}

export class RaceTrack {
  constructor(levelId = 'frostbite') {
    this.levelDef = LEVEL_DEFS[levelId] || LEVEL_DEFS.frostbite;
    this.levelId = this.levelDef.id;
    this.group = new THREE.Group();
    this.group.name = `Track_${this.levelId}`;

    this.roadWidth = this.levelDef.roadWidth;
    this.halfWidth = this.roadWidth * 0.5;
    this.sampleCount = 360;

    const controlPoints = this.levelDef.controlPoints.map(
      ([x, y, z]) => new THREE.Vector3(x, y, z)
    );
    this.curve = new THREE.CatmullRomCurve3(controlPoints, true, 'catmullrom', 0.45);
    this.totalLength = this.curve.getLength();

    this.samples = [];
    this.checkpoints = [];
    this.boostPads = [];
    this.icePatches = [];
    this.mysterySpawns = [];
    this.fishSpawns = [];

    this._precomputeSamples();
    this._buildRoadMesh();
    this._buildStartFinishAndCheckpoints();
    this._buildIceCave();
    this._buildBoostPads();
    this._buildIcePatches();
    this._buildMysterySpawns();
    this._buildFishSpawns();
    this._buildTrackSidePosts();
  }

  _precomputeSamples() {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.sampleCount; i++) {
      const t = i / this.sampleCount;
      const point = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
      this.samples.push({ t, point, tangent, right });
    }
  }

  getSampleAt(t) {
    const wrapped = ((t % 1) + 1) % 1;
    const point = this.curve.getPointAt(wrapped);
    const tangent = this.curve.getTangentAt(wrapped).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();
    return { t: wrapped, point, tangent, right };
  }

  getClosestTrackInfo(position, outObj = null) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.samples.length; i++) {
      const p = this.samples[i].point;
      const dx = position.x - p.x;
      const dz = position.z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }

    const s = this.samples[bestIdx];
    const dx = position.x - s.point.x;
    const dz = position.z - s.point.z;
    const lateral = dx * s.right.x + dz * s.right.z;

    const result = outObj || {};
    result.t = s.t;
    result.point = s.point;
    result.tangent = s.tangent;
    result.right = s.right;
    result.lateral = lateral;
    result.distance = Math.sqrt(bestDistSq);
    result.groundY = s.point.y;
    return result;
  }

  _buildRoadMesh() {
    const segments = this.sampleCount;
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const s = this.samples[i % segments];
      const leftPos = s.point.clone().addScaledVector(s.right, -this.halfWidth);
      const rightPos = s.point.clone().addScaledVector(s.right, this.halfWidth);

      positions.push(leftPos.x, leftPos.y + 0.04, leftPos.z);
      positions.push(rightPos.x, rightPos.y + 0.04, rightPos.z);
      normals.push(0, 1, 0, 0, 1, 0);
      const v = i / segments;
      uvs.push(0, v, 1, v);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);

    const roadMat = new THREE.MeshStandardMaterial({
      map: createRoadTexture(this.levelDef),
      roughness: 0.62,
      metalness: 0.08,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    const skirtMat = new THREE.MeshStandardMaterial({
      color: this.levelId === 'aurora' ? 0x628ec9 : 0xd9efff,
      roughness: 0.9,
    });
    const skirtPositions = [];
    const skirtIndices = [];
    const outerHalf = this.halfWidth + 2.8;

    for (let i = 0; i <= segments; i++) {
      const s = this.samples[i % segments];
      const l = s.point.clone().addScaledVector(s.right, -outerHalf);
      const r = s.point.clone().addScaledVector(s.right, outerHalf);
      skirtPositions.push(l.x, l.y - 0.18, l.z);
      skirtPositions.push(r.x, r.y - 0.18, r.z);
      if (i < segments) {
        const b = i * 2;
        skirtIndices.push(b, b + 1, b + 2);
        skirtIndices.push(b + 1, b + 3, b + 2);
      }
    }
    const skirtGeo = new THREE.BufferGeometry();
    skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(skirtPositions, 3));
    skirtGeo.setIndex(skirtIndices);
    skirtGeo.computeVertexNormals();
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    skirtMesh.receiveShadow = true;
    this.group.add(skirtMesh);
  }

  _buildStartFinishAndCheckpoints() {
    const gateDefs = [
      { t: 0.2, label: 'CP1', isFinish: false },
      { t: 0.4, label: 'CP2', isFinish: false },
      { t: 0.6, label: 'CP3', isFinish: false },
      { t: 0.8, label: 'CP4', isFinish: false },
      { t: 0.0, label: 'FINISH', isFinish: true },
    ];

    const checkerTex = createCheckerTexture();
    const pillarMat = new THREE.MeshStandardMaterial({ color: this.levelDef.curbB, roughness: 0.4 });
    const cpPillarMat = new THREE.MeshStandardMaterial({ color: this.levelDef.curbA, roughness: 0.4 });

    gateDefs.forEach((def, idx) => {
      const s = this.getSampleAt(def.t);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      this.checkpoints.push({
        index: idx,
        t: def.t,
        label: def.label,
        isFinish: def.isFinish,
        position: s.point.clone(),
        tangent: s.tangent.clone(),
        radius: this.halfWidth + 2.2,
      });

      if (def.isFinish) {
        const lineMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(this.roadWidth - 1.5, 3.0),
          new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.5 })
        );
        lineMesh.rotation.x = -Math.PI * 0.5;
        lineMesh.rotation.z = -yaw;
        lineMesh.position.copy(s.point).add(new THREE.Vector3(0, 0.07, 0));
        lineMesh.receiveShadow = true;
        this.group.add(lineMesh);

        const arch = new THREE.Group();
        arch.position.copy(s.point);
        arch.rotation.y = yaw;

        [-this.halfWidth - 0.3, this.halfWidth + 0.3].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 7.2, 12), pillarMat);
          post.position.set(x, 3.6, 0);
          post.castShadow = true;
          arch.add(post);
        });

        const banner = new THREE.Mesh(
          new THREE.BoxGeometry(this.roadWidth + 1.8, 1.8, 0.7),
          new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.35 })
        );
        banner.position.set(0, 6.8, 0);
        banner.castShadow = true;
        arch.add(banner);
        this.group.add(arch);
      } else {
        const cpGroup = new THREE.Group();
        cpGroup.position.copy(s.point);
        cpGroup.rotation.y = yaw;

        [-this.halfWidth - 0.3, this.halfWidth + 0.3].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 5.2, 10), cpPillarMat);
          post.position.set(x, 2.6, 0);
          post.castShadow = true;
          cpGroup.add(post);
        });

        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(this.roadWidth + 0.8, 0.45, 0.35),
          new THREE.MeshStandardMaterial({
            color: this.levelId === 'aurora' ? 0x52ffcb : 0x3bf0ff,
            emissive: this.levelId === 'aurora' ? 0x00d98b : 0x1680ff,
            emissiveIntensity: 0.75,
          })
        );
        bar.position.set(0, 5.1, 0);
        cpGroup.add(bar);
        this.group.add(cpGroup);
      }
    });
  }

  _buildIceCave() {
    const iceMat = new THREE.MeshStandardMaterial({
      color: this.levelId === 'aurora' ? 0x62f5ff : 0x99ebff,
      emissive: this.levelId === 'aurora' ? 0x1e60ff : 0x0b4c7a,
      emissiveIntensity: this.levelId === 'aurora' ? 0.55 : 0.25,
      roughness: 0.15,
      metalness: 0.15,
      transparent: true,
      opacity: 0.78,
    });

    const ribs = 7;
    for (let i = 0; i < ribs; i++) {
      const t = 0.54 + (i / (ribs - 1)) * 0.08;
      const s = this.getSampleAt(t);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(this.halfWidth + 0.6, 1.15, 8, 18, Math.PI),
        iceMat
      );
      arch.position.copy(s.point).add(new THREE.Vector3(0, 0.2, 0));
      arch.rotation.y = yaw;
      arch.castShadow = true;
      this.group.add(arch);
    }
  }

  _buildBoostPads() {
    const padTex = createBoostPadTexture();
    const padMat = new THREE.MeshBasicMaterial({ map: padTex });

    this.levelDef.boostLocations.forEach((loc) => {
      const s = this.getSampleAt(loc.t);
      const pos = s.point.clone().addScaledVector(s.right, loc.lateral);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 6.8), padMat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.rotation.z = -yaw;
      mesh.position.copy(pos).add(new THREE.Vector3(0, 0.08, 0));
      this.group.add(mesh);

      this.boostPads.push({
        position: pos,
        radius: 3.5,
        mesh,
      });
    });
  }

  _buildIcePatches() {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xaef2ff,
      emissive: 0x39b8ff,
      emissiveIntensity: 0.25,
      roughness: 0.06,
      metalness: 0.35,
      transparent: true,
      opacity: 0.85,
    });

    this.levelDef.iceLocations.forEach((p) => {
      const s = this.getSampleAt(p.t);
      const pos = s.point.clone().addScaledVector(s.right, p.lateral);
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(p.radius, 20), iceMat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.position.copy(pos).add(new THREE.Vector3(0, 0.075, 0));
      this.group.add(mesh);

      this.icePatches.push({
        position: pos,
        radius: p.radius,
      });
    });
  }

  _buildMysterySpawns() {
    const rows = [0.16, 0.38, 0.58, 0.78];
    rows.forEach((t) => {
      const s = this.getSampleAt(t);
      [-3.8, 0, 3.8].forEach((offset) => {
        const pos = s.point.clone().addScaledVector(s.right, offset);
        pos.y += 1.25;
        this.mysterySpawns.push(pos);
      });
    });
  }

  _buildFishSpawns() {
    for (let i = 0; i < 20; i++) {
      const t = 0.04 + (i / 20) * 0.92;
      const offset = ((i % 3) - 1) * 3.4;
      const s = this.getSampleAt(t);
      const pos = s.point.clone().addScaledVector(s.right, offset);
      pos.y += 0.95;
      this.fishSpawns.push(pos);
    }
  }

  _buildTrackSidePosts() {
    const postGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.3, 8);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4e2d, roughness: 0.85 });
    const lampMat = new THREE.MeshBasicMaterial({
      color: this.levelId === 'aurora' ? 0x52ffcb : 0xffe48f,
    });
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x2a3547, metalness: 0.5 });

    for (let i = 0; i < this.sampleCount; i += 6) {
      const s = this.samples[i];
      [-1, 1].forEach((side) => {
        const p = s.point.clone().addScaledVector(s.right, side * (this.halfWidth + 1.3));
        const post = new THREE.Mesh(postGeo, woodMat);
        post.position.set(p.x, p.y + 0.55, p.z);
        post.castShadow = true;
        this.group.add(post);
      });

      if (i % 24 === 0) {
        const side = (i / 24) % 2 === 0 ? 1 : -1;
        const lp = s.point.clone().addScaledVector(s.right, side * (this.halfWidth + 2.3));
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.8, 8), lampPoleMat);
        pole.position.set(lp.x, lp.y + 2.4, lp.z);
        pole.castShadow = true;
        this.group.add(pole);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), lampMat);
        bulb.position.set(lp.x, lp.y + 4.9, lp.z);
        this.group.add(bulb);
      }
    }
  }

  getStartTransforms() {
    const s = this.getSampleAt(0.992);
    const yaw = Math.atan2(s.tangent.x, s.tangent.z);
    return [
      {
        position: s.point.clone().addScaledVector(s.right, -2.8).add(new THREE.Vector3(0, 0.05, 0)),
        yaw,
      },
      {
        position: s.point.clone().addScaledVector(s.right, 2.8).add(new THREE.Vector3(0, 0.05, 0)),
        yaw,
      },
    ];
  }

  dispose() {
    this.group.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    });
  }
}
