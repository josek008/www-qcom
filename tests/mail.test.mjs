import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../api/contact.mjs';

const config = {
  SMTP_HOST: 'smtp.example.org', SMTP_PORT: '587', SMTP_USER: 'test',
  SMTP_PASS: 'mock', SMTP_FROM: 'web@example.org',
};
const inbox = 'contact@quantumcom.tech';
const inquiry = {
  page: 'pricing', interest: 'Telecom', company: ' Example ',
  email: 'sales+test@example.org', message: 'Hello\n<quote>', website: '',
};

async function submit(body, status, {env = config, method = 'POST', type = 'application/json',
  deliver = async () => ({accepted: [inbox]})} = {}) {
  const messages = [];
  const handle = createHandler(env, () => ({
    async sendMail(mail) {
      messages.push(mail);
      return deliver();
    },
  }));
  let response;
  await handle({method, headers: {'content-type': type}, body}, {
    setHeader() {},
    status(code) { return {json(data) { response = {code, data}; }}; },
  });
  assert.deepEqual(response, {code: status, data: {ok: status === 200}});
  return messages;
}

test('only sends plain text to QCOM with a fixed sender and validated reply address', async () => {
  for (const page of ['pricing', 'contact']) {
    assert.deepEqual(await submit({...inquiry, page, to: 'other@example.org', from: inquiry.email}, 200), [{
      to: inbox, from: config.SMTP_FROM, replyTo: inquiry.email,
      subject: page === 'pricing' ? 'Quote: Telecom' : 'Contact: Telecom',
      text: 'Company: Example\nEmail: sales+test@example.org\n\nHello\n<quote>',
    }]);
  }
});

test('invalid inquiries and honeypots never send', async () => {
  for (const patch of [
    {website: 'spam'}, {page: 'other'}, {interest: 'other'}, {company: ' '},
    {company: 'x'.repeat(121)}, {email: 'a@b'}, {email: 'a@example.org,b@example.org'},
    {email: 'a@example.org\r\nBcc: b@example.org'}, {email: 'x'.repeat(255)+'@example.org'},
    {message: []}, {message: ' '}, {message: 'x'.repeat(4001)},
  ]) assert.deepEqual(await submit({...inquiry, ...patch}, 400), []);
  assert.deepEqual(await submit(inquiry, 405, {method: 'GET'}), []);
  assert.deepEqual(await submit(inquiry, 415, {type: 'text/plain'}), []);
});

test('no success without configuration and SMTP acceptance', async () => {
  assert.deepEqual(await submit(inquiry, 503, {env: {}}), []);
  for (const deliver of [async () => ({accepted: []}), async () => { throw Error('private'); }]) {
    assert.equal((await submit(inquiry, 502, {deliver})).length, 1);
  }
});
