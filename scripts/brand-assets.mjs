import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const brand = 'public/brand/';
const logo = await readFile(brand + 'vector-file.svg', 'utf8');
// Isolate the original symbol in its native 315-unit coordinate system.
const symbol = logo.match(/<style[\s\S]*?<\/path>/)?.[0];
if (!symbol) throw new Error('Missing vector symbol');
const icon = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 315 315">${symbol}</g></svg>`);
await sharp(brand + 'favicon.png').resize(32).toFile(brand + 'favicon-32.png');
for (const size of [180, 512]) {
  await sharp(icon, { density: 180 }).resize(size).toFile(brand + 'favicon-' + size + '.png');
}
const input = await sharp(Buffer.from(logo)).resize(600).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#000033' } })
  .composite([{ input }]).png().toFile(brand + 'og.png');
