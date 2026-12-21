// Builds the plain facts pages, llms.txt and the structured facts (JSON-LD) from the app's live settings.
// App LAUNCH_PLAN.md section 14 (Robert, 2026-12-19): AI assistants and search engines read plain text and
// structured facts, so the service facts live on one plain HTML page per language that needs no script to read.
//
//   node scripts/build-facts.mjs                 reads https://app.porchpickuplaundry.com/api/public-facts
//   node scripts/build-facts.mjs --api <url>     reads another app (the tests use a local one)
//   node scripts/build-facts.mjs --offline       uses data/facts.json as it is
//   node scripts/build-facts.mjs --out <dir>     writes the pages to another folder (the tests), not the site
//
// Every price comes from the app (admin Settings), never typed here: if the app cannot be reached, the last
// values it gave (data/facts.json) are used, so the pages are always rebuilt, never broken. The GitHub Action
// .github/workflows/build-facts.yml runs this daily and commits only when the output changed.
//
// Writes (into the site folder, or --out), every page from the same facts (app LAUNCH_PLAN.md section 15:
// a price changed in admin reaches every page on the next build):
//   index.html, es/index.html, js/i18n.js       the home page in both languages (from templates/)
//   las-vegas-laundry-pickup-and-delivery/...   the facts pages (English and Spanish)
//   the area, service and Linen Concierge pages, the guides (content/guides/*.md), 404.html
//   sitemap.xml (with each page's last change), llms.txt
//   data/facts.json, data/lastmod.json           the values used and the page dates (site folder only)
// See scripts/site/. A page's date changes only when its content changes, so a run with unchanged settings
// changes nothing.
// No em dashes in this file or in anything it writes.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageHtml, statusBox } from './site/layout.mjs';
import { buildSiteFiles } from './site/build-site.mjs';
import { PATHS } from './site/content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const argValue = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const API = argValue('--api') || 'https://app.porchpickuplaundry.com/api/public-facts';
const OFFLINE = args.includes('--offline');
const OUT = path.resolve(argValue('--out') || root);
const IN_SITE = OUT === root;

export const SITE = 'https://porchpickuplaundry.com';
export const APP = 'https://app.porchpickuplaundry.com';
export const PATH_EN = '/las-vegas-laundry-pickup-and-delivery/';
export const PATH_ES = '/es/lavanderia-con-recogida-y-entrega-en-las-vegas/';
const PHONE_DISPLAY = '(702) 707-4919';
const PHONE_TEL = '+17027074919';
const PHONE_LD = '+1-702-707-4919';
const EMAIL = 'info@nraai.com';
const OG_IMAGE = SITE + '/home_laundry_logo.png';
const CITIES = ['Las Vegas', 'Henderson', 'Summerlin', 'North Las Vegas'];

// ---------- facts ----------

function validFacts(f) {
  const int = (n) => Number.isInteger(n) && n >= 0;
  return f && int(f.perBagCents) && f.perBagCents > 0 && int(f.minBags) && f.minBags > 0 && int(f.minOrderCents) &&
    int(f.rushPerBagCents) && int(f.rushMinOrderCents) && Array.isArray(f.specialty) &&
    f.specialty.every((s) => s && typeof s.nameEn === 'string' && typeof s.nameEs === 'string' && int(s.cents)) &&
    int(f.conciergePct) && f.conciergePct <= 100 && Array.isArray(f.serviceZips) && f.serviceZips.length > 0 &&
    f.serviceZips.every((z) => /^\d{5}$/.test(String(z))) && typeof f.bookingOpen === 'boolean';
}

function pick(f) {
  return {
    currency: 'USD',
    perBagCents: f.perBagCents,
    minBags: f.minBags,
    minOrderCents: f.minOrderCents,
    rushPct: f.rushPct,
    rushPerBagCents: f.rushPerBagCents,
    rushMinOrderCents: f.rushMinOrderCents,
    specialty: f.specialty.map((s) => ({ kind: s.kind, nameEn: s.nameEn, nameEs: s.nameEs, cents: s.cents })),
    conciergePct: f.conciergePct,
    tipsToConciergePct: 100,
    serviceZips: f.serviceZips.map(String).sort(),
    bookingOpen: f.bookingOpen,
  };
}

