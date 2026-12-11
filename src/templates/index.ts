import type { CardTexts, TemplateDef } from '../types';
import { layoutById } from './layouts';
import { THEMES } from './themes';

/**
 * 9 套互不重复的模板：每套用不同的版式与装饰。
 * 99 套的排列组合已取消——同一版式只保留最好看的一套。
 */
export const TEMPLATES: TemplateDef[] = THEMES.map((theme) => {
  const layout = layoutById(theme.layoutId);
  const built = layout.build(theme.titleFont);
  const def: TemplateDef = {
    id: `${theme.id}-${layout.id}`,
    name: `${theme.name}·${layout.name}`,
    occasion: 'generic',
    series: theme.name,
    tone: theme.tone,
    skin: theme.tone === 'light' ? 'paper' : 'night',
    scrim: layout.scrim,
    plain: layout.plain,
    textTone: layout.textTone,
    ornament: theme.ornament,
    photoSlots: built.photoSlots,
    textSlots: built.textSlots,
    atmosphere: theme.atmosphere,
    titleFont: theme.titleFont,
    titleSize: 96,
    titleText: theme.title,
    dateText: theme.date,
    messageText: theme.message,
    toText: theme.to,
    fromText: theme.from,
  };
  return def;
});

export function templateById(id: string): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function defaultTexts(template: TemplateDef): CardTexts {
  return {
    to: template.toText ?? '给你：',
    title: template.titleText,
    message: template.messageText,
    from: template.fromText ?? '—— 我',
    date: template.dateText,
  };
}

/** 一键替换的文案预设，与模板文案同源 */
export const TEXT_PRESETS = THEMES.map((t) => ({
  id: t.id,
  name: t.name,
  texts: {
    to: t.to,
    title: t.title,
    message: t.message,
    from: t.from,
    date: t.date,
  } satisfies CardTexts,
}));
