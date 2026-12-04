import * as THREE from 'three';
import { createPenguinModel } from './penguin.js';

/**
 * Procedural arcade racing kart with seated penguin driver,
 * steering front wheels, spinning tires, exhaust flames, and shield bubble.
 */
export function createKartModel({
  kartColor = '#1d7afc',
  penguinStyle = 'classic',
} = {}) {
  const root = new THREE.Group();
  root.name = 'KartRoot';

  const bodyVisual = new THREE.Group();
  root.add(bodyVisual);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: kartColor,
    roughness: 0.3,
    metalness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf4faff,
    roughness: 0.35,
    metalness: 0.15,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a2233,
    roughness: 0.5,
    metalness: 0.55,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x151821,
    roughness: 0.78,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xffd13b,
    roughness: 0.3,
    metalness: 0.6,
  });

  // Main Chassis Floor
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 2.5), primaryMat);
  chassis.position.set(0, 0.42, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyVisual.add(chassis);

  // Aerodynamic Nose Cone
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.72), trimMat);
  nose.position.set(0, 0.42, 1.38);
  nose.rotation.x = 0.14;
  nose.castShadow = true;
  bodyVisual.add(nose);

  // Front Bumper
  const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.55, 10), darkMetalMat);
  bumper.rotation.z = Math.PI * 0.5;
  bumper.position.set(0, 0.32, 1.72);
  bumper.castShadow = true;
  bodyVisual.add(bumper);

  // Side Pods
  [-0.86, 0.86].forEach((x) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 1.55), trimMat);
    pod.position.set(x, 0.42, -0.05);
    pod.castShadow = true;
    bodyVisual.add(pod);
  });

  // Seat Back
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.22), darkMetalMat);
  seatBack.position.set(0, 0.76, -0.58);
  seatBack.rotation.x = -0.18;
  seatBack.castShadow = true;
  bodyVisual.add(seatBack);

  // Steering Column + Wheel
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), darkMetalMat);
  steerCol.position.set(0, 0.72, 0.58);
  steerCol.rotation.x = 0.55;
  bodyVisual.add(steerCol);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16), darkMetalMat);
  steeringWheel.position.set(0, 0.92, 0.42);
  steeringWheel.rotation.x = -0.6;
  bodyVisual.add(steeringWheel);

  // Rear Spoiler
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

  // Twin Exhaust Pipes & Boost Flames
  const boostFlames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x3bf0ff });
  [-0.36, 0.36].forEach((x) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 10), darkMetalMat);
    pipe.rotation.x = Math.PI * 0.5 - 0.18;
    pipe.position.set(x, 0.55, -1.35);
    pipe.castShadow = true;
    bodyVisual.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 10), flameMat);
    flame.rotation.x = -Math.PI * 0.5;
    flame.position.set(x, 0.58, -1.85);
    flame.visible = false;
    bodyVisual.add(flame);
    boostFlames.push(flame);
  });

  // Wheels (Front pair have steering pivots)
  const wheelMeshes = [];
  const frontSteerPivots = [];
  const wheelConfigs = [
    { x: -0.95, y: 0.34, z: 0.98, radius: 0.34, front: true },
    { x: 0.95, y: 0.34, z: 0.98, radius: 0.34, front: true },
    { x: -0.98, y: 0.38, z: -0.88, radius: 0.38, front: false },
    { x: 0.98, y: 0.38, z: -0.88, radius: 0.38, front: false },
  ];

  wheelConfigs.forEach((cfg) => {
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
    wheelMeshes.push({ mesh: wheelGroup, radius: cfg.radius });
    if (cfg.front) frontSteerPivots.push(pivot);
  });

  // Seated Penguin Driver
  const penguin = createPenguinModel({
    accentColor: kartColor,
    style: penguinStyle,
  });
  penguin.mesh.position.set(0, 0.45, -0.08);
  penguin.mesh.scale.setScalar(0.95);
  bodyVisual.add(penguin.mesh);

  // Protective Ice Shield Bubble
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.78, 22, 18),
    new THREE.MeshStandardMaterial({
      color: 0x5beaff,
      emissive: 0x19a8ff,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
      wireframe: false,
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
    time,
    maxSpeed,
  }) {
    // Spin wheels proportionally to speed
    wheelAngle += (speed * dt) / 0.36;
    for (let i = 0; i < wheelMeshes.length; i++) {
      wheelMeshes[i].mesh.rotation.x = wheelAngle;
    }

    // Steer front wheels + steering wheel
    const visualSteer = THREE.MathUtils.clamp(steerInput, -1, 1);
    for (let i = 0; i < frontSteerPivots.length; i++) {
      frontSteerPivots[i].rotation.y = THREE.MathUtils.lerp(
        frontSteerPivots[i].rotation.y,
        visualSteer * 0.42,
        0.25
      );
    }
    steeringWheel.rotation.z = -visualSteer * 0.65;

    // Kart chassis drift yaw offset & subtle suspension bounce
    const targetDriftYaw = driftDir * 0.24;
    bodyVisual.rotation.y = THREE.MathUtils.lerp(bodyVisual.rotation.y, targetDriftYaw, 0.18);
    bodyVisual.rotation.z = THREE.MathUtils.lerp(bodyVisual.rotation.z, -visualSteer * 0.08, 0.15);
    bodyVisual.position.y = Math.sin(time * 24) * Math.min(0.02, Math.abs(speed) * 0.0006);

    // Exhaust boost flames
    const flamePulse = 0.8 + Math.sin(time * 45) * 0.25;
    for (let i = 0; i < boostFlames.length; i++) {
      boostFlames[i].visible = isBoosting;
      if (isBoosting) {
        boostFlames[i].scale.set(1, flamePulse * 1.35, 1);
      }
    }

    // Shield bubble
    shieldMesh.visible = hasShield;
    if (hasShield) {
      shieldMesh.rotation.y += dt * 1.8;
      const pulse = 1 + Math.sin(time * 8) * 0.035;
      shieldMesh.scale.setScalar(pulse);
    }

    penguin.updateAnimation(time, visualSteer, Math.abs(speed) / Math.max(1, maxSpeed), isBoosting);
  }

  return {
    mesh: root,
    updateVisuals,
  };
}
