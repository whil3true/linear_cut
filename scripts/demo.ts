import { defaults, type Draft } from '../src/domain/project.ts';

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
