import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const classes = tag => tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];

const groups = html => [...html.matchAll(/<section\b[^>]*id="(?:ecosystem|government)"[^>]*>.*?<\/section>/gs)];
const visibleText = section => [...section.matchAll(/>([^<>]+)</g)].map(([, text]) => text.trim()).filter(Boolean);

for (const [home, compliance, eyebrow, closing, regulator, guidance] of [
  ['/', '/compliance/', 'Ecosystem', 'Explore our solutions',
    'In the United States, Federal Communications Commission (FCC) rules set caller ID authentication requirements for voice service providers.',
    'Assess where providers sign and verify caller ID information on IP calls to help identify possible spoofing. A verified signature alone does not establish the caller’s intent.'],
  ['/es/', '/es/cumplimiento/', 'Ecosistema', 'Explora nuestras soluciones',
    'En Estados Unidos, la Comisión Federal de Comunicaciones (FCC) establece requisitos de autenticación del identificador de llamadas para los proveedores de servicios de voz.',
    'Evalúa dónde firman y verifican los proveedores el identificador de llamadas IP para detectar posibles suplantaciones. Una firma verificada por sí sola no acredita la intención de quien llama.'],
]) {
  test(`${compliance} mentions the FCC only as regulator in the STIR/SHAKEN guidance`, () => {
    const html = readFileSync(`dist${compliance}index.html`, 'utf8');
    const paragraph = html.match(/>STIR\/SHAKEN<\/h3><\/div><p\b[^>]*>([^<]+)<\/p>/)?.[1];
    assert.equal(paragraph, `${regulator} ${guidance}`);
    assert.equal(html.match(/\bFCC\b/g)?.length, 1);
  });

  for (const route of [home, compliance]) {
    test(`${route} shows only the six ecosystem marks without a government group`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strips = groups(html);
      assert.equal(strips.length, 1);
      assert.ok(!/\b(?:government|gobierno)\b/i.test(html));
      const [{ 0: strip, index }] = strips;
      assert.match(strip, /aria-labelledby="ecosystem-heading"/);
      assert.deepEqual(visibleText(strip), [eyebrow]);
      assert.doesNotMatch(strip, /<(?:a|svg)\b/);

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
        assert.ok(!/\bFCC\b/.test(html));
        assert.match(html, /<section\b[^>]*id="integrated-offer"[^>]*>(?:(?!<\/section>).)*<\/section>\s*<section\b[^>]*id="ecosystem"/s);
      } else {
        assert.ok(html.indexOf('STIR/SHAKEN') < index);
        assert.ok(html.indexOf(`>${closing}</h2>`) >= index + strip.length);
      }
    });

    test(`${route} reserves uniform ecosystem cell heights and applies one ink treatment to all six marks`, () => {
      const html = readFileSync(`dist${route}index.html`, 'utf8');
      const strip = groups(html).map(([section]) => section).join('');
      const cells = [...strip.matchAll(/(<li\b[^>]*>)(.*?)<\/li>/gs)];
      assert.equal(cells.length, 6);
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
