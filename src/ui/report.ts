import { reportCopy as copy } from '../i18n/messages.ts';
import { locale, rowName, units, words, mm, num, size } from '../i18n/current.ts';
import { remainderNames } from '../i18n/export.ts';
import type { Plan } from '../solver/verify.ts';
import { addRow, button, create, table } from './dom.ts';
import { description, diagram, type Group } from './map.ts';

export const limitation = copy.limitation;
const kinds = remainderNames(locale);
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
    category(copy.inputs, [
      [copy.standard, mm(p.standard)],
      [copy.kerf, mm(p.kerf)],
      [copy.start, mm(p.start)],
      [copy.end, mm(p.end)],
      [copy.threshold, mm(p.threshold)],
      [copy.limit, p.limit === null ? copy.unlimited : units(p.limit)],
      [copy.priority, words.modes[p.mode]],
    ]),
    category(copy.use, [
      [copy.purchases, units(s.purchases)],
      [copy.stock, units(t.stockCount) + ' · ' + mm(s.stockLength)],
      [copy.total, mm(t.used)],
      [copy.finished, units(t.count)],
      [copy.length, mm(t.finished)],
      [copy.use, usage(plan)],
    ]),
    category(copy.balance, [
      [copy.left, mm(t.remainder)],
      [copy.useful, units(s.useful.length) + ' · ' + mm(t.useful)],
      [copy.waste, mm(s.waste)],
      [copy.sawdust, mm(t.kerf)],
      [copy.trims, mm(t.trim)],
      [copy.scrap, mm(t.scrap)],
    ]),
    create('p', 'note', copy.note),
  );
  if (p.stock.length) {
    const used = new Map<string, number>();
    for (const b of plan.bars) if (b.stock) used.set(b.stock.id, (used.get(b.stock.id) ?? 0) + 1);
    const stock = table([copy.offcut, copy.lengthColumn, copy.used, copy.remaining]);
    stock.className = 'inventory';
    stock.createCaption().textContent = copy.inventory;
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
    create('h3', '', copy.sequence),
    create('p', 'note', copy.coordinates + mm(plan.project.kerf) + copy.perPart),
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
  const t = table([copy.cut, copy.part, copy.lengthColumn, copy.range]);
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
const plural = new Intl.PluralRules(locale);

export function cutSection(group: Group, plan: Plan, selected: () => string) {
  const section = create('details', 'cut-section');
  const summary = create('summary');
  const { source, rest } = barInfo(group, plan);
  const count = group.bar.cuts.length;
  const form = plural.select(count);
  const noun = form === 'one' ? copy.one : form === 'few' ? copy.few : copy.many;
  const label = create('span', '', source);
  label.append(create('span', 'cut-info', num(count) + ' ' + noun + copy.onStock + rest));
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
        row.cells[0].dataset.label = copy.cutNumber;
        for (const cell of row.cells) cell.role = 'cell';
        // Only screen rows need compact labels. The scoped headers name the cells.
        for (const [index, label] of [copy.sizeLabel, copy.rangeLabel].entries()) {
          const cell = row.cells[index + 2];
          cell.className = 'cut-value';
          cell.dataset.label = label;
          const value = create('span', '', cell.textContent);
          value.dataset.unit = '\u00a0' + words.mm;
          cell.replaceChildren(value);
        }
      }
    }
    if (count > pageSize) {
      const pages = Math.ceil(count / pageSize);
      const controls = create('div', 'cut-pages');
      controls.role = 'group';
      controls.ariaLabel = copy.pages + source;
      const range = create('span');
      range.role = 'status';
      range.ariaAtomic = 'true';
      const back = button(words.back, copy.previousPage, () => show(page - 1));
      const next = button(words.next, copy.nextPage, () => show(page + 1));
      const select = create('select');
      select.ariaLabel = copy.page;
      for (let n = 1; n <= pages; n++)
        select.add(new Option(copy.pageNumber + n + ' / ' + pages, String(n)));
      select.onchange = () => show(select.selectedIndex);
      controls.append(range, back, select, next);
      content.append(controls);

      function show(index: number) {
        page = index;
        const start = index * pageSize;
        const end = Math.min(start + pageSize, count);
        select.selectedIndex = index;
        range.textContent = copy.cuts + (start + 1) + '–' + end + copy.of + count;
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
    create('h1', '', copy.title),
    create(
      'p',
      'overview',
      `${copy.newStock} · ${units(plan.score.purchases)}     ${copy.finished} · ${units(plan.totals.count)}     ${copy.utilization} · ${usage(plan)}`,
    ),
    summary(plan),
    create('h3', '', copy.layouts),
    create('p', 'note', copy.instructions),
  );
  for (const group of groups) report.append(diagram(group, plan));
  report.append(sequenceHeading(plan));
  for (const group of groups) report.append(printedCuts(group, plan));
  const end = create('div', 'report-end');
  end.append(
    create('p', 'note', (interrupted ? copy.timeout : '') + copy.verified + limitation + copy.check),
    create('p', 'credit', copy.credit),
  );
  report.append(end);
  return report;
}
