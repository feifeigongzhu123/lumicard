import type { Palette, PhotoSlot, TemplateDef } from '../types';
import { archPath, heartPath, roundRectPath, withAlpha } from '../lib/geom';
import { surfaceOf } from '../lib/palettes';
import { fontStack } from '../lib/text';

export interface CardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawDecorUnder(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  card: CardRect,
) {
  if (template.plain) return;
  const s = surfaceOf(palette, template.skin, template.tone);
  switch (template.ornament) {
    case 'balloons':
      drawBunting(ctx, card, palette);
      drawBalloon(ctx, card.x + 60, card.y + 90, 62, 78, palette.accent2, -0.1);
      drawBalloon(ctx, card.x + 138, card.y + 66, 48, 62, palette.accent, 0.08);
      drawBalloon(ctx, card.x + card.w - 70, card.y + 96, 58, 74, palette.scene[0], 0.12);
      drawBalloon(ctx, card.x + card.w - 142, card.y + 66, 42, 56, palette.accent2, -0.06);
      break;

    case 'candle': {
      const g = ctx.createRadialGradient(card.x + card.w / 2, card.y + card.h * 0.72, 10, card.x + card.w / 2, card.y + card.h * 0.72, card.w * 0.62);
      g.addColorStop(0, withAlpha(palette.scene[1], 0.3));
      g.addColorStop(0.5, withAlpha(palette.scene[0], 0.12));
      g.addColorStop(1, withAlpha(palette.scene[0], 0));
      ctx.fillStyle = g;
      ctx.fillRect(card.x, card.y, card.w, card.h);
      drawCake(ctx, card.x + card.w / 2, card.y + 1120, palette, s.gold);
      break;
    }

    case 'fireworks':
      drawHills(ctx, card, palette, s.dark);
      break;

    case 'redpaper':
      drawGoldFrame(ctx, card, 26, palette.accent, 3, 0.9);
      drawGoldFrame(ctx, card, 44, palette.accent2, 1.2, 0.55);
      drawCloudCorner(ctx, card.x + 92, card.y + 92, palette.accent, 1);
      drawCloudCorner(ctx, card.x + card.w - 92, card.y + card.h - 92, palette.accent, -1);
      drawFuWatermark(ctx, card, palette);
      break;

    case 'hearts': {
      const g = ctx.createRadialGradient(card.x + card.w * 0.5, card.y + card.h * 0.42, 20, card.x + card.w * 0.5, card.y + card.h * 0.42, card.w * 0.7);
      g.addColorStop(0, withAlpha(palette.scene[0], 0.16));
      g.addColorStop(1, withAlpha(palette.scene[0], 0));
      ctx.fillStyle = g;
      ctx.fillRect(card.x, card.y, card.w, card.h);
      break;
    }

    case 'film':
      drawFilmBand(ctx, template, card, palette);
      break;

    case 'polaroid':
      break;

    case 'letter':
      drawLetterPaper(ctx, card, palette);
      break;

    case 'aurora':
      drawGlassPanel(ctx, template.photoSlots[0], palette);
      break;

    case 'grid':
      drawGridPaper(ctx, card, palette);
      break;

    case 'notebook':
      drawNotebookPage(ctx, card, palette);
      break;

    case 'ticket':
      drawTicketBase(ctx, card, palette);
      break;

    case 'sports':
      drawTrack(ctx, card, palette);
      break;

    case 'campus':
      drawCampus(ctx, card, palette);
      break;

    case 'doodle':
      drawDoodle(ctx, card, palette);
      break;

    case 'anime':
      drawAnimeUnder(ctx, card, palette);
      break;
  }

  // 按照片形状补装饰（与模板风格解耦）
  if (template.photoSlots.some((s) => s.shape === 'film') && template.ornament !== 'film') {
    drawFilmBand(ctx, template, card, palette);
  }
  for (const slot of template.photoSlots) {
    if (slot.shape === 'polaroid') drawShadowRect(ctx, slot, 26, 84, 0.2);
  }

  if (template.tone === 'dark' && template.ornament !== 'redpaper' && template.ornament !== 'letter') {
    drawGoldFrame(ctx, card, 28, palette.accent2, 1.4, 0.32);
  }
}

