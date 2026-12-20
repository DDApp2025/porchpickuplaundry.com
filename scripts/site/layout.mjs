// The shell every inner page shares: head (title, description, canonical, hreflang, Open Graph, Twitter card,
// self-hosted fonts), header with the language link, breadcrumbs, the booking status box, and the footer that
// links to every area page, service page and guide. Plain HTML that reads without script; the one small
// script at the end refreshes the booking status and carries the visit's ?src tag into links to the app.
// No em dashes in this file or in anything it writes.

import { SITE, APP, PHONE_DISPLAY, PHONE_TEL, EMAIL, OG_IMAGE, BUSINESS_NAME, esc, ldScript } from './common.mjs';

export const STYLE = `
  @font-face { font-family: 'Jost'; font-style: normal; font-weight: 300 600; font-display: swap; src: url(/fonts/jost-latin.woff2) format('woff2'); }
  @font-face { font-family: 'Playfair Display'; font-style: normal; font-weight: 400 700; font-display: swap; src: url(/fonts/playfair-display-latin.woff2) format('woff2'); }
  :root { --navy: #1a2744; --navy-deep: #0f1a2e; --cream: #faf7f2; --cream-2: #f5f0e8; --stone: #e2d9c8; --gold: #8a6d1a; --muted: #3a4a6b; }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; font-family: Jost, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: var(--navy-deep); background: var(--cream); line-height: 1.65; font-size: 17px; }
  a { color: var(--navy); text-underline-offset: 3px; }
  .wrap { max-width: 860px; margin: 0 auto; padding: 0 20px; }
  header.top { background: #fff; border-bottom: 1px solid var(--stone); }
  header.top .wrap { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding-top: 10px; padding-bottom: 10px; }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--navy); font-weight: 600; }
  .brand img { display: block; width: 44px; height: 44px; }
  .top-links { display: flex; gap: 6px 18px; flex-wrap: wrap; align-items: center; }
  .top-links a { text-decoration: none; font-weight: 500; padding: 8px 0; display: inline-block; }
  .top-links a.lang { color: var(--gold); }
  .top-links a.book { background: var(--navy); color: var(--cream); padding: 8px 16px; border-radius: 999px; }
  main { padding: 18px 0 48px; }
  nav.crumbs ol { list-style: none; padding: 0; margin: 0 0 18px; display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: 15px; color: var(--muted); }
  nav.crumbs li + li::before { content: "/"; margin-right: 8px; color: var(--stone); }
  h1, h2, h3 { font-family: "Playfair Display", Georgia, serif; color: var(--navy); line-height: 1.25; }
  h1 { font-size: clamp(1.8rem, 5vw, 2.4rem); margin: 0 0 12px; }
  h2 { font-size: 1.4rem; margin: 32px 0 10px; border-top: 1px solid var(--stone); padding-top: 22px; }
  h3 { font-size: 1.1rem; margin: 20px 0 6px; }
  p { margin: 0 0 12px; }
  ul, ol { margin: 0 0 14px; padding-left: 1.3em; }
  li { margin-bottom: 6px; }
  .lead { font-size: 1.1rem; color: var(--muted); }
  .meta { font-size: 15px; color: var(--muted); }
  .status, .cta-box { background: #fff; border: 1px solid var(--stone); border-left: 4px solid var(--gold); padding: 14px 18px; border-radius: 10px; margin: 18px 0; }
  .cta-box p { margin: 0 0 8px; }
  .cta-box p:last-child { margin: 0; }
  .btn { display: inline-block; background: var(--navy); color: var(--cream); padding: 12px 20px; border-radius: 999px; text-decoration: none; font-weight: 500; margin-top: 6px; }
  .zips { font-variant-numeric: tabular-nums; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin: 14px 0; padding: 0; list-style: none; }
  .cards li { background: #fff; border: 1px solid var(--stone); border-radius: 10px; padding: 14px 16px; margin: 0; }
  .cards li a { font-weight: 600; }
  footer.site { background: var(--navy-deep); color: rgba(250,247,242,.85); padding: 36px 0 28px; font-size: 15.5px; }
  footer.site a { color: #f5ecd0; display: inline-block; padding: 4px 0; }
  footer.site h2 { color: var(--cream); font-family: Jost, Arial, sans-serif; font-size: 14px; text-transform: uppercase; letter-spacing: .1em; border: 0; padding: 0; margin: 0 0 10px; }
  .fgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 24px; }
  .fgrid ul { list-style: none; padding: 0; margin: 0; }
  .fgrid li { margin: 0; }
  .fine { margin-top: 24px; color: rgba(250,247,242,.7); }
`;

