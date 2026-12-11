import type { FontRole, PhotoSlot, TextSlot, Tone } from '../types';

export interface LayoutDef {
  id: string;
  name: string;
  /** 全幅版式：不画装饰、底部压暗 */
  plain?: boolean;
  scrim?: boolean;
  textTone?: Tone;
  build: (titleFont: FontRole) => { photoSlots: PhotoSlot[]; textSlots: TextSlot[] };
}

export const LAYOUTS: LayoutDef[] = [
  {
    id: 'polaroid',
    name: '拍立得',
    build: (titleFont) => ({
      photoSlots: [{ x: 250, y: 452, w: 580, h: 540, shape: 'polaroid', rotate: -2 }],
      textSlots: [
        { role: 'date', x: 110, y: 132, w: 860, h: 34, font: 'body', size: 24, align: 'center', tracking: 7, color: 'sub' },
        { role: 'title', x: 100, y: 188, w: 880, h: 140, font: titleFont, size: 106, align: 'center', color: 'accent', shimmer: true, glow: true },
        { role: 'to', x: 110, y: 344, w: 860, h: 56, font: 'serif', size: 38, align: 'center', color: 'sub' },
        { role: 'message', x: 170, y: 1108, w: 740, h: 120, font: 'serif', size: 34, align: 'center', lineHeight: 1.7, maxLines: 3 },
        { role: 'from', x: 110, y: 1290, w: 860, h: 46, font: 'serif', size: 30, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'circle',
    name: '圆窗',
    build: (titleFont) => ({
      photoSlots: [{ x: 330, y: 430, w: 420, h: 420, shape: 'round' }],
      textSlots: [
        { role: 'date', x: 110, y: 148, w: 860, h: 34, font: 'body', size: 24, align: 'center', tracking: 7, color: 'sub' },
        { role: 'title', x: 100, y: 232, w: 880, h: 130, font: titleFont, size: 102, align: 'center', color: 'accent', shimmer: true, glow: true },
        { role: 'to', x: 110, y: 376, w: 860, h: 50, font: 'body', size: 34, align: 'center', color: 'sub' },
        { role: 'message', x: 160, y: 928, w: 760, h: 130, font: 'serif', size: 34, align: 'center', lineHeight: 1.7, maxLines: 3 },
        { role: 'from', x: 110, y: 1292, w: 860, h: 46, font: 'serif', size: 30, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'film',
    name: '胶片',
    build: (titleFont) => ({
      photoSlots: [
        { x: 100, y: 716, w: 250, h: 300, shape: 'film' },
        { x: 385, y: 716, w: 250, h: 300, shape: 'film' },
        { x: 670, y: 716, w: 250, h: 300, shape: 'film' },
      ],
      textSlots: [
        { role: 'to', x: 120, y: 176, w: 460, h: 50, font: 'serif', size: 34, align: 'left', color: 'sub' },
        { role: 'title', x: 792, y: 196, w: 130, h: 500, font: titleFont, size: 92, align: 'center', vertical: true, color: 'accent', shimmer: true },
        { role: 'date', x: 120, y: 1050, w: 420, h: 34, font: 'body', size: 24, align: 'left', tracking: 4, color: 'accent' },
        { role: 'message', x: 120, y: 1096, w: 520, h: 120, font: 'serif', size: 32, align: 'left', lineHeight: 1.7, maxLines: 3, color: 'sub' },
        { role: 'from', x: 120, y: 1290, w: 420, h: 46, font: 'serif', size: 30, align: 'left', color: 'accent' },
      ],
    }),
  },
  {
    id: 'arch',
    name: '拱门',
    build: (titleFont) => ({
      photoSlots: [{ x: 285, y: 448, w: 510, h: 600, shape: 'arch' }],
      textSlots: [
        { role: 'title', x: 100, y: 218, w: 880, h: 150, font: titleFont, size: 112, align: 'center', color: 'accent', shimmer: true, glow: true },
        { role: 'date', x: 110, y: 372, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
        { role: 'to', x: 110, y: 1092, w: 860, h: 46, font: 'serif', size: 34, align: 'center', color: 'sub' },
        { role: 'message', x: 160, y: 1150, w: 760, h: 90, font: 'serif', size: 32, align: 'center', lineHeight: 1.6, maxLines: 2 },
        { role: 'from', x: 110, y: 1300, w: 860, h: 42, font: 'serif', size: 28, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'duo',
    name: '双影',
    build: (titleFont) => ({
      photoSlots: [
        { x: 310, y: 208, w: 460, h: 460, shape: 'round' },
        { x: 186, y: 616, w: 300, h: 340, shape: 'rect', rotate: -5 },
      ],
      textSlots: [
        { role: 'date', x: 110, y: 140, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
        { role: 'title', x: 100, y: 1004, w: 880, h: 130, font: titleFont, size: 96, align: 'center', color: 'accent', shimmer: true },
        { role: 'to', x: 110, y: 1144, w: 860, h: 44, font: 'serif', size: 32, align: 'center', color: 'sub' },
        { role: 'message', x: 220, y: 1196, w: 640, h: 80, font: 'serif', size: 30, align: 'center', lineHeight: 1.6, maxLines: 2 },
        { role: 'from', x: 110, y: 1300, w: 860, h: 42, font: 'serif', size: 28, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'letter',
    name: '信纸',
    textTone: 'light',
    build: (titleFont) => ({
      photoSlots: [{ x: 706, y: 244, w: 196, h: 232, shape: 'stamp', rotate: 3 }],
      textSlots: [
        { role: 'title', x: 186, y: 268, w: 460, h: 110, font: titleFont, size: 84, align: 'left', color: 'accent' },
        { role: 'date', x: 186, y: 380, w: 420, h: 34, font: 'body', size: 22, align: 'left', tracking: 5, color: 'sub' },
        { role: 'to', x: 186, y: 452, w: 700, h: 46, font: 'serif', size: 32, align: 'left', color: 'sub' },
        { role: 'message', x: 186, y: 526, w: 700, h: 520, font: 'hand', size: 38, align: 'left', lineHeight: 1.95, maxLines: 9 },
        { role: 'from', x: 480, y: 1148, w: 400, h: 52, font: 'hand', size: 36, align: 'right', color: 'accent' },
      ],
    }),
  },
  {
    id: 'scatter',
    name: '照片墙',
    build: (titleFont) => ({
      photoSlots: [
        { x: 120, y: 430, w: 290, h: 290, shape: 'polaroid', rotate: -8 },
        { x: 392, y: 548, w: 290, h: 290, shape: 'polaroid', rotate: 4 },
        { x: 650, y: 408, w: 278, h: 280, shape: 'polaroid', rotate: 9 },
      ],
      textSlots: [
        { role: 'date', x: 110, y: 150, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
        { role: 'title', x: 100, y: 212, w: 880, h: 140, font: titleFont, size: 102, align: 'center', color: 'accent', shimmer: true, glow: true },
        { role: 'to', x: 110, y: 348, w: 860, h: 44, font: 'serif', size: 32, align: 'center', color: 'sub' },
        { role: 'message', x: 180, y: 1018, w: 720, h: 140, font: 'serif', size: 34, align: 'center', lineHeight: 1.7, maxLines: 3 },
        { role: 'from', x: 110, y: 1288, w: 860, h: 46, font: 'serif', size: 30, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'fourup',
    name: '四格',
    build: (titleFont) => ({
      photoSlots: [
        { x: 100, y: 430, w: 200, h: 380, shape: 'rect' },
        { x: 310, y: 430, w: 200, h: 380, shape: 'rect' },
        { x: 520, y: 430, w: 200, h: 380, shape: 'rect' },
        { x: 730, y: 430, w: 200, h: 380, shape: 'rect' },
      ],
      textSlots: [
        { role: 'title', x: 100, y: 240, w: 880, h: 120, font: titleFont, size: 94, align: 'center', color: 'accent', shimmer: true },
        { role: 'date', x: 110, y: 372, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
        { role: 'to', x: 110, y: 900, w: 860, h: 44, font: 'serif', size: 32, align: 'center', color: 'sub' },
        { role: 'message', x: 180, y: 950, w: 720, h: 110, font: 'serif', size: 32, align: 'center', lineHeight: 1.7, maxLines: 2 },
        { role: 'from', x: 110, y: 1298, w: 860, h: 44, font: 'serif', size: 28, align: 'center', color: 'accent' },
      ],
    }),
  },
  {
    id: 'fullbleed',
    name: '全幅',
    plain: true,
    scrim: true,
    textTone: 'dark',
    build: (titleFont) => ({
      photoSlots: [{ x: 56, y: 56, w: 968, h: 1328, shape: 'rect' }],
      textSlots: [
        { role: 'date', x: 110, y: 942, w: 860, h: 32, font: 'body', size: 22, align: 'center', tracking: 8, color: 'sub' },
        { role: 'title', x: 100, y: 986, w: 880, h: 130, font: titleFont, size: 96, align: 'center', color: 'accent', shimmer: true, glow: true },
        { role: 'to', x: 110, y: 1126, w: 860, h: 42, font: 'serif', size: 30, align: 'center', color: 'paper' },
        { role: 'message', x: 190, y: 1174, w: 700, h: 86, font: 'serif', size: 30, align: 'center', lineHeight: 1.6, maxLines: 2, color: 'paper' },
        { role: 'from', x: 110, y: 1288, w: 860, h: 44, font: 'serif', size: 28, align: 'center', color: 'accent' },
      ],
    }),
  },
];

export function layoutById(id: string): LayoutDef {
  return LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
}
