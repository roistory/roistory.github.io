import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : path.endsWith('.md') ? [path] : [];
  });
}
const root = 'src/content';
test('Korean and English content have matching paths and metadata', () => {
  const ko = markdownFiles(join(root, 'ko')).map(p => relative(join(root, 'ko'), p)).sort();
  const en = markdownFiles(join(root, 'en')).map(p => relative(join(root, 'en'), p)).sort();
  assert.deepEqual(ko, en);
  assert.ok(ko.length > 0);
  for (const lang of ['ko', 'en']) for (const path of markdownFiles(join(root, lang))) {
    const text = readFileSync(path, 'utf8');
    assert.match(text, /^---\r?\n[\s\S]*?\r?\n---/, path);
    assert.match(text, /^title:/m, path);
    assert.match(text, /^summary:/m, path);
  }
});
test('static build includes language homes and primary sections', () => {
  for (const lang of ['ko', 'en']) for (const page of ['', 'portfolio', 'resume', 'blog']) {
    assert.ok(existsSync(join('dist', lang, page, 'index.html')), `${lang}/${page}`);
  }
});
test('portfolio is listed without role filters', () => {
  for (const lang of ['ko', 'en']) for (const page of ['', 'portfolio']) {
    const html = readFileSync(join('dist', lang, page, 'index.html'), 'utf8');
    assert.doesNotMatch(html, /class="role-filters"/);
    assert.ok(html.includes('/portfolio/pm/multilingual/'));
    assert.ok(html.includes('/portfolio/fde/diagnostic-validation/'));
  }
});
test('built pages link to existing local files and sections', () => {
  const dist = 'dist';
  const htmlFiles = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : path.endsWith('.html') ? [path] : [];
  });
  for (const file of htmlFiles(dist)) {
    const html = readFileSync(file, 'utf8');
    const prefix = (process.env.BASE_PATH || '').replace(/\/$/, '');
    const pagePath = prefix + '/' + relative(dist, file).replaceAll(String.fromCharCode(92), '/').replace(/index\.html$/, '');
    for (const match of html.matchAll(/\bhref="([^"]*)"/g)) {
      const href = match[1].replaceAll('&amp;', '&');
      if (!href || /^(?:[a-z]+:|\/\/)/i.test(href)) continue;
      const target = new URL(href, 'https://local.test' + pagePath);
      const decoded = decodeURIComponent(target.pathname);
      const pathname = prefix && decoded.startsWith(prefix + '/') ? decoded.slice(prefix.length) : decoded;
      const local = join(dist, pathname, pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(local), `${file}: ${href}`);
      if (target.hash && local.endsWith('.html')) {
        const id = decodeURIComponent(target.hash.slice(1));
        const destination = readFileSync(local, 'utf8');
        assert.ok(destination.includes(`id="${id}"`), `${file}: missing #${id}`);
      }
    }
  }
});
