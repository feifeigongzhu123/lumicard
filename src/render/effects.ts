import type { EffectId, Palette, Quality, Tone } from '../types';
import { createCanvas, ctx2d } from '../lib/canvas';
import { heartPath, mod, softStarPath, withAlpha } from '../lib/geom';

export interface EffectScene {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  t: number;
  seed: number;
  palette: Palette;
  tone: Tone;
  intensity: number;
  quality: Quality;
  card: { x: number; y: number; w: number; h: number };
  effects: Record<EffectId, boolean>;
  forbid?: EffectId[];
}

const LOOP = 4;

function hash3(a: number, b: number, c: number): number {
  let x = (a | 0) ^ Math.imul(b | 0, 0x9e3779b1) ^ Math.imul(c | 0, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

function qualityFactor(q: Quality): number {
  if (q === 'gif') return 0.55;
  if (q === 'export') return 1.12;
  return 1;
}

function active(e: EffectScene, id: EffectId): boolean {
  if (!e.effects[id]) return false;
  if (e.forbid && e.forbid.includes(id)) return false;
  return true;
}

const glowCache = new Map<string, HTMLCanvasElement>();
function glowSprite(color: string): HTMLCanvasElement {
  const hit = glowCache.get(color);
  if (hit) return hit;
  const size = 256;
  const c = createCanvas(size, size);
  const ctx = ctx2d(c);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, withAlpha(color, 0.95));
  g.addColorStop(0.35, withAlpha(color, 0.45));
  g.addColorStop(0.7, withAlpha(color, 0.12));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  glowCache.set(color, c);
  return c;
}

let noiseTile: HTMLCanvasElement | null = null;
function getNoiseTile(): HTMLCanvasElement {
  if (noiseTile) return noiseTile;
  const size = 160;
  const c = createCanvas(size, size);
  const ctx = ctx2d(c);
  const data = ctx.createImageData(size, size);
  let s = 1234567;
  for (let i = 0; i < data.data.length; i += 4) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const v = 128 + ((s >>> 24) % 64) - 32;
    data.data[i] = v;
    data.data[i + 1] = v;
    data.data[i + 2] = v;
    data.data[i + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  noiseTile = c;
  return c;
}

const patternCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern>();
function noisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const hit = patternCache.get(ctx);
  if (hit) return hit;
  const p = ctx.createPattern(getNoiseTile(), 'repeat');
  if (p) patternCache.set(ctx, p);
  return p;
}

/** 卡片背后：极光、散景 */
export function drawAmbientEffects(e: EffectScene) {
  const { ctx, W, H, t, palette, intensity } = e;

  if (active(e, 'aurora')) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const blobs = 6;
    for (let i = 0; i < blobs; i++) {
      const ph = hash3(e.seed, i, 11) * Math.PI * 2;
      const cx = W * (0.12 + 0.76 * hash3(e.seed, i, 12)) + Math.sin(t * 0.45 + ph) * W * 0.1;
      const cy = H * (0.06 + 0.34 * hash3(e.seed, i, 13)) + Math.cos(t * 0.37 + ph) * H * 0.05;
      const rx = Math.max(W, H) * (0.26 + 0.2 * hash3(e.seed, i, 14));
      const ry = rx * (0.42 + 0.5 * hash3(e.seed, i, 15));
      const color = i % 2 === 0 ? palette.scene[i % palette.scene.length] : palette.accent2;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      g.addColorStop(0, withAlpha(color, 0.42 * intensity));
      g.addColorStop(0.4, withAlpha(color, 0.18 * intensity));
      g.addColorStop(1, withAlpha(color, 0));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = g;
      ctx.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
      ctx.restore();
    }
    ctx.restore();
  }

  if (active(e, 'bokeh')) {
    const qf = qualityFactor(e.quality);
    const count = Math.round(14 * intensity * qf);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const ph = hash3(e.seed, i, 21);
      const speed = 18 + hash3(e.seed, i, 22) * 26;
      const y = mod(t * speed + ph * (H + 240), H + 240) - 120;
      const x = hash3(e.seed, i, 23) * W + Math.sin(t * 0.5 + ph * 6.28) * 30;
      const r = (46 + hash3(e.seed, i, 24) * 96) * (0.7 + 0.3 * intensity);
      const color = palette.particles[i % palette.particles.length];
      const sprite = glowSprite(color);
      ctx.globalAlpha = (0.1 + hash3(e.seed, i, 25) * 0.16) * intensity;
      ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
}

/** 卡片之上：所有前景特效 + 画面质感 */
export function drawForegroundEffects(e: EffectScene) {
  const { ctx, W, H, t, palette, intensity, quality } = e;
  const qf = qualityFactor(quality);

  if (active(e, 'fireworks')) {
    const bursts = [
      { at: 0.72, x: 0.28, y: 0.24 },
      { at: 1.28, x: 0.72, y: 0.18 },
      { at: 2.12, x: 0.5, y: 0.3 },
      { at: 2.92, x: 0.3, y: 0.15 },
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let b = 0; b < bursts.length; b++) {
      const burst = bursts[b];
      const age = mod(t - burst.at, LOOP);
      const life = 1.5;
      if (age > life) continue;
      const ox = W * burst.x;
      const oy = H * burst.y;
      const sparks = Math.round(46 * Math.min(1.3, intensity) * qf);
      const fade = Math.pow(1 - age / life, 1.4);
      for (let i = 0; i < sparks; i++) {
        const a = hash3(e.seed, b * 97 + i, 31) * Math.PI * 2;
        const sp = 120 + hash3(e.seed, b * 97 + i, 32) * 300;
        const drag = 0.44;
        const d = sp * age * (1 - drag * age * 0.5);
        const g = 90 * age * age;
        const x = ox + Math.cos(a) * d;
        const y = oy + Math.sin(a) * d + g;
        const color = palette.particles[(i + b) % palette.particles.length];
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + 1.6 * fade, 0, Math.PI * 2);
        ctx.fill();
        if (quality !== 'gif') {
          const d2 = sp * Math.max(0, age - 0.045) * (1 - drag * Math.max(0, age - 0.045) * 0.5);
          ctx.globalAlpha = 0.28 * fade;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ox + Math.cos(a) * d2, oy + Math.sin(a) * d2 + 90 * Math.max(0, age - 0.045) ** 2);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      }
      const flash = Math.max(0, 1 - age / 0.22);
      if (flash > 0) {
        const sprite = glowSprite(palette.shine);
        const r = 130 * (0.6 + flash);
        ctx.globalAlpha = flash * 0.5;
        ctx.drawImage(sprite, ox - r, oy - r, r * 2, r * 2);
      }
    }
    ctx.restore();
  }

  if (active(e, 'confetti')) {
    const count = Math.round(78 * Math.min(1.4, intensity) * qf);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const phase = hash3(e.seed, i, 41) * LOOP;
      const age = mod(t + phase, LOOP);
      const life = 3.0;
      if (age > life) continue;
      const vx = (hash3(e.seed, i, 42) - 0.5) * 190;
      const vy = 150 + hash3(e.seed, i, 43) * 190;
      const x =
        hash3(e.seed, i, 44) * W +
        vx * age +
        Math.sin(age * 3.4 + hash3(e.seed, i, 45) * 6.28) * (14 + 12 * hash3(e.seed, i, 46));
      const y = -40 + vy * age + 0.5 * 55 * age * age;
      if (y > H + 40) continue;
      const rot = hash3(e.seed, i, 47) * 6.28 + age * (2.4 + hash3(e.seed, i, 48) * 5);
      const w = 7 + hash3(e.seed, i, 49) * 10;
      const h = 4 + hash3(e.seed, i, 50) * 6;
      const alpha = Math.min(1, age * 3) * Math.min(1, (life - age) * 2.2) * 0.95;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = palette.particles[i % palette.particles.length];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, Math.cos(rot * 1.7) * 0.7 + 0.3);
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.restore();
  }

  if (active(e, 'hearts')) {
    const count = Math.round(22 * intensity * qf);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ph = hash3(e.seed, i, 61) * (H + 160);
      const y = H + 60 - mod(t * (22 + hash3(e.seed, i, 62) * 26) + ph, H + 160);
      const x =
        hash3(e.seed, i, 63) * W + Math.sin(t * 0.9 + hash3(e.seed, i, 64) * 6.28) * (16 + 18 * hash3(e.seed, i, 65));
      const size = 12 + hash3(e.seed, i, 66) * 26;
      const color = palette.particles[i % palette.particles.length];
      ctx.globalAlpha = (0.24 + hash3(e.seed, i, 67) * 0.42) * Math.min(1.2, intensity);
      ctx.fillStyle = color;
      heartPath(ctx, x, y, size);
      ctx.fill();
    }
    ctx.restore();
  }

  if (active(e, 'snow')) {
    const count = Math.round(80 * intensity * qf);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ph = hash3(e.seed, i, 71) * (H + 80);
      const y = mod(t * (26 + hash3(e.seed, i, 72) * 34) + ph, H + 80) - 40;
      const x = hash3(e.seed, i, 73) * W + Math.sin(t * 0.7 + hash3(e.seed, i, 74) * 6.28) * 26;
      const r = 1.6 + hash3(e.seed, i, 75) * 4.2;
      ctx.globalAlpha = (0.35 + hash3(e.seed, i, 76) * 0.5) * Math.min(1.3, intensity);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (active(e, 'sparkles')) {
    const count = Math.round(38 * Math.min(1.3, intensity) * qf);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const px = hash3(e.seed, i, 81) * W;
      const py = hash3(e.seed, i, 82) * H;
      const phase = hash3(e.seed, i, 83);
      const wave = Math.sin((t / LOOP) * Math.PI * 2 * (1 + (i % 3)) + phase * 6.28);
      const alpha = Math.pow(Math.max(0, wave), 5) * 0.9 * intensity;
      if (alpha < 0.02) continue;
      const size = 6 + hash3(e.seed, i, 84) * 16;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = palette.shine;
      softStarPath(ctx, px, py, size);
      ctx.fill();
    }
    ctx.restore();
  }

  if (active(e, 'lightleak')) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const p1 = (0.5 + 0.5 * Math.sin(t * 0.6)) * 0.9;
    const p2 = (0.5 + 0.5 * Math.cos(t * 0.43 + 1.4)) * 0.9;
    const leaks = [
      { x: W * (0.12 + 0.25 * p1), y: H * (0.1 + 0.2 * p1), r: W * 0.72, a: 0.2, c: palette.scene[0] },
      { x: W * (0.86 - 0.2 * p2), y: H * (0.82 - 0.18 * p2), r: W * 0.62, a: 0.15, c: palette.scene[1] },
    ];
    for (const l of leaks) {
      const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      g.addColorStop(0, withAlpha(l.c, l.a * intensity));
      g.addColorStop(0.4, withAlpha(l.c, l.a * 0.4 * intensity));
      g.addColorStop(1, withAlpha(l.c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  if (active(e, 'grain')) {
    const pattern = noisePattern(ctx);
    if (pattern) {
      const ox = hash3(e.seed, Math.floor(t * 12), 91) * 160;
      const oy = hash3(e.seed, Math.floor(t * 12), 92) * 160;
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = quality === 'gif' ? 0.05 : 0.07;
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W + 200, H + 200);
      ctx.restore();
    }
  }

  if (active(e, 'vignette')) {
    const g = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.24, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.72, 'rgba(0,0,0,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0.46)');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
