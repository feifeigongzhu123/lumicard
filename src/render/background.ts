import type { Palette, Quality, TemplateDef } from '../types';
import { createCanvas, ctx2d, DESIGN_H, DESIGN_W } from '../lib/canvas';
import { withAlpha } from '../lib/geom';
import { surfaceOf } from '../lib/palettes';

let bgNoise: HTMLCanvasElement | null = null;
function noiseTile(): HTMLCanvasElement {
  if (bgNoise) return bgNoise;
  const size = 180;
  const c = createCanvas(size, size);
  const ctx = ctx2d(c);
  const img = ctx.createImageData(size, size);
  let s = 987654321;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const v = 128 + ((s >>> 25) % 40) - 20;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  bgNoise = c;
  return c;
}

/** 画布背景（卡片之外的空间）：纸感 / 夜空 / 朱红 */
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  t: number,
  seed: number,
  quality: Quality,
) {
  const W = DESIGN_W;
  const H = DESIGN_H;
  const s = surfaceOf(palette, template.skin, template.tone);
  ctx.save();

  // 深色影棚背景：让浅色卡片有对比与体积
  let backA = palette.nightAlt;
  let backB = palette.night;
  if (template.skin === 'crimson') {
    backA = '#3b0d09';
    backB = '#150504';
  } else if (s.dark) {
    backB = '#05060a';
  }

  const bg = ctx.createLinearGradient(0, 0, W * 0.6, H);
  bg.addColorStop(0, backA);
  bg.addColorStop(0.52, backB);
  bg.addColorStop(1, s.dark ? '#04050a' : '#06070b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 环境光
  ctx.globalCompositeOperation = 'screen';
  const glow1 = ctx.createRadialGradient(W * 0.18, H * 0.12, 0, W * 0.18, H * 0.12, W * 0.72);
  glow1.addColorStop(0, withAlpha(palette.scene[0], s.dark ? 0.24 : 0.3));
  glow1.addColorStop(1, withAlpha(palette.scene[0], 0));
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.88, H * 0.9, 0, W * 0.88, H * 0.9, W * 0.66);
  glow2.addColorStop(0, withAlpha(palette.scene[1], s.dark ? 0.18 : 0.22));
  glow2.addColorStop(1, withAlpha(palette.scene[1], 0));
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';

  // 夜空星点
  if (s.dark) {
    for (let i = 0; i < 70; i++) {
      const h1 = frac(Math.sin(seed * 0.001 + i * 12.9898) * 43758.5453);
      const h2 = frac(Math.sin(seed * 0.002 + i * 78.233) * 12543.123);
      const h3 = frac(Math.sin(seed * 0.003 + i * 37.719) * 9631.77);
      const x = h1 * W;
      const y = h2 * H * 0.62;
      const tw = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(t * 1.1 + h3 * 6.28)), 2);
      ctx.globalAlpha = 0.18 + 0.5 * tw;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + h3 * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 纸纹 / 颗粒
  if (quality !== 'gif') {
    const pattern = ctx.createPattern(noiseTile(), 'repeat');
    if (pattern) {
      ctx.globalCompositeOperation = s.dark ? 'overlay' : 'multiply';
      ctx.globalAlpha = s.dark ? 0.06 : 0.045;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // 顶部柔和渐暗，让卡片有体积
  const top = ctx.createLinearGradient(0, 0, 0, H * 0.3);
  top.addColorStop(0, 'rgba(0,0,0,0.18)');
  top.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, H * 0.3);

  ctx.restore();
}

function frac(v: number): number {
  return v - Math.floor(v);
}
