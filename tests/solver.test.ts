import test from 'node:test';
import assert from 'node:assert/strict';
import { demo } from '../scripts/demo.ts';
import { defaults, LIMIT, type Draft, type Project } from '../src/domain/project.ts';
import { parse, lengthOf, quantityOf } from '../src/domain/parse.ts';
import { compare, verify, type Plan } from '../src/solver/verify.ts';
import { solve } from '../src/solver/solve.ts';
import { pack, strategies } from '../src/solver/pack.ts';
import { improve } from '../src/solver/improve.ts';
import { exact } from './oracle.ts';

function rows(pairs: number[][], prefix = 'p') {
  return pairs.map(([l, q = 1], i) => ({
    id: prefix + (i + 1),
    length: String(l),
    quantity: String(q),
    label: '',
  }));
}
function input(parts: number[][], overrides: Partial<Draft> = {}, stock: number[][] = []): Project {
  const parsed = parse({ ...defaults(), parts: rows(parts), stock: rows(stock, 's'), ...overrides });
  assert.ok(parsed.ok, JSON.stringify(parsed));
  return parsed.project;
}
function plan(p: Project) {
  const outcome = solve(p);
  assert.equal(outcome.status, 'found');
  return outcome.plan;
}

test('v1: base, exact fit, final kerf, trim on both ends and zero kerf', () => {
  const base = plan(input([[2000, 2]]));
  assert.equal(base.bars.length, 1);
  assert.equal(base.totals.remainder, 19940);
  assert.equal(plan(input([[2997, 2]])).bars[0].kind, 'none');
  assert.deepEqual(solve(input([[6000]])), { status: 'impossible', reason: 'size', ids: ['p1'] });
  assert.equal(plan(input([[6000]], { kerf: '0' })).totals.remainder, 0);
  const trimmed = plan(input([[2000, 2]], { start: '10', end: '10' }));
  assert.equal(trimmed.totals.remainder, 19740);
  assert.deepEqual(
    trimmed.bars[0].cuts.map((c) => [c.from, c.to]),
    [
      [100, 20100],
      [20130, 40130],
    ],
  );
  assert.equal(trimmed.score.waste, 260);
});

test('warehouse, multiple sizes, zero purchase, exhaustion, unchanged unused material', () => {
  const one = plan(input([[1200, 2]], { limit: '0' }, [[2500]]));
  assert.equal(one.score.purchases, 0);
  assert.equal(one.totals.scrap, 940);
  const two = plan(input([[2400, 2], [2900]], {}, [[3000], [5000]]));
  assert.equal(two.score.purchases, 0);
  assert.deepEqual(
    two.bars.find((b) => b.length === 50000)?.cuts.map((c) => c.part.id),
    ['p1', 'p1'],
  );
  assert.equal(two.bars.find((b) => b.length === 30000)?.cuts[0].part.id, 'p2');
  const mixed = plan(input([[1500, 4]], { limit: '1' }, [[1600, 2]]));
  assert.equal(mixed.score.purchases, 1);
  assert.equal(mixed.score.stockLength, 16000);
  assert.equal(mixed.totals.stockCount, 1);
  assert.equal(mixed.totals.used, 76000);
  assert.equal(plan(input([[1500, 4]])).score.purchases, 2);
  assert.equal(plan(input([[2000]], {}, [[6000], [8000]])).score.purchases, 0);
  assert.equal(plan(input([[7000]], {}, [[7500]])).score.stockLength, 75000);
});

test('0.1 mm and threshold boundaries including zero length tail', () => {
  assert.equal(plan(input([[33, 3]], { standard: '100.0', kerf: '0,3' })).totals.remainder, 1);
  assert.equal(plan(input([[2000, 2]], { threshold: '1994' })).totals.useful, 19940);
  assert.equal(plan(input([[2000, 2]], { threshold: '1995' })).totals.scrap, 19940);
  assert.deepEqual(plan(input([[2997, 2]], { threshold: '0' })).score.useful, []);
  assert.deepEqual(plan(input([[5996.9]], { threshold: '0' })).score.useful, [1]);
});

test('UX example verified from the actual default draft', () => {
  const result = parse(demo());
  assert.ok(result.ok);
  const { score, totals } = plan(result.project);
  assert.equal(score.purchases, 2);
  assert.deepEqual(score.useful, [10910, 4910]);
  assert.equal(totals.count, 6);
  assert.equal(totals.finished, 104000);
  assert.equal(totals.kerf, 180);
  assert.equal(totals.remainder, 15820);
  assert.equal(totals.utilization, 104 / 120);
});

