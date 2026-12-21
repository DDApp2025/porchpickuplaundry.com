// Everything the site build writes besides the facts pages and llms.txt (app LAUNCH_PLAN.md section 15):
// the home page in both languages and js/i18n.js (from templates/), the area, service and Linen Concierge
// pages, the guides (from content/guides/*.md), the 404 page, and sitemap.xml with last-modified dates.
// Called by scripts/build-facts.mjs. No em dashes in this file or in anything it writes.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import {
  SITE, APP, OG_IMAGE, BUSINESS_NAME, esc, fill, tokens, todayVegas, longDate,
  WEIGHT_WORDS, CONCIERGE_BANNED, CLAIM_BANNED,
} from './common.mjs';
import { inline, markdown, frontMatter, plain } from './markup.mjs';
import { PATHS, contentPages } from './content.mjs';
import { pageHtml, statusBox, ui } from './layout.mjs';
import { generatedEntries, renderI18n, loadDictionaries, renderHome } from './home.mjs';

/** The guides, in the order the plan lists them. */
const GUIDE_ORDER = [
  'laundry-pickup-delivery-cost-las-vegas',
  'wash-and-fold-or-dry-cleaning',
  'how-to-get-laundry-ready-for-pickup',
  'las-vegas-hard-water-laundry',
  'airbnb-laundry-turnover-las-vegas',
  'earn-from-home-doing-laundry-las-vegas',
];

export function readGuides(root) {
  const dir = path.join(root, 'content', 'guides');
  const files = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.md')) : [];
  const guides = files.map((n) => {
    const { meta, body } = frontMatter(readFileSync(path.join(dir, n), 'utf8'));
    const slug = meta.slug || n.replace(/\.md$/, '');
    return { slug, title: meta.title, description: meta.description, body, path: `/guides/${slug}/` };
  });
  guides.sort((a, b) => {
    const ia = GUIDE_ORDER.indexOf(a.slug), ib = GUIDE_ORDER.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.slug.localeCompare(b.slug);
  });
  return guides;
}

/** Footer links for inner pages, per language. */
function footerLinks(lang, guides) {
  const p = (id) => PATHS[id][lang] || PATHS[id].en;
  const en = lang === 'en';
  return {
    areas: [
      { text: 'Las Vegas', href: p('lasVegas') },
      { text: 'Henderson', href: p('henderson') },
      { text: 'Summerlin', href: p('summerlin') },
      { text: 'North Las Vegas', href: p('northLasVegas') },
    ],
    services: [
      { text: en ? 'Wash and fold' : 'Lavado y doblado', href: p('washFold') },
      { text: en ? 'Same-day Rush laundry' : 'Lavandería urgente el mismo día (en inglés)', href: p('sameDay'), lang: 'en' },
      { text: en ? 'Comforters and bedding' : 'Edredones y ropa de cama (en inglés)', href: p('comforter'), lang: 'en' },
      { text: en ? 'Airbnb and rental hosts' : 'Anfitriones de Airbnb (en inglés)', href: p('airbnb'), lang: 'en' },
      { text: en ? 'Small businesses' : 'Pequeños negocios (en inglés)', href: p('business'), lang: 'en' },
      { text: en ? 'Service details and prices' : 'Detalles del servicio y precios', href: p('facts') },
    ],
    guides: [
      { text: en ? 'All guides' : 'Todas las guías', href: PATHS.guides.en, lang: 'en' },
      ...guides.map((g) => ({ text: g.title, href: g.path, lang: 'en' })),
    ],
    company: [
      { text: en ? 'Home and booking' : 'Inicio y reservas', href: p('home') },
      { text: en ? 'Become a Linen Concierge' : 'Hágase Linen Concierge', href: p('concierge') },
      { text: en ? 'My order' : 'Mi pedido', href: APP + '/my-orders' },
      { text: en ? 'Terms' : 'Términos', href: APP + '/terms' },
      { text: en ? 'Privacy' : 'Privacidad', href: APP + '/privacy' },
      { text: en ? 'Español' : 'English', href: en ? '/es/' : '/', lang: en ? 'es' : 'en' },
    ],
  };
}
export { footerLinks };

