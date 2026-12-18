import { translator, type Locale } from './shared.ts';

export function topicNames(locale: Locale) {
  const t = translator(locale);
  return {
    guide: t('Как пользоваться калькулятором', 'How to use the calculator'),
    material: t('Исходный материал', 'Stock material'),
    kerf: t('Ширина пропила', 'Saw kerf'),
    trim: t('Торцовки', 'End trims'),
    threshold: t('Полезный остаток', 'Reusable offcuts'),
    mode: t('Приоритет раскроя', 'Cutting priority'),
    parts: t('Необходимые детали и названия', 'Parts and names'),
    stock: t('Складские остатки', 'Existing offcuts'),
    result: t('Как читать карту раскроя', 'How to read the cutting plan'),
  };
}
export type Topic = keyof ReturnType<typeof topicNames>;
