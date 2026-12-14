# Deploy on Hetzner

## Prepare the server

- Install Caddy and Node.js 22 (the unit expects `/usr/bin/node`). Create a system user and group named `quantumcom-contact` with no login shell, and create `/opt/quantumcom` and `/var/www/quantumcom/dist`. Keep application files read-only to the service user and site files readable by Caddy.
- In GoDaddy DNS, point the apex A record to `135.181.58.44` and `www` to the apex via CNAME. Remove stale web records; publish AAAA records only if IPv6 is configured. Allow inbound TCP 80 and 443 for Caddy; do not expose port 3001.
- In Stalwart, create `contact@quantumcom.tech` and a separate authenticated sender authorized to use the configured From address. Enable TLS submission (587 with STARTTLS or 465 with implicit TLS). Use a certificate-matching submission hostname that reaches the Stalwart instance on the same host, and verify it resolves correctly there. Keep SMTP certificate verification enabled. For public mail, configure the mail host, MX, SPF, DKIM and DMARC in GoDaddy and set the matching PTR in Hetzner. Verify the firewall, Stalwart listeners and any provider TCP 25 restrictions before relying on external mail.

## Build and copy

From the repository on a build machine (replace `YOUR_SSH_USER`; grant that account write access to the deployment directories):

```sh
npm ci
PUBLIC_CONTACT_API=on npm run build
HOST=YOUR_SSH_USER@135.181.58.44
rsync -a dist/ "$HOST:/var/www/quantumcom/dist/"
rsync -aR package.json package-lock.json api/contact.mjs server/contact-server.mjs \
  deploy/Caddyfile deploy/quantumcom-contact.service "$HOST:/opt/quantumcom/"
```

On the server, run `npm ci --omit=dev` from `/opt/quantumcom` as the deploy user. Create `/etc/quantumcom/contact.env` on the server only, owned by root with mode `0600`. Use systemd environment-file syntax and keep it out of the repository. Required variable names: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. `PORT` is optional; leave it unset to use the Caddy config as written. `npm run contact:serve` starts the same process outside systemd with an already configured environment.

```sh
sudo install -m 0644 /opt/quantumcom/deploy/quantumcom-contact.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now quantumcom-contact.service
```

Install `/opt/quantumcom/deploy/Caddyfile` at `/etc/caddy/Caddyfile` (merge the site blocks instead if this Caddy hosts other sites). Run `sudo caddy validate --config /etc/caddy/Caddyfile` before reloading with `sudo systemctl reload caddy`. After an app update, restart `quantumcom-contact.service`.

## Smoke test

```sh
curl -I https://www.quantumcom.tech/       # 308 to the apex
curl -I https://quantumcom.tech/           # 200
curl -i https://quantumcom.tech/api/contact # 405, Allow: POST
curl -i https://quantumcom.tech/api/contact -H 'Content-Type: application/json' \
  --data '{"page":"contact","interest":"Telecom","company":"Deploy smoke test","email":"smoke@example.org","message":"Deployment smoke test","website":""}'
```

The last request sends a real message: expect `200` and `{"ok":true}`, then verify delivery to `contact@quantumcom.tech`. A `503` means the contact SMTP configuration was rejected; a `502` means submission failed or the fixed recipient was not accepted.
