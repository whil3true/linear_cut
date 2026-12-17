import { modes } from '../domain/project.ts';

export const languages = {
  ru: { path: '', name: 'Русский', brand: 'Кройметр', subtitle: 'Калькулятор линейного раскроя' },
  en: { path: 'en', name: 'English', brand: 'Kroymetr', subtitle: 'Linear cutting calculator' },
} as const;
export type Locale = keyof typeof languages;

export function pathFor(base: string, locale: Locale) {
  const path = languages[locale].path;
  return base.replace(/\/?$/, '/') + (path ? path + '/' : '');
}

export const translator = (locale: Locale) => (ru: string, en: string) => (locale === 'ru' ? ru : en);

export function common(locale: Locale) {
  const t = translator(locale);
  return {
    ...languages[locale],
    mm: t('мм', 'mm'),
    pcs: t('шт.', 'pcs'),
    next: t('Далее', 'Next'),
    back: t('Назад', 'Back'),
    initialSettings: t(
      'Без торцовки · Порог 200 мм · Без лимита',
      'No trimming · 200 mm threshold · No limit',
    ),
    initialTitle: t('Добавьте детали', 'Add parts'),
    initialMessage: t(
      'Задайте длину и количество деталей.',
      'Enter the length and quantity of each part.',
    ),
    switchBlocked: t(
      'Язык не изменён. Чтобы не потерять данные, разрешите сохранение в браузере и повторите изменение.',
      'Language unchanged. Enable browser storage and retry your edit to avoid losing changes.',
    ),
    localSave: t('Изменения сохраняются в этом браузере.', 'Changes are saved in this browser.'),
    modes: {
      economy: t(modes.economy, 'Minimize waste'),
      preserve: t(modes.preserve, 'Preserve existing stock'),
    },
  };
}

export function measurements(locale: Locale) {
  const format = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    maximumFractionDigits: 1,
  });
  const num = (n: number) => format.format(n);
  const size = (n: number) => num(n / 10);
  const unit = common(locale).mm;
  const mm = (n: number) => size(n) + ' ' + unit;
  return { num, size, mm };
}
