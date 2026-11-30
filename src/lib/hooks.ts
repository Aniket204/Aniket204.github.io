import { useEffect, useState, useSyncExternalStore } from 'react';
import { sections } from '../content/resume';

/** Live boolean for a CSS media query. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Time in Pune, updating every `everyMs`. */
export function useClock(timeZone = 'Asia/Kolkata', withSeconds = false): string {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      ...(withSeconds ? { second: '2-digit' } : {}),
      hour12: false,
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), withSeconds ? 1000 : 15000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone, withSeconds]);
  return time;
}

/* ---------- Active section (shared IntersectionObserver) ---------- */

let active = '';
let io: IntersectionObserver | null = null;
const subs = new Set<() => void>();
const visible = new Map<string, boolean>();

function ensureObserver() {
  if (io) return;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) visible.set(e.target.id, e.isIntersecting);
      // Last section (in page order) that crosses the viewport's middle line wins.
      const next = [...sections].reverse().find((s) => visible.get(s.id))?.id ?? '';
      if (next !== active) {
        active = next;
        subs.forEach((s) => s());
      }
    },
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (el) io.observe(el);
  }
}

/** id of the section currently crossing the middle of the viewport ('' while in the hero). */
export function useActiveSection(): string {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      // Sections mount in the same commit as the subscribers; observe on next frame.
      requestAnimationFrame(ensureObserver);
      return () => subs.delete(cb);
    },
    () => active,
    () => '',
  );
}

/** Calls `cb(progress 0..1)` on every scroll frame. */
export function useScrollProgress(cb: (p: number) => void) {
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      cb(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
