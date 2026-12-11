import { createCanvas } from '../lib/canvas';
import { downloadBlob, formatBytes, stamp } from '../lib/download';
import { EXPORT_T, renderScene, type Scene } from '../render/renderCard';

export const PNG_W = 2160;
export const PNG_H = 2880;

export async function exportPng(scene: Scene): Promise<{ size: number; name: string }> {
  await document.fonts.ready;
  const canvas = createCanvas(PNG_W, PNG_H);
  renderScene(canvas, scene, EXPORT_T, {
    width: PNG_W,
    height: PNG_H,
    quality: 'export',
    loop: false,
  });
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('导出 PNG 失败'))), 'image/png');
  });
  const name = `光笺-${scene.template.name}-${stamp()}.png`;
  downloadBlob(blob, name);
  return { size: blob.size, name };
}

export function describePng(size: number): string {
  return `${PNG_W}×${PNG_H} · ${formatBytes(size)}`;
}
