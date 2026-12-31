import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plugin } from 'vite';
import { CvDocument } from '../src/apps/Resume/CvDocument.tsx';
import { profile } from '../src/data/profile.ts';
import { projects } from '../src/data/projects.ts';
import { skillGroups } from '../src/data/skills.ts';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const pages = {
  '/': {
    title: `${profile.name}, ${profile.role} | RE:BOOT`,
    description: `Інтерактивне портфоліо: ${profile.role}, ${profile.headline.join(', ')}. Увімкніть старий комп’ютер, зайдіть у монітор і подивіться проєкти.`,
    path: '/',
  },
  '/cv/': {
    title: `Резюме: ${profile.name}, ${profile.role}`,
    description: `${profile.name}: ${profile.headline.join(', ')}. Проєкти ${projects.map((project) => project.name).join(', ')}.`,
    path: '/cv/',
  },
};

function structuredData(site: string) {
  const author = { '@id': `${site}/#person` };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        ...author,
        name: profile.name,
        alternateName: profile.nameLatin,
        jobTitle: profile.role,
        url: `${site}/`,
        knowsAbout: skillGroups[0]!.items.map((item) => item.name),
        sameAs: profile.contacts.filter((contact) => contact.href && contact.id !== 'email').map((contact) => contact.href),
      },
      ...projects.map((project) => ({
        '@type': 'CreativeWork',
        name: project.name,
        description: project.description[0],
        url: `${site}/cv/#${project.id}`,
        author,
        ...(project.tech.length && { keywords: project.tech.join(', ') }),
        ...(project.repo && { sameAs: project.repo }),
        ...(project.shots[0] && { image: site + project.shots[0].src }),
      })),
    ],
  };
}

function seo(site: string, { title, description, path }: (typeof pages)['/']) {
  const url = site + path;
  const meta = [
    ['property', 'og:type', 'website'],
    ['property', 'og:locale', 'uk_UA'],
    ['property', 'og:site_name', 'RE:BOOT'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', `${site}/og.jpg`],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', 'Старий комп’ютерний монітор на білому тлі, на екрані BIOS'],
    ['name', 'twitter:card', 'summary_large_image'],
  ];
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...meta.map(([kind, key, value]) => `<meta ${kind}="${key}" content="${escape(value!)}" />`),
    `<script type="application/ld+json">${JSON.stringify(structuredData(site)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

/** Додає метадані, наповнює /cv/ готовим HTML і створює robots.txt та sitemap.xml. */
export function sitePlugin(site: string): Plugin {
  const cv = () => renderToStaticMarkup(createElement(CvDocument));
  return {
    name: 'reboot-site',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const page = path.startsWith('/cv') ? pages['/cv/'] : pages['/'];
        return html
          .replace('<!--seo-->', seo(site, page))
          .replace('<!--noscript-->', `<h1>${profile.name}, ${profile.role}</h1><p><a href="/cv/">Відкрити резюме та проєкти</a></p>`)
          .replace('<!--cv-header-->', `<h1>${profile.name}</h1><p class="cv-role">${profile.role}</p>`)
          .replace('<!--cv-->', cv());
      },
    },
    generateBundle() {
      const urls = Object.values(pages).map((page) => `  <url><loc>${site}${page.path}</loc></url>`);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      });
    },
  };
}
