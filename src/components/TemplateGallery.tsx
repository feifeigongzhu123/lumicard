import { useEffect, useMemo, useRef, useState } from 'react';
import type { Palette, PhotoState, ProcessedPhoto, TemplateDef } from '../types';
import { CARD } from '../lib/canvas';
import { makeDemoPhoto } from '../lib/demo';
import { buildTextLayouts } from '../lib/text';
import { buildScene } from '../render/cardBase';
import { EXPORT_T, renderScene, type Scene } from '../render/renderCard';
import { defaultTexts, TEMPLATES } from '../templates';
import { CUSTOM_ID } from '../templates/custom';
import { atmosphereIntensity, effectsFor } from '../state/defaults';

interface Props {
  palette: Palette;
  templateId: string;
  onSelect: (id: string) => void;
}

const THUMB_W = 168;
const THUMB_H = 224;

let demoCache: ProcessedPhoto[] | null = null;
function demoSet(): ProcessedPhoto[] {
  if (!demoCache) demoCache = [0, 1, 2, 3].map((i) => makeDemoPhoto(i));
  return demoCache;
}

function demoStates(): PhotoState[] {
  return demoSet().map((img) => ({ image: img, zoom: 1, offsetX: 0, offsetY: 0, filter: 'original' }));
}

/**
 * 缩略图分批渲染：108 套模板不会一次性卡住主线程，
 * 切换配色时也是渐进刷新。
 */
const thumbQueue: Array<() => void> = [];
let thumbScheduled = false;
function enqueueThumb(job: () => void) {
  thumbQueue.push(job);
  if (thumbScheduled) return;
  thumbScheduled = true;
  const run = () => {
    const start = performance.now();
    while (thumbQueue.length && performance.now() - start < 12) {
      const next = thumbQueue.shift();
      if (next) next();
    }
    if (thumbQueue.length) setTimeout(run, 0);
    else thumbScheduled = false;
  };
  setTimeout(run, 0);
}

function Thumb({
  template,
  palette,
  active,
  onSelect,
}: {
  template: TemplateDef;
  palette: Palette;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boxRef = useRef<HTMLButtonElement | null>(null);
  const [visible, setVisible] = useState(false);

  // 只渲染进入视口附近的缩略图，108 套模板也不会一次性占满内存
  useEffect(() => {
    const el = boxRef.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    enqueueThumb(() => {
      if (cancelled) return;
      const c = canvasRef.current;
      if (!c) return;
      c.width = THUMB_W;
      c.height = THUMB_H;
      const assets = buildScene(template, palette, CARD, 0.15);
      const scene: Scene = {
        template,
        palette,
        layouts: buildTextLayouts(defaultTexts(template), template.textSlots),
        assets,
        effects: effectsFor(template.atmosphere),
        intensity: atmosphereIntensity(template.atmosphere),
        seed: 20261211,
        photos: demoStates(),
      };
      renderScene(c, scene, EXPORT_T, {
        width: THUMB_W,
        height: THUMB_H,
        quality: 'preview',
        loop: false,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [visible, template, palette]);

  useEffect(() => {
    if (active) boxRef.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <button
      ref={boxRef}
      className={`thumb ${active ? 'is-active' : ''}`}
      onClick={() => onSelect(template.id)}
      title={`${template.name}（${template.photoSlots.length} 张照片）`}
    >
      <canvas ref={canvasRef} className="thumb-canvas" />
      <span className="thumb-name">{template.name}</span>
    </button>
  );
}

export function TemplateGallery({ palette, templateId, onSelect }: Props) {
  const groups = useMemo(() => {
    const map = new Map<string, TemplateDef[]>();
    for (const t of TEMPLATES) {
      const key = t.series ?? '其他';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries());
  }, []);

  return (
    <div className="gallery">
      <div className="gallery-group">
        <div className="gallery-label">
          <span>自定义</span>
          <span className="gallery-count">1</span>
        </div>
        <div className="gallery-grid">
          <button
            className={`thumb thumb-custom ${templateId === CUSTOM_ID ? 'is-active' : ''}`}
            onClick={() => onSelect(CUSTOM_ID)}
            title="上传自己的背景图"
          >
            <span className="thumb-custom-plus">＋</span>
            <span className="thumb-custom-text">上传底图</span>
            <span className="thumb-name">自定义背景</span>
          </button>
        </div>
      </div>
      {groups.map(([label, list]) => (
        <div className="gallery-group" key={label}>
          <div className="gallery-label">
            <span>{label}</span>
            <span className="gallery-count">{list.length}</span>
          </div>
          <div className="gallery-grid">
            {list.map((t) => (
              <Thumb
                key={t.id}
                template={t}
                palette={palette}
                active={t.id === templateId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
