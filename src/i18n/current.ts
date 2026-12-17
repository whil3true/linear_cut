import type { Project, Row } from '../domain/project.ts';
import { rowNumber } from '../io/labels.ts';
import { common, measurements, translator, type Locale } from './shared.ts';

// The static route owns the language. Neither browser preferences nor saved drafts override it.
export const locale: Locale = document.documentElement.lang === 'en' ? 'en' : 'ru';
export const words = common(locale);
export const { num, size, mm } = measurements(locale);
export const t = translator(locale);

export function units(n: number) {
  return num(n) + ' ' + (locale === 'en' && n === 1 ? 'pc' : words.pcs);
}

export const rowTitle = (list: 'parts' | 'stock', number: number) =>
  (list === 'parts' ? t('Деталь №', 'Part #') : t('Остаток №', 'Offcut #')) + number;

export function rowName(project: Project, row: Row<number>) {
  const title = rowTitle(row.id.startsWith('s') ? 'stock' : 'parts', rowNumber(project, row));
  return row.label ? title + ' · ' + row.label : title;
}
