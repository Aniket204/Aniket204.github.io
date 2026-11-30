import { useRef } from 'react';
import { education, experience, profile, sections } from '../../content/resume';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { MQ } from '../../lib/env';
import { SectionHeader } from '../../components/SectionHeader';
import './Experience.css';

const meta = sections.find((s) => s.id === 'experience')!;

/** Decorative, deterministic 7-char "commit hash" for an id. */
function shortHash(id: string): string {
  let h = 5381;
  for (let i = 0; i < id.length; i++) h = ((h << 5) + h + id.charCodeAt(i)) >>> 0;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h2 = Math.imul(h2 ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return (h.toString(16) + h2.toString(16)).padStart(14, '0').slice(0, 7);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function toMonthIndex(label: string): number | null {
  if (/present/i.test(label)) {
    const d = new Date();
    return d.getFullYear() * 12 + d.getMonth();
  }
  const m = label.trim().match(/^([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1].toLowerCase());
  return mi < 0 ? null : Number(m[2]) * 12 + mi;
}
function duration(start: string, end: string): string {
  const a = toMonthIndex(start);
  const b = toMonthIndex(end);
  if (a === null || b === null || b < a) return '';
  const total = b - a;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
  return parts.join(' ') || '< 1 mo';
}

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: log.current,
            start: 'top 70%',
            end: 'bottom 70%',
            scrub: 0.3,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo('.xp-rail__fill', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0).fromTo(
          '.xp-rail__head',
          { y: 0 },
          { y: () => root.current!.querySelector<HTMLElement>('.xp-rail')!.offsetHeight, duration: 1 },
          0,
        );

        gsap.utils.toArray<HTMLElement>('.xp-commit').forEach((el) => {
          ScrollTrigger.create({
            trigger: el.querySelector('.xp-node'),
            start: 'top 70%',
            onEnter: () => el.classList.add('is-lit'),
            onLeaveBack: () => el.classList.remove('is-lit'),
          });
          gsap.from(el.querySelectorAll('.xp-meta, .xp-body'), {
            autoAlpha: 0,
            y: 28,
            duration: 1,
            stagger: 0.08,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="experience" className="section xp" ref={root} aria-labelledby="experience-title">
      <div className="container">
        <SectionHeader
          index={meta.index}
          label={meta.label}
          title="Six years, four companies, one loop."
          kicker="git log --career"
          titleId="experience-title"
        />

        <div className="xp-log" ref={log}>
          <div className="xp-rail" aria-hidden="true">
            <span className="xp-rail__track" />
            <span className="xp-rail__fill" />
            <span className="xp-rail__head" />
          </div>

          <ol className="xp-list">
            {experience.map((r) => {
              const dur = duration(r.start, r.end);
              return (
                <li key={r.id} className={`xp-commit${r.current ? ' is-head' : ''}`}>
                  <div className="xp-meta" aria-hidden="true">
                    <div className="xp-meta__line">
                      <span className="xp-meta__k">commit</span> <span className="xp-hash">{shortHash(r.id)}</span>
                    </div>
                    {r.current && (
                      <div className="xp-meta__line">
                        <span className="xp-headref">HEAD → main</span>
                      </div>
                    )}
                    <div className="xp-meta__line">
                      <span className="xp-meta__k">author</span> {profile.first} M.
                    </div>
                    <div className="xp-meta__line">
                      <span className="xp-meta__k">date</span> <span className="xp-meta__v">{r.start} — {r.end}</span>
                    </div>
                    {dur && (
                      <div className="xp-meta__line xp-meta__dur">
                        <span className="xp-meta__k">span</span> {dur}
                      </div>
                    )}
                  </div>

                  <div className="xp-node" aria-hidden="true">
                    <i />
                  </div>

                  <div className="xp-body">
                    <p className="xp-dates-sm">
                      {r.start} — {r.end}
                      {r.current && <span className="xp-headref">HEAD → main</span>}
                    </p>
                    <h3 className="xp-company">{r.company}</h3>
                    <p className="xp-role">{r.role}</p>
                    <ul className="xp-diff">
                      {r.bullets.map((b) => (
                        <li key={b}>
                          <span className="xp-plus" aria-hidden="true">+</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <ul className="xp-tags" aria-label="Tags">
                      {r.tags.map((t) => (
                        <li key={t} className="tag">{t}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}

            <li className="xp-commit xp-commit--root">
              <div className="xp-meta" aria-hidden="true">
                <div className="xp-meta__line">
                  <span className="xp-meta__k">commit</span> <span className="xp-hash">{shortHash('education')}</span>
                </div>
                <div className="xp-meta__line">
                  <span className="xp-rootref">root-commit</span>
                </div>
                <div className="xp-meta__line">
                  <span className="xp-meta__k">date</span> <span className="xp-meta__v">{education.year}</span>
                </div>
              </div>
              <div className="xp-node" aria-hidden="true">
                <i />
              </div>
              <div className="xp-body">
                <p className="xp-dates-sm">{education.year}</p>
                <p className="label xp-initial">Initial commit — Education</p>
                <h3 className="xp-company">{education.school}</h3>
                <p className="xp-role">
                  {education.degree} · {education.year}
                </p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
