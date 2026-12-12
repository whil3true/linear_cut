import {
  defaults,
  isMode,
  LIMIT,
  modes,
  nextId,
  type Draft,
  type Project,
  type Row,
} from '../domain/project.ts';
import { parse, lengthOf, quantityOf, type Issue } from '../domain/parse.ts';
import type { List } from '../io/import.ts';
import { tooLong } from '../solver/solve.ts';
import { el, input, create, button, colour, dot, mm } from './dom.ts';
import { dimension } from './material.ts';
import { cancelPaste, pasteButton } from './clipboard.ts';
import { refreshHint, setError } from './fieldHint.ts';
import { importer } from './paste.ts';

const fields = ['standard', 'kerf', 'start', 'end', 'threshold', 'limit'] as const;
const lists = ['parts', 'stock'] as const;
type Line = Row<string>;

// WebKit can focus a deferred row but leave its outer scroller in place.
// Check after layout and don't move the page if focus has already moved on.
function focusField(field: HTMLElement) {
  field.focus();
  const list = field.closest('.long-list');
  requestAnimationFrame(() => {
    if (document.activeElement !== field) return;
    const { top, bottom } = field.getBoundingClientRect();
    const bounds = list?.getBoundingClientRect();
    const viewport = window.visualViewport;
    const edge = viewport?.offsetTop ?? 0;
    if (
      top < Math.max(edge, bounds?.top ?? 0) ||
      bottom > Math.min(edge + (viewport?.height ?? innerHeight), bounds?.bottom ?? innerHeight)
    )
      field.scrollIntoView({ block: 'center' });
  });
}

