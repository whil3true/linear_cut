import { common, measurements, translator, type Locale } from './shared.ts';

// The static route owns the language. Neither browser preferences nor saved drafts override it.
export const locale: Locale = document.documentElement.lang === 'en' ? 'en' : 'ru';
export const words = common(locale);
export const { num, size, mm } = measurements(locale);
export const t = translator(locale);
