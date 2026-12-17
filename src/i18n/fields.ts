import type { Issue } from '../domain/parse.ts';
import type { Draft } from '../domain/project.ts';
import { locale, mm, size, t, units, words } from './current.ts';
import { lengthOf } from '../domain/parse.ts';

const errors: Record<Issue['code'], string> = {
  length: 'Enter 0.1 to 1,000,000 mm with at most one decimal place.',
  quantity: 'Enter a whole number from 1 to 10,000.',
  label: 'Use up to 64 characters without line breaks or control characters.',
  id: 'Check the row numbers.',
  mode: 'Select a cutting priority.',
  trim: 'Use zero or at least the kerf width. The trim already includes the cut.',
  rows: 'Each list can contain up to 500 rows.',
  units: 'This list exceeds 10,000 pieces. Split the project into smaller batches.',
  empty: 'Add at least one part.',
};

// Keep the parser and the verified project independent of the display language.
export function issueMessage({ code, field, message }: Issue) {
  if (locale === 'ru') return message;
  if (code === 'length' && ['kerf', 'start', 'end', 'threshold'].includes(field))
    return 'Enter 0 to 1,000,000 mm with at most one decimal place.';
  if (code === 'quantity' && field === 'limit') return 'Enter a whole number from 0 to 10,000.';
  return errors[code];
}

export function settings(draft: Draft) {
  const start = size(lengthOf(draft.start, true)!);
  const end = mm(lengthOf(draft.end, true)!);
  const threshold = mm(lengthOf(draft.threshold, true)!);
  const limit = draft.limit
    ? t('Лимит ', 'Limit ') + units(Number(draft.limit))
    : t('Без лимита', 'No limit');
  return [
    t('Торцовка ', 'Trims ') + start + ' / ' + end,
    t('Порог ', 'Threshold ') + threshold,
    limit,
    words.modes[draft.mode],
  ].join(' · ');
}
