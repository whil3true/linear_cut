import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { siteConfig, indexingFiles } from '../src/site.ts';
import { languages, pathFor } from '../src/i18n/shared.ts';
import { pageCopy } from '../src/i18n/page.ts';

const site = siteConfig(process.env);
const { base, origin } = site;
const files = readdirSync('dist', { recursive: true }).filter((f) => statSync(join('dist', f)).isFile());
const text = (f) => readFileSync(join('dist', f), 'utf8');
const worker = files.find((f) => f.match(/worker[-.].+\.js$/));
const mark = files.find((f) => /\/liner-mark\.[\w-]+\.png$/.test(f));
assert.ok(worker, 'Missing Worker');
assert.ok(mark && files.filter((f) => f.endsWith('.png')).length === 8, 'Expected eight local PNGs');
const special = indexingFiles(site);
for (const [file, contents] of Object.entries(special)) assert.equal(text(file), contents);
const pages = new Map(site.routes.map(({ lang }) => [pathFor('/', lang).slice(1) + 'index.html', lang]));
assert.deepEqual(files.filter((f) => f.endsWith('.html')).sort(), ['404.html', ...pages.keys()].sort());

function checkPage(file, html) {
  const locale = pages.get(file);
  const head = html.split('</head>')[0];
  const robots = locale ? site.robots : 'noindex,nofollow';
  assert.ok(html.includes(`<html lang="${locale ?? 'ru'}"`), file);
  assert.ok(head.includes(`rel="icon" type="image/png" sizes="64x64" href="${base}favicon.png"`), file);
  assert.deepEqual(head.match(/<meta name="robots"[^>]*>/g), [
    `<meta name="robots" content="${robots}">`,
  ]);
  assert.equal(html.match(/<h1\b/g)?.length, 1, file);
  const expected = [];
  if (locale) {
    const copy = pageCopy(locale);
    const canonical = site.url(locale);
    assert.ok(head.includes(`<title>${copy.title}</title>`));
    assert.ok(head.includes(`<meta name="description" content="${copy.description}">`));
    assert.ok(html.includes(`<h1>${copy.heading}</h1>`) && html.includes(copy.calculate));
    const other = locale === 'ru' ? 'en' : 'ru';
    assert.ok(html.includes(`id="language" href="${pathFor(base, other)}" hreflang="${other}"`));
    const schema = JSON.parse(
      head.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? 'null',
    );
    assert.equal(schema['@type'], 'WebApplication');
    assert.equal(schema.inLanguage, locale);
    assert.equal(schema.name, copy.brand);
    assert.equal(schema.url, canonical);
    assert.equal(schema.description, copy.description);
    assert.ok(head.includes(`property="og:title" content="${copy.title}"`));
    if (canonical) {
      expected.push(`<link rel="canonical" href="${canonical}">`);
      for (const { lang, href } of site.alternates)
        expected.push(`<link rel="alternate" hreflang="${lang}" href="${href}">`);
      assert.ok(head.includes(`property="og:url" content="${canonical}"`));
      assert.ok(head.includes(`property="og:image" content="${origin + base + mark}"`));
    }
  }
  // Permit only these exact head links. External assets, scripts and UI links remain forbidden.
  assert.deepEqual(head.match(/<link rel="(?:canonical|alternate)"[^>]*>/g) ?? [], expected);
  for (const tag of expected) html = html.replace(tag, '');
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (url.startsWith('#')) {
      assert.ok(html.includes(`id="${url.slice(1)}"`), `Missing target ${url}`);
      continue;
    }
    if (site.routes.some(({ lang }) => url === pathFor(base, lang))) continue;
    assert.ok(url.startsWith(base) && files.includes(url.slice(base.length)), `Bad local path ${url}`);
  }
  return html;
}

let workerLinked = false;
for (const f of files) {
  assert.doesNotMatch(f, /asset_inbox|prototypes|\.git|node_modules/i);
  if (Object.hasOwn(special, f)) continue;
  assert.match(extname(f), /^\.(?:html|css|js|png|webp|ico)$/);
  if (!/\.(?:html|css|js)$/.test(f)) continue;
  const src = f.endsWith('.html') ? checkPage(f, text(f)) : text(f);
  assert.doesNotMatch(
    src,
    /svg|@font-face|\.woff2?|\.ttf|\.otf|\.eot|\.eps\b|\.emf\b|\.wmf\b|\.ai\b|data:image|asset_inbox|prototypes\/|<object\b|<embed\b|<iframe\b/i,
    f,
  );
  assert.doesNotMatch(src, /(?:(?:src|href)\s*=|url\(|@import)\s*["']?(?:https?:)?\/\//i, f);
  if (src.includes(base + worker)) workerLinked = true;
}
assert.ok(workerLinked);
console.log(
  `Checked ${files.length} files, base ${base}, Worker, local references, ${site.mode} metadata and graphic policy.`,
);
