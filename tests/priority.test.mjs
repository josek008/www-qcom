import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(`dist${path}index.html`, 'utf8');
const main = html => html.split('<main')[1].split('</main>')[0];
const hrefs = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href);
const closingLinks = html => hrefs(html.slice(html.lastIndexOf('<section')));

for (const [base, solutions, industries, features, contact, pricing, voice, finance, etc, network] of [
  ['/', 'solutions', 'industries', 'features', 'contact', 'pricing', 'Voice and connectivity', 'Financial services', 'Lifeline ETCs', 'Network operations'],
  ['/es/', 'soluciones', 'industrias', 'capacidades', 'contacto', 'cotizaciones', 'Voz y conectividad', 'Servicios financieros', 'ETC de Lifeline', 'Operación de redes'],
]) {
  const destination = [`${base}fintech/`, `${base}lifeline/`, `${base}${solutions}/#telecom`];
  const titles = html => [...html.matchAll(/<h2\b[^>]*>([^<]+)<\/h2>/g)].map(([, label]) => label);
  const es = base === '/es/';
  test(`${base} equal Home pillars and footer links put fintech and Lifeline first`, () => {
    const home = read(base);
    const names = ['Fintech', 'Lifeline', 'Telecom'];
    assert.deepEqual([...main(home).matchAll(/<article\b[^>]*\bid="([^"]+)"[^>]*data-pillar-card/g)].map(([, id]) => id), names);
    const anchors = names.map(name => `#${name}`);
    assert.deepEqual(hrefs(home.split('<footer')[1]).filter(link => anchors.includes(link)), anchors);
    assert.deepEqual(hrefs(read(`${base}${solutions}/`).split('<footer')[1]).filter(link => destination.includes(link)), destination);
  });
  test(`${base} desktop Solutions and mobile menu list pillars in priority order`, () => {
    const menus = [...read(base).split('</header>')[0].matchAll(/<details\b[^>]*>.*?<\/details>/gs)];
    assert.equal(menus.length, 2);
    for (const [menu] of menus) assert.deepEqual(hrefs(menu).filter(link => destination.includes(link)), destination);
  });
  test(`${base} Solutions leads with fintech, Lifeline, then voice across sections and closing links`, () => {
    const body = main(read(`${base}${solutions}/`));
    assert.match(body, /<h1\b[^>]*aria-label="(?:Fintech|Soluciones fintech)[^"]*"/);
    const categories = body.slice(body.indexOf('</section>', body.indexOf('id="integrated-offer"')) + '</section>'.length);
    assert.deepEqual(titles(categories).slice(0, 3), ['Fintech', 'Lifeline', voice]);
    assert.deepEqual(closingLinks(body).filter(link => destination.includes(link)), destination);
  });
  test(`${base} industry groups and inquiry options follow business priorities`, () => {
    assert.deepEqual(titles(main(read(`${base}${industries}/`))).slice(0, 3), [finance, etc, network]);
    for (const path of [contact, pricing]) {
      const select = main(read(`${base}${path}/`)).match(/<select name="interest".*?<\/select>/s)[0];
      assert.deepEqual([...select.matchAll(/<option value="([^"]*)"/g)].map(([, value]) => value), ['', 'Fintech', 'Lifeline', 'Telecom', 'Partnership']);
      assert.equal(/value="Telecom" selected/.test(select), path === pricing);
    }
  });
  test(`${base} Compliance closes with the same three solution cards and exact CTAs as Industries`, () => {
    const body = main(read(`${base}${es ? 'cumplimiento' : 'compliance'}/`));
    const closing = html => html.slice(html.lastIndexOf('<section'));
    const section = closing(body);
    const heading = es ? 'Explora nuestras soluciones' : 'Explore our solutions';
    assert.deepEqual(titles(section), [heading]);
    const cards = [...section.matchAll(/<li\b[^>]*>.*?<\/li>/gs)].map(([card]) => card);
    const labels = ['Fintech', 'Lifeline', voice];
    const actions = es ? ['Hablar de una integración', 'Planificar el lanzamiento de Lifeline', 'Solicitar cotización']
      : ['Discuss an Integration', 'Discuss Your Lifeline Market Launch', 'Request a Quote'];
    const actionLinks = ['Fintech', 'Lifeline'].map(pillar => `${base}${contact}/?interest=${pillar}`).concat(`${base}${pricing}/`);
    assert.equal(cards.length, 3);
    cards.forEach((card, i) => {
      assert.deepEqual(hrefs(card), [destination[i], actionLinks[i]]);
      assert.deepEqual([...card.matchAll(/<a\b[^>]*>([^<]+)(?:<svg\b|<\/a>)/g)].map(([, label]) => label.trim()), [labels[i], actions[i]]);
    });
    assert.equal(hrefs(section).length, 6);
    assert.ok(!body.includes(es ? '>Ver soluciones de telecomunicaciones</a>' : '>Explore telecom solutions</a>'));
    assert.equal(section, closing(main(read(`${base}${industries}/`))));
  });
  test(`${base} Features cross-links and blog articles follow business priorities`, () => {
    assert.deepEqual(closingLinks(main(read(`${base}${features}/`))).filter(link => destination.includes(link)), destination);
    assert.deepEqual(hrefs(main(read(`${base}blog/`))).filter(link => link.startsWith(`${base}blog/`)),
      ['fintech-communications', 'lifeline-growth', 'carrier-provisioning'].map(slug => `${base}blog/${slug}/`));
  });
  test(`${base} Lifeline has a responsive hero photo, the full carrier journey, services, guidance and a closing action`, () => {
    const body = main(read(`${base}lifeline/`));
    assert.match(body.split('</section>')[0], /<picture\b.*?type="image\/avif".*?type="image\/webp".*?<img[^>]*loading="eager"/s);
    for (const text of es ? ['Crece en los mercados donde ya operas', 'Servicios para tu ETC', 'Cómo colaboramos con tu ETC']
      : ['Grow in the markets you already serve', 'Services for your ETC', 'How we work with your ETC']) assert.ok(titles(body).includes(text), text);
    assert.equal([...body.matchAll(/<article\b/g)].length, 3);
    const journey = body.match(/<ol\b[^>]*data-lifeline-journey[^>]*>.*?<\/ol>/s)?.[0];
    assert.ok(journey);
    for (const step of es ? ['Difusión', 'Captación', 'Activación', 'Atención', 'Retención']
      : ['Awareness', 'Acquisition', 'Activation', 'Customer care', 'Retention']) assert.ok(journey.includes(`>${step}<`), step);
    assert.match(body, /<table\b/);
    const lastSection = body.slice(body.lastIndexOf('<section'));
    assert.match(lastSection, es ? /Planificar el lanzamiento de Lifeline/ : /Discuss Your Lifeline Market Launch/);
    assert.ok(hrefs(lastSection).includes(`${base}${contact}/?interest=Lifeline`));
  });
  test(`${base} headings do not inherit or directly request mid-word wrapping`, () => {
    for (const path of [base, `${base}lifeline/`, `${base}blog/carrier-provisioning/`]) {
      const html = read(path);
      const h1 = main(html).match(/<h1\b[^>]*>/)[0];
      assert.doesNotMatch(h1, /overflow-wrap:anywhere|break-all/);
      const css = [...html.matchAll(/<style\b[^>]*>(.*?)<\/style>/gs)].map(([, body]) => body).join('')
        + [...html.matchAll(/href="(\/_astro\/[^" ]+\.css)"/g)].map(([, href]) => readFileSync(`dist${href}`, 'utf8')).join('');
      assert.match(css, /(?:h1,h2,h3|:is\(h1,h2,h3\))\s*\{[^{}]*overflow-wrap:\s*normal[^{}]*word-break:\s*normal/);
    }
  });
}
