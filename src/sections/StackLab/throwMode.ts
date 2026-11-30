import { gsap } from '../../lib/gsap';

type MatterNS = typeof import('matter-js');

export interface ThrowHandle {
  /** Tear down the engine; animate=true springs every chip back to its grid slot. */
  stop(animate: boolean): void;
}

interface Item {
  el: HTMLElement;
  body: Matter.Body;
  hx: number; // home centre, board-local
  hy: number;
  w: number;
  h: number;
}

const STEP = 1000 / 60;
const MAX_SPEED = 42;
const WALL = 400;

/**
 * Turns the real DOM chips into Matter.js bodies inside `board`.
 * Chips keep their layout slot; we only write `transform` each frame.
 * Dragging uses our own pointer handling (no Matter.Mouse), so the wheel and
 * touch-scrolling on empty space are never captured — only a grabbed chip is.
 */
export async function startThrow(board: HTMLElement, chips: HTMLElement[], section: HTMLElement): Promise<ThrowHandle> {
  const mod = await import('matter-js');
  const M = ((mod as unknown as { default?: MatterNS }).default ?? mod) as MatterNS;
  const { Engine, Bodies, Body, Composite, Constraint } = M;

  // Clear any intro / hover transforms so measurements are the true layout slots.
  gsap.killTweensOf(chips);
  gsap.set(chips, { clearProps: 'transform,opacity,visibility' });

  const b0 = board.getBoundingClientRect();
  const W = b0.width;
  const H = b0.height;

  const engine = Engine.create({ positionIterations: 8, velocityIterations: 6 });
  engine.gravity.y = 1.1;

  const walls = [
    Bodies.rectangle(W / 2, H + WALL / 2, W + WALL * 2, WALL, { isStatic: true }), // floor
    Bodies.rectangle(-WALL / 2, -H / 2, WALL, H * 4, { isStatic: true }), // left
    Bodies.rectangle(W + WALL / 2, -H / 2, WALL, H * 4, { isStatic: true }), // right
  ];

  const items: Item[] = chips.map((el) => {
    const r = el.getBoundingClientRect();
    const hx = r.left - b0.left + r.width / 2;
    const hy = r.top - b0.top + r.height / 2;
    const body = Bodies.rectangle(hx, hy, r.width, r.height, {
      chamfer: { radius: Math.max(0, Math.min(r.width, r.height) / 2 - 0.5) },
      restitution: 0.45,
      friction: 0.08,
      frictionAir: 0.012,
      density: 0.0016,
    });
    // Pop everything up a little before gravity takes over.
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 6, y: -2 - Math.random() * 7 });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
    return { el, body, hx, hy, w: r.width, h: r.height };
  });

  Composite.add(engine.world, [...walls, ...items.map((i) => i.body)]);
  chips.forEach((el) => el.classList.add('is-physics'));

  /* ---------- loop ---------- */
  let raf = 0;
  let running = false;
  let last = 0;
  let acc = 0;

  const sync = () => {
    for (const it of items) {
      const { x, y } = it.body.position;
      it.el.style.transform = `translate3d(${(x - it.hx).toFixed(2)}px, ${(y - it.hy).toFixed(2)}px, 0) rotate(${it.body.angle.toFixed(4)}rad)`;
    }
  };

  const guard = () => {
    for (const it of items) {
      const b = it.body;
      const v = b.velocity;
      const sp = Math.hypot(v.x, v.y);
      if (sp > MAX_SPEED) Body.setVelocity(b, { x: (v.x / sp) * MAX_SPEED, y: (v.y / sp) * MAX_SPEED });
      const { x, y } = b.position;
      // Lost (flung through a wall / far off-screen) → respawn falling from the top.
      if (x < -200 || x > W + 200 || y > H + 300 || y < -2600) {
        Body.setPosition(b, { x: it.w / 2 + Math.random() * Math.max(1, W - it.w), y: -60 - Math.random() * 240 });
        Body.setVelocity(b, { x: 0, y: 0 });
        Body.setAngle(b, 0);
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.1);
      }
    }
  };

  const frame = (now: number) => {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= STEP) {
      Engine.update(engine, STEP);
      acc -= STEP;
    }
    guard();
    sync();
    raf = requestAnimationFrame(frame);
  };

  const play = () => {
    if (running) return;
    running = true;
    last = performance.now();
    acc = 0;
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  // Only simulate while the section is on screen and the tab is visible.
  let onScreen = true;
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen && !document.hidden) play();
    else pause();
  });
  io.observe(section);
  const onVis = () => (document.hidden || !onScreen ? pause() : play());
  document.addEventListener('visibilitychange', onVis);

  /* ---------- drag & fling ---------- */
  let drag: { id: number; c: Matter.Constraint; el: HTMLElement } | null = null;
  const local = (e: PointerEvent) => {
    const r = board.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    const it = items.find((i) => i.el === el);
    if (!it || drag || e.button > 0) return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const p = local(e);
    const c = Constraint.create({
      pointA: p,
      bodyB: it.body,
      pointB: { x: p.x - it.body.position.x, y: p.y - it.body.position.y },
      stiffness: 0.16,
      damping: 0.06,
      length: 0,
    });
    Composite.add(engine.world, c);
    drag = { id: e.pointerId, c, el };
    el.classList.add('is-grabbed');
    play();
  };
  const onMove = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) drag.c.pointA = local(e);
  };
  const release = (e?: PointerEvent) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    Composite.remove(engine.world, drag.c);
    drag.el.classList.remove('is-grabbed');
    drag = null;
  };
  for (const el of chips) {
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
  }

  play();

  return {
    stop(animate: boolean) {
      pause();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      release();
      for (const el of chips) {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', release);
        el.removeEventListener('pointercancel', release);
        el.removeEventListener('lostpointercapture', release);
        el.classList.remove('is-physics', 'is-grabbed');
      }
      const final = items.map((it) => {
        const deg = (it.body.angle * 180) / Math.PI;
        return {
          el: it.el,
          x: it.body.position.x - it.hx,
          y: it.body.position.y - it.hy,
          r: ((((deg % 360) + 540) % 360) - 180), // shortest way home
        };
      });
      Composite.clear(engine.world, false);
      Engine.clear(engine);

      if (!animate) {
        chips.forEach((el) => { el.style.transform = ''; });
        return;
      }
      final.forEach((f, i) => {
        gsap.fromTo(
          f.el,
          { x: f.x, y: f.y, rotation: f.r },
          { x: 0, y: 0, rotation: 0, duration: 1.1, delay: i * 0.012, ease: 'expo.inOut', clearProps: 'transform' },
        );
      });
    },
  };
}
