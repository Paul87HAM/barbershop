import * as THREE from 'three';

/**
 * A small procedural room for reflections: dark wood walls lit by warm amber softboxes,
 * like a barbershop or café after dark. Baked into a PMREM so chrome, leather and glaze
 * pick up long, soft highlights.
 */
export function createEnvironment(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#2a1a10');

  const panel = (w, h, pos, intensity, color) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };

  panel(3, 14, [-9, 2, 3], 5, '#ffe2bd'); // tall warm strip, left
  panel(2.2, 14, [9, 3, 1], 3.2, '#ffcf98'); // amber strip, right
  panel(12, 3, [0, 10, 1], 4, '#fff1dc'); // overhead lamp
  panel(18, 3, [0, -6, 7], 0.9, '#8a5a36'); // wood bounce from the floor
  panel(9, 9, [0, 2, -11], 0.8, '#6b4428'); // back wall
  panel(1.6, 9, [5, 1, 9], 2.4, '#ffe9cc'); // front accent

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  room.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return target.texture;
}

/** Soft round sprite texture (contact shadows, steam). */
export function radialTexture(stops = [[0, 1], [0.4, 0.4], [1, 0]]) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
