import * as THREE from 'three';

export const TRACK_ORDER = ['html_circuit', 'div_desert', 'ul_jungle', 'browser_city'];

export const TRACK_DEFS = {
  html_circuit: {
    id: 'html_circuit',
    name: 'HTML Circuit',
    icon: '🏁',
    desc: 'Colorful Beginner Track • Wide Curves',
    roadColor: '#364463',
    curbA: '#1d7afc',
    curbB: '#ff3b5c',
    shoulderColor: '#7ee6ff',
    skyColor: 0x7fd4ff,
    fogColor: 0xb7ecff,
    fogDensity: 0.0024,
    groundColor: 0x56c768,
    ambientIntensity: 1.0,
    sunIntensity: 1.45,
    roadWidth: 19,
    ramps: [{ t: 0.34, lateral: 0 }],
    hurdles: [{ t: 0.62, lateral: -2.0 }],
    boostLocations: [
      { t: 0.14, lateral: 0 },
      { t: 0.48, lateral: 2.8 },
      { t: 0.84, lateral: 0 },
    ],
    controlPoints: [
      [0, 0, 0],
      [0, 0.2, 62],
      [34, 1.4, 114],
      [94, 2.5, 118],
      [132, 1.6, 68],
      [112, 0.5, 12],
      [142, 1.2, -46],
      [118, 2.4, -108],
      [54, 1.8, -122],
      [-6, 0.8, -94],
      [-68, 1.4, -110],
      [-104, 1.8, -62],
      [-76, 0.8, -8],
      [-32, 0.2, -44],
      [-6, 0, -52],
    ],
  },
  div_desert: {
    id: 'div_desert',
    name: 'DIV Desert',
    icon: '🏜️',
    desc: 'Golden Sand Dunes • Big Jump Ramps',
    roadColor: '#73583a',
    curbA: '#ffd13b',
    curbB: '#ff7b00',
    shoulderColor: '#ffe0a3',
    skyColor: 0xffc978,
    fogColor: 0xffe0ad,
    fogDensity: 0.0026,
    groundColor: 0xe8b968,
    ambientIntensity: 1.05,
    sunIntensity: 1.55,
    roadWidth: 18.5,
    ramps: [
      { t: 0.18, lateral: 0 },
      { t: 0.52, lateral: 2.2 },
      { t: 0.78, lateral: -2.2 },
    ],
    hurdles: [
      { t: 0.32, lateral: 1.8 },
      { t: 0.66, lateral: -1.8 },
    ],
    boostLocations: [
      { t: 0.12, lateral: 0 },
      { t: 0.46, lateral: 2.2 },
      { t: 0.72, lateral: -2.2 },
      { t: 0.90, lateral: 0 },
    ],
    controlPoints: [
      [0, 0, 0],
      [6, 0.5, 66],
      [56, 2.0, 116],
      [122, 3.6, 86],
      [142, 1.8, 18],
      [104, 0.8, -34],
      [136, 3.0, -96],
      [76, 4.2, -132],
      [10, 1.4, -104],
      [-52, 2.8, -124],
      [-114, 1.6, -78],
      [-94, 0.8, -14],
      [-122, 2.2, 46],
      [-64, 1.0, 48],
      [-10, 0, -52],
    ],
  },
  ul_jungle: {
    id: 'ul_jungle',
    name: 'UL Jungle',
    icon: '🌴',
    desc: 'Winding Canopy Curves • Log Hurdles',
    roadColor: '#4e4234',
    curbA: '#00d98b',
    curbB: '#ffd13b',
    shoulderColor: '#8ae89c',
    skyColor: 0x62d4b0,
    fogColor: 0x8de6c6,
    fogDensity: 0.0032,
    groundColor: 0x20753f,
    ambientIntensity: 0.95,
    sunIntensity: 1.35,
    roadWidth: 18,
    ramps: [{ t: 0.42, lateral: -1.8 }],
    hurdles: [
      { t: 0.24, lateral: 0 },
      { t: 0.56, lateral: 2.2 },
      { t: 0.82, lateral: -1.5 },
    ],
    boostLocations: [
      { t: 0.16, lateral: 0 },
      { t: 0.38, lateral: -1.8 },
      { t: 0.68, lateral: 2.4 },
      { t: 0.88, lateral: 0 },
    ],
    controlPoints: [
      [0, 0, 0],
      [4, 0.4, 58],
      [48, 2.2, 92],
      [104, 3.4, 54],
      [82, 1.2, -6],
      [136, 2.6, -54],
      [108, 3.8, -118],
      [34, 2.0, -98],
      [-16, 3.0, -132],
      [-92, 1.8, -104],
      [-116, 0.8, -36],
      [-64, 1.4, 16],
      [-84, 2.2, 72],
      [-30, 0.6, 44],
      [-8, 0, -48],
    ],
  },
  browser_city: {
    id: 'browser_city',
    name: 'Browser City',
    icon: '🌃',
    desc: 'Neon Night Metropolis • Turbo Highways',
    roadColor: '#1b2238',
    curbA: '#00e5ff',
    curbB: '#ff2e93',
    shoulderColor: '#526594',
    skyColor: 0x090d24,
    fogColor: 0x11193d,
    fogDensity: 0.0034,
    groundColor: 0x141b30,
    ambientIntensity: 0.85,
    sunIntensity: 1.15,
    roadWidth: 19,
    ramps: [
      { t: 0.28, lateral: 2.4 },
      { t: 0.64, lateral: -2.4 },
    ],
    hurdles: [
      { t: 0.44, lateral: 0 },
      { t: 0.76, lateral: 1.8 },
    ],
    boostLocations: [
      { t: 0.10, lateral: 0 },
      { t: 0.24, lateral: 2.4 },
      { t: 0.50, lateral: -2.5 },
      { t: 0.60, lateral: -2.4 },
      { t: 0.86, lateral: 0 },
    ],
    controlPoints: [
      [0, 0, 0],
      [0, 0.2, 72],
      [44, 1.8, 128],
      [118, 2.8, 122],
      [148, 1.4, 52],
      [112, 0.4, -12],
      [144, 2.2, -76],
      [96, 3.2, -132],
      [18, 1.6, -118],
      [-46, 0.8, -130],
      [-114, 2.0, -88],
      [-104, 1.2, -18],
      [-76, 2.4, 38],
      [-34, 0.6, 20],
      [-6, 0, -56],
    ],
  },
};

