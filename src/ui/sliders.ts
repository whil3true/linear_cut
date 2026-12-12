import { lengthOf } from '../domain/parse.ts';
import { create, mm } from './dom.ts';

// All bounds are integer tenths until the native range boundary.
export function workingRanges(standard: number, longest: number, kerf: number) {
  const trim = Math.max(kerf, Math.min(5000, Math.ceil(standard / 20)));
  return {
    standard: 120000,
    kerf: Math.min(standard, 100),
    start: trim,
    end: trim,
    threshold: longest,
    stock: standard,
  };
}

export function slider(field: HTMLInputElement, title: string, zero = false) {
  const range = create('input', 'slider');
  range.type = 'range';
  range.id = field.id + '-range';
  range.min = zero ? '0' : '0.1';
  range.step = '0.1';
  range.ariaLabel = 'Настроить — ' + title + ', мм';
  range.setAttribute('aria-controls', field.id);
  let extended = 0;
  let previousBase = -1;
  let previousRaw: string | undefined;
  let moving = false;
  let forwarding = false;
  range.oninput = () => {
    forwarding = true;
    field.value = range.value.replace('.', ',');
    field.dispatchEvent(new Event('input', { bubbles: true }));
    forwarding = false;
  };
  // A manual edit resets a previously extended scale, even while the range has focus.
  field.addEventListener('input', () => {
    moving = forwarding;
  });
  const sync = (base: number, raw = field.value) => {
    if (previousRaw === raw && previousBase === base) return;
    const ticks = lengthOf(raw, zero);
    // Keep an extended scale stable throughout a drag, including keyboard repeats.
    if (!moving || previousBase !== base) extended = ticks ?? 0;
    previousBase = base;
    previousRaw = raw;
    const max = String(Math.max(base, extended, ticks ?? 0) / 10);
    if (range.max !== max) range.max = max;
    const value = ticks === undefined ? range.min : String(ticks / 10);
    if (range.value !== value) range.value = value;
    range.ariaValueText = ticks !== undefined ? mm(ticks) : raw ? 'Проверьте размер' : 'Размер не задан';
  };
  return { range, sync };
}
