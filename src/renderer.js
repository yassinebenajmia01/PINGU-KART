import * as THREE from 'three';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.quality = 'medium';
    this.applyQuality('medium');
    this.resize(this.width, this.height);
  }

  applyQuality(quality) {
    this.quality = quality;
    const maxDpr = quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.shadowMap.enabled = quality !== 'low';
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.renderer.setSize(this.width, this.height, false);
  }

  renderMenu(scene, menuCamera) {
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, this.width, this.height);
    this.renderer.render(scene, menuCamera);
  }

  renderRace(scene, cameras, isSplitScreen) {
    if (!isSplitScreen) {
      this.renderer.setScissorTest(false);
      this.renderer.setViewport(0, 0, this.width, this.height);
      this.renderer.render(scene, cameras[0]);
      return;
    }

    const halfW = Math.floor(this.width * 0.5);
    const rightW = this.width - halfW;
    const h = this.height;

    this.renderer.setScissorTest(true);

    // Player 1: Left Half
    this.renderer.setViewport(0, 0, halfW, h);
    this.renderer.setScissor(0, 0, halfW, h);
    this.renderer.render(scene, cameras[0]);

    // Player 2: Right Half
    this.renderer.setViewport(halfW, 0, rightW, h);
    this.renderer.setScissor(halfW, 0, rightW, h);
    this.renderer.render(scene, cameras[1]);

    this.renderer.setScissorTest(false);
  }

  dispose() {
    this.renderer.dispose();
  }
}
