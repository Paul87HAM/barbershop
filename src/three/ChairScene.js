import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '../lib/gsap.js';
import { BaseScene } from './BaseScene.js';

const TAU = Math.PI * 2;

/** Dark walnut grain, drawn once on a canvas. */
function woodTexture(anisotropy) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a2a18';
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 70; i++) {
    const y = Math.random() * 128;
    ctx.strokeStyle = `rgba(${Math.random() < 0.5 ? '25,12,6' : '120,74,44'},${0.15 + Math.random() * 0.3})`;
    ctx.lineWidth = 0.6 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.012 + i) * 3);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/** Fine leather grain used as a bump map. */
function leatherBump() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.random() * 60;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.filter = 'blur(1px)';
  ctx.drawImage(c, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * A classic hydraulic barber chair: chrome pedestal, oxblood-chocolate tufted leather,
 * walnut armrests and a chrome footrest. Tilts toward the cursor; tap it for a full spin.
 */
export class ChairScene extends BaseScene {
  build(anisotropy) {
    const leather = new THREE.MeshPhysicalMaterial({
      color: '#3b1d12',
      roughness: 0.5,
      bumpMap: leatherBump(),
      bumpScale: 0.6,
      clearcoat: 0.35,
      clearcoatRoughness: 0.45,
      sheen: 0.5,
      sheenColor: new THREE.Color('#9a6040'),
      sheenRoughness: 0.6,
    });
    const chrome = new THREE.MeshStandardMaterial({ color: '#e4ddd2', metalness: 1, roughness: 0.16 });
    const darkChrome = new THREE.MeshStandardMaterial({ color: '#8f877c', metalness: 1, roughness: 0.3 });
    const wood = new THREE.MeshPhysicalMaterial({ map: woodTexture(anisotropy), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    const rubber = new THREE.MeshStandardMaterial({ color: '#120d0a', roughness: 0.8 });
    const button = new THREE.MeshStandardMaterial({ color: '#24110a', roughness: 0.35, metalness: 0.2 });

    const g = this.model;
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      g.add(m);
      return m;
    };
    const bar = (a, b, r, mat) => {
      const from = new THREE.Vector3(...a);
      const to = new THREE.Vector3(...b);
      const len = from.distanceTo(to);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), mat);
      m.position.copy(from).add(to).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      g.add(m);
      return m;
    };

    // pedestal
    add(new THREE.CylinderGeometry(0.9, 0.95, 0.06, 64), rubber, 0, -1.48, 0);
    add(new THREE.CylinderGeometry(0.86, 0.9, 0.08, 64), chrome, 0, -1.41, 0);
    add(new THREE.CylinderGeometry(0.3, 0.55, 0.16, 48), chrome, 0, -1.3, 0);
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 40), darkChrome, 0, -1.08, 0);
    add(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 32), chrome, 0, -0.76, 0);
    // pump lever
    bar([0.22, -1.1, 0.1], [0.62, -0.92, 0.32], 0.025, chrome);
    add(new THREE.SphereGeometry(0.05, 20, 16), rubber, 0.62, -0.92, 0.32);

    // under-seat frame and chrome skirt
    add(new RoundedBoxGeometry(1.32, 0.12, 1.18, 3, 0.04), chrome, 0, -0.56, 0.02);
    add(new RoundedBoxGeometry(1.2, 0.08, 1.06, 3, 0.03), darkChrome, 0, -0.64, 0.02);

    // seat cushion with a rolled front edge
    add(new RoundedBoxGeometry(1.34, 0.3, 1.2, 6, 0.12), leather, 0, -0.36, 0.05);
    add(new THREE.CylinderGeometry(0.13, 0.13, 1.28, 32), leather, 0, -0.33, 0.62, 0, 0, Math.PI / 2);

    // backrest, slightly reclined, with tufted buttons
    const back = new THREE.Group();
    back.position.set(0, 0.42, -0.55);
    back.rotation.x = -0.16;
    g.add(back);
    const backPad = new THREE.Mesh(new RoundedBoxGeometry(1.26, 1.45, 0.26, 6, 0.12), leather);
    back.add(backPad);
    const backShell = new THREE.Mesh(new RoundedBoxGeometry(1.32, 1.5, 0.1, 4, 0.04), darkChrome);
    backShell.position.z = -0.16;
    back.add(backShell);
    const btnGeo = new THREE.SphereGeometry(0.03, 12, 10);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < (r % 2 ? 2 : 3); c++) {
        const b = new THREE.Mesh(btnGeo, button);
        const cols = r % 2 ? 2 : 3;
        b.position.set((c - (cols - 1) / 2) * 0.36, 0.42 - r * 0.38, 0.13);
        back.add(b);
      }
    }
    // headrest on a chrome stem
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 16), chrome);
    stem.position.set(0, 0.86, -0.04);
    back.add(stem);
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.28, 0.22, 5, 0.1), leather);
    head.position.set(0, 1.08, 0.02);
    back.add(head);

    // armrests: walnut tops on chrome side panels
    [-1, 1].forEach((s) => {
      add(new RoundedBoxGeometry(0.2, 0.11, 1.2, 4, 0.045), wood, s * 0.78, 0.02, 0.04);
      add(new RoundedBoxGeometry(0.07, 0.42, 0.92, 3, 0.025), chrome, s * 0.74, -0.24, 0.02);
      bar([s * 0.74, -0.04, 0.5], [s * 0.74, -0.5, 0.52], 0.025, chrome);
    });

    // footrest
    bar([-0.32, -0.6, 0.55], [-0.32, -1.02, 0.92], 0.03, chrome);
    bar([0.32, -0.6, 0.55], [0.32, -1.02, 0.92], 0.03, chrome);
    add(new RoundedBoxGeometry(0.96, 0.05, 0.36, 3, 0.02), chrome, 0, -1.04, 0.98, -0.12);
    for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.9, 0.012, 0.025), rubber, 0, -1.01, 0.86 + i * 0.08, -0.12);

    g.position.y = 0.1;
    this.shadow.scale.set(3, 0.55, 1);
    this.shadow.position.set(0, -1.42, -0.2);
  }

  onTap() {
    if (this.reduced) return;
    // the barber's flourish: one full spin of the chair
    const turn = Math.round(this.dragYaw / TAU) * TAU + TAU;
    gsap.to(this, { dragYaw: turn, duration: 1.4, ease: 'power3.inOut', overwrite: 'auto' });
    this.idle = 0;
  }

  frame(dt, t, { floatY }) {
    this.model.position.y = 0.1 - floatY * 0.5; // the chair is heavy: it barely floats
    this.shadow.material.opacity = 0.55 + this.glow * 0.1;
  }
}
