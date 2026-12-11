import type { Palette, TemplateDef } from '../types';
import { createCanvas, ctx2d, DESIGN_H, DESIGN_W } from '../lib/canvas';
import { roundRectPath, softStarPath, heartPath, withAlpha } from '../lib/geom';
import { surfaceOf } from '../lib/palettes';
import { fontStack } from '../lib/text';
import { drawDecorOver, drawDecorUnder, type CardRect } from './decor';

export interface SceneAssets {
  base: HTMLCanvasElement;
  frame: HTMLCanvasElement;
  cover: HTMLCanvasElement;
}

let surfaceNoise: HTMLCanvasElement | null = null;
function noise(): HTMLCanvasElement {
  if (surfaceNoise) return surfaceNoise;
  const size = 200;
  const c = createCanvas(size, size);
  const ctx = ctx2d(c);
  const img = ctx.createImageData(size, size);
  let s = 20240607;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const v = 128 + ((s >>> 26) % 28) - 14;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  surfaceNoise = c;
  return c;
}

export function buildScene(
  template: TemplateDef,
  palette: Palette,
  card: CardRect = { x: 56, y: 56, w: 968, h: 1328 },
  scale = 1,
  customBg?: HTMLCanvasElement | null,
): SceneAssets {
  const base = createCanvas(DESIGN_W * scale, DESIGN_H * scale);
  const bctx = ctx2d(base);
  bctx.scale(scale, scale);
  paintCardSurface(bctx, template, palette, card, customBg);
  drawDecorUnder(bctx, template, palette, card);

  const frame = createCanvas(DESIGN_W * scale, DESIGN_H * scale);
  const fctx = ctx2d(frame);
  fctx.scale(scale, scale);
  drawDecorOver(fctx, template, palette, card);

  const cover = createCanvas(card.w * scale, card.h * scale);
  const cctx = ctx2d(cover);
  cctx.scale(scale, scale);
  paintCover(cctx, template, palette, card.w, card.h, customBg);

  return { base, frame, cover };
}

function paintCardSurface(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  card: CardRect,
  customBg?: HTMLCanvasElement | null,
) {
  const s = surfaceOf(palette, template.skin, template.tone);

  if (customBg) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 52;
    ctx.shadowOffsetY = 22;
    ctx.fillStyle = '#000';
    roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
    ctx.clip();
    const sc = Math.max(card.w / customBg.width, card.h / customBg.height);
    const dw = customBg.width * sc;
    const dh = customBg.height * sc;
    ctx.drawImage(customBg, card.x + (card.w - dw) / 2, card.y + (card.h - dh) / 2, dw, dh);
    const shade = ctx.createLinearGradient(0, card.y, 0, card.y + card.h);
    shade.addColorStop(0, 'rgba(0,0,0,0.16)');
    shade.addColorStop(0.5, 'rgba(0,0,0,0.03)');
    shade.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = shade;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, card.x + 0.6, card.y + 0.6, card.w - 1.2, card.h - 1.2, 28);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetY = 22;
  const g = ctx.createLinearGradient(card.x, card.y, card.x + card.w * 0.35, card.y + card.h);
  g.addColorStop(0, s.surface);
  g.addColorStop(0.55, s.surface);
  g.addColorStop(1, s.surfaceAlt);
  ctx.fillStyle = g;
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();

  // 光泽
  const sheen = ctx.createRadialGradient(card.x + card.w * 0.28, card.y + card.h * 0.08, 10, card.x + card.w * 0.28, card.y + card.h * 0.08, card.w * 0.95);
  sheen.addColorStop(0, withAlpha(s.dark ? '#ffffff' : '#ffffff', s.dark ? 0.07 : 0.42));
  sheen.addColorStop(0.5, withAlpha('#ffffff', s.dark ? 0.02 : 0.1));
  sheen.addColorStop(1, withAlpha('#ffffff', 0));

  const pattern = ctx.createPattern(noise(), 'repeat');
  if (pattern) {
    ctx.globalCompositeOperation = s.dark ? 'overlay' : 'multiply';
    ctx.globalAlpha = s.dark ? 0.05 : 0.035;
    ctx.fillStyle = pattern;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.fillStyle = sheen;
  ctx.fillRect(card.x, card.y, card.w, card.h);
  ctx.restore();

  // 边缘微高光，把卡片从背景里“托”起来
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, card.x + 0.6, card.y + 0.6, card.w - 1.2, card.h - 1.2, 28);
  ctx.stroke();
  ctx.restore();
}

