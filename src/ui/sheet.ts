import { addRow, table, el, input } from './dom.ts';

export function sampleSheet(first: boolean, header: boolean) {
  const arrange = ([length, quantity, name]: string[]) =>
    first ? [name, length, quantity] : [length, quantity, name];
  const headings = arrange(['Длина, мм', 'Количество', 'Название']);
  const rows = [
    ['1250,5', '2', 'Стойка'],
    ['700', '1', 'Полка'],
  ].map(arrange);
  const text = (header ? [headings, ...rows] : rows).map((row) => row.join('\t')).join('\n');
  return { headings, rows, text };
}

export function sheetExample() {
  const layout = el<HTMLSelectElement>('layout');
  const header = input('heading');
  const status = el('copy-status');
  const fallback = el<HTMLTextAreaElement>('copy-fallback');
  const button = el('copy-table');
  let revision = 0;
  function show() {
    const current = ++revision;
    const { headings, rows, text } = sampleSheet(layout.value === 'first', header.checked);
    const sample = table(headings);
    rows.forEach((row) => addRow(sample, row));
    el('sample-table').replaceChildren(sample);
    status.textContent = '';
    fallback.hidden = true;
    button.textContent = header.checked
      ? 'Скопировать пример с заголовком'
      : 'Скопировать пример без заголовка';
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
        if (current === revision) status.textContent = 'Скопировано. Вставьте в поле ниже.';
      } catch {
        if (current !== revision) return;
        status.textContent = 'Скопируйте выделенный текст через меню или Ctrl/⌘ + C.';
        fallback.hidden = false;
        fallback.value = text;
        fallback.focus();
        fallback.select();
      }
    };
  }
  layout.onchange = header.onchange = show;
  return show;
}