export function drawDecorOver(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  card: CardRect,
) {
  const s = surfaceOf(palette, template.skin, template.tone);

  if (template.scrim) {
    ctx.save();
    roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
    ctx.clip();
    const g = ctx.createLinearGradient(0, card.y + card.h * 0.5, 0, card.y + card.h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.restore();
  }

  if (template.plain) return;

  switch (template.ornament) {
    case 'balloons':
      drawHairline(ctx, card, palette.accent, 0.35);
      break;

    case 'candle':
      drawGoldFrame(ctx, card, 26, s.gold, 1.6, 0.6);
      break;

    case 'fireworks':
      drawGoldFrame(ctx, card, 30, palette.accent2, 1.2, 0.5);
      drawCornerBrackets(ctx, card, 52, palette.accent2, 0.85);
      break;

    case 'redpaper':
      drawArchFrame(ctx, template.photoSlots[0], palette.accent, palette.paper);
      drawSeal(ctx, card.x + card.w - 128, card.y + card.h - 132, palette);
      break;

    case 'hearts':
      drawHairline(ctx, card, palette.accent2, 0.28);
      outlineHeart(ctx, card.x + card.w - 148, card.y + 312, 30, palette);
      outlineHeart(ctx, card.x + 128, card.y + 986, 22, palette);
      break;

    case 'film':
      break;

    case 'polaroid':
      break;

    case 'letter':
      break;

    case 'aurora':
      drawGlassBorder(ctx, template.photoSlots[0], palette);
      drawGoldFrame(ctx, card, 24, palette.accent2, 1.1, 0.3);
      break;

    case 'grid':
      drawHairline(ctx, card, palette.accent, 0.22);
      break;

    case 'notebook':
      drawPaperClip(ctx, card, palette);
      break;

    case 'ticket':
      drawTicketMarks(ctx, card, palette);
      break;

    case 'sports':
      drawMedal(ctx, card.x + card.w - 148, card.y + 128, palette);
      break;

    case 'campus':
      drawHairline(ctx, card, palette.accent, 0.24);
      break;

    case 'doodle':
      drawDoodleOver(ctx, card, palette);
      break;

    case 'anime':
      drawAnimeOver(ctx, card, palette);
      break;
  }

  // 按照片形状补相框 / 齿孔 / 邮票
  if (template.photoSlots.some((s) => s.shape === 'film')) {
    drawSprockets(ctx, template, card, palette);
  }
  for (const slot of template.photoSlots) {
    if (slot.shape === 'polaroid') drawPolaroidFrame(ctx, slot);
    else if (slot.shape === 'stamp') {
      drawStamp(ctx, slot, palette);
      drawPostmark(ctx, slot, palette);
    }
  }
}

/** 每帧微动的装饰（烛光呼吸、心光脉动） */
export function drawAnimatedDecor(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  card: CardRect,
  t: number,
) {
  if (template.ornament === 'candle') {
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.1);
    const cx = card.x + card.w / 2;
    const cy = card.y + 1040;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300);
    g.addColorStop(0, withAlpha(palette.scene[1], 0.34 * pulse));
    g.addColorStop(1, withAlpha(palette.scene[1], 0));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.fillRect(cx - 320, cy - 320, 640, 640);
    ctx.restore();
  }
  if (template.ornament === 'aurora') {
    ctx.save();
    roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
    ctx.clip();
    ctx.globalCompositeOperation = 'screen';
    const bands = [
      { y: 0.16, c: palette.scene[0], a: 0.26, sp: 0.5 },
      { y: 0.34, c: palette.accent2, a: 0.16, sp: 0.72 },
      { y: 0.86, c: palette.scene[1], a: 0.2, sp: 0.4 },
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      const cx = card.x + card.w * (0.5 + 0.32 * Math.sin(t * b.sp * 0.6 + i * 1.7));
      const cy = card.y + card.h * b.y + Math.sin(t * 0.4 + i) * 40;
      const rx = card.w * (0.55 + 0.12 * Math.sin(t * 0.3 + i));
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      g.addColorStop(0, withAlpha(b.c, b.a));
      g.addColorStop(0.45, withAlpha(b.c, b.a * 0.4));
      g.addColorStop(1, withAlpha(b.c, 0));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.42);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = g;
      ctx.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
      ctx.restore();
    }
    ctx.restore();
  }
  if (template.ornament === 'hearts') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
    const cx = card.x + card.w * 0.5;
    const cy = card.y + card.h * 0.44;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 420);
    g.addColorStop(0, withAlpha(palette.accent, 0.1 * pulse));
    g.addColorStop(1, withAlpha(palette.accent, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = g;
    ctx.fillRect(cx - 440, cy - 440, 880, 880);
    ctx.restore();
  }
}

/* ---------------- 绘制原语 ---------------- */

function drawGoldFrame(ctx: CanvasRenderingContext2D, card: CardRect, inset: number, color: string, width: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  roundRectPath(ctx, card.x + inset, card.y + inset, card.w - inset * 2, card.h - inset * 2, 26);
  ctx.stroke();
  ctx.restore();
}

function drawHairline(ctx: CanvasRenderingContext2D, card: CardRect, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, card.x + 34, card.y + 34, card.w - 68, card.h - 68, 22);
  ctx.stroke();
  ctx.restore();
}

function outlineHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  palette: Palette,
) {
  ctx.save();
  ctx.strokeStyle = withAlpha(palette.accent2, 0.5);
  ctx.lineWidth = 2.2;
  heartPath(ctx, x, y, size);
  ctx.stroke();
  ctx.restore();
}

function drawCornerBrackets(ctx: CanvasRenderingContext2D, card: CardRect, inset: number, color: string, alpha: number) {
  const L = 42;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const x0 = card.x + inset;
  const y0 = card.y + inset;
  const x1 = card.x + card.w - inset;
  const y1 = card.y + card.h - inset;
  const corners: [number, number, number, number][] = [
    [x0, y0, 1, 1],
    [x1, y0, -1, 1],
    [x0, y1, 1, -1],
    [x1, y1, -1, -1],
  ];
  for (const [x, y, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + sx * L, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * L);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBunting(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  const y0 = card.y + 26;
  const x0 = card.x + 34;
  const x1 = card.x + card.w - 34;
  const n = 11;
  const colors = [palette.accent, palette.accent2, palette.scene[0], palette.shine];
  ctx.save();
  ctx.strokeStyle = withAlpha(palette.paperSub, 0.5);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + 8);
  ctx.quadraticCurveTo((x0 + x1) / 2, y0 + 60, x1, y0 + 12);
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const p = (i + 0.5) / n;
    const x = x0 + (x1 - x0) * p;
    const y = y0 + 8 + 52 * Math.sin(p * Math.PI) * 0.9;
    const w = 26;
    const h = 38;
    ctx.fillStyle = withAlpha(colors[i % colors.length], 0.2 + (i % 3) * 0.05);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawBalloon(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, tilt: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const g = ctx.createRadialGradient(-rx * 0.3, -ry * 0.35, 4, 0, 0, ry);
  g.addColorStop(0, withAlpha('#ffffff', 0.55));
  g.addColorStop(0.35, withAlpha(color, 0.5));
  g.addColorStop(1, withAlpha(color, 0.28));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(color, 0.5);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, ry - 2);
  ctx.quadraticCurveTo(rx * 0.5, ry + 40, rx * 0.1, ry + 90);
  ctx.stroke();
  ctx.restore();
}

function drawCake(ctx: CanvasRenderingContext2D, cx: number, cy: number, palette: Palette, gold: string) {
  ctx.save();
  const botW = 336;
  const botH = 70;
  const baseY = cy + 24;
  const topW = 216;
  const topH = 56;
  const topY = baseY - topH;
  const candleH = 38;

  // 盘子与落影
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + botH + 2, botW * 0.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(gold, 0.45);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + botH + 2, botW * 0.56, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 下层
  const bg1 = ctx.createLinearGradient(0, baseY, 0, baseY + botH);
  bg1.addColorStop(0, '#5b4331');
  bg1.addColorStop(1, '#2b1f17');
  roundRectPath(ctx, cx - botW / 2, baseY, botW, botH, 12);
  ctx.fillStyle = bg1;
  ctx.fill();
  ctx.strokeStyle = withAlpha(gold, 0.4);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  drawFrosting(ctx, cx - botW / 2 + 3, baseY, botW - 6, 26, palette);
  drawSprinkles(ctx, cx - botW / 2 + 26, baseY + 36, botW - 52, 26, palette, 12);

  // 上层
  const bg2 = ctx.createLinearGradient(0, topY, 0, topY + topH);
  bg2.addColorStop(0, '#6d5340');
  bg2.addColorStop(1, '#392a20');
  roundRectPath(ctx, cx - topW / 2, topY, topW, topH, 10);
  ctx.fillStyle = bg2;
  ctx.fill();
  ctx.strokeStyle = withAlpha(gold, 0.4);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  drawFrosting(ctx, cx - topW / 2 + 3, topY, topW - 6, 22, palette);
  drawSprinkles(ctx, cx - topW / 2 + 18, topY + 30, topW - 36, 18, palette, 8);

  // 蜡烛与火苗
  const candles = [-62, 0, 62];
  candles.forEach((dx, idx) => {
    const x = cx + dx;
    const bh = candleH + (idx === 1 ? 7 : 0);
    const y0 = topY - bh;

    const cg = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
    cg.addColorStop(0, withAlpha(palette.accent, 0.95));
    cg.addColorStop(0.5, withAlpha(palette.shine, 1));
    cg.addColorStop(1, withAlpha(palette.accent2, 0.9));
    roundRectPath(ctx, x - 6, y0, 12, bh, 5);
    ctx.fillStyle = cg;
    ctx.fill();

    ctx.save();
    roundRectPath(ctx, x - 6, y0, 12, bh, 5);
    ctx.clip();
    ctx.fillStyle = withAlpha(palette.accent, 0.5);
    for (let s = y0 + 6; s < topY - 4; s += 9) {
      ctx.save();
      ctx.translate(x, s);
      ctx.rotate(-0.38);
      ctx.fillRect(-10, 0, 20, 3.2);
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = '#2a1b10';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y0 - 5);
    ctx.stroke();

    drawFlame(ctx, x, y0 - 9, 15 + (idx === 1 ? 2 : 0), palette);
  });

  ctx.restore();
}

function drawFrosting(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, palette: Palette) {
  ctx.save();
  ctx.fillStyle = withAlpha(palette.shine, 0.96);
  ctx.fillRect(x, y, w, h * 0.5);
  const n = Math.max(6, Math.round(w / 30));
  for (let i = 0; i < n; i++) {
    const cxp = x + ((i + 0.5) * w) / n;
    const r = (w / n) * 0.48 * (0.8 + 0.2 * Math.sin(i * 2.3));
    ctx.beginPath();
    ctx.arc(cxp, y + h * 0.5, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSprinkles(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: Palette,
  n: number,
) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const h1 = fract(Math.sin(i * 78.233 + x) * 43758.5453);
    const h2 = fract(Math.sin(i * 12.9898 + y) * 24634.6345);
    ctx.save();
    ctx.translate(x + h1 * w, y + h2 * h);
    ctx.rotate(h1 * Math.PI);
    ctx.fillStyle = withAlpha(palette.particles[i % palette.particles.length], 0.95);
    ctx.fillRect(-2.6, -1.2, 5.2, 2.4);
    ctx.restore();
  }
  ctx.restore();
}

function drawFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  palette: Palette,
) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 2.8);
  glow.addColorStop(0, withAlpha('#fff4cf', 0.5));
  glow.addColorStop(0.4, withAlpha(palette.scene[1], 0.2));
  glow.addColorStop(1, withAlpha(palette.scene[1], 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x, y - size * 1.55);
  ctx.bezierCurveTo(x + size * 0.92, y - size * 0.2, x + size * 0.56, y + size * 0.72, x, y + size * 0.66);
  ctx.bezierCurveTo(x - size * 0.56, y + size * 0.72, x - size * 0.92, y - size * 0.2, x, y - size * 1.55);
  ctx.closePath();
  const fg = ctx.createLinearGradient(x, y - size * 1.55, x, y + size * 0.7);
  fg.addColorStop(0, '#fffdf2');
  fg.addColorStop(0.45, '#ffd587');
  fg.addColorStop(1, '#e8873a');
  ctx.fillStyle = fg;
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.06, size * 0.19, size * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette, dark: boolean) {
  ctx.save();
  const baseY = card.y + card.h - 130;
  ctx.fillStyle = dark ? withAlpha('#000000', 0.45) : withAlpha(palette.paperInk, 0.22);
  ctx.beginPath();
  ctx.moveTo(card.x, baseY + 60);
  ctx.lineTo(card.x, baseY + 10);
  ctx.lineTo(card.x + card.w * 0.22, baseY - 34);
  ctx.lineTo(card.x + card.w * 0.42, baseY + 26);
  ctx.lineTo(card.x + card.w * 0.62, baseY - 20);
  ctx.lineTo(card.x + card.w * 0.84, baseY + 18);
  ctx.lineTo(card.x + card.w, baseY - 6);
  ctx.lineTo(card.x + card.w, baseY + 60);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i++) {
    const h1 = fract(Math.sin(i * 91.7) * 43758.5);
    const h2 = fract(Math.sin(i * 12.3) * 9631.7);
    const x = card.x + 30 + h1 * (card.w - 60);
    const y = baseY + 6 + h2 * 34;
    ctx.fillStyle = withAlpha(palette.scene[1], 0.25 + h2 * 0.3);
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + h1 * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCloudCorner(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, dir: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = withAlpha(color, 0.55);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 34, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(26, 26, 20, Math.PI * 0.8, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, 4, 12, Math.PI * 0.9, Math.PI * 2.2);
  ctx.stroke();
  ctx.restore();
}

function drawFuWatermark(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = palette.accent;
  ctx.font = `700 560px ${fontStack('serif')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', card.x + card.w / 2, card.y + card.h * 0.46);
  ctx.restore();
}

function drawArchFrame(ctx: CanvasRenderingContext2D, slot: PhotoSlot, gold: string, paper: string) {
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 8;
  archPath(ctx, slot.x - 10, slot.y - 10, slot.w + 20, slot.h + 20);
  ctx.stroke();
  ctx.strokeStyle = withAlpha(paper, 0.55);
  ctx.lineWidth = 1.4;
  archPath(ctx, slot.x - 22, slot.y - 22, slot.w + 44, slot.h + 44);
  ctx.stroke();
  ctx.restore();
}

function drawSeal(ctx: CanvasRenderingContext2D, x: number, y: number, palette: Palette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  const r = 58;
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
  g.addColorStop(0, '#c73b2c');
  g.addColorStop(1, '#8d1a12');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const rr = r * (i % 2 === 0 ? 1 : 0.94);
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = withAlpha(palette.accent2, 0.75);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = withAlpha(palette.accent2, 0.92);
  ctx.font = `700 46px ${fontStack('serif')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', 0, 2);
  ctx.restore();
}

function drawFilmBand(ctx: CanvasRenderingContext2D, template: TemplateDef, card: CardRect, palette: Palette) {
  if (!template.photoSlots.length) return;
  const first = template.photoSlots[0];
  const last = template.photoSlots[template.photoSlots.length - 1];
  const padX = 26;
  const top = first.y - 44;
  const bottom = first.y + first.h + 44;
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#0a0a0c');
  g.addColorStop(0.5, '#141418');
  g.addColorStop(1, '#08080a');
  ctx.fillStyle = g;
  ctx.fillRect(first.x - padX, top, last.x + last.w - first.x + padX * 2, bottom - top);
  ctx.strokeStyle = withAlpha(palette.accent2, 0.18);
  ctx.lineWidth = 1;
  ctx.strokeRect(first.x - padX, top, last.x + last.w - first.x + padX * 2, bottom - top);
  ctx.restore();
}

function drawSprockets(ctx: CanvasRenderingContext2D, template: TemplateDef, card: CardRect, palette: Palette) {
  if (!template.photoSlots.length) return;
  const first = template.photoSlots[0];
  const last = template.photoSlots[template.photoSlots.length - 1];
  const x0 = first.x - 22;
  const x1 = last.x + last.w + 22;
  const rows = [first.y - 34, first.y + first.h + 18];
  ctx.save();
  ctx.fillStyle = withAlpha(palette.paper, 0.52);
  for (const y of rows) {
    for (let x = x0; x < x1 - 8; x += 36) {
      roundRectPath(ctx, x, y, 18, 12, 3);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPolaroidFrame(ctx: CanvasRenderingContext2D, slot: PhotoSlot) {
  const padX = 26;
  const padTop = 26;
  const padBottom = 84;
  withSlotRotation(ctx, slot, () => {
    ctx.save();
    ctx.fillStyle = '#fffdf7';
    roundRectPath(ctx, slot.x - padX, slot.y - padTop, slot.w + padX * 2, slot.h + padTop + padBottom, 5);
    ctx.fill();
    // 挖出照片区域，避免白框盖住照片
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, slot.x - padX, slot.y - padTop, slot.w + padX * 2, slot.h + padTop + padBottom, 5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(60,45,30,0.28)';
    ctx.font = `500 22px ${fontStack('hand')}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('— 光笺 —', slot.x + slot.w / 2, slot.y + slot.h + 46);
    ctx.restore();
  });
  // 胶带
  withSlotRotation(ctx, slot, () => {
    tape(ctx, slot.x + 6, slot.y - 18, 96, 30, -0.45, 0.38);
    tape(ctx, slot.x + slot.w - 70, slot.y + slot.h - 12, 84, 26, 0.5, 0.32);
  });
}

function drawShadowRect(ctx: CanvasRenderingContext2D, slot: PhotoSlot, padX: number, padBottom: number, alpha: number) {
  withSlotRotation(ctx, slot, () => {
    ctx.save();
    ctx.shadowColor = `rgba(30,20,10,${alpha})`;
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    roundRectPath(ctx, slot.x - padX, slot.y - padX, slot.w + padX * 2, slot.h + padX + padBottom, 5);
    ctx.fill();
    ctx.restore();
  });
}

function tape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number, alpha: number) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  ctx.fillStyle = `rgba(250,242,220,${alpha})`;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = `rgba(180,165,135,${alpha * 0.6})`;
  ctx.lineWidth = 1;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawLetterPaper(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  const x = card.x + 58;
  const y = card.y + 52;
  const w = card.w - 116;
  const h = card.h - 104;
  ctx.save();
  ctx.shadowColor = 'rgba(40,28,16,0.22)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = withAlpha(palette.paper, 0.92);
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = withAlpha(palette.accent, 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = withAlpha(palette.paperSub, 0.22);
  ctx.lineWidth = 1;
  for (let ly = y + 420; ly < y + h - 130; ly += 62) {
    ctx.beginPath();
    ctx.moveTo(x + 48, ly);
    ctx.lineTo(x + w - 48, ly);
    ctx.stroke();
  }
  ctx.strokeStyle = withAlpha(palette.accent, 0.22);
  ctx.beginPath();
  ctx.moveTo(x + 74, y + 60);
  ctx.lineTo(x + 74, y + h - 60);
  ctx.stroke();

  // 小枝叶
  ctx.strokeStyle = withAlpha(palette.accent, 0.45);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 40, y + h - 52);
  ctx.quadraticCurveTo(x + 90, y + h - 96, x + 150, y + h - 84);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const lx = x + 62 + i * 22;
    const ly = y + h - 66 - i * 7;
    ctx.fillStyle = withAlpha(palette.accent2, 0.4);
    ctx.beginPath();
    ctx.ellipse(lx, ly, 12, 6, -0.5 + i * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStamp(ctx: CanvasRenderingContext2D, slot: PhotoSlot, palette: Palette) {
  if (!slot) return;
  const pad = 16;
  withSlotRotation(ctx, slot, () => {
    ctx.save();
    ctx.fillStyle = '#fffdf5';
    roundRectPath(ctx, slot.x - pad, slot.y - pad, slot.w + pad * 2, slot.h + pad * 2, 4);
    ctx.fill();
    // 内孔
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    // 齿孔
    const step = 18;
    for (let x = slot.x - pad; x <= slot.x + slot.w + pad; x += step) {
      hole(ctx, x, slot.y - pad, 4.6);
      hole(ctx, x, slot.y + slot.h + pad, 4.6);
    }
    for (let y = slot.y - pad; y <= slot.y + slot.h + pad; y += step) {
      hole(ctx, slot.x - pad, y, 4.6);
      hole(ctx, slot.x + slot.w + pad, y, 4.6);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = withAlpha(palette.accent, 0.35);
    ctx.lineWidth = 1;
    roundRectPath(ctx, slot.x - pad + 6, slot.y - pad + 6, slot.w + pad * 2 - 12, slot.h + pad * 2 - 12, 2);
    ctx.stroke();
    ctx.restore();
  });
}

function hole(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawPostmark(ctx: CanvasRenderingContext2D, slot: PhotoSlot, palette: Palette) {
  if (!slot) return;
  const cx = slot.x - 34;
  const cy = slot.y + slot.h + 46;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.font = `700 12px ${fontStack('body')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LUMI', cx, cy - 12);
  ctx.font = `700 18px ${fontStack('body')}`;
  ctx.fillText('12·11', cx, cy + 10);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + 54, cy - 12 + i * 12);
    ctx.quadraticCurveTo(cx + 74, cy - 18 + i * 12, cx + 92, cy - 12 + i * 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlassPanel(ctx: CanvasRenderingContext2D, slot: PhotoSlot, palette: Palette) {
  if (!slot) return;
  const x = slot.x - 18;
  const y = slot.y - 18;
  const w = slot.w + 36;
  const h = slot.h + 36;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  roundRectPath(ctx, x, y, w, h, 30);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, 30);
  ctx.fill();
  // 高光
  ctx.strokeStyle = withAlpha(palette.shine, 0.16);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + h - 16);
  ctx.lineTo(x + w - 60, y + 14);
  ctx.stroke();
  ctx.restore();
}

function drawGlassBorder(ctx: CanvasRenderingContext2D, slot: PhotoSlot, palette: Palette) {
  if (!slot) return;
  ctx.save();
  ctx.strokeStyle = withAlpha(palette.shine, 0.35);
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, slot.x - 18, slot.y - 18, slot.w + 36, slot.h + 36, 30);
  ctx.stroke();
  ctx.restore();
}

function withSlotRotation(ctx: CanvasRenderingContext2D, slot: PhotoSlot, fn: () => void) {
  if (!slot.rotate) {
    fn();
    return;
  }
  const cx = slot.x + slot.w / 2;
  const cy = slot.y + slot.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((slot.rotate * Math.PI) / 180);
  ctx.translate(-cx, -cy);
  fn();
  ctx.restore();
}

function fract(v: number): number {
  return v - Math.floor(v);
}

/* ---------------- 校园场景装饰 ---------------- */

function drawGridPaper(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();
  ctx.strokeStyle = withAlpha(palette.accent, 0.11);
  ctx.lineWidth = 1;
  const step = 46;
  for (let x = card.x; x <= card.x + card.w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, card.y);
    ctx.lineTo(x, card.y + card.h);
    ctx.stroke();
  }
  for (let y = card.y; y <= card.y + card.h; y += step) {
    ctx.beginPath();
    ctx.moveTo(card.x, y);
    ctx.lineTo(card.x + card.w, y);
    ctx.stroke();
  }
  // 手绘涂鸦
  ctx.strokeStyle = withAlpha(palette.accent, 0.3);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(card.x + 150, card.y + 300, 26, 0.3, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(card.x + card.w - 190, card.y + 250);
  ctx.lineTo(card.x + card.w - 120, card.y + 214);
  ctx.lineTo(card.x + card.w - 150, card.y + 286);
  ctx.stroke();
  softStar(ctx, card.x + card.w - 240, card.y + 150, 16, palette.accent);
  softStar(ctx, card.x + 210, card.y + card.h - 180, 12, palette.accent);
  ctx.restore();
}

function softStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.strokeStyle = withAlpha(color, 0.45);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.restore();
}

function drawNotebookPage(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();

  // 高亮笔触
  ctx.save();
  ctx.translate(card.x + 130, card.y + 300);
  ctx.rotate(-0.012);
  ctx.fillStyle = withAlpha(palette.accent, 0.16);
  ctx.fillRect(0, 0, card.w - 260, 74);
  ctx.restore();

  // 横线
  ctx.strokeStyle = withAlpha(palette.accent, 0.14);
  ctx.lineWidth = 1;
  for (let y = card.y + 430; y < card.y + card.h - 120; y += 54) {
    ctx.beginPath();
    ctx.moveTo(card.x + 90, y);
    ctx.lineTo(card.x + card.w - 60, y);
    ctx.stroke();
  }
  // 红色页边线
  ctx.strokeStyle = withAlpha('#c2544a', 0.4);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(card.x + 168, card.y + 80);
  ctx.lineTo(card.x + 168, card.y + card.h - 80);
  ctx.stroke();

  // 装订孔
  ctx.fillStyle = withAlpha(palette.paperInk, 0.12);
  for (let y = card.y + 140; y < card.y + card.h - 100; y += 92) {
    ctx.beginPath();
    ctx.arc(card.x + 48, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPaperClip(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  ctx.translate(card.x + 92, card.y + 118);
  ctx.rotate(-0.35);
  ctx.strokeStyle = withAlpha(palette.accent, 0.55);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 74);
  ctx.quadraticCurveTo(0, 96, 16, 96);
  ctx.quadraticCurveTo(32, 96, 32, 74);
  ctx.lineTo(32, 16);
  ctx.quadraticCurveTo(32, 4, 22, 4);
  ctx.quadraticCurveTo(14, 4, 14, 16);
  ctx.lineTo(14, 60);
  ctx.stroke();
  ctx.restore();
}

function drawTicketBase(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  ctx.strokeStyle = withAlpha(palette.accent, 0.45);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(card.x + card.w - 420, card.y + 120);
  ctx.lineTo(card.x + card.w - 420, card.y + card.h - 120);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawTicketMarks(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  const right = card.x + card.w - 60;
  const top = card.y + card.h - 150;
  ctx.fillStyle = withAlpha(palette.accent, 0.55);
  ctx.font = `600 22px ${fontStack('body')}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('ADMIT ONE', right, top - 40);
  // 条形码
  for (let i = 0; i < 26; i++) {
    const w = i % 3 === 0 ? 5 : 2.4;
    ctx.fillRect(right - 190 + i * 7.2, top, w, 44);
  }
  ctx.restore();
}

function drawTrack(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();
  ctx.strokeStyle = withAlpha(palette.accent, 0.18);
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = i === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.ellipse(card.x + card.w / 2, card.y + card.h + 250, card.w * (0.42 + i * 0.12), 380 + i * 46, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMedal(ctx: CanvasRenderingContext2D, x: number, y: number, palette: Palette) {
  ctx.save();
  ctx.translate(x, y);
  // 绶带
  ctx.fillStyle = withAlpha(palette.accent, 0.5);
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-6, 48);
  ctx.lineTo(6, 34);
  ctx.lineTo(-8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(6, 48);
  ctx.lineTo(-6, 34);
  ctx.lineTo(8, -4);
  ctx.closePath();
  ctx.fill();
  // 奖牌
  const g = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
  g.addColorStop(0, palette.shine);
  g.addColorStop(0.55, palette.accent2);
  g.addColorStop(1, palette.accent);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(palette.paperInk, 0.25);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = withAlpha(palette.paperInk, 0.55);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const px = Math.cos(a) * 13;
    const py = Math.sin(a) * 13;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCampus(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();

  const baseY = card.y + card.h - 110;
  const cx = card.x + card.w / 2;
  const col = withAlpha(palette.accent, 0.24);

  // 主楼
  ctx.fillStyle = col;
  ctx.fillRect(cx - 210, baseY - 150, 420, 150);
  // 钟楼
  ctx.fillRect(cx - 46, baseY - 250, 92, 110);
  ctx.beginPath();
  ctx.moveTo(cx - 62, baseY - 250);
  ctx.lineTo(cx, baseY - 306);
  ctx.lineTo(cx + 62, baseY - 250);
  ctx.closePath();
  ctx.fill();
  // 钟面
  ctx.strokeStyle = withAlpha(palette.accent, 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, baseY - 206, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 206);
  ctx.lineTo(cx, baseY - 218);
  ctx.moveTo(cx, baseY - 206);
  ctx.lineTo(cx + 9, baseY - 202);
  ctx.stroke();
  // 窗
  ctx.fillStyle = withAlpha(palette.shine, 0.18);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6; i++) {
      roundRectPath(ctx, cx - 186 + i * 64, baseY - 128 + r * 58, 30, 36, 4);
      ctx.fill();
    }
  }
  // 树
  ctx.fillStyle = withAlpha(palette.accent, 0.3);
  for (const dx of [-300, 300]) {
    ctx.beginPath();
    ctx.arc(cx + dx, baseY - 34, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx + dx - 5, baseY - 10, 10, 40);
  }
  // 地面
  ctx.fillStyle = withAlpha(palette.accent, 0.16);
  ctx.fillRect(card.x, baseY, card.w, 120);
  ctx.restore();
}

/* ---------------- 随手涂鸦 / 二次元 ---------------- */

function drawDoodle(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();

  ctx.strokeStyle = withAlpha(palette.accent, 0.42);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  // 顶部波浪线
  ctx.beginPath();
  ctx.moveTo(card.x + 72, card.y + 148);
  for (let i = 0; i < 6; i++) {
    const x = card.x + 72 + i * 34;
    ctx.quadraticCurveTo(x + 17, card.y + (i % 2 ? 124 : 172), x + 34, card.y + 148);
  }
  ctx.stroke();

  // 圈重点
  ctx.beginPath();
  ctx.ellipse(card.x + card.w - 196, card.y + 128, 64, 36, -0.2, 0.2, Math.PI * 1.75);
  ctx.stroke();

  // 箭头
  ctx.beginPath();
  ctx.moveTo(card.x + 132, card.y + card.h - 206);
  ctx.quadraticCurveTo(card.x + 196, card.y + card.h - 268, card.x + 262, card.y + card.h - 218);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(card.x + 262, card.y + card.h - 218);
  ctx.lineTo(card.x + 240, card.y + card.h - 228);
  ctx.moveTo(card.x + 262, card.y + card.h - 218);
  ctx.lineTo(card.x + 246, card.y + card.h - 246);
  ctx.stroke();

  softStar(ctx, card.x + 168, card.y + 332, 18, palette.accent);
  softStar(ctx, card.x + card.w - 142, card.y + card.h - 306, 14, palette.accent);
  ctx.fillStyle = withAlpha(palette.particles[1 % palette.particles.length], 0.5);
  heartPath(ctx, card.x + 206, card.y + card.h - 336, 30);
  ctx.fill();
  ctx.restore();
}

function drawDoodleOver(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  speechBubble(ctx, card.x + card.w - 300, card.y + 56, 146, 88, '哈！', palette);
}

function drawAnimeUnder(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  ctx.save();
  roundRectPath(ctx, card.x, card.y, card.w, card.h, 28);
  ctx.clip();

  // 网点
  ctx.fillStyle = withAlpha(palette.accent, 0.2);
  for (let gy = 0; gy < 12; gy++) {
    for (let gx = 0; gx < 12; gx++) {
      const r = 5.2 - Math.hypot(gx, gy) * 0.42;
      if (r < 0.6) continue;
      ctx.beginPath();
      ctx.arc(card.x + 66 + gx * 26, card.y + 96 + gy * 26, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 集中线
  ctx.strokeStyle = withAlpha(palette.accent2, 0.15);
  const fx = card.x + card.w + 420;
  const fy = card.y + card.h * 0.22;
  for (let i = 0; i < 22; i++) {
    const a = 2.52 + i * 0.048;
    ctx.lineWidth = 1 + (i % 4) * 1.3;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(a) * 1800, fy + Math.sin(a) * 1800);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAnimeOver(ctx: CanvasRenderingContext2D, card: CardRect, palette: Palette) {
  speechBubble(ctx, card.x + card.w - 306, card.y + 54, 152, 88, '！！', palette);
  softStar(ctx, card.x + 128, card.y + 296, 18, palette.accent2);
}

function speechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  palette: Palette,
) {
  ctx.save();
  ctx.fillStyle = withAlpha(palette.paper, 0.96);
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 34, y + h - 2);
  ctx.lineTo(x + 20, y + h + 28);
  ctx.lineTo(x + 66, y + h - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = withAlpha(palette.accent, 0.45);
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.stroke();

  ctx.fillStyle = palette.paperInk;
  ctx.font = `700 40px ${fontStack('title')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 - 2);
  ctx.restore();
}
