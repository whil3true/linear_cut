import { mapCopy as copy } from '../i18n/messages.ts';
import type { Bar, Plan } from '../solver/verify.ts';
import { rowNumber } from '../io/labels.ts';
import { rowName, t } from '../i18n/current.ts';
import type { Project } from '../domain/project.ts';
import { button, colour, create, mm, size } from './dom.ts';

export type Group = { bar: Bar; last: number };

// Identical consecutive bars have the same ordering, material and geometry.
// Keep the original inclusive numbers for unambiguous production and export.
export function groupBars(bars: Bar[]) {
  const groups: Group[] = [];
  for (const bar of bars) {
    const prev = groups.at(-1);
    if (
      bars.length > 24 &&
      prev &&
      prev.bar.stock?.id === bar.stock?.id &&
      bar.cuts.length === prev.bar.cuts.length &&
      bar.cuts.every((c, i) => c.part.id === prev.bar.cuts[i].part.id)
    )
      prev.last = bar.number;
    else groups.push({ bar, last: bar.number });
  }
  return groups;
}
const range = (start: number, end: number) => (start === end ? String(start) : start + '–' + end);
export function description({ bar: b, last }: Group, project: Project) {
  const source = b.stock ? rowName(project, b.stock) : '';
  const times = last - b.number + 1;
  return (
    (times > 1 ? copy.bars : copy.bar) +
    range(b.number, last) +
    (times > 1 ? ' (×' + times + ')' : '') +
    (b.stock ? ' · ' + source : '')
  );
}

function runs(b: Bar, compact: boolean) {
  const result: { first: number; last: number }[] = [];
  b.cuts.forEach((cut, i) => {
    const prev = result.at(-1);
    if (compact && prev && b.cuts[prev.first].part.id === cut.part.id) prev.last = i;
    else result.push({ first: i, last: i });
  });
  return result;
}

export function diagram(group: Group, plan: Plan, select?: (id: string) => void) {
  const { bar: b } = group;
  const { start, end, kerf } = plan.project;
  const row = create('div', 'cutrow');
  const head = create('div', 'cuthead');
  const tail = b.kind === 'scrap' ? copy.scrap : copy.left;
  head.append(
    create('b', '', description(group, plan.project)),
    create('span', '', tail + mm(b.remainder)),
  );
  const track = create('div', 'cutbar');
  const put = (node: HTMLElement, from: number, length: number) => {
    if (!length) return;
    node.style.left = (from / b.length) * 100 + '%';
    node.style.width = (length / b.length) * 100 + '%';
    track.append(node);
  };
  put(create('span', 'trim'), 0, start);
  for (const { first, last } of runs(b, b.cuts.length > 80)) {
    const { from, part } = b.cuts[first];
    const count = last - first + 1;
    const text = size(part.length) + (count > 1 ? ' ×' + count : '');
    const dimensions = count > 1 ? text + copy.cuts : mm(part.length) + copy.cut;
    const label = `${rowName(plan.project, part)}, ${dimensions} ${range(first + 1, last + 1)}`;
    const node = select ? button('', label, () => select(part.id), 'segment') : create('div', 'segment');
    if (select) node.ariaPressed = 'false';
    node.dataset.part = part.id;
    node.style.setProperty('--part', colour(part.id));
    node.append(create('span', text.length <= 4 ? 'short' : text.length > 6 ? 'wide' : '', text));
    node.firstElementChild!.setAttribute('data-number', t('№', '#') + rowNumber(plan.project, part));
    if (count === 1) put(node, from, part.length);
    else {
      // Draw the same kerf inside every pitch, including the last one.
      node.style.backgroundImage = `linear-gradient(to right, var(--part) ${(100 * part.length) / (part.length + kerf)}%, var(--cut) 0)`;
      node.style.backgroundSize = 100 / count + '% 100%';
      put(node, from, b.cuts[last].to + kerf - from);
    }
  }
  const rest = create('div', 'segment rest ' + b.kind);
  const value = size(b.remainder);
  rest.append(create('span', value.length <= 4 ? 'short' : value.length > 6 ? 'wide' : '', value));
  put(rest, b.length - end - b.remainder, b.remainder);
  put(create('span', 'trim'), b.length - end, end);
  const scale = create('div', 'scale');
  scale.append(create('span', '', '0'), create('span', '', mm(b.length)));
  row.append(head, track, scale);
  return row;
}
