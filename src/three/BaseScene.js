import * as THREE from 'three';
import { gsap } from '../lib/gsap.js';
import { pose, stageVisibility } from '../lib/stage.js';
import { createEnvironment, radialTexture } from './environment.js';

const TAU = Math.PI * 2;
// Pointer events starting on these never rotate the 3D object.
const UI_SELECTOR = 'button, a, input, select, textarea, label, [role="dialog"], [data-no-stage]';

/**
 * Everything the barber chair and the coffee cup have in common: renderer, warm studio
 * lighting, pointer tilt, drag-to-turn with inertia, tap, scroll-driven placement (`pose`)
 * and fading out when the page hides the object. Subclasses implement `build()` and `frame()`.
 */
export class BaseScene {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.reduced = opts.reducedMotion;
    this.low = opts.lowPower;
    this.coarse = opts.coarse;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.low, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.low ? 1.5 : 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    this.camera.position.set(0, 0.4, 10);
    this.camera.lookAt(0, 0, 0);
    this.scene.environment = createEnvironment(this.renderer);
    this.scene.environmentIntensity = 0.9;

    // warm key light that follows the pointer, a cool-neutral rim, and a soft fill
    this.hemi = new THREE.HemisphereLight('#ffe9d0', '#2a160c', 0.55);
    this.key = new THREE.DirectionalLight('#ffd9a8', 2.2);
    this.key.position.set(3, 4, 5);
    this.rim = new THREE.DirectionalLight('#f3e2cc', 1.4);
    this.rim.position.set(-4, 3, -4);
    // a small amber "lamp" that glides with the cursor: the reactive light
    this.lamp = new THREE.PointLight('#ffb25e', 6, 7, 1.6);
    this.lamp.position.set(1.5, 1.5, 3);
    this.scene.add(this.hemi, this.key, this.rim, this.lamp);

    this.root = new THREE.Group();
    this.model = new THREE.Group();
    this.root.add(this.model);
    this.scene.add(this.root);

