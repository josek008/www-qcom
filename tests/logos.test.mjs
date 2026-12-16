import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const classes = tag => tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];

const groups = html => [...html.matchAll(/<section\b[^>]*id="(?:ecosystem|government)"[^>]*>.*?<\/section>/gs)];
const visibleText = section => [...section.matchAll(/>([^<>]+)</g)].map(([, text]) => text.trim()).filter(Boolean);

for (const [home, compliance, eyebrow, government, closing] of [
  ['/', '/compliance/', 'Ecosystem', 'Government', 'Explore our solutions'],
  ['/es/', '/es/cumplimiento/', 'Ecosistema', 'Gobierno', 'Explora nuestras soluciones'],
]) {
  for (const route of [home, compliance]) {
    test(`${route} separates the six ecosystem marks from the localized government group`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strips = groups(html);
      assert.equal(strips.length, 2, 'Expected separate ecosystem and government groups');
      const [{ 0: strip, index }, { 0: agency, index: agencyIndex }] = strips;
      assert.match(strip, /aria-labelledby="ecosystem-heading"/);
      assert.match(agency, /aria-labelledby="government-heading"/);
      assert.deepEqual(visibleText(strip), [eyebrow]);
      assert.deepEqual(visibleText(agency), [government, 'FCC']);
      assert.doesNotMatch(strip + agency, /<(?:a|svg)\b/);
      assert.doesNotMatch(agency, /<img\b/);
      assert.equal(html.slice(index + strip.length, agencyIndex).trim(), '');

      const images = [...strip.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
      assert.deepEqual(images.map(tag => tag.match(/\balt="([^"]*)"/)?.[1]?.replaceAll('&amp;', '&')),
        ['Somos', 'ITG', 'AT&T', 'Meta', 'Visa', 'USAC']);
      for (const image of images) {
        const src = image.match(/\bsrc="([^"]+)"/)?.[1];
        assert.match(src, /^\/(?!\/)[^?#]*\.(?:svg|webp|png)$/);
        assert.doesNotMatch(src, /fcc|seal/i);
        assert.ok(existsSync(`dist${src}`), `Missing local asset ${src}`);
        assert.match(image, /\bwidth="[1-9]\d*"/);
        assert.match(image, /\bheight="[1-9]\d*"/);
      }

      if (route === home) {
        assert.match(html, /<section\b[^>]*id="integrated-offer"[^>]*>(?:(?!<\/section>).)*<\/section>\s*<div\b[^>]*>\s*<section\b[^>]*id="ecosystem"/s);
      } else {
        assert.ok(html.indexOf('STIR/SHAKEN') < index);
        assert.ok(html.indexOf(`>${closing}</h2>`) >= agencyIndex + agency.length);
      }
    });

    test(`${route} reserves uniform ecosystem cell heights and applies one ink treatment to all seven marks`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strip = groups(html).map(([section]) => section).join('');
      const cells = [...strip.matchAll(/(<li\b[^>]*>)(.*?)<\/li>/gs)];
      assert.equal(cells.length, 7);
      for (const [, cell, content] of cells) {
        assert.ok(classes(cell).includes('mark-cell'));
        assert.doesNotMatch(cell, /style="[^"]*\bheight\s*:/);
        assert.match(content, /^\s*<span\b[^>]*class="(?:[^"]*\s)?mark-ink(?:\s[^"]*)?"[^>]*>/);
      }
      const css = [...html.matchAll(/<style\b[^>]*>(.*?)<\/style>/gs)].map(([, body]) => body).join('')
        + [...html.matchAll(/href="(\/_astro\/[^" ]+\.css)"/g)].map(([, href]) => readFileSync(`dist${href}`, 'utf8')).join('');
      assert.match(css, /\.mark-cell[^{},]*\{[^{}]*\bheight:\s*[\d.]+rem/);
      assert.ok(/\.mark-cell[^{},]*\{[^{}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(css),
        'The inner grid track must not expand to the USAC mark width');
      const ink = css.match(/\.mark-ink[^\s{},]*\{([^{}]+)\}/)?.[1] ?? '';
      assert.match(ink, /min-width:\s*0\b/, 'Wide logos must shrink below their intrinsic width');
      assert.match(ink, /max-width:\s*100%/);
      assert.match(css, /\.mark-ink[^{}]* img[^{},]*\{(?=[^{}]*\bwidth:\s*100%)(?=[^{}]*\bheight:\s*auto)/);
      assert.match(css, /\.mark-ink[^{},]*\{(?=[^{}]*\bopacity:)(?=[^{}]*\bfilter:\s*brightness\(0\)\s*invert\()/);
    });
  }
}
