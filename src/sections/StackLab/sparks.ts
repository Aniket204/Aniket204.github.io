import { icons } from '../../lib/icons';

/**
 * One shared, fixed, full-viewport canvas for chip "bursts":
 * squares, dots, plus-glyphs and a few mini brand logos shoot up out of a chip,
 * fall with gravity and fade. Pooled and capped; the rAF loop only runs while
 * particles are alive.
 */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  kind: 0 | 1 | 2 | 3; // square, dot, plus, logo
  rot: number;
  vr: number;
  path?: Path2D;
  stroke?: boolean;
}

const MAX = 240;
const GRAVITY = 0.3;

export class Sparks {
  private ctx: CanvasRenderingContext2D;
  private live: Particle[] = [];
  private pool: Particle[] = [];
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private paths = new Map<string, Path2D>();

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

  private path(id: string): { p: Path2D; stroke: boolean } | null {
    const def = icons[id];
    if (!def) return null;
    let p = this.paths.get(id);
    if (!p) {
      p = new Path2D(def.path);
      this.paths.set(id, p);
    }
    return { p, stroke: def.kind === 'stroke' };
  }

  private spawn(): Particle {
    if (this.live.length >= MAX) this.recycle(0);
    return this.pool.pop() ?? ({} as Particle);
  }

  private recycle(i: number) {
    const [p] = this.live.splice(i, 1);
    if (p) this.pool.push(p);
  }

  burst(x: number, y: number, colors: string[], opts: { count?: number; power?: number; iconId?: string } = {}) {
    const power = opts.power ?? 1;
    const count = opts.count ?? 14;
    for (let i = 0; i < count; i++) {
      const p = this.spawn();
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15; // mostly upward fan
      const sp = (2.5 + Math.random() * 7) * power;
      Object.assign(p, {
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0,
        max: 40 + Math.random() * 45,
        size: 2 + Math.random() * 3,
        color: colors[i % colors.length],
        kind: (i % 3) as 0 | 1 | 2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        path: undefined,
        stroke: false,
      });
      this.live.push(p);
    }
    // A few mini logos get thrown hard — some leave the top of the screen.
    const logo = opts.iconId ? this.path(opts.iconId) : null;
    if (logo) {
      const n = Math.max(2, Math.round(3 * power));
      for (let i = 0; i < n; i++) {
        const p = this.spawn();
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
        const sp = (7 + Math.random() * 8) * power;
        Object.assign(p, {
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: 70 + Math.random() * 40,
          size: 11 + Math.random() * 7,
          color: colors[0],
          kind: 3 as const,
          rot: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 0.18,
          path: logo.p,
          stroke: logo.stroke,
        });
        this.live.push(p);
      }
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
    const drag = Math.pow(0.985, dt);

    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i];
      p.life += dt;
      if (p.life >= p.max || p.y > this.h + 80) {
        this.recycle(i);
        continue;
      }
      p.vy += GRAVITY * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const t = p.life / p.max;
      ctx.globalAlpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      switch (p.kind) {
        case 0:
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          break;
        case 1:
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 2:
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.lineTo(p.size, 0);
          ctx.moveTo(0, -p.size);
          ctx.lineTo(0, p.size);
          ctx.stroke();
          break;
        case 3: {
          const s = p.size / 24;
          ctx.scale(s, s);
          ctx.translate(-12, -12);
          if (p.stroke) {
            ctx.lineWidth = 1.8;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke(p.path!);
          } else {
            ctx.fill(p.path!);
          }
          break;
        }
      }
      ctx.restore();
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
