import type { Project } from '../domain/project.ts';
import { verify, compare, type Assignment, type Plan } from './verify.ts';
import { pack, strategies } from './pack.ts';
import { improve } from './improve.ts';

export type Outcome =
  | { status: 'impossible'; reason: 'size' | 'capacity'; ids: string[] }
  | { status: 'not-found' | 'cancelled' }
  | { status: 'timeout'; plan: Plan | null }
  | { status: 'found'; plan: Plan };

interface Options {
  cancelled?: () => boolean;
  timeoutMs?: number;
  now?: () => number;
}

export function tooLong(p: Project) {
  const longest = Math.max(p.limit === 0 ? 0 : p.standard, ...p.stock.map((s) => s.length));
  return p.parts.filter((r) => r.length + p.kerf + p.start + p.end > longest).map((r) => r.id);
}

// Only necessary conditions prove infeasibility. Failure of all strategies is inconclusive.
function proof(p: Project): Outcome | null {
  const ids = tooLong(p);
  if (ids.length) return { status: 'impossible', reason: 'size', ids };
  const usable = (length: number) => Math.max(0, length - p.start - p.end);
  const need = p.parts.reduce((n, r) => n + (r.length + p.kerf) * r.quantity, 0);
  const stock = p.stock.reduce((n, r) => n + usable(r.length) * r.quantity, 0);
  const largestCount = p.parts.reduce((n, r) => n + r.quantity, 0);
  if (need > stock + (p.limit ?? largestCount) * usable(p.standard))
    return { status: 'impossible', reason: 'capacity', ids: [] };
  return null;
}

// Accept only the successful output of parse(). No UI state, clock-dependent
// rankings or random choices. Wall time guards the search, not its objective.
export function solve(p: Project, options: Options = {}): Outcome {
  const now = options.now ?? performance.now.bind(performance);
  const deadline = now() + (options.timeoutMs ?? 4000);
  const stop = Symbol('stop');
  const timeout = Symbol('timeout');
  const check = () => {
    if (options.cancelled?.()) throw stop;
    if (now() >= deadline) throw timeout;
  };
  let best: Plan | null = null;
  let purchaseCeiling = Infinity;
  function consider(map: Assignment[]) {
    const plan = verify(p, map);
    if (!plan) throw new Error('Invalid candidate from search');
    if (best && compare(plan.score, best.score, p.mode) >= 0) return false;
    best = plan;
    purchaseCeiling = plan.score.purchases;
    return true;
  }
  try {
    check();
    const impossible = proof(p);
    if (impossible) return impossible;
    const pieces = p.parts
      .flatMap((r) => Array.from({ length: r.quantity }, () => ({ id: r.id, size: r.length + p.kerf })))
      .sort((a, b) => b.size - a.size);
    for (const strategy of strategies) {
      if (!p.stock.length && (strategy.order === 'only' || strategy.order === 'new' || strategy.tight))
        continue;
      const candidate = pack(p, pieces, strategy, check);
      if (candidate) consider(candidate);
      check();
    }
    // A long warehouse bar may be needed for two medium parts. Buying first
    // under a tighter cap reserves warehouse space without changing the order.
    if (p.stock.length && purchaseCeiling > 1 && Number.isFinite(purchaseCeiling)) {
      const limited = { ...p, limit: purchaseCeiling - 1 };
      const candidate = pack(limited, pieces, { fit: 'best', order: 'new' }, check);
      if (candidate) consider(candidate);
      check();
    }
    if (!best) return { status: 'not-found' };
    for (let i = 0; i < 8; i++) {
      if (!improve(best, consider, check)) break;
    }
    check();
    return { status: 'found', plan: best };
  } catch (error) {
    if (error === stop) return { status: 'cancelled' };
    if (error === timeout) return { status: 'timeout', plan: best };
    throw error;
  }
}
