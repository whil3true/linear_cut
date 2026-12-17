import { modes } from '../domain/project.ts';
import { kinds, rowName } from '../io/labels.ts';
import type { Plan } from '../solver/verify.ts';
import { addRow, button, create, mm, num, size, table } from './dom.ts';
import { description, diagram, type Group } from './map.ts';

export const limitation = 'Минимальное количество новых заготовок не гарантируется.';
const units = (n: number) => num(n) + ' шт.';
const usage = (plan: Plan) => num(plan.totals.utilization * 100) + '%';

function category(title: string, facts: [string, string][]) {
  const section = create('section');
  const list = create('dl');
  for (const [label, value] of facts) {
    const pair = create('div');
    pair.append(create('dt', '', label), create('dd', '', value));
    list.append(pair);
  }
  section.append(create('h3', '', title), list);
  return section;
}

// Use the verifier's totals throughout. Short scrap is both a remainder and a loss.
export function summary(plan: Plan) {
  const { project: p, score: s, totals: t } = plan;
  const stats = create('div', 'stats');
  stats.append(
    category('Исходные параметры', [
      ['Стандартная заготовка', mm(p.standard)],
      ['Ширина пропила', mm(p.kerf)],
      ['Торцовка в начале', mm(p.start)],
      ['Торцовка в конце', mm(p.end)],
      ['Порог полезного остатка', mm(p.threshold)],
      ['Лимит новых заготовок', p.limit === null ? 'Без ограничения' : units(p.limit)],
      ['Приоритет раскроя', modes[p.mode]],
    ]),
    category('Использование материала', [
      ['Необходимо новых заготовок', units(s.purchases)],
      ['Использовано складских остатков', units(t.stockCount) + ' · ' + mm(s.stockLength)],
      ['Всего исходного материала', mm(t.used)],
      ['Готовые детали', units(t.count)],
      ['Суммарная длина деталей', mm(t.finished)],
      ['Использование материала', usage(plan)],
    ]),
    category('Остатки и потери', [
      ['Общий остаток', mm(t.remainder)],
      ['Полезные остатки', units(s.useful.length) + ' · ' + mm(t.useful)],
      ['Общие потери', mm(s.waste)],
      ['Потери на пропил', mm(t.kerf)],
      ['Потери на торцовку', mm(t.trim)],
      ['Короткие отходы', mm(t.scrap)],
    ]),
    create(
      'p',
      'note',
      'Короткие отходы входят и в общий остаток, и в потери. Торцовка уже включает торцевой рез.',
    ),
  );
  if (p.stock.length) {
    const used = new Map<string, number>();
    for (const b of plan.bars) if (b.stock) used.set(b.stock.id, (used.get(b.stock.id) ?? 0) + 1);
    const stock = table(['Остаток на складе', 'Длина, мм', 'Взято, шт.', 'Осталось, шт.']);
    stock.className = 'inventory';
    stock.createCaption().textContent = 'Складские остатки до и после раскроя';
    for (const r of p.stock) {
      const n = used.get(r.id) ?? 0;
      addRow(stock, [rowName(p, r), size(r.length), String(n), String(r.quantity - n)]);
    }
    stats.append(stock);
  }
  return stats;
}

export function sequenceHeading(plan: Plan) {
  const heading = create('div', 'sequence-heading');
  heading.append(
    create('h3', '', 'Последовательность раскроя'),
    create(
      'p',
      'note',
      'Координаты от начала заготовки до пропила. Пропил ' +
        mm(plan.project.kerf) +
        ' после каждой детали, включая последнюю.',
    ),
  );
  return heading;
}

function barInfo(group: Group, plan: Plan) {
  const { bar } = group;
  const source = description(group, plan.project) + ' · ' + mm(bar.length);
  const rest = bar.kind === 'none' ? kinds.none : kinds[bar.kind] + ' ' + mm(bar.remainder);
  return { source, rest };
}

function cutTable(title: string) {
  const t = table(['Рез', 'Деталь', 'Длина, мм', 'Начало – конец, мм']);
  t.className = 'sequence';
  const columns = create('colgroup');
  for (let i = 0; i < 4; i++) columns.append(create('col'));
  t.prepend(columns);
  t.setAttribute('aria-label', title);
  return t;
}

function fillCuts(
  t: HTMLTableElement,
  { bar }: Group,
  plan: Plan,
  start: number,
  end: number,
  selected = '',
) {
  t.tBodies[0].replaceChildren();
  for (let i = start; i < end; i++) {
    const { part, from, to } = bar.cuts[i];
    const row = addRow(t, [
      String(i + 1),
      rowName(plan.project, part),
      size(part.length),
      size(from) + ' – ' + size(to),
    ]);
    row.dataset.cut = part.id;
    if (part.id === selected) row.classList.add('active');
  }
}

const pageSize = 50;
const plural = new Intl.PluralRules('ru');

