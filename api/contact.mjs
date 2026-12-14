import nodemailer from 'nodemailer';

export const MAX_BODY_BYTES = 32 * 1024;

const inbox = 'contact@quantumcom.tech';
const interests = ['Telecom', 'Fintech', 'Lifeline', 'Partnership'];

function validText(value, max) {
  return typeof value === 'string' && value.length <= max && value.trim() !== '';
}

function mailbox(value) {
  if (!validText(value, 254)) return false;
  const [local, domain, extra] = value.split('@');
  return extra === undefined && domain?.includes('.') &&
    local.length <= 64 && /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*$/i.test(local) &&
    domain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function addressOf(value) {
  if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value)) return null;
  const text = value.trim();
  if (mailbox(text)) return text;
  const named = /^(?:"[^"\\]+"|[^<>,;:@"\\]+) *<([^<>]+)>$/.exec(text);
  const address = named?.[1].trim();
  return mailbox(address) ? address : null;
}

export function requestRejection({method, headers}) {
  if (method !== 'POST') return 405;
  if (!/^application\/json(?:;|$)/i.test(headers['content-type'])) return 415;
  if (Number(headers['content-length']) > MAX_BODY_BYTES) return 413;
}

export function createHandler(env, createTransport = nodemailer.createTransport) {
  return async function contact(req, res) {
    const respond = status => res.status(status).json({ok: status === 200});
    const rejection = requestRejection(req);
    if (rejection === 405) res.setHeader('Allow', 'POST');
    if (rejection) return respond(rejection);

    const {page, interest, company, email, message, website} = req.body ?? {};
    if (!['contact', 'pricing'].includes(page) || !interests.includes(interest) ||
        !validText(company, 120) || /[\r\n]/.test(company) || !mailbox(email) ||
        !validText(message, 4000) || website !== '') return respond(400);

    const {SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, SMTP_FROM: from} = env;
    const port = Number(env.SMTP_PORT);
    if (!host || !user || !pass || !addressOf(from) ||
        !Number.isInteger(port) || port < 1 || port > 65535) return respond(503);

    try {
      const transport = createTransport({
        host, port, secure: port === 465, requireTLS: true, auth: {user, pass},
        connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      });
      const result = await transport.sendMail({
        from, to: inbox, replyTo: email,
        subject: `${page === 'pricing' ? 'Quote' : 'Contact'}: ${interest}`,
        text: `Company: ${company.trim()}\nEmail: ${email}\n\n${message.trim()}`,
      });
      return respond(result.accepted.some(value => addressOf(value)?.toLowerCase() === inbox) ? 200 : 502);
    } catch {
      return respond(502);
    }
  };
}

export default createHandler(process.env);