function paintCover(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  w: number,
  h: number,
  customBg?: HTMLCanvasElement | null,
) {
  const s = surfaceOf(palette, template.skin, template.tone);
  // 浅色内页配深色封面，打开时才有“掀开”的反差
  const deep = !s.dark;
  const baseA = deep ? palette.nightAlt : s.surfaceAlt;
  const baseB = deep ? palette.night : s.surface;
  const ink = deep ? palette.nightInk : s.ink;
  const sub = deep ? palette.nightSub : s.sub;

  if (customBg) {
    const sc = Math.max(w / customBg.width, h / customBg.height);
    const dw = customBg.width * sc;
    const dh = customBg.height * sc;
    ctx.drawImage(customBg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(8,6,4,0.5)');
    shade.addColorStop(0.55, 'rgba(8,6,4,0.38)');
    shade.addColorStop(1, 'rgba(8,6,4,0.62)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  } else {
    const g = ctx.createLinearGradient(0, 0, w * 0.7, h);
    g.addColorStop(0, baseA);
    g.addColorStop(0.5, baseB);
    g.addColorStop(1, baseA);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.34, 10, w * 0.5, h * 0.34, w * 0.9);
    glow.addColorStop(0, withAlpha(palette.scene[0], 0.34));
    glow.addColorStop(1, withAlpha(palette.scene[0], 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.strokeStyle = withAlpha(palette.accent, 0.85);
  ctx.lineWidth = 3;
  roundRectPath(ctx, 26, 26, w - 52, h - 52, 22);
  ctx.stroke();
  ctx.strokeStyle = withAlpha(palette.accent2, 0.45);
  ctx.lineWidth = 1;
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 16);
  ctx.stroke();

  // 中央徽章
  const cx = w / 2;
  const cy = h * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = withAlpha(palette.accent, 0.55);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 116, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 96, Math.sin(a) * 96);
    ctx.lineTo(Math.cos(a) * 116, Math.sin(a) * 116);
    ctx.stroke();
  }
  drawCoverEmblem(ctx, template.ornament, palette, 58);
  ctx.restore();

  // 火漆印
  drawWaxSeal(ctx, cx, h * 0.68, 54, palette);

  // 文字
  ctx.textAlign = 'center';
  ctx.fillStyle = withAlpha(ink, 0.92);
  ctx.font = `700 42px ${fontStack('serif')}`;
  ctx.fillText(template.titleText, cx, h * 0.795);
  ctx.fillStyle = withAlpha(sub, 0.85);
  ctx.font = `500 21px ${fontStack('serif')}`;
  ctx.fillText('轻 触 开 启', cx, h * 0.855);
  ctx.fillStyle = withAlpha(palette.accent2, 0.8);
  ctx.font = `600 13px ${fontStack('body')}`;
  ctx.fillText('TAP TO OPEN', cx, h * 0.885);

  ctx.fillStyle = withAlpha(sub, 0.45);
  ctx.font = `600 12px ${fontStack('body')}`;
  ctx.fillText('L U M I C A R D', cx, 76);
  ctx.fillStyle = withAlpha(palette.accent2, 0.55);
  ctx.font = `600 14px ${fontStack('serif')}`;
  ctx.fillText('光 笺', cx, h - 74);
}

function drawCoverEmblem(
  ctx: CanvasRenderingContext2D,
  ornament: string,
  palette: Palette,
  size: number,
) {
  ctx.fillStyle = withAlpha(palette.accent, 0.9);
  ctx.strokeStyle = withAlpha(palette.accent, 0.9);
  ctx.lineWidth = 2.4;
  switch (ornament) {
    case 'hearts':
      heartPath(ctx, 0, 0, size * 1.5);
      ctx.fill();
      break;
    case 'redpaper': {
      ctx.font = `700 ${size * 1.5}px ${fontStack('serif')}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('福', 0, 4);
      break;
    }
    case 'film': {
      for (let i = -1; i <= 1; i++) {
        ctx.strokeRect(i * 26 - 9, -18, 18, 36);
      }
      break;
    }
    case 'letter': {
      ctx.strokeRect(-34, -24, 68, 48);
      ctx.beginPath();
      ctx.moveTo(-34, -24);
      ctx.lineTo(0, 4);
      ctx.lineTo(34, -24);
      ctx.stroke();
      break;
    }
    case 'balloons': {
      ctx.beginPath();
      ctx.ellipse(0, -6, 22, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(12, 40, 2, 54);
      ctx.stroke();
      break;
    }
    case 'candle': {
      ctx.fillRect(-5, -12, 10, 42);
      const fg = ctx.createRadialGradient(0, -26, 0, 0, -26, 20);
      fg.addColorStop(0, withAlpha('#fffbe8', 0.95));
      fg.addColorStop(1, withAlpha(palette.scene[1], 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'fireworks': {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
        ctx.stroke();
      }
      break;
    }
    default: {
      softStarPath(ctx, 0, 0, size * 1.2);
      ctx.fill();
    }
  }
}

function drawWaxSeal(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, palette: Palette) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 2, 0, 0, r);
  g.addColorStop(0, '#c94a3a');
  g.addColorStop(1, '#8c1a12');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const rr = r * (i % 2 === 0 ? 1 : 0.945);
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = withAlpha(palette.accent2, 0.7);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = withAlpha(palette.accent2, 0.95);
  ctx.font = `700 ${Math.round(r * 0.72)}px ${fontStack('serif')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('笺', 0, 2);
  ctx.restore();
}
