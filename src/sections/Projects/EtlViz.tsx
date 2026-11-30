import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/env';
import { useInView } from './useInView';

const ROWS = ['wf_customer_load', 'wf_daily_aggregate', 'wf_ledger_sync', 'wf_reference_refresh'];
const STATE = { queued: 'queued', run: 'converting', done: 'converted' } as const;

/** Schematic conversion pipeline: source → rules engine → target, workflows converting, manual vs automated. */
export function EtlViz() {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const cmp = useRef<gsap.core.Timeline | null>(null);
  const inView = useInView(ref);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>('.pj-etl__row:not(.pj-etl__row--head)');
      const setState = (row: HTMLElement, s: keyof typeof STATE) => {
        const chip = row.querySelector<HTMLElement>('.pj-etl__chip')!;
        chip.dataset.state = s;
        chip.textContent = STATE[s];
      };
      const bars = rows.map((r) => r.querySelector<HTMLElement>('.pj-etl__prog i')!);

      if (prefersReducedMotion()) {
        rows.forEach((r) => setState(r, 'done'));
        gsap.set(bars, { scaleX: 1 });
        gsap.set('.pj-etl__cbar--manual i', { scaleX: 1 });
        gsap.set('.pj-etl__cbar--auto i', { scaleX: 0.1 });
        return;
      }

      const t = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.6 });
      t.call(() => rows.forEach((r) => setState(r, 'queued')), undefined, 0).set(bars, { scaleX: 0 }, 0);
      rows.forEach((r, i) => {
        const at = 0.4 + i * 0.75;
        t.call(() => setState(r, 'run'), undefined, at)
          .to(bars[i], { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, at)
          .call(() => setState(r, 'done'), undefined, at + 1.3);
      });
      t.to({}, { duration: 2.2 });
      tl.current = t;

      cmp.current = gsap
        .timeline({ paused: true })
        .fromTo('.pj-etl__cbar--manual i', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .fromTo('.pj-etl__cbar--auto i', { scaleX: 0 }, { scaleX: 0.1, duration: 0.6, ease: 'power2.out' }, 0.25);
      return () => { tl.current = null; cmp.current = null; };
    },
    { scope: ref },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (inView) {
      t.play();
      if (cmp.current && cmp.current.progress() === 0) cmp.current.play();
    } else t.pause();
  }, [inView]);

  return (
    <div className={`pj-etl${inView ? '' : ' is-paused'}`} ref={ref} aria-hidden="true">
      <div className="pj-etl__flow">
        <div className="pj-etl__box">
          <span className="pj-etl__k">source</span>
          <b>legacy etl</b>
        </div>
        <div className="pj-etl__track">
          {[0, 1, 2].map((i) => (
            <span key={i} className="pj-etl__pkt" style={{ animationDelay: `${-i * 0.6}s` }}><i /></span>
          ))}
        </div>
        <div className="pj-etl__box pj-etl__box--engine">
          <span className="pj-etl__k">rules engine</span>
          <b>map · validate</b>
        </div>
        <div className="pj-etl__track">
          {[0, 1, 2].map((i) => (
            <span key={i} className="pj-etl__pkt" style={{ animationDelay: `${-i * 0.6 - 0.3}s` }}><i /></span>
          ))}
        </div>
        <div className="pj-etl__box">
          <span className="pj-etl__k">target</span>
          <b>new platform</b>
        </div>
      </div>

      <div className="pj-etl__table">
        <div className="pj-etl__row pj-etl__row--head">
          <span>workflow</span>
          <span>status</span>
          <span>progress</span>
        </div>
        {ROWS.map((r) => (
          <div className="pj-etl__row" key={r}>
            <span className="pj-etl__name">{r}</span>
            <span className="pj-etl__chip" data-state="queued">queued</span>
            <span className="pj-etl__prog"><i /></span>
          </div>
        ))}
      </div>

      <div className="pj-etl__compare">
        <div className="pj-etl__cmp">
          <span className="pj-etl__k">manual</span>
          <span className="pj-etl__cbar pj-etl__cbar--manual"><i /></span>
          <span className="pj-etl__cv">100%</span>
        </div>
        <div className="pj-etl__cmp">
          <span className="pj-etl__k">automated</span>
          <span className="pj-etl__cbar pj-etl__cbar--auto"><i /></span>
          <span className="pj-etl__cv accent">−90%</span>
        </div>
      </div>
    </div>
  );
}
