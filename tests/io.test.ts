import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preview } from '../src/io/import.ts';
import { restore, save } from '../src/io/storage.ts';
import { csv } from '../src/io/csv.ts';
import { demo } from '../src/domain/project.ts';
import { parse } from '../src/domain/parse.ts';
import { solve } from '../src/solver/solve.ts';

test('TSV: explicit column mapping, headers, decimal separator, generated ids, limits, no partial apply', () => {
  const existing = demo().parts;
  const a = preview('мм\tшт\tметка\r\n33,5\t10\tРама А\n20.1\t2', 'parts', existing, false, true);
  assert.deepEqual(a.errors, []);
  assert.deepEqual(a.rows, [
    { id: 'p4', length: '33,5', quantity: '10', label: 'Рама А' },
    { id: 'p5', length: '20.1', quantity: '2', label: '' },
  ]);
  assert.equal(preview('А Б\t1\t2', 'stock', [], true).rows[0].label, 'А Б');
  assert.equal(preview('100  2', 'parts', []).errors.length, 0);
  for (const text of [
    '',
    '1',
    '10\t-2',
    '1.11\t4',
    '0 1',
    '10\t\t1',
    '2 3 4',
    '2\t1\tA\tB',
    '1 10000',
    '1 2\n'.repeat(501),
    ' '.repeat(100001),
  ]) {
    assert.ok(preview(text, 'parts', existing).errors.length);
  }
  assert.ok(preview('2 2\n3 x', 'parts', []).errors[0].includes('2.'));
});

test('CSV follows cut order, protects formula labels, quotes separators, keeps exact tenths', () => {
  const d = demo();
  d.parts[0].label = ' =1;"A"';
  d.parts[0].length = '2500.3';
  d.stock = [{ length: '6000', quantity: '2', id: 's1', label: '\u200b+1' }];
  const result = parse(d);
  assert.ok(result.ok);
  const out = solve(result.project);
  assert.equal(out.status, 'found');
  const data = csv(out.plan);
  assert.ok(data.startsWith('\uFEFFЗаготовка'));
  const lines = data.trimEnd().split('\r\n').slice(1);
  assert.equal(lines.length, 6);
  assert.ok(data.includes('"\u0027=1;""A"""'));
  assert.ok(data.includes('"\u0027\u200b+1"'));
  assert.ok(data.includes('"2500,3"'));
  let n = 0;
  for (const b of out.plan.bars)
    b.cuts.forEach(({ part }, i) => {
      const line = lines[n++];
      assert.ok(line.startsWith(b.number + ';'));
      assert.ok(line.includes(';' + (i + 1) + ';"' + part.id + '";'));
      assert.ok(line.includes('"' + String(b.remainder / 10).replace('.', ',') + '"'));
    });
});

test('local project round-trip with unfinished fields, corrupt/unknown versions, denied storage and reset', () => {
  let raw: string | null = null;
  const store = {
    getItem: () => raw,
    setItem: (_: string, s: string) => {
      raw = s;
    },
    removeItem: () => {
      raw = null;
    },
  };
  const draft = demo();
  draft.parts[0].length = '1,';
  assert.equal(save(draft, store), true);
  assert.deepEqual(restore(store), draft);
  assert.equal(save(null, store), true);
  assert.equal(restore(store), null);
  for (const data of [
    'null',
    '{',
    JSON.stringify({ version: 2, draft }),
    JSON.stringify({ version: 1, draft: { ...draft, parts: [null] } }),
  ]) {
    raw = data;
    assert.equal(restore(store), 'incompatible');
  }
  const fail = () => {
    throw Error('denied');
  };
  const unavailable = { getItem: fail, setItem: fail, removeItem: fail };
  assert.equal(restore(unavailable), 'unavailable');
  assert.equal(save(draft, unavailable), false);
  assert.equal(save(null, unavailable), false);
});

test('all displayed spreadsheet examples round-trip through the actual TSV parser', async () => {
  const { sampleSheet } = await import('../src/ui/sheet.ts');
  for (const first of [true, false])
    for (const header of [true, false]) {
      const { headings, rows, text } = sampleSheet(first, header);
      assert.deepEqual(
        text.split('\n').map((line) => line.split('\t')),
        header ? [headings, ...rows] : rows,
      );
      for (const list of ['parts', 'stock'] as const) {
        const imported = preview(text, list, [], first, header);
        assert.deepEqual(imported.errors, []);
        assert.deepEqual(
          imported.rows.map((r) => [r.label, r.length, r.quantity]),
          [
            ['Стойка', '1250,5', '2'],
            ['Полка', '700', '1'],
          ],
        );
      }
    }
});

test('TSV reuses a free ID without changing surviving IDs or consuming a unit', () => {
  const existing = demo().parts;
  existing.splice(1, 1);
  const result = preview('1\t9996', 'parts', existing);
  assert.deepEqual(result.errors, []);
  assert.equal(result.rows[0].id, 'p2');
  assert.deepEqual(
    existing.map((row) => row.id),
    ['p1', 'p3'],
  );
});
