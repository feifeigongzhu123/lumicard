import type { Atmosphere, CardState, CardTexts, EffectId, PhotoState } from '../types';
import { PALETTE_IDS } from '../lib/palettes';
import { defaultTexts, templateById } from '../templates';

export interface AtmospherePreset {
  id: Atmosphere;
  name: string;
  desc: string;
  effects: EffectId[];
  intensity: number;
}

/** 四个氛围，替代原来十个零散开关 */
export const ATMOSPHERES: AtmospherePreset[] = [
  { id: 'none', name: '纯卡片', desc: '不加粒子，只保留开卡动效', effects: [], intensity: 1 },
  { id: 'fresh', name: '清爽', desc: '细碎星光 + 轻暗角', effects: ['sparkles', 'vignette'], intensity: 0.7 },
  {
    id: 'dream',
    name: '梦幻',
    desc: '柔光斑 + 星光 + 漏光',
    effects: ['bokeh', 'sparkles', 'lightleak', 'vignette'],
    intensity: 1,
  },
  {
    id: 'film',
    name: '胶片',
    desc: '颗粒 + 漏光 + 暗角',
    effects: ['grain', 'lightleak', 'vignette'],
    intensity: 0.9,
  },
  {
    id: 'neon',
    name: '霓虹',
    desc: '流动极光 + 光斑 + 星光',
    effects: ['aurora', 'bokeh', 'sparkles'],
    intensity: 1.2,
  },
];

const ALL_EFFECTS: EffectId[] = [
  'confetti',
  'fireworks',
  'hearts',
  'snow',
  'sparkles',
  'bokeh',
  'lightleak',
  'grain',
  'vignette',
  'aurora',
];

export function effectsFor(atmosphere: Atmosphere): Record<EffectId, boolean> {
  const preset = ATMOSPHERES.find((a) => a.id === atmosphere) ?? ATMOSPHERES[0];
  const out = {} as Record<EffectId, boolean>;
  for (const id of ALL_EFFECTS) out[id] = preset.effects.includes(id);
  return out;
}

export function atmosphereIntensity(atmosphere: Atmosphere): number {
  return (ATMOSPHERES.find((a) => a.id === atmosphere) ?? ATMOSPHERES[0]).intensity;
}

export function emptyPhotos(): PhotoState[] {
  return [0, 1, 2, 3].map(() => ({
    image: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    filter: 'original' as const,
  }));
}

export function initialState(templateId = 'daily-polaroid'): CardState {
  const template = templateById(templateId);
  return {
    templateId: template.id,
    paletteId: PALETTE_IDS[0],
    texts: defaultTexts(template),
    photos: emptyPhotos(),
    atmosphere: template.atmosphere,
    intensity: atmosphereIntensity(template.atmosphere),
    seed: 20261211,
  };
}

export function textsForTemplate(templateId: string, prev: CardTexts, prevTemplateId: string): CardTexts {
  const next = defaultTexts(templateById(templateId));
  const old = defaultTexts(templateById(prevTemplateId));
  const keep = (key: keyof CardTexts) => (prev[key] === old[key] ? next[key] : prev[key]);
  return {
    to: keep('to'),
    title: keep('title'),
    message: keep('message'),
    from: keep('from'),
    date: keep('date'),
  };
}
