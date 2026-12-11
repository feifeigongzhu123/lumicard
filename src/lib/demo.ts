import type { ProcessedPhoto } from '../types';
import { createCanvas, ctx2d } from './canvas';
import { withAlpha } from './geom';

/** 程序化生成的“示例照片”，用于空槽位预览与快速体验。 */
export function makeDemoPhoto(variant = 0): ProcessedPhoto {
  const size = 900;
  const c = createCanvas(size, size);
  const ctx = ctx2d(c);

  const scenes = [
    { sky: ['#f7c873', '#e98b5f', '#7b4a6b'], sun: '#fff2c8', hills: ['#5a3550', '#2c1c30'] },
    { sky: ['#b8d8ff', '#7aa6e8', '#2c4a80'], sun: '#ffffff', hills: ['#2b4a6f', '#14243a'] },
    { sky: ['#ffd6e0', '#f2a0b5', '#8a4a63'], sun: '#fff5f0', hills: ['#6b3a4e', '#331f2a'] },
    { sky: ['#cdebd4', '#86b894', '#31503f'], sun: '#f6ffe9', hills: ['#2f4d3c', '#16261d'] },
  ];
  const s = scenes[variant % scenes.length];

  const g = ctx.createLinearGradient(0, 0, 0, size * 0.75);
  g.addColorStop(0, s.sky[0]);
  g.addColorStop(0.55, s.sky[1]);
  g.addColorStop(1, s.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // 太阳 / 月亮
  const sun = ctx.createRadialGradient(size * 0.68, size * 0.32, 0, size * 0.68, size * 0.32, size * 0.4);
  sun.addColorStop(0, withAlpha(s.sun, 0.95));
  sun.addColorStop(0.12, withAlpha(s.sun, 0.55));
  sun.addColorStop(1, withAlpha(s.sun, 0));
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, size, size);

  // 云
  for (let i = 0; i < 7; i++) {
    const x = (i * 137.5) % size;
    const y = 80 + ((i * 89) % 260);
    const r = 60 + ((i * 41) % 90);
    const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
    cg.addColorStop(0, 'rgba(255,255,255,0.22)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 山
  const baseY = size * 0.72;
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = s.hills[layer];
    ctx.globalAlpha = layer === 0 ? 0.85 : 1;
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, baseY + layer * 90);
    for (let x = 0; x <= size; x += 60) {
      const h = Math.sin((x / size) * Math.PI * 2.2 + layer * 1.7) * 60 + Math.sin(x * 0.017) * 25;
      ctx.lineTo(x, baseY + layer * 90 - h);
    }
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 前景光斑
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 160;
    const y = size * 0.86;
    const r = 90;
    const bg = ctx.createRadialGradient(x, y, 0, x, y, r);
    bg.addColorStop(0, 'rgba(255,255,255,0.14)');
    bg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const out = c;
  return { canvas: out, source: c, width: size, height: size, name: `demo-${variant}.jpg` };
}
