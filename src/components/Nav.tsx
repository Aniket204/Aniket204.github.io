import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { profile, sections } from '../content/resume';
import { scrollToTarget } from '../lib/scroll';
import { emit, EVT } from '../lib/events';
import { useActiveSection, useClock, useScrollProgress } from '../lib/hooks';
import { ThemeToggle } from './ThemeToggle';
import { Scramble } from './Scramble';
import './Nav.css';

export function Nav() {
  const active = useActiveSection();
  const time = useClock(profile.timezone);
  const bar = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);

  useScrollProgress((p) => {
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    const s = window.scrollY > 24;
    setScrolled((prev) => (prev === s ? prev : s));
  });

  const go = (e: MouseEvent, target: string | number) => {
    e.preventDefault();
    scrollToTarget(target);
  };

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__inner">
        <a href="#top" className="nav__logo" onClick={(e) => go(e, 0)} aria-label="am:// — back to top" data-magnetic="0.25">
          am<span className="accent">://</span>
        </a>

        <nav className="nav__links" aria-label="Sections">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`nav__link${active === s.id ? ' is-active' : ''}`}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={(e) => go(e, `#${s.id}`)}
            >
              <span className="nav__idx">{s.index}</span>
              <Scramble text={s.label} start={false} replayOnHover />
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <span className="label nav__clock" title="Local time in Pune">
            PUNE <span className="nav__time">{time}</span> {profile.tzLabel}
          </span>
          <button type="button" className="nav__cmd" onClick={() => emit(EVT.palette)} aria-label="Open command menu">
            <span className="nav__cmd-desk">{isMac ? '⌘' : 'Ctrl'} K</span>
            <span className="nav__cmd-mob">Menu</span>
          </button>
          <ThemeToggle />
        </div>
      </div>
      <div className="nav__progress" ref={bar} aria-hidden="true" />
    </header>
  );
}
