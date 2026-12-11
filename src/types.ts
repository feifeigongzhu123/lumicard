export type EffectId =
  | 'confetti'
  | 'fireworks'
  | 'hearts'
  | 'snow'
  | 'sparkles'
  | 'bokeh'
  | 'lightleak'
  | 'grain'
  | 'vignette'
  | 'aurora';

export type Atmosphere = 'none' | 'fresh' | 'dream' | 'film' | 'neon';

export type PhotoFilter = 'original' | 'warm' | 'film' | 'mono' | 'duotone';
export type PaletteId = 'champagne' | 'sakura' | 'midnight' | 'forest';
export type Tone = 'light' | 'dark';
export type Occasion = 'birthday' | 'newyear' | 'romance' | 'graduation' | 'thanks' | 'generic' | 'campus';
export type PhotoShape = 'rect' | 'polaroid' | 'round' | 'arch' | 'film' | 'stamp' | 'glass';
export type TextRole = 'to' | 'title' | 'message' | 'from' | 'date';
export type FontRole = 'title' | 'body' | 'hand' | 'serif';
export type Quality = 'preview' | 'export' | 'gif';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PhotoSlot extends Rect {
  shape: PhotoShape;
  rotate?: number;
}

export interface TextSlot extends Rect {
  role: TextRole;
  font: FontRole;
  size: number;
  align: 'left' | 'center' | 'right';
  color?: 'ink' | 'sub' | 'accent' | 'paper';
  lineHeight?: number;
  vertical?: boolean;
  maxLines?: number;
  tracking?: number;
  shimmer?: boolean;
  glow?: boolean;
  weight?: number;
}

export type OrnamentId =
  | 'balloons'
  | 'candle'
  | 'fireworks'
  | 'redpaper'
  | 'hearts'
  | 'film'
  | 'polaroid'
  | 'letter'
  | 'aurora'
  | 'grid'
  | 'notebook'
  | 'ticket'
  | 'sports'
  | 'campus'
  | 'doodle'
  | 'anime';

export interface TemplateDef {
  id: string;
  name: string;
  occasion: Occasion;
  /** 模板库中的分组名（校园系列按场景分组） */
  series?: string;
  tone: Tone;
  /** 特殊底色：默认跟随 tone */
  skin?: 'paper' | 'night' | 'crimson';
  /** 照片铺满整张卡片时，在底部压一层渐变保证文字可读 */
  scrim?: boolean;
  /** 不绘制模板装饰，只保留照片与文字（用于全幅版式） */
  plain?: boolean;
  /** 文字明暗与卡片底色解耦（如深色卡上的浅色信纸） */
  textTone?: Tone;
  ornament: OrnamentId;
  photoSlots: PhotoSlot[];
  textSlots: TextSlot[];
  atmosphere: Atmosphere;
  titleFont: FontRole;
  titleSize: number;
  titleText: string;
  dateText: string;
  messageText: string;
  toText?: string;
  fromText?: string;
}

export interface Palette {
  id: PaletteId;
  name: string;
  accent: string;
  accent2: string;
  shine: string;
  paper: string;
  paperAlt: string;
  paperInk: string;
  paperSub: string;
  night: string;
  nightAlt: string;
  nightInk: string;
  nightSub: string;
  particles: string[];
  scene: string[];
}

export interface CardTexts {
  to: string;
  title: string;
  message: string;
  from: string;
  date: string;
}

export interface ProcessedPhoto {
  canvas: HTMLCanvasElement;
  source: HTMLCanvasElement;
  width: number;
  height: number;
  name: string;
}

export interface PhotoState {
  image: ProcessedPhoto | null;
  zoom: number;
  offsetX: number;
  offsetY: number;
  filter: PhotoFilter;
}

export interface CardState {
  templateId: string;
  paletteId: PaletteId;
  texts: CardTexts;
  photos: PhotoState[];
  atmosphere: Atmosphere;
  intensity: number;
  seed: number;
}

export interface RenderOpts {
  /** 输出画布像素宽 */
  width: number;
  /** 输出画布像素高 */
  height: number;
  quality: Quality;
  /** 是否按 4 秒闭环渲染（导出 GIF 用），否则开卡后停留在展开态 */
  loop: boolean;
  /** 强制关闭某些特效（GIF 友好模式） */
  forbid?: EffectId[];
}

export interface TextLayout {
  role: TextRole;
  lines: string[];
  size: number;
  lineHeight: number;
  slot: TextSlot;
  font: string;
  truncated: boolean;
}
