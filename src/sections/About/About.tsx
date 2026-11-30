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
