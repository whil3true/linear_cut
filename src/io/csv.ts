import { modes } from '../domain/project.ts';
import type { Bar, Plan } from '../solver/verify.ts';

export const kinds: Record<Bar['kind'], string> = {
  none: 'Без остатка',
  useful: 'Полезный',
  scrap: 'Короткий отход',
};
const mm = (value: number) => String(value / 10).replace('.', ',');
function cell(value: string | number) {
  if (typeof value === 'number') return String(value);
  // Excel can still evaluate a quoted formula. Prefix suspicious user text with an apostrophe.
  const safe = /^[\s\p{Cf}]*[=+\-@＝＋－＠]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function csv(plan: Plan, interrupted = false) {
  const p = plan.project;
  const lines = [
    'Заготовка;Источник;ID склада;Метка склада;Длина заготовки мм;Рез;ID детали;Метка детали;Деталь мм;Начало мм;Конец до пропила мм;Пропил мм;Торцовка слева мм;Торцовка справа мм;Остаток мм;Вид остатка;Порог мм;Стандарт мм;Лимит покупки;Режим;Модель;Поиск',
  ];
  for (const b of plan.bars) {
    b.cuts.forEach(({ part, from, to }, i) => {
      lines.push(
        [
          b.number,
          b.stock ? 'Склад' : 'Покупка',
          b.stock?.id ?? '',
          b.stock?.label ?? '',
          mm(b.length),
          i + 1,
          part.id,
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
          p.limit ?? 'Без лимита',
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
