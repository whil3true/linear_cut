import { LIMIT, isMode, validId, validLabel, type Draft, type Row, type Project } from './project.ts';

export type Issue = {
  field: string;
  code: 'length' | 'quantity' | 'label' | 'id' | 'mode' | 'trim' | 'rows' | 'units' | 'empty';
  message: string;
};
export type Parsed = { ok: true; project: Project } | { ok: false; issues: Issue[] };

// Parse the decimal digits directly. Reject excess precision even for trailing zeroes.
export function lengthOf(raw: string, zero = false): number | undefined {
  if (typeof raw !== 'string' || raw.length > LIMIT.input) return;
  const match = /^(\d+)(?:[.,](\d))?$/.exec(raw.trim());
  if (!match) return;
  const value = Number(match[1]) * 10 + Number(match[2] ?? '0');
  if (Number.isSafeInteger(value) && value <= LIMIT.length && (zero || value > 0)) return value;
}

export function quantityOf(raw: string, zero = false): number | undefined {
  if (typeof raw !== 'string' || raw.length > LIMIT.input || !/^\d+$/.test(raw.trim())) return;
  const value = Number(raw);
  if (Number.isSafeInteger(value) && value <= LIMIT.units && (zero || value > 0)) return value;
}

export function parse(draft: Draft): Parsed {
  const issues: Issue[] = [];
  function length(raw: string, field: string, zero = false) {
    const value = lengthOf(raw, zero);
    if (value === undefined)
      issues.push({
        field,
        code: 'length',
        message: `Введите от ${zero ? '0' : '0,1'} до 1 000 000 мм, максимум один знак после запятой.`,
      });
    return value ?? 0;
  }
  function count(raw: string, field: string, zero = false) {
    const value = quantityOf(raw, zero);
    if (value === undefined)
      issues.push({
        field,
        code: 'quantity',
        message: `Введите целое число от ${zero ? 0 : 1} до 10 000.`,
      });
    return value ?? 0;
  }
  const ids = new Set<string>();
  function rows(list: 'parts' | 'stock'): Row<number>[] {
    const items = draft[list];
    if (items.length > LIMIT.rows) {
      issues.push({ field: list, code: 'rows', message: 'В списке допускается до 500 строк.' });
      return [];
    }
    if (!items.length && list === 'parts')
      issues.push({ field: list, code: 'empty', message: 'Добавьте хотя бы одну деталь.' });
    let units = 0;
    const parsed = items.map(({ id, label, length: size, quantity }) => {
      if (!validId(id) || id[0] !== list[0] || ids.has(id))
        issues.push({ field: list, code: 'id', message: 'Проверьте номера строк.' });
      ids.add(id);
      if (!validLabel(label))
        issues.push({
          field: id + '.label',
          code: 'label',
          message: 'Используйте до 64 символов без переносов и управляющих знаков.',
        });
      const n = count(quantity, id + '.quantity');
      units += n;
      return { id, label: label.trim(), length: length(size, id + '.length'), quantity: n };
    });
    if (units > LIMIT.units)
      issues.push({
        field: list,
        code: 'units',
        message: 'В этом списке больше 10 000 штук. Разделите заказ.',
      });
    return parsed;
  }
  const standard = length(draft.standard, 'standard');
  const kerf = length(draft.kerf, 'kerf', true);
  function trim(side: 'start' | 'end') {
    const t = length(draft[side], side, true);
    if (t && t < kerf)
      issues.push({
        field: side,
        code: 'trim',
        message: 'Задайте 0 или не меньше ширины пропила. Торцовка уже включает рез.',
      });
    return t;
  }
  if (!isMode(draft.mode)) issues.push({ field: 'mode', code: 'mode', message: 'Выберите режим.' });
  const project: Project = {
    model: '1.0',
    version: 1,
    unit: '0.1mm',
    standard,
    kerf,
    start: trim('start'),
    end: trim('end'),
    threshold: length(draft.threshold, 'threshold', true),
    mode: draft.mode,
    limit: draft.limit.trim() === '' ? null : count(draft.limit, 'limit', true),
    parts: rows('parts'),
    stock: rows('stock'),
  };
  return issues.length ? { ok: false, issues } : { ok: true, project };
}
