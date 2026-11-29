import { useEffect, useRef } from 'react';
import { curtain } from '../lib/navigation.js';

/** Full-screen espresso panel used for transitions between pages and distant sections. */
export default function Curtain() {
  const ref = useRef(null);
  const label = useRef(null);
  useEffect(() => {
    curtain.el = ref.current;
    curtain.label = label.current;
    return () => {
      curtain.el = null;
      curtain.label = null;
    };
  }, []);
  return (
    <div className="curtain" ref={ref} aria-hidden="true">
      <span ref={label}>Hartley &amp; Co.</span>
    </div>
  );
}
