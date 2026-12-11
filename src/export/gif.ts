import { createCanvas } from '../lib/canvas';
import { downloadBlob, formatBytes, stamp } from '../lib/download';
import { renderScene, type Scene } from '../render/renderCard';

export const GIF_W = 480;
export const GIF_H = 640;
export const GIF_FPS = 10;
export const GIF_FRAMES = 40;

export interface GifResult {
  size: number;
  name: string;
  ms: number;
}

// 8×8 Bayer 有序抖动，缓解 GIF 大面积渐变上的色阶环
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60,
  28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47,
  7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

function dither(data: Uint8ClampedArray, w: number, h: number) {
  for (let y = 0; y < h; y++) {
    const row = (y & 7) * 8;
    for (let x = 0; x < w; x++) {
      const d = (BAYER[row + (x & 7)] / 64 - 0.5) * 9;
      const o = (y * w + x) * 4;
      data[o] = Math.max(0, Math.min(255, data[o] + d));
      data[o + 1] = Math.max(0, Math.min(255, data[o + 1] + d));
      data[o + 2] = Math.max(0, Math.min(255, data[o + 2] + d));
    }
  }
}

export async function exportGif(
  scene: Scene,
  onProgress?: (value: number, label: string) => void,
): Promise<GifResult> {
  const started = performance.now();
  await document.fonts.ready;
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');

  const canvas = createCanvas(GIF_W, GIF_H);
  const gif = GIFEncoder();
  const delay = Math.round(1000 / GIF_FPS);

  for (let i = 0; i < GIF_FRAMES; i++) {
    const t = i / GIF_FPS;
    renderScene(canvas, scene, t, {
      width: GIF_W,
      height: GIF_H,
      quality: 'gif',
      loop: true,
      // GIF 友好模式：颗粒噪点会让体积爆炸，直接剔除
      forbid: ['grain'],
    });
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('GIF 渲染失败');
    const { data } = ctx.getImageData(0, 0, GIF_W, GIF_H);
    dither(data, GIF_W, GIF_H);
    const palette = quantize(data, 256, { format: 'rgb565' });
    const index = applyPalette(data, palette, 'rgb565');
    gif.writeFrame(index, GIF_W, GIF_H, { palette, delay });
    onProgress?.((i + 1) / GIF_FRAMES, `渲染第 ${i + 1} / ${GIF_FRAMES} 帧`);
    if (i % 4 === 3) await new Promise<void>((r) => setTimeout(r, 0));
  }
  gif.finish();
  const bytes = gif.bytes();
  const blob = new Blob([bytes as unknown as BlobPart], { type: 'image/gif' });
  const name = `光笺-${scene.template.name}-${stamp()}.gif`;
  downloadBlob(blob, name);
  onProgress?.(1, '完成');
  return { size: blob.size, name, ms: Math.round(performance.now() - started) };
}

export function describeGif(result: GifResult): string {
  return `${GIF_W}×${GIF_H} · ${GIF_FRAMES} 帧 · ${(result.ms / 1000).toFixed(1)}s · ${formatBytes(result.size)}`;
}
