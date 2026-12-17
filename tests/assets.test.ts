import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { slots } from '../src/ui/assets.ts';

test('manifest and named assets agree on unique filenames and pixel density', () => {
  const text = (path: string) => readFileSync(path, 'utf8');
  const manifest = text('docs/ASSET_MANIFEST.md').split('\n');
  const templates =
    text('src/pages/[...path].astro') +
    text('src/components/Result.astro') +
    text('src/components/HelpButton.astro');
  assert.equal(Object.keys(slots).length, 8);
  assert.equal(manifest.filter((s) => s.startsWith('| ') && s.includes('.png |')).length, 8);
  const files = new Set();
  for (const [id, slot] of Object.entries(slots)) {
    assert.ok(templates.includes(`name="${id}"`) || templates.includes(`data-slot="${id}"`));
    const lines = manifest.filter((s) => s.startsWith(`| ${id} | ${slot.file} |`));
    assert.equal(lines.length, 1, id);
    assert.ok(lines[0].includes(`${slot.width}×${slot.height}`));
    assert.ok(lines[0].includes(`${4 * slot.width}×${4 * slot.height} @4x`));
    assert.ok(!files.has(slot.file));
    files.add(slot.file);
  }
});

test('production PNGs match the approved v1.2 inventory, including the four unchanged assets', () => {
  const inventory = readFileSync('asset_inbox/ASSET_INVENTORY_v1.2.txt', 'utf8');
  for (const [id, slot] of Object.entries(slots)) {
    const dir = id === 'favicon' ? 'public' : id === 'mark' ? 'src/assets/brand' : 'src/assets/icons';
    const png = readFileSync(dir + '/' + slot.file);
    assert.equal(png.toString('ascii', 1, 4), 'PNG', id);
    assert.equal(png.readUInt32BE(16), slot.width * 4, id);
    assert.equal(png.readUInt32BE(20), slot.height * 4, id);
    const digest = createHash('sha256').update(png).digest('hex');
    // New files have a paragraph each. Unchanged files share a one-line format.
    const entry = inventory.split(/\r?\n(?=\S)/).find((s) => s.startsWith(slot.file));
    assert.ok(entry?.includes(digest), slot.file);
  }
});
