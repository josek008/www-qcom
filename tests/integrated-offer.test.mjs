import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(`dist${path}index.html`, 'utf8');
const section = (html, id) => html.match(new RegExp(`<section\\b[^>]*id="${id}"[^>]*>.*?</section>`, 's'))?.[0];
const links = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)]
  .map(([, href, label]) => [href, label.trim()]);

for (const [base, solutions, features, contact, heading, core, sales, works, scenarios] of [
  ['/', 'solutions', 'features', 'contact', 'One partner across fintech, Lifeline and telecom', 'Your project', 'Contact Sales', 'Works with', [
    ['A fintech app', 'phone verification', 'messaging', 'voice for customer support'],
    ['An ETC launching Lifeline', 'market launch', 'activation team', 'carrier voice', 'number provisioning', 'official enrollment process'],
    ['An MVNO or CLEC adding financial services', 'provisioning', 'OSS/BSS automation', 'third-party payments integration'],
  ]],
  ['/es/', 'soluciones', 'capacidades', 'contacto', 'Un solo socio para fintech, Lifeline y telecomunicaciones', 'Tu proyecto', 'Contactar a ventas', 'Se combina con', [
    ['Una app fintech', 'verificación telefónica', 'mensajería', 'voz para atención al cliente'],
    ['Un ETC que lanza Lifeline', 'lanzamiento local', 'equipo de activación', 'voz para operadores', 'aprovisionamiento de números', 'proceso oficial de inscripción'],
    ['Un MVNO o CLEC que incorpora servicios financieros', 'aprovisionamiento', 'automatización de OSS/BSS', 'integración de pagos mediante terceros'],
  ]],
]) {
  const telecom = `${base}${solutions}/#telecom`;
  const areas = ['Fintech', 'Lifeline', 'Telecom'];
  const targets = [`${base}fintech/`, `${base}lifeline/`, telecom];
  test(`${base} connects the three pillars directly after their cards and illustrates three project scenarios`, () => {
    const html = read(base);
    const offer = section(html, 'integrated-offer');
    assert.ok(offer, 'Missing integrated offer');
    assert.match(html, /<article\b[^>]*id="Telecom"[^>]*>(?:(?!<\/article>).)*<\/article>\s*<\/div>\s*<section\b[^>]*id="integrated-offer"/s);
    assert.ok(offer.includes(heading));
    const diagram = offer.match(/<svg\b[^>]*data-integration-diagram[^>]*>.*?<\/svg>/s)?.[0];
    assert.ok(diagram, 'Missing integrated diagram');
    assert.match(diagram, /<svg\b[^>]*aria-hidden="true"/);
    const labels = [...diagram.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(([, label]) => label);
    assert.deepEqual(labels, [...areas, core]);
    assert.equal((diagram.match(/class="home-route-reveal"/g) ?? []).length, 3);
    const cards = [...offer.matchAll(/<li\b[^>]*>.*?<\/li>/gs)].map(([card]) => card);
    assert.equal(cards.length, 3);
    scenarios.forEach((phrases, index) => phrases.forEach(phrase => assert.ok(cards[index].includes(phrase), phrase)));
    assert.deepEqual(links(offer), [[`${base}${contact}/?interest=Partnership`, sales]]);
    assert.equal((offer.match(/<a\b/g) ?? []).length, 1);
    assert.doesNotMatch(offer, /<img\b|(?:https?:)?\/\/(?!www\.w3\.org\/2000\/svg)|\b(?:FCC|USAC|Stripe|Twilio|PayPal|Visa|Mastercard|VoIP)\b/i);
  });

  test(`${base}${solutions}/ introduces the same offer before the categories`, () => {
    const html = read(`${base}${solutions}/`);
    const summary = section(html, 'integrated-offer');
    assert.ok(summary, 'Missing integrated summary');
    assert.ok(summary.includes(heading));
    assert.ok(html.indexOf(summary) < html.indexOf('<article'));
    assert.doesNotMatch(summary, /<li\b/);
  });

  test(`${base} area pages link to their complementary areas in order`, () => {
    for (const [i, path] of [...targets, `${base}${features}/`].entries()) {
      const current = Math.min(i, 2);
      const [route, anchor] = path.split('#');
      const html = read(route);
      const area = anchor ? section(html, anchor) : html.split('</main>')[0];
      assert.ok(area, path);
      const chips = area.match(/<nav\b[^>]*data-integration-links[^>]*>.*?<\/nav>/s)?.[0];
      assert.ok(chips, `Missing chips at ${path}`);
      assert.ok(chips.includes(`aria-label="${works}"`));
      assert.deepEqual(links(chips), targets.flatMap((href, j) => j === current ? [] : [[href, areas[j]]]));
    }
  });
}