export function cutSection(group: Group, plan: Plan, selected: () => string) {
  const section = create('details', 'cut-section');
  const summary = create('summary');
  const { source, rest } = barInfo(group, plan);
  const count = group.bar.cuts.length;
  const form = plural.select(count);
  const noun = form === 'one' ? 'деталь' : form === 'few' ? 'детали' : 'деталей';
  const label = create('span', '', source);
  label.append(create('span', 'cut-info', num(count) + ' ' + noun + ' на заготовку · ' + rest));
  summary.append(label);
  const content = create('div');
  section.append(summary, content);

  // Retain just the page number on collapse. A new plan gets new sections.
  let page = 0;
  section.ontoggle = () => {
    content.replaceChildren();
    if (!section.open || !section.isConnected) return;
    const t = cutTable(source + ' · ' + rest);
    // Some accessibility trees drop native table roles when CSS lays out rows as cards.
    t.role = 'table';
    t.tHead!.role = t.tBodies[0].role = 'rowgroup';
    t.tHead!.rows[0].role = 'row';
    for (const header of t.tHead!.rows[0].cells) header.role = 'columnheader';
    function showCuts(start: number, end: number) {
      fillCuts(t, group, plan, start, end, selected());
      for (const row of t.tBodies[0].rows) {
        row.role = 'row';
        for (const cell of row.cells) cell.role = 'cell';
        // Only screen rows need compact labels. The scoped headers name the cells.
        for (const [index, label] of ['Длина:', 'Начало — конец:'].entries()) {
          const cell = row.cells[index + 2];
          cell.className = 'cut-value';
          cell.dataset.label = label;
          cell.replaceChildren(create('span', '', cell.textContent));
        }
      }
    }
    if (count > pageSize) {
      const pages = Math.ceil(count / pageSize);
      const controls = create('div', 'cut-pages');
      controls.role = 'group';
      controls.ariaLabel = 'Страницы резов · ' + source;
      const range = create('span');
      range.role = 'status';
      range.ariaAtomic = 'true';
      const back = button('Назад', 'Назад на одну страницу', () => show(page - 1));
      const next = button('Далее', 'Далее на одну страницу', () => show(page + 1));
      const select = create('select');
      select.ariaLabel = 'Страница резов';
      for (let n = 1; n <= pages; n++) select.add(new Option('Стр. ' + n + ' / ' + pages, String(n)));
      select.onchange = () => show(select.selectedIndex);
      controls.append(range, back, select, next);
      content.append(controls);

      function show(index: number) {
        page = index;
        const start = index * pageSize;
        const end = Math.min(start + pageSize, count);
        select.selectedIndex = index;
        range.textContent = 'Резы ' + (start + 1) + '–' + end + ' из ' + count;
        const focus = document.activeElement;
        back.disabled = index === 0;
        next.disabled = index === pages - 1;
        if ((focus === back && back.disabled) || (focus === next && next.disabled))
          select.focus({ preventScroll: true });
        showCuts(start, end);
      }
      show(page);
    } else showCuts(0, count);
    content.append(t);
  };
  return section;
}

function printedCuts(group: Group, plan: Plan) {
  const { source, rest } = barInfo(group, plan);
  const title = source + ' · ' + rest;
  const t = cutTable(title);
  // Keep the bar reference with the column names on continued pages.
  const heading = create('th', 'sequence-title', title);
  heading.colSpan = 4;
  heading.scope = 'colgroup';
  t.tHead!.insertRow(0).append(heading);
  fillCuts(t, group, plan, 0, group.bar.cuts.length);
  return t;
}

export function printReport(plan: Plan, groups: Group[], interrupted: boolean) {
  const report = document.createDocumentFragment();
  report.append(
    create('h1', '', 'Карта раскроя материала'),
    create(
      'p',
      'overview',
      `Новые заготовки · ${units(plan.score.purchases)}     Готовые детали · ${units(plan.totals.count)}     Использование · ${usage(plan)}`,
    ),
    summary(plan),
    create('h3', '', 'Карты раскроя заготовок'),
    create(
      'p',
      'note',
      'Номера и длины деталей в мм. Узкие участки расшифрованы в таблицах. Штриховка по краям обозначает торцовку, перед правым торцом — короткий отход.',
    ),
  );
  for (const group of groups) report.append(diagram(group, plan));
  report.append(sequenceHeading(plan));
  for (const group of groups) report.append(printedCuts(group, plan));
  const end = create('div', 'report-end');
  end.append(
    create(
      'p',
      'note',
      (interrupted ? 'Поиск остановлен по времени. ' : '') +
        'Показан лучший из проверенных вариантов. ' +
        limitation +
        ' Перед работой сверьте карту с материалом и параметрами оборудования.',
    ),
    create('p', 'credit', 'Рассчитано в Liner Cut'),
  );
  report.append(end);
  return report;
}
