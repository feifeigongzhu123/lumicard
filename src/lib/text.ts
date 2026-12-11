import type { CardTexts, FontRole, Palette, TextLayout, TextSlot, Tone } from '../types';
import { clamp, withAlpha } from './geom';

const STACKS: Record<FontRole, string> = {
  title: '"Microsoft YaHei","PingFang SC","Noto Sans SC","Hiragino Sans GB",sans-serif',
  body: '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif',
  serif: '"Songti SC","SimSun","Source Han Serif SC","Times New Roman",serif',
  hand: '"KaiTi","STKaiti","Kaiti SC","SimSun",cursive',
};

export function fontStack(role: FontRole): string {
  return STACKS[role] ?? STACKS.body;
}

let measureEl: HTMLCanvasElement | null = null;
function measureContext(): CanvasRenderingContext2D {
  if (!measureEl) measureEl = document.createElement('canvas');
  return measureEl.getContext('2d') as CanvasRenderingContext2D;
}

export function setFont(ctx: CanvasRenderingContext2D, slot: TextSlot, size: number) {
  const weight = slot.weight ?? (slot.role === 'title' ? 700 : 400);
  ctx.font = `${weight} ${Math.round(size)}px ${fontStack(slot.font)}`;
}

/** 把文本切成可断行的最小单元：中文按字、拉丁按词。 */
function tokenize(text: string): string[] {
  const tokens: string[] = [];
  let buffer = '';
  for (const ch of text) {
    if (/[A-Za-z0-9@#&'’.,!?/:%+\-]/.test(ch)) {
      buffer += ch;
    } else {
      if (buffer) {
        tokens.push(buffer);
        buffer = '';
      }
      tokens.push(ch);
    }
  }
  if (buffer) tokens.push(buffer);
  return tokens;
}

function wrapOnce(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const rawLine of text.split('\n')) {
    if (rawLine === '') {
      out.push('');
      continue;
    }
    const tokens = tokenize(rawLine);
    let line = '';
    for (const token of tokens) {
      const test = line + token;
      if (line && ctx.measureText(test).width > maxWidth) {
        out.push(line);
        line = token.trimStart();
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

export function layoutParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  slot: TextSlot,
  maxLines: number,
): { lines: string[]; size: number; lineHeight: number; truncated: boolean } {
  const minSize = Math.max(16, Math.round(slot.size * 0.55));
  const lh = slot.lineHeight ?? 1.5;
  let size = slot.size;
  let lines: string[] = [];

  while (size >= minSize) {
    setFont(ctx, slot, size);
    lines = wrapOnce(ctx, text, slot.w);
    if (lines.length <= maxLines) {
      return { lines, size, lineHeight: size * lh, truncated: false };
    }
    size -= 4;
  }

  setFont(ctx, slot, minSize);
  lines = wrapOnce(ctx, text, slot.w).slice(0, maxLines);
  if (lines.length) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length > 1 ? last.slice(0, -1) + '…' : last;
  }
  return { lines, size: minSize, lineHeight: minSize * lh, truncated: true };
}

export function layoutVertical(
  ctx: CanvasRenderingContext2D,
  text: string,
  slot: TextSlot,
): { chars: string[]; size: number; lineHeight: number } {
  const chars = Array.from(text.replace(/\n/g, ''));
  const minSize = Math.max(18, Math.round(slot.size * 0.45));
  let size = slot.size;
  const tracking = slot.tracking ?? 1.12;
  while (size > minSize && chars.length * size * tracking > slot.h) {
    size -= 4;
  }
  setFont(ctx, slot, size);
  return { chars, size, lineHeight: size * tracking };
}

function resolveColor(slot: TextSlot, palette: Palette, tone: Tone): string {
  const isLight = tone === 'light';
  switch (slot.color) {
    case 'accent':
      return palette.accent;
    case 'sub':
      return isLight ? palette.paperSub : palette.nightSub;
    case 'paper':
      return isLight ? palette.paper : palette.nightInk;
    default:
      return isLight ? palette.paperInk : palette.nightInk;
  }
}

export function buildTextLayouts(texts: CardTexts, slots: TextSlot[]): TextLayout[] {
  const ctx = measureContext();
  const out: TextLayout[] = [];
  for (const slot of slots) {
    const content = texts[slot.role] ?? '';
    if (!content.trim()) continue;
    if (slot.vertical) {
      const v = layoutVertical(ctx, content, slot);
      out.push({
        role: slot.role,
        lines: v.chars,
        size: v.size,
        lineHeight: v.lineHeight,
        slot,
        font: '',
        truncated: false,
      });
      continue;
    }
    const maxLines = slot.maxLines ?? (slot.role === 'message' ? 4 : 1);
    const p = layoutParagraph(ctx, content, slot, maxLines);
    out.push({
      role: slot.role,
      lines: p.lines,
      size: p.size,
      lineHeight: p.lineHeight,
      slot,
      font: '',
      truncated: p.truncated,
    });
  }
  return out;
}

export interface DrawTextOpts {
  palette: Palette;
  tone: Tone;
  alpha: number;
  dy: number;
  /** 0..1，用于标题流光 */
  progress: number;
  shadow?: boolean;
}

export function drawTextLayout(ctx: CanvasRenderingContext2D, layout: TextLayout, opts: DrawTextOpts) {
  const { slot } = layout;
  const { palette, tone, alpha, dy, progress } = opts;
  if (alpha <= 0.002) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, slot, layout.size);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  const baseColor = resolveColor(slot, palette, tone);
  const tracking = slot.tracking ?? 0;

  if (slot.vertical) {
    const x = slot.x + slot.w / 2;
    let y = slot.y + dy;
    for (const ch of layout.lines) {
      ctx.fillStyle = baseColor;
      ctx.textAlign = 'center';
      ctx.fillText(ch, x, y);
      y += layout.lineHeight;
    }
    ctx.restore();
    return;
  }

  // 主标题：渐变 + 移动高光
  const isTitle = slot.role === 'title';
  const useGradient = isTitle && (slot.shimmer || slot.color === 'accent');
  if (useGradient) {
    const shift = ((progress * 0.55) % 1.4) - 0.2;
    const g = ctx.createLinearGradient(slot.x, slot.y, slot.x + slot.w * 0.72, slot.y + layout.lineHeight);
    const stops: [number, string][] = [
      [0, palette.accent],
      [Math.max(0, shift - 0.16), palette.accent],
      [clamp(shift, 0, 1), palette.shine],
      [Math.min(1, shift + 0.16), palette.accent2],
      [1, palette.accent],
    ];
    let last = -1;
    for (const [pos, color] of stops) {
      const p = Math.max(last + 0.0001, clamp(pos, 0, 1));
      g.addColorStop(p, color);
      last = p;
    }
    ctx.fillStyle = g;
    if (slot.glow) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = withAlpha(palette.accent2, 0.16);
      ctx.globalAlpha = alpha * 0.9;
      for (const l of layout.lines) {
        drawLine(ctx, l, slot, layout.size, slot.y + dy, 0, tracking, 1.5);
      }
      ctx.restore();
      ctx.fillStyle = g;
    }
  } else {
    ctx.fillStyle = baseColor;
  }

  let y = slot.y + dy;
  for (const line of layout.lines) {
    drawLine(ctx, line, slot, layout.size, y, 0, tracking, 0);
    y += layout.lineHeight;
  }

  ctx.restore();
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  slot: TextSlot,
  size: number,
  y: number,
  _unused: number,
  tracking: number,
  offset: number,
) {
  const width = ctx.measureText(line).width;
  let x = slot.x;
  if (slot.align === 'center') x = slot.x + (slot.w - width) / 2;
  else if (slot.align === 'right') x = slot.x + slot.w - width;
  x += offset;

  if (tracking > 0) {
    let cx = x;
    for (const ch of line) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tracking;
    }
    return;
  }
  ctx.fillText(line, x, y);
}