function guidePages(guides, f, T, businessLd) {
  const pages = [];
  for (const g of guides) {
    if (!g.title || !g.description) throw new Error('guide ' + g.slug + ' needs a title and a description');
    const body = fill(g.body, T, 'guide ' + g.slug);
    const title = (g.title + ' | Porch Pickup Laundry').length <= 65 ? g.title + ' | Porch Pickup Laundry' : g.title;
    const html = [
      `    <h1>${esc(g.title)}</h1>`,
      `    <p class="meta">By ${esc(BUSINESS_NAME)}. Updated <time datetime="@@MODIFIED@@">@@MODIFIED_LONG@@</time>.</p>`,
      markdown(body).split('\n').map((l) => '    ' + l).join('\n'),
      '<!--STATUS:en-->',
      `    <p>More guides: ${guides.filter((o) => o.slug !== g.slug).map((o) => `<a href="${o.path}">${esc(o.title)}</a>`).join(' | ')}</p>`,
    ].join('\n');
    pages.push({
      id: 'guide:' + g.slug, lang: 'en', path: g.path, kind: 'guide', ogType: 'article',
      mainPhrase: g.title,
      title, description: fill(g.description, T, 'guide ' + g.slug), h1: g.title,
      crumbs: [{ name: 'Home', path: '/' }, { name: 'Guides', path: PATHS.guides.en }, { name: g.title, path: g.path }],
      body: html,
      ld: [{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title.slice(0, 110),
        description: fill(g.description, T, 'guide ' + g.slug),
        inLanguage: 'en',
        datePublished: '@@PUBLISHED@@',
        dateModified: '@@MODIFIED@@',
        author: { '@type': 'Organization', name: BUSINESS_NAME, url: SITE + '/' },
        publisher: { '@type': 'Organization', name: BUSINESS_NAME, logo: { '@type': 'ImageObject', url: OG_IMAGE } },
        image: OG_IMAGE,
        mainEntityOfPage: SITE + g.path,
      }],
      bodyText: plain(body),
    });
  }
  pages.push({
    id: 'guides', lang: 'en', path: PATHS.guides.en, kind: 'guides',
    mainPhrase: 'laundry guides Las Vegas',
    title: 'Laundry Guides for Las Vegas | Porch Pickup Laundry',
    description: 'Plain answers to common laundry questions in Las Vegas: what pickup costs, getting laundry ready, hard water, Airbnb turnovers and earning from home.',
    h1: 'Laundry guides for Las Vegas',
    crumbs: [{ name: 'Home', path: '/' }, { name: 'Guides', path: PATHS.guides.en }],
    body: [
      '    <h1>Laundry guides for Las Vegas</h1>',
      '    <p class="lead">Plain answers to the laundry questions people in the Las Vegas valley ask most.</p>',
      '    <ul class="cards">',
      ...guides.map((g) => `      <li><a href="${g.path}">${esc(g.title)}</a><br>${esc(fill(g.description, T, 'guide ' + g.slug))}</li>`),
      '    </ul>',
      '<!--STATUS:en-->',
    ].join('\n'),
    ld: [],
  });
  return pages;
}

function notFoundPage() {
  return {
    id: '404', lang: 'en', path: '/404.html', kind: '404', noindex: true,
    title: 'Page not found | Porch Pickup Laundry',
    description: 'That page is not here. Book a laundry pickup, see our prices and service area, or read our laundry guides.',
    h1: 'We could not find that page',
    crumbs: [],
    body: [
      '    <h1>We could not find that page</h1>',
      '    <p class="lead">The address may be mistyped, or the page may have moved. Here is where most people are headed:</p>',
      '    <ul class="cards">',
      '      <li><a href="/#get-started">Book a laundry pickup</a></li>',
      `      <li><a href="${PATHS.facts.en}">Prices, service area and how it works</a></li>`,
      `      <li><a href="${PATHS.washFold.en}">Wash and fold</a></li>`,
      `      <li><a href="${PATHS.sameDay.en}">Same-day Rush laundry</a></li>`,
      `      <li><a href="${PATHS.concierge.en}">Become a Linen Concierge</a></li>`,
      `      <li><a href="${PATHS.guides.en}">Laundry guides</a></li>`,
      '      <li><a href="/es/">Página en español</a></li>',
      '    </ul>',
    ].join('\n'),
    ld: [],
  };
}