test('objective order, U with zero padding, equal scores and conflicting real plans', () => {
  const a = { purchases: 1, waste: 10, stockLength: 7, useful: [4, 3] };
  for (const mode of ['preserve', 'economy'] as const) {
    assert.ok(compare(a, { ...a, purchases: 2, waste: 0, stockLength: 0 }, mode) < 0);
    assert.ok(compare(a, { ...a, useful: [4] }, mode) < 0);
    assert.ok(compare(a, { ...a, useful: [5] }, mode) > 0);
    assert.equal(compare(a, a, mode), 0);
    const conflict = { ...a, waste: 8, stockLength: 9 };
    assert.equal(compare(a, conflict, mode) > 0, mode === 'economy');
    assert.equal(compare(a, { ...a, waste: 9, useful: [4, 2] }, mode) > 0, mode === 'economy');
    assert.ok(compare(a, { ...a, stockLength: 8, useful: [20] }, mode) < 0);
    const p = input([[1500]], { mode }, [[1600], [2000]]);
    const chosen = plan(p);
    assert.equal(chosen.score.stockLength, mode === 'economy' ? 20000 : 16000);
    assert.equal(chosen.score.waste, mode === 'economy' ? 30 : 1000);
  }
});

test('invalid input is never coerced or truncated, numeric and collection limits', () => {
  for (const s of [
    '-2',
    '0',
    '1.00',
    '1,12',
    '.5',
    '1.',
    'NaN',
    'Infinity',
    '1e3',
    '1 000',
    '',
    '9007199254740993',
    '1000000.1',
    '+1',
    '0xff',
    '0'.repeat(33),
  ])
    assert.equal(lengthOf(s), undefined, s);
  for (const s of ['0', '0.1', '1,0', '1e2', '-1', '10001', 'NaN', 'Infinity', ''])
    assert.equal(quantityOf(s), undefined, s);
  assert.equal(lengthOf('1000000,0'), LIMIT.length);
  assert.equal(lengthOf(' 00,1 '), 1);
  assert.equal(quantityOf('10000'), LIMIT.units);
  assert.equal(lengthOf('0', true), 0);
  for (const invalid of [
    defaults(),
    { ...demo(), limit: '-1' },
    { ...demo(), limit: '1.1' },
    { ...demo(), start: '2.9' },
    { ...demo(), end: '0,1' },
    { ...demo(), parts: rows([[1, 0]]) },
    { ...demo(), stock: rows([[-2]], 's') },
    {
      ...demo(),
      parts: rows([
        [1, 10000],
        [2, 1],
      ]),
    },
    {
      ...demo(),
      stock: rows(
        [
          [1, 10000],
          [2, 1],
        ],
        's',
      ),
    },
    { ...demo(), parts: rows(Array(501).fill([1])) },
    { ...demo(), parts: [demo().parts[0], demo().parts[0]] },
    { ...demo(), parts: [{ ...demo().parts[0], label: 'a'.repeat(65) }] },
  ])
    assert.equal(parse(invalid).ok, false);
  assert.ok(parse({ ...demo(), start: '3', end: '3,0', limit: '0' }).ok);
  assert.ok(parse({ ...demo(), parts: rows(Array(500).fill([1])) }).ok);
});

test('same lengths with distinct ids, reject malformed assignments independent of search', () => {
  const p = input([[100], [100]], { limit: '0' }, [[250, 1], [190]]);
  const ok = { source: 's1', ids: ['p1', 'p2'] };
  assert.ok(verify(p, [ok]));
  for (const assignments of [
    [],
    [{ ...ok, source: null }],
    [{ ...ok, source: 's2' }],
    [{ ...ok, source: 's3' }],
    [{ ...ok, ids: ['p1', 'p1'] }],
    [{ ...ok, ids: ['p2', 'p3'] }],
    [{ ...ok, ids: ['p1'] }],
    [ok, { source: 's2', ids: [] }],
    [
      { ...ok, ids: ['p1'] },
      { ...ok, ids: ['p2'] },
    ],
  ])
    assert.equal(verify(p, assignments), null);
  assert.deepEqual(
    plan(p).bars[0].cuts.map((c) => c.part.id),
    ['p1', 'p2'],
  );
});

