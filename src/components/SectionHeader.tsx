import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { MQ } from '../lib/env';
import { Scramble } from './Scramble';
import './SectionHeader.css';

interface Props {
  index: string;
  label: string;
  title: string;
  kicker?: string;
  titleId?: string;
}

/** `[02] / STACK LAB ──────── kicker` bar + a big title that reveals line by line. */
export function SectionHeader({ index, label, title, kicker, titleId }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from('.sh__line', {
          scaleX: 0,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 88%' },
        });
        SplitText.create('.sh__title', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              stagger: 0.09,
              ease: 'expo.out',
              scrollTrigger: { trigger: root.current, start: 'top 85%' },
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header className="sh" ref={root}>
      <div className="sh__bar">
        <span className="sh__idx">[{index}]</span>
        <span className="label sh__label">/ <Scramble text={label} /></span>
        <span className="sh__line" aria-hidden="true" />
        {kicker && <span className="label sh__kicker">{kicker}</span>}
      </div>
      <h2 className="sh__title" id={titleId}>{title}</h2>
    </header>
  );
}
