import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { prefersReducedMotion } from '../lib/env';
import { lockScroll } from '../lib/scroll';
import { markReady } from '../lib/events';
import './Boot.css';

const LINES: [string, string][] = [
  ['resolve', 'aniket.mehendale'],
  ['mount frontend', 'react · angular · vue'],
  ['start services', 'java · spring boot'],
  ['connect cloud', 'azure · gcp · docker'],
  ['load experience', '6+ yrs · 4 companies'],
];
const KEY = 'am-booted';

/** One-time boot sequence overlay. Skipped for reduced motion and on repeat visits in a session. */
export function Boot() {
  const root = useRef<HTMLDivElement>(null);
  const [skip] = useState(() => {
    try { return prefersReducedMotion() || sessionStorage.getItem(KEY) === '1'; } catch { return true; }
  });
  const [done, setDone] = useState(skip);

  useGSAP(
    () => {
      if (skip) {
        requestAnimationFrame(markReady);
        return;
      }
      window.scrollTo(0, 0);
      lockScroll(true);
      const counter = root.current!.querySelector<HTMLElement>('.boot__count')!;
      const n = { v: 0 };
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.boot__head > *', { autoAlpha: 0, y: 8, stagger: 0.06, duration: 0.4 })
        .to(n, {
          v: 100,
          duration: 1.7,
          ease: 'power2.inOut',
          onUpdate: () => { counter.textContent = String(Math.round(n.v)).padStart(3, '0'); },
        }, 0.1)
        .from('.boot__bar i', { scaleX: 0, duration: 1.7, ease: 'power2.inOut' }, 0.1)
        .from('.boot__line', { autoAlpha: 0, x: -10, stagger: 0.26, duration: 0.3 }, 0.2)
        .from('.boot__ok', { autoAlpha: 0, stagger: 0.26, duration: 0.2 }, 0.42)
        .to('.boot__inner', { autoAlpha: 0, y: -16, duration: 0.35, ease: 'power2.in' }, '+=0.15')
        .add(() => markReady(), '-=0.05')
        .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, '<')
        .add(() => {
          try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
          lockScroll(false);
          setDone(true);
        });

      const speedUp = () => tl.timeScale(5);
      window.addEventListener('keydown', speedUp, { once: true });
      root.current!.addEventListener('pointerdown', speedUp, { once: true });
      return () => {
        window.removeEventListener('keydown', speedUp);
        lockScroll(false);
      };
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div className="boot" ref={root} role="status" aria-label="Loading Aniket Mehendale's portfolio">
      <div className="boot__inner">
        <div className="boot__head">
          <span className="boot__logo">am<span className="accent">://</span></span>
          <span className="label">boot sequence · v2026</span>
        </div>
        <ul className="boot__lines" aria-hidden="true">
          {LINES.map(([k, v]) => (
            <li className="boot__line" key={k}>
              <span className="boot__prompt">&gt;</span>
              <span className="boot__k">{k}</span>
              <span className="boot__v">{v}</span>
              <span className="boot__dots" />
              <span className="boot__ok">ok</span>
            </li>
          ))}
        </ul>
        <div className="boot__foot">
          <span className="label boot__hint">click or press any key to skip</span>
          <span className="boot__count" aria-hidden="true">000</span>
        </div>
        <div className="boot__bar"><i /></div>
      </div>
    </div>
  );
}
