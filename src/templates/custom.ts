import type { TemplateDef, TextSlot } from '../types';

export type CustomLayout = 'bottom' | 'center' | 'left';

export const CUSTOM_LAYOUTS: { id: CustomLayout; name: string }[] = [
  { id: 'bottom', name: '底部居中' },
  { id: 'center', name: '居中大字' },
  { id: 'left', name: '左下对齐' },
];

const SLOTS: Record<CustomLayout, TextSlot[]> = {
  bottom: [
    { role: 'date', x: 110, y: 940, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
    { role: 'title', x: 100, y: 984, w: 880, h: 130, font: 'title', size: 96, align: 'center', color: 'accent', shimmer: true, glow: true },
    { role: 'to', x: 110, y: 1124, w: 860, h: 42, font: 'serif', size: 30, align: 'center', color: 'paper' },
    { role: 'message', x: 190, y: 1172, w: 700, h: 86, font: 'serif', size: 30, align: 'center', lineHeight: 1.6, maxLines: 2, color: 'paper' },
    { role: 'from', x: 110, y: 1286, w: 860, h: 44, font: 'serif', size: 28, align: 'center', color: 'accent' },
  ],
  center: [
    { role: 'date', x: 110, y: 470, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
    { role: 'title', x: 100, y: 514, w: 880, h: 140, font: 'title', size: 104, align: 'center', color: 'accent', shimmer: true, glow: true },
    { role: 'to', x: 110, y: 676, w: 860, h: 44, font: 'serif', size: 30, align: 'center', color: 'paper' },
    { role: 'message', x: 190, y: 726, w: 700, h: 90, font: 'serif', size: 30, align: 'center', lineHeight: 1.6, maxLines: 2, color: 'paper' },
    { role: 'from', x: 110, y: 852, w: 860, h: 44, font: 'serif', size: 28, align: 'center', color: 'accent' },
  ],
  left: [
    { role: 'title', x: 120, y: 952, w: 760, h: 120, font: 'title', size: 88, align: 'left', color: 'accent', shimmer: true, glow: true },
    { role: 'date', x: 120, y: 1084, w: 760, h: 32, font: 'body', size: 22, align: 'left', tracking: 6, color: 'sub' },
    { role: 'to', x: 120, y: 1124, w: 760, h: 42, font: 'serif', size: 28, align: 'left', color: 'paper' },
    { role: 'message', x: 120, y: 1170, w: 700, h: 80, font: 'serif', size: 28, align: 'left', lineHeight: 1.6, maxLines: 2, color: 'paper' },
    { role: 'from', x: 120, y: 1274, w: 700, h: 44, font: 'serif', size: 26, align: 'left', color: 'accent' },
  ],
};

export const CUSTOM_ID = 'custom';

/** 自定义背景：一张底图 + 三种文字排布，不叠任何装饰 */
export function makeCustomTemplate(layout: CustomLayout): TemplateDef {
  return {
    id: CUSTOM_ID,
    name: '自定义背景',
    occasion: 'generic',
    series: '自定义',
    tone: 'dark',
    skin: 'night',
    plain: true,
    scrim: true,
    textTone: 'dark',
    ornament: 'grid',
    photoSlots: [],
    textSlots: SLOTS[layout],
    atmosphere: 'none',
    titleFont: 'title',
    titleSize: 96,
    titleText: '写给你',
    dateText: 'JUST FOR YOU',
    messageText: '把这张图，\n做成了一张给你的贺卡。',
    toText: '给你：',
    fromText: '—— 我',
  };
}
