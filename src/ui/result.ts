import { csv } from '../io/csv.ts';
import { modes } from '../domain/project.ts';
import type { Plan } from '../solver/verify.ts';
import { button, create, dot, el, mm, num } from './dom.ts';
import { cutList, diagram, groupBars, partName, summary, type Group } from './map.ts';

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

  function choose(id: string) {
    if (!current) return;
    selected = selected === id ? '' : id;
    const part = current.project.parts.find((row) => row.id === selected);
    el('selection').textContent = part
      ? `${partName(part)} · ${mm(part.length)} × ${part.quantity} шт.`
      : '';
    highlight();
  }

  const visible = () => groups.slice(page * pageSize, (page + 1) * pageSize);
  function showList() {
    el('list').replaceChildren();
    if (details.open && current) {
      if (groups.length > pageSize)
        el('list').append(
          create('p', 'hint', 'Резы текущей страницы. Печать и CSV включают весь расчёт.'),
        );
      el('list').append(...visible().map(cutList));
      highlight();
    }
  }
  details.ontoggle = showList;
  function showPage(index: number) {
    if (!current) return;
    page = index;
    el('map').replaceChildren(...visible().map((group) => diagram(group, current!, choose)));
    pages.hidden = groups.length <= pageSize;
    el('page').textContent = `${page + 1} из ${Math.ceil(groups.length / pageSize)}`;
    el<HTMLButtonElement>('prev').disabled = page === 0;
    el<HTMLButtonElement>('next').disabled = (page + 1) * pageSize >= groups.length;
    showList();
    highlight();
  }

  function show(plan: Plan, timedOut = false) {
    const { totals: t, project: p, score: s } = plan;
    state(
      'Ваш раскрой готов',
      timedOut ? 'Время поиска истекло. Показан лучший из полностью проверенных вариантов.' : '',
    );
    interrupted = timedOut;
    current = plan;
    groups = groupBars(plan.bars);
    output.hidden = false;
    el('ok').hidden = false;
    el('buy').textContent = num(s.purchases) + ' шт.';
    el('standard-length').textContent = 'по ' + mm(p.standard);
    el('usage').textContent = num(t.utilization * 100) + '%';
    panel.querySelector<HTMLElement>('.ring')!.style.setProperty('--pct', t.utilization * 100 + '%');
    el('left').textContent = mm(t.remainder);
    el('left').classList.toggle('long', el('left').textContent!.length > 10);
    el('consumed').textContent = p.stock.length
      ? `Со склада ${t.stockCount} шт. · ${mm(s.stockLength)}`
      : '';
    for (const r of p.parts) {
      const duplicate = p.parts.some((o) => o.id !== r.id && o.length === r.length);
      const text = (r.label || duplicate ? partName(r) + ' · ' : '') + mm(r.length);
      const entry = button('', text + ', ' + r.quantity + ' шт.', () => choose(r.id));
      entry.dataset.part = r.id;
      entry.append(dot(r.id), create('span', '', text));
      legend.append(entry);
    }
    const key = (name: string, cls: string) => {
      const item = create('span', 'key');
      item.append(create('span', 'dot ' + cls), create('span', '', name));
      legend.append(item);
    };
    if (t.useful) key('Полезный остаток', 'rest');
    if (t.scrap) key('Короткий отход', 'scrap');
    if (t.trim) key('Торцовка', 'trim');
    if (t.kerf) key('Пропил', 'kerf');
    el('stats').replaceChildren(summary(plan));
    el('assumptions').textContent =
      `${modes[p.mode]} · По ${mm(p.kerf)} на каждую деталь, включая последнюю. Лучший из проверенных вариантов. Минимум покупки не гарантирован.`;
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
      new Blob([csv(current, interrupted)], { type: 'text/csv;charset=utf-8' }),
    );
    const a = create('a');
    a.href = url;
    a.download = 'liner-cut.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  window.onbeforeprint = () => {
    paper.replaceChildren(create('h1', '', 'Liner Cut · Карта раскроя'));
    if (!current) {
      paper.append(create('p', '', 'Нет актуальной карты. Выполните расчёт перед печатью.'));
      return;
    }
    paper.append(
      create(
        'p',
        '',
        interrupted
          ? 'Поиск остановлен по времени. Карта проверена.'
          : 'Проверенный вариант. Минимум покупки не гарантирован.',
      ),
      summary(current),
    );
    const fragment = document.createDocumentFragment();
    for (const group of groups) fragment.append(diagram(group, current), cutList(group));
    paper.append(fragment);
  };
  window.onafterprint = () => paper.replaceChildren();
  el('print').onclick = () => {
    if (current) window.print();
  };
  return { state, show };
}
