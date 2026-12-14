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
  test(`${lang} legal directory and review drafts`, () => {
    const legal = `${base}legal/`;
    const warning = lang === 'es' ? 'Borrador pendiente de aprobación legal' : 'Draft pending legal approval';
    assert.ok(read(base).includes(`href="${legal}"`));
    assert.ok(main(read(legal)).includes(warning));
    for (const [i, doc] of docs.entries()) {
      const path = `${legal}${doc}/`;
      assert.ok(main(read(legal)).includes(`href="${path}"`));
      const html = read(path);
      const body = main(html);
      assert.ok(body.includes(warning));
      assert.ok(body.includes(pending));
      assert.doesNotMatch(body, /effective date|fecha de vigencia/i);
      assert.ok(body.includes('mailto:contact@quantumcom.tech'));
      const topics = i === 0
        ? (lang === 'es' ? ['borrador', 'CRM', 'analítica de visitas', 'retirar', 'conservación', 'derechos'] : ['email draft', 'CRM', 'visit analytics', 'withdraw', 'retention', 'rights'])
        : (lang === 'es' ? ['propiedad intelectual', 'cotizaciones', 'terceros', 'Lifeline', 'ETC', 'responsabilidad'] : ['intellectual property', 'quotes', 'third parties', 'Lifeline', 'ETC', 'liability']);
      for (const topic of topics) assert.ok(body.toLowerCase().includes(topic.toLowerCase()), `${path}: ${topic}`);
      assert.ok(main(html).includes(`href="${legal}"`));
      for (const other of locales) assert.ok(html.includes(`hreflang="${other.lang}" href="${site}${other.base}legal/${other.docs[i]}/"`));
    }
  });
}

test('isolated build lists and renders translated Markdown posts', t => {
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
});
