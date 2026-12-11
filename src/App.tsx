import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Atmosphere, CardTexts, PaletteId, PhotoState, ProcessedPhoto } from './types';
import { CARD } from './lib/canvas';
import { applyFilter, loadPhoto } from './lib/image';
import { makeDemoPhoto } from './lib/demo';
import { paletteOf } from './lib/palettes';
import { buildTextLayouts } from './lib/text';
import { buildScene } from './render/cardBase';
import { renderScene, type Scene } from './render/renderCard';
import { defaultTexts, TEMPLATES, TEXT_PRESETS, templateById } from './templates';
import { CUSTOM_ID, makeCustomTemplate, type CustomLayout } from './templates/custom';
import { atmosphereIntensity, effectsFor, emptyPhotos, initialState, textsForTemplate } from './state/defaults';
import { Stage } from './components/Stage';
import { TemplateGallery } from './components/TemplateGallery';
import { PhotoPanel } from './components/PhotoPanel';
import { TextPanel } from './components/TextPanel';
import { StylePanel } from './components/StylePanel';
import { ExportBar, ProgressOverlay } from './components/ExportBar';
import { describePng, exportPng } from './export/png';
import { describeGif, exportGif } from './export/gif';

type Tab = 'photo' | 'text' | 'style';

interface Busy {
  kind: 'png' | 'gif' | 'mp4';
  progress: number;
  label: string;
}

const TABS: { id: Tab; label: string; glyph: string }[] = [
  { id: 'photo', label: '照片', glyph: '◫' },
  { id: 'text', label: '文字', glyph: '文' },
  { id: 'style', label: '配色氛围', glyph: '◐' },
];

