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
// Writes (into the site folder, or --out):
//   las-vegas-laundry-pickup-and-delivery/index.html              English facts page
//   es/lavanderia-con-recogida-y-entrega-en-las-vegas/index.html  Spanish facts page
//   llms.txt                                                       the same facts as plain text
//   data/facts.json                                                the values used (site folder only)
// and, in the site folder only, the JSON-LD block of index.html (between the facts-jsonld markers).
// The output has no dates or times in it, so a run with unchanged settings changes nothing.
// No em dashes in this file or in anything it writes.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
      description: 'Lavado, secado y doblado con recogida y entrega gratis en ' + cities + ', Nevada. ' + bag + ' por bolsa, mínimo de ' + f.minBags + ' bolsas (' + min + '). Normalmente de regreso en menos de 24 horas.',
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
      earnLink: 'Solicite ser Linen Concierge',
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
        ['¿Cómo me hago Linen Concierge?', 'Solicite en línea en app.porchpickuplaundry.com/apply. Los Linen Concierges se quedan con el ' + f.conciergePct + '% de cada pedido más el ' + f.tipsToConciergePct + '% de las propinas.'],
      ],
    };
  }
  const spec = f.specialty.map((s, i) => lowerAfterFirst(s.nameEn, i) + ' ' + money(s.cents) + ' each');
  return {
    lang: 'en',
    path: PATH_EN,
    title: 'Laundry Pickup and Delivery in Las Vegas: Prices, Service Area and How It Works',
    description: 'Wash, dry and fold laundry service with free pickup and delivery in ' + cities + ', Nevada. ' + bag + ' per bag, ' + f.minBags + '-bag minimum (' + min + '). Usually back within 24 hours.',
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

const STYLE = `
  :root { --navy: #1a2744; --navy-deep: #0f1a2e; --cream: #faf7f2; --stone: #e2d9c8; --gold: #b8942a; --muted: #3a4a6b; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Jost, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: var(--navy-deep); background: var(--cream); line-height: 1.6; font-size: 17px; }
  header.top { background: var(--navy); color: var(--cream); padding: 14px 20px; }
  header.top .wrap { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
  header.top a { color: var(--cream); text-decoration: none; font-weight: 500; }
  header.top a.lang { color: var(--gold); }
  .wrap { max-width: 820px; margin: 0 auto; }
  main { padding: 28px 20px 48px; }
  h1, h2, h3 { font-family: "Playfair Display", Georgia, serif; color: var(--navy); line-height: 1.25; }
  h1 { font-size: 2rem; margin: 0 0 8px; }
  h2 { font-size: 1.35rem; margin: 28px 0 8px; border-top: 1px solid var(--stone); padding-top: 20px; }
  h3 { font-size: 1.08rem; margin: 18px 0 4px; }
  p { margin: 0 0 10px; }
  .lead { color: var(--muted); }
  .status { background: #fff; border: 1px solid var(--stone); border-left: 4px solid var(--gold); padding: 12px 16px; border-radius: 10px; }
  a { color: var(--navy); }
  .btn { display: inline-block; background: var(--navy); color: var(--cream); padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 500; margin-top: 6px; }
  footer { border-top: 1px solid var(--stone); padding: 20px; color: var(--muted); font-size: 0.95rem; }
`;

// Refreshes the status line from the app (the same check the booking form makes). Without script, or if the
// app cannot be reached, the line built from the last known state stays. Also keeps the visit's ?src tag
// (the same way js/i18n.js does) and adds it to the links into the app.
function statusScript(c) {
  return `<script>
(function () {
  var el = document.getElementById('booking-status');
  var OPEN = ${JSON.stringify(c.statusOpen)}, CLOSED = ${JSON.stringify(c.statusClosed)};
  function show(open) {
    el.setAttribute('data-open', open ? 'true' : 'false');
    var a = el.querySelector('a');
    if (a) a.textContent = open ? OPEN : CLOSED;
  }
  try {
    fetch(${JSON.stringify(APP + '/api/booking-status')}, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && typeof j.open === 'boolean') show(j.open); })
      .catch(function () {});
  } catch (e) {}
  var src = null;
  function clean(v) { var s = String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30); return s || null; }
  try {
    src = clean(new URL(location.href).searchParams.get('src'));
    if (src) sessionStorage.setItem('pplc_src', src); else src = clean(sessionStorage.getItem('pplc_src'));
  } catch (e) {}
  var links = document.querySelectorAll('a[href^="${APP}"]');
  for (var i = 0; i < links.length; i++) {
    try {
      var u = new URL(links[i].href);
      u.searchParams.set('lang', ${JSON.stringify(c.lang)});
      if (src && !u.searchParams.has('src')) u.searchParams.set('src', src);
      links[i].href = u.toString();
    } catch (e) {}
  }
})();
</script>`;
}

export function factsPage(f, lang) {
  const c = copy(f, lang);
  const other = lang === 'es' ? copy(f, 'en') : copy(f, 'es');
  const bookHref = '/#schedule';
  const status = f.bookingOpen ? c.statusOpen : c.statusClosed;
  const sectionHtml = c.sections
    .map(([h, ps]) => '    <h2>' + esc(h) + '</h2>\n' + ps.map((p) => '    <p>' + esc(p) + '</p>').join('\n'))
    .join('\n');
  const faqHtml = c.faq.map(([q, a]) => '    <h3>' + esc(q) + '</h3>\n    <p>' + esc(a) + '</p>').join('\n');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${SITE}${c.path}">
<link rel="alternate" hreflang="en" href="${SITE}${PATH_EN}">
<link rel="alternate" hreflang="es" href="${SITE}${PATH_ES}">
<link rel="alternate" hreflang="x-default" href="${SITE}${PATH_EN}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Porch Pickup Laundry Co.">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:url" content="${SITE}${c.path}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:alt" content="Porch Pickup Laundry Co.">
<meta property="og:locale" content="${lang === 'es' ? 'es_US' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/home_laundry_logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<style>${STYLE}</style>
${ldScript(businessLd(f, lang))}
${ldScript(faqLd(f, lang))}
</head>
<body>
<header class="top">
  <div class="wrap">
    <a href="/">Porch Pickup Laundry Co.</a>
    <a class="lang" href="${other.path}" hreflang="${other.lang}" lang="${other.lang}">${lang === 'es' ? 'English' : 'Español'}</a>
  </div>
</header>
<main>
  <div class="wrap">
    <h1>${esc(c.h1)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <p><a href="${other.path}" hreflang="${other.lang}" lang="${other.lang}">${esc(c.otherLangText)}</a></p>

    <h2>${esc(c.statusTitle)}</h2>
    <p class="status" id="booking-status" data-open="${f.bookingOpen ? 'true' : 'false'}"><a href="${bookHref}">${esc(status)}</a></p>

${sectionHtml}

    <h2>${esc(c.earnTitle)}</h2>
    <p>${esc(c.earnText)}</p>
    <p><a class="btn" href="${APP}/apply">${esc(c.earnLink)}</a></p>

    <h2>${esc(c.contactTitle)}</h2>
    <p>${esc(c.phoneLabel)}: <a href="tel:${PHONE_TEL}">${PHONE_DISPLAY}</a></p>
    <p>${esc(c.emailLabel)}: <a href="mailto:${EMAIL}">${EMAIL}</a></p>

    <h2>${esc(c.faqTitle)}</h2>
${faqHtml}

    <p><a class="btn" href="${bookHref}">${esc(c.bookLink)}</a></p>
  </div>
</main>
<footer>
  <div class="wrap">
    <a href="/">${esc(c.homeLink)}</a> | <a href="${other.path}" hreflang="${other.lang}" lang="${other.lang}">${lang === 'es' ? 'English' : 'Español'}</a> | <a href="${APP}/terms">${lang === 'es' ? 'Términos' : 'Terms'}</a> | <a href="${APP}/privacy">${lang === 'es' ? 'Privacidad' : 'Privacy'}</a>
    <p>&copy; Porch Pickup Laundry Co. Las Vegas, NV.</p>
  </div>
</footer>
${statusScript(c)}
</body>
</html>
`;
}

// ---------- llms.txt ----------

export function llmsTxt(f) {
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
  lines.push('- [Become a Linen Concierge](' + APP + '/apply): the application');
  lines.push('- [My order](' + APP + '/my-orders): customers see their orders');
  lines.push('- [Terms of Service](' + APP + '/terms)');
  lines.push('- [Privacy Policy](' + APP + '/privacy)');
  lines.push('');
  return lines.join('\n');
}

// ---------- home page JSON-LD ----------

const LD_START = '<!-- facts-jsonld:start (built by scripts/build-facts.mjs from the app settings; do not edit by hand) -->';
const LD_END = '<!-- facts-jsonld:end -->';

export function withHomeLd(html, f) {
  const block = LD_START + '\n' + ldScript(businessLd(f, 'en')) + '\n' + LD_END;
  const s = html.indexOf(LD_START);
  const e = html.indexOf(LD_END);
  if (s >= 0 && e > s) return html.slice(0, s) + block + html.slice(e + LD_END.length);
  // First run: put it just before </head>.
  const head = html.indexOf('</head>');
  if (head < 0) throw new Error('index.html has no </head>');
  return html.slice(0, head) + block + '\n' + html.slice(head);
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
  for (const t of [factsPage(facts, 'en'), factsPage(facts, 'es'), llmsTxt(facts)]) {
    if (/\u2014/.test(t)) throw new Error('an em dash got into the output');
  }
  out(PATH_EN.slice(1) + 'index.html', factsPage(facts, 'en'));
  out(PATH_ES.slice(1) + 'index.html', factsPage(facts, 'es'));
  out('llms.txt', llmsTxt(facts));
  if (IN_SITE) {
    out('data/facts.json', JSON.stringify(facts, null, 2) + '\n');
    out('index.html', withHomeLd(readFileSync(path.join(root, 'index.html'), 'utf8'), facts));
  }
  console.log('Facts from ' + from + '. ' + (changed.length ? 'Changed: ' + changed.join(', ') : 'Nothing changed.'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
