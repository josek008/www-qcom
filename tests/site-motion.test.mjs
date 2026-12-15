import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const routes = {
  en: ['', 'solutions', 'features', 'fintech', 'lifeline', 'industries', 'compliance', 'pricing', 'contact'],
  es: ['', 'soluciones', 'capacidades', 'fintech', 'lifeline', 'industrias', 'cumplimiento', 'cotizaciones', 'contacto'],
};
const posts = ['carrier-provisioning', 'fintech-communications', 'lifeline-growth'];
const read = path => readFileSync(`dist${path}index.html`, 'utf8');
const tags = (html, selector) => [...html.matchAll(new RegExp(`<${selector}\\b[^>]*>`, 'g'))].map(([tag]) => tag);

for (const [lang, localized] of Object.entries(routes)) {
  const prefix = lang === 'en' ? '/' : '/es/';
  const pages = [...localized, 'blog', ...posts.map(post => `blog/${post}`), 'legal',
    ...(lang === 'en' ? ['legal/privacy', 'legal/terms'] : ['legal/privacidad', 'legal/terminos'])];
  for (const [i, page] of pages.entries()) {
    const path = prefix + (page ? `${page}/` : '');
    const getMain = html => html.split('<main')[1].split('</main>')[0];
    test(`${path} ships one shared motion controller and localized pause button`, () => {
      const html = read(path);
      const scripts = tags(html, 'script').filter(tag => /\bdata-site-motion\b/.test(tag));
      assert.equal(scripts.length, 1);
      assert.match(scripts[0], /type="module"/);
      const controls = tags(html, 'button').filter(tag => /\bdata-motion-control\b/.test(tag));
      assert.equal(controls.length, 1);
      assert.ok(controls[0].includes(lang === 'en' ? 'data-pause="Pause motion"' : 'data-pause="Pausar movimiento"'));
      if (page) assert.match(getMain(html), /\bdata-page-hero\b/);
    });
    test(`${path} parallax targets only the approved visual layers`, () => {
      const targets = tags(read(path), '[a-z][a-z0-9]*').filter(tag => /\bdata-parallax=/.test(tag));
      const kinds = targets.map(tag => tag.match(/\bdata-parallax="([^"]+)"/)?.[1]);
      for (const [index, kind] of kinds.entries()) {
        const target = targets[index];
        assert.ok({ background: /^<div\b[^>]*\bhome-grid-layer\b/, photo: /^<img\b/, diagram: /^<svg\b/ }[kind]?.test(target), target);
        assert.doesNotMatch(target, /depth-card|data-reveal/);
      }
      assert.equal(kinds.filter(kind => kind === 'background').length, 1);
      assert.equal(kinds.includes('diagram'), i <= 6);
      assert.equal(kinds.includes('photo'), [0, 1, 2, 3, 4, 5].includes(i));
    });
    test(`${path} card surfaces use depth and interior content reveals`, () => {
      const main = getMain(read(path));
      const cards = tags(main, 'article');
      if ([0, 1, 2, 3, 4, 5, 6, 9].includes(i)) assert.ok(cards.length > 0);
      for (const card of cards) {
        assert.match(card, /\bdepth-card\b/);
        assert.match(card, /\bdata-reveal\b/);
        assert.doesNotMatch(card, /\bdata-parallax=/);
      }
      if (page === 'lifeline') for (const row of tags(main.split('<tbody')[1], 'tr')) assert.match(row, /\bdepth-card\b/);
      assert.match(main, /\bdata-reveal\b/);
    });
  }
}

const cssFor = html => [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css).join('')
  + [...html.matchAll(/href="(\/_astro\/[^" ]+\.css)"/g)]
    .map(([, href]) => readFileSync(`dist${href}`, 'utf8')).join('');

for (const path of ['/', '/fintech/', '/es/fintech/', '/lifeline/']) {
  test(`${path} keeps content visible before initialization and if intersection never fires`, () => {
    const html = read(path);
    assert.doesNotMatch(tags(html, 'html')[0], /data-motion-ready/);
    const css = cssFor(html);
    const entranceRules = [];
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      if (!/\.hero-word\b|\[data-reveal(?:ed)?\]/.test(selector)) continue;
      assert.doesNotMatch(body, /animation-play-state:\s*paused/, selector);
      assert.doesNotMatch(body, /opacity:\s*0(?:[;!\s]|$)|translateY\(20px\)/, selector);
      if (/animation:\s*home-entrance\b/.test(body)) entranceRules.push(selector.trim());
    }
    assert.equal(entranceRules.length, 2);
    for (const selector of entranceRules) assert.match(selector, /^html\[data-motion-ready\]\s/);
  });
}

test('the shipped reduced-motion CSS resets parallax and depth transforms', () => {
  const css = cssFor(read('/fintech/'));
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\[data-parallax\][^{}]*\.depth-card[^{}]*\{[^{}]*transform:\s*none/);
});
