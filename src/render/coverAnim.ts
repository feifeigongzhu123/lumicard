import type { Palette } from '../types';
import { drawImageQuad, withAlpha } from '../lib/geom';
import type { CardRect } from './decor';

/**
 * 沿卡片左侧书脊翻开：用四边形纹理映射模拟透视。
 * open: 0 合上 / 1 完全摊平到左侧（基本离屏）。
 */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  cover: HTMLCanvasElement,
  card: CardRect,
  palette: Palette,
  open: number,
) {
  if (open >= 0.999) return;
  if (open <= 0.002) {
    ctx.drawImage(cover, card.x, card.y, card.w, card.h);
    return;
  }
  const theta = open * Math.PI;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const hingeX = card.x;
  const freeX = hingeX + card.w * cos;
  const expand = card.h * 0.075 * sin;

  // 卡片上的投影（封面未完全打开时）
  if (sin > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(card.x, card.y, card.w, card.h);
    ctx.clip();
    const g = ctx.createLinearGradient(hingeX, 0, hingeX + Math.max(1, Math.abs(freeX - hingeX)), 0);
    g.addColorStop(0, `rgba(0,0,0,${0.3 * sin})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.restore();
  }

  const TL = { x: hingeX, y: card.y };
  const BL = { x: hingeX, y: card.y + card.h };
  const TR = { x: freeX, y: card.y - expand };
  const BR = { x: freeX, y: card.y + card.h + expand };

  ctx.save();
  drawImageQuad(ctx, cover, cover.width, cover.height, [TL, TR, BR, BL]);

  // 表面明暗：越立起来越暗
  const shade = 0.55 * sin;
  if (shade > 0.01) {
    ctx.beginPath();
    ctx.moveTo(TL.x, TL.y);
    ctx.lineTo(TR.x, TR.y);
    ctx.lineTo(BR.x, BR.y);
    ctx.lineTo(BL.x, BL.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(0,0,0,${shade})`;
    ctx.fill();
  }

  // 自由边高光
  if (sin > 0.05) {
    ctx.strokeStyle = withAlpha(palette.accent2, 0.45 * sin);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(TR.x, TR.y);
    ctx.lineTo(BR.x, BR.y);
    ctx.stroke();
  }
  ctx.restore();
}