/** The text a visitor sees: tags, scripts, styles and comments removed, then entities decoded once. */
export function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

/** Checks a built page against the rules every page must keep. */
export function checkPage(rel, html, kind) {
  const problems = [];
  if (html.includes('\u2014')) problems.push('an em dash');
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  if (WEIGHT_WORDS.test(text)) problems.push('a weight or per-pound price: ' + text.match(WEIGHT_WORDS)[0]);
  if (CLAIM_BANNED.test(text)) problems.push('a claim the site does not make: ' + text.match(CLAIM_BANNED)[0]);
  if (CONCIERGE_BANNED.test(text)) problems.push('a word Linen Concierge pages never use: ' + text.match(CONCIERGE_BANNED)[0]);
  if (/\{\{[a-zA-Z_:.]+\}\}|@@[A-Z_]+@@|<!--STATUS/.test(html)) problems.push('an unfilled placeholder');
  // Visible text must never show tag text: a tag escaped by mistake shows up as &lt;span or &lt;/ in the text.
  if (/<span|<\/|&lt;/i.test(visibleText(html))) problems.push('tag text visible on the page: ' + visibleText(html).match(/.{0,40}(<span|<\/|&lt;).{0,40}/i)[0]);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(h1 + ' H1 headings');
  if (problems.length) throw new Error(rel + ': ' + problems.join('; '));
}

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);

/**
 * All the files, as { rel: content }, plus the sitemap entries. `lastmod` is the saved data/lastmod.json
 * ({ path: { hash, published, modified } }); the returned `lastmod` is the updated one.
 */
