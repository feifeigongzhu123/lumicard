export function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function ctx2d(canvas: HTMLCanvasElement, readFrequently = false): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', readFrequently ? { willReadFrequently: true } : undefined);
  if (!ctx) throw new Error('2D context unavailable');
  return ctx;
}

/** 用 DOM 尺寸与 DPR 设置画布后备存储，返回实际 DPR。 */
export function fitCanvasToDisplay(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number, maxDpr = 2): number {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.max(1, Math.round(cssWidth * dpr));
  const h = Math.max(1, Math.round(cssHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return dpr;
}

export const DESIGN_W = 1080;
export const DESIGN_H = 1440;

export const CARD = { x: 56, y: 56, w: 968, h: 1328 };
