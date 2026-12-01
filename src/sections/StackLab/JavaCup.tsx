import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/env';

/*
 * Steam and brace paths share the exact same command structure
 * (M + 4 cubic segments), so GSAP can interpolate `d` number-by-number:
 * the wavy steam curls into `{` and `}` on hover.
 */
const STEAM_L = 'M78 86C72 80 84 76 78 70C72 64 84 58 78 53C72 48 84 42 78 36C72 30 84 26 78 20';
const BRACE_L = 'M90 86C80 86 80 80 80 74C80 64 80 55 69 53C80 51 80 42 80 32C80 26 80 20 90 20';
const STEAM_R = 'M122 86C128 80 116 76 122 70C128 64 116 58 122 53C128 48 116 42 122 36C128 30 116 26 122 20';
const BRACE_R = 'M110 86C120 86 120 80 120 74C120 64 120 55 131 53C120 51 120 42 120 32C120 26 120 20 110 20';
const STEAM_M = 'M100 82C94 74 106 68 100 60C94 52 106 46 100 38';

export function JavaCup({ hot }: { hot: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const d = prefersReducedMotion() || first.current ? 0 : 1;
    first.current = false;
    const l = svg.querySelector('.sl-cup__steam--l');
    const r = svg.querySelector('.sl-cup__steam--r');
    const m = svg.querySelector('.sl-cup__steam--m');
    gsap.to(l, { attr: { d: hot ? BRACE_L : STEAM_L }, duration: d, ease: hot ? 'expo.out' : 'power3.inOut', overwrite: true });
    gsap.to(r, { attr: { d: hot ? BRACE_R : STEAM_R }, duration: d, ease: hot ? 'expo.out' : 'power3.inOut', overwrite: true, delay: hot ? 0.05 : 0 });
    gsap.to(m, { autoAlpha: hot ? 0 : 1, y: hot ? -14 : 0, duration: d * 0.6, overwrite: true });
    if (hot && d) {
      gsap.fromTo(
        svg.querySelector('.sl-cup__body'),
        { rotation: 0 },
        { keyframes: { rotation: [0, -5, 3.5, -1.5, 0] }, duration: 0.9, ease: 'none', svgOrigin: '100 168', overwrite: true },
      );
    }
  }, [hot]);

  // The steam / ripple loops never stop on their own; hold them while the cup is off screen.
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const io = new IntersectionObserver(([e]) => svg.classList.toggle('is-off', !e.isIntersecting));
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} className="sl-cup" viewBox="0 0 200 200" aria-hidden="true">
      <g className="sl-cup__steam-g">
        <path className="sl-cup__steam sl-cup__steam--l" d={STEAM_L} />
        <path className="sl-cup__steam sl-cup__steam--m" d={STEAM_M} />
        <path className="sl-cup__steam sl-cup__steam--r" d={STEAM_R} />
      </g>
      <ellipse className="sl-cup__saucer" cx="100" cy="176" rx="72" ry="8" />
      <g className="sl-cup__body">
        <path className="sl-cup__handle" d="M148 108h7a16 16 0 0 1 0 32h-11" />
        <path className="sl-cup__mug" d="M52 96h96v24a48 48 0 0 1-48 48a48 48 0 0 1-48-48z" />
        <ellipse className="sl-cup__rim" cx="100" cy="96" rx="48" ry="7" />
        <ellipse className="sl-cup__coffee" cx="100" cy="97" rx="41" ry="4.2" />
        <path className="sl-cup__shine" d="M62 112v8a38 38 0 0 0 12 27" />
      </g>
    </svg>
  );
}
