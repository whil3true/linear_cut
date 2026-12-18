import { common, translator, type Locale } from './shared.ts';

export function remainderNames(locale: Locale) {
  const t = translator(locale);
  return {
    none: t('Без остатка', 'No offcut'),
    useful: t('Полезный остаток', 'Reusable offcut'),
    scrap: t('Короткий отход', 'Scrap'),
  };
}

export function csvFormat(locale: Locale) {
  const t = translator(locale);
  return {
    separator: t(';', ','),
    decimal: t(',', '.'),
    kinds: remainderNames(locale),
    modes: common(locale).modes,
    stock: t('Склад', 'Existing offcut'),
    fresh: t('Новая заготовка', 'New stock'),
    stopped: t('Остановлен по времени', 'Time limit reached'),
    search: t('Эвристика', 'Heuristic'),
    columns: [
      t('Заготовка №', 'Stock number'),
      t('Источник', 'Source'),
      t('Остаток на складе №', 'Offcut number'),
      t('Название остатка', 'Offcut name'),
      t('Длина заготовки, мм', 'Stock length (mm)'),
      t('Рез №', 'Cut number'),
      t('Деталь №', 'Part number'),
      t('Название детали', 'Part name'),
      t('Длина детали, мм', 'Part length (mm)'),
      t('Начало, мм', 'Start (mm)'),
      t('Конец до пропила, мм', 'End before kerf (mm)'),
      t('Пропил, мм', 'Kerf (mm)'),
      t('Торцовка в начале, мм', 'Start trim (mm)'),
      t('Торцовка в конце, мм', 'End trim (mm)'),
      t('Остаток, мм', 'Offcut length (mm)'),
      t('Вид остатка', 'Offcut type'),
      t('Порог полезного остатка, мм', 'Reuse threshold (mm)'),
      t('Стандартная заготовка, мм', 'Standard stock length (mm)'),
      t('Лимит новых заготовок, шт.', 'New stock limit (pcs)'),
      t('Приоритет раскроя', 'Cutting priority'),
      t('Версия модели', 'Model version'),
      t('Поиск', 'Search'),
    ],
  };
}
