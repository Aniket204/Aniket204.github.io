import { useRef } from 'react';
import { profile } from '../content/resume';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { MQ } from '../lib/env';
import './Marquee.css';

/** Two counter-scrolling rows of the three things I optimise for. Scroll speed pushes them faster and skews them. */
export function FocusMarquee() {
  const root = useRef<HTMLElement>(null);
  const words = profile.focus;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const rows = gsap.utils.toArray<HTMLElement>('.mq__track');
        const tweens = rows.map((row, i) =>
          gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38, ease: 'none', repeat: -1 }),
        );
        // Start far into the repeat so scrolling up can play the loop backwards.
        tweens.forEach((t) => t.totalTime(t.duration() * 200));
        const skew = gsap.quickTo(rows, 'skewX', { duration: 0.5, ease: 'power3' });
        let dir = 1;
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const v = self.getVelocity();
            dir = self.direction;
            const boost = Math.min(Math.abs(v) / 250, 6);
            tweens.forEach((t) => gsap.to(t, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true }));
            skew(gsap.utils.clamp(-8, 8, v / -300));
          },
          onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.resume() : t.pause())),
        });
        // onToggle only fires on a change, so start paused if we begin off screen.
        if (!st.isActive) tweens.forEach((t) => t.pause());
        // Ease back to cruising speed after scrolling stops.
        const settle = () => {
          tweens.forEach((t) => gsap.to(t, { timeScale: dir, duration: 1.2, ease: 'power2.out', overwrite: true }));
          skew(0);
        };
        ScrollTrigger.addEventListener('scrollEnd', settle);
        return () => {
          ScrollTrigger.removeEventListener('scrollEnd', settle);
          st.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const Row = ({ outline }: { outline?: boolean }) => (
    <div className={`mq__row${outline ? ' mq__row--outline' : ''}`}>
      <div className="mq__track">
        {[0, 1].map((copy) => (
          <div className="mq__group" key={copy} aria-hidden={copy === 1 || undefined}>
            {[...words, ...words].map((w, i) => (
              <span className="mq__item" key={`${w}-${i}`}>
                {w}
                <svg className="mq__star" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section className="mq" ref={root} aria-label={`Focus: ${words.join(', ')}`}>
      <Row />
      <Row outline />
    </section>
  );
}
