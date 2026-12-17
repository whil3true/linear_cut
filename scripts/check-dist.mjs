import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const base = (process.env.BASE_PATH || '/linear_cut').replace(/\/?$/, '/');
const files = readdirSync('dist', { recursive: true }).filter((f) => statSync(join('dist', f)).isFile());
const text = (f) => readFileSync(join('dist', f), 'utf8');
const worker = files.find((f) => f.match(/worker[-.].+\.js$/));
assert.ok(worker, 'Missing Worker');
let workerLinked = false;
for (const f of files) {
  assert.doesNotMatch(f, /asset_inbox|prototypes|\.git|node_modules/i);
  assert.match(extname(f), /^\.(?:html|css|js|png|webp|ico)$/);
  if (!/\.(?:html|css|js)$/.test(f)) continue;
  const src = text(f);
  assert.doesNotMatch(
    src,
    /svg|@font-face|\.woff2?|\.ttf|\.otf|\.eot|\.eps\b|\.emf\b|\.wmf\b|\.ai\b|data:image|asset_inbox|prototypes\/|<object\b|<embed\b|<iframe\b/i,
    f,
  );
  assert.doesNotMatch(src, /(?:src=|href=|url\()\s*["']?(?:https?:)?\/\//i, f);
  if (f.endsWith('.html')) {
    assert.ok(src.includes(`rel="icon" type="image/png" sizes="64x64" href="${base}favicon.png"`), f);
    assert.ok(src.includes(`<html lang="${f === 'en/index.html' ? 'en' : 'ru'}"`), f);
    assert.match(src, /name="robots" content="noindex,nofollow"/);
    assert.doesNotMatch(src, /rel="canonical"/);
    for (const [, url] of src.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (url.startsWith('#')) {
        assert.ok(src.includes(`id="${url.slice(1)}"`), `Missing target ${url}`);
        continue;
      }
      if (url === base || url === base + 'en/') continue;
      assert.ok(url.startsWith(base) && files.includes(url.slice(base.length)), `Bad local path ${url}`);
    }
  }
  if (src.includes(base + worker)) workerLinked = true;
}
assert.ok(
  files.includes('index.html') &&
    files.includes('en/index.html') &&
    files.includes('404.html') &&
    workerLinked,
);
console.log(
  `Checked ${files.length} files, base ${base}, Worker and local references, noindex and graphic policy.`,
);
