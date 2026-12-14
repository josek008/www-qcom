import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import test from 'node:test';
import { createContactServer } from '../server/contact-server.mjs';

const inquiry = {
  page: 'contact', interest: 'Telecom', company: 'Example',
  email: 'sales@example.org', message: 'Hello', website: '',
};
const json = JSON.stringify(inquiry);
const limit = 32 * 1024;

async function fixture(t) {
  const sent = [];
  const server = createContactServer({
    env: {
      SMTP_HOST: 'smtp.example.org', SMTP_PORT: '587', SMTP_USER: 'test',
      SMTP_PASS: 'mock', SMTP_FROM: 'Quantum Com <web@example.org>',
    },
    createTransport: () => ({
      async sendMail(mail) {
        sent.push(mail);
        return {accepted: ['Quantum Com <CONTACT@QUANTUMCOM.TECH>']};
      },
    }),
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));

  function send({method = 'POST', path = '/api/contact', body = json, chunks,
    type = 'application/json', finish = true} = {}) {
    const requestHeaders = {};
    if (type !== null) requestHeaders['Content-Type'] = type;
    if (chunks) requestHeaders['Transfer-Encoding'] = 'chunked';
    else if (body !== undefined) requestHeaders['Content-Length'] = Buffer.byteLength(body);

    return new Promise((resolve, reject) => {
      const req = request({
        host: '127.0.0.1', port: server.address().port, path, method,
        headers: requestHeaders, agent: false,
      }, res => {
        res.setEncoding('utf8');
        let text = '';
        res.on('data', chunk => { text += chunk; });
        res.on('error', reject);
        res.on('end', () => resolve({status: res.statusCode, headers: res.headers, text}));
      });
      req.on('error', reject);
      req.setTimeout(3000, () => req.destroy(new Error('HTTP response timed out')));
      if (chunks) {
        for (const chunk of chunks) req.write(chunk);
        if (finish) req.end();
      } else {
        req.end(body);
      }
    });
  }

  return {sent, send};
}

function expectResponse(response, status, allow) {
  assert.equal(response.status, status);
  assert.match(response.headers['content-type'], /^application\/json(?:;|$)/i);
  assert.equal(response.headers.allow, allow);
  assert.equal(response.text, status === 200 ? '{"ok":true}' : '{"ok":false}');
}

test('HTTP contact accepts JSON at the exact byte limit and delivers to the fixed inbox', async t => {
  const {sent, send} = await fixture(t);
  const utf8 = JSON.stringify({...inquiry, message: 'Hola ñ'});
  const exact = utf8.padEnd(utf8.length + limit - Buffer.byteLength(utf8));
  const bytes = Buffer.from(exact);
  const split = bytes.indexOf(Buffer.from('ñ')) + 1;
  expectResponse(await send({
    type: 'Application/JSON; charset=utf-8', chunks: [bytes.subarray(0, split), bytes.subarray(split)],
  }), 200);
  assert.deepEqual(sent, [{
    from: 'Quantum Com <web@example.org>', to: 'contact@quantumcom.tech',
    replyTo: inquiry.email, subject: 'Contact: Telecom',
    text: 'Company: Example\nEmail: sales@example.org\n\nHola ñ',
  }]);
});

const oversized = json.padEnd(limit + 1);
for (const [name, options, status, allow] of [
  ['unknown route', {path: '/api/other'}, 404],
  ['wrong method', {method: 'GET', body: ''}, 405, 'POST'],
  ['non-JSON content type', {type: 'text/plain'}, 415],
  ['missing content type', {type: null}, 415],
  ['JSON-like content type', {type: 'application/jsonp'}, 415],
  ['declared overflow', {body: oversized}, 413],
  // A client that hasn't finished uploading must still get a 413.
  ['chunked overflow', {chunks: [oversized.slice(0, limit), oversized.slice(limit)], finish: false}, 413],
]) {
  test(`HTTP contact rejects ${name} without sending`, async t => {
    const {sent, send} = await fixture(t);
    expectResponse(await send(options), status, allow);
    assert.deepEqual(sent, []);
  });
}

test('HTTP contact rejects malformed JSON and leaves field validation to the handler', async t => {
  const {sent, send} = await fixture(t);
  for (const body of ['{', '', 'null', JSON.stringify({...inquiry, website: 'spam'})]) {
    expectResponse(await send({body}), 400);
  }
  assert.deepEqual(sent, []);
});
