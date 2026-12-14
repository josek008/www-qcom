import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { MAX_BODY_BYTES, createHandler, requestRejection } from '../api/contact.mjs';

export function createContactServer({env = process.env, createTransport} = {}) {
  const contact = createHandler(env, createTransport);
  return createServer({headersTimeout: 10_000, requestTimeout: 30_000}, async (req, res) => {
    function sendJSON(status, body) {
      res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    }

    function reject(status) {
      if (res.destroyed) return;
      res.setHeader('Connection', 'close');
      if (status === 405) res.setHeader('Allow', 'POST');
      sendJSON(status, {ok: false});
    }

    if (req.url.split('?', 1)[0] !== '/api/contact') return reject(404);
    const rejection = requestRejection(req);
    if (rejection) return reject(rejection);

    let body;
    try {
      const chunks = [];
      let bytes = 0;
      // Leave the socket open long enough to send the 413 before closing it.
      for await (const chunk of req.iterator({destroyOnReturn: false})) {
        bytes += chunk.length;
        if (bytes > MAX_BODY_BYTES) return reject(413);
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks, bytes).toString('utf8'));
    } catch {
      return reject(400);
    }

    await contact({method: req.method, headers: req.headers, body}, {
      setHeader: (name, value) => res.setHeader(name, value),
      status: code => ({json: data => sendJSON(code, data)}),
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('Invalid contact server port.');
    process.exitCode = 1;
  } else {
    const server = createContactServer();
    server.once('error', () => {
      console.error('Unable to listen for contact requests.');
      process.exitCode = 1;
    });
    let stopping = false;
    function shutdown() {
      if (stopping) return;
      stopping = true;
      server.close();
      setTimeout(() => process.exit(1), 35_000).unref();
    }
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    server.listen(port, '127.0.0.1');
  }
}