export function editor(changed: (draft: Draft) => void) {
  let draft = defaults();
  const paste = importer();
  const advanced = el<HTMLDetailsElement>('advanced');
  const warehouse = el<HTMLDetailsElement>('warehouse');
  const select = el<HTMLSelectElement>('mode');
  const names = { stock: false, parts: false };
  const removed: Partial<Record<List, { row: Line; index: number }>> = {};
  const touched = new Set<string>();
  let errors = new Set<string>();
  let frame = 0;
  let redraw = false;
  const widths = new WeakMap<HTMLElement, number>();
  const customSettings = () =>
    draft.mode !== 'economy' ||
    draft.start !== '0' ||
    draft.end !== '0' ||
    draft.threshold !== '200' ||
    draft.limit !== '';

  function validate(submit = false): Project | null {
    cancelAnimationFrame(frame);
    frame = 0;
    if (redraw) dimension();
    redraw = false;
    if (submit) {
      for (const list of lists) for (const row of draft[list]) touched.add(row.id);
    }
    const parsed = parse(draft);
    const issues: Issue[] = parsed.ok
      ? tooLong(parsed.project).map((id) => ({
          field: id + '.length',
          code: 'length',
          message: 'Не помещается с учётом пропила и торцовок. Проверьте длину или склад.',
        }))
      : parsed.issues.filter(({ field, code }) => {
          if (code === 'empty') return submit;
          if (!field.endsWith('.length')) return true;
          return !!input(field).value || touched.has(field.split('.')[0]);
        });
    const invalid = new Set(issues.map((issue) => issue.field));
    function update(id: string, message: string) {
      if (id === 'parts' || id === 'stock') {
        const note = el(id + '-error');
        if (note.textContent !== message) note.textContent = message;
      } else {
        const field = document.getElementById(id);
        if (field) setError(field, message);
      }
    }
    for (const id of errors) if (!invalid.has(id)) update(id, '');
    errors = invalid;
    for (const { field, message } of issues) update(field, message);
    if (submit && issues.length) {
      // The parser visits parts before stock and quantities before lengths.
      // Follow the editor's visual and keyboard order instead.
      const id = el('editor').querySelector('[aria-invalid="true"]')?.id ?? issues[0].field;
      if (['start', 'end', 'threshold', 'limit', 'mode'].includes(id)) advanced.open = true;
      if (id === 'stock' || /^s\d/.test(id)) warehouse.open = true;
      if (id.endsWith('.label')) {
        const list = id.startsWith('s') ? 'stock' : 'parts';
        toggleNames(list, true);
      }
      el('feedback').textContent = 'Проверьте выделенные поля.';
      if (id === 'parts' || id === 'stock') {
        const add = el<HTMLButtonElement>(id + '-add');
        if (add.disabled) focusField(input(draft[id][0].id + '.quantity'));
        else add.focus();
      } else focusField(el(id));
    }
    const length = lengthOf(draft.standard);
    const stockLengths = draft.stock
      .filter((s) => quantityOf(s.quantity))
      .map((s) => lengthOf(s.length) ?? 0);
    const stockScale = Math.max(length ?? 0, ...stockLengths);
    const reference = Math.max(quantityOf(draft.limit, true) === 0 ? 0 : (length ?? 0), ...stockLengths);
    el('reference').textContent =
      draft.stock.length > 0
        ? 'Общая шкала деталей — ' + (reference ? mm(reference) : 'нет материала')
        : '';
    for (const list of lists) {
      for (const row of draft[list]) {
        const n = lengthOf(row.length);
        const scale = list === 'parts' ? reference : stockScale;
        const meter = el(row.id + '-meter');
        const width =
          n && scale && n <= scale && !invalid.has(row.id + '.length') ? (n / scale) * 100 : 0;
        if (widths.get(meter) !== width) {
          meter.style.width = width + '%';
          widths.set(meter, width);
        }
      }
    }
    const stockCount = draft.stock.reduce((sum, s) => sum + (quantityOf(s.quantity) ?? 0), 0);
    el('available').textContent = issues.some((i) => /^s\d|^stock$/.test(i.field))
      ? 'Есть ошибка'
      : draft.stock.length
        ? stockCount + ' шт.'
        : '';
    const extra = ['start', 'end', 'threshold', 'limit'];
    const extraErrors = issues.filter((i) => extra.includes(i.field));
    el('settings-warning').hidden = !extraErrors.length;
    // A trim below the kerf is still a valid number. Keep its summary's natural
    // height under the warning, but never render malformed input in the summary.
    el('settings-values').textContent = extraErrors.some((i) => i.code !== 'trim')
      ? ''
      : customSettings()
        ? `Торцовка ${draft.start} / ${draft.end} мм · Порог ${draft.threshold} мм · ${draft.limit ? 'Лимит ' + draft.limit + ' шт.' : 'Без лимита'} · ${modes[draft.mode]}`
        : 'Без торцовки · Порог 200 мм · Без лимита';
    el('priority').textContent =
      'В первую очередь сокращаем закупку. Затем ' +
      (draft.mode === 'economy'
        ? 'уменьшаем потери, расход склада и отдаём приоритет длинным остаткам.'
        : 'бережём склад, отдаём приоритет длинным остаткам и уменьшаем потери.');
    refreshHint(submit);
    return parsed.ok ? parsed.project : null;
  }

  function edit() {
    el('feedback').textContent = '';
    changed(draft);
    scheduleValidation();
  }

  function scheduleValidation() {
    if (!frame) frame = requestAnimationFrame(() => validate());
  }

  function toggleNames(list: List, visible: boolean) {
    names[list] = visible;
    input(list + '-names').checked = visible;
    el(list).classList.toggle('names', visible);
  }

  function render(list: List) {
    const parts = list === 'parts';
    const noun = parts ? 'детали' : 'остатка';
    const container = el(list);
    const fragment = document.createDocumentFragment();
    const rows = draft[list];
    for (const [index, row] of rows.entries()) {
      const root = create('div', 'part');
      const position = noun + ' ' + (index + 1);
      const field = (key: 'length' | 'quantity' | 'label', title: string) => {
        const node = create('input');
        node.id = row.id + '.' + key;
        node.value = row[key];
        node.ariaLabel = title + ' ' + position;
        node.inputMode = key === 'length' ? 'decimal' : key === 'quantity' ? 'numeric' : 'text';
        node.setAttribute('aria-describedby', node.id + '-error');
        node.oninput = () => {
          if (key === 'length') touched.add(row.id);
          row[key] = node.value;
          edit();
        };
        return node;
      };
      const length = field('length', 'Длина');
      const unit = create('div', 'unit control');
      length.placeholder = 'Длина';
      unit.append(length, create('span', 'suffix', 'мм'), pasteButton(length, length.ariaLabel!));
      const qty = create('div', 'qty control');
      const count = field('quantity', 'Количество');
      function step(delta: number) {
        const n = quantityOf(row.quantity);
        if (n === undefined) {
          count.select();
          return;
        }
        if (n + delta < 1 || n + delta > LIMIT.units) return;
        count.value = String(n + delta);
        count.dispatchEvent(new Event('input', { bubbles: true }));
      }
      qty.append(
        button('−', 'Уменьшить количество ' + position, () => step(-1)),
        count,
        button('+', 'Увеличить количество ' + position, () => step(1)),
        pasteButton(count, count.ariaLabel!),
      );
      const remove = button(
        '×',
        'Удалить ' + (parts ? 'деталь ' : 'остаток ') + (index + 1),
        () => {
          removed[list] = { row, index };
          rows.splice(index, 1);
          render(list);
          edit();
          const focus = rows[index] ?? rows[index - 1];
          focusField(el(focus ? focus.id + '.length' : list + '-add'));
        },
        'remove',
      );
      const track = create('div', 'preview');
      const meter = create('b');
      meter.id = row.id + '-meter';
      meter.style.backgroundColor = colour(row.id);
      const bar = create('span', 'meter');
      bar.append(meter);
      track.append(bar);
      const label = field('label', 'Название');
      const name = create('div', 'label control');
      name.append(label, pasteButton(label, label.ariaLabel!));
      label.placeholder = 'Название (по желанию)';
      const heading = create('div', 'row-title');
      heading.append(
        dot(row.id),
        create('strong', '', (parts ? 'Деталь №' : 'Остаток №') + (index + 1)),
      );
      root.append(
        heading,
        create('span', 'quantity-title', 'Количество'),
        unit,
        qty,
        remove,
        track,
        name,
      );
      for (const node of [length, count, label]) {
        const note = create('small', 'error');
        note.id = node.id + '-error';
        note.hidden = true;
        root.append(note);
      }
      fragment.append(root);
    }
    container.replaceChildren(fragment);
    container.classList.toggle('long-list', rows.length > 8);
    el(list + '-skip').hidden = rows.length <= 8;
    el(list + '-undo').hidden = !removed[list] || rows.length >= LIMIT.rows;
    el<HTMLButtonElement>(list + '-add').disabled = rows.length >= LIMIT.rows;
    toggleNames(list, names[list]);
  }
  for (const list of lists) {
    const prefix = list === 'parts' ? 'p' : 's';
    input(list + '-names').onchange = () => toggleNames(list, input(list + '-names').checked);
    el(list + '-add').onclick = () => {
      const rows = draft[list];
      if (rows.length >= LIMIT.rows) return;
      const reserved = removed[list]?.row;
      const id = nextId(reserved ? [...rows, reserved] : rows, prefix);
      touched.delete(id);
      rows.push({ id, length: '', quantity: '1', label: '' });
      render(list);
      edit();
      focusField(input(id + '.length'));
    };
    el(list + '-undo').onclick = () => {
      const last = removed[list];
      const rows = draft[list];
      if (!last || rows.length >= LIMIT.rows) return;
      rows.splice(last.index, 0, last.row);
      delete removed[list];
      render(list);
      edit();
      focusField(input(last.row.id + '.length'));
    };
    el(list + '-paste').onclick = () => {
      const current = draft[list];
      const first = current[0];
      // A single unused starter row should not count against the import limits.
      const existing =
        list === 'parts' &&
        current.length === 1 &&
        first.length === '' &&
        first.quantity === '1' &&
        first.label === ''
          ? []
          : current;
      paste(
        list,
        existing,
        (rows) => {
          draft[list] = existing.concat(rows);
          if (rows.some((r) => r.label)) names[list] = true;
          render(list);
          edit();
          focusField(input(rows[0].id + '.length'));
        },
        removed[list]?.row,
      );
    };
  }
  for (const field of fields) {
    const node = input(field);
    const title = node.labels![0].textContent!.trim();
    node.parentElement!.append(pasteButton(node, title));
    node.oninput = () => {
      draft[field] = node.value;
      if (field !== 'threshold' && field !== 'limit') redraw = true;
      edit();
    };
  }
  select.onchange = () => {
    if (isMode(select.value)) draft.mode = select.value;
    edit();
  };
  return {
    load(data: Draft) {
      cancelPaste();
      touched.clear();
      draft = data;
      for (const f of fields) input(f).value = draft[f];
      select.value = draft.mode;
      for (const list of lists) {
        delete removed[list];
        names[list] = draft[list].some((row) => row.label.length > 0);
        render(list);
      }
      warehouse.open = !!draft.stock.length;
      advanced.open = false;
      redraw = true;
      validate();
      advanced.open = customSettings();
    },
    validate,
  };
}
