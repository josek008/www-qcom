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
      ? ['soluciones', 'fintech', 'lifeline', 'capacidades', 'cumplimiento', 'industrias', 'contacto', 'cotizaciones']
      : ['solutions', 'fintech', 'lifeline', 'features', 'compliance', 'industries', 'contact', 'pricing'];
    assert.deepEqual([...sections.matchAll(/href="([^"]+)"/g)].map(m => m[1]), slugs.map(s => `${base}${s}/`));
    const phrases = es
      ? ['VoIP mayorista', 'Números gratuitos', 'pagos', 'finanzas integradas', 'Lanzamiento local', 'Captación y activación', 'Atención y retención', 'no determina la elegibilidad', 'STIR/SHAKEN', 'Contactar a ventas', 'Solicitar cotización']
      : ['Wholesale VoIP', 'Toll-free numbers', 'payments', 'embedded finance', 'Market launch', 'Acquisition and activation', 'Customer care and retention', 'does not determine eligibility', 'STIR/SHAKEN', 'Contact Sales', 'Request a Quote'];
    for (const phrase of phrases) assert.ok(sections.includes(phrase), phrase);
    assert.equal(sections.split(es ? 'Servicio propuesto' : 'Proposed service').length - 1, 4);
    assert.doesNotMatch(sections, /blog/i);
  });
}
