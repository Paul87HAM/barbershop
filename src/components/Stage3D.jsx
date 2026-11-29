import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap.js';
import { intro, markStageReady, pose, stageControl, stageVisibility } from '../lib/stage.js';
import { useCoarsePointer, useReducedMotion } from '../hooks/useMedia.js';

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Fixed full-screen canvas holding one 3D object for the whole page (the barber chair or the
 * coffee cup). The page's scroll story moves it by tweening `pose`. Three.js is loaded lazily;
 * without WebGL an SVG drawing follows the same poses instead.
 *
 * @param {{ load: () => Promise<Function>, fallback: React.ReactNode, label: string }} props
 */
export default function Stage3D({ load, fallback, label }) {
  const canvasRef = useRef(null);
  const fallbackRef = useRef(null);
  const [useFallback, setUseFallback] = useState(false);
  const reduced = useReducedMotion();
  const coarse = useCoarsePointer();

  useEffect(() => {
    let scene = null;
    let cancelled = false;
    (async () => {
      try {
        if (!webglAvailable()) throw new Error('WebGL unavailable');
        const SceneClass = await load();
        if (cancelled) return;
        scene = new SceneClass(canvasRef.current, {
          reducedMotion: reduced,
          coarse,
          lowPower: coarse || (navigator.hardwareConcurrency || 8) <= 4,
        });
        stageControl.rotate = (d) => scene.rotateBy(d);
        scene.start();
        markStageReady(true);
      } catch (err) {
        console.warn(`3D ${label} unavailable, using the drawing instead.`, err);
        if (cancelled) return;
        stageControl.rotate = () => {};
        setUseFallback(true);
        markStageReady(false);
      }
      // after the first visit the loader is gone, so the page reveals its own object
      if (!cancelled && intro.done) gsap.to(pose, { intro: 1, duration: reduced ? 0.01 : 1.6, ease: 'power3.out' });
    })();
    return () => {
      cancelled = true;
      stageControl.rotate = () => {};
      scene?.dispose();
    };
  }, [load, label, reduced, coarse]);

  useEffect(() => {
    if (!useFallback) return undefined;
    const tick = () => {
      const el = fallbackRef.current;
      if (!el) return;
      el.style.opacity = stageVisibility().toFixed(3);
      el.style.transform = `translate(${pose.x * 50}vw, ${-pose.y * 50}vh) scale(${pose.scale}) rotateY(${pose.yaw * 0.2}rad)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [useFallback]);

  return (
    <>
      <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />
      {useFallback && (
        <div className="stage-fallback" ref={fallbackRef} aria-hidden="true">
          {fallback}
        </div>
      )}
    </>
  );
}
