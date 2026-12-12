export const LIMIT = {
  length: 10_000_000, // tenths of a millimetre
  rows: 500,
  units: 10_000,
  label: 64,
  input: 32,
  paste: 100_000,
} as const;

export const modes = {
  economy: 'Экономия материала',
  preserve: 'Сохранение остатков',
} as const;
export type Mode = keyof typeof modes;
export type Row<T> = { id: string; label: string; length: T; quantity: T };
interface Fields<T> {
  standard: T;
  kerf: T;
  start: T;
  end: T;
  threshold: T;
  mode: Mode;
  parts: Row<T>[];
  stock: Row<T>[];
}
export type Draft = Fields<string> & { limit: string };
export type Project = Fields<number> & {
  model: '1.0';
  version: 1;
  unit: '0.1mm';
  limit: number | null;
};

export function defaults(): Draft {
  return {
    standard: '6000',
    kerf: '3',
    start: '0',
    end: '0',
    threshold: '200',
    limit: '',
    mode: 'economy',
    parts: [],
    stock: [],
  };
}

export function emptyForm(): Draft {
  return { ...defaults(), parts: [{ id: 'p1', length: '', quantity: '1', label: '' }] };
}

export function demo(): Draft {
  return {
    ...defaults(),
    parts: ['2500', '1500', '1200'].map((length, i) => ({
      id: 'p' + (i + 1),
      length,
      quantity: '2',
      label: '',
    })),
  };
}

export function isMode(mode: unknown): mode is Mode {
  return mode === 'economy' || mode === 'preserve';
}
export const validId = (id: string) => /^[ps][1-9]\d{0,8}$/.test(id);
export const validLabel = (label: string) =>
  typeof label === 'string' &&
  label.length <= LIMIT.label &&
  !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(label);

export function idSequence(rows: Row<string>[], prefix: 's' | 'p') {
  const ids = new Set(rows.map((r) => r.id));
  let n = 1;
  return () => {
    while (ids.has(prefix + n)) n++;
    return prefix + n++;
  };
}

export function nextId(rows: Row<string>[], prefix: 's' | 'p') {
  return idSequence(rows, prefix)();
}
