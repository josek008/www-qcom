import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const locales = { en: 'en', es: 'es' };
const defaultLocale = 'en';

export default defineConfig({
  site: 'https://quantumcom.tech',
  output: 'static',
  trailingSlash: 'always',
  i18n: {
    defaultLocale,
    locales: Object.keys(locales),
    routing: { prefixDefaultLocale: false },
  },
  integrations: [sitemap({ i18n: { defaultLocale, locales } })],
  vite: { plugins: [tailwindcss()] },
});