async function loadFacts() {
  const saved = JSON.parse(readFileSync(path.join(root, 'data', 'facts.json'), 'utf8'));
  if (OFFLINE) return { facts: pick(saved), from: 'data/facts.json (offline)' };
  try {
    const res = await fetch(API, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const live = await res.json();
    if (!validFacts(live)) throw new Error('the answer did not look like the facts');
    return { facts: pick(live), from: API };
  } catch (e) {
    console.warn('Could not read ' + API + ' (' + (e && e.message ? e.message : e) + '): using data/facts.json.');
    return { facts: pick(saved), from: 'data/facts.json (app not reachable)' };
  }
}

// ---------- text ----------

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** $17.99, or $30 for whole dollars (the way the site writes prices). */
export const money = (cents) => '$' + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));
/** 17.99 or 30.00, for the structured facts. */
const decimal = (cents) => (cents / 100).toFixed(2);

function listJoin(items, lang) {
  const and = lang === 'es' ? ' y ' : ' and ';
  return items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + and + items[items.length - 1];
}

/** In a list sentence only the first item keeps its capital letter. */
const lowerAfterFirst = (name, i) => (i === 0 ? name : name.charAt(0).toLowerCase() + name.slice(1));

/** Everything the facts page says, in one language. Each FAQ answer is plain text (it is copied into FAQPage). */
export function copy(f, lang) {
  const bag = money(f.perBagCents);
  const min = money(f.minOrderCents);
  const rushBag = money(f.rushPerBagCents);
  const rushMin = money(f.rushMinOrderCents);
  const zips = f.serviceZips.join(', ');
  const cities = listJoin(CITIES, lang);
  if (lang === 'es') {
    const spec = f.specialty.map((s, i) => lowerAfterFirst(s.nameEs, i) + ' ' + money(s.cents) + ' por pieza');
    return {
      lang: 'es',
      path: PATH_ES,
      title: 'Recogida y entrega de lavandería en Las Vegas: precios, zona de servicio y cómo funciona',
      description: 'Precios, zona de servicio y cómo funciona: lavado, secado y doblado con recogida y entrega gratis en Las Vegas. ' + bag + ' por bolsa, mínimo de ' + f.minBags + ' bolsas.',
      h1: 'Recogida y entrega de lavandería en Las Vegas',
      lead: 'Porch Pickup Laundry Co.: precios, zona de servicio y cómo funciona.',
      otherLangText: 'Read this page in English',
      statusOpen: 'Las reservas están abiertas. Reserve una recogida en línea.',
      statusClosed: 'Muy pronto. Anótese en la lista de espera.',
      sections: [
        ['Qué es', ['Servicio de lavado, secado y doblado con recogida y entrega gratis. Lo hacen Linen Concierges locales, que recogen su ropa, la lavan y la doblan, y se la regresan.']],
        ['Precio', [
          bag + ' por bolsa, con un mínimo de ' + f.minBags + ' bolsas (' + min + '). Menos de ' + f.minBags + ' bolsas se cobra como el mínimo.',
          'Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo.',
          'Precio fijo por bolsa. No pesamos su ropa.',
        ]],
        ['Servicio urgente el mismo día', [
          rushBag + ' por bolsa (mínimo de ' + f.minBags + ' bolsas, ' + rushMin + '). Recogida por la mañana, de 8 AM a 12 PM, y de regreso antes de las 8 PM el mismo día.',
          'Reserve el servicio urgente antes de las 8 PM de la noche anterior. Sujeto a la disponibilidad de los Linen Concierges.',
        ]],
        ['Artículos especiales', [listJoin(spec, 'es') + '. Precio fijo por artículo.']],
        ['Tiempo de entrega', ['La mayoría de los pedidos regresan en menos de 24 horas después de la recogida.']],
        ['Recogida y entrega', ['Gratis. Deje sus bolsas en el porche o junto a la puerta antes de que empiece su horario de recogida (mañana de 8 AM a 12 PM, o tarde de 12 PM a 8 PM). Su ropa limpia y doblada se la regresamos a su porche o a su puerta.']],
        ['Zona de servicio', [cities + ', Nevada.', 'Códigos postales: ' + zips + '.']],
        ['Cómo reservar', ['En línea en porchpickuplaundry.com. No hay que descargar ninguna aplicación y no hay suscripción.']],
        ['Pago', ['Con tarjeta, cobrada al reservar. Las bolsas adicionales o los artículos especiales se cobran a la misma tarjeta al recoger su ropa.', 'Las propinas son opcionales y el ' + f.tipsToConciergePct + '% va para el Linen Concierge.']],
      ],
      earnTitle: 'Gane con nosotros',
      earnText: 'Los Linen Concierges se quedan con el ' + f.conciergePct + '% de cada pedido más el ' + f.tipsToConciergePct + '% de las propinas.',
      earnLink: 'Envíe su solicitud para ser Linen Concierge',
      contactTitle: 'Contacto',
      phoneLabel: 'Teléfono',
      emailLabel: 'Correo electrónico',
      statusTitle: 'Estado',
      faqTitle: 'Preguntas frecuentes',
      bookLink: 'Reserve una recogida',
      homeLink: 'Página principal',
      faq: [
        ['¿Cuánto cuesta la recogida de lavandería en Las Vegas?', 'Porch Pickup Laundry cobra ' + bag + ' por bolsa por lavar, secar y doblar, con recogida y entrega gratis. Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo. El precio es fijo por bolsa, sin pesar la ropa.'],
        ['¿Hay un pedido mínimo?', 'Sí. El mínimo es de ' + f.minBags + ' bolsas, ' + min + '. Menos de ' + f.minBags + ' bolsas se cobra como el mínimo de ' + f.minBags + ' bolsas.'],
        ['¿De qué tamaño es una bolsa?', 'Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo.'],
        ['¿Qué tan rápido es?', 'La mayoría de los pedidos regresan en menos de 24 horas después de la recogida.'],
        ['¿Tienen servicio el mismo día?', 'Sí. El servicio urgente cuesta ' + rushBag + ' por bolsa (mínimo de ' + f.minBags + ' bolsas, ' + rushMin + '): recogemos por la mañana, de 8 AM a 12 PM, y regresamos su ropa antes de las 8 PM el mismo día. Resérvelo antes de las 8 PM de la noche anterior. Sujeto a la disponibilidad de los Linen Concierges.'],
        ['¿En qué zonas dan servicio?', cities + ', Nevada. Códigos postales: ' + zips + '.'],
        ['¿Tengo que estar en casa?', 'No. Deje sus bolsas en el porche o junto a la puerta antes de que empiece su horario de recogida. Le regresamos su ropa limpia y doblada a su porche o a su puerta.'],
        ['¿Cómo pago?', 'Con tarjeta, en línea al reservar. Cobramos a su tarjeta el mínimo de ' + f.minBags + ' bolsas, ' + min + ', y la guardamos. Las bolsas adicionales o los artículos especiales se cobran a la misma tarjeta al recoger su ropa.'],
        ['¿Puedo dejar propina?', 'Sí. Las propinas son opcionales y el ' + f.tipsToConciergePct + '% de cada propina va para su Linen Concierge.'],
        ['¿Cómo me hago Linen Concierge?', 'Envíe su solicitud en línea en app.porchpickuplaundry.com/apply. Los Linen Concierges se quedan con el ' + f.conciergePct + '% de cada pedido más el ' + f.tipsToConciergePct + '% de las propinas.'],
      ],
    };
  }
  const spec = f.specialty.map((s, i) => lowerAfterFirst(s.nameEn, i) + ' ' + money(s.cents) + ' each');
  return {
    lang: 'en',
    path: PATH_EN,
    title: 'Laundry Pickup and Delivery in Las Vegas: Prices, Service Area and How It Works',
    description: 'Prices, service area and how it works: wash, dry and fold with free pickup and delivery in the Las Vegas valley. ' + bag + ' per bag, ' + f.minBags + '-bag minimum (' + min + ').',
    h1: 'Laundry Pickup and Delivery in Las Vegas',
    lead: 'Porch Pickup Laundry Co.: prices, service area and how it works.',
    otherLangText: 'Lea esta página en español',
    statusOpen: 'Booking is open. Book a pickup online.',
    statusClosed: 'Opening soon. Join the waitlist.',
    sections: [
      ['What it is', ['Wash, dry and fold laundry service with free pickup and delivery, done by local Linen Concierges who pick up your laundry, wash and fold it, and bring it back.']],
      ['Price', [
        bag + ' per bag, ' + f.minBags + '-bag minimum (' + min + '). Fewer than ' + f.minBags + ' bags is billed as the minimum.',
        'One bag is a standard 13-gallon kitchen bag, tied closed.',
        'Flat price per bag, no weighing.',
      ]],
      ['Same-day Rush', [
        rushBag + ' per bag (' + f.minBags + '-bag Rush minimum ' + rushMin + '). Morning pickup, 8 AM to 12 PM, back by 8 PM the same day.',
        'Book Rush by 8 PM the evening before. Subject to Linen Concierge availability.',
      ]],
      ['Specialty items', [listJoin(spec, 'en') + '. Fixed price per item.']],
      ['Turnaround', ['Most orders are back within 24 hours of pickup.']],
      ['Pickup and delivery', ['Free. Leave your bags on your porch or by your front door before your pickup window starts (morning 8 AM to 12 PM, or afternoon 12 PM to 8 PM). Your clean, folded laundry comes back to your porch or front door.']],
      ['Service area', [cities + ', Nevada.', 'ZIP codes: ' + zips + '.']],
      ['How to book', ['Online at porchpickuplaundry.com. No app to download, no subscription.']],
      ['Payment', ['Card, charged at booking. Extra bags or specialty items are charged to the same card at pickup.', 'Tips are optional, and ' + f.tipsToConciergePct + '% goes to the Linen Concierge.']],
    ],
    earnTitle: 'Earn with us',
    earnText: 'Linen Concierges keep ' + f.conciergePct + '% of every order plus ' + f.tipsToConciergePct + '% of tips.',
    earnLink: 'Apply to be a Linen Concierge',
    contactTitle: 'Contact',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    statusTitle: 'Status',
    faqTitle: 'Frequently asked questions',
    bookLink: 'Book a pickup',
    homeLink: 'Home',
    faq: [
      ['How much does laundry pickup cost in Las Vegas?', 'Porch Pickup Laundry charges ' + bag + ' per bag for wash, dry and fold, with free pickup and delivery. One bag is a standard 13-gallon kitchen bag, tied closed. The price is flat per bag, with no weighing.'],
      ['Is there a minimum order?', 'Yes. The minimum is ' + f.minBags + ' bags, ' + min + '. Fewer than ' + f.minBags + ' bags is billed as the ' + f.minBags + '-bag minimum.'],
      ['How big is a bag?', 'One bag is a standard 13-gallon kitchen bag, tied closed.'],
      ['How fast is it?', 'Most orders are back within 24 hours of pickup.'],
      ['Do you offer same-day service?', 'Yes. Same-day Rush is ' + rushBag + ' per bag (' + f.minBags + '-bag Rush minimum ' + rushMin + '): picked up in the morning, 8 AM to 12 PM, and back by 8 PM the same day. Book it by 8 PM the evening before. Subject to Linen Concierge availability.'],
      ['What areas do you serve?', cities + ', Nevada. ZIP codes: ' + zips + '.'],
      ['Do I need to be home?', 'No. Leave your bags on your porch or by your front door before your pickup window starts. Your clean, folded laundry comes back to your porch or front door.'],
      ['How do I pay?', 'By card, online when you book. Your card is charged the ' + f.minBags + '-bag minimum, ' + min + ', and saved. Extra bags or specialty items are charged to the same card at pickup.'],
      ['Can I tip?', 'Yes. Tips are optional, and ' + f.tipsToConciergePct + '% of every tip goes to your Linen Concierge.'],
      ['How do I become a Linen Concierge?', 'Apply online at app.porchpickuplaundry.com/apply. Linen Concierges keep ' + f.conciergePct + '% of every order plus ' + f.tipsToConciergePct + '% of tips.'],
    ],
  };
}

