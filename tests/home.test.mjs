// Run against the static output after npm run build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const read = path => readFileSync(`dist/${path}`, 'utf8');
for (const lang of ['en', 'es']) {
  const es = lang === 'es';
  const path = es ? 'es/' : '';
  test(`${lang} routing core and contact preview`, () => {
    const html = read(`${path}index.html`);
    assert.ok(html.includes(`lang="${lang}"`));
    for (const label of es ? ['Ver soluciones', 'Solicitar cotización', 'Hablar de una integración', 'Planificar el lanzamiento de Lifeline', 'Tipo de interés', 'No se enviarán datos'] : ['Explore Solutions', 'Request a Quote', 'Discuss an Integration', 'Discuss Your Lifeline Market Launch', 'Type of interest', 'No data will be sent']) assert.ok(html.includes(label), label);
    assert.match(html, /<fieldset disabled/);
    assert.match(html, /<table\b/);
    assert.equal(html.match(/<article\b/g)?.length, 3);
    for (const id of ['solutions','Telecom','Fintech','Lifeline']) {
      assert.ok(html.includes(`href="#${id}"`));
      assert.ok(html.includes(`id="${id}"`));
    }
    assert.equal(html.match(/data-status="available"/g)?.length, 3);
    assert.ok(!html.includes('#preview'));
  });
  test(`${lang} search metadata`, () => {
    const html = read(`${path}index.html`);
    for (const key of ['hreflang="es"','hreflang="en"','Organization','og:image','name="description"',`rel="canonical" href="https://quantumcom.tech/${path}"`]) assert.ok(html.includes(key), key);
    assert.ok(read('sitemap-0.xml').includes(`<loc>https://quantumcom.tech/${path}</loc>`));
  });
}
test('public icons, social image and crawl policy', async () => {
  assert.ok(read('robots.txt').includes('Sitemap: https://quantumcom.tech/sitemap-index.xml'));
  for (const size of [32,180,512,'og']) {
    const social = size === 'og';
    const {width,height} = await sharp(`dist/brand/${social ? 'og' : `favicon-${size}`}.png`).metadata();
    assert.deepEqual([width,height], social ? [1200,630] : [size,size]);
  }
});
