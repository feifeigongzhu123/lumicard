export const LOOP = 4;

/** 开卡时间轴（秒） */
export const TL = {
  closedUntil: 0.28,
  openStart: 0.28,
  openEnd: 1.2,
  textStart: 1.12,
  holdUntil: 3.2,
  closeEnd: 3.9,
};

/** 预览时永不闭合，把时间轴冻结在展开峰值 */
export function timelineTime(t: number, loop: boolean): number {
  if (!loop) return Math.min(t, TL.holdUntil);
  return ((t % LOOP) + LOOP) % LOOP;
}

export interface Phase {
  /** 0 合上，1 完全展开 */
  open: number;
  /** 卡片出现缩放 0.96 → 1 */
  reveal: number;
  /** 封面可见度 */
  coverVisible: number;
  /** 特效爆发强度 0..1 */
  burst: number;
}

export function phaseAt(tl: number): Phase {
  const { closedUntil, openStart, openEnd, holdUntil } = TL;
  let open = 0;
  if (tl <= openStart) open = 0;
  else if (tl >= openEnd) open = 1;
  else open = (tl - openStart) / (openEnd - openStart);

  const closing = tl > holdUntil ? (tl - holdUntil) / (TL.closeEnd - holdUntil) : 0;
  const openFinal = Math.max(0, open - closing);

  const reveal = Math.min(1, Math.max(0, (tl - openStart) / (openEnd - openStart)));
  const coverVisible = 1 - openFinal;
  const burst = tl < openEnd ? 0 : Math.min(1, (tl - openEnd) / 0.5) * (closing > 0 ? Math.max(0, 1 - closing) : 1);

  return { open: openFinal, reveal, coverVisible, burst };
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
export const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