function createRoadTexture(def) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = def.roadColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 5, 16);
  }

  ctx.fillStyle = def.shoulderColor;
  ctx.fillRect(0, 0, 28, 512);
  ctx.fillRect(484, 0, 28, 512);

  const stripes = 8;
  const stripeH = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? def.curbA : '#ffffff';
    ctx.fillRect(28, i * stripeH, 22, stripeH);
    ctx.fillStyle = i % 2 === 0 ? def.curbB : '#ffffff';
    ctx.fillRect(462, i * stripeH, 22, stripeH);
  }

  ctx.fillStyle = def.id === 'browser_city' ? 'rgba(0, 229, 255, 0.7)' : 'rgba(255, 255, 255, 0.55)';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(251, y, 10, 36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 48);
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
  constructor(trackId = 'html_circuit') {
    this.trackDef = TRACK_DEFS[trackId] || TRACK_DEFS.html_circuit;
    this.trackId = this.trackDef.id;
    this.group = new THREE.Group();
    this.group.name = `Track_${this.trackId}`;

    this.roadWidth = this.trackDef.roadWidth;
    this.halfWidth = this.roadWidth * 0.5;
    this.sampleCount = 360;

    const controlPoints = this.trackDef.controlPoints.map(
      ([x, y, z]) => new THREE.Vector3(x, y, z)
    );
    this.curve = new THREE.CatmullRomCurve3(controlPoints, true, 'catmullrom', 0.45);
    this.totalLength = this.curve.getLength();

    this.samples = [];
    this.checkpoints = [];
    this.boostPads = [];
    this.ramps = [];
    this.hurdles = [];
    this.mysterySpawns = [];

    this._precomputeSamples();
    this._buildRoadMesh();
    this._buildStartFinishAndCheckpoints();
    this._buildBoostPads();
    this._buildRamps();
    this._buildHurdles();
    this._buildMysterySpawns();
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
      map: createRoadTexture(this.trackDef),
      roughness: 0.58,
      metalness: 0.1,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    this.group.add(roadMesh);

    const skirtMat = new THREE.MeshStandardMaterial({
      color: this.trackDef.shoulderColor,
      roughness: 0.85,
    });
    const skirtPositions = [];
    const skirtIndices = [];
    const outerHalf = this.halfWidth + 2.6;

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
    const pillarMat = new THREE.MeshStandardMaterial({ color: this.trackDef.curbB, roughness: 0.4 });
    const cpPillarMat = new THREE.MeshStandardMaterial({ color: this.trackDef.curbA, roughness: 0.4 });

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
        radius: this.halfWidth + 2.5,
      });

      if (def.isFinish) {
        const lineMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(this.roadWidth - 1.2, 3.2),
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
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 7.4, 12), pillarMat);
          post.position.set(x, 3.7, 0);
          post.castShadow = true;
          arch.add(post);
        });

        const banner = new THREE.Mesh(
          new THREE.BoxGeometry(this.roadWidth + 1.8, 1.9, 0.7),
          new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.35 })
        );
        banner.position.set(0, 6.9, 0);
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
            color: this.trackDef.curbA,
            emissive: this.trackDef.curbA,
            emissiveIntensity: 0.45,
          })
        );
        bar.position.set(0, 5.1, 0);
        cpGroup.add(bar);
        this.group.add(cpGroup);
      }
    });
  }

  _buildBoostPads() {
    const padTex = createBoostPadTexture();
    const padMat = new THREE.MeshBasicMaterial({ map: padTex });

    this.trackDef.boostLocations.forEach((loc) => {
      const s = this.getSampleAt(loc.t);
      const pos = s.point.clone().addScaledVector(s.right, loc.lateral);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.8), padMat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.rotation.z = -yaw;
      mesh.position.copy(pos).add(new THREE.Vector3(0, 0.08, 0));
      this.group.add(mesh);

      this.boostPads.push({ position: pos, radius: 3.6, mesh });
    });
  }

  _buildRamps() {
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      emissive: 0xff6d00,
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    this.trackDef.ramps.forEach((r) => {
      const s = this.getSampleAt(r.t);
      const pos = s.point.clone().addScaledVector(s.right, r.lateral);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      const rampGroup = new THREE.Group();
      rampGroup.position.copy(pos);
      rampGroup.rotation.y = yaw;

      // Sloped jump wedge
      const slab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.4, 5.5), rampMat);
      slab.rotation.x = -0.26;
      slab.position.set(0, 0.65, 0);
      slab.castShadow = true;
      rampGroup.add(slab);

      const arrow = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.2), stripeMat);
      arrow.rotation.x = -0.26;
      arrow.position.set(0, 0.9, 0.5);
      rampGroup.add(arrow);

      this.group.add(rampGroup);
      this.ramps.push({
        position: pos,
        radius: 3.3,
        launchVy: 13.5,
      });
    });
  }

  _buildHurdles() {
    // Low obstacles that karts can JUMP over with Space / Shift!
    const hurdleMat = new THREE.MeshStandardMaterial({
      color: this.trackId === 'ul_jungle' ? 0x6b4226 : 0xff3b5c,
      roughness: 0.65,
    });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, roughness: 0.4 });

    this.trackDef.hurdles.forEach((h) => {
      const s = this.getSampleAt(h.t);
      const pos = s.point.clone().addScaledVector(s.right, h.lateral);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);

      const hg = new THREE.Group();
      hg.position.copy(pos);
      hg.rotation.y = yaw;

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 5.4, 10), hurdleMat);
      bar.rotation.z = Math.PI * 0.5;
      bar.position.y = 0.42;
      bar.castShadow = true;
      hg.add(bar);

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.2, 10), stripeMat);
      ring.rotation.z = Math.PI * 0.5;
      ring.position.y = 0.42;
      hg.add(ring);

      this.group.add(hg);
      this.hurdles.push({
        position: pos,
        radius: 2.3,
        height: 0.65,
      });
    });
  }

  _buildMysterySpawns() {
    const rows = [0.16, 0.40, 0.60, 0.80];
    rows.forEach((t) => {
      const s = this.getSampleAt(t);
      [-4.2, 0, 4.2].forEach((offset) => {
        const pos = s.point.clone().addScaledVector(s.right, offset);
        pos.y += 1.25;
        this.mysterySpawns.push(pos);
      });
    });
  }

  _buildTrackSidePosts() {
    const postGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.3, 8);
    const postMat = new THREE.MeshStandardMaterial({
      color: this.trackId === 'browser_city' ? 0x263252 : 0x7a4e2d,
      roughness: 0.75,
    });
    const lampMat = new THREE.MeshBasicMaterial({
      color: this.trackId === 'browser_city' ? 0x00e5ff : 0xffe48f,
    });
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x2a3547, metalness: 0.5 });

    for (let i = 0; i < this.sampleCount; i += 6) {
      const s = this.samples[i];
      [-1, 1].forEach((side) => {
        const p = s.point.clone().addScaledVector(s.right, side * (this.halfWidth + 1.3));
        const post = new THREE.Mesh(postGeo, postMat);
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

  /**
   * 6-slot starting grid (2 columns x 3 rows) behind start/finish line.
   */
  getStartTransforms() {
    const slots = [];
    for (let row = 0; row < 3; row++) {
      const t = 0.992 - row * 0.015;
      const s = this.getSampleAt(t);
      const yaw = Math.atan2(s.tangent.x, s.tangent.z);
      [-2.8, 2.8].forEach((lat) => {
        slots.push({
          position: s.point.clone().addScaledVector(s.right, lat).add(new THREE.Vector3(0, 0.05, 0)),
          yaw,
        });
      });
    }
    return slots;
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
