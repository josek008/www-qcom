import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const pages = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html'));
const read = file => readFileSync(`dist/${file}`, 'utf8');

test('all built HTML omits retired voice terminology and registered marks', () => {
  assert.ok(pages.includes('index.html') && pages.includes('es/index.html'));
  const forbidden = /voip|wholesale voice|voz mayorista|®|&reg;|&#0*174;|&#x0*ae;/i;
  const violations = pages.flatMap(file => {
    const match = read(file).match(forbidden);
    return match ? [`${file}: ${match[0]}`] : [];
  });
  assert.deepEqual(violations, []);
});

for (const lang of ['en', 'es']) {
  test(`${lang} content pages show the trademark first in the hero and localize the footer`, () => {
    const localizedPages = pages.filter(file => file.startsWith('es/') === (lang === 'es') && file.endsWith('index.html'));
    assert.ok(localizedPages.length > 1);
    const rights = lang === 'es'
      ? 'Todos los derechos reservados. Quantum Com™ es una marca de Quantum Com LLC.'
      : 'All rights reserved. Quantum Com™ is a trademark of Quantum Com LLC.';
    const legal = `© ${new Date().getFullYear()} Quantum Com LLC. ${rights}`;

    for (const file of localizedPages) {
      const html = read(file);
      const [head] = html.split('</head>');
      const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1];
      const footer = html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1];
      assert.ok(main && footer, file);
      assert.match(main, /<span\b[^>]*>Quantum Com™<\/span>/, file);
      assert.equal(main.match(/Quantum Com[^<]*/)?.[0], 'Quantum Com™', file);
      assert.ok(main.indexOf('Quantum Com™') < main.indexOf('<h1'), file);
      assert.ok(footer.includes(legal), file);
      assert.doesNotMatch(head, /™|&trade;|&#8482;/, file);
      assert.doesNotMatch(html, /Quantum Com™ LLC|alt="[^"]*™/, file);
    }
  });
}