    this.shadowTex = radialTexture();
    this.shadow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.shadowTex, color: '#000000', transparent: true, opacity: 0.55, depthWrite: false })
    );
    this.root.add(this.shadow);

    this.build(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));

    // state
    this.clock = new THREE.Clock();
    this.time = 0;
    this.ptr = new THREE.Vector2();
    this.ptrS = new THREE.Vector2();
    this.zero = new THREE.Vector2();
    this.auto = new THREE.Vector2();
    this.pointerActive = false;
    this.overUI = false;
    this.hover = false;
    this.glow = 0; // eased hover amount, drives the reactive light
    this.dragYaw = 0;
    this.dragVel = 0;
    this.idle = 0;
    this.drag = { active: false, lastX: 0, lastT: 0, moved: 0 };
    this.fit = 1;
    this.opacityApplied = '';
    this.raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();

    this._bind();
    this.resize();
    if (import.meta.env.DEV) window.__hartleyScene = this;
  }

  /* ------------------------------------------------- subclass hooks */
  build() {}
  frame() {}
  onTap() {}

  /* ----------------------------------------------------------- events */
  _bind() {
    this._onMove = (e) => {
      this._setNdc(e);
      this.ptr.copy(this._ndc);
      this.pointerActive = e.pointerType !== 'touch';
      this.overUI = !!e.target.closest?.(UI_SELECTOR);
      if (this.drag.active) {
        const now = performance.now();
        const dx = e.clientX - this.drag.lastX;
        const dt = Math.max(8, now - this.drag.lastT) / 1000;
        this.drag.lastX = e.clientX;
        this.drag.lastT = now;
        this.drag.moved += Math.abs(dx) + Math.abs(e.movementY || 0);
        this.dragYaw += dx * 0.009;
        this.dragVel = THREE.MathUtils.lerp(this.dragVel, (dx * 0.009) / dt, 0.5);
        this.idle = 0;
      }
    };
    this._onDown = (e) => {
      if (e.button > 0 || e.target.closest?.(UI_SELECTOR) || stageVisibility() < 0.3) return;
      this._setNdc(e);
      if (!this._hit(this._ndc)) return;
      this.drag = { active: true, lastX: e.clientX, lastT: performance.now(), moved: 0 };
      this.dragVel = 0;
      this.idle = 0;
      document.documentElement.classList.add('is-dragging');
    };
    this._onUp = () => {
      if (!this.drag.active) return;
      const { moved } = this.drag;
      this.drag.active = false;
      this.idle = 0;
      document.documentElement.classList.remove('is-dragging');
      if (moved < 6) this.onTap();
    };
    // the browser took over (e.g. a touch became a scroll): end the drag without counting a tap
    this._onCancel = () => {
      this.drag.active = false;
      document.documentElement.classList.remove('is-dragging');
    };
    this._onLeave = () => (this.pointerActive = false);
    this._onResize = () => this.resize();
    window.addEventListener('pointermove', this._onMove, { passive: true });
    window.addEventListener('pointerdown', this._onDown, { passive: true });
    window.addEventListener('pointerup', this._onUp, { passive: true });
    window.addEventListener('pointercancel', this._onCancel, { passive: true });
    document.addEventListener('pointerleave', this._onLeave);
    window.addEventListener('resize', this._onResize);
  }

  _setNdc(e) {
    this._ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  }

  _hit(ndc) {
    this.root.updateMatrixWorld(true);
    this.raycaster.setFromCamera(ndc, this.camera);
    return this.raycaster.intersectObject(this.model, true).length > 0;
  }

  /* ----------------------------------------------------------- public */
  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.fit = THREE.MathUtils.clamp(0.55 + (w / h) * 0.6, 0.72, 1);
  }

  start() {
    this.clock.start();
    this.renderer.setAnimationLoop(() => this._tick());
  }

  /** Turn by `delta` radians (used by the on-screen rotate buttons and taps). */
  rotateBy(delta) {
    this.idle = 0;
    gsap.to(this, { dragYaw: this.dragYaw + delta, duration: this.reduced ? 0.01 : 1.1, ease: 'power3.inOut', overwrite: 'auto' });
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    gsap.killTweensOf(this);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerdown', this._onDown);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onCancel);
    document.removeEventListener('pointerleave', this._onLeave);
    window.removeEventListener('resize', this._onResize);
    document.documentElement.classList.remove('is-dragging');
    delete document.documentElement.dataset.stageHover;
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach((m) => {
        Object.values(m).forEach((v) => v?.isTexture && v.dispose());
        m.dispose();
      });
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  /* ------------------------------------------------------------ frame */
  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    const t = this.time;
    const html = document.documentElement;

    const vis = stageVisibility();
    const shown = vis.toFixed(3);
    if (this.opacityApplied !== shown) {
      this.canvas.style.opacity = shown;
      this.opacityApplied = shown;
    }
    if (vis < 0.3) {
      if (this.drag.active) {
        this.drag.active = false;
        html.classList.remove('is-dragging');
      }
      if (html.dataset.stageHover) delete html.dataset.stageHover;
    }
    if (vis < 0.004) return; // hidden: skip the work entirely

    // pointer smoothing; touch screens get a slow automatic sway instead of a cursor
    let target = this.zero;
    if (this.coarse) target = this.auto.set(Math.sin(t * 0.5) * 0.45, Math.cos(t * 0.37) * 0.25);
    else if (this.pointerActive) target = this.ptr;
    this.ptrS.lerp(target, 1 - Math.exp(-dt * 5));

    this.hover = !this.coarse && this.pointerActive && !this.overUI && vis > 0.3 && (this.drag.active || this._hit(this.ptr));
    if (this.hover || this.drag.active) html.dataset.stageHover = '1';
    else if (html.dataset.stageHover) delete html.dataset.stageHover;
    this.glow += ((this.hover ? 1 : 0) - this.glow) * (1 - Math.exp(-dt * 4));
    const boost = 1 + this.glow * 0.6;

    // drag inertia, then drift back to the front-facing angle
    if (!this.drag.active) {
      this.dragYaw += this.dragVel * dt;
      this.dragVel *= Math.exp(-dt * 3.2);
      this.idle += dt;
      if (this.idle > 3 && Math.abs(this.dragVel) < 0.05) {
        const home = Math.round(this.dragYaw / TAU) * TAU;
        this.dragYaw += (home - this.dragYaw) * (1 - Math.exp(-dt * 1.1));
      }
    }

    // tilt toward the pointer
    const sway = this.reduced ? 0 : Math.sin(t * 0.45) * 0.08;
    const yaw = pose.yaw + this.dragYaw + sway + this.ptrS.x * 0.45 * boost;
    const pitch = -this.ptrS.y * 0.16 * boost;
    this.model.rotation.set(pitch, yaw, this.ptrS.x * 0.03);

    // placement from the scroll story
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z;
    const vw = vh * this.camera.aspect;
    const floatY = this.reduced ? 0 : Math.sin(t * 0.8) * 0.04;
    const introLift = (1 - pose.intro) * -0.4;
    this.root.position.set((pose.x * vw) / 2, (pose.y * vh) / 2 + floatY + introLift, 0);
    this.root.scale.setScalar(pose.scale * this.fit * (0.9 + 0.1 * pose.intro));

    // reactive light: the amber lamp follows the cursor and brightens on hover
    this.key.position.set(3 + this.ptrS.x * 3, 4 + this.ptrS.y * 2.2, 5);
    this.lamp.position.set(this.root.position.x + this.ptrS.x * 2.6, this.root.position.y + 0.6 + this.ptrS.y * 1.8, 2.6);
    this.lamp.intensity = 4 + this.glow * 9;
    this.key.intensity = 2 + this.glow * 0.8;
    if (this.scene.environmentRotation) this.scene.environmentRotation.y = this.ptrS.x * 0.8;

    this.frame(dt, t, { yaw, floatY });
    this.renderer.render(this.scene, this.camera);
  }
}
