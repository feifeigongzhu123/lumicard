import type { Palette, PaletteId } from '../types';

export const PALETTES: Record<PaletteId, Palette> = {
  champagne: {
    id: 'champagne',
    name: '香槟金',
    accent: '#c9a227',
    accent2: '#e6c66e',
    shine: '#fff6da',
    paper: '#f9f2e5',
    paperAlt: '#efe2cb',
    paperInk: '#2a2118',
    paperSub: '#7d6a52',
    night: '#171310',
    nightAlt: '#241c15',
    nightInk: '#f6ead2',
    nightSub: '#b3a184',
    particles: ['#e8c977', '#f4e3b0', '#c9a227', '#fff7dc', '#d8a94e'],
    scene: ['#f6d78e', '#e9b45c', '#fff3cf'],
  },
  sakura: {
    id: 'sakura',
    name: '樱花粉',
    accent: '#e0788d',
    accent2: '#f2a8b8',
    shine: '#ffeef3',
    paper: '#fdf4f5',
    paperAlt: '#f6e2e6',
    paperInk: '#3a2027',
    paperSub: '#8a6470',
    night: '#1c1116',
    nightAlt: '#2a1820',
    nightInk: '#ffedf2',
    nightSub: '#c79aa6',
    particles: ['#f2a8b8', '#ffd0da', '#e0788d', '#fff1f4', '#d9556f'],
    scene: ['#ffc9d4', '#f19aac', '#ffe6ec'],
  },
  midnight: {
    id: 'midnight',
    name: '午夜蓝',
    accent: '#7ea6ff',
    accent2: '#b9ccff',
    shine: '#eef4ff',
    paper: '#eff3fc',
    paperAlt: '#dfe6f6',
    paperInk: '#161c2c',
    paperSub: '#5b6683',
    night: '#080c18',
    nightAlt: '#111a30',
    nightInk: '#eaf0ff',
    nightSub: '#93a2c4',
    particles: ['#8fb4ff', '#c9d9ff', '#6f96f0', '#eef4ff', '#5f7fd8'],
    scene: ['#3f6bd8', '#7ea6ff', '#c9d9ff'],
  },
  forest: {
    id: 'forest',
    name: '森野绿',
    accent: '#7aa87d',
    accent2: '#b7cfae',
    shine: '#f0f8ea',
    paper: '#f2f6ed',
    paperAlt: '#e2ead9',
    paperInk: '#1f2a22',
    paperSub: '#5d6f60',
    night: '#0b1410',
    nightAlt: '#15231b',
    nightInk: '#eef6e8',
    nightSub: '#9cb3a1',
    particles: ['#a8c79f', '#d3e5c8', '#7aa87d', '#f1f8ec', '#5f8a66'],
    scene: ['#6f9c74', '#a9c9a0', '#dcecd3'],
  },
};

export const PALETTE_IDS: PaletteId[] = ['champagne', 'sakura', 'midnight', 'forest'];

export function paletteOf(id: PaletteId): Palette {
  return PALETTES[id] ?? PALETTES.champagne;
}

export function toneColors(p: Palette, tone: 'light' | 'dark') {
  if (tone === 'light') {
    return {
      surface: p.paper,
      surfaceAlt: p.paperAlt,
      ink: p.paperInk,
      sub: p.paperSub,
      frame: p.accent,
    };
  }
  return {
    surface: p.night,
    surfaceAlt: p.nightAlt,
    ink: p.nightInk,
    sub: p.nightSub,
    frame: p.accent2,
  };
}

export interface SurfaceColors {
  surface: string;
  surfaceAlt: string;
  ink: string;
  sub: string;
  gold: string;
  dark: boolean;
}

export function surfaceOf(p: Palette, skin: 'paper' | 'night' | 'crimson' | undefined, tone: 'light' | 'dark'): SurfaceColors {
  if (skin === 'crimson') {
    return {
      surface: '#a3231b',
      surfaceAlt: '#7c1512',
      ink: '#fbeed6',
      sub: '#e7c19c',
      gold: p.accent,
      dark: true,
    };
  }
  const mode = skin ?? (tone === 'light' ? 'paper' : 'night');
  if (mode === 'paper') {
    return { surface: p.paper, surfaceAlt: p.paperAlt, ink: p.paperInk, sub: p.paperSub, gold: p.accent, dark: false };
  }
  return { surface: p.night, surfaceAlt: p.nightAlt, ink: p.nightInk, sub: p.nightSub, gold: p.accent2, dark: true };
}
