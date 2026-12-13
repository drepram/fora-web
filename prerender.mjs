// Runs after `vite build`: writes one HTML file per route into dist/, each with its own
// title, description, canonical URL, link-preview tags and structured data, plus
// sitemap.xml, robots.txt and 404.html. Set SITE_URL when the site moves to another domain.
import { createServer } from 'vite';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const SITE = (process.env.SITE_URL || 'https://forum-rangkai.pages.dev').replace(/\/$/, '');
const NAME = 'Forum Rangkai';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { render, routes, discord, dateOf } = await vite.ssrLoadModule('/src.js');
await vite.close();

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = path => SITE + (path === '/' ? '/' : path);
const ld = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
// A session without its own card in public/og/ uses the default one.
const card = s => SITE + `/og/${s && existsSync(`public/og/${s.slug}.png`) ? s.slug : 'default'}.png`;
const organization = { '@type': 'Organization', name: NAME, alternateName: 'FORA', url: SITE + '/', logo: SITE + '/apple-touch-icon.png', sameAs: [discord, 'https://github.com/hmrdkn-labs/fora-social'] };

const isoAt = (s, hhmm) => {
  const d = dateOf(s);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${hhmm.replace('.', ':')}:00+07:00`;
};
const people = s => s.speaker.split(/,\s*(?:dan\s+)?|\s+dan\s+/).map(n => n.replace(/\s*\(@[^)]*\)/, '').trim()).filter(Boolean);

function structuredData(path, page) {
  const s = page.session;
  if (path === '/') return [{ '@context': 'https://schema.org', ...organization }, { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, alternateName: 'FORA', url: SITE + '/', inLanguage: 'id' }];
  if (!s) return [];
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Beranda', '/'], ['Sesi', '/sesi'], [s.title, path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(p) })) };
  const times = s.time.match(/(\d{2}\.\d{2})–(\d{2}\.\d{2})/);
  if (s.tba || !times) return [crumbs];
  return [crumbs, {
    '@context': 'https://schema.org', '@type': 'Event', name: s.title, description: page.description, inLanguage: 'id',
    startDate: isoAt(s, times[1]), endDate: isoAt(s, times[2]),
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    location: { '@type': 'VirtualLocation', url: discord }, isAccessibleForFree: true, url: url(path),
    image: [card(s), ...(s.posters || []).map(p => SITE + p)],
    organizer: organization, performer: people(s).map(name => ({ '@type': 'Person', name })),
  }];
}

const template = readFileSync('dist/index.html', 'utf8');
function page(path, { noindex } = {}) {
  const p = render(path);
  const image = card(p.session);
  const head = [
    noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(path)}">`,
    noindex ? '' : '<meta name="robots" content="max-image-preview:large">',
    `<meta property="og:site_name" content="${NAME}">`,
    '<meta property="og:locale" content="id_ID">',
    `<meta property="og:type" content="${p.session ? 'article' : 'website'}">`,
    `<meta property="og:title" content="${esc(p.title)}">`,
    p.description ? `<meta property="og:description" content="${esc(p.description)}">` : '',
    noindex ? '' : `<meta property="og:url" content="${url(path)}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(p.title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...(noindex ? [] : structuredData(path, p).map(ld)),
  ].filter(Boolean).join('\n    ');
  let html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(p.title)}</title>`);
  html = p.description
    ? html.replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(p.description)}">`)
    : html.replace(/\s*<meta name="description" content="[^"]*">/, '');
  return html.replace('</head>', () => `  ${head}\n  </head>`).replace('<div id="app"></div>', () => `<div id="app">${p.html}</div>`);
}

const write = (file, text) => { mkdirSync(dirname('dist/' + file), { recursive: true }); writeFileSync('dist/' + file, text); };
for (const path of routes) write(path === '/' ? 'index.html' : path.slice(1) + '.html', page(path));
write('404.html', page('/404', { noindex: true }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(p => `  <url><loc>${url(p)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${routes.length} pages for ${SITE}`);
