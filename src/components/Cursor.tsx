import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { hasFinePointer } from '../lib/env';
import './Cursor.css';

/**
 * Custom cursor: a blend-mode dot + a trailing ring.
 *  - `data-cursor="label"` on any element → ring grows and shows the label.
 *  - links / buttons → ring grows.
 *  - `data-magnetic` (optional value = strength, default 0.3) → element is pulled toward the pointer.
 *    Put it on an element that has no other GSAP transforms.
 * Disabled on touch / coarse pointers.
 */
export function Cursor() {
  const [enabled] = useState(hasFinePointer);
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    const r = root.current!;
    const xDot = gsap.quickTo(dot.current, 'x', { duration: 0.1, ease: 'power3' });
    const yDot = gsap.quickTo(dot.current, 'y', { duration: 0.1, ease: 'power3' });
    const xRing = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' });
    const yRing = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' });

    let magnet: HTMLElement | null = null;
    let shown = false;

    const release = (el: HTMLElement) =>
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        r.classList.remove('is-hidden');
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
      if (magnet) {
        const b = magnet.getBoundingClientRect();
        const s = parseFloat(magnet.dataset.magnetic || '') || 0.3;
        gsap.to(magnet, {
          x: (e.clientX - (b.left + b.width / 2)) * s,
          y: (e.clientY - (b.top + b.height / 2)) * s,
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      const labelled = t.closest<HTMLElement>('[data-cursor]');
      const interactive = t.closest('a, button, [role="button"], [role="option"], label, summary');
      const text = t.closest('input, textarea');
      const text_ = labelled?.dataset.cursor ?? '';
      r.classList.toggle('is-label', !!text_);
      r.classList.toggle('is-hover', !text_ && !!interactive);
      r.classList.toggle('is-text', !!text);
      if (label.current) label.current.textContent = text_;
      const m = t.closest<HTMLElement>('[data-magnetic]');
      if (m !== magnet) {
        if (magnet) release(magnet);
        magnet = m;
      }
    };

    const onLeaveWindow = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        r.classList.add('is-hidden');
        shown = false;
        if (magnet) { release(magnet); magnet = null; }
      }
    };
    const onDown = () => r.classList.add('is-down');
    const onUp = () => r.classList.remove('is-down');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerout', onLeaveWindow, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onLeaveWindow);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="cursor is-hidden" ref={root} aria-hidden="true">
      <div className="cursor__ring" ref={ring}>
        <div className="cursor__ring-inner" />
        <span className="cursor__label" ref={label} />
      </div>
      <div className="cursor__dot" ref={dot} />
    </div>
  );
}
