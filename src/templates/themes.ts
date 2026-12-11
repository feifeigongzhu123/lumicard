import type { Atmosphere, FontRole, OrnamentId, PaletteId, Tone } from '../types';

export interface ThemeDef {
  id: string;
  name: string;
  /** 这套模板固定的版式（每套版式只出现一次） */
  layoutId: string;
  tone: Tone;
  ornament: OrnamentId;
  atmosphere: Atmosphere;
  paletteId: PaletteId;
  titleFont: FontRole;
  title: string;
  date: string;
  message: string;
  to: string;
  from: string;
}

/**
 * 9 套互不重复的模板：版式、装饰、明暗都不同。
 * 同时这 9 段文案也是一键替换的预设。
 */
export const THEMES: ThemeDef[] = [
  {
    id: 'daily',
    name: '日常',
    layoutId: 'polaroid',
    tone: 'light',
    ornament: 'grid',
    atmosphere: 'fresh',
    paletteId: 'champagne',
    titleFont: 'hand',
    title: '今天也不错',
    date: 'JUST A DAY',
    message: '没什么大事，\n就是想发给你看看。',
    to: '给你：',
    from: '—— 我',
  },
  {
    id: 'birthday',
    name: '生日',
    layoutId: 'arch',
    tone: 'light',
    ornament: 'balloons',
    atmosphere: 'dream',
    paletteId: 'champagne',
    titleFont: 'title',
    title: '生日快乐',
    date: 'HAPPY BIRTHDAY',
    message: '又长大一岁，\n蛋糕先吃为敬。',
    to: '寿星：',
    from: '—— 你的搭子',
  },
  {
    id: 'cheer',
    name: '加油',
    layoutId: 'circle',
    tone: 'light',
    ornament: 'notebook',
    atmosphere: 'fresh',
    paletteId: 'midnight',
    titleFont: 'serif',
    title: '加油啊',
    date: 'GO GO GO',
    message: '别慌，你超厉害的。\n考完请你喝奶茶。',
    to: '正在硬撑的你：',
    from: '—— 挺你的人',
  },
  {
    id: 'farewell',
    name: '道别',
    layoutId: 'scatter',
    tone: 'light',
    ornament: 'polaroid',
    atmosphere: 'film',
    paletteId: 'champagne',
    titleFont: 'title',
    title: '后会有期',
    date: 'SEE YOU',
    message: '散伙的是这场盛夏，\n不是我们。',
    to: '同桌：',
    from: '—— 你的同学',
  },
  {
    id: 'crush',
    name: '心动',
    layoutId: 'duo',
    tone: 'dark',
    ornament: 'hearts',
    atmosphere: 'dream',
    paletteId: 'sakura',
    titleFont: 'serif',
    title: '有点喜欢你',
    date: 'HEARTBEAT',
    message: '没别的事，\n就是突然想告诉你。',
    to: '偷偷在看的人：',
    from: '—— 匿名的我',
  },
  {
    id: 'festival',
    name: '节日',
    layoutId: 'film',
    tone: 'dark',
    ornament: 'fireworks',
    atmosphere: 'dream',
    paletteId: 'champagne',
    titleFont: 'title',
    title: '节日快乐',
    date: 'HAPPY HOLIDAY',
    message: '新的一年，\n继续一起发疯。',
    to: '老伙计：',
    from: '—— 你的朋友',
  },
  {
    id: 'funny',
    name: '搞怪',
    layoutId: 'letter',
    tone: 'light',
    ornament: 'doodle',
    atmosphere: 'fresh',
    paletteId: 'sakura',
    titleFont: 'title',
    title: '哈哈哈哈哈',
    date: 'LOL',
    message: '别看了，就是你，\n快请我吃饭。',
    to: '冤种朋友：',
    from: '—— 你的损友',
  },
  {
    id: 'anime',
    name: '二次元',
    layoutId: 'fourup',
    tone: 'dark',
    ornament: 'anime',
    atmosphere: 'neon',
    paletteId: 'midnight',
    titleFont: 'title',
    title: '本命出现',
    date: '2D IS BETTER',
    message: '三次元太累了，\n回二次元充会儿电。',
    to: '同好：',
    from: '—— 二次元住民',
  },
  {
    id: 'travel',
    name: '旅行',
    layoutId: 'fullbleed',
    tone: 'dark',
    ornament: 'aurora',
    atmosphere: 'dream',
    paletteId: 'forest',
    titleFont: 'serif',
    title: '出发',
    date: 'ON THE ROAD',
    message: '去看海，去吹风，\n去浪费一点时间。',
    to: '同行的人：',
    from: '—— 你的旅伴',
  },
];

export const THEME_BY_ID: Record<string, ThemeDef> = Object.fromEntries(
  THEMES.map((t) => [t.id, t]),
);
