import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const [legacy, target] of [['contact.html', '/contact/'], ['projects.html', '/solutions/'], ['resume.html', '/']]) {
  test(`static legacy URL /${legacy} points to ${target}`, () => {
    const html = readFileSync(`dist/${legacy}`, 'utf8');
    const refresh = html.match(/http-equiv="refresh"\s+content="0;\s*url=([^"]+)"/i);
    assert.ok(refresh, 'Refresh redirect is present');
    assert.equal(new URL(refresh[1], 'https://quantumcom.tech').href, `https://quantumcom.tech${target}`);
    assert.ok(readFileSync(`dist${target}index.html`, 'utf8').includes('<h1'));
  });
}

test('root index remains the Home page on GitHub Pages', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  assert.match(home, /rel="canonical" href="https:\/\/quantumcom\.tech\/"/);
  assert.match(home, /id="solutions"/);
  assert.doesNotMatch(home, /http-equiv="refresh"/i);
});

test('GitHub Pages publishes the custom domain and skips Jekyll', () => {
  assert.equal(readFileSync('dist/CNAME', 'utf8').trim(), 'quantumcom.tech');
  assert.equal(readFileSync('dist/.nojekyll', 'utf8'), '');
});