test('proof vs incomplete search, cancellation, timeout with and without a checked plan', () => {
  assert.deepEqual(solve(input([[1200, 3]], { limit: '0' }, [[2500]])), {
    status: 'impossible',
    reason: 'capacity',
    ids: [],
  });
  assert.equal(solve(input([[100]], { limit: '0' })).status, 'impossible');
  assert.equal(solve(input([[3100, 3]], { limit: '2' })).status, 'not-found');
  const p = input([[2000, 2]]);
  let visits = 0;
  assert.equal(solve(p, { cancelled: () => ++visits === 3 }).status, 'cancelled');
  assert.deepEqual(solve(p, { timeoutMs: 0 }), { status: 'timeout', plan: null });
  let tick = 0;
  assert.deepEqual(solve(p, { now: () => tick++, timeoutMs: 3 }), { status: 'timeout', plan: plan(p) });
});

test('competing orders and bounded local relocation', () => {
  const p = input([[6], [5], [3], [2, 3]], { standard: '10', kerf: '0', limit: '2' });
  const pieces = p.parts.flatMap((r) => Array(r.quantity).fill({ id: r.id, size: r.length }));
  assert.equal(
    pack(p, pieces, strategies[0], () => {}),
    null,
  );
  assert.equal(plan(p).score.purchases, 2);
  const q = input([[100, 2]]);
  const split = verify(q, [
    { source: null, ids: ['p1'] },
    { source: null, ids: ['p1'] },
  ])!;
  assert.ok(
    improve(
      split,
      (m) => verify(q, m)?.bars.length === 1,
      () => {},
    ),
  );
});

test('a standard first bar can reserve one long warehouse item for two medium parts', () => {
  for (const limit of ['', '1']) {
    const p = input(
      [[41], [64], [75]],
      { standard: '100', start: '4', end: '5', kerf: '0', threshold: '22', limit },
      [[117], [25]],
    );
    const { score, bars } = plan(p);
    assert.equal(score.purchases, 1);
    assert.equal(score.stockLength, 1170);
    assert.equal(bars.find((b) => b.stock)?.cuts.length, 2);
  }
});

test('maximum units and lengths keep arithmetic exact', () => {
  const p = input([[1000000, 10000]], { standard: '1000000', kerf: '0' });
  const result = plan(p);
  assert.equal(result.totals.used, 100_000_000_000);
  assert.equal(result.totals.count, 10000);
  assert.equal(result.score.purchases, 10000);
  assert.equal(result.totals.utilization, 1);
});

function audit({ project: p, bars, totals }: Plan) {
  const left = new Map([...p.stock, ...p.parts].map((r) => [r.id, r.quantity]));
  let newBars = 0;
  for (const b of bars) {
    if (b.stock) left.set(b.stock.id, left.get(b.stock.id)! - 1);
    else newBars++;
    const parts = b.cuts.reduce((n, c) => n + c.part.length, 0);
    assert.equal(b.length, p.start + p.end + parts + b.cuts.length * p.kerf + b.remainder);
    assert.ok(b.remainder >= 0);
    for (const c of b.cuts) left.set(c.part.id, left.get(c.part.id)! - 1);
  }
  assert.ok(p.limit === null || newBars <= p.limit);
  assert.ok(p.stock.every((r) => left.get(r.id)! >= 0));
  assert.ok(p.parts.every((r) => left.get(r.id) === 0));
  assert.equal(totals.finished + totals.scrap + totals.useful + totals.trim + totals.kerf, totals.used);
}
test('600 seeded cases: conservation, repeatability, exact independent small-instance oracle', (t) => {
  let seed = 92183;
  const int = (n: number) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  let feasible = 0,
    matched = 0,
    sameP = 0,
    missed = 0;
  for (let i = 0; i < 600; i++) {
    const parts = Array.from({ length: 1 + int(i < 240 ? 6 : 25) }, () => [
      1 + int(90),
      i < 240 ? 1 : 1 + int(10),
    ]);
    const stock = Array.from({ length: int(i < 240 ? 3 : 12) }, () => [10 + int(130)]);
    const p = input(
      parts,
      {
        standard: '100',
        mode: int(2) ? 'economy' : 'preserve',
        kerf: String(int(4)),
        start: int(2) ? '4' : '0',
        end: int(2) ? '5' : '0',
        threshold: String(int(40)),
        limit: int(3) ? '' : String(int(6)),
      },
      stock,
    );
    const result = solve(p);
    assert.deepEqual(result, solve(p));
    if (result.status === 'found') audit(result.plan);
    if (i >= 240) continue;
    const rank = exact(p);
    if (rank === null) {
      assert.notEqual(result.status, 'found');
      continue;
    }
    feasible++;
    assert.notEqual(result.status, 'impossible');
    if (result.status !== 'found') {
      missed++;
      continue;
    }
    const { purchases, waste, stockLength, useful } = result.plan.score;
    const u = Array.from({ length: parts.length }, (_, i) => -(useful[i] ?? 0) || 0);
    const actual =
      p.mode === 'economy'
        ? [purchases, waste, stockLength, ...u]
        : [purchases, stockLength, ...u, waste];
    assert.ok((actual.map((x, i) => x - rank[i]).find((x) => x !== 0) ?? 0) >= 0);
    if (purchases === rank[0]) sameP++;
    if (actual.every((x, j) => rank[j] === x)) matched++;
  }
  t.diagnostic(JSON.stringify({ feasible, matched, sameP, missed }));
  assert.equal(feasible, 217);
  assert.equal(sameP, feasible);
  assert.ok(matched >= 206);
  assert.equal(missed, 0);
});