export function buildSiteFiles({ root, facts: f, businessLd, factsPage, lastmod }) {
  const T = tokens(f);
  const guides = readGuides(root);
  const files = {};
  const today = todayVegas();
  const newLastmod = {};
  const sitemap = [];

  // Home page and js/i18n.js
  const generated = generatedEntries(guides);
  const i18n = renderI18n(readFileSync(path.join(root, 'templates', 'i18n.js'), 'utf8'), T, generated);
  files['js/i18n.js'] = i18n;
  const dicts = loadDictionaries(i18n);
  const homeTpl = readFileSync(path.join(root, 'templates', 'index.html'), 'utf8');
  const homes = { en: renderHome(homeTpl, 'en', dicts, T, guides, businessLd, f), es: renderHome(homeTpl, 'es', dicts, T, guides, businessLd, f) };

  const pages = [
    ...contentPages(f, T, businessLd),
    ...guidePages(guides, f, T, businessLd),
  ];
  const withStatus = (page) => {
    // The Linen Concierge pages are for applicants, not customers: applications are open even while customers
    // are on the waitlist, so they show the apply button instead of the booking status and customer price line.
    if (page.kind === 'concierge') {
      const label = page.lang === 'es' ? 'Envíe su solicitud para ser Linen Concierge' : 'Apply to be a Linen Concierge';
      const box = `<div class="cta-box">
      <p class="apply-line"><a class="btn" href="${APP}/apply">${esc(label)}</a></p>
    </div>`;
      return { ...page, body: page.body.split(`<!--STATUS:${page.lang}-->`).join('    ' + box) };
    }
    const extra = page.lang === 'es'
      ? `<p>${esc(T.perBag)} por bolsa, mínimo de ${esc(T.minBags)} bolsas (${esc(T.minOrder)}). Recogida y entrega gratis.</p>`
      : `<p>${esc(T.perBag)} per bag, ${esc(T.minBags)}-bag minimum (${esc(T.minOrder)}). Free pickup and delivery.</p>`;
    return { ...page, body: page.body.split(`<!--STATUS:${page.lang}-->`).join('    ' + statusBox(f, page.lang, extra)) };
  };

  const record = (urlPath, htmlWithPlaceholders) => {
    const hash = sha(htmlWithPlaceholders);
    const old = lastmod[urlPath];
    const rec = old && old.hash === hash ? old : { hash, published: (old && old.published) || today, modified: today };
    newLastmod[urlPath] = rec;
    return rec;
  };
  const dated = (html, rec) => html
    .split('@@PUBLISHED@@').join(rec.published)
    .split('@@MODIFIED_LONG@@').join(longDate(rec.modified, 'en'))
    .split('@@MODIFIED@@').join(rec.modified);

  for (const lang of ['en', 'es']) {
    const rel = lang === 'en' ? 'index.html' : 'es/index.html';
    const rec = record(PATHS.home[lang], homes[lang]);
    files[rel] = homes[lang];
    sitemap.push({ path: PATHS.home[lang], lastmod: rec.modified, priority: lang === 'en' ? '1.0' : '0.9' });
  }
  for (const lang of ['en', 'es']) {
    const html = factsPage(f, lang, footerLinks(lang, guides));
    const rec = record(PATHS.facts[lang], html);
    files[PATHS.facts[lang].slice(1) + 'index.html'] = html;
    sitemap.push({ path: PATHS.facts[lang], lastmod: rec.modified, priority: '0.8' });
  }
  for (const page of pages.map(withStatus)) {
    const html = pageHtml(page, f, footerLinks(page.lang, guides));
    const rec = record(page.path, html);
    files[page.path.slice(1) + 'index.html'] = dated(html, rec);
    sitemap.push({ path: page.path, lastmod: rec.modified, priority: page.kind === 'guide' ? '0.6' : '0.7' });
  }
  files['404.html'] = pageHtml(withStatus(notFoundPage()), f, footerLinks('en', guides));

  for (const [rel, html] of Object.entries(files)) {
    if (rel.endsWith('.html')) checkPage(rel, html);
  }

  // One page per title and per description.
  const seen = new Map();
  const tooLong = [];
  for (const [rel, html] of Object.entries(files)) {
    if (!rel.endsWith('.html')) continue;
    for (const what of ['title', 'description']) {
      const v = what === 'title' ? (html.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1] : (html.match(/<meta name="description"[^>]*content="([^"]*)"/) || [])[1];
      if (!v) throw new Error(rel + ' has no ' + what);
      const k = what + ':' + v;
      if (seen.has(k)) throw new Error(rel + ' and ' + seen.get(k) + ' have the same ' + what);
      seen.set(k, rel);
      const len = v.replace(/&amp;/g, '&').replace(/&quot;/g, '"').length;
      if (what === 'description' && len > 155) tooLong.push(rel + ' description ' + len);
      // The facts page titles are Robert's exact words (section 14), so they are allowed to be longer.
      if (what === 'title' && len > 65 && !rel.includes('lavanderia-con-recogida') && !rel.includes('las-vegas-laundry-pickup-and-delivery')) tooLong.push(rel + ' title ' + len);
    }
  }

  if (tooLong.length) throw new Error('too long (descriptions 155, titles 65 at most):\n  ' + tooLong.join('\n  '));
  files['sitemap.xml'] = sitemapXml(sitemap);
  return { files, lastmod: newLastmod, pages, guides, sitemap };
}

function sitemapXml(entries) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!-- Built by scripts/build-facts.mjs. The app\'s pages (Linen Concierge application, My order, legal pages) are in https://app.porchpickuplaundry.com/sitemap.xml. -->\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map((e) => `  <url>\n    <loc>${SITE}${e.path}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <priority>${e.priority}</priority>\n  </url>`).join('\n') +
    '\n</urlset>\n';
}
