import { LIMIT, validLabel, idSequence, type Row } from '../domain/project.ts';
import { quantityOf, lengthOf } from '../domain/parse.ts';

type Preview = { rows: Row<string>[]; errors: string[] };
export type List = 'parts' | 'stock';

export function preview(
  text: string,
  list: List,
  existing: Row<string>[],
  labelFirst = false,
  skipHeader = false,
  reserved?: Row<string>,
): Preview {
  const rows: Row<string>[] = [];
  const errors: string[] = [];
  if (text.length > LIMIT.paste)
    return { rows, errors: ['Слишком много текста. Вставьте до 100 000 знаков.'] };
  const allocate = idSequence(
    reserved ? [...existing, reserved] : existing,
    list === 'parts' ? 'p' : 's',
  );
  const lines = text.split(/\r\n?|\n/);
  let count = existing.reduce((n, r) => n + (quantityOf(r.quantity) ?? 0), 0);
  for (const [index, line] of lines.entries()) {
    if ((!index && skipHeader) || !line.trim()) continue;
    if (existing.length + rows.length >= LIMIT.rows) {
      errors.push('После добавления будет более 500 строк. Разделите список.');
      break;
    }
    const cells = line.includes('\t') ? line.split('\t') : line.trim().split(/\s+/, 3);
    const [length = '', quantity = '', label = ''] = labelFirst ? [cells[1], cells[2], cells[0]] : cells;
    const error = (msg: string) => errors.push(`Строка ${index + 1}. ${msg}`);
    if (
      (!line.includes('\t') && line.trim().split(/\s+/).length !== 2) ||
      cells.length < (labelFirst ? 3 : 2) ||
      cells.length > 3 ||
      (labelFirst && !line.includes('\t'))
    ) {
      error('Проверьте порядок и число столбцов. Для названий используйте табуляцию.');
    } else if (lengthOf(length) === undefined)
      error('Длина от 0,1 до 1 000 000 мм, до одного знака после запятой.');
    else if (!quantityOf(quantity)) error('Количество от 1 до 10 000, целое.');
    else if (!validLabel(label)) error('Название до 64 знаков без управляющих символов.');
    count += quantityOf(quantity) ?? 0;
    rows.push({
      id: allocate(),
      length: length.trim(),
      quantity: quantity.trim(),
      label: label.trim(),
    });
  }
  if (count > LIMIT.units) errors.push('После добавления будет больше 10 000 штук.');
  if (!rows.length && !errors.length) errors.push('Вставьте строки таблицы.');
  return { rows, errors };
}