export default function App() {
  const boot = useMemo(() => initialState(), []);
  const [templateId, setTemplateId] = useState(boot.templateId);
  const [paletteId, setPaletteId] = useState<PaletteId>(boot.paletteId);
  const [texts, setTexts] = useState<CardTexts>(boot.texts);
  const [photos, setPhotos] = useState<PhotoState[]>(boot.photos);
  const [atmosphere, setAtmosphere] = useState<Atmosphere>(boot.atmosphere);
  const [intensity, setIntensity] = useState(boot.intensity);
  const [customBg, setCustomBg] = useState<ProcessedPhoto | null>(null);
  const [customLayout, setCustomLayout] = useState<CustomLayout>('bottom');
  const [tab, setTab] = useState<Tab>('photo');
  const [opened, setOpened] = useState(false);
  const [runId, setRunId] = useState(0);
  const [busy, setBusy] = useState<Busy | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  const template = templateId === CUSTOM_ID ? makeCustomTemplate(customLayout) : templateById(templateId);
  const palette = paletteOf(paletteId);

  const layouts = useMemo(() => buildTextLayouts(texts, template.textSlots), [texts, template]);
  const assets = useMemo(
    () => buildScene(template, palette, CARD, 1, customBg?.canvas),
    [template, palette, customBg],
  );

  const scene = useMemo<Scene>(
    () => ({
      template,
      palette,
      layouts,
      assets,
      effects: effectsFor(atmosphere),
      intensity,
      seed: 20261211,
      photos,
    }),
    [template, palette, layouts, assets, atmosphere, intensity, photos],
  );

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(id);
  }, [toast]);

  const selectTemplate = useCallback(
    (id: string) => {
      if (id === CUSTOM_ID) {
        const t = makeCustomTemplate(customLayout);
        setTexts(defaultTexts(t));
        setAtmosphere('none');
        setIntensity(1);
        setTemplateId(CUSTOM_ID);
        return;
      }
      setTexts((prev) => textsForTemplate(id, prev, templateId));
      const t = templateById(id);
      setAtmosphere(t.atmosphere);
      setIntensity(atmosphereIntensity(t.atmosphere));
      setTemplateId(id);
    },
    [templateId, customLayout],
  );

  const templateIndex = TEMPLATES.findIndex((t) => t.id === templateId);

  const stepTemplate = useCallback(
    (dir: number) => {
      const n = TEMPLATES.length;
      if (!n) return;
      const base = templateIndex < 0 ? (dir > 0 ? -1 : 0) : templateIndex;
      const next = TEMPLATES[(((base + dir) % n) + n) % n];
      if (next) selectTemplate(next.id);
    },
    [templateIndex, selectTemplate],
  );

  const openEditor = useCallback(() => {
    setTab('photo');
    if (window.matchMedia('(max-width: 1120px)').matches) {
      // 用即时滚动：部分内嵌浏览器不派发 rAF，smooth 会失效
      setTimeout(() => panelRef.current?.scrollIntoView({ block: 'start' }), 40);
    }
  }, []);

  const patchPhoto = useCallback(
    (index: number, patch: Partial<PhotoState>) => {
      setPhotos((prev) => {
        const next = prev.slice();
        const merged: PhotoState = { ...next[index], ...patch };
        if (patch.filter && merged.image && patch.filter !== next[index].filter) {
          merged.image = { ...merged.image, canvas: applyFilter(merged.image.source, patch.filter, palette) };
        }
        next[index] = merged;
        return next;
      });
    },
    [palette],
  );

  const uploadPhoto = useCallback(
    async (index: number, file: File) => {
      try {
        const photo = await loadPhoto(file, photos[index].filter, palette);
        setPhotos((prev) => {
          const next = prev.slice();
          next[index] = { ...next[index], image: photo, zoom: 1, offsetX: 0, offsetY: 0 };
          return next;
        });
        setToast(`已添加「${file.name}」`);
      } catch {
        setToast('这张图片无法读取，换一张试试（支持 JPG / PNG / WebP）');
      }
    },
    [palette, photos],
  );

  const demoPhoto = useCallback(
    (index: number) => {
      const base = makeDemoPhoto(index);
      const photo = { ...base, canvas: applyFilter(base.source, photos[index].filter, palette) };
      setPhotos((prev) => {
        const next = prev.slice();
        next[index] = { ...next[index], image: photo, zoom: 1, offsetX: 0, offsetY: 0 };
        return next;
      });
      setToast('已放入一张示例照片，可直接替换');
    },
    [palette, photos],
  );

  const uploadMany = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      if (template.id === CUSTOM_ID) {
        try {
          const photo = await loadPhoto(files[0], 'original', palette);
          setCustomBg(photo);
          setToast('背景已更新');
        } catch {
          setToast('这张图片无法读取（支持 JPG / PNG / WebP）');
        }
        return;
      }
      const slots = template.photoSlots.length;
      const picked = files.slice(0, slots);
      if (!picked.length) return;
      try {
        const loaded = await Promise.all(picked.map((f) => loadPhoto(f, 'original', palette)));
        setPhotos((prev) => {
          const next = prev.slice();
          loaded.forEach((photo, k) => {
            next[k] = { ...next[k], image: photo, zoom: 1, offsetX: 0, offsetY: 0, filter: 'original' };
          });
          return next;
        });
        setToast(picked.length > 1 ? `已添加 ${picked.length} 张照片` : `已添加「${picked[0].name}」`);
      } catch {
        setToast('这些图片无法读取（支持 JPG / PNG / WebP）');
      }
    },
    [palette, template],
  );

  const uploadCustomBg = useCallback(
    async (file: File) => {
      try {
        const photo = await loadPhoto(file, 'original', palette);
        setCustomBg(photo);
        setToast('背景已更新');
      } catch {
        setToast('这张图片无法读取（支持 JPG / PNG / WebP）');
      }
    },
    [palette],
  );

  const open = useCallback(() => {
    setOpened(true);
    setRunId((n) => n + 1);
  }, []);

  const replay = useCallback(() => {
    setOpened(true);
    setRunId((n) => n + 1);
  }, []);

  const doPng = useCallback(async () => {
    setBusy({ kind: 'png', progress: 0.35, label: '正在按 2160×2880 渲染…' });
    try {
      await new Promise((r) => setTimeout(r, 30));
      const res = await exportPng(scene);
      setToast(`PNG 已导出 · ${describePng(res.size)}`);
    } catch (err) {
      console.error(err);
      setToast('PNG 导出失败，请重试');
    } finally {
      setBusy(null);
    }
  }, [scene]);

  const doGif = useCallback(async () => {
    setBusy({ kind: 'gif', progress: 0.02, label: '准备渲染帧…' });
    try {
      const res = await exportGif(scene, (progress, label) => setBusy({ kind: 'gif', progress, label }));
      setToast(`GIF 已导出 · ${describeGif(res)}`);
    } catch (err) {
      console.error(err);
      setToast('GIF 导出失败，请重试');
    } finally {
      setBusy(null);
    }
  }, [scene]);

  const doMp4 = useCallback(async () => {
    setBusy({ kind: 'mp4', progress: 0.02, label: '准备视频编码…' });
    try {
      // 视频编码器体积较大，用到时再加载
      const { exportMp4, describeMp4 } = await import('./export/mp4');
      const res = await exportMp4(scene, (progress, label) => setBusy({ kind: 'mp4', progress, label }));
      setToast(`MP4 已导出 · ${describeMp4(res)}`);
    } catch (err) {
      console.error(err);
      setToast(err instanceof Error ? err.message : 'MP4 导出失败，请重试');
    } finally {
      setBusy(null);
    }
  }, [scene]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">笺</span>
          <div className="brand-text">
            <h1>
              光笺 <em>LumiCard</em>
            </h1>
            <p>上传照片，做一张会动的电子贺卡</p>
          </div>
        </div>
        <div className="topbar-right">
          <div className="topbar-note">本地运行 · 图片不会上传到任何服务器</div>
          <ExportBar busyKind={busy?.kind ?? null} onPng={doPng} onGif={doGif} onMp4={doMp4} />
        </div>
      </header>

      <main className="workspace">
        <aside className="col col-left">
          <div className="col-head">
            <span>模板</span>
            <span className="col-sub">{TEMPLATES.length} 款 · 4 配色 + 自定义</span>
          </div>
          <TemplateGallery palette={palette} templateId={templateId} onSelect={selectTemplate} />
        </aside>

        <section className="col col-stage">
          <Stage
            scene={scene}
            opened={opened}
            runId={runId}
            card={CARD}
            paused={!!busy}
            onOpen={open}
            onReplay={replay}
            onPhotoChange={patchPhoto}
            onFiles={uploadMany}
            onPrev={() => stepTemplate(-1)}
            onNext={() => stepTemplate(1)}
            index={templateIndex < 0 ? undefined : templateIndex}
            total={TEMPLATES.length}
            onEdit={openEditor}
          />
          <button className="stage-edit-btn" onClick={openEditor}>
            ↓ 编辑照片 / 文字
          </button>
          <div className="stage-footer">
            <span className="stage-footer-item">
              <i className="dot" /> {template.name}
            </span>
            <span className="stage-footer-sep" />
            <span className="stage-footer-item muted">拖拽照片移动 · 滚轮缩放</span>
            <span className="stage-footer-sep" />
            <span className="stage-footer-item muted">
              PNG 2160×2880 · GIF 720×960 / 32 帧 · MP4 1080×1440
            </span>
          </div>
        </section>

        <aside className="col col-right" ref={panelRef}>
          <nav className="tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`tab ${tab === t.id ? 'is-active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span className="tab-glyph">{t.glyph}</span>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="panel">
            {tab === 'photo' && (
              <PhotoPanel
                template={template}
                photos={photos}
                palette={palette}
                onUpload={uploadPhoto}
                onDemo={demoPhoto}
                onChange={patchPhoto}
                custom={
                  template.id === CUSTOM_ID
                    ? {
                        image: customBg,
                        layout: customLayout,
                        onUpload: uploadCustomBg,
                        onDemo: () => setCustomBg(makeDemoPhoto(0)),
                        onRemove: () => setCustomBg(null),
                        onLayout: (l) => setCustomLayout(l),
                      }
                    : undefined
                }
              />
            )}
            {tab === 'text' && (
              <TextPanel
                texts={texts}
                onChange={(patch) => setTexts((prev) => ({ ...prev, ...patch }))}
                onReset={() => setTexts(defaultTexts(template))}
                presets={TEXT_PRESETS}
                onApplyPreset={(t) => {
                  setTexts(t);
                  setToast('文案已一键替换');
                }}
              />
            )}
            {tab === 'style' && (
              <StylePanel
                value={paletteId}
                onChange={setPaletteId}
                atmosphere={atmosphere}
                onAtmosphere={(a) => {
                  setAtmosphere(a);
                  setIntensity(atmosphereIntensity(a));
                }}
                intensity={intensity}
                onIntensity={setIntensity}
              />
            )}
          </div>
          <div className="col-foot">
            <span>确定性渲染 · 预览 / PNG / GIF 三端一致</span>
          </div>
        </aside>
      </main>

      {busy && <ProgressOverlay kind={busy.kind} progress={busy.progress} label={busy.label} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
