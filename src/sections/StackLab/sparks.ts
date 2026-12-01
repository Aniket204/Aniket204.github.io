/**
 * One shared, fixed, full-viewport canvas for chip "pings": a hairline outline
 * that expands off the chip and fades, plus a few pixel-sized data bits and
 * short traces that drift a little way out from its edge and flicker out.
 * No gravity, nothing leaves the chip's neighbourhood, everything is gone in
 * about half a second. Pooled and capped; the rAF loop only runs while
 * something is alive.
 */
type Kind = 'ring' | 'bit' | 'trace';

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Unit direction of travel (traces are drawn along it). */
  dx: number;
  dy: number;
  life: number;
  max: number;
  /** bit: side length · trace: length · ring: how far the outline grows. */
  size: number;
  color: string;
  /** ring only: the source box, its corner radius and how far it lifts with the chip. */
  w: number;
  h: number;
  r: number;
  lift: number;
  glow: boolean;
}

export interface BurstOptions {
  /** 1 for a chip; the featured card uses a little more. */
  power?: number;
  /** Corner radius of the outline (defaults to a pill: half the height). */
  radius?: number;
  /** px the element rises on hover, so the outline follows it. */
  lift?: number;
}

const MAX = 120;
const DRAG = 0.88; // per 60fps frame: bits travel ~8× their start speed in px
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export class Sparks {
  private ctx: CanvasRenderingContext2D;
  private live: Particle[] = [];
  private pool: Particle[] = [];
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private w = 0;
  private h = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  private resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  };

  private spawn(): Particle {
    if (this.live.length >= MAX) this.recycle(0);
    const p = this.pool.pop() ?? ({} as Particle);
    this.live.push(p);
    return p;
  }

  private recycle(i: number) {
    const [p] = this.live.splice(i, 1);
    if (p) this.pool.push(p);
  }

  /**
   * Ping around `box` (viewport coordinates). `color` leads (outline, most bits);
   * `accent` mixes into the bits and traces.
   */
  burst(box: DOMRect, color: string, accent: string, opts: BurstOptions = {}) {
    const power = opts.power ?? 1;
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const hw = box.width / 2;
    const hh = box.height / 2;
    const glow = document.documentElement.dataset.theme !== 'light';

    Object.assign(this.spawn(), {
      kind: 'ring', x: cx, y: cy, vx: 0, vy: 0, dx: 0, dy: 0,
      life: 0, max: 30, size: 7 * power, color,
      w: box.width, h: box.height, r: Math.min(opts.radius ?? hh, hh), lift: opts.lift ?? 0, glow,
    } satisfies Particle);

    const n = Math.round(11 * power);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // Start on a squircle that hugs the chip outline, then drift outwards.
      const ex = Math.sign(c) * Math.pow(Math.abs(c), 1 / 3);
      const ey = Math.sign(s) * Math.pow(Math.abs(s), 1 / 3);
      const trace = i % 4 === 0;
      const sp = (trace ? 2.4 : 1.2) + Math.random() * 2 * power;
      Object.assign(this.spawn(), {
        kind: trace ? 'trace' : 'bit',
        x: cx + ex * (hw + 2),
        y: cy + ey * (hh + 2),
        vx: c * sp,
        vy: s * sp,
        dx: c,
        dy: s,
        life: 0,
        max: 22 + Math.random() * 18,
        size: trace ? 5 + Math.random() * 5 : Math.random() < 0.7 ? 1.5 : 2.5,
        color: i % 3 === 2 ? accent : color,
        w: 0, h: 0, r: 0, lift: 0, glow: false,
      } satisfies Particle);
    }

    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    const dt = Math.min(3, (now - this.last) / 16.667);
    this.last = now;
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    const drag = Math.pow(DRAG, dt);

    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i];
      p.life += dt;
      if (p.life >= p.max) {
        this.recycle(i);
        continue;
      }
      const t = p.life / p.max;
      ctx.strokeStyle = p.color;
      ctx.fillStyle = p.color;

      if (p.kind === 'ring') {
        const g = 1.5 + easeOut(t) * p.size;
        const y = p.y - p.lift * easeOut(Math.min(1, t * 1.6));
        ctx.globalAlpha = 0.7 * (1 - t) * (1 - t);
        ctx.lineWidth = 1;
        if (p.glow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        roundRect(ctx, p.x - p.w / 2 - g, y - p.h / 2 - g, p.w + g * 2, p.h + g * 2, p.r + g);
        ctx.stroke();
        ctx.shadowBlur = 0;
        continue;
      }

      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // Solid, then a digital flicker as it fades.
      const fade = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
      const flick = t < 0.5 || Math.floor(p.life / 2) % 2 ? 1 : 0.35;
      ctx.globalAlpha = 0.9 * fade * flick;

      if (p.kind === 'bit') {
        const s = p.size;
        ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      } else {
        const len = p.size * (1 - t * 0.6);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.dx * len, p.y - p.dy * len);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
    if (this.live.length) {
      this.raf = requestAnimationFrame(this.tick);
    } else {
      this.raf = 0;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.live.length = 0;
    window.removeEventListener('resize', this.resize);
  }
}

/** Rounded-rect path (uses the native call where available). */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
    return;
  }
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