/** Refreshes every booking status line from the app and carries the visit's ?src tag into app links. */
export function pageScript(lang, openText, closedText) {
  return `<script>
(function () {
  var OPEN = ${JSON.stringify(openText)}, CLOSED = ${JSON.stringify(closedText)};
  function show(open) {
    var els = document.querySelectorAll('[data-booking-status]');
    for (var i = 0; i < els.length; i++) {
      els[i].setAttribute('data-open', open ? 'true' : 'false');
      var a = els[i].querySelector('a');
      if (a) a.textContent = open ? OPEN : CLOSED;
    }
  }
  try {
    fetch(${JSON.stringify(APP + '/api/booking-status')}, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && typeof j.open === 'boolean') show(j.open); })
      .catch(function () {});
  } catch (e) {}
  function clean(v) { var s = String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30); return s || null; }
  var src = null;
  try {
    src = clean(new URL(location.href).searchParams.get('src'));
    if (src) sessionStorage.setItem('pplc_src', src); else src = clean(sessionStorage.getItem('pplc_src'));
  } catch (e) {}
  var links = document.querySelectorAll('a[href^="${APP}"]');
  for (var i = 0; i < links.length; i++) {
    try {
      var u = new URL(links[i].href);
      u.searchParams.set('lang', ${JSON.stringify(lang)});
      if (src && !u.searchParams.has('src')) u.searchParams.set('src', src);
      links[i].href = u.toString();
    } catch (e) {}
  }
})();
</script>`;
}

const UI = {
  en: {
    home: 'Home', book: 'Book a pickup', prices: 'Prices', concierge: 'Become a Linen Concierge',
    open: 'Booking is open. Book a pickup online.', closed: 'Opening soon. Join the waitlist.',
    areas: 'Service areas', services: 'Services', guides: 'Guides', company: 'Porch Pickup Laundry',
    serviceDetails: 'Service details', myOrder: 'My order', terms: 'Terms', privacy: 'Privacy',
    crumbs: 'Breadcrumb', lang: 'Español', langLabel: 'Lea esta página en español',
    fine: 'Las Vegas, NV. Wash, dry and fold with free pickup and delivery.',
  },
  es: {
    home: 'Inicio', book: 'Reserve una recogida', prices: 'Precios', concierge: 'Hágase Linen Concierge',
    open: 'Las reservas están abiertas. Reserve una recogida en línea.', closed: 'Muy pronto. Anótese en la lista de espera.',
    areas: 'Zonas de servicio', services: 'Servicios', guides: 'Guías (en inglés)', company: 'Porch Pickup Laundry',
    serviceDetails: 'Detalles del servicio', myOrder: 'Mi pedido', terms: 'Términos', privacy: 'Privacidad',
    crumbs: 'Ruta de navegación', lang: 'English', langLabel: 'Read this page in English',
    fine: 'Las Vegas, NV. Lavado, secado y doblado con recogida y entrega gratis.',
  },
};
export const ui = (lang) => UI[lang];

