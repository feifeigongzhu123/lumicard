import { useEffect, useRef, useState } from 'react';
import type { Palette, PhotoFilter, PhotoState, ProcessedPhoto, TemplateDef } from '../types';
import { withAlpha } from '../lib/geom';
import { CUSTOM_LAYOUTS, type CustomLayout } from '../templates/custom';

interface Props {
  template: TemplateDef;
  photos: PhotoState[];
  palette: Palette;
  onUpload: (index: number, file: File) => void;
  onDemo: (index: number) => void;
  onChange: (index: number, patch: Partial<PhotoState>) => void;
  custom?: {
    image: ProcessedPhoto | null;
    layout: CustomLayout;
    onUpload: (file: File) => void;
    onDemo: () => void;
    onRemove: () => void;
    onLayout: (layout: CustomLayout) => void;
  };
}

const FILTERS: { id: PhotoFilter; label: string }[] = [
  { id: 'original', label: '原图' },
  { id: 'warm', label: '暖调' },
  { id: 'film', label: '胶片' },
  { id: 'mono', label: '黑白' },
  { id: 'duotone', label: '双色' },
];

function Preview({ photo }: { photo: PhotoState }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    c.width = 132;
    c.height = 96;
    ctx.clearRect(0, 0, c.width, c.height);
    if (!photo.image) return;
    const img = photo.image.canvas;
    const scale = Math.max(c.width / img.width, c.height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  }, [photo]);
  return <canvas ref={ref} className="photo-preview" />;
}

function BgPreview({ photo }: { photo: ProcessedPhoto | null }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    c.width = 132;
    c.height = 96;
    ctx.clearRect(0, 0, c.width, c.height);
    if (!photo) return;
    const img = photo.canvas;
    const scale = Math.max(c.width / img.width, c.height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  }, [photo]);
  return <canvas ref={ref} className="photo-preview" />;
}

export function PhotoPanel({
  template,
  photos,
  palette,
  onUpload,
  onDemo,
  onChange,
  custom,
}: Props) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const bgInput = useRef<HTMLInputElement | null>(null);
  const lastOpen = useRef(0);
  const [dragOver, setDragOver] = useState(-1);

  const openPicker = (i: number) => {
    // 防止同一次点击触发两次选择框
    const now = Date.now();
    if (now - lastOpen.current < 600) return;
    lastOpen.current = now;
    inputs.current[i]?.click();
  };

  const openBgPicker = () => {
    const now = Date.now();
    if (now - lastOpen.current < 600) return;
    lastOpen.current = now;
    bgInput.current?.click();
  };

  return (
    <div className="panel-body">
      {custom && (
        <div className="photo-row">
          <div className="photo-row-head">
            <span className="photo-row-title">背景图</span>
            <span className="photo-row-shape">铺满整张卡</span>
          </div>
          <div className="photo-row-main">
            <div className="photo-thumb" style={{ borderColor: withAlpha(palette.accent, 0.35) }}>
              {custom.image ? <BgPreview photo={custom.image} /> : <span className="photo-empty">未选择</span>}
            </div>
            <div className="photo-actions">
              <button className="btn btn-sm" onClick={openBgPicker}>
                上传背景
              </button>
              <button className="btn btn-sm btn-ghost" onClick={custom.onDemo}>
                示例
              </button>
              {custom.image && (
                <button className="btn btn-sm btn-ghost" onClick={custom.onRemove}>
                  移除
                </button>
              )}
            </div>
          </div>
          <input
            ref={bgInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) custom.onUpload(f);
              e.target.value = '';
            }}
          />
          <div className="photo-controls">
            <label className="mini-label">
              文字位置
              <select
                value={custom.layout}
                onChange={(e) => custom.onLayout(e.target.value as CustomLayout)}
              >
                {CUSTOM_LAYOUTS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="panel-note" style={{ marginTop: 8 }}>
            建议用竖构图或 3:4 的图；文字会自动压在底部或中部，换位置不会影响已填文案。
          </p>
        </div>
      )}
      {!custom && <p className="panel-tip">点"上传"选图，或把图片拖进预览区。动漫截图、表情包、随手拍都可以。</p>}
      {template.photoSlots.map((slot, i) => {
        const photo = photos[i];
        return (
          <div
            className={`photo-row ${dragOver === i ? 'is-drag' : ''}`}
            key={i}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(i);
            }}
            onDragLeave={() => setDragOver((v) => (v === i ? -1 : v))}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(-1);
              const f = e.dataTransfer.files?.[0];
              if (f && f.type.startsWith('image/')) onUpload(i, f);
            }}
          >
            <div className="photo-row-head">
              <span className="photo-row-title">照片 {i + 1}</span>
              <span className="photo-row-shape">{shapeLabel(slot.shape)}</span>
            </div>
            <div className="photo-row-main">
              <div className="photo-thumb" style={{ borderColor: withAlpha(palette.accent, 0.35) }}>
                {photo.image ? <Preview photo={photo} /> : <span className="photo-empty">未选择</span>}
              </div>
              <div className="photo-actions">
                <button className="btn btn-sm" onClick={() => openPicker(i)}>
                  上传
                </button>
                <button className="btn btn-sm btn-ghost" onClick={() => onDemo(i)}>
                  示例
                </button>
                {photo.image && (
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() =>
                      onChange(i, { image: null, zoom: 1, offsetX: 0, offsetY: 0, filter: 'original' })
                    }
                  >
                    移除
                  </button>
                )}
              </div>
            </div>
            <input
              ref={(el) => {
                inputs.current[i] = el;
              }}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUpload(i, f);
                e.target.value = '';
              }}
            />
            <div className="photo-controls">
              <label className="mini-label">
                缩放
                <input
                  type="range"
                  min={1}
                  max={2.8}
                  step={0.01}
                  value={photo.zoom}
                  onChange={(e) => onChange(i, { zoom: Number(e.target.value) })}
                />
              </label>
              <label className="mini-label">
                滤镜
                <select
                  value={photo.filter}
                  onChange={(e) => onChange(i, { filter: e.target.value as PhotoFilter })}
                >
                  {FILTERS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function shapeLabel(shape: string) {
  switch (shape) {
    case 'polaroid':
      return '拍立得';
    case 'round':
      return '圆形';
    case 'arch':
      return '拱形';
    case 'film':
      return '胶片';
    case 'stamp':
      return '邮票';
    case 'glass':
      return '玻璃卡';
    default:
      return '矩形';
  }
}
