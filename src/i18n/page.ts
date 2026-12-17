import { common, translator, type Locale } from './shared.ts';

export function pageCopy(locale: Locale) {
  const t = translator(locale);
  return {
    ...common(locale),
    title: t(
      'Калькулятор линейного раскроя онлайн — Кройметр',
      'Linear Cutting Calculator Online — Kroymetr',
    ),
    description: t(
      'Рассчитайте раскрой трубы, профиля, арматуры или досок с учётом пропила, торцовки и остатков. Получите карту резов, распечатайте её или скачайте CSV.',
      'Plan cuts for pipe, profiles, rebar or boards. Account for saw kerf, end trims and offcuts, then print your cutting plan or download every cut as a CSV file.',
    ),
    theme: t('Тема оформления', 'Color theme'),
    day: t('День, светлая тема', 'Day, light theme'),
    night: t('Ночь, тёмная тема', 'Night, dark theme'),
    light: t('Светлая тема', 'Light theme'),
    dark: t('Тёмная тема', 'Dark theme'),
    heading: t('Линейный раскрой онлайн', 'Plan your linear cuts'),
    intro: t(
      'Введите размеры деталей и узнайте, сколько труб, профилей или досок понадобится.',
      'Enter part sizes to see how many lengths of pipe, profiles or boards you need.',
    ),
    noScript: t(
      'Для расчёта в этом браузере включите JavaScript.',
      'Enable JavaScript to calculate a cutting plan.',
    ),
  };
}