/** The booking status line: a link to the booking or waitlist form on the home page in the page's language. */
export function statusBox(f, lang, extraHtml = '') {
  const u = UI[lang];
  const href = lang === 'es' ? '/es/#get-started' : '/#get-started';
  return `<div class="cta-box">
      <p class="status-line" data-booking-status data-open="${f.bookingOpen ? 'true' : 'false'}"><a href="${href}"><strong>${esc(f.bookingOpen ? u.open : u.closed)}</strong></a></p>${extraHtml ? '\n      ' + extraHtml : ''}
    </div>`;
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE + it.path })),
  };
}

function footerHtml(lang, links) {
  const u = UI[lang];
  const col = (title, items) => `<div><h2>${esc(title)}</h2><ul>${items.map((l) => `<li><a href="${l.href}"${l.lang && l.lang !== lang ? ` hreflang="${l.lang}" lang="${l.lang}"` : ''}>${esc(l.text)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site">
  <div class="wrap">
    <div class="fgrid">
      ${col(u.areas, links.areas)}
      ${col(u.services, links.services)}
      ${col(u.guides, links.guides)}
      ${col(u.company, links.company)}
    </div>
    <p class="fine">${esc(BUSINESS_NAME)} ${esc(u.fine)} <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a> | <a href="mailto:${EMAIL}">${EMAIL}</a></p>
  </div>
</footer>`;
}

/**
 * A full inner page.
 * page: { lang, path, altPath?, title, description, h1, crumbs: [{name, path}], body (HTML), ld: [objects], noindex? }
 */
export function pageHtml(page, f, links) {
  const u = UI[page.lang];
  const other = page.altPath ? (page.lang === 'es' ? 'en' : 'es') : null;
  const hreflang = page.altPath
    ? [[page.lang, page.path], [other, page.altPath]].sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${p}">`).join('\n') +
      `\n<link rel="alternate" hreflang="x-default" href="${SITE}${page.lang === 'en' ? page.path : page.altPath}">`
    : '';
  const crumbs = page.crumbs && page.crumbs.length > 1
    ? `<nav class="crumbs" aria-label="${esc(u.crumbs)}"><ol>${page.crumbs.map((c, i) => (i === page.crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.path}">${esc(c.name)}</a></li>`)).join('')}</ol></nav>`
    : '';
  const ld = [...(page.crumbs && page.crumbs.length > 1 ? [breadcrumbLd(page.crumbs)] : []), ...(page.ld || [])];
  const homeHref = page.lang === 'es' ? '/es/' : '/';
  const langLink = page.altPath ? `<a class="lang" href="${page.altPath}" hreflang="${other}" lang="${other}">${esc(u.lang)}</a>` : '';
  return `<!DOCTYPE html>
<html lang="${page.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">\n' : ''}${page.noindex ? '' : `<link rel="canonical" href="${SITE}${page.path}">\n`}${hreflang ? hreflang + '\n' : ''}<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:site_name" content="${esc(BUSINESS_NAME)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${SITE}${page.path}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:alt" content="${esc(BUSINESS_NAME)}">
<meta property="og:locale" content="${page.lang === 'es' ? 'es_US' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${OG_IMAGE}">
<link rel="icon" type="image/png" sizes="48x48" href="/images/favicon-48.png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<link rel="preload" href="/fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/playfair-display-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${STYLE}</style>
${ld.map(ldScript).join('\n')}
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${homeHref}"><img src="/images/logo-112.webp" width="44" height="44" alt=""><span>${esc(BUSINESS_NAME)}</span></a>
    <nav class="top-links" aria-label="${page.lang === 'es' ? 'Principal' : 'Main'}">
      <a href="${homeHref}#pricing">${esc(u.prices)}</a>
      ${langLink}
      <a class="book" href="${homeHref}#get-started">${esc(u.book)}</a>
    </nav>
  </div>
</header>
<main>
  <div class="wrap">
    ${crumbs}
${page.body}
  </div>
</main>
${footerHtml(page.lang, links)}
${pageScript(page.lang, u.open, u.closed)}
</body>
</html>
`;
}
