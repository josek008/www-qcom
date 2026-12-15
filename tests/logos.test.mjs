import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

for (const [home, compliance, eyebrow, explore] of [
  ['/', '/compliance/', 'Ecosystem', 'Explore telecom solutions'],
  ['/es/', '/es/cumplimiento/', 'Ecosistema', 'Ver soluciones de telecomunicaciones'],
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
        assert.ok(html.indexOf(`>${explore}</a>`) >= index + strips[0][0].length);
      }
    });
  }
}
