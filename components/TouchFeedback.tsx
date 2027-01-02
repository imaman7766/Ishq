'use client';

import { useEffect, useRef } from 'react';

export function TouchFeedback() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handlePointerDown = (e: PointerEvent) => {
      // Micro haptic feel on Android touch for interactive controls
      if (e.pointerType === 'touch' && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, [role="tab"], input[type="checkbox"], summary')) {
          try {
            navigator.vibrate(8);
          } catch {}
        }
      }

      if (prefersReduced) return;
      const layer = layerRef.current;
      if (!layer) return;

      // Cap concurrent ripples to keep taps lightweight
      if (layer.childElementCount > 10) {
        layer.firstElementChild?.remove();
      }

      const dot = document.createElement('span');
      dot.className = 'ishq-tap-ripple';
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      layer.appendChild(dot);

      window.setTimeout(() => {
        dot.remove();
      }, 460);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    />
  );
}
