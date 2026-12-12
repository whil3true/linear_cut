import { LIMIT } from '../domain/project.ts';
import { el } from './dom.ts';
import { pasteHint } from './fieldHint.ts';

type TextField = HTMLInputElement | HTMLTextAreaElement;
let pending = 0;

export function cancelPaste() {
  pending++;
}

// One template for fixed fields, dynamic rows and the TSV dialog. Never read on focus.
export function pasteButton(field: TextField, title: string, oversized?: () => void) {
  const template = el<HTMLTemplateElement>('paste-template');
  const button = template.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
  button.ariaLabel = button.title = 'Вставить из буфера обмена — ' + title;
  button.onclick = async () => {
    cancelPaste();
    button.focus({ preventScroll: true });
    const request = pending;
    const valid = () => request === pending && button.isConnected && document.activeElement === button;
    const hint = (text: string) => {
      field.focus();
      field.select();
      pasteHint(field, text);
    };
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      if (valid()) hint('Нет доступа к буферу. Вставьте вручную через меню поля или Ctrl/⌘ + V.');
      return;
    }
    if (!valid()) return;
    if (text.length > LIMIT.paste) {
      if (oversized) oversized();
      else hint('Слишком много текста. Скопируйте одно значение.');
      return;
    }
    if (field instanceof HTMLInputElement) {
      // A single cell copied from a spreadsheet can end with a line break.
      text = text.replace(/\r?\n$/, '');
      if (/[\r\n\t]/.test(text))
        return hint('Скопируйте одну ячейку. Для таблицы выберите «Вставить из Excel».');
    }
    if (!text) return hint('В буфере нет текста.');
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.focus();
  };
  return button;
}

document.addEventListener('input', cancelPaste, true);
