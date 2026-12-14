import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function directLinks(html) {
  assert.match(html, /href="mailto:contact@quantumcom\.tech"[^>]*>contact@quantumcom\.tech<\/a>/);
  assert.match(html, /href="tel:\+17863953628"[^>]*>\+1 786 395 3628<\/a>/);
}

function identity(html) {
  for (const line of ['Quantum Com LLC', '3250 NE 1st Ave Unit 305', 'Miami, FL 33137, United States']) {
    assert.ok(html.includes(line), line);
  }
}

for (const [home, contact, quote] of [['/', '/contact/', '/pricing/'], ['/es/', '/es/contacto/', '/es/cotizaciones/']]) {
  const read = path => readFileSync(`dist${path}index.html`, 'utf8');
  const html = read(home);
  test(`${home} sales footer`, () => {
    const footer = html.split('<footer')[1].split('</footer>')[0];
    identity(footer);
    directLinks(footer);
  });
  test(`${home} organization`, () => {
    const org = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(org['@type'], 'Organization');
    assert.equal(org.name, 'Quantum Com LLC');
    assert.equal(org.url, 'https://quantumcom.tech/');
    assert.equal(org.logo, 'https://quantumcom.tech/brand/vector-file.svg');
    assert.equal(org.email, 'contact@quantumcom.tech');
    assert.equal(org.telephone, '+17863953628');
    assert.deepEqual(org.address, {
      '@type': 'PostalAddress', streetAddress: '3250 NE 1st Ave Unit 305',
      addressLocality: 'Miami', addressRegion: 'FL', postalCode: '33137', addressCountry: 'US',
    });
  });
  for (const path of [contact, quote]) {
    test(`${path} direct contact alongside same-origin submission`, () => {
      const main = read(path).split('<main')[1].split('</main>')[0];
      if (path === contact) identity(main);
      const form = main.match(/<form\b.*?<\/form>/s)[0];
      assert.match(form, /<form method="post" action="\/api\/contact"/);
      assert.ok(form.includes(`data-inquiry="${path === quote ? 'pricing' : 'contact'}"`));
      assert.match(form, /type="submit" disabled/);
      assert.doesNotMatch(form, /formaction=/);
      directLinks(form);
    });
  }
}
