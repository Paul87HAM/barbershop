// Shared, mutable state between the scroll story (GSAP) and whichever 3D scene is mounted.
// GSAP tweens `pose`; the Three.js scene reads it every frame.
const DEFAULTS = {
  x: 0, // fraction of half the visible width
  y: 0, // fraction of half the visible height
  scale: 1,
  yaw: 0,
  opacity: 1,
  intro: 0, // 0 → 1 during the opening reveal
  hide: 0, // 1 = hidden and non-interactive (while booking / ordering sections are on screen)
  progress: 0, // scene-specific: how full the coffee cup is
  pour: 0, // scene-specific: strength of the espresso stream
};

export const pose = { ...DEFAULTS };
export const resetPose = () => Object.assign(pose, DEFAULTS);

/** Final visibility of the 3D object, 0..1. */
export const stageVisibility = () => pose.opacity * pose.intro * (1 - pose.hide);

// Filled in by Stage3D once a scene exists.
export const stageControl = { rotate() {} };

// The opening loader runs once per visit; later pages reveal their 3D object themselves.
export const intro = { done: false };

// Resolved by the first page to settle: once its 3D object renders (or fails over to the drawing).
let resolveReady;
const ready = new Promise((r) => (resolveReady = r));
export const stageReady = () => ready;
export const markStageReady = (ok) => resolveReady(ok);

if (import.meta.env.DEV && typeof window !== 'undefined') window.__hartleyPose = pose;
