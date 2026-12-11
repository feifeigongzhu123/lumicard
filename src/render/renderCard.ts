import type {
  EffectId,
  Palette,
  PhotoState,
  RenderOpts,
  TemplateDef,
  TextLayout,
} from '../types';
import { CARD, DESIGN_H, DESIGN_W } from '../lib/canvas';
import { surfaceOf } from '../lib/palettes';
import { easeOutCubic } from '../lib/geom';
import { drawTextLayout } from '../lib/text';
import { phaseAt, timelineTime, TL } from '../lib/time';
import { drawAmbientEffects, drawForegroundEffects, type EffectScene } from './effects';
import { drawBackground } from './background';
import type { SceneAssets } from './cardBase';
import { drawCover } from './coverAnim';
import { drawAnimatedDecor, type CardRect } from './decor';
import { drawPhotos } from './photoLayer';

export interface Scene {
  template: TemplateDef;
  palette: Palette;
  layouts: TextLayout[];
  assets: SceneAssets;
  effects: Record<EffectId, boolean>;
  intensity: number;
  seed: number;
  photos: PhotoState[];
}

const ROLE_DELAY: Record<string, number> = {
  title: 0,
  to: 0.1,
  date: 0.16,
  message: 0.24,
  from: 0.42,
};

export function renderScene(canvas: HTMLCanvasElement, scene: Scene, t: number, opts: RenderOpts) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sx = opts.width / DESIGN_W;
  const sy = opts.height / DESIGN_H;
  const card = CARD;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(sx, 0, 0, sy, 0, 0);

  const tl = timelineTime(t, opts.loop);
  const phase = phaseAt(tl);
  const inkTone =
    scene.template.textTone ??
    (surfaceOf(scene.palette, scene.template.skin, scene.template.tone).dark ? 'dark' : 'light');

  // 场景背景
  drawBackground(ctx, scene.template, scene.palette, t, scene.seed, opts.quality);

  const effectScene: EffectScene = {
    ctx,
    W: DESIGN_W,
    H: DESIGN_H,
    t,
    seed: scene.seed,
    palette: scene.palette,
    tone: scene.template.tone,
    intensity: scene.intensity,
    quality: opts.quality,
    card,
    effects: scene.effects,
    forbid: opts.forbid,
  };

  // 背景层特效（极光 / 散景）
  drawAmbientEffects(effectScene);

  // 卡片整体（轻微推镜）
  const scaleIn = 0.972 + 0.028 * easeOutCubic(phase.reveal);
  ctx.save();
  ctx.translate(DESIGN_W / 2, DESIGN_H / 2);
  ctx.scale(scaleIn, scaleIn);
  ctx.translate(-DESIGN_W / 2, -DESIGN_H / 2);

  ctx.drawImage(scene.assets.base, 0, 0, DESIGN_W, DESIGN_H);

  drawPhotos(ctx, scene.template, scene.palette, card, scene.photos);
  ctx.drawImage(scene.assets.frame, 0, 0, DESIGN_W, DESIGN_H);
  drawAnimatedDecor(ctx, scene.template, scene.palette, card, t);

  // 文字逐条浮现
  const progress = ((t % 4) + 4) % 4 / 4;
  for (const layout of scene.layouts) {
    const delay = ROLE_DELAY[layout.role] ?? 0.2;
    const raw = (tl - TL.textStart - delay) / 0.5;
    const k = Math.min(1, Math.max(0, raw));
    if (k <= 0) continue;
    const alpha = easeOutCubic(k);
    const dy = (1 - easeOutCubic(k)) * 34;
    drawTextLayout(ctx, layout, {
      palette: scene.palette,
      tone: inkTone,
      alpha,
      dy,
      progress,
    });
  }

  // 封面开合
  if (phase.open < 0.999) {
    drawCover(ctx, scene.assets.cover, card, scene.palette, phase.open);
  }

  ctx.restore();

  // 前景特效 + 质感
  drawForegroundEffects(effectScene);
}

export const EXPORT_T = 2.45;
