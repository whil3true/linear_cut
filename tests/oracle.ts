import type { Project } from '../src/domain/project.ts';

// Independent exhaustive assignment on tiny instances. Each warehouse item is a
// separate slot. Purchased slots are interchangeable, so open only the next one.
export function exact(p: Project) {
  const parts = p.parts.flatMap((r) => Array<number>(r.quantity).fill(r.length));
  if (parts.length > 9 || p.stock.reduce((a, b) => a + b.quantity, 0) > 5) throw Error('oracle size');
  const bins = p.stock.flatMap((r) =>
    Array.from({ length: r.quantity }, () => ({ length: r.length, used: 0, n: 0 })),
  );
  const owned = bins.length;
  let best: number[] | null = null;
  function visit(i: number) {
    if (i === parts.length) {
      let w = 0,
        s = 0;
      const tails: number[] = [];
      bins.forEach((b, index) => {
        if (!b.n) return;
        const loss = p.start + p.end + b.n * p.kerf;
        const left = b.length - b.used - loss;
        if (index < owned) s += b.length;
        w += loss;
        if (left > 0 && left >= p.threshold) tails.push(-left);
        else w += left;
      });
      tails.sort((a, b) => a - b);
      while (tails.length < parts.length) tails.push(0);
      const rank = [
        bins.length - owned,
        ...(p.mode === 'economy' ? [w, s, ...tails] : [s, ...tails, w]),
      ];
      if (!best || (rank.map((x, j) => x - best![j]).find((x) => x !== 0) ?? 0) < 0) best = rank;
      return;
    }
    for (const bin of bins) {
      if (bin.length < bin.used + parts[i] + (bin.n + 1) * p.kerf + p.start + p.end) continue;
      bin.used += parts[i];
      bin.n++;
      visit(i + 1);
      bin.used -= parts[i];
      bin.n--;
    }
    if (
      bins.length - owned < (p.limit ?? parts.length) &&
      parts[i] + p.kerf + p.start + p.end <= p.standard
    ) {
      bins.push({ length: p.standard, used: parts[i], n: 1 });
      visit(i + 1);
      bins.pop();
    }
  }
  visit(0);
  return best as number[] | null;
}
