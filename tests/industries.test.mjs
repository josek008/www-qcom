import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const es of [false, true]) {
  const quote = es ? 'Solicitar cotización' : 'Request a Quote';
  const integration = es ? 'Hablar de una integración' : 'Discuss an Integration';
  const launch = es ? 'Planificar el lanzamiento de Lifeline' : 'Discuss Your Lifeline Market Launch';
  function page(en, spanish) {
    const path = es ? `/es/${spanish}/` : `/${en}/`;
    const html = readFileSync(`dist${path}index.html`, 'utf8');
    for (const [lang, target] of [['en', `/${en}/`], ['es', `/es/${spanish}/`], ['x-default', `/${en}/`]]) {
      assert.ok(html.includes(`hreflang="${lang}" href="https://quantumcom.tech${target}"`));
    }
    const main = html.split('<main')[1].split('</main>')[0];
    assert.ok(main.includes('data-status="available"'));
    return main;
  }
  function contains(html, words) {
    for (const word of words) assert.ok(html.includes(word), word);
  }
  const lang = es ? 'es' : 'en';
  test(`${lang} Lifeline service ties each ETC service to its metrics`, () => {
    const main = page('lifeline','lifeline');
    contains(main, [launch, ...(es ? ['procesos oficiales','no determina la elegibilidad','autorizado'] : ['official processes','does not determine eligibility','authorized'])]);
    const table = main.match(/<table\b.*?<\/table>/s)[0];
    assert.equal(table.match(/scope="col"/g).length, 3);
    const rows = table.split('<tbody')[1].match(/<tr\b.*?<\/tr>/gs);
    assert.equal(rows.length, 3);
    contains(rows[0], es ? ['Lanzamiento','Costo por contacto en zonas con cobertura','Canales que generan activaciones'] : ['Market launch','Cost per contact in serviceable areas','Channels generating activations']);
    contains(rows[1], es ? ['Captación','Conversión a servicio activo','Días hasta la activación','Puntos de abandono'] : ['Acquisition','Conversion to active service','Days to activation','Funnel drop-off points']);
    contains(rows[2], es ? ['Atención','Resolución en el primer contacto','Bajas tempranas','Hogares activos a los 90 días'] : ['Customer care','First-contact resolution','Early churn','Households still active at 90 days']);
  });
  test(`${lang} industries address each audience`, () => {
    contains(page('industries','industrias'), [quote, integration, launch, ...(es ? ['Operadores','Proveedores de servicios','Plataformas fintech','Instituciones financieras','Centros de contacto','Empresas'] : ['Carriers','Service providers','Fintech platforms','Financial institutions','Contact centers','Enterprises'])]);
  });
  test(`${lang} compliance topics and telecom CTA`, () => {
    contains(page('compliance','cumplimiento'), [quote,'STIR/SHAKEN','DNO', ...(es ? ['identificador de llamadas','numeración','llamadas entrantes'] : ['caller ID','numbering','inbound calls'])]);
  });
  test(`${lang} home retains compact Lifeline service in contact dialog`, () => {
    const dialog = readFileSync(`dist/${es ? 'es/' : ''}index.html`, 'utf8').split('<dialog')[1];
    contains(dialog, ['<table', es ? 'Apoyo en la inscripción oficial del ETC' : 'Guidance through official ETC enrollment']);
  });
}
