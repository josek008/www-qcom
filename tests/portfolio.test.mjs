import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const paths = {
  en: ['solutions','features','fintech','lifeline','industries','compliance','pricing','contact','blog','legal/privacy','legal/terms'].map(s => `/${s}/`),
  es: ['soluciones','capacidades','fintech','lifeline','industrias','cumplimiento','cotizaciones','contacto','blog','legal/privacidad','legal/terminos'].map(s => `/es/${s}/`),
};
for (const lang of ['en','es']) {
  const es = lang === 'es';
  const phrases = es ? [
    ['VoIP mayorista','VoIP minorista','SIP','BYOC','Números gratuitos','DID','A2P','P2P','Flash Call','PBX','WebRTC','Enrutamiento','IA','CLEC','STIR/SHAKEN','Fintech','no determina la elegibilidad','Planificar el lanzamiento de Lifeline'],
    ['Enrutamiento','Aprovisionamiento','Análisis','Infraestructura'],
    ['Aprovisionamiento','pagos','finanzas integradas','API','Flash Call','Conectividad'],
  ] : [
    ['Wholesale VoIP','Retail VoIP','SIP','BYOC','Toll-free','DID','A2P','P2P','Flash Call','PBX','WebRTC','Intelligent routing','AI','CLEC','STIR/SHAKEN','Fintech','does not determine eligibility','Discuss Your Lifeline Market Launch'],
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
      assert.equal(main.match(/data-status="proposed"/g)?.length, count);
      assert.equal(main.split(es ? 'Servicio propuesto' : 'Proposed service').length - 1, count);
    });
  }
}
