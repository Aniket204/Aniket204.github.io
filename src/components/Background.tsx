import { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '../lib/env';

/** Fixed grid that lights up around the cursor, a soft accent glow and film grain. */
export function Background() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const grid = el.querySelector<HTMLElement>('.bg__grid')!;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.35;
    let tx = x;
    let ty = y;
    let raf = 0;
    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    // Grid drifts slower than the page for depth.
    let sraf = 0;
    const onScroll = () => {
      if (sraf) return;
      sraf = requestAnimationFrame(() => {
        sraf = 0;
        grid.style.backgroundPosition = `center ${(-window.scrollY * 0.15).toFixed(1)}px`;
      });
    };
    if (hasFinePointer()) window.addEventListener('pointermove', onMove, { passive: true });
    if (!prefersReducedMotion()) window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
    };
  }, []);

  return (
    <div className="bg" ref={ref} aria-hidden="true">
      <div className="bg__grid" />
      <div className="bg__glow" />
      <div className="bg__grain" />
    </div>
  );
}
