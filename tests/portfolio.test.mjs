import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const paths = {
  en: ['solutions','features','fintech','lifeline','industries','compliance','pricing','contact','blog','legal/privacy','legal/terms'].map(s => `/${s}/`),
  es: ['soluciones','capacidades','fintech','lifeline','industrias','cumplimiento','cotizaciones','contacto','blog','legal/privacidad','legal/terminos'].map(s => `/es/${s}/`),
};
for (const lang of ['en','es']) {
  const es = lang === 'es';
  const phrases = es ? [
    ['Servicios de voz para operadores','Voz para empresas','SIP','BYOC','MVNO','DID','A2P','P2P','Flash Call','PBX','WebRTC','Enrutamiento','OSS/BSS','CLEC','STIR/SHAKEN','Fintech','no determina la elegibilidad','Planificar el lanzamiento de Lifeline'],
    ['Enrutamiento','Aprovisionamiento','Análisis','Infraestructura'],
    ['Aprovisionamiento','pagos','finanzas integradas','API','Flash Call','Conectividad'],
  ] : [
    ['Carrier Voice Services','Business Voice','SIP','BYOC','MVNO','DID','A2P','P2P','Flash Call','PBX','WebRTC','Intelligent routing','OSS/BSS','CLEC','STIR/SHAKEN','Fintech','does not determine eligibility','Discuss Your Lifeline Market Launch'],
    ['Routing','Provisioning','Analytics','Infrastructure'],
    ['Provisioning','payments','embedded finance','API','Flash Call','Connectivity'],
  ];
  for (const [index, words] of phrases.entries()) {
    const path = paths[lang][index];
    test(`${path} localized portfolio, actions and metadata`, () => {
      const html = readFileSync(`dist${path}index.html`, 'utf8');
      const [header, body] = html.split('<main');
      const [main, footer] = body.split('</main>');
      for (const link of paths[lang]) {
        assert.ok(footer.includes(`href="${link}"`), link);
        if (!link.includes('/legal/')) assert.ok(header.includes(`href="${link}"`), link);
      }
      for (const code of ['en','es','x-default']) {
        const href = paths[code === 'es' ? 'es' : 'en'][index];
        assert.ok(header.includes(`hreflang="${code}" href="https://quantumcom.tech${href}"`));
        if (code !== 'x-default') for (const area of [header, footer]) assert.ok(area.includes(`href="${href}" lang="${code}"`));
      }
      assert.ok(header.includes(`rel="canonical" href="https://quantumcom.tech${path}"`));
      words.push(index === 2 ? (es ? 'Hablar de una integración' : 'Discuss an Integration') : (es ? 'Solicitar cotización' : 'Request a Quote'));
      for (const word of words) assert.ok(main.includes(word), word);
      const count = main.match(/<article\b/g)?.length;
      assert.ok(count >= [16,4,5][index]);
      assert.equal(main.match(/data-status="available"/g)?.length, count);
      assert.equal(main.split(es ? 'Servicio propuesto' : 'Proposed service').length - 1, 0);
    });
  }
}

for (const [lang, routes] of Object.entries(paths)) {
  const es = lang === 'es';
  const home = es ? '/es/' : '/';
  const read = path => readFileSync(`dist${path}index.html`, 'utf8');
  const main = path => read(path).split('<main')[1].split('</main>')[0];

  test(`${lang} public catalog and metadata omit retired offers and proposals`, () => {
    for (const path of [home, ...routes, home + 'legal/']) {
      const retired = /toll[\s-]*free|números? gratuitos?|ai[\s-]*dialing|marcación[^<.]*\bIA\b|propos(?:al|ed)|propuest[oa]/i;
      assert.ok(!retired.test(read(path)), path);
    }
  });
  test(`${lang} fintech integrations use third-party providers`, () => {
    for (const path of [home, routes[0], routes[2], routes[4]]) {
      const copy = main(path);
      const terms = es ? /pagos[^<.]*finanzas integradas[^<.]*terceros/i : /payments[^<.]*embedded finance[^<.]*third parties/i;
      assert.ok(terms.test(copy), path);
    }
  });
  test(`${lang} provisioning covers network activation and operations`, () => {
    for (const path of [home, routes[0], routes[1], routes[4]]) {
      const copy = main(path);
      const terms = path === home ? ['CLEC','MVNO','SIP','OSS/BSS','API']
        : ['CLEC','MVNO','DID','SIP','OSS/BSS','API', ...(es ? ['portabilidad','incidencias'] : ['porting','incident'])];
      for (const term of terms) {
        assert.ok(copy.includes(term), path + term);
      }
    }
  });
  test(`${lang} commercial focus is distinct from US Lifeline service areas`, () => {
    const coverage = es
      ? 'Atendemos a empresas en todo Estados Unidos y en España, México y Colombia. La disponibilidad depende del servicio y la zona.'
      : 'We serve businesses across the United States and in Spain, Mexico and Colombia. Availability depends on the service and location.';
    for (const path of [home, routes[4]]) {
      assert.ok(main(path).includes(coverage), `${path} is missing nationwide coverage copy`);
    }
    for (const path of [home, routes[0], routes[3], routes[4]]) {
      assert.ok(main(path).includes(es ? 'Estados Unidos' : 'United States'), path);
    }
  });
}

test('built HTML omits state-specific markets in both locales', () => {
  // Legal pages can name a jurisdiction without describing a commercial market.
  const pages = readdirSync('dist', { recursive: true })
    .filter(file => file.endsWith('.html') && !/^(?:es\/)?legal\//.test(file));
  assert.ok(pages.includes('index.html'));
  assert.ok(pages.includes('es/index.html'));
  const stateName = /\b(?:Florida|New York|Nueva York)\b/i;
  const violations = [];
  for (const file of pages) {
    const html = readFileSync(`dist/${file}`, 'utf8');
    const outsidePostalAddress = html.replace(/<address\b[^>]*>[\s\S]*?<\/address>/gi, address =>
      address.replace(/Miami, (?:FL|Florida) 33137, United States/i, ''));
    const match = outsidePostalAddress.match(stateName);
    if (match) violations.push(`${file}: ${match[0]}`);
  }
  assert.deepEqual(violations, []);
});
