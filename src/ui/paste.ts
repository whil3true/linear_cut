import { preview, type List } from '../io/import.ts';
import type { Row } from '../domain/project.ts';
import { addRow, table, el, input } from './dom.ts';

export function importer() {
  const dialog = el<HTMLDialogElement>('importer');
  const raw = el<HTMLTextAreaElement>('paste-text');
  const layout = el<HTMLSelectElement>('layout');
  const apply = el<HTMLButtonElement>('apply');
  const error = el('paste-error');
  const review = dialog.querySelector('.review')!;
  el('dismiss').onclick = () => dialog.close();
  dialog.onclose = () => {
    raw.value = '';
    review.replaceChildren();
  };
  return (list: List, existing: Row<string>[], add: (rows: Row<string>[]) => void) => {
    el('import-title').textContent = list === 'parts' ? 'Детали из Excel' : 'Остатки из Excel';
    const read = () =>
      preview(raw.value, list, existing, layout.value === 'first', input('heading').checked);
    const refresh = () => {
      const { rows, errors } = read();
      apply.disabled = !!errors.length;
      error.textContent = raw.value ? errors.slice(0, 3).join(' ') : '';
      review.replaceChildren();
      if (rows.length) {
        const t = table(['Длина, мм', 'Количество', 'Метка']);
        for (const row of rows) addRow(t, [row.length, row.quantity, row.label]);
        review.append(t);
      }
      apply.textContent = rows.length ? 'Добавить строки (' + rows.length + ')' : 'Добавить строки';
    };
    dialog.oninput = refresh;
    apply.onclick = () => {
      const { rows, errors } = read();
      if (errors.length) return;
      dialog.close();
      add(rows);
    };
    layout.value = 'last';
    input('heading').checked = false;
    refresh();
    dialog.showModal();
  };
}
