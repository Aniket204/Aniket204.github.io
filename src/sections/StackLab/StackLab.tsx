import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { sections, skillGroups, skills, type Skill } from '../../content/resume';
import { gsap, useGSAP } from '../../lib/gsap';
import { MQ } from '../../lib/env';
import { EVT } from '../../lib/events';
import { useTheme } from '../../lib/theme';
import { useMediaQuery } from '../../lib/hooks';
import { icons } from '../../lib/icons';
import { SectionHeader } from '../../components/SectionHeader';
import { Icon } from '../../components/Icon';
import { Scramble } from '../../components/Scramble';
import { JavaCup } from './JavaCup';
import { Sparks, type BurstOptions } from './sparks';
import { startThrow, type ThrowHandle } from './throwMode';
import { cssVar, readableBrand } from './color';
import './StackLab.css';

const meta = sections.find((s) => s.id === 'stack')!;
const java = skills.find((s) => s.featured)!;
const groupCode = Object.fromEntries(skillGroups.map((g) => [g.id, g.code]));
const groupLabel = Object.fromEntries(skillGroups.map((g) => [g.id, g.label]));
const pad = (n: number) => String(n).padStart(2, '0');

type Mode = 'off' | 'loading' | 'on';

/** Featured card ping: around the cup art, slightly stronger, no hover lift. */
const JAVA_PING: BurstOptions = { power: 1.3, radius: 14 };

/**
 * Hover animation for each chip's icon (styled in StackLab.css by data-fx).
 * Circular marks spin; everything else was shuffled once and split evenly
 * between a single flip and a shine sweep. Skills missing here flip.
 */
type ChipFx = 'spin' | 'flip' | 'shine';
const CHIP_FX: Record<string, ChipFx> = {
  react: 'spin', redux: 'spin', quasar: 'spin', agile: 'spin',
  vue: 'flip', javascript: 'flip', typescript: 'flip', css: 'flip', rest: 'flip', maven: 'flip', gradle: 'flip',
  azure: 'flip', gcp: 'flip', harness: 'flip', git: 'flip', cicd: 'flip', uiux: 'flip',
  angular: 'shine', html: 'shine', mui: 'shine', jest: 'shine', java: 'shine', springboot: 'shine',
  microservices: 'shine', postgresql: 'shine', mysql: 'shine', junit: 'shine', copilot: 'shine', docker: 'shine', dsa: 'shine',
};

function ChipIcon({ id }: { id: string }) {
  return (
    <span className="sl-chip__icon" aria-hidden="true">
      <Icon name={id} size={16} className="sl-ico" />
    </span>
  );
}

