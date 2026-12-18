import { csvFormat } from '../i18n/export.ts';
import type { Locale } from '../i18n/shared.ts';
import type { Plan } from '../solver/verify.ts';
import { rowNumber } from './labels.ts';

const mm = (value: number) => value / 10;
export function csv(plan: Plan, interrupted = false, locale: Locale = 'ru') {
  const format = csvFormat(locale);
  function cell(value: string | number) {
    if (typeof value === 'number') return String(value).replace('.', format.decimal);
    // Excel can still evaluate a quoted formula. Prefix suspicious user text with an apostrophe.
    const safe = /^[\s\p{Cf}]*[=+\-@＝＋－＠]/u.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }

  const p = plan.project;
  const lines = [format.columns.join(format.separator)];
  for (const b of plan.bars) {
    b.cuts.forEach(({ part, from, to }, i) => {
      lines.push(
        [
          b.number,
          b.stock ? format.stock : format.fresh,
          b.stock ? rowNumber(p, b.stock) : '',
          b.stock?.label ?? '',
          mm(b.length),
          i + 1,
          rowNumber(p, part),
          part.label,
          mm(part.length),
          mm(from),
          mm(to),
          mm(p.kerf),
          mm(p.start),
          mm(p.end),
          mm(b.remainder),
          format.kinds[b.kind],
          mm(p.threshold),
          mm(p.standard),
          p.limit ?? '',
          format.modes[p.mode],
          p.model,
          interrupted ? format.stopped : format.search,
        ]
          .map(cell)
          .join(format.separator),
      );
    });
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
