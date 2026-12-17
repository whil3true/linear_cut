import { resultCopy as copy } from '../i18n/messages.ts';
import { csv } from '../io/csv.ts';
import { locale, rowName, units, words, mm, num } from '../i18n/current.ts';
import type { Plan } from '../solver/verify.ts';
import { button, create, dot, el } from './dom.ts';
import { diagram, groupBars, type Group } from './map.ts';
import { cutSection, sequenceHeading, summary, printReport, limitation } from './report.ts';

const pageSize = 24;

export function resultView() {
  let current: Plan | null = null;
  let groups: Group[] = [];
  let page = 0;
  let interrupted = false;
  let selected = '';
  const panel = el('result');
  const output = el('output');
  const paper = el('paper');
  const details = el<HTMLDetailsElement>('details');
  const pages = panel.querySelector<HTMLElement>('.pages')!;
  const legend = el('legend');

  function highlight() {
    for (const n of panel.querySelectorAll<HTMLElement>('[data-part],[data-cut]')) {
      const active = !!selected && (n.dataset.part ?? n.dataset.cut) === selected;
      n.classList.toggle('active', active);
      if (n.tagName === 'BUTTON') n.ariaPressed = String(active);
    }
    document.querySelector('.part.active')?.classList.remove('active');
    if (selected)
      el(selected + '.length')
        .closest('.part')
        ?.classList.add('active');
  }

  function state(title: string, message = '') {
    current = null;
    selected = '';
    groups = [];
    el('status').textContent = title;
    el('message').textContent = message;
    el('ok').hidden = true;
    output.hidden = true;
    document.querySelector('.part.active')?.classList.remove('active');
    paper.replaceChildren();
    for (const name of ['map', 'legend', 'stats', 'list', 'selection']) el(name).replaceChildren();
  }

  function selectionInfo(name = '', dimensions = '') {
    const area = el('selection');
    if (!name) {
      area.textContent = copy.select;
      return;
    }
    const label = create('span', 'selection-name', name);
    label.title = name;
    area.replaceChildren(label, ' ', create('span', '', dimensions));
  }

  function choose(id: string) {
    if (!current) return;
    selected = selected === id ? '' : id;
    const part = current.project.parts.find((row) => row.id === selected);
    selectionInfo(
      part ? rowName(current.project, part) : '',
      part ? mm(part.length) + ' × ' + units(part.quantity) : '',
    );
    highlight();
  }

  const visible = () => groups.slice(page * pageSize, (page + 1) * pageSize);
  function showList() {
    el('list').replaceChildren();
    if (details.open && current) {
      el('list').append(sequenceHeading(current));
      if (groups.length > pageSize) el('list').append(create('p', 'hint', copy.page));
      const plan = current;
      el('list').append(...visible().map((group) => cutSection(group, plan, () => selected)));
    }
  }
  details.ontoggle = showList;
  function showPage(index: number) {
    if (!current) return;
    page = index;
    el('map').replaceChildren(...visible().map((group) => diagram(group, current!, choose)));
    pages.hidden = groups.length <= pageSize;
    el('page').textContent = `${page + 1} ${copy.of} ${Math.ceil(groups.length / pageSize)}`;
    el<HTMLButtonElement>('prev').disabled = page === 0;
    el<HTMLButtonElement>('next').disabled = (page + 1) * pageSize >= groups.length;
    showList();
    highlight();
  }

  function show(plan: Plan, timedOut = false) {
    const { totals: t, project: p, score: s } = plan;
    state(copy.ready, timedOut ? copy.timeout : '');
    interrupted = timedOut;
    current = plan;
    groups = groupBars(plan.bars);
    output.hidden = false;
    el('ok').hidden = false;
    el('buy').textContent = units(s.purchases);
    selectionInfo();
    el('usage').textContent = num(t.utilization * 100) + '%';
    panel.querySelector<HTMLElement>('.ring')!.style.setProperty('--pct', t.utilization * 100 + '%');
    el('left').textContent = mm(t.remainder);
    el('left').classList.toggle('long', el('left').textContent!.length > 10);
    el('consumed').textContent =
      copy.standard +
      mm(p.standard) +
      (p.stock.length ? ` · ${copy.fromStock} ${units(t.stockCount)} · ${mm(s.stockLength)}` : '');
    for (const r of p.parts) {
      const text = rowName(p, r) + ' · ' + mm(r.length);
      const entry = button('', text + ', ' + units(r.quantity), () => choose(r.id));
      entry.dataset.part = r.id;
      entry.append(dot(r.id), create('span', '', text));
      legend.append(entry);
    }
    const key = (name: string, cls: string) => {
      const item = create('span', 'key');
      item.append(create('span', 'dot ' + cls), create('span', '', name));
      legend.append(item);
    };
    if (t.useful) key(copy.useful, 'rest');
    if (t.scrap) key(copy.scrap, 'scrap');
    if (t.trim) key(copy.trim, 'trim');
    if (t.kerf) key(copy.kerf, 'kerf');
    el('stats').replaceChildren(summary(plan));
    el('assumptions').textContent =
      `${words.modes[p.mode]} · ${copy.kerfRule(mm(p.kerf))} ${limitation}`;
    showPage(0);
  }

  el('next').onclick = () => {
    showPage(page + 1);
    el('map').scrollIntoView();
  };
  el('prev').onclick = () => {
    showPage(page - 1);
    el('map').scrollIntoView();
  };
  el('csv').onclick = () => {
    if (!current) return;
    const url = URL.createObjectURL(
      new Blob([csv(current, interrupted, locale)], { type: 'text/csv;charset=utf-8' }),
    );
    const a = create('a');
    a.href = url;
    a.download = words.brand + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  window.onbeforeprint = () => {
    paper.replaceChildren(
      current ? printReport(current, groups, interrupted) : create('p', '', copy.noPlan),
    );
  };
  window.onafterprint = () => paper.replaceChildren();
  el('print').onclick = () => {
    if (current) window.print();
  };
  return { state, show };
}
