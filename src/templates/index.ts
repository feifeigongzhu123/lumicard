import type { CardTexts, TemplateDef } from '../types';
import { LAYOUTS } from './layouts';
import { THEMES } from './themes';

/**
 * 11 个通用用途 × 9 种版式 = 99 套模板。
 * 用途面向日常分享：日常、生日、加油、道别、心动、感谢、节日、搞怪、二次元、旅行、同学录。
 */
export const TEMPLATES: TemplateDef[] = THEMES.flatMap((theme) =>
  LAYOUTS.map((layout) => {
    const built = layout.build(theme.titleFont);
    const def: TemplateDef = {
      id: `${theme.id}-${layout.id}`,
      name: `${theme.name}·${layout.name}`,
      occasion: 'generic',
      series: theme.series,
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
  }),
);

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