// ---------- structured facts ----------

/** LocalBusiness with its OfferCatalog. A service-area business: areaServed only, no street address, no ratings. */
export function businessLd(f, lang = 'en') {
  const c = copy(f, lang);
  const name = (en, es) => (lang === 'es' ? es : en);
  const offer = (n, desc, cents, unit) => ({
    '@type': 'Offer',
    name: n,
    description: desc,
    price: decimal(cents),
    priceCurrency: 'USD',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: decimal(cents), priceCurrency: 'USD', unitText: unit },
    itemOffered: { '@type': 'Service', name: n },
  });
  const bagUnit = name('bag', 'bolsa');
  const itemUnit = name('item', 'artículo');
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'DryCleaningOrLaundry'],
    '@id': SITE + '/#business',
    name: 'Porch Pickup Laundry Co.',
    url: SITE + '/',
    telephone: PHONE_LD,
    email: EMAIL,
    image: OG_IMAGE,
    logo: OG_IMAGE,
    description: c.description,
    priceRange: name(money(f.perBagCents) + ' per bag, ' + f.minBags + '-bag minimum', money(f.perBagCents) + ' por bolsa, mínimo de ' + f.minBags + ' bolsas'),
    currenciesAccepted: 'USD',
    paymentAccepted: name('Credit card, debit card', 'Tarjeta de crédito, tarjeta de débito'),
    knowsLanguage: ['en', 'es'],
    areaServed: CITIES.map((city) => ({ '@type': 'City', name: city, containedInPlace: { '@type': 'State', name: 'Nevada' } })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: name('Laundry pickup and delivery', 'Recogida y entrega de lavandería'),
      itemListElement: [
        offer(name('Wash, dry and fold', 'Lavado, secado y doblado'), name('One bag is a standard 13-gallon kitchen bag, tied closed. ' + f.minBags + '-bag minimum, free pickup and delivery.', 'Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo. Mínimo de ' + f.minBags + ' bolsas, recogida y entrega gratis.'), f.perBagCents, bagUnit),
        offer(name('Same-day Rush', 'Servicio urgente el mismo día'), name('Morning pickup, back by 8 PM the same day. ' + f.minBags + '-bag Rush minimum.', 'Recogida por la mañana, de regreso antes de las 8 PM el mismo día. Mínimo de ' + f.minBags + ' bolsas.'), f.rushPerBagCents, bagUnit),
        ...f.specialty.map((s) => offer(name(s.nameEn, s.nameEs), name('Fixed price per item.', 'Precio fijo por artículo.'), s.cents, itemUnit)),
      ],
    },
  };
}

