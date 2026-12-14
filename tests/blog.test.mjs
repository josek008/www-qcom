import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const site = 'https://quantumcom.tech';
const read = (path, root = '.') => readFileSync(`${root}/dist${path}index.html`, 'utf8');
const main = html => html.split('<main')[1].split('</main>')[0];
function checkLinks(root) {
  const dist = `${root}/dist`;
  for (const file of readdirSync(dist, { recursive: true }).filter(f => f.endsWith('.html'))) {
    const html = readFileSync(join(dist, file), 'utf8');
    for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
      const url = new URL(href, `${site}/${file}`);
      if (url.origin !== site) continue;
      const target = dist + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), `${file} → ${href}`);
      if (url.hash) assert.ok(readFileSync(target, 'utf8').includes(`id="${url.hash.slice(1)}"`), href);
    }
  }
}
test('all internal links and fragments resolve', () => checkLinks('.'));

const locales = [
  { lang: 'en', base: '/', docs: ['privacy','terms'], pending: '[PENDING:' },
  { lang: 'es', base: '/es/', docs: ['privacidad','terminos'], pending: '[PENDIENTE:' },
];
const draftCopy = /\b(?:drafts?|pending|borrador(?:es)?|pendientes?)\b|not in force|sin vigencia|for review only|solo para revisi[oó]n/i;
const legalCopy = {
  en: {
    effectiveDate: 'Effective date: September 1, 2026',
    privacy: [
      'GitHub Pages', 'technical request logs', 'company mailbox', 'CRM',
      'We do not use analytics or cookies', 'before introducing either',
      '24 months from the last contact', 'do not result in a contract',
      'active relationship', 'legal obligations', 'rights',
    ],
    terms: [
      'laws of Florida', 'exclusive venue', 'state or federal courts in Miami-Dade County, Florida',
      'to the extent permitted by law', 'intellectual property', 'quotes', 'third parties', 'Lifeline', 'ETC', 'liability',
    ],
  },
  es: {
    effectiveDate: 'Fecha de entrada en vigor: 1 de septiembre de 2026',
    privacy: [
      'GitHub Pages', 'registros técnicos de las solicitudes', 'buzón de correo de la empresa', 'CRM',
      'No usamos analítica ni cookies', 'antes de incorporar cualquiera de las dos',
      '24 meses desde el último contacto', 'no se convierten en contratos',
      'relación activa', 'obligaciones legales', 'derechos',
    ],
    terms: [
      'leyes de Florida', 'competencia exclusiva', 'tribunales estatales o federales del condado de Miami-Dade, Florida',
      'en la medida permitida por la ley', 'propiedad intelectual', 'cotizaciones', 'terceros', 'Lifeline', 'ETC', 'responsabilidad',
    ],
  },
};
for (const {lang, base, docs, pending} of locales) {
  test(`${lang} blog lists three published articles and their translations`, () => {
    const blog = main(read(`${base}blog/`));
    assert.ok(!blog.includes(pending));
    assert.equal([...blog.matchAll(/<article\b/g)].length, 3);
    for (const slug of ['carrier-provisioning', 'fintech-communications', 'lifeline-growth']) {
      const path = `${base}blog/${slug}/`;
      assert.ok(blog.includes(`href="${path}"`));
      const html = read(path);
      const body = main(html);
      assert.ok(body.includes('Quantum Com'));
      assert.match(body, /<time datetime="\d{4}-\d{2}-\d{2}"/);
      assert.doesNotMatch(body, /toll[\s-]*free|ai[\s-]*dialing|marcaci[oó]n con ia/i);
      assert.ok(html.includes(`rel="canonical" href="${site}${path}"`));
      for (const other of locales) assert.ok(html.includes(`hreflang="${other.lang}" href="${site}${other.base}blog/${slug}/"`));
    }
  });
}

async function checkLegal(t, root, {lang, base, docs}) {
  const legal = `${base}legal/`;
  await t.test(`${lang} legal directory links to both documents without draft copy`, () => {
    const html = read(legal, root);
    assert.ok(read(base, root).includes(`href="${legal}"`));
    for (const doc of docs) assert.ok(main(html).includes(`href="${legal}${doc}/"`));
    assert.ok(!draftCopy.test(html), `${legal}: contains draft copy`);
  });
  for (const [i, doc] of docs.entries()) {
    const path = `${legal}${doc}/`;
    const { effectiveDate, privacy, terms } = legalCopy[lang];
    await t.test(`${lang} ${i === 0 ? 'privacy policy' : 'terms'} publishes the approved text`, () => {
      const html = read(path, root);
      const body = main(html);
      assert.ok(body.includes(effectiveDate), `${path}: missing ${effectiveDate}`);
      assert.ok(!draftCopy.test(html), `${path}: contains draft copy`);
      assert.ok(body.includes('mailto:contact@quantumcom.tech'));
      for (const text of i === 0 ? privacy : terms) {
        assert.ok(body.toLowerCase().includes(text.toLowerCase()), `${path}: missing ${text}`);
      }
      assert.ok(body.includes(`href="${legal}"`));
      for (const other of locales) assert.ok(html.includes(`hreflang="${other.lang}" href="${site}${other.base}legal/${other.docs[i]}/"`));
    });
  }
}

test('isolated build renders translated Markdown posts and legal pages', async t => {
  const root = mkdtempSync(join(tmpdir(), 'qc-blog-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ['src','public','package.json','astro.config.mjs','tsconfig.json']) {
    cpSync(file, join(root, file), { recursive: true });
  }
  // Share installed packages but keep generated Astro and Vite caches isolated.
  mkdirSync(join(root, 'node_modules'));
  for (const name of readdirSync('node_modules')) {
    if (!name.startsWith('.') || name === '.bin') symlinkSync(resolve('node_modules', name), join(root, 'node_modules', name), 'dir');
  }
  for (const {lang} of locales) {
    const dir = join(root, 'src/content/blog', lang);
    mkdirSync(dir, {recursive: true});
    writeFileSync(join(dir, 'fixture.md'), `---\ntitle: Title ${lang}\ndescription: Summary ${lang}\n---\n**Body ${lang}**\n`);
  }
  execFileSync('npm', ['run', 'build'], { cwd: root, timeout: 90000 });
  for (const {base, lang, pending} of locales) {
    const blog = `${base}blog/`;
    const index = main(read(blog, root));
    assert.ok(index.includes(`href="${blog}fixture/"`));
    assert.ok(index.includes(`Title ${lang}`) && !index.includes(pending));
    const post = read(`${blog}fixture/`, root);
    assert.ok(main(post).includes(`<strong>Body ${lang}</strong>`));
    assert.ok(main(post).includes(`href="${blog}"`));
    assert.ok(post.includes(`rel="canonical" href="${site}${blog}fixture/"`));
    for (const other of locales) assert.ok(post.includes(`hreflang="${other.lang}" href="${site}${other.base}blog/fixture/"`));
  }
  checkLinks(root);
  for (const locale of locales) await checkLegal(t, root, locale);
});
