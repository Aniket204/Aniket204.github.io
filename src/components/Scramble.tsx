import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/env';

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01';

interface Props {
  text: string;
  className?: string;
  /** Start manually (true) instead of when scrolled into view. */
  start?: boolean;
  delay?: number;
  /** ms per character */
  speed?: number;
  replayOnHover?: boolean;
}

/**
 * Text that "decodes" from random glyphs. Best on monospace text.
 * Screen readers get the plain text; the animated copy is aria-hidden.
 */
export function Scramble({ text, className, start, delay = 0, speed = 32, replayOnHover }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const run = () => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    cancelAnimationFrame(raf.current);
    const t0 = performance.now() + delay;
    const total = text.length * speed + 240;
    const step = (now: number) => {
      const t = now - t0;
      if (t < 0) { raf.current = requestAnimationFrame(step); return; }
      const revealed = Math.floor((t / total) * text.length * 1.15);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out += i < revealed || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (revealed < text.length) raf.current = requestAnimationFrame(step);
      else el.textContent = text;
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (start === undefined) {
      const el = ref.current;
      if (!el) return;
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { run(); io.disconnect(); }
      }, { rootMargin: '0px 0px -10% 0px' });
      io.observe(el);
      return () => { io.disconnect(); cancelAnimationFrame(raf.current); };
    }
    if (start) run();
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, text]);

  return (
    <span className={className} onMouseEnter={replayOnHover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" ref={ref}>{text}</span>
    </span>
  );
}
