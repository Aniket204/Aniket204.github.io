import { useRef, type ReactElement } from 'react';
import { projects, sections, type Project } from '../../content/resume';
import { gsap, useGSAP } from '../../lib/gsap';
import { MQ } from '../../lib/env';
import { SectionHeader } from '../../components/SectionHeader';
import { DagViz } from './DagViz';
import { PromptViz } from './PromptViz';
import { EtlViz } from './EtlViz';
import './Projects.css';

const meta = sections.find((s) => s.id === 'projects')!;
const pad = (n: number) => String(n).padStart(2, '0');
const NAV_H = 60;

const VIZ: Record<Project['id'], { fig: string; el: () => ReactElement }> = {
  'data-products': { fig: 'lineage graph', el: () => <DagViz /> },
  'prompt-tool': { fig: 'prompt library', el: () => <PromptViz /> },
  etl: { fig: 'conversion pipeline', el: () => <EtlViz /> },
};

export function Projects() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop + motion: pin the deck; each card slides up over the last, which shrinks back and dims.
      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const cards = gsap.utils.toArray<HTMLElement>('.pj-card');
        const shades = cards.map((c) => c.querySelector<HTMLElement>('.pj-card__shade')!);
        gsap.set(cards.slice(1), { yPercent: 112 });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: pin.current,
            start: () => `top ${Math.max(NAV_H, (window.innerHeight - pin.current!.offsetHeight + NAV_H) / 2)}px`,
            end: () => `+=${(cards.length - 1) * window.innerHeight * 0.95}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, i) => {
          if (i === 0) return;
          const at = i - 1;
          tl.to(card, { yPercent: 0, duration: 1, ease: 'power2.out' }, at);
          for (let j = 0; j < i; j++) {
            const depth = i - j;
            tl.to(cards[j], { scale: 1 - depth * 0.05, y: -depth * 20, duration: 1, ease: 'power2.out' }, at).to(
              shades[j],
              { opacity: Math.min(0.72, depth * 0.45), duration: 1 },
              at,
            );
          }
        });
        tl.to({}, { duration: 0.35 });
      });

      // Everywhere with motion: card content eases in on first view.
      mm.add(MQ.motion, () => {
        gsap.from('.pj-deck', {
          autoAlpha: 0,
          y: 60,
          duration: 1.3,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.pj-deck', start: 'top 90%' },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="projects" className="section pj" ref={root} aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader
          index={meta.index}
          label={meta.label}
          title="Selected builds."
          kicker="Client & internal work"
          titleId="projects-title"
        />
      </div>

      <div className="pj-pin container" ref={pin}>
        <div className="pj-deck">
          {projects.map((p, i) => {
            const viz = VIZ[p.id];
            return (
              <article className="pj-card" key={p.id} aria-labelledby={`pj-${p.id}`} style={{ zIndex: i + 1 }}>
                <div className="pj-card__text">
                  <div className="pj-card__top">
                    <span className="label">
                      <span className="accent">{pad(i + 1)}</span> / {pad(projects.length)}
                    </span>
                    <span className="label pj-card__kind">project</span>
                  </div>
                  <h3 className="pj-card__name" id={`pj-${p.id}`}>{p.name}</h3>
                  <p className="pj-card__tagline">{p.tagline}</p>
                  <ul className="pj-card__bullets">
                    {p.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  <div className="pj-card__foot">
                    <ul className="pj-card__tags" aria-label="Tags">
                      {p.tags.map((t) => (
                        <li key={t} className="tag">{t}</li>
                      ))}
                    </ul>
                    {p.metric && (
                      <div className="pj-card__metric">
                        <b>{p.metric.value}</b>
                        <span className="label">{p.metric.label}</span>
                      </div>
                    )}
                  </div>
                </div>

                <figure className="pj-viz">
                  <figcaption className="pj-viz__bar">
                    <span className="label">fig.{pad(i + 1)} — {viz.fig}</span>
                    <span className="label pj-viz__tag">schematic</span>
                  </figcaption>
                  <div className="pj-viz__body">{viz.el()}</div>
                </figure>
                <div className="pj-card__shade" aria-hidden="true" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
