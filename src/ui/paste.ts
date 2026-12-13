import { refreshHint, setError } from './fieldHint.ts';
import { sheetExample } from './sheet.ts';
import { cancelPaste, pasteButton } from './clipboard.ts';
import { preview, type List } from '../io/import.ts';
import { LIMIT, type Row } from '../domain/project.ts';
import { addRow, table, el, input } from './dom.ts';

export function importer() {
  const showExample = sheetExample();
  const dialog = el<HTMLDialogElement>('importer');
  const raw = el<HTMLTextAreaElement>('paste-text');
  const layout = el<HTMLSelectElement>('layout');
  const apply = el<HTMLButtonElement>('apply');
  const review = dialog.querySelector('.review')!;
  let frame = 0;
  function oversized() {
    cancelAnimationFrame(frame);
    frame = 0;
    raw.focus();
    setError(raw, 'Слишком много текста. Вставьте до 100 000 знаков.');
    refreshHint(true);
    apply.disabled = true;
    review.replaceChildren();
  }
  raw.after(pasteButton(raw, 'Таблица', oversized));
  raw.onpaste = (event) => {
    const text = event.clipboardData?.getData('text/plain');
    if (text && raw.value.length - raw.selectionEnd + raw.selectionStart + text.length > LIMIT.paste) {
      event.preventDefault();
      oversized();
    }
  };
  el('dismiss').onclick = () => dialog.close();
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    raw.value = '';
    setError(raw, '');
    el('import-status').textContent = '';
    review.replaceChildren();
  }
  dialog.onclose = () => {
    // close is queued and may belong to a previous session.
    if (!dialog.open) reset();
  };
  return (
    list: List,
    existing: Row<string>[],
    add: (rows: Row<string>[]) => void,
    reserved?: Row<string>,
  ) => {
    cancelPaste();
    reset();
    el('import-title').textContent = list === 'parts' ? 'Детали из Excel' : 'Остатки из Excel';
    const read = () =>
      preview(raw.value, list, existing, layout.value === 'first', input('heading').checked, reserved);
    const refresh = () => {
      const { rows, errors } = read();
      apply.disabled = !!errors.length;
      setError(raw, raw.value ? errors.slice(0, 3).join(' ') : '', errors[0]);
      refreshHint();
      review.replaceChildren();
      if (rows.length) {
        const t = table(['Длина, мм', 'Количество', 'Название']);
        for (const row of rows) addRow(t, [row.length, row.quantity, row.label]);
        review.append(t);
      }
      apply.textContent = rows.length ? 'Добавить строки (' + rows.length + ')' : 'Добавить строки';
    };
    // Some browsers fire hundreds of input events for one multiline paste.
    // Invalidate confirmation immediately and rebuild at most once per frame.
    dialog.oninput = () => {
      if (frame) return;
      apply.disabled = true;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (dialog.open) refresh();
      });
    };
    apply.onclick = () => {
      const { rows, errors } = read();
      if (errors.length) return;
      dialog.close();
      add(rows);
    };
    layout.value = 'last';
    input('heading').checked = false;
    showExample();
    refresh();
    el(list + '-paste').focus({ preventScroll: true });
    dialog.showModal();
  };
}