export function StackLab() {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Sparks | null>(null);
  const handle = useRef<ThrowHandle | null>(null);
  const modeRef = useRef<Mode>('off');
  const lastBurst = useRef(new Map<string, number>());
  const alive = useRef(true);

  const theme = useTheme();
  const reduced = useMediaQuery(MQ.reduced);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setModeState] = useState<Mode>('off');
  const [javaHot, setJavaHot] = useState(false);

  const setMode = (m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  };

  // Brand colour per skill, contrast-checked for the current theme (null → accent).
  const brand = useMemo(
    () => Object.fromEntries(skills.map((s) => [s.id, readableBrand(icons[s.id]?.hex, theme)])) as Record<string, string | null>,
    [theme],
  );

  /* ---------- particle canvas ---------- */
  useEffect(() => {
    if (reduced || !fx.current) return;
    const s = new Sparks(fx.current);
    sparks.current = s;
    return () => {
      s.destroy();
      sparks.current = null;
    };
  }, [reduced]);

  /** Ping around `el`. Defaults suit a chip: a pill that lifts 5px on hover. */
  const fire = useCallback(
    (id: string, el: Element, opts: BurstOptions = { lift: 5 }) => {
      const s = sparks.current;
      if (!s || modeRef.current !== 'off') return;
      const now = performance.now();
      if (now - (lastBurst.current.get(id) ?? 0) < 450) return;
      lastBurst.current.set(id, now);
      const accent = cssVar('--accent');
      s.burst(el.getBoundingClientRect(), brand[id] ?? accent, accent, opts);
    },
    [brand],
  );

  /* ---------- throw mode ---------- */
  const disable = useCallback(
    (animate = true) => {
      handle.current?.stop(animate && !reduced);
      handle.current = null;
      setMode('off');
    },
    [reduced],
  );

  const enable = useCallback(async () => {
    if (modeRef.current !== 'off' || !root.current || !board.current) return;
    setMode('loading');
    const chips = Array.from(root.current.querySelectorAll<HTMLElement>('.sl-chip'));
    try {
      const h = await startThrow(board.current, chips, root.current);
      if (!alive.current) { h.stop(false); return; }
      handle.current = h;
      setMode('on');
    } catch {
      setMode('off');
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      handle.current?.stop(false);
      handle.current = null;
    };
  }, []);

  // Command palette: "Play: throw the skills around".
  useEffect(() => {
    const on = (e: Event) => {
      const want = (e as CustomEvent<{ on?: boolean }>).detail?.on;
      if (want === false) disable();
      else enable();
    };
    window.addEventListener(EVT.throw, on);
    return () => window.removeEventListener(EVT.throw, on);
  }, [enable, disable]);

  // While on: Escape resets; a width change resets instantly (slots moved).
  useEffect(() => {
    if (mode !== 'on') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.cmdk')) disable();
    };
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== w) { w = window.innerWidth; disable(false); }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [mode, disable]);

  /* ---------- reveal ---------- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('.sl-group').forEach((g) => {
          gsap.from(g.querySelectorAll('.sl-chip'), {
            autoAlpha: 0,
            y: 26,
            scale: 0.92,
            duration: 0.9,
            stagger: 0.035,
            ease: 'expo.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: g, start: 'top 90%' },
          });
          gsap.from(g.querySelector('.sl-group__meta'), {
            autoAlpha: 0,
            x: -18,
            duration: 1,
            scrollTrigger: { trigger: g, start: 'top 90%' },
          });
        });
        gsap.from('.sl-java, .sl-readout, .sl-toolbar', {
          autoAlpha: 0,
          y: 30,
          duration: 1.1,
          stagger: 0.08,
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: '.sl-stage', start: 'top 85%' },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /* ---------- selection ---------- */
  const select = (s: Skill, el: Element | null, burst: boolean) => {
    setActiveId(s.id);
    if (burst && el) fire(s.id, el);
  };

  const active = activeId ? skills.find((s) => s.id === activeId) ?? null : null;
  const activeIdx = active ? skills.indexOf(active) : -1;
  const groupCount = (gid: string) => skills.filter((s) => s.group === gid).length;
  const tint = (id: string) => ({ '--sl-c': brand[id] ?? 'var(--accent)' }) as CSSProperties;
  const throwing = mode === 'on';

  return (
    <section
      id="stack"
      ref={root}
      className={`section sl${throwing ? ' is-throw' : ''}${active ? ' has-sel' : ''}`}
      aria-labelledby="stack-title"
    >
      {!reduced && <canvas ref={fx} className="sl-fx" aria-hidden="true" />}
      <div className="container">
        <SectionHeader
          index={meta.index}
          label={meta.label}
          title="Front to back, and everything between."
          kicker="Hover · drag · throw"
          titleId="stack-title"
        />

        <div className="sl-stage">
          <div className="sl-side">
            {/* Featured: Java */}
            <article
              className={`sl-java${javaHot ? ' is-hot' : ''}`}
              style={tint('java')}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                setJavaHot(true);
                setActiveId('java');
                fire('java', e.currentTarget.querySelector('.sl-cup') ?? e.currentTarget, JAVA_PING);
              }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setJavaHot(false); }}
              onPointerUp={(e) => {
                if (e.pointerType === 'mouse') return; // touch / pen: tap toggles
                setJavaHot((h) => !h);
                setActiveId('java');
                fire('java', e.currentTarget.querySelector('.sl-cup') ?? e.currentTarget, JAVA_PING);
              }}
            >
              <header className="sl-java__head">
                <span className="label"><span className="accent">[★]</span> Featured · {groupLabel[java.group]}</span>
                <span className="label sl-java__state">steam: <b>{javaHot ? '{ }' : 'idle'}</b></span>
              </header>
              <div className="sl-java__art">
                <JavaCup hot={javaHot} />
              </div>
              <h3 className="sl-java__name">{java.name}</h3>
              <p className="sl-java__note">{java.note}</p>
              {java.usedAt && (
                <ul className="sl-tags" aria-label="Used at">
                  {java.usedAt.map((u) => <li key={u} className="tag">{u}</li>)}
                </ul>
              )}
              <i className="sl-corner sl-corner--tl" aria-hidden="true" />
              <i className="sl-corner sl-corner--br" aria-hidden="true" />
            </article>

            {/* Live readout */}
            <aside className="sl-readout" id="sl-readout" aria-live="polite" style={active ? tint(active.id) : undefined}>
              <div className="sl-readout__head">
                <span className="label"><span className="accent">[readout]</span></span>
                <span className="label sl-readout__pos">
                  {active ? `${groupCode[active.group]} · ${pad(activeIdx + 1)}/${pad(skills.length)}` : `--/${pad(skills.length)}`}
                </span>
                {active && (
                  <button type="button" className="sl-readout__close" aria-label="Close readout" onClick={() => setActiveId(null)}>
                    ×
                  </button>
                )}
              </div>
              {active ? (
                <div className="sl-readout__body" key={active.id}>
                  <div className="sl-readout__title">
                    <span className="sl-readout__icon" aria-hidden="true"><Icon name={active.id} size={22} /></span>
                    <div>
                      <h3 className="sl-readout__name">{active.name}</h3>
                      <span className="sl-readout__path">
                        <Scramble text={`> stack.${active.group}.${active.id}`} start speed={14} />
                      </span>
                    </div>
                  </div>
                  <p className="sl-readout__note">{active.note}</p>
                  {active.usedAt && (
                    <div className="sl-readout__used">
                      <span className="label">Used at</span>
                      <ul className="sl-tags">
                        {active.usedAt.map((u) => <li key={u} className="tag">{u}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <p className="sl-readout__idle">
                  <span className="sl-blink" aria-hidden="true" />
                  Hover a skill to inspect it — or switch on throw mode and fling them around.
                </p>
              )}
            </aside>
          </div>

          <div className="sl-main">
            <div className="sl-toolbar">
              <span className="label sl-toolbar__count">
                <span className="accent">{skills.length}</span> skills · {skillGroups.length} groups
              </span>
              <span className="label sl-toolbar__hint" aria-live="polite">
                {throwing ? 'drag · fling · esc to reset' : mode === 'loading' ? 'loading physics…' : 'physics sandbox'}
              </span>
              {throwing && (
                <button type="button" className="sl-reset" onClick={() => disable()}>
                  Reset
                </button>
              )}
              <button
                type="button"
                className="sl-throw"
                aria-pressed={throwing}
                disabled={mode === 'loading'}
                onClick={() => (throwing ? disable() : enable())}
              >
                <span aria-hidden="true">[</span> Throw mode: <b>{mode === 'loading' ? '…' : throwing ? 'on' : 'off'}</b>{' '}
                <span aria-hidden="true">]</span>
                <i className="sl-switch" aria-hidden="true"><i /></i>
              </button>
            </div>

            <div className="sl-board" ref={board}>
              {skillGroups.map((g) => (
                <div className="sl-group" key={g.id}>
                  <div className="sl-group__meta">
                    <span className="sl-group__code">[{g.code}]</span>
                    <h3 className="sl-group__label">{g.label}</h3>
                    <span className="label sl-group__count">{pad(groupCount(g.id))} items</span>
                  </div>
                  <ul className="sl-chips">
                    {skills
                      .filter((s) => s.group === g.id)
                      .map((s) => (
                        <li key={s.id} className="sl-chips__li">
                          <button
                            type="button"
                            className={`sl-chip${activeId === s.id ? ' is-active' : ''}`}
                            data-skill={s.id}
                            data-fx={CHIP_FX[s.id] ?? 'flip'}
                            style={tint(s.id)}
                            aria-controls="sl-readout"
                            data-cursor={throwing ? 'drag' : undefined}
                            onPointerEnter={(e) => { if (e.pointerType === 'mouse') select(s, e.currentTarget, true); }}
                            onFocus={() => select(s, null, false)}
                            onClick={(e) => select(s, e.currentTarget, e.detail > 0 && !throwing)}
                          >
                            <span className="sl-chip__inner">
                              <ChipIcon id={s.id} />
                              <span className="sl-chip__name">{s.name}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
              <span className="sl-arena sl-arena--tl label" aria-hidden="true">arena</span>
              <span className="sl-arena sl-arena--br label" aria-hidden="true">floor · y=0</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
