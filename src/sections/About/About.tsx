import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { about, circle, sections, stats } from '../../content/resume';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { MQ } from '../../lib/env';
import { useMediaQuery } from '../../lib/hooks';
import { scrollToTarget } from '../../lib/scroll';
import { SectionHeader } from '../../components/SectionHeader';
import './About.css';

const meta = sections.find((s) => s.id === 'about')!;
const N = circle.length;
const C = 300; // svg centre
const R = 214; // orbit radius
const ARC_LEN = 2 * Math.PI * R;
const pad = (n: number) => String(n).padStart(2, '0');
const SCROLL_PER_STAGE = 45; // % of viewport height scrolled per stage (both layouts)

/**
 * Scroll-driven stage (dial + live card) runs when motion is allowed and the
 * screen is wide (desktop pin) or tall enough to fit the stacked phone layout.
 * Everything else (reduced motion, landscape phones) gets the static list.
 */
const LIVE_MQ = [
  `${MQ.desktop} and ${MQ.motion}`,
  `(min-height: 520px) and ${MQ.motion}`,
].join(', ');

const navHeight = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 60;

/**
 * Line glyphs (48×48 grid) for the dial's centre on phones, where the stage card
 * sits below the dial instead of inside it. Each path draws itself on step change.
 */
const GLYPHS: Record<string, string[]> = {
  // Lab flask
  discover: [
    'M19 6h10',
    'M21 6v11L10.5 36.5A3 3 0 0 0 13.2 41h21.6a3 3 0 0 0 2.7-4.5L27 17V6',
    'M14.6 29h18.8',
    'M20 35a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0',
    'M26.5 33a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  ],
  // Spec sheet with an AI sparkle
  specify: [
    'M28 5H13a3 3 0 0 0-3 3v32a3 3 0 0 0 3 3h22a3 3 0 0 0 3-3V15z',
    'M28 5v10h10',
    'M16 22h14',
    'M16 28h11',
    'M16 34h8',
    'M33 29.5c.5 2.6 1.9 4 4.5 4.5c-2.6.5-4 1.9-4.5 4.5c-.5-2.6-1.9-4-4.5-4.5c2.6-.5 4-1.9 4.5-4.5z',
  ],
  // Vector pen: curve, anchors and a tangent handle
  design: [
    'M8 40C8 26 16 24 24 24S40 22 40 8',
    'M22 22h4v4h-4z',
    'M14.5 24H22',
    'M26 24h7.5',
    'M11.5 24a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
    'M33.5 24a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
    'M6 38h4v4H6z',
    'M38 6h4v4h-4z',
  ],
  // </>
  build: ['M17 14L7 24l10 10', 'M31 14l10 10-10 10', 'M27 9l-6 30'],
  // Service mesh around a hub
  scale: [
    'M20 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    'M21.1 21.3L12.2 13',
    'M26.9 21.3L35.8 13',
    'M21.1 26.7L12.2 35',
    'M26.9 26.7L35.8 35',
    'M20 24H8',
    'M28 24h12',
    'M7 11a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M35 11a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M7 37a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M35 37a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M4 24a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    'M40 24a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  ],
  // Rocket
  ship: [
    'M24 5c6 5 8 12 8 20v8H16v-8c0-8 2-15 8-20z',
    'M21 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M16 26l-5 5v6l5-4',
    'M32 26l5 5v6l-5-4',
    'M21 36c0 3 1.5 5 3 7c1.5-2 3-4 3-7',
  ],
  // Mentor and mentee, with a growth arrow
  mentor: [
    'M13 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
    'M8 40v-4a10 10 0 0 1 20 0v4',
    'M29 20a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
    'M30.5 29.3A8 8 0 0 1 41 37v3',
    'M38 12V5',
    'M35 8l3-3 3 3',
  ],
};
const GLYPH = 108; // rendered size in dial units (the inner ring is r=150)

/** A stage glyph's paths; each draws itself in turn (CSS: orbit-draw, staggered by --i). */
function GlyphPaths({ id }: { id: string }) {
  return (
    <>
      {GLYPHS[id]?.map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />
      ))}
    </>
  );
}

function nodePos(i: number, r = R) {
  const a = ((-90 + (i * 360) / N) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a), cos: Math.cos(a), sin: Math.sin(a) };
}

