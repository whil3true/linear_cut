import { modes } from '../domain/project.ts';
import type { Plan } from '../solver/verify.ts';
import { kinds, rowNumber } from './labels.ts';

const mm = (value: number) => value / 10;
function cell(value: string | number) {
  if (typeof value === 'number') return String(value).replace('.', ',');
  // Excel can still evaluate a quoted formula. Prefix suspicious user text with an apostrophe.
  const safe = /^[\s\p{Cf}]*[=+\-@＝＋－＠]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function csv(plan: Plan, interrupted = false) {
  const p = plan.project;
  const lines = [
    'Заготовка №;Источник;Остаток на складе №;Название остатка;Длина заготовки, мм;Рез №;Деталь №;Название детали;Длина детали, мм;Начало, мм;Конец до пропила, мм;Пропил, мм;Торцовка в начале, мм;Торцовка в конце, мм;Остаток, мм;Вид остатка;Порог полезного остатка, мм;Стандартная заготовка, мм;Лимит новых заготовок, шт.;Приоритет раскроя;Версия модели;Поиск',
  ];
  for (const b of plan.bars) {
    b.cuts.forEach(({ part, from, to }, i) => {
      lines.push(
        [
          b.number,
          b.stock ? 'Склад' : 'Новая заготовка',
          b.stock ? rowNumber(p, b.stock) : '',
          b.stock?.label ?? '',
          mm(b.length),
          i + 1,
          rowNumber(p, part),
          part.label,
          mm(part.length),
          mm(from),
          mm(to),
          mm(p.kerf),
          mm(p.start),
          mm(p.end),
          mm(b.remainder),
          kinds[b.kind],
          mm(p.threshold),
          mm(p.standard),
          p.limit ?? '',
          modes[p.mode],
          p.model,
          interrupted ? 'Остановлен по времени' : 'Эвристика',
        ]
          .map(cell)
          .join(';'),
      );
    });
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
