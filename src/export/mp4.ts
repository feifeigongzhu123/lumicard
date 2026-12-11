import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  getFirstEncodableVideoCodec,
} from 'mediabunny';
import { createCanvas } from '../lib/canvas';
import { downloadBlob, formatBytes, stamp } from '../lib/download';
import { renderScene, type Scene } from '../render/renderCard';

export const MP4_W = 1080;
export const MP4_H = 1440;
export const MP4_FPS = 24;
export const MP4_SECONDS = 4;

export interface Mp4Result {
  size: number;
  name: string;
  ms: number;
}

export async function exportMp4(
  scene: Scene,
  onProgress?: (value: number, label: string) => void,
): Promise<Mp4Result> {
  const started = performance.now();
  await document.fonts.ready;

  const codec = await getFirstEncodableVideoCodec(['avc'], {
    width: MP4_W,
    height: MP4_H,
  });
  if (!codec) {
    throw new Error('当前浏览器不支持 H.264 编码，请改用最新版 Chrome / Edge');
  }

  const canvas = createCanvas(MP4_W, MP4_H);
  const output = new Output({
    format: new Mp4OutputFormat(),
    target: new BufferTarget(),
  });
  const source = new CanvasSource(canvas, {
    codec,
    quality: new Quality('high'),
    keyFrameInterval: 1,
  });
  output.addVideoTrack(source, { frameRate: MP4_FPS });
  await output.start();

  const frames = MP4_FPS * MP4_SECONDS;
  for (let i = 0; i < frames; i++) {
    const t = i / MP4_FPS;
    renderScene(canvas, scene, t, {
      width: MP4_W,
      height: MP4_H,
      quality: 'export',
      loop: true,
      // 颗粒在 H.264 里会被压成噪点，视频里去掉
      forbid: ['grain'],
    });
    await source.add(t, 1 / MP4_FPS);
    onProgress?.((i + 1) / frames, `渲染第 ${i + 1} / ${frames} 帧`);
    if (i % 3 === 2) await new Promise<void>((r) => setTimeout(r, 0));
  }

  await output.finalize();
  const buffer = output.target.buffer;
  if (!buffer) throw new Error('MP4 生成失败');

  const blob = new Blob([buffer], { type: 'video/mp4' });
  const name = `光笺-${scene.template.name}-${stamp()}.mp4`;
  downloadBlob(blob, name);
  onProgress?.(1, '完成');
  return { size: blob.size, name, ms: Math.round(performance.now() - started) };
}

export function describeMp4(result: Mp4Result): string {
  return `${MP4_W}×${MP4_H} · ${MP4_SECONDS}s · ${(result.ms / 1000).toFixed(1)}s · ${formatBytes(result.size)}`;
}
