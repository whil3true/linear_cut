import test from 'node:test';
import assert from 'node:assert/strict';
import { siteConfig, indexingFiles } from '../src/site.ts';

const release = {
  INDEX_MODE: 'RELEASE',
  BASE_PATH: '/',
  SITE_ORIGIN: 'https://example.org',
  APPROVED_DOMAIN: 'example.org',
};

test('preview never publishes indexing files, even when rehearsing an approved origin', () => {
  const site = siteConfig({});
  assert.equal(site.mode, 'PREVIEW');
  assert.equal(site.url('ru'), 'https://whil3true.github.io/linear_cut/');
  assert.equal(site.url('en'), site.url('ru') + 'en/');
  assert.equal(site.robots, 'noindex,nofollow');
  assert.deepEqual(indexingFiles(site), {});
  const rehearsal = siteConfig({ ...release, INDEX_MODE: 'PREVIEW' });
  assert.equal(rehearsal.robots, 'noindex,nofollow');
  assert.deepEqual(indexingFiles(rehearsal), {});
  assert.equal(siteConfig({ BASE_PATH: '/' }).origin, undefined);
});

test('release requires a matching explicit HTTPS origin, custom hostname and root path', () => {
  for (const options of [
    { INDEX_MODE: 'release' },
    { INDEX_MODE: 'RELEASE' },
    { ...release, APPROVED_DOMAIN: undefined },
    { ...release, SITE_ORIGIN: undefined },
    { ...release, BASE_PATH: undefined },
    { ...release, BASE_PATH: '/linear_cut' },
    { ...release, APPROVED_DOMAIN: 'other.org' },
    { BASE_PATH: '/../' },
    { BASE_PATH: '//example.org/' },
    ...[
      'http://example.org',
      'https://user@example.org',
      'https://example.org:443',
      'https://example.org/path',
      'https://example.org?x',
      'https://example.org/#x',
    ].map((SITE_ORIGIN) => ({ ...release, SITE_ORIGIN })),
    ...[
      '',
      'localhost',
      'github.io',
      'whil3true.github.io',
      'a.local',
      'a.invalid',
      '127.0.0.1',
      '-bad.org',
      'bad-.org',
      'bad..org',
      'example.org/path',
      'example.org\n',
    ].map((APPROVED_DOMAIN) => ({
      ...release,
      APPROVED_DOMAIN,
      SITE_ORIGIN: 'https://' + APPROVED_DOMAIN,
    })),
  ])
    assert.throws(() => siteConfig(options), JSON.stringify(options));
});

test('release includes only the two canonical tool URLs and allows crawling', () => {
  const site = siteConfig(release);
  assert.equal(site.robots, 'index,follow');
  const files = indexingFiles(site);
  assert.equal(
    files['robots.txt'],
    'User-agent: *\nAllow: /\nSitemap: https://example.org/sitemap.xml\n',
  );
  assert.deepEqual(
    [...files['sitemap.xml']!.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    ['https://example.org/', 'https://example.org/en/'],
  );
  assert.deepEqual(
    site.alternates.map((a) => [a.lang, a.href]),
    [
      ['ru', 'https://example.org/'],
      ['en', 'https://example.org/en/'],
      ['x-default', 'https://example.org/'],
    ],
  );
});
