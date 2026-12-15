import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const fixtures = {
  '/': {
    pause: 'Pause motion', resume: 'Resume motion',
    ctas: ['Discuss an Integration', 'Discuss Your Lifeline Market Launch', 'Request a Quote'],
    links: ['/contact/?interest=Fintech', '/contact/?interest=Lifeline', '/pricing/'],
    photos: ['Hands using a smartphone in low light.', 'A team reviews plans around a table.', 'Server racks in a data center.'],
  },
  '/es/': {
    pause: 'Pausar movimiento', resume: 'Reanudar movimiento',
    ctas: ['Hablar de una integración', 'Planificar el lanzamiento de Lifeline', 'Solicitar cotización'],
    links: ['/es/contacto/?interest=Fintech', '/es/contacto/?interest=Lifeline', '/es/cotizaciones/'],
    photos: ['Manos usando un teléfono móvil con poca luz.', 'Un equipo revisa planes alrededor de una mesa.', 'Racks de servidores en un centro de datos.'],
  },
};

for (const [path, { pause, resume, ctas, links, photos }] of Object.entries(fixtures)) {
  const read = () => readFileSync(`dist${path}index.html`, 'utf8');

  test(`${path} offers a localized motion control and a static reduced-motion mode`, () => {
    const html = read();
    const control = html.match(/<button\b[^>]*data-motion-control[^>]*>.*?<\/button>/s)?.[0];
    assert.ok(control, 'Missing pause button');
    assert.ok(control.includes('type="button"'));
    assert.ok(control.includes(pause));
    assert.ok(control.includes(`data-resume="${resume}"`));
    const css = html + [...html.matchAll(/href="(\/_astro\/[^" ]+\.css)"/g)]
      .map(([, href]) => readFileSync(`dist${href}`, 'utf8')).join('');
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[^{}]*\{[^]*?animation:\s*none/);
  });

  test(`${path} three pillar cards keep the original CTAs and routes`, () => {
    const cards = [...read().matchAll(/<article\b[^>]*>.*?<\/article>/gs)].map(([card]) => card);
    assert.equal(cards.length, 3);
    for (const [i, id] of ['Fintech', 'Lifeline', 'Telecom'].entries()) {
      const card = cards[i];
      assert.ok(card.includes(`id="${id}"`));
      const actions = [...card.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>\s*([^<]+).*?<\/a>/gs)];
      assert.deepEqual(actions.map(([, href, label]) => [href, label.trim()]), [[links[i], ctas[i]]]);
    }
  });

  test(`${path} only Fintech and Lifeline get sticky chapters and diagrams, in that order`, () => {
    const html = read();
    const stories = [...html.matchAll(/<section\b[^>]*\bdata-pillar-story="([^"]+)"[^>]*>.*?<\/section>/gs)];
    assert.deepEqual(stories.map(([, pillar]) => pillar), ['Fintech', 'Lifeline']);
    for (const [story] of stories) assert.match(story, /<svg\b[^>]*data-pillar-diagram/);
    assert.equal((html.match(/data-stage-scene="\d+"/g) ?? []).length, 2);
  });

  test(`${path} uses only local responsive photos with localized alt and fixed dimensions`, () => {
    const html = read();
    assert.doesNotMatch(html.split('</section>')[0], /<picture\b/);
    const pictures = [...html.matchAll(/<picture\b[^>]*>.*?<\/picture>/gs)].map(([picture]) => picture);
    assert.equal(pictures.length, photos.length);
    for (const [index, picture] of pictures.entries()) {
      assert.ok(picture.includes(`alt="${photos[index]}"`));
      assert.match(picture, /type="image\/avif"/);
      assert.match(picture, /type="image\/webp"/);
      assert.match(picture, /srcset="[^"]+ \d+w,\s*[^"]+ \d+w/);
      const image = picture.match(/<img\b[^>]*>/)?.[0];
      assert.ok(image);
      assert.match(image, /\bwidth="\d+"/);
      assert.match(image, /\bheight="\d+"/);
      assert.ok(image.includes('loading="eager"'));
      assert.ok(image.includes('fetchpriority="low"'));
    }
    for (const [tag] of html.matchAll(/<(?:img|source)\b[^>]*>/g)) {
      for (const [, value] of tag.matchAll(/\b(?:src|srcset)="([^"]+)"/g)) {
        assert.ok(value.split(',').every(url => /^\/(?!\/)/.test(url.trim())), value);
      }
    }
  });
}
