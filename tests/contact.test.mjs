import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

async function submitInquiry(root, path, lang, action) {
  const html = readFileSync(`${root}/dist${path}index.html`, 'utf8');
  const scripts = [...html.matchAll(/<script type="module"(?: src="([^"]+)")?[^>]*>(.*?)<\/script>/gs)]
    .map(([, src, body]) => src ? readFileSync(`${root}/dist${src}`, 'utf8') : body);
  const script = scripts.find(body => body.includes('data-inquiry'));
  assert.ok(script, 'Built form script is present');
  const requests = [];
  const handlers = {};
  const select = { options: [{value: 'Fintech'}] };
  const fields = { disabled: false };
  const output = {};
  const button = { disabled: true };
  const location = { search: '?interest=Fintech' };
  let resets = 0;
  const form = {
    action, dataset: { inquiry: /pricing|cotizaciones/.test(path) ? 'pricing' : 'contact' },
    querySelector: selector => ({ fieldset: fields, output, select, 'button[type="submit"]': button })[selector],
    addEventListener: (type, handler) => { handlers[type] = handler; },
    reset: () => { resets++; },
  };
  const entries = { interest: 'Telecom', company: 'A & B', email: 'a+b@example.com', message: 'Uno + dos\nTres' };
  if (action === '/api/contact') entries.website = '';
  runInNewContext(script, {
    document: { documentElement: { lang }, querySelector: selector => selector.endsWith('select') ? select : form },
    location, URLSearchParams,
    FormData: class { *[Symbol.iterator]() { yield* Object.entries(entries); } },
    fetch: async (...args) => { requests.push(args); return { ok: true, json: async () => ({ok: true}) }; },
  });
  assert.equal(button.disabled, false);
  assert.equal(select.value, 'Fintech');
  let canceled = false;
  await handlers.submit({ preventDefault: () => { canceled = true; } });
  assert.ok(canceled);
  assert.equal(fields.disabled, false);
  return { location, requests, resets, status: output.value };
}

test('PUBLIC_CONTACT_API=on keeps the localized same-origin POST flow', async t => {
  const root = mkdtempSync(join(tmpdir(), 'qc-contact-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ['src','public','package.json','astro.config.mjs','tsconfig.json']) cpSync(file, join(root, file), {recursive: true});
  mkdirSync(join(root, 'node_modules'));
  for (const name of readdirSync('node_modules')) {
    if (!name.startsWith('.') || name === '.bin') symlinkSync(resolve('node_modules', name), join(root, 'node_modules', name), 'dir');
  }
  execFileSync('npm', ['run', 'build'], {cwd: root, env: {...process.env, PUBLIC_CONTACT_API: 'on'}, timeout: 90000});
  for (const [lang, path, label] of [['en', '/contact/', 'Send'], ['es', '/es/contacto/', 'Enviar'], ['en', '/pricing/', 'Request a Quote'], ['es', '/es/cotizaciones/', 'Solicitar cotización']]) {
    const html = readFileSync(`${root}/dist${path}index.html`, 'utf8');
    assert.match(html, /<form method="post" action="\/api\/contact"/);
    assert.match(html, /name="website"/);
    assert.match(html, new RegExp(`<button type="submit"[^>]*>\\s*${label}\\s*</button>`));
    const {location, requests, resets, status} = await submitInquiry(root, path, lang, '/api/contact');
    assert.equal(location.href, undefined);
    assert.equal(requests.length, 1);
    assert.equal(requests[0][0], '/api/contact');
    const [, {method, mode, redirect, headers, body}] = requests[0];
    assert.equal(method, 'POST');
    assert.equal(mode, 'same-origin');
    assert.equal(redirect, 'error');
    assert.equal(headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(body), { interest: 'Telecom', company: 'A & B', email: 'a+b@example.com', message: 'Uno + dos\nTres', website: '', page: /pricing|cotizaciones/.test(path) ? 'pricing' : 'contact' });
    assert.equal(resets, 1);
    assert.equal(status, lang === 'es' ? 'Mensaje enviado.' : 'Message sent.');
  }
});

const main = path => readFileSync(`dist${path}index.html`, 'utf8').split('<main')[1].split('</main>')[0];
for (const lang of ['en','es']) {
  const es = lang === 'es';
  const root = es ? '/es/' : '/';
  const contact = es ? '/es/contacto/' : '/contact/';
  const pricing = es ? '/es/cotizaciones/' : '/pricing/';
  for (const path of [contact, pricing]) {
    test(`${path} direct-contact sentence separates the links from the surrounding words`, () => {
      const sentence = main(path).match(/<form\b[^>]*data-inquiry="[^"]+"[^>]*>\s*<p\b[^>]*>(.*?)<\/p>/s)?.[1];
      assert.ok(sentence, 'Built inquiry form starts with the direct-contact sentence');
      assert.match(sentence, /<a\b[^>]*href="mailto:contact@quantumcom\.tech"/);
      assert.match(sentence, /<a\b[^>]*href="tel:\+17863953628"/);
      const text = sentence.replace(/<\/?a\b[^>]*>/g, '').replace(/[\t\n\f\r ]+/g, ' ').trim();
      assert.equal(text, es
        ? 'Escríbenos a contact@quantumcom.tech o llama al +1 786 395 3628.'
        : 'Email us at contact@quantumcom.tech or call +1 786 395 3628.');
    });
    test(`${path} interest select has a decorative inline chevron`, () => {
      const chevron = main(path).match(/<select\b[^>]*name="interest"[^>]*>.*?<\/select>\s*(<svg\b[^>]*>)/s)?.[1];
      assert.ok(chevron, 'The interest select has an inline SVG indicator');
      assert.match(chevron, /\baria-hidden="true"/);
      assert.match(chevron, /\bstroke-width="1\.5"/);
    });
    test(`${path} localized mail draft by default`, async () => {
      const html = main(path);
      assert.match(html, /<form method="post" action="mailto:contact@quantumcom\.tech"/);
      assert.ok(html.includes('mailto:contact@quantumcom.tech'));
      assert.doesNotMatch(html, /name="website"/);
      assert.ok(html.includes('<output aria-live="polite"'));
      for (const label of es ? ['Tipo de interés','Alianza','Correo empresarial','Empresa'] : ['Type of interest','Partnership','Work email','Company']) assert.ok(html.includes(label), label);
      for (const interest of ['Telecom','Fintech','Lifeline','Partnership']) assert.ok(html.includes(`value="${interest}"`));
      assert.match(html, /<label[^>]*>[^<]+<input type="email"[^>]*required/);
      assert.match(html, /<label[^>]*>[^<]+<textarea[^>]*required/);
      assert.match(html, /<button type="submit"[^>]*disabled/);
      assert.doesNotMatch(html, /No data will be sent|No se enviarán datos|\$\s*\d|\d+\s*USD/);
      if (path === pricing) {
        assert.match(html, /value="Telecom" selected/);
      }
      assert.match(html, /<button type="submit"[^>]*>\s*(Open email draft|Abrir borrador de correo)\s*<\/button>/);
      const result = await submitInquiry('.', path, lang, 'mailto:contact@quantumcom.tech');
      assert.equal(result.requests.length, 0);
      assert.equal(result.resets, 0);
      const url = new URL(result.location.href);
      assert.equal(url.protocol, 'mailto:');
      assert.equal(url.pathname, 'contact@quantumcom.tech');
      assert.equal(url.searchParams.get('subject'), path === pricing
        ? (es ? 'Solicitud de cotización: Telecom' : 'Quote request: Telecom')
        : (es ? 'Consulta comercial: Telecom' : 'Sales inquiry: Telecom'));
      assert.equal(url.searchParams.get('body'), (es
        ? ['Tipo de interés: Telecom', 'Empresa: A & B', 'Correo empresarial: a+b@example.com', '', 'Mensaje:', 'Uno + dos\r\nTres']
        : ['Type of interest: Telecom', 'Company: A & B', 'Work email: a+b@example.com', '', 'Message:', 'Uno + dos\r\nTres']).join('\r\n'));
    });
  }
  test(`${lang} sales and audience links reach the appropriate form`, () => {
    const home = main(root);
    assert.ok(home.split('id="solutions"')[0].includes(`href="${contact}"`));
    for (const audience of ['Telecom','Fintech','Lifeline']) {
      const href = audience === 'Telecom' ? pricing : `${contact}?interest=${audience}`;
      assert.ok(home.split(`id="${audience}"`)[1].split('</article>')[0].includes(`href="${href}"`), href);
      if (audience !== 'Telecom') assert.ok(main(`${root}${audience.toLowerCase()}/`).includes(`href="${href}"`));
    }
  });
}
