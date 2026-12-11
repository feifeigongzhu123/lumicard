import { useCallback, useEffect, useRef, useState } from 'react';
import type { PhotoState } from '../types';
import { DESIGN_H, DESIGN_W } from '../lib/canvas';
import { clamp } from '../lib/geom';
import { renderScene, type Scene } from '../render/renderCard';
import type { CardRect } from '../render/decor';

interface StageProps {
  scene: Scene;
  opened: boolean;
  runId: number;
  card: CardRect;
  paused?: boolean;
  onOpen: () => void;
  onReplay: () => void;
  onPhotoChange: (index: number, patch: Partial<PhotoState>) => void;
  onFiles?: (files: File[]) => void;
  onPrev?: () => void;
  onNext?: () => void;
  index?: number;
  total?: number;
  onEdit?: () => void;
}

interface DragState {
  index: number;
  startX: number;
  startY: number;
  baseX: number;
  baseY: number;
  slotW: number;
  slotH: number;
}

export function Stage({
  scene,
  opened,
  runId,
  card,
  paused = false,
  onOpen,
  onReplay,
  onPhotoChange,
  onFiles,
  onPrev,
  onNext,
  index,
  total,
  onEdit,
}: StageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef(scene);
  const openedRef = useRef(opened);
  const startRef = useRef(0);
  const lastPaintRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const downRef = useRef<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState({ w: 640, h: 853 });

  sceneRef.current = scene;
  openedRef.current = opened;

  useEffect(() => {
    if (opened) startRef.current = performance.now();
  }, [opened, runId]);

  const paint = useCallback((now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    lastPaintRef.current = now;
    const t = openedRef.current ? Math.max(0, (now - startRef.current) / 1000) : 0;
    renderScene(canvas, sceneRef.current, t, {
      width: canvas.width,
      height: canvas.height,
      quality: 'preview',
      loop: false,
    });
  }, []);

  // 静止态（封面）在场景变化时重绘一次
  useEffect(() => {
    if (opened) return;
    const id = window.setTimeout(() => paint(performance.now()), 0);
    return () => window.clearTimeout(id);
  }, [scene, opened, size, paint]);

  // 播放态：rAF 提供顺滑帧率，定时器兜底（部分离屏 / 后台容器不派发 rAF）
  useEffect(() => {
    if (!opened || paused) return;
    let alive = true;
    let raf = 0;
    const loop = (now: number) => {
      if (!alive) return;
      paint(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const timer = window.setInterval(() => {
      if (!alive) return;
      const now = performance.now();
      if (now - lastPaintRef.current >= 45) paint(now);
    }, 55);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [opened, paused, runId, paint]);

  // 尺寸 / DPR
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const update = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round((rect.width * DESIGN_H) / DESIGN_W) * dpr);
      canvas.width = w;
      canvas.height = h;
      canvas.style.height = `${(rect.width * DESIGN_H) / DESIGN_W}px`;
      setSize({ w, h });
      paint(performance.now());
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [paint]);

  const toDesign = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * DESIGN_W,
      y: ((clientY - rect.top) / rect.height) * DESIGN_H,
    };
  };

  const hitSlot = (px: number, py: number): number => {
    const slots = scene.template.photoSlots;
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i];
      let x = px;
      let y = py;
      if (s.rotate) {
        const cx = s.x + s.w / 2;
        const cy = s.y + s.h / 2;
        const a = (-s.rotate * Math.PI) / 180;
        const dx = px - cx;
        const dy = py - cy;
        x = cx + dx * Math.cos(a) - dy * Math.sin(a);
        y = cy + dx * Math.sin(a) + dy * Math.cos(a);
      }
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
    }
    return -1;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    downRef.current = { x: e.clientX, y: e.clientY };
    const p = toDesign(e.clientX, e.clientY);
    const index = hitSlot(p.x, p.y);
    if (index >= 0 && scene.photos[index]?.image) {
      const slot = scene.template.photoSlots[index];
      const photo = scene.photos[index];
      dragRef.current = {
        index,
        startX: p.x,
        startY: p.y,
        baseX: photo.offsetX,
        baseY: photo.offsetY,
        slotW: slot.w,
        slotH: slot.h,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      e.preventDefault();
      return;
    }
    if (!opened) onOpen();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = toDesign(e.clientX, e.clientY);
    onPhotoChange(drag.index, {
      offsetX: clamp(drag.baseX + (p.x - drag.startX) / drag.slotW, -1, 1),
      offsetY: clamp(drag.baseY + (p.y - drag.startY) / drag.slotH, -1, 1),
    });
  };

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    const start = downRef.current;
    downRef.current = null;
    if (drag || !start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    // 下滑：打开编辑面板
    if (dy > 70 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      onEdit?.();
      return;
    }
    // 左右滑：切换模板
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) onNext?.();
      else onPrev?.();
    }
  };

  // 滚轮缩放
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      const p = toDesign(e.clientX, e.clientY);
      const index = hitSlot(p.x, p.y);
      if (index < 0) return;
      const photo = sceneRef.current.photos[index];
      if (!photo?.image) return;
      e.preventDefault();
      const next = clamp(photo.zoom * (1 - e.deltaY * 0.0015), 1, 2.8);
      onPhotoChange(index, { zoom: Number(next.toFixed(3)) });
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [onPhotoChange]);

  return (
    <div
      className="stage"
      ref={wrapRef}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) e.preventDefault();
      }}
      onDrop={(e) => {
        if (!onFiles) return;
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
        if (files.length) onFiles(files);
      }}
    >
      <canvas
        ref={canvasRef}
        className={`stage-canvas ${opened ? 'is-open' : 'is-closed'}`}
        style={{ width: '100%' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
      {!opened && (
        <div className="stage-hint" aria-hidden>
          <span className="stage-hint-dot" />
          轻触卡片开启
        </div>
      )}
      {opened && (
        <button className="stage-replay" onClick={onReplay} title="重新播放开卡动画">
          ↻ 重播
        </button>
      )}
      {onPrev && total !== undefined && total > 1 && (
        <button className="stage-nav stage-nav-prev" onClick={onPrev} aria-label="上一套模板">
          ‹
        </button>
      )}
      {onNext && total !== undefined && total > 1 && (
        <button className="stage-nav stage-nav-next" onClick={onNext} aria-label="下一套模板">
          ›
        </button>
      )}
      {typeof index === 'number' && total !== undefined && (
        <div className="stage-counter">
          {index + 1} / {total}
        </div>
      )}
      <div className={`stage-badge ${size.w > 0 ? '' : 'hidden'}`}>1080 × 1440 · 3:4</div>
    </div>
  );
}