function Orbit({ active }: { active: number }) {
  return (
    <svg className="orbit__svg" viewBox="0 0 600 600" aria-hidden="true">
      <g className="orbit__spin">
        {Array.from({ length: 90 }, (_, i) => (
          <line
            key={i}
            x1={C}
            y1={C - 262}
            x2={C}
            y2={C - (i % 9 === 0 ? 276 : 268)}
            transform={`rotate(${i * 4} ${C} ${C})`}
            className={i % 9 === 0 ? 'is-major' : undefined}
          />
        ))}
      </g>
      <circle cx={C} cy={C} r={R} className="orbit__track" />
      <circle cx={C} cy={C} r={R} className="orbit__arc" strokeDasharray={ARC_LEN} strokeDashoffset={ARC_LEN} transform={`rotate(-90 ${C} ${C})`} />
      <circle cx={C} cy={C} r={150} className="orbit__inner" />
      {/* Phone-only centre (hidden on desktop by CSS): scanner arcs + the active stage's glyph */}
      {active >= 0 && (
        <g className="orbit__core">
          <circle cx={C} cy={C} r={110} className="orbit__hud" />
          <g transform={`translate(${C - GLYPH / 2} ${C - GLYPH / 2}) scale(${GLYPH / 48})`}>
            <g className="orbit__glyph" key={circle[active].id}>
              <GlyphPaths id={circle[active].id} />
            </g>
          </g>
        </g>
      )}
      {circle.map((s, i) => {
        const p = nodePos(i);
        const l = nodePos(i, R + 30);
        const anchor = l.cos > 0.25 ? 'start' : l.cos < -0.25 ? 'end' : 'middle';
        const dy = l.sin < -0.6 ? -4 : l.sin > 0.6 ? 12 : 4;
        const state = i === active ? ' is-active' : i < active ? ' is-done' : '';
        return (
          <g key={s.id} className={`orbit__node${state}`}>
            <circle cx={p.x} cy={p.y} r={15} className="orbit__halo" />
            <circle cx={p.x} cy={p.y} r={5} className="orbit__dot" />
            <text x={l.x} y={l.y + dy} textAnchor={anchor} className="orbit__label">
              <tspan className="orbit__label-idx">{pad(i + 1)}</tspan>
              <tspan className="orbit__label-title"> {s.title}</tspan>
            </text>
          </g>
        );
      })}
      <g className="orbit__head-g">
        <circle cx={C} cy={C - R} r={9} className="orbit__head" />
      </g>
    </svg>
  );
}