/** FAQPage with exactly the questions and answers shown on the facts page. */
export function faqLd(f, lang) {
  const c = copy(f, lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

const ldScript = (obj) => '<script type="application/ld+json">\n' + JSON.stringify(obj, null, 2).replace(/</g, '\\u003c') + '\n</script>';

// ---------- the facts page ----------

/** The facts page in one language, in the shared page shell (scripts/site/layout.mjs). */
export function factsPage(f, lang, links) {
  const c = copy(f, lang);
  const other = lang === 'es' ? copy(f, 'en') : copy(f, 'es');
  const sectionHtml = c.sections
    .map(([h, ps]) => '    <h2>' + esc(h) + '</h2>\n' + ps.map((p) => '    <p>' + esc(p) + '</p>').join('\n'))
    .join('\n');
  const faqHtml = c.faq.map(([q, a]) => '    <h3>' + esc(q) + '</h3>\n    <p>' + esc(a) + '</p>').join('\n');
  const body = `    <h1>${esc(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <p><a href="${other.path}" hreflang="${other.lang}" lang="${other.lang}">${esc(c.otherLangText)}</a></p>

    <h2>${esc(c.statusTitle)}</h2>
    ${statusBox(f, lang)}

${sectionHtml}

    <h2>${esc(c.earnTitle)}</h2>
    <p>${esc(c.earnText)} <a href="${PATHS.concierge[lang]}">${esc(lang === 'es' ? 'Cómo funciona' : 'How it works')}</a></p>
    <p><a class="btn" href="${APP}/apply">${esc(c.earnLink)}</a></p>

    <h2>${esc(c.contactTitle)}</h2>
    <p>${esc(c.phoneLabel)}: <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></p>
    <p>${esc(c.emailLabel)}: <a href="mailto:${EMAIL}">${EMAIL}</a></p>

    <h2>${esc(c.faqTitle)}</h2>
${faqHtml}

    <p><a class="btn" href="${lang === 'es' ? '/es/#get-started' : '/#get-started'}">${esc(c.bookLink)}</a></p>`;
  return pageHtml({
    lang, path: c.path, altPath: other.path, kind: 'facts',
    title: c.title, description: c.description, h1: c.h1,
    crumbs: [{ name: c.homeLink, path: lang === 'es' ? '/es/' : '/' }, { name: lang === 'es' ? 'Detalles del servicio' : 'Service details', path: c.path }],
    body,
    ld: [businessLd(f, lang), faqLd(f, lang)],
  }, f, links);
}

// ---------- llms.txt ----------

export function llmsTxt(f, morePages = []) {
  const c = copy(f, 'en');
  const lines = [
    '# Porch Pickup Laundry Co.',
    '',
    '> ' + c.description,
    '',
    'Laundry pickup and delivery in ' + listJoin(CITIES, 'en') + ', Nevada. Wash, dry and fold, done by local Linen Concierges.',
    '',
    '## Facts',
    '',
  ];
  for (const [h, ps] of c.sections) lines.push('- ' + h + ': ' + ps.join(' '));
  lines.push('- Status: ' + (f.bookingOpen ? c.statusOpen : c.statusClosed));
  lines.push('- ' + c.earnTitle + ': ' + c.earnText + ' Apply: ' + APP + '/apply');
  lines.push('- Contact: phone ' + PHONE_DISPLAY + ', email ' + EMAIL);
  lines.push('', '## Pages', '');
  lines.push('- [Service details (English)](' + SITE + PATH_EN + '): prices, service area, how it works, FAQ');
  lines.push('- [Detalles del servicio (Español)](' + SITE + PATH_ES + '): precios, zona de servicio, cómo funciona, preguntas frecuentes');
  lines.push('- [Home and booking](' + SITE + '/): book a pickup online');
  lines.push('- [Página principal en español](' + SITE + '/es/)');
  for (const p of morePages) lines.push('- [' + p.title + '](' + SITE + p.path + ')' + (p.note ? ': ' + p.note : ''));
  lines.push('- [Become a Linen Concierge](' + APP + '/apply): the application');
  lines.push('- [My order](' + APP + '/my-orders): customers see their orders');
  lines.push('- [Terms of Service](' + APP + '/terms)');
  lines.push('- [Privacy Policy](' + APP + '/privacy)');
  lines.push('');
  return lines.join('\n');
}

// ---------- run ----------

function write(rel, text) {
  const file = path.join(OUT, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  const before = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (before === text) return false;
  writeFileSync(file, text);
  return true;
}

async function main() {
  const { facts, from } = await loadFacts();
  const changed = [];
  const out = (rel, text) => { if (write(rel, text)) changed.push(rel); };
  const lastmodFile = path.join(root, 'data', 'lastmod.json');
  const lastmod = existsSync(lastmodFile) ? JSON.parse(readFileSync(lastmodFile, 'utf8')) : {};
  const site = buildSiteFiles({ root, facts, businessLd, factsPage, lastmod });
  const more = site.pages
    .filter((p) => p.lang === 'en' || p.kind === 'area' || p.kind === 'service' || p.kind === 'concierge')
    .map((p) => ({ title: p.h1 + (p.lang === 'es' ? ' (español)' : ''), path: p.path }));
  const llms = llmsTxt(facts, more);
  if (/\u2014/.test(llms)) throw new Error('an em dash got into llms.txt');
  for (const [rel, text] of Object.entries(site.files)) out(rel, text);
  out('llms.txt', llms);
  if (IN_SITE) {
    out('data/facts.json', JSON.stringify(facts, null, 2) + '\n');
    out('data/lastmod.json', JSON.stringify(site.lastmod, null, 2) + '\n');
  }
  console.log('Facts from ' + from + '. ' + (changed.length ? 'Changed: ' + changed.join(', ') : 'Nothing changed.'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
