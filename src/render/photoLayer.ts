import type { Palette, PhotoSlot, PhotoState, TemplateDef } from '../types';
import { archPath, roundRectPath, withAlpha } from '../lib/geom';
import { drawPhotoCover } from '../lib/image';
import { surfaceOf } from '../lib/palettes';
import { fontStack } from '../lib/text';
import type { CardRect } from './decor';

function clipSlot(ctx: CanvasRenderingContext2D, slot: PhotoSlot) {
  switch (slot.shape) {
    case 'round': {
      const r = Math.min(slot.w, slot.h) / 2;
      ctx.beginPath();
      ctx.arc(slot.x + slot.w / 2, slot.y + slot.h / 2, r, 0, Math.PI * 2);
      ctx.closePath();
      break;
    }
    case 'arch':
      archPath(ctx, slot.x, slot.y, slot.w, slot.h);
      break;
    case 'glass':
      roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 24);
      break;
    case 'polaroid':
    case 'film':
    case 'stamp':
      roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 3);
      break;
    default:
      roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 12);
  }
}

export function drawPhotos(
  ctx: CanvasRenderingContext2D,
  template: TemplateDef,
  palette: Palette,
  card: CardRect,
  photos: PhotoState[],
) {
  template.photoSlots.forEach((slot, index) => {
    const state = photos[index];
    ctx.save();
    if (slot.rotate) {
      const cx = slot.x + slot.w / 2;
      const cy = slot.y + slot.h / 2;
      ctx.translate(cx, cy);
      ctx.rotate((slot.rotate * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }
    if (state?.image) {
      clipSlot(ctx, slot);
      ctx.clip();
      drawPhotoCover(ctx, state.image, slot, state);
      // 照片内部的柔和压暗，避免死白
      const g = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
      g.addColorStop(0, 'rgba(0,0,0,0.06)');
      g.addColorStop(0.5, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = g;
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      if (slot.shape === 'rect') {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        clipSlot(ctx, slot);
        ctx.stroke();
      }
    } else {
      drawPlaceholder(ctx, slot, palette, template);
    }
    ctx.restore();
  });
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  slot: PhotoSlot,
  palette: Palette,
  template: TemplateDef,
) {
  const s = surfaceOf(palette, template.skin, template.tone);
  ctx.save();
  clipSlot(ctx, slot);
  ctx.clip();
  ctx.fillStyle = withAlpha(s.dark ? '#ffffff' : palette.paperInk, s.dark ? 0.05 : 0.045);
  ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
  ctx.strokeStyle = withAlpha(s.gold, 0.35);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 8]);
  clipSlot(ctx, slot);
  ctx.stroke();
  ctx.setLineDash([]);

  const cx = slot.x + slot.w / 2;
  const cy = slot.y + slot.h / 2;
  ctx.strokeStyle = withAlpha(s.sub, 0.85);
  ctx.lineWidth = 2.4;
  const iw = 52;
  const ih = 38;
  roundRectPath(ctx, cx - iw / 2, cy - ih / 2 - 12, iw, ih, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 10, cy - 18, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - iw / 2 + 8, cy + 12);
  ctx.lineTo(cx - 8, cy - 4);
  ctx.lineTo(cx + 8, cy + 12);
  ctx.stroke();

  ctx.fillStyle = withAlpha(s.sub, 0.9);
  ctx.font = `500 22px ${fontStack('body')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('点击上传照片', cx, cy + 28);
  ctx.restore();
}
