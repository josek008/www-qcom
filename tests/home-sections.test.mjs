import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const lang of ['en', 'es']) {
  const es = lang === 'es';
  const base = es ? '/es/' : '/';
  test(`${lang} home continues after the pillars with localized offers and sales links`, () => {
    const html = readFileSync(`dist${base}index.html`, 'utf8');
    const sections = html.split('id="Lifeline"')[1].split('</article>')[1].split('</main>')[0];
    const slugs = es
      ? ['fintech', 'lifeline', 'soluciones', 'cotizaciones', 'capacidades', 'cumplimiento', 'industrias', 'contacto', 'cotizaciones']
      : ['fintech', 'lifeline', 'solutions', 'pricing', 'features', 'compliance', 'industries', 'contact', 'pricing'];
    assert.deepEqual([...sections.matchAll(/href="([^"]+)"/g)].map(m => m[1]), slugs.map(s => `${base}${s}/`));
    const phrases = es
      ? ['pagos', 'finanzas integradas', 'Lanzamiento local', 'Captación y activación', 'Atención y retención', 'no determina la elegibilidad', 'STIR/SHAKEN', 'Contactar a ventas', 'Solicitar cotización']
      : ['payments', 'embedded finance', 'Market launch', 'Acquisition and activation', 'Customer care and retention', 'does not determine eligibility', 'STIR/SHAKEN', 'Contact Sales', 'Request a Quote'];
    for (const phrase of phrases) assert.ok(sections.includes(phrase), phrase);
    assert.equal(sections.split(es ? 'Servicio propuesto' : 'Proposed service').length - 1, 0);
    assert.doesNotMatch(sections, /blog/i);
  });

  test(`${lang} Telecom compact block follows both deep chapters and detail sections`, () => {
    const html = readFileSync(`dist${base}index.html`, 'utf8');
    const telecom = html.match(/<section\b[^>]*id="telecom-summary"[^>]*>.*?<\/section>/s);
    assert.ok(telecom, 'Missing compact Telecom summary');
    assert.match(telecom[0], es ? /Servicios de voz para operadores, aprovisionamiento para CLEC y MVNO/ : /Carrier Voice Services, CLEC &amp; MVNO provisioning/);
    assert.doesNotMatch(telecom[0], /<(?:ol|picture)\b|data-pillar-diagram/);
    for (const id of ['fintech-detail', 'lifeline-detail']) {
      const detail = html.match(new RegExp(`<section[^>]*id="${id}"[^>]*>.*?</section>`, 's'))?.[0];
      assert.ok(detail, id);
      assert.match(detail, /<picture\b/, id);
    }
    const markers = ['data-pillar-story="Fintech"', 'data-pillar-story="Lifeline"',
      'id="fintech-detail"', 'id="lifeline-detail"', 'id="telecom-summary"'];
    const positions = markers.map(marker => html.indexOf(marker));
    assert.ok(positions.every((position, i) => position > (positions[i - 1] ?? -1)), positions.join(', '));
  });
}
