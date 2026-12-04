import * as THREE from 'three';

function createFishMesh() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffc83b,
    emissive: 0xff8c00,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.45,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), bodyMat);
  body.scale.set(0.7, 0.85, 1.55);
  body.castShadow = true;
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 4), bodyMat);
  tail.rotation.x = Math.PI * 0.5;
  tail.position.z = -0.82;
  g.add(tail);

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x0b1220 })
  );
  eye.position.set(0.22, 0.12, 0.38);
  g.add(eye);

  return g;
}

export class CollectiblesManager {
  constructor(scene, fishPositions) {
    this.scene = scene;
    this.items = fishPositions.map((pos, idx) => {
      const mesh = createFishMesh();
      mesh.position.copy(pos);
      this.scene.add(mesh);
      return {
        id: `fish-${idx}`,
        basePos: pos.clone(),
        position: pos.clone(),
        mesh,
        active: true,
        respawnTimer: 0,
      };
    });
  }

  collectItem(item, player, effects, audio) {
    if (!item.active) return false;
    item.active = false;
    item.respawnTimer = 8.5;
    item.mesh.visible = false;

    player.addFish(1);
    if (effects) {
      effects.spawnBurst(item.position.x, item.position.y, item.position.z, 0xffd13b, 10, 7);
    }
    if (audio) {
      audio.playFishCollect();
    }
    return true;
  }

  update(dt, time, players, effects, audio) {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (!item.active) {
        item.respawnTimer -= dt;
        if (item.respawnTimer <= 0) {
          item.active = true;
          item.position.copy(item.basePos);
          item.mesh.position.copy(item.basePos);
          item.mesh.visible = true;
        }
        continue;
      }

      item.mesh.rotation.y = time * 2.6 + i;
      item.mesh.position.y = item.basePos.y + Math.sin(time * 3.5 + i) * 0.25;
      item.position.y = item.mesh.position.y;

      for (let pIdx = 0; pIdx < players.length; pIdx++) {
        const p = players[pIdx];
        const dx = p.position.x - item.position.x;
        const dz = p.position.z - item.position.z;
        const distSq = dx * dx + dz * dz;

        // Fish Magnet pulls nearby fish cleanly into kart!
        if (p.magnetTimer > 0 && distSq < 210) {
          item.position.x += dx * Math.min(1, dt * 8.5);
          item.position.z += dz * Math.min(1, dt * 8.5);
          item.mesh.position.x = item.position.x;
          item.mesh.position.z = item.position.z;
        }

        if (distSq < 4.8) {
          this.collectItem(item, p, effects, audio);
          break;
        }
      }
    }
  }

  respawnAll() {
    for (let i = 0; i < this.items.length; i++) {
      this.items[i].active = true;
      this.items[i].respawnTimer = 0;
      this.items[i].position.copy(this.items[i].basePos);
      this.items[i].mesh.position.copy(this.items[i].basePos);
      this.items[i].mesh.visible = true;
    }
  }

  reset() {
    this.respawnAll();
  }

  dispose() {
    for (let i = 0; i < this.items.length; i++) {
      this.scene.remove(this.items[i].mesh);
    }
  }
}
