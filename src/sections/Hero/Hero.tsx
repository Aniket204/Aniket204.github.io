import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { profile } from '../../content/resume';
import { gsap, useGSAP } from '../../lib/gsap';
import { MQ, prefersReducedMotion } from '../../lib/env';
import { onReady } from '../../lib/events';
import { scrollToTarget } from '../../lib/scroll';
import { Scramble } from '../../components/Scramble';
import { Arrow } from '../../components/Arrow';
import './Hero.css';

const TICKS = Array.from({ length: 120 }, (_, i) => i * 3);
const ARC_LEN = 2 * Math.PI * 480;
const DEGS = [0, 90, 180, 270];

function Ring() {
  return (
    <svg className="ring" viewBox="0 0 1000 1000" aria-hidden="true">
      <g className="ring__rot">
        <circle cx="500" cy="500" r="480" className="ring__outer" />
        <g className="ring__ticks">
          {TICKS.map((a) => {
            const major = a % 30 === 0;
            return (
              <line
                key={a}
                x1="500"
                y1={500 - (major ? 436 : 454)}
                x2="500"
                y2={500 - 468}
                transform={`rotate(${a} 500 500)`}
                className={major ? 'is-major' : undefined}
              />
            );
          })}
        </g>
        {DEGS.map((a) => (
          <text key={a} x="500" y="104" transform={`rotate(${a} 500 500)`} className="ring__deg">
            {String(a).padStart(3, '0')}°
          </text>
        ))}
        <circle cx="500" cy="500" r="352" className="ring__inner" />
      </g>
      <circle cx="500" cy="500" r="480" className="ring__arc" strokeDasharray={ARC_LEN} strokeDashoffset={ARC_LEN} transform="rotate(-90 500 500)" />
      <g className="ring__orbit">
        <circle cx="500" cy="20" r="16" className="ring__halo" />
        <circle cx="500" cy="20" r="6" className="ring__head" />
      </g>
      <path className="ring__cross" d="M500 486v28M486 500h28" />
    </svg>
  );
}

const split = (word: string) =>
  word.split('').map((c, i) => (
    <span className="hero__char" key={i}>
      {c === ' ' ? '\u00a0' : c}
    </span>
  ));

/** Every word the headline shows, in order: each set of layers, then the payoff. */
const SEQUENCE = profile.heroLayers.flatMap((set) => [...set, profile.heroLoop]);
/** Where each SEQUENCE entry sits: which set, and which step within it (drives the build log). */
const STEPS = profile.heroLayers.flatMap((set, s) => [...set, profile.heroLoop].map((_, step) => ({ set: s, step })));
const pad = (n: number) => String(n).padStart(2, '0');

