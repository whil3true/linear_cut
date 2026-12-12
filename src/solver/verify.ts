import type { Project, Row, Mode } from '../domain/project.ts';

// The search supplies IDs only. Reconstruct the entire cut list from the original parsed input.
export type Assignment = { source: string | null; ids: string[] };
export interface Cut {
  part: Row<number>;
  from: number;
  to: number; // excludes kerf
}
export interface Bar {
  number: number;
  stock: Row<number> | null;
  length: number;
  cuts: Cut[];
  remainder: number;
  kind: 'none' | 'useful' | 'scrap';
}
export interface Score {
  purchases: number;
  waste: number;
  stockLength: number;
  useful: number[];
}
export interface Plan {
  project: Project;
  bars: Bar[];
  score: Score;
  totals: {
    used: number;
    stockCount: number;
    count: number;
    finished: number;
    trim: number;
    kerf: number;
    scrap: number;
    useful: number;
    remainder: number;
    utilization: number;
  };
}

export function verify(project: Project, assignments: Assignment[]): Plan | null {
  const { parts, stock, limit, standard, start, end, kerf, threshold } = project;
  const requested = new Map(parts.map((p) => [p.id, p]));
  const available = new Map(stock.map((s) => [s.id, s]));
  const counts = new Map([...stock, ...parts].map((r) => [r.id, r.quantity]));
  if (!assignments.length || counts.size !== stock.length + parts.length) return null;
  const consume = (id: string) => {
    const left = counts.get(id);
    if (!left) return false;
    counts.set(id, left - 1);
    return true;
  };
  const bars: Bar[] = [];
  const score: Score = { purchases: 0, waste: 0, stockLength: 0, useful: [] };
  const totals = {
    used: 0,
    stockCount: 0,
    count: 0,
    finished: 0,
    trim: 0,
    kerf: 0,
    scrap: 0,
    useful: 0,
    remainder: 0,
    utilization: 0,
  };
  for (const { source, ids } of assignments) {
    if (!ids.length) return null;
    const item = source === null ? null : available.get(source);
    if (item === undefined) return null;
    if (item) {
      if (!consume(item.id)) return null;
      score.stockLength += item.length;
      totals.stockCount++;
    } else {
      score.purchases++;
      if (limit !== null && score.purchases > limit) return null;
    }
    const length = item?.length ?? standard;
    const cuts: Cut[] = [];
    let cursor = start;
    for (const id of ids) {
      const part = requested.get(id);
      if (!part || !consume(id)) return null;
      cuts.push({ part, from: cursor, to: cursor + part.length });
      cursor += part.length + kerf;
      totals.finished += part.length;
    }
    const remainder = length - cursor - end;
    if (!Number.isSafeInteger(remainder) || remainder < 0) return null;
    const kind = !remainder ? 'none' : remainder >= threshold ? 'useful' : 'scrap';
    totals[kind === 'useful' ? 'useful' : 'scrap'] += remainder;
    if (kind === 'useful') score.useful.push(remainder);
    totals.used += length;
    totals.remainder += remainder;
    totals.trim += start + end;
    totals.count += cuts.length;
    totals.kerf += cuts.length * kerf;
    bars.push({ number: bars.length + 1, stock: item, length, cuts, remainder, kind });
  }
  if (parts.some((p) => counts.get(p.id) !== 0) || !totals.used) return null;
  score.useful.sort((a, b) => b - a);
  score.waste = totals.trim + totals.kerf + totals.scrap;
  if (totals.finished + totals.useful + score.waste !== totals.used) return null;
  totals.utilization = totals.finished / totals.used;
  return { project, bars, score, totals };
}

// Negative means a is preferred. The first equal candidate wins in deterministic traversal order.
export function compare(a: Score, b: Score, mode: Mode): number {
  const longer = () => {
    for (let i = 0; i < Math.max(a.useful.length, b.useful.length); i++) {
      const delta = (b.useful[i] ?? 0) - (a.useful[i] ?? 0);
      if (delta) return delta;
    }
    return 0;
  };
  const stock = a.stockLength - b.stockLength;
  const waste = a.waste - b.waste;
  return (
    a.purchases - b.purchases ||
    (mode === 'economy' ? waste || stock || longer() : stock || longer() || waste)
  );
}
