import type { Project, Row } from '../domain/project.ts';
import type { Assignment } from './verify.ts';

export interface Piece {
  id: string;
  size: number;
}
type Bin = Assignment & { left: number };
type Strategy = {
  fit: 'first' | 'best';
  order: 'short' | 'long' | 'new' | 'only';
  tail?: boolean;
  tight?: boolean;
};

export const strategies: Strategy[] = [
  { fit: 'best', order: 'short' },
  { fit: 'first', order: 'long' },
  { fit: 'best', order: 'only' },
  { fit: 'first', order: 'short' },
  { fit: 'best', order: 'long' },
  { fit: 'best', order: 'new' },
  { fit: 'best', order: 'short', tight: true },
  { fit: 'best', order: 'short', tail: true },
  { fit: 'first', order: 'long', tail: true },
];

// Max remaining room per interval. FFD can find the leftmost fitting bin without
// a quadratic scan when thousands of parts each consume a separate bar.
function firstFit(capacity: number) {
  const size = 2 ** Math.ceil(Math.log2(capacity));
  const tree = new Int32Array(2 * size);
  return {
    find(needed: number) {
      if (tree[1] < needed) return -1;
      let i = 1;
      while (i < size) {
        i *= 2;
        if (tree[i] < needed) i++;
      }
      return i - size;
    },
    set(index: number, value: number) {
      let i = size + index;
      tree[i] = value;
      while (i > 1) {
        i >>= 1;
        tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
      }
    },
  };
}

function lowerBound(bins: Bin[], needed: number) {
  let lo = 0,
    hi = bins.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (bins[mid].left < needed) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function pack(
  p: Project,
  descending: Piece[],
  strategy: Strategy,
  check: () => void,
): Assignment[] | null {
  const trim = p.start + p.end;
  const bins: Bin[] = [];
  const sorted: Bin[] = [];
  const tree = firstFit(descending.length);
  const supply = strategy.order === 'only' ? [] : p.stock.map((r) => ({ ...r }));
  supply.sort((a, b) => (strategy.order === 'long' ? b.length - a.length : a.length - b.length));
  let purchases = 0;
  let pieces = descending;
  if (strategy.tail) {
    // Keep the largest piece first and fill from the small end to change pairings.
    pieces = [descending[0], ...descending.slice(1).reverse()];
  }

  function open(size: number): Bin | null {
    const canBuy = (p.limit === null || purchases < p.limit) && p.standard >= size + trim;
    let item: Row<number> | undefined;
    if (!canBuy || strategy.order !== 'new') {
      item = supply.find((s) => s.quantity && s.length >= size + trim);
    }
    if (canBuy && (!item || (strategy.tight && item.length > p.standard))) {
      purchases++;
      return { source: null, ids: [], left: p.standard - trim };
    }
    if (!item) return null;
    item.quantity--;
    return { source: item.id, ids: [], left: item.length - trim };
  }

  for (const [i, piece] of pieces.entries()) {
    if ((i & 127) === 0) check();
    let index = -1;
    let bin: Bin | null = null;
    if (strategy.fit === 'first') {
      index = tree.find(piece.size);
      if (index !== -1) bin = bins[index];
    } else {
      const match = lowerBound(sorted, piece.size);
      if (match < sorted.length) bin = sorted.splice(match, 1)[0];
    }
    if (!bin) {
      bin = open(piece.size);
      if (!bin) return null;
      index = bins.push(bin) - 1;
    }
    bin.ids.push(piece.id);
    bin.left -= piece.size;
    if (strategy.fit === 'first') tree.set(index, bin.left);
    else if (bin.left > 0) sorted.splice(lowerBound(sorted, bin.left), 0, bin);
  }
  return bins.map(({ source, ids }) => ({ source, ids }));
}
