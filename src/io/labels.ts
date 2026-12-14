import type { Project, Row } from '../domain/project.ts';
import type { Bar } from '../solver/verify.ts';

export const kinds: Record<Bar['kind'], string> = {
  none: 'Без остатка',
  useful: 'Полезный остаток',
  scrap: 'Короткий отход',
};

export const rowTitle = (list: 'parts' | 'stock', number: number) =>
  (list === 'parts' ? 'Деталь №' : 'Остаток №') + number;

// Each verified project is a snapshot. Its row order can differ from ID order
// after deletion, and help plans serialized by Astro lose object identity.
const positions = new WeakMap<Project, Map<string, number>>();
export function rowNumber(project: Project, row: Row<number>) {
  let index = positions.get(project);
  if (!index) {
    index = new Map<string, number>();
    for (const list of [project.parts, project.stock]) {
      list.forEach((item, i) => index!.set(item.id, i + 1));
    }
    positions.set(project, index);
  }
  return index.get(row.id)!;
}

export function rowName(project: Project, row: Row<number>) {
  const title = rowTitle(row.id.startsWith('s') ? 'stock' : 'parts', rowNumber(project, row));
  return row.label ? title + ' · ' + row.label : title;
}