/** Swap the rolling word's letters (built here, so React never owns them). */
function fillWord(el: HTMLElement, text: string) {
  el.replaceChildren(
    ...text.split('').map((c) => {
      const s = document.createElement('span');
      s.className = 'hero__char';
      s.textContent = c === ' ' ? '\u00a0' : c;
      return s;
    }),
  );
  el.classList.toggle('is-loop', text === profile.heroLoop);
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => onReady(() => setReady(true)), []);

  useGSAP(
    () => {
      const name = root.current!.querySelector<HTMLElement>('.hero__name')!;
      const verb = name.querySelector<HTMLElement>('.hero__line--1')!;
      const line = name.querySelector<HTMLElement>('.hero__line--2')!;
      const word = line.querySelector<HTMLElement>('.hero__word')!;
      // Indent the rolling word so it starts under the verb's last word ("build"),
      // sliding left only when a long word would not fit.
      const anchor = verb.children[profile.heroVerb.lastIndexOf(' ') + 1] as HTMLElement;
      const fit = () => {
        const room = name.clientWidth - word.offsetWidth;
        line.style.setProperty('--indent', `${Math.max(0, Math.min(anchor.offsetLeft, room)).toFixed(1)}px`);
      };
      // Build log: lists the current set and ticks each word off as it rolls past.
      const logSet = root.current!.querySelector<HTMLElement>('.hero__log-set')!;
      const logList = root.current!.querySelector<HTMLElement>('.hero__log-list')!;
      // Matches the CSS breakpoint that hides the log: no updates or tweens while it's hidden.
      const logVisible = window.matchMedia('(min-width: 1100px)');
      let shownSet = -1;
      const renderLog = (i: number) => {
        const { set, step } = STEPS[i];
        const fresh = set !== shownSet;
        if (fresh) {
          shownSet = set;
          logSet.textContent = `${pad(set + 1)} / ${pad(profile.heroLayers.length)}`;
          logList.replaceChildren(
            ...[...profile.heroLayers[set], profile.heroLoop].map((w) => {
              const li = document.createElement('li');
              li.textContent = w.replace(/\.$/, '');
              return li;
            }),
          );
        }
        Array.from(logList.children as HTMLCollectionOf<HTMLElement>).forEach((li, k) => {
          li.dataset.state = k < step ? 'done' : k === step ? 'live' : 'todo';
        });
        logList.style.setProperty('--log-p', String((step + 1) / logList.children.length));
        return fresh;
      };

      const first = prefersReducedMotion() ? profile.heroLayers[0].length : 0;
      fillWord(word, SEQUENCE[first]);
      renderLog(first);
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(name);
      document.fonts?.ready.then(fit);

      const arc = root.current!.querySelector<SVGCircleElement>('.ring__arc')!;
      const orbit = root.current!.querySelector<SVGGElement>('.ring__orbit')!;
      // Arc progress = intro part (0 → 0.22) + the rest driven by scroll.
      const s = { intro: 0, scroll: 0 };
      const INTRO = 0.22;
      // svgOrigin once: passing it on every call makes GSAP re-read the computed
      // transform, which forces a full layout on each scroll frame.
      gsap.set(orbit, { svgOrigin: '500 500' });
      const apply = () => {
        const p = s.intro + (1 - INTRO) * s.scroll;
        gsap.set(arc, { strokeDashoffset: ARC_LEN * (1 - p) });
        gsap.set(orbit, { rotation: p * 360 });
      };

      if (prefersReducedMotion()) {
        s.intro = INTRO;
        s.scroll = 1;
        apply();
        return () => ro.disconnect();
      }
      apply();

      // Idle drift of the tick ring — only while the hero is on screen.
      const drift = gsap.to('.ring__rot', { rotation: 360, svgOrigin: '500 500', duration: 160, ease: 'none', repeat: -1 });

      // Rolling word: layers roll past, then the payoff holds while the compass spins up.
      let at = 0;
      let tick: gsap.core.Tween | null = null;
      let onScreen = true;
      let live = true;
      const schedule = () => {
        if (!live) return;
        tick = gsap.delayedCall(word.classList.contains('is-loop') ? 3.4 : 1.25, roll);
        if (!onScreen) tick.pause();
      };
      const roll = () => {
        gsap.to(word.children, {
          yPercent: -118,
          duration: 0.42,
          stagger: 0.016,
          ease: 'power3.in',
          onComplete: () => {
            at = (at + 1) % SEQUENCE.length;
            fillWord(word, SEQUENCE[at]);
            fit();
            if (logVisible.matches && renderLog(at)) gsap.fromTo(logList.children, { autoAlpha: 0, x: 8 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
            gsap.fromTo(word.children, { yPercent: 118 }, { yPercent: 0, duration: 0.9, stagger: 0.022, ease: 'expo.out' });
            if (word.classList.contains('is-loop')) gsap.to(drift, { timeScale: 70, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1 });
            schedule();
          },
        });
      };

      const io = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen) { drift.resume(); tick?.resume(); }
        else { drift.pause(); tick?.pause(); }
      });
      io.observe(root.current!);

      // Intro — plays once the boot overlay lifts.
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: schedule });
      intro
        .from('.hero__char', { yPercent: 118, duration: 1.4, stagger: 0.035 }, 0)
        .from('.hero__ring-in', { scale: 0.82, autoAlpha: 0, duration: 1.8 }, 0)
        .to(s, { intro: INTRO, duration: 2, ease: 'power3.inOut', onUpdate: apply }, 0.15)
        .from('[data-hero-in]', { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.07 }, 0.45);
      const off = onReady(() => intro.play());

      // Scroll: name splits apart, the circle closes, then we fly through it.
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const desktop = !!ctx.conditions?.desktop;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: pin.current,
            start: 'top top',
            end: desktop ? '+=150%' : '+=110%',
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
          },
        });
        tl.to(s, { scroll: 1, duration: 0.45, onUpdate: apply }, 0)
          .to('.hero__top, .hero__hi, .hero__log, .hero__intro, .hero__bottom', { autoAlpha: 0, y: -40, duration: 0.16, ease: 'power2.in' }, 0)
          .to('.hero__line--1', { xPercent: -30, yPercent: -95, scale: 1.45, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, 0.06)
          .to('.hero__line--2', { xPercent: 30, yPercent: 95, scale: 1.45, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, 0.06)
          .fromTo('.hero__core', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'power2.out', immediateRender: false }, 0.3)
          .to('.hero__ring', { scale: desktop ? 7.5 : 6, rotation: 45, duration: 0.55, ease: 'power3.in' }, 0.42)
          .to('.hero__core', { scale: 3.2, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 0.7)
          .to('.hero__ring', { autoAlpha: 0, duration: 0.1 }, 0.9);
      });

      return () => {
        io.disconnect();
        ro.disconnect();
        live = false;
        tick?.kill();
        off();
        mm.revert();
      };
    },
    { scope: root },
  );

  const toContact = (e: MouseEvent) => {
    e.preventDefault();
    scrollToTarget('#contact');
  };

  return (
    <section id="top" className="hero" ref={root} aria-label="Introduction">
      <div className="hero__pin" ref={pin}>
        <div className="hero__ring" aria-hidden="true">
          <div className="hero__ring-in">
            <Ring />
          </div>
        </div>
        <div className="hero__core label" aria-hidden="true">
          <span className="accent">[01]</span> Full circle
        </div>

        <div className="hero__top">
          <span className="label" data-hero-in>
            <span className="accent">[00]</span> / <Scramble text="Index" start={ready} />
          </span>
          <span className="label hero__meta" data-hero-in>
            <Scramble text="Portfolio — 2026" start={ready} delay={120} />
          </span>
          <span className="label hero__coords" data-hero-in>
            <Scramble text={`${profile.coords} — Pune, IN`} start={ready} delay={240} speed={18} />
          </span>
        </div>

        <div className="hero__head">
          <h1 className="hero__hi">
            <span data-hero-in>
              Hi, I’m <strong>{profile.name}</strong> —
            </span>
          </h1>
          <p className="hero__name">
            <span className="sr-only">{`${profile.heroVerb} ${profile.heroLoop}`}</span>
            <span className="hero__line hero__line--1" aria-hidden="true">{split(profile.heroVerb)}</span>
            <span className="hero__line hero__line--2" aria-hidden="true">
              <span className="hero__word" />
            </span>
          </p>
          <div className="hero__log label" aria-hidden="true">
            <div className="hero__log-head" data-hero-in>
              <span>Build log</span>
              <span className="hero__log-set" />
            </div>
            <ol className="hero__log-list" data-hero-in />
          </div>
        </div>

        <div className="hero__intro">
          <p className="hero__lead" data-hero-in>
            <strong>{profile.heroLine}</strong> {profile.heroSub}
          </p>
          <div className="hero__cta" data-hero-in>
            <a className="btn btn--solid" href={`./${profile.resumePdf}`} download data-arrow="down" data-magnetic="0.2">
              Download résumé <Arrow dir="down" />
            </a>
            <a className="btn" href="#contact" onClick={toContact} data-magnetic="0.2">
              Get in touch <Arrow dir="ne" />
            </a>
          </div>
        </div>

        <div className="hero__bottom">
          <span className="label hero__status" data-hero-in>
            <i className="hero__pulse" aria-hidden="true" />
            Currently — {profile.title} · {profile.company}
          </span>
          <span className="label hero__scroll" data-hero-in aria-hidden="true">
            Scroll — close the circle <i className="hero__scroll-line" />
          </span>
        </div>
      </div>
    </section>
  );
}
