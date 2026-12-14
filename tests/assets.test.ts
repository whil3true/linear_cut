import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { slots } from '../src/ui/assets.ts';

test('manifest and named placeholders agree on unique filenames and pixel density', () => {
  const text = (path: string) => readFileSync(path, 'utf8');
  const manifest = text('docs/ASSET_MANIFEST.md').split('\n');
  const templates =
    text('src/pages/index.astro') +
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
