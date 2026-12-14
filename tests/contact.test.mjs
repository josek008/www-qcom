import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = path => readFileSync(`dist${path}index.html`, 'utf8').split('<main')[1].split('</main>')[0];
for (const lang of ['en','es']) {
  const es = lang === 'es';
  const root = es ? '/es/' : '/';
  const contact = es ? '/es/contacto/' : '/contact/';
  const pricing = es ? '/es/cotizaciones/' : '/pricing/';
  for (const path of [contact, pricing]) {
    test(`${path} localized same-origin inquiry`, () => {
      const html = main(path);
      assert.ok(html.includes('<form method="post" action="/api/contact"'));
      assert.ok(html.includes('mailto:contact@quantumcom.tech'));
      assert.ok(html.includes('name="website"'));
      assert.ok(html.includes('<output aria-live="polite"'));
      for (const label of es ? ['Tipo de interés','Alianza','Correo empresarial','Empresa'] : ['Type of interest','Partnership','Work email','Company']) assert.ok(html.includes(label), label);
      for (const interest of ['Telecom','Fintech','Lifeline','Partnership']) assert.ok(html.includes(`value="${interest}"`));
      assert.match(html, /<label[^>]*>[^<]+<input type="email"[^>]*required/);
      assert.match(html, /<label[^>]*>[^<]+<textarea[^>]*required/);
      assert.match(html, /<button type="submit"[^>]*disabled/);
      assert.doesNotMatch(html, /No data will be sent|No se enviarán datos|\$\s*\d|\d+\s*USD/);
      if (path === pricing) {
        assert.match(html, /value="Telecom" selected/);
        assert.ok(html.includes(es ? 'Solicitar cotización' : 'Request a Quote'));
      }
    });
  }
  test(`${lang} sales and audience links reach the appropriate form`, () => {
    const home = main(root);
    assert.ok(home.split('id="solutions"')[0].includes(`href="${contact}"`));
    for (const audience of ['Telecom','Fintech','Lifeline']) {
      const href = audience === 'Telecom' ? pricing : `${contact}?interest=${audience}`;
      assert.ok(home.split(`id="${audience}"`)[1].split('</article>')[0].includes(`href="${href}"`), href);
      if (audience !== 'Telecom') assert.ok(main(`${root}${audience.toLowerCase()}/`).includes(`href="${href}"`));
    }
  });
}
