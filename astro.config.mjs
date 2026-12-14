import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const locales = { en: 'en', es: 'es' };
const defaultLocale = 'en';
const redirects = {
  '/contact.html': '/contact/',
  '/projects.html': '/solutions/',
  '/resume.html': '/',
  // /index.html already serves Home on static hosts; a redirect would replace it.
};

// Astro's directory format emits /legacy.html/index.html. GitHub Pages needs
// literal .html files for the old URLs, while the rest of the site uses folders.
const legacyHtmlRedirects = {
  name: 'legacy-html-redirects',
  hooks: {
    async 'astro:build:done'({ dir }) {
      await Promise.all(Object.entries(redirects).map(([from, to]) => writeFile(
        new URL(`.${from}`, dir),
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${to}"><title>Page moved</title><a href="${to}">Continue to the new page</a></html>\n`,
        { flag: 'wx' },
      )));
    },
  },
};

export default defineConfig({
  site: 'https://quantumcom.tech',
  output: 'static',
  trailingSlash: 'always',
  redirects,
  build: { redirects: false },
  i18n: {
    defaultLocale,
    locales: Object.keys(locales),
    routing: { prefixDefaultLocale: false },
  },
  integrations: [sitemap({ i18n: { defaultLocale, locales } }), legacyHtmlRedirects],
  vite: { plugins: [tailwindcss()] },
});
