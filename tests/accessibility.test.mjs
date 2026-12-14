import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const lang of ['en', 'es']) {
  const es = lang === 'es';
  const page = (path = '') => readFileSync(`dist/${es ? 'es/' : ''}${path}index.html`, 'utf8');
  test(`${lang} keyboard bypass and labeled navigation`, () => {
    const html = page();
    const first = html.split('<body>')[1].match(/<a\b[^>]*>.*?<\/a>/s)[0];
    assert.ok(first.includes('href="#main"') && first.includes(es ? 'Saltar al contenido' : 'Skip to content'));
    assert.ok(/<main id="main" tabindex="-1"/.test(html));
    const navs = html.match(/<nav\b[^>]*>/g);
    assert.ok(navs.length >= 2 && navs.every(nav => /aria-label="[^"]+"/.test(nav)));
    const arrows = page('legal/').split('<main')[1].split('</main>')[0].match(/<svg\b[^>]*>/g);
    assert.equal(arrows?.length, 2);
    assert.ok(arrows.every(icon => icon.includes('aria-hidden="true"')));
  });
  test(`${lang} compact Lifeline products and metrics match the full proposal`, () => {
    const cells = html => [...html.matchAll(/<td\b[^>]*>.*?<\/strong>(.*?)<\/td>/gs)].map(match => match[1].trim());
    const full = cells(page('lifeline/').split('</main>')[0]);
    const compact = cells(page().split('<dialog')[1]);
    assert.equal(full.length, 9);
    assert.equal(compact.length, 9);
    for (const index of [0, 2, 3, 5, 6, 8]) assert.equal(compact[index], full[index]);
  });
}
