import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { sitePlugin } from './scripts/site-plugin.ts';

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Адреса сайту для canonical, Open Graph і sitemap. На Vercel визначається автоматично.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (process.env.SITE_URL ?? (vercel ? `https://${vercel}` : 'http://localhost:4173')).replace(/\/$/, '');

export default defineConfig({
  plugins: [react(), sitePlugin(site)],
  resolve: { alias: { '@': root('./src') } },
  build: {
    target: 'es2022',
    // Three.js завантажується окремо й лише після показу сторінки.
    chunkSizeWarningLimit: 1100,
    rollupOptions: { input: { main: root('./index.html'), cv: root('./cv/index.html') } },
  },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
