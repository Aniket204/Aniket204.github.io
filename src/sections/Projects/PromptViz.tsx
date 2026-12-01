import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/env';
import { useInView } from './useInView';

const LIBRARY = ['support.agent', 'code.reviewer', 'summarizer', 'sql.helper', 'tone.rewriter'];
const PROMPTS: string[][] = [
  ['You are a ', '{{role}}', ' for ', '{{product}}', '.\nAnswer in a ', '{{tone}}', ' tone.\nIf unsure, ask for ', '{{context}}', '.'],
  ['Review the ', '{{language}}', ' diff below.\nFlag bugs first, then ', '{{style_rules}}', '.\nKeep it under ', '{{max_words}}', ' words.'],
  ['Summarise ', '{{document}}', ' for ', '{{audience}}', '.\nUse ', '{{format}}', ' and keep\nevery key number.'],
];
const isVar = (s: string) => s.startsWith('{{');

/** Schematic prompt-library window: templates type themselves out, variables highlighted. */
export function PromptViz() {
  const ref = useRef<HTMLDivElement>(null);
  const code = useRef<HTMLPreElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const inView = useInView(ref);

  useGSAP(
    () => {
      const pre = code.current!;
      const items = gsap.utils.toArray<HTMLElement>('.pj-pt__item');
      const val = ref.current!.querySelector<HTMLElement>('.pj-pt__val')!;
      const bar = ref.current!.querySelector<HTMLElement>('.pj-pt__bar i')!;
      let spans: HTMLSpanElement[] = [];

      const mount = (k: number) => {
        pre.textContent = '';
        spans = PROMPTS[k].map((seg) => {
          const s = document.createElement('span');
          if (isVar(seg)) s.className = 'pj-pt__var';
          pre.appendChild(s);
          return s;
        });
        const caret = document.createElement('span');
        caret.className = 'pj-pt__caret';
        pre.appendChild(caret);
        items.forEach((li, i) => li.classList.toggle('is-active', i === k));
      };
      const render = (k: number, n: number) => {
        let left = n;
        PROMPTS[k].forEach((seg, i) => {
          spans[i].textContent = seg.slice(0, Math.max(0, Math.min(seg.length, left)));
          left -= seg.length;
        });
      };

      if (prefersReducedMotion()) {
        mount(0);
        render(0, Infinity);
        gsap.set(bar, { scaleX: 0.7 });
        val.textContent = '70%';
        return;
      }

      const m = { v: 100 };
      const t = gsap.timeline({ repeat: -1, paused: true });
      t.fromTo(bar, { scaleX: 1 }, { scaleX: 0.7, duration: 1.6, ease: 'power3.inOut' }, 0.3).fromTo(
        m,
        { v: 100 },
        { v: 70, duration: 1.6, ease: 'power3.inOut', onUpdate: () => { val.textContent = `${Math.round(m.v)}%`; } },
        0.3,
      );
      PROMPTS.forEach((segs, k) => {
        const total = segs.join('').length;
        const o = { n: 0 };
        t.call(() => mount(k), undefined, k === 0 ? 0 : '>')
          .to(o, { n: total, duration: total * 0.032, ease: 'none', onUpdate: () => render(k, Math.round(o.n)) }, '>+0.25')
          .to({}, { duration: 2 });
      });
      mount(0);
      tl.current = t;
      return () => { tl.current = null; };
    },
    { scope: ref },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (inView) t.play();
    else t.pause();
  }, [inView]);

  return (
    <div className={`pj-pt${inView ? '' : ' is-paused'}`} ref={ref} aria-hidden="true">
      <div className="pj-pt__bar-top">
        <span className="pj-pt__dots"><i /><i /><i /></span>
        <span className="pj-pt__title">prompt-library</span>
        <span className="pj-pt__sync">● synced</span>
      </div>
      <div className="pj-pt__body">
        <aside className="pj-pt__side">
          <span className="pj-pt__side-h">library</span>
          <ul>
            {LIBRARY.map((t) => (
              <li key={t} className="pj-pt__item">{t}</li>
            ))}
          </ul>
        </aside>
        <div className="pj-pt__main">
          <div className="pj-pt__head">
            <span>system prompt</span>
            <span className="pj-pt__model">openai api</span>
          </div>
          <pre className="pj-pt__code" ref={code} />
          <div className="pj-pt__meter">
            <div className="pj-pt__meter-row">
              <span>load time</span>
              <span className="pj-pt__val">100%</span>
            </div>
            <div className="pj-pt__bar"><i /></div>
            <div className="pj-pt__meter-row pj-pt__meter-foot">
              <span>memo + code-split</span>
              <span className="accent">−30%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
