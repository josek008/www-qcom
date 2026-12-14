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

test('supports a single named sender and rejects malformed or multiple senders', async () => {
  const env = {...config, SMTP_FROM: 'Quantum Com <web@example.org>'};
  const messages = await submit(inquiry, 200, {env});
  assert.equal(messages[0].from, env.SMTP_FROM);
  assert.equal(messages[0].to, inbox);

  for (const SMTP_FROM of ['Quantum Com <not-an-email>', 'Quantum Com\r\n <web@example.org>',
    'Quantum Com <web@example.org>, other@example.org', 'Quantum, Com <web@example.org>']) {
    assert.deepEqual(await submit(inquiry, 503, {env: {...env, SMTP_FROM}}), []);
  }
});

test('matches SMTP acceptance by address, ignoring case and display names', async t => {
  for (const accepted of ['CONTACT@QUANTUMCOM.TECH', 'Quantum Com <contact@quantumcom.tech>',
    '"Quantum Com" <CONTACT@QUANTUMCOM.TECH>']) {
    await t.test(accepted, async () => {
      const messages = await submit(inquiry, 200, {deliver: async () => ({accepted: [accepted]})});
      assert.equal(messages[0].to, inbox);
    });
  }
  await t.test('a display name containing the inbox is not acceptance', async () => {
    const accepted = '"contact@quantumcom.tech" <other@example.org>';
    assert.equal((await submit(inquiry, 502, {deliver: async () => ({accepted: [accepted]})})).length, 1);
  });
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
