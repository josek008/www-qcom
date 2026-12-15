import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const classes = tag => tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];

for (const [home, compliance, eyebrow, closing] of [
  ['/', '/compliance/', 'Ecosystem', 'Explore our solutions'],
  ['/es/', '/es/cumplimiento/', 'Ecosistema', 'Explora nuestras soluciones'],
]) {
  for (const route of [home, compliance]) {
    test(`${route} shows the localized ecosystem and seven ordered marks in the intended position`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strips = [...html.matchAll(/<section\b[^>]*id="ecosystem"[^>]*>(.*?)<\/section>/gs)];
      assert.equal(strips.length, 1, 'Expected one ecosystem strip');
      const [{ 1: strip, index }] = strips;
      assert.deepEqual([...strip.matchAll(/>([^<>]+)</g)].map(([, text]) => text.trim()).filter(Boolean), [eyebrow, 'FCC']);
      assert.doesNotMatch(strip, /<(?:a|svg)\b/);

      const images = [...strip.matchAll(/<img\b[^>]*>/g)].map(([tag]) => tag);
      assert.deepEqual(images.map(tag => tag.match(/\balt="([^"]*)"/)?.[1]?.replaceAll('&amp;', '&')),
        ['Somos', 'ITG', 'AT&T', 'Meta', 'Visa', 'USAC']);
      assert.ok(strip.indexOf('>FCC<') > strip.lastIndexOf('<img'), 'FCC must be a text mark after USAC');
      for (const image of images) {
        const src = image.match(/\bsrc="([^"]+)"/)?.[1];
        assert.match(src, /^\/(?!\/)[^?#]*\.(?:svg|webp|png)$/);
        assert.doesNotMatch(src, /fcc|seal/i);
        assert.ok(existsSync(`dist${src}`), `Missing local asset ${src}`);
        assert.match(image, /\bwidth="[1-9]\d*"/);
        assert.match(image, /\bheight="[1-9]\d*"/);
      }

      if (route === home) {
        assert.match(html, /<section\b[^>]*id="integrated-offer"[^>]*>(?:(?!<\/section>).)*<\/section>\s*<section\b[^>]*id="ecosystem"/s);
      } else {
        assert.ok(html.indexOf('STIR/SHAKEN') < index);
        assert.ok(html.indexOf(`>${closing}</h2>`) >= index + strips[0][0].length);
      }
    });

    test(`${route} reserves uniform ecosystem cell heights and applies one ink treatment to all seven marks`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strip = html.match(/<section\b[^>]*id="ecosystem"[^>]*>.*?<\/section>/s)[0];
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
      assert.match(css, /\.mark-ink[^{},]*\{(?=[^{}]*\bopacity:)(?=[^{}]*\bfilter:\s*brightness\(0\)\s*invert\()/);
    });
  }
}
