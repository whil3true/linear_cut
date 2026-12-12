import { cpus, platform, release } from 'node:os';
import assert from 'node:assert/strict';
import { parse } from '../src/domain/parse.ts';
import { solve } from '../src/solver/solve.ts';
import { samples } from './samples.ts';

console.log(process.version, platform(), release(), cpus()[0].model);
for (const [name, draft] of Object.entries(samples)) {
  for (const mode of ['economy', 'preserve'] as const) {
    const input = parse({ ...draft, mode });
    assert.ok(input.ok);
    const p = input.project;
    const warm = solve(p);
    assert.equal(warm.status, 'found');
    const times = [];
    for (let i = 0; i < 7; i++) {
      const start = performance.now();
      const out = solve(p);
      times.push(performance.now() - start);
      assert.equal(out.status, 'found');
      assert.deepEqual(out.plan.score, warm.plan.score);
    }
    const { score: s, totals: t } = warm.plan;
    const demand = t.finished + t.kerf;
    const supply = p.stock.reduce((sum, r) => sum + r.length * r.quantity, 0);
    const bound = Math.max(
      0,
      Math.ceil((demand - supply) / p.standard),
      p.stock.length
        ? 0
        : p.parts
            .filter((r) => 2 * (r.length + p.kerf) > p.standard)
            .reduce((sum, r) => sum + r.quantity, 0),
    );
    times.sort((a, b) => a - b);
    console.log(
      JSON.stringify({
        name,
        mode,
        rows: p.parts.length,
        count: t.count,
        medianMs: +times[3].toFixed(3),
        minMs: +times[0].toFixed(3),
        maxMs: +times[6].toFixed(3),
        bound,
        purchases: s.purchases,
        warehouseMm: s.stockLength / 10,
        wasteMm: s.waste / 10,
        usefulMm: t.useful / 10,
        scrapMm: t.scrap / 10,
        utilization: +(100 * t.utilization).toFixed(2),
      }),
    );
  }
}