test('separate audit sample: exhaustive checks with duplicate lengths, finite stock and limits', (t) => {
  let seed = 846129;
  const draw = (n: number) => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) % n;
  };
  let feasible = 0,
    found = 0,
    sameP = 0,
    full = 0;
  for (let i = 0; i < 300; i++) {
    const parts = Array.from({ length: 1 + draw(7) }, () => [5 * (1 + draw(20))]);
    const stock = Array.from({ length: draw(4) }, () => [10 * (1 + draw(13))]);
    const p = input(
      parts,
      {
        standard: '100',
        mode: draw(2) ? 'preserve' : 'economy',
        kerf: String(draw(3)),
        start: draw(2) ? '3' : '0',
        end: draw(2) ? '3' : '0',
        threshold: String(draw(35)),
        limit: draw(2) ? '' : String(draw(5)),
      },
      stock,
    );
    const rank = exact(p);
    const result = solve(p);
    if (!rank) {
      assert.notEqual(result.status, 'found');
      continue;
    }
    feasible++;
    assert.notEqual(result.status, 'impossible');
    if (result.status !== 'found') {
      assert.equal(result.status, 'not-found');
      continue;
    }
    found++;
    audit(result.plan);
    const { purchases, waste, stockLength, useful } = result.plan.score;
    const tails = parts.map((_, j) => -(useful[j] ?? 0) || 0);
    const score =
      p.mode === 'economy'
        ? [purchases, waste, stockLength, ...tails]
        : [purchases, stockLength, ...tails, waste];
    assert.ok((score.map((n, j) => n - rank[j]).find((d) => d !== 0) ?? 0) >= 0);
    if (purchases === rank[0]) sameP++;
    if (score.every((n, j) => n === rank[j])) full++;
  }
  t.diagnostic(JSON.stringify({ feasible, found, sameP, full }));
  assert.ok(
    feasible > 100 && found / feasible > 0.95 && sameP / feasible > 0.9 && full / feasible > 0.8,
  );
});

test('Phase II-B: tiny stock, tenths, per-cut loss and two trims on either side of exact fit', (t) => {
  let checked = 0;
  let feasible = 0;
  for (const mode of ['economy', 'preserve'] as const)
    for (const kerf of ['0', '0,1'])
      for (const limit of ['0', '1', ''])
        for (const standard of ['0.8', '0.9', '1.0', '1.1'])
          for (const stock of [0.8, 0.9, 1, 1.1]) {
            const p = input(
              [
                [0.2, 2],
                [0.2, 1],
              ],
              { standard, limit, mode, kerf, start: '0.1', end: '0,1', threshold: '0.2' },
              [[stock]],
            );
            const opt = exact(p);
            const outcome = solve(p);
            checked++;
            if (!opt) {
              assert.ok(outcome.status === 'impossible' || outcome.status === 'not-found');
              continue;
            }
            feasible++;
            assert.equal(outcome.status, 'found');
            audit(outcome.plan);
            assert.equal(outcome.plan.score.purchases, opt[0]);
            for (const bar of outcome.plan.bars) {
              bar.cuts.forEach((cut, i) => {
                assert.equal(cut.from, 1 + i * (2 + p.kerf));
                assert.equal(cut.to, cut.from + 2);
              });
            }
          }
  t.diagnostic(JSON.stringify({ checked, feasible }));
  assert.equal(checked, 192);
});