function Stats() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('.stat__num').forEach((el) => {
          const target = Number(el.dataset.value);
          const o = { v: 0 };
          gsap.to(o, {
            v: target,
            duration: 1.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%' },
            onUpdate: () => { el.textContent = String(Math.round(o.v)); },
          });
        });
        gsap.from('.stat', {
          autoAlpha: 0,
          y: 24,
          duration: 1,
          stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: 'top 85%' },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div className="stats" ref={root}>
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <div className="stat__value" aria-label={`${s.prefix ?? ''}${s.value}${s.suffix ?? ''}`}>
            <span aria-hidden="true">
              {s.prefix && <span className="stat__affix">{s.prefix}</span>}
              <span className="stat__num" data-value={s.value}>{s.value}</span>
              {s.suffix && <span className="stat__affix accent">{s.suffix}</span>}
            </span>
          </div>
          <div className="stat__label">{s.label}</div>
          <div className="label stat__source">{s.source}</div>
        </div>
      ))}
    </div>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const pinned = useMediaQuery(LIVE_MQ);
  const desktop = useMediaQuery(MQ.desktop);

  useGSAP(
    () => {
      st.current = null;
      if (!pinned) {
        // Static layout: draw the arc once and reveal stage rows as they enter.
        const mm = gsap.matchMedia();
        mm.add(MQ.motion, () => {
          gsap.fromTo('.orbit__arc', { strokeDashoffset: ARC_LEN }, {
            strokeDashoffset: 0, ease: 'none',
            scrollTrigger: { trigger: '.orbit', start: 'top 80%', end: 'bottom 40%', scrub: 0.6 },
          });
          gsap.utils.toArray<HTMLElement>('.stg').forEach((el) =>
            gsap.from(el, { autoAlpha: 0, y: 20, duration: 0.9, scrollTrigger: { trigger: el, start: 'top 90%' } }),
          );
        });
        mm.add(MQ.reduced, () => { gsap.set('.orbit__arc', { strokeDashoffset: 0 }); });
        return () => mm.revert();
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: desktop
          ? {
              trigger: stage.current,
              start: 'top 84px', // just under the nav bar
              end: `+=${N * SCROLL_PER_STAGE}%`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
            }
          : {
              // Phones: the stage is CSS-sticky inside a tall track (smoother than a JS pin
              // on touch scrolling); progress runs exactly while it is stuck.
              trigger: track.current,
              start: () => `top ${navHeight()}px`,
              end: () => `+=${Math.max(1, track.current!.offsetHeight - stage.current!.offsetHeight)}`,
              scrub: 0.6,
            },
        onUpdate: () => {
          const i = Math.min(N - 1, Math.floor(tl.progress() * N));
          setActive((prev) => (prev === i ? prev : i));
        },
      });
      st.current = tl.scrollTrigger ?? null;
      tl.fromTo('.orbit__arc', { strokeDashoffset: ARC_LEN }, { strokeDashoffset: 0, duration: 1 }, 0)
        .fromTo('.orbit__head-g', { rotation: 0 }, { rotation: 360, svgOrigin: `${C} ${C}`, duration: 1 }, 0)
        .fromTo('.orbit__spin', { rotation: 0 }, { rotation: -60, svgOrigin: `${C} ${C}`, duration: 1 }, 0);

      gsap.from('.orbit', {
        scale: 0.9, autoAlpha: 0, duration: 1.4,
        scrollTrigger: { trigger: track.current, start: 'top 85%' },
      });
    },
    { scope: root, dependencies: [pinned, desktop], revertOnUpdate: true },
  );

  // Swap animation for the centre card.
  useEffect(() => {
    if (!pinned) return;
    const el = root.current?.querySelector('.orbit__card-inner');
    if (el) gsap.fromTo(el.children, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
  }, [active, pinned]);

  const jump = (i: number) => {
    const t = st.current;
    if (!t) return;
    scrollToTarget(t.start + ((i + 0.5) / N) * (t.end - t.start));
  };

  const cur = circle[active];

  return (
    <section id="about" className={`section about${pinned ? ' about--pinned' : ' about--static'}`} ref={root} aria-labelledby="about-title">
      <div className="container">
        <SectionHeader index={meta.index} label={meta.label} title={about.title} kicker="How I work" titleId="about-title" />
        <div className="about__intro">
          {about.body.map((p, i) => (
            <p key={i} className={i === 0 ? 'about__lead' : 'about__coda'}>{p}</p>
          ))}
        </div>

        <div className="about__track" ref={track} style={{ '--n': N, '--per': SCROLL_PER_STAGE } as CSSProperties}>
          <div className="about__stage" ref={stage}>
            <ol className="stg-list" aria-label="The loop, in seven stages">
              {circle.map((s, i) => (
                <li key={s.id} className={`stg${pinned && i === active ? ' is-active' : ''}${pinned && i < active ? ' is-done' : ''}`}>
                  <button type="button" className="stg__row" onClick={() => jump(i)} tabIndex={pinned ? 0 : -1} aria-current={pinned && i === active ? 'step' : undefined}>
                    <span className="stg__idx">{pad(i + 1)}</span>
                    <span className="stg__title">{s.title}</span>
                    <span className="stg__line">{s.line}</span>
                  </button>
                  <div className="stg__detail">
                    <p>{s.detail}</p>
                    <span className="tag">→ {s.evidence}</span>
                  </div>
                </li>
              ))}
            </ol>

            <div className="orbit">
              <Orbit active={pinned ? active : -1} />
              {pinned && (
                <div className="orbit__card" aria-live="polite">
                  <div className="orbit__card-inner" key={cur.id}>
                    {/* Desktop only: on phones the glyph sits in the dial's centre instead */}
                    <svg className="orbit__card-glyph" viewBox="0 0 48 48" aria-hidden="true">
                      <GlyphPaths id={cur.id} />
                    </svg>
                    <span className="label"><span className="accent">{pad(active + 1)}</span> / {pad(N)} · {cur.line}</span>
                    <h3 className="orbit__title">{cur.title}</h3>
                    <p className="orbit__detail">{cur.detail}</p>
                    <span className="tag">→ {cur.evidence}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Stats />
      </div>
    </section>
  );
}
