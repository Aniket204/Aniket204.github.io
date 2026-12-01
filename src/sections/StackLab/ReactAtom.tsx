import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/env';

/*
 * React's featured art, the counterpart of the Java cup: three orbits with an
 * electron each. Idle, they circle slowly; hot (card hovered), they speed up
 * and the orbits light up. Electrons are placed by a small rAF loop so the
 * speed change eases instead of jumping, and the loop only runs on screen.
 */
const C = 100;
const RX = 78;
const RY = 29;
const TILT = [0, 60, 120].map((d) => (d * Math.PI) / 180);
const IDLE = 0.9; // rad/s
const HOT = 3.4;

export function ReactAtom({ hot }: { hot: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const hotRef = useRef(hot);
  hotRef.current = hot;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const dots = Array.from(svg.querySelectorAll<SVGCircleElement>('.sl-atom__e'));
    let t = 0;
    let speed = IDLE;
    let last = 0;
    let raf = 0;

    const place = () =>
      dots.forEach((d, i) => {
        const a = t + i * 2.1; // stagger so they never bunch up
        const x = RX * Math.cos(a);
        const y = RY * Math.sin(a);
        const c = Math.cos(TILT[i]);
        const s = Math.sin(TILT[i]);
        d.setAttribute('cx', (C + x * c - y * s).toFixed(2));
        d.setAttribute('cy', (C + x * s + y * c).toFixed(2));
      });

    place();
    if (prefersReducedMotion()) return;

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      speed += ((hotRef.current ? HOT : IDLE) - speed) * Math.min(1, dt * 3);
      t += speed * dt;
      place();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg ref={ref} className={`sl-atom${hot ? ' is-hot' : ''}`} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse className="sl-atom__shadow" cx={C} cy="176" rx="56" ry="6" />
      {TILT.map((_, i) => (
        <ellipse
          key={i}
          className="sl-atom__orbit"
          cx={C}
          cy={C}
          rx={RX}
          ry={RY}
          transform={`rotate(${i * 60} ${C} ${C})`}
        />
      ))}
      <circle className="sl-atom__halo" cx={C} cy={C} r="17" />
      <circle className="sl-atom__core" cx={C} cy={C} r="9" />
      {TILT.map((_, i) => (
        <circle key={i} className="sl-atom__e" r="5" cx={C} cy={C} />
      ))}
    </svg>
  );
}
