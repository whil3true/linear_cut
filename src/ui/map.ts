import type { Bar, Plan } from '../solver/verify.ts';
import { kinds } from '../io/csv.ts';
import { modes, type Row } from '../domain/project.ts';
import { addRow, button, colour, create, mm, num, size, table } from './dom.ts';

export type Group = { bar: Bar; last: number };

// Identical consecutive bars have the same ordering, material and geometry.
// Keep the original inclusive numbers for unambiguous production and export.
export function groupBars(bars: Bar[]) {
  const groups: Group[] = [];
  for (const bar of bars) {
    const prev = groups.at(-1);
    if (
      bars.length > 24 &&
      prev &&
      prev.bar.stock?.id === bar.stock?.id &&
      bar.cuts.length === prev.bar.cuts.length &&
      bar.cuts.every((c, i) => c.part.id === prev.bar.cuts[i].part.id)
    )
      prev.last = bar.number;
    else groups.push({ bar, last: bar.number });
  }
  return groups;
}
const range = (start: number, end: number) => (start === end ? String(start) : start + '–' + end);
export function partName(r: Row<number>) {
  return r.id + (r.label ? ' · ' + r.label : '');
}
function description({ bar: b, last }: Group) {
  const source = b.stock ? 'Склад ' + partName(b.stock) : '';
  const times = last - b.number + 1;
  return (
    (times > 1 ? 'Заготовки ' : 'Заготовка ') +
    range(b.number, last) +
    (times > 1 ? ' (×' + times + ')' : '') +
    (b.stock ? ' · ' + source : '')
  );
}

function runs(b: Bar, compact: boolean) {
  const result: { first: number; last: number }[] = [];
  b.cuts.forEach((cut, i) => {
    const prev = result.at(-1);
    if (compact && prev && b.cuts[prev.first].part.id === cut.part.id) prev.last = i;
    else result.push({ first: i, last: i });
  });
  return result;
}

export function diagram(group: Group, plan: Plan, select?: (id: string) => void) {
  const { bar: b } = group;
  const { start, end, kerf } = plan.project;
  const row = create('div', 'cutrow');
  const head = create('div', 'cuthead');
  const tail = b.kind === 'scrap' ? 'Отход ' : 'Остаток ';
  head.append(create('b', '', description(group)), create('span', '', tail + mm(b.remainder)));
  const track = create('div', 'cutbar');
  const put = (node: HTMLElement, from: number, length: number) => {
    if (!length) return;
    node.style.left = (from / b.length) * 100 + '%';
    node.style.width = (length / b.length) * 100 + '%';
    track.append(node);
  };
  put(create('span', 'trim'), 0, start);
  for (const { first, last } of runs(b, b.cuts.length > 80)) {
    const { from, part } = b.cuts[first];
    const count = last - first + 1;
    const label = `${partName(part)}, ${mm(part.length)}, рез ${range(first + 1, last + 1)}`;
    const node = select ? button('', label, () => select(part.id), 'segment') : create('div', 'segment');
    node.dataset.part = part.id;
    node.style.setProperty('--part', colour(part.id));
    const text = size(part.length) + (count > 1 ? ' ×' + count : '');
    node.append(create('span', text.length <= 4 ? 'short' : text.length > 6 ? 'wide' : '', text));
    if (count === 1) put(node, from, part.length);
    else {
      // Draw the same kerf inside every pitch, including the last one.
      node.style.backgroundImage = `linear-gradient(to right, var(--part) ${(100 * part.length) / (part.length + kerf)}%, var(--cut) 0)`;
      node.style.backgroundSize = 100 / count + '% 100%';
      put(node, from, b.cuts[last].to + kerf - from);
    }
  }
  const rest = create('div', 'segment rest ' + b.kind);
  const value = size(b.remainder);
  rest.append(create('span', value.length <= 4 ? 'short' : value.length > 6 ? 'wide' : '', value));
  put(rest, b.length - end - b.remainder, b.remainder);
  put(create('span', 'trim'), b.length - end, end);
  const scale = create('div', 'scale');
  scale.append(create('span', '', '0'), create('span', '', mm(b.length)));
  row.append(head, track, scale);
  return row;
}

export function cutList(group: Group) {
  const { bar: b } = group;
  const t = table(['Рез', 'Деталь', 'Длина, мм', 'От – до, мм']);
  t.createCaption().textContent =
    description(group) + ' · ' + mm(b.length) + ' · ' + kinds[b.kind] + ' ' + mm(b.remainder);
  for (const { first, last } of runs(b, b.cuts.length > 80)) {
    const { part, from } = b.cuts[first];
    const row = addRow(t, [
      range(first + 1, last + 1),
      partName(part),
      size(part.length) + (last > first ? ' × ' + (last - first + 1) : ''),
      size(from) + ' – ' + size(b.cuts[last].to),
    ]);
    row.dataset.cut = part.id;
  }
  return t;
}

export function summary(plan: Plan) {
  const { project: p, score: s, totals: t } = plan;
  const stats = create('div', 'stats');
  const lines = [
    `${modes[p.mode]} · Стандарт ${mm(p.standard)} · Покупка ${p.limit === null ? 'без лимита' : 'до ' + p.limit + ' шт.'}`,
    `Торцовка в начале ${mm(p.start)}, в конце ${mm(p.end)}. Включает торцевой рез. Пропил ${mm(p.kerf)} после каждой детали, включая последнюю.`,
    `Купить ${s.purchases} шт. · Со склада ${t.stockCount} шт. (${mm(s.stockLength)}) · Всего взято ${mm(t.used)}`,
    `Готовые детали ${t.count} шт. · ${mm(t.finished)} · Использовано ${num(t.utilization * 100)}%`,
    `Потери ${mm(s.waste)} · Пропил ${mm(t.kerf)} · Торцовка ${mm(t.trim)} · Короткие отходы ${mm(t.scrap)}`,
    `Остаток ${mm(t.remainder)} · Полезных от ${mm(p.threshold)} — ${s.useful.length} шт., ${mm(t.useful)}`,
  ];
  for (const line of lines) stats.append(create('p', '', line));
  if (p.stock.length) {
    const used = new Map<string, number>();
    for (const b of plan.bars) if (b.stock) used.set(b.stock.id, (used.get(b.stock.id) ?? 0) + 1);
    const stock = table(['Склад', 'Длина, мм', 'Взято, шт.', 'Осталось, шт.']);
    for (const r of p.stock) {
      const n = used.get(r.id) ?? 0;
      addRow(stock, [partName(r), size(r.length), String(n), String(r.quantity - n)]);
    }
    stats.append(stock);
  }
  stats.append(
    create(
      'p',
      '',
      'Координаты от начала заготовки до пропила. Для диапазона резов показаны начало первой и конец последней детали. Все размеры в мм.',
    ),
  );
  return stats;
}
