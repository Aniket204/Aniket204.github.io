import { useRef } from 'react';
import { sections } from '../content/resume';
import { useActiveSection, useScrollProgress } from '../lib/hooks';
import './Hud.css';

/** Corner brackets + section index + scroll % readouts. Desktop only, purely decorative. */
export function Hud() {
  const active = useActiveSection();
  const pct = useRef<HTMLSpanElement>(null);
  const cur = sections.find((s) => s.id === active);

  useScrollProgress((p) => {
    const v = String(Math.round(p * 100)).padStart(3, '0');
    // Each write replaces the text node and dirties layout, so skip unchanged values.
    if (pct.current && pct.current.textContent !== v) pct.current.textContent = v;
  });

  return (
    <div className={`hud${cur ? '' : ' hud--idle'}`} aria-hidden="true">
      <i className="hud__corner hud__corner--tl" />
      <i className="hud__corner hud__corner--tr" />
      <i className="hud__corner hud__corner--bl" />
      <i className="hud__corner hud__corner--br" />
      <div className="hud__readout hud__readout--l label">
        <span className="accent">[{cur ? cur.index : '00'}/{String(sections.length).padStart(2, '0')}]</span>{' '}
        {cur ? cur.label : 'Index'}
      </div>
      <div className="hud__readout hud__readout--r label">
        SCROLL <span className="hud__pct" ref={pct}>000</span>%
      </div>
    </div>
  );
}
