// AUDIT_TOOLS=/tmp/tools AUDIT_OUT=/tmp/run node scripts/audit.mjs views|lighthouse [route]
// Serve dist on 127.0.0.1:4321. Omit the optional route to run the full matrix.
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , mode, route] = process.argv;
const { AUDIT_TOOLS, AUDIT_OUT } = process.env;
if (!['views', 'lighthouse'].includes(mode) || !AUDIT_TOOLS || !AUDIT_OUT) {
  throw new Error('Set AUDIT_TOOLS and AUDIT_OUT; run node scripts/audit.mjs views|lighthouse [route]');
}
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve(AUDIT_TOOLS, 'browsers');
const require = createRequire(resolve(AUDIT_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const host = '127.0.0.1';
const routes = (await readdir(new URL('../dist/', import.meta.url), { recursive: true }))
  .filter(file => /(^|\/)index\.html$/.test(file))
  .map(file => '/' + file.slice(0, -'index.html'.length)).sort();
if (routes.length !== 26 || routes.filter(path => path.startsWith('/es/')).length !== 13) {
  throw new Error(`Expected 13 EN and 13 ES pages, found ${routes.join(', ')}`);
}
if (route && !routes.includes(route)) throw new Error(`Unknown route: ${route}`);
const out = resolve(AUDIT_OUT, mode);
await mkdir(out, { recursive: true });

async function inspectLayout(page) {
  const { AxeBuilder } = require('@axe-core/playwright');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const { violations, incomplete } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  return { overflow, violations, incomplete };
}

// Check the site's outline-based indicator and whether the focused control is exposed.
function focusedControl() {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
  const outline = style.outline;
  const visible = el.matches(':focus-visible') && el.contains(hit) && el.checkVisibility({ opacityProperty: true })
    && parseFloat(style.outlineWidth) > 0 && style.outlineColor !== 'rgba(0, 0, 0, 0)';
  return {
    label: el.getAttribute('aria-label') || el.innerText.trim().slice(0, 80) || el.name,
    tag: el.localName, outline, visible, menu: el.matches('header summary'),
    menuLink: el.matches('header details[open] a'),
  };
}

async function view(browser, url, width, file) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const response = await page.goto(url);
    if (!response?.ok() || page.url() !== url) throw new Error(`${response?.status()} ${page.url()}`);
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.screenshot({ path: file + '.png', fullPage: true, animations: 'disabled' });
    const layouts = { closed: await inspectLayout(page) };
    const focus = [];
    const issues = [];
    let expectedLinks = 0;
    for (let step = 0; step < 150; step++) {
      await page.keyboard.press('Tab');
      const control = await page.evaluate(focusedControl);
      if (!control) break;
      focus.push(control);
      if (control.menu) {
        await page.keyboard.press('Enter');
        const menu = page.locator('header details[open]');
        if (await menu.count() !== 1) {
          issues.push('Menu did not open');
          continue;
        }
        expectedLinks = await menu.locator('a[href]:visible').count();
        layouts.open = await inspectLayout(page);
      }
    }
    if (focus.length === 150) issues.push('Tab sequence did not finish');
    if (!expectedLinks || focus.filter(item => item.menuLink).length !== expectedLinks) issues.push('Menu link traversal');
    if (focus.some(item => !item.visible)) issues.push('Focus visibility');
    if (Object.values(layouts).some(layout => layout.overflow > 0)) issues.push('Overflow');
    if (Object.values(layouts).some(layout => layout.violations.length)) issues.push('Contrast');
    const incomplete = Object.values(layouts).reduce((sum, layout) => sum + layout.incomplete.length, 0);
    return { issues, incomplete, layouts, focus, expectedLinks };
  } finally {
    await context.close();
  }
}

async function availablePort() {
  const server = createServer();
  await new Promise((done, fail) => server.once('error', fail).listen(0, host, done));
  const { port } = server.address();
  await new Promise(done => server.close(done));
  return port;
}

const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
async function mobile(url, port) {
  const { default: lighthouse } = await import(pathToFileURL(require.resolve('lighthouse')));
  const { lhr } = await lighthouse(url, { hostname: host, port, onlyCategories: categories, logLevel: 'error' });
  const scores = {};
  const issues = [];
  for (const key of categories) {
    const score = lhr.categories[key]?.score;
    scores[key] = Number.isFinite(score) ? Math.round(score * 100) : null;
    if (!(scores[key] >= 95)) issues.push(key);
  }
  if (lhr.runtimeError || lhr.finalDisplayedUrl !== url) issues.push('Navigation');
  return { issues, scores, lhr };
}

const port = mode === 'lighthouse' ? await availablePort() : null;
const browser = await chromium.launch({
  args: port ? [`--remote-debugging-address=${host}`, `--remote-debugging-port=${port}`] : [],
});
const totals = { mode, cases: 0, failed: 0, incompleteCases: 0, out };
try {
  for (const path of route ? [route] : routes) {
    const url = `http://${host}:4321${path}`;
    for (const width of port ? [null] : [375, 768, 1280, 1440]) {
      const file = join(out, (path.slice(1, -1).replaceAll('/', '-') || 'home') + (width ? `-${width}` : ''));
      let result;
      try {
        result = port ? await mobile(url, port) : await view(browser, url, width, file);
      } catch (error) {
        result = { issues: ['Execution error'], error: error.stack };
      }
      await writeFile(file + '.json', JSON.stringify({ url, width, ...result }, null, 2));
      totals.cases++;
      if (result.incomplete) totals.incompleteCases++;
      if (result.issues.length) {
        totals.failed++;
        console.error(path, width ?? result.scores ?? '', result.error ?? result.issues.join(', '));
      }
    }
  }
} finally {
  await browser.close();
}
console.log(totals);
if (totals.failed) process.exitCode = 1;
