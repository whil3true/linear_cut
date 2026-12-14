export const topics = {
  guide: 'Как пользоваться калькулятором',
  material: 'Исходный материал',
  kerf: 'Ширина пропила',
  trim: 'Торцовки',
  threshold: 'Полезный остаток',
  mode: 'Приоритет раскроя',
  parts: 'Необходимые детали и названия',
  stock: 'Складские остатки',
  excel: 'Вставка из Excel',
  result: 'Как читать карту раскроя',
} as const;
export type Topic = keyof typeof topics;
