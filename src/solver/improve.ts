import type { Assignment, Plan } from './verify.ts';

// All tentative moves go through the same independent verifier as the seed plans.
// Charge for full re-verification as well as visits, so work shrinks with input size.
export function improve(seed: Plan, consider: (map: Assignment[]) => boolean, check: () => void) {
  const { project: p, bars } = seed;
  const free = new Map(p.stock.map((r) => [r.id, r.quantity]));
  const map: Assignment[] = bars.map((b) => {
    if (b.stock) free.set(b.stock.id, free.get(b.stock.id)! - 1);
    return { source: b.stock?.id ?? null, ids: b.cuts.map((c) => c.part.id) };
  });
  const cost = bars.length + seed.totals.count + p.stock.length;
  let budget = 100_000;
  const visit = () => {
    if ((budget & 127) === 0) check();
    return --budget >= 0;
  };
  function attempt(next: Assignment[]) {
    check();
    budget -= cost;
    return consider(next);
  }
  // Prefer emptying a purchased bar or releasing a long stock item.
  const order = bars
    .map((_, i) => i)
    .sort(
      (a, b) =>
        Number(!!bars[a].stock) - Number(!!bars[b].stock) ||
        bars[b].remainder - bars[a].remainder ||
        b - a,
    );
  for (const i of order) {
    const a = bars[i];
    for (const stock of p.stock) {
      if (!visit()) return false;
      if (free.get(stock.id) && stock.length >= a.length - a.remainder && stock.length !== a.length) {
        const next = map.slice();
        next[i] = { ...map[i], source: stock.id };
        if (attempt(next)) return true;
      }
    }
    if (bars.length < 2) continue;
    const moves = new Map<number, string[]>();
    const room = new Map<number, number>();
    let possible = true;
    for (const { part } of a.cuts) {
      let best = -1,
        spare = Infinity;
      for (let j = 0; j < bars.length; j++) {
        if (!visit()) return false;
        if (i === j) continue;
        const left = (room.get(j) ?? bars[j].remainder) - part.length - p.kerf;
        if (left >= 0 && left < spare) {
          best = j;
          spare = left;
        }
      }
      if (best === -1) {
        possible = false;
        break;
      }
      if (!moves.has(best)) moves.set(best, []);
      moves.get(best)!.push(part.id);
      room.set(best, spare);
    }
    if (possible) {
      const next = map.slice();
      for (const [j, ids] of moves) next[j] = { ...map[j], ids: map[j].ids.concat(ids) };
      next.splice(i, 1);
      if (attempt(next)) return true;
    }
  }

  for (let i = 0; i < bars.length; i++) {
    const a = bars[i];
    for (let j = 0; j < bars.length; j++) {
      if (!visit()) return false;
      if (i === j) continue;
      const b = bars[j];
      // Equal sizes give identical scores, so try one representative per size.
      const seen = new Set<number>();
      for (const [x, { part }] of a.cuts.entries()) {
        if (!visit()) return false;
        if (seen.has(part.length)) continue;
        seen.add(part.length);
        if (a.cuts.length > 1 && part.length + p.kerf <= b.remainder) {
          const next = map.slice();
          next[i] = { ...map[i], ids: map[i].ids.filter((_, k) => k !== x) };
          next[j] = { ...map[j], ids: map[j].ids.concat(part.id) };
          if (attempt(next)) return true;
        }
        if (i > j) continue;
        for (const [y, cut] of b.cuts.entries()) {
          if (!visit()) return false;
          const diff = part.length - cut.part.length;
          if (!diff || diff > b.remainder || -diff > a.remainder) continue;
          const next = map.slice();
          next[i] = { ...map[i], ids: map[i].ids.slice() };
          next[j] = { ...map[j], ids: map[j].ids.slice() };
          next[i].ids[x] = cut.part.id;
          next[j].ids[y] = part.id;
          if (attempt(next)) return true;
        }
      }
    }
  }
  return false;
}
