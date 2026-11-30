import { useRef } from 'react';
import { profile, sections } from '../../content/resume';
import { gsap, useGSAP } from '../../lib/gsap';
import { MQ } from '../../lib/env';
import { useClock } from '../../lib/hooks';
import { copyText, toast } from '../../lib/toast';
import { scrollToTarget } from '../../lib/scroll';
import { SectionHeader } from '../../components/SectionHeader';
import { Icon } from '../../components/Icon';
import { Arrow } from '../../components/Arrow';
import './Contact.css';

const meta = sections.find((s) => s.id === 'contact')!;

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const time = useClock(profile.timezone, true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from('.ct__email-text', {
          yPercent: 100,
          duration: 1.3,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.ct__email', start: 'top 88%' },
        });
        gsap.from('.ct__row', {
          autoAlpha: 0,
          y: 24,
          stagger: 0.08,
          duration: 1,
          scrollTrigger: { trigger: '.ct__links', start: 'top 88%' },
        });
        // Giant wordmark rises out of the footer.
        gsap.fromTo('.ct__mark', { yPercent: 45 }, {
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.ct__foot', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const copy = async () => {
    const ok = await copyText(profile.email);
    toast(ok ? 'Email copied — talk soon' : profile.email);
  };

  const rows = [
    { href: profile.links.linkedin, label: 'LinkedIn', sub: '/in/aniketmehendale', icon: 'linkedin', ext: true },
    { href: profile.links.github, label: 'GitHub', sub: '@Aniket204', icon: 'github', ext: true },
    { href: `./${profile.resumePdf}`, label: 'Résumé', sub: 'PDF · 1 page', icon: '', ext: false },
  ];

  return (
    <section id="contact" className="section ct" ref={root} aria-labelledby="contact-title">
      <div className="container">
        <SectionHeader index={meta.index} label={meta.label} title="Let’s close the loop." kicker="Say hello" titleId="contact-title" />

        <p className="ct__intro">
          Have a product to build, a platform to scale or a team that needs one more engineer who sees the whole circle? I’d love to hear about it.
        </p>

        <div className="ct__email">
          <button type="button" className="ct__email-btn" onClick={copy} data-cursor="copy" aria-label={`Copy email address ${profile.email}`}>
            <span className="ct__email-text">{profile.email}</span>
          </button>
          <a className="btn" href={`mailto:${profile.email}`} data-magnetic="0.2">
            Write an email <Arrow dir="ne" />
          </a>
        </div>

        <ul className="ct__links">
          {rows.map((r) => (
            <li key={r.label} className="ct__row">
              <a
                href={r.href}
                {...(r.ext ? { target: '_blank', rel: 'noopener noreferrer' } : { download: true })}
                data-cursor={r.ext ? 'open' : 'download'}
              >
                <span className="ct__row-icon" aria-hidden="true">
                  {r.icon ? <Icon name={r.icon} size={18} /> : <Arrow dir="down" size={18} />}
                </span>
                <span className="ct__row-label">{r.label}</span>
                <span className="ct__row-sub">{r.sub}</span>
                <span className="ct__row-arrow" aria-hidden="true">
                  <Arrow dir={r.ext ? 'ne' : 'down'} size={20} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="ct__foot">
        <div className="container ct__foot-bar">
          <span className="label">© {new Date().getFullYear()} {profile.name}</span>
          <span className="label ct__foot-mid">Built full circle — React · GSAP · Lenis</span>
          <span className="label">
            Pune <span className="ct__clock">{time}</span> {profile.tzLabel}
          </span>
          <button
            type="button"
            className="label ct__top"
            onClick={() => scrollToTarget(0)}
            data-magnetic="0.3"
          >
            Back to top <Arrow dir="up" size={12} />
          </button>
        </div>
        <div className="ct__mark-wrap" aria-hidden="true">
          <div className="ct__mark">
            am<span>://</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
