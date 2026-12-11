import type { Palette, PhotoFilter, PhotoSlot, PhotoState, ProcessedPhoto } from '../types';
import { createCanvas, ctx2d } from './canvas';
import { clamp } from './geom';

const MAX_EDGE = 1600;

const FILTER_CSS: Record<Exclude<PhotoFilter, 'duotone' | 'original'>, string> = {
  warm: 'saturate(1.12) contrast(1.05) brightness(1.03) sepia(0.14)',
  film: 'contrast(1.1) saturate(0.9) sepia(0.2) brightness(1.02)',
  mono: 'grayscale(1) contrast(1.08) brightness(1.02)',
};

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return img;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  }
}

export async function loadPhoto(file: File, filter: PhotoFilter, palette: Palette): Promise<ProcessedPhoto> {
  const src = await decode(file);
  const sw = 'width' in src ? src.width : 1;
  const sh = 'height' in src ? src.height : 1;
  const scale = Math.min(1, MAX_EDGE / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));

  const base = createCanvas(w, h);
  const bctx = ctx2d(base);
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(src as CanvasImageSource, 0, 0, w, h);
  if ('close' in src) src.close();

  const processed = applyFilter(base, filter, palette);
  return { canvas: processed, source: base, width: w, height: h, name: file.name };
}

export function applyFilter(source: HTMLCanvasElement, filter: PhotoFilter, palette: Palette): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const out = createCanvas(w, h);
  const ctx = ctx2d(out);
  ctx.imageSmoothingQuality = 'high';

  if (filter === 'duotone') {
    ctx.drawImage(source, 0, 0);
    const data = ctx.getImageData(0, 0, w, h);
    const px = data.data;
    const shadow = hexToRgb(palette.nightAlt);
    const highlight = hexToRgb(palette.accent2);
    for (let i = 0; i < px.length; i += 4) {
      const lum = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
      px[i] = Math.round(shadow.r + (highlight.r - shadow.r) * lum);
      px[i + 1] = Math.round(shadow.g + (highlight.g - shadow.g) * lum);
      px[i + 2] = Math.round(shadow.b + (highlight.b - shadow.b) * lum);
    }
    ctx.putImageData(data, 0, 0);
    return out;
  }

  ctx.filter = filter === 'original' ? 'none' : FILTER_CSS[filter];
  ctx.drawImage(source, 0, 0);
  ctx.filter = 'none';
  return out;
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

export function photoPlacement(photo: ProcessedPhoto, slot: PhotoSlot, state: PhotoState) {
  const img = photo.canvas;
  const scale = Math.max(slot.w / img.width, slot.h / img.height) * state.zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  let dx = slot.x + (slot.w - dw) / 2 + state.offsetX * slot.w;
  let dy = slot.y + (slot.h - dh) / 2 + state.offsetY * slot.h;
  if (dw >= slot.w) dx = clamp(dx, slot.x + slot.w - dw, slot.x);
  if (dh >= slot.h) dy = clamp(dy, slot.y + slot.h - dh, slot.y);
  return { dx, dy, dw, dh };
}

export function drawPhotoCover(
  ctx: CanvasRenderingContext2D,
  photo: ProcessedPhoto,
  slot: PhotoSlot,
  state: PhotoState,
) {
  const { dx, dy, dw, dh } = photoPlacement(photo, slot, state);
  ctx.drawImage(photo.canvas, dx, dy, dw, dh);
}
