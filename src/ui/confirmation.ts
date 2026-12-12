import { el } from './dom.ts';

export function confirmReplacement(example: boolean, replace: () => void, incompatible = false) {
  const dialog = el<HTMLDialogElement>('confirmation');
  const source = el(example ? 'example' : 'reset');
  el('confirm-title').textContent = example ? 'Заменить проект примером?' : 'Очистить проект?';
  el('confirm-description').textContent = example
    ? incompatible
      ? 'Пример заменит введённые данные формы. Сохранённый проект несовместимого формата останется в браузере.'
      : 'Вместо текущей ведомости откроется пример. Изменения в форме будут потеряны, сохранённый проект будет удалён из браузера.'
    : 'Ведомость и параметры будут удалены из этого браузера. Вернуть их после очистки нельзя.';
  const action = el('replace');
  action.textContent = example ? 'Загрузить пример' : 'Очистить проект';
  el('keep').onclick = () => dialog.close();
  action.onclick = () => {
    dialog.close();
    replace();
  };
  dialog.onclose = () => source.focus({ preventScroll: true });
  dialog.showModal();
}
