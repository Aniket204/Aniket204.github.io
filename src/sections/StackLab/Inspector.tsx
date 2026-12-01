import { useEffect, useRef, useState, type CSSProperties, type ReactElement } from 'react';
import { skillGroups, skills, type Skill } from '../../content/resume';
import { Icon } from '../../components/Icon';
import { Scramble } from '../../components/Scramble';
import { JavaCup } from './JavaCup';
import { ReactAtom } from './ReactAtom';
import { chipFx } from './chipFx';

/** Featured skills, Java first (the backend home), then React. */
const featured = skills.filter((s) => s.featured).sort((a, b) => Number(b.id === 'java') - Number(a.id === 'java'));
const groupCode = Object.fromEntries(skillGroups.map((g) => [g.id, g.code]));
const groupLabel = Object.fromEntries(skillGroups.map((g) => [g.id, g.label]));
const pad = (n: number) => String(n).padStart(2, '0');

const ART: Record<string, { Art: (p: { hot: boolean }) => ReactElement; state: string; key: string; hot: string }> = {
  java: { Art: JavaCup, key: 'steam', state: 'idle', hot: '{ }' },
  react: { Art: ReactAtom, key: 'state', state: 'idle', hot: 'rendering' },
};

interface Props {
  /** Skill being inspected (desktop hover/focus). null → show the featured hero. */
  active: Skill | null;
  /** Brand colour per skill id (null → accent). */
  brand: Record<string, string | null>;
  reduced: boolean;
  /** Ping around the hero art when the card heats up. */
  onPing: (id: string, el: Element) => void;
  /** Hovering the card while it shows a readout keeps the readout up. */
  onHold: () => void;
  onRelease: () => void;
}

/**
 * One card that is the featured hero (Java / React, auto-rotating) when idle and
 * becomes the live readout for whatever chip is hovered or focused — so the
 * change happens where the eye already is, at the top of the sticky column.
 */
export function Inspector({ active, brand, reduced, onPing, onHold, onRelease }: Props) {
  const card = useRef<HTMLElement>(null);
  const [heroId, setHeroId] = useState(featured[0].id);
  const [pinned, setPinned] = useState(false); // user picked a hero → stop rotating
  const [hot, setHot] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const inspecting = active !== null;
  const hero = featured.find((s) => s.id === heroId) ?? featured[0];
  const art = ART[hero.id] ?? ART.java;
  const rotating = !reduced && !pinned && featured.length > 1;
  const paused = hot || !inView;

  const next = () => {
    const i = featured.findIndex((s) => s.id === heroId);
    setHeroId(featured[(i + 1) % featured.length].id);
  };
  const ping = () => {
    const el = card.current?.querySelector('.sl-insp__art svg') ?? card.current;
    if (el) onPing(hero.id, el);
  };

  const tint = active ? ({ '--sl-c': brand[active.id] ?? 'var(--accent)' } as CSSProperties) : undefined;
  const idx = active ? skills.indexOf(active) : -1;

  return (
    <article
      ref={card}
      id="sl-inspector"
      className={`sl-insp${inspecting ? ' is-readout' : ''}${hot && !inspecting ? ' is-hot' : ''}${paused ? ' is-paused' : ''}`}
      style={tint}
      aria-live={inspecting ? 'polite' : 'off'}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        if (inspecting) { onHold(); return; }
        setHot(true);
        ping();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        setHot(false);
        if (inspecting) onRelease();
      }}
      onPointerUp={(e) => {
        // touch / pen: tapping the art toggles it (the tabs are their own buttons)
        if (e.pointerType === 'mouse' || inspecting || (e.target as Element).closest('.sl-tabs')) return;
        setHot((h) => !h);
        ping();
      }}
    >
      <header className="sl-insp__head">
        {inspecting ? (
          <>
            <span className="label"><span className="accent">[readout]</span></span>
            <span className="label sl-insp__pos">
              {groupCode[active.group]} · {pad(idx + 1)}/{pad(skills.length)}
            </span>
          </>
        ) : (
          <>
            <div className="sl-tabs" role="tablist" aria-label="Featured skills">
              {featured.map((s) => {
                const on = s.id === hero.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className="sl-tab label"
                    onClick={() => { setHeroId(s.id); setPinned(true); }}
                  >
                    <span className="accent" aria-hidden="true">★</span> {groupLabel[s.group]}
                    {on && rotating && <i className="sl-tab__bar" onAnimationEnd={next} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <span className="label sl-insp__state">
              {art.key}: <b>{hot ? art.hot : art.state}</b>
            </span>
          </>
        )}
      </header>

      {inspecting ? (
        <div className="sl-insp__body" key={`r-${active.id}`}>
          <div className="sl-insp__art">
            <span className="sl-insp__logo" data-fx={chipFx(active.id)}>
              <i className="sl-insp__ring" aria-hidden="true" />
              <Icon name={active.id} size={58} className="sl-ico" strokeWidth={1.4} />
            </span>
          </div>
          <div>
            <h3 className="sl-insp__name">{active.name}</h3>
            <span className="sl-insp__path">
              <Scramble text={`> stack.${active.group}.${active.id}`} start speed={14} />
            </span>
          </div>
          <p className="sl-insp__note">{active.note}</p>
          {active.usedAt && (
            <ul className="sl-tags" aria-label="Used at">
              {active.usedAt.map((u) => <li key={u} className="tag">{u}</li>)}
            </ul>
          )}
        </div>
      ) : (
        <div className="sl-insp__body" key={`f-${hero.id}`}>
          <div className="sl-insp__art">
            <art.Art hot={hot} />
          </div>
          <div>
            <h3 className="sl-insp__name">{hero.name}</h3>
            <span className="sl-insp__path">{`> featured.${hero.group}`}</span>
          </div>
          <p className="sl-insp__note">{hero.note}</p>
          {hero.usedAt && (
            <ul className="sl-tags" aria-label="Used at">
              {hero.usedAt.map((u) => <li key={u} className="tag">{u}</li>)}
            </ul>
          )}
        </div>
      )}

      <i className="sl-corner sl-corner--tl" aria-hidden="true" />
      <i className="sl-corner sl-corner--br" aria-hidden="true" />
    </article>
  );
}
