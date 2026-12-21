// The words of every area page, service page and Linen Concierge page (app LAUNCH_PLAN.md section 15).
// Every price, minimum and share is a {{token}} filled from the app's settings, so a price change in admin
// reaches every page on the next build. Everything here must be true: no reviews, ratings, awards, "best" or
// "number one" claims, no competitor names, no weights or per-pound prices, no street address.
// Linen Concierge wording: independent contractors; never job, hire, employee, wage, salary or shift, and never
// a weekly or monthly income claim. No em dashes in this file or in anything it writes.

import { SITE, APP, CITIES, esc, fill, listJoin, conciergeCents, money } from './common.mjs';
import { inline, plain } from './markup.mjs';

// ---------- addresses ----------

export const PATHS = {
  home: { en: '/', es: '/es/' },
  facts: { en: '/las-vegas-laundry-pickup-and-delivery/', es: '/es/lavanderia-con-recogida-y-entrega-en-las-vegas/' },
  lasVegas: { en: '/laundry-pickup-las-vegas-nv/', es: '/es/recogida-de-ropa-las-vegas-nv/' },
  henderson: { en: '/laundry-pickup-henderson-nv/', es: '/es/recogida-de-ropa-henderson-nv/' },
  summerlin: { en: '/laundry-pickup-summerlin/', es: '/es/recogida-de-ropa-summerlin/' },
  northLasVegas: { en: '/laundry-pickup-north-las-vegas-nv/', es: '/es/recogida-de-ropa-north-las-vegas-nv/' },
  washFold: { en: '/wash-and-fold-las-vegas/', es: '/es/lavado-y-doblado-las-vegas/' },
  sameDay: { en: '/same-day-laundry-las-vegas/' },
  comforter: { en: '/comforter-cleaning-las-vegas/' },
  airbnb: { en: '/airbnb-laundry-service-las-vegas/' },
  business: { en: '/laundry-service-for-small-businesses-las-vegas/' },
  concierge: { en: '/get-paid-to-do-laundry-from-home-las-vegas/', es: '/es/gane-dinero-lavando-ropa-desde-casa-las-vegas/' },
  guides: { en: '/guides/' },
};

// ---------- which served ZIP codes belong to which area page ----------
// By the city name on the address (Henderson and North Las Vegas are their own cities; Summerlin addresses say
// Las Vegas but these ZIP codes are Summerlin's). Only ZIP codes the app actually serves are ever shown, and any
// served ZIP code not listed here is shown on the Las Vegas page.
const AREA_ZIPS = {
  henderson: ['89002', '89011', '89012', '89014', '89015', '89044', '89052', '89074'],
  northLasVegas: ['89030', '89031', '89032', '89081', '89084', '89085', '89086'],
  summerlin: ['89134', '89135', '89138', '89144'],
};
// ZIP codes in and around named neighborhoods (they cross neighborhood lines, so the pages say "in and around").
const NEIGHBORHOOD_ZIPS = {
  greenValley: ['89014', '89052', '89074'],
  anthem: ['89044', '89052'],
  springValley: ['89103', '89117', '89146', '89147', '89148'],
  enterprise: ['89113', '89123', '89139', '89141', '89178', '89179', '89183'],
  paradise: ['89109', '89119', '89120', '89121', '89169'],
  centennialHills: ['89131', '89143', '89149', '89166'],
};

export function areaZips(f) {
  const served = new Set(f.serviceZips);
  const pick = (list) => list.filter((z) => served.has(z));
  const taken = new Set([...AREA_ZIPS.henderson, ...AREA_ZIPS.northLasVegas, ...AREA_ZIPS.summerlin]);
  return {
    henderson: pick(AREA_ZIPS.henderson),
    northLasVegas: pick(AREA_ZIPS.northLasVegas),
    summerlin: pick(AREA_ZIPS.summerlin),
    lasVegas: f.serviceZips.filter((z) => !taken.has(z)),
    hood: Object.fromEntries(Object.entries(NEIGHBORHOOD_ZIPS).map(([k, v]) => [k, pick(v)])),
  };
}

// ---------- building blocks ----------

const zipText = (zips, lang) => listJoin(zips, lang);

const isHtml = (p) => p.trimStart().startsWith('<');
function section(title, paras) {
  return `    <h2>${esc(title)}</h2>\n` + paras.filter((p) => p && p.trim()).map((p) => (isHtml(p) ? (p.startsWith(' ') ? p : '    ' + p) : `    <p>${inline(p)}</p>`)).join('\n');
}
const ul = (items) => '<ul>' + items.map((i) => `<li>${inline(i)}</li>`).join('') + '</ul>';
const ol = (items) => '<ol>' + items.map((i) => `<li>${inline(i)}</li>`).join('') + '</ol>';

function faqBlock(title, items) {
  return `    <h2>${esc(title)}</h2>\n` + items.map(([q, a]) => `    <h3>${esc(q)}</h3>\n    <p>${inline(a)}</p>`).join('\n');
}
export function faqLd(items, lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
  };
}

function serviceLd({ name, description, lang, url, areas, offers }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    inLanguage: lang,
    url: SITE + url,
    provider: { '@id': SITE + '/#business' },
    areaServed: areas.map((city) => ({ '@type': 'City', name: city, containedInPlace: { '@type': 'State', name: 'Nevada' } })),
    ...(offers && offers.length
      ? {
          offers: offers.map((o) => ({
            '@type': 'Offer',
            name: o.name,
            price: (o.cents / 100).toFixed(2),
            priceCurrency: 'USD',
            priceSpecification: { '@type': 'UnitPriceSpecification', price: (o.cents / 100).toFixed(2), priceCurrency: 'USD', unitText: o.unit },
          })),
        }
      : {}),
  };
}

// ---------- the pages ----------

/**
 * Every content page, filled from the facts. Each page:
 * { id, lang, path, altPath, kind, mainPhrase, title, description, h1, crumbs, body, faq, ld }
 */
export function contentPages(f, T, businessLd) {
  const Z = areaZips(f);
  const t = (s, where) => fill(s, T, where);
  const pages = [];
  const homeCrumb = { en: { name: 'Home', path: '/' }, es: { name: 'Inicio', path: '/es/' } };
  const statusLine = (lang) => `<!--STATUS:${lang}-->`;
  const rushWordEn = f.rushPct === 100 ? 'double' : `${f.rushPct}% more`;
  const rushWordEs = f.rushPct === 100 ? 'el doble' : `un ${f.rushPct}% más`;

  function add(p) {
    const faqItems = (p.faq || []).map(([q, a]) => [t(q, p.path), t(a, p.path)]);
    const body = [
      `    <h1>${esc(t(p.h1, p.path))}</h1>`,
      `    <p class="lead">${inline(t(p.lead, p.path))}</p>`,
      statusLine(p.lang),
      ...p.sections.map(([title, paras]) => section(t(title, p.path), paras.map((x) => t(x, p.path)))),
      p.after ? p.after : '',
      faqItems.length ? faqBlock(p.lang === 'es' ? 'Preguntas frecuentes' : 'Frequently asked questions', faqItems) : '',
      statusLine(p.lang),
    ].filter(Boolean).join('\n');
    const ld = [...(p.ld || [])];
    if (faqItems.length) ld.push(faqLd(faqItems, p.lang));
    pages.push({
      ...p,
      title: t(p.title, p.path),
      description: t(p.description, p.path),
      h1: t(p.h1, p.path),
      crumbs: [homeCrumb[p.lang], { name: t(p.crumb || p.h1, p.path), path: p.path }],
      body,
      faq: faqItems,
      ld,
    });
  }

  const priceLineEn = '{{perBag}} per bag with a {{minBags}}-bag minimum ({{minOrder}}). One bag is a standard 13-gallon kitchen bag, tied closed. Flat price per bag, no weighing, and pickup and delivery are free.';
  const priceLineEs = '{{perBag}} por bolsa, con un mínimo de {{minBags}} bolsas ({{minOrder}}). Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo. Precio fijo por bolsa, sin pesar la ropa, y la recogida y la entrega son gratis.';
  const windowsEn = 'Choose a morning window (8 AM to 12 PM) or an afternoon window (12 PM to 8 PM) when you book. Leave your tied bags on your porch or by your front door before the window starts, and your clean, folded laundry comes back to the same spot, usually within 24 hours.';
  const windowsEs = 'Al reservar, elija un horario en la mañana (8 a. m. a 12 p. m.) o en la tarde (12 p. m. a 8 p. m.). Deje sus bolsas cerradas en el porche o junto a la puerta antes de que empiece el horario, y su ropa limpia y doblada regresa al mismo lugar, normalmente en menos de 24 horas.';
  const rushLineEn = 'Need it the same day? Same-day Rush is {{rushPerBag}} per bag ({{minBags}}-bag Rush minimum {{rushMinOrder}}): picked up in the morning, 8 AM to 12 PM, and back by 8 PM. Book it by 8 PM the evening before. Rush depends on a Linen Concierge being available.';
  const rushLineEs = '¿La necesita el mismo día? El servicio urgente cuesta {{rushPerBag}} por bolsa (mínimo de {{minBags}} bolsas, {{rushMinOrder}}): recogemos en la mañana, de 8 a. m. a 12 p. m., y regresa antes de las 8 p. m. Resérvelo antes de las 8 p. m. del día anterior. Depende de que haya un Linen Concierge disponible.';
  const ld = (lang, name, description, url, areas, offers) => serviceLd({ name, description, lang, url, areas, offers });
  const washOffer = (lang) => [{ name: lang === 'es' ? 'Lavado, secado y doblado' : 'Wash, dry and fold', cents: f.perBagCents, unit: lang === 'es' ? 'bolsa' : 'bag' }];

  // ---------- Las Vegas ----------
  const lv = Z.lasVegas;
  const hood = Z.hood;
  const hoodBlock = (lang) => {
    const rows = lang === 'es'
      ? [
          ['Spring Valley', 'Una comunidad fuera de los límites de la ciudad al oeste del Strip, con muchos complejos de apartamentos y vecindarios de casas.', hood.springValley],
          ['Enterprise, Mountains Edge y Southern Highlands', 'Una zona fuera de los límites de la ciudad del suroeste del valle que incluye las comunidades planificadas de Mountains Edge y Southern Highlands.', hood.enterprise],
          ['Paradise y los alrededores del Strip', 'La comunidad fuera de los límites de la ciudad donde está la mayor parte del Strip de Las Vegas, con muchos condominios, apartamentos y rentas a corto plazo.', hood.paradise],
          ['Centennial Hills', 'El noroeste de la ciudad de Las Vegas, con vecindarios de casas en su mayoría más nuevos.', hood.centennialHills],
        ]
      : [
          ['Spring Valley', 'An unincorporated community west of the Strip with many apartment complexes and single-family neighborhoods.', hood.springValley],
          ['Enterprise, Mountains Edge and Southern Highlands', 'An unincorporated area in the southwest valley that includes the master-planned communities of Mountains Edge and Southern Highlands.', hood.enterprise],
          ['Paradise and the area around the Strip', 'The unincorporated town that holds most of the Las Vegas Strip, with many condos, apartments and short-term rentals.', hood.paradise],
          ['Centennial Hills', 'The northwest corner of the city of Las Vegas, mostly newer single-family neighborhoods.', hood.centennialHills],
        ];
    return rows.filter((r) => r[2].length).map(([name, text, zips]) =>
      `    <h3>${esc(name)}</h3>\n    <p>${esc(text)} ${esc(lang === 'es' ? 'Códigos postales en la zona y sus alrededores donde damos servicio:' : 'ZIP codes in and around it that we serve:')} <span class="zips">${esc(zipText(zips, lang))}</span>.</p>`).join('\n');
  };

  add({
    id: 'lasVegas', lang: 'en', path: PATHS.lasVegas.en, altPath: PATHS.lasVegas.es, kind: 'area',
    mainPhrase: 'laundry service near me (Las Vegas)',
    title: 'Laundry Service Near Me in Las Vegas | Porch Pickup Laundry',
    description: 'Free laundry pickup and delivery across Las Vegas, from apartments near the Strip to homes in Centennial Hills. {{perBag}} a bag, usually back in 24 hours.',
    h1: 'Laundry pickup and delivery near you in Las Vegas, NV',
    crumb: 'Las Vegas',
    lead: 'Porch Pickup Laundry picks up laundry from homes and apartments across Las Vegas, washes it with fragrance-free detergent, dries and folds it, and brings it back, usually within 24 hours. Pickup and delivery are free.',
    sections: [
      ['Laundry pickup for every kind of Las Vegas home', [
        'Las Vegas has a wide mix of housing: apartments and condos in the central neighborhoods, short-term rentals near the Strip, and newer family homes toward the edges of the valley. Pickup works the same way for all of them. Leave your tied bags at your door before your pickup window starts, and your clean laundry comes back to the same spot.',
      ]],
      ['Apartments, condos and gated communities', [
        'If you live in an apartment or condo, put your bags where your building allows, usually right outside your unit door. When you book, add anything your Linen Concierge needs to know in the order details, such as a building number, a gate instruction or where to leave the bags.',
      ]],
      ['Neighborhoods and ZIP codes we serve in Las Vegas', [
        `We serve these Las Vegas ZIP codes, including the unincorporated communities around the city that use Las Vegas addresses: ${zipText(lv, 'en')}.`,
        hoodBlock('en'),
      ]],
      ['Pickup windows', [windowsEn, rushLineEn]],
      ['Prices', [priceLineEn, 'Read more about our [wash and fold service](' + PATHS.washFold.en + ') or see the [full price list](' + PATHS.facts.en + ').']],
      ['Nearby areas', ['We also pick up in [Henderson](' + PATHS.henderson.en + '), [Summerlin](' + PATHS.summerlin.en + ') and [North Las Vegas](' + PATHS.northLasVegas.en + ').']],
    ],
    faq: [
      ['Do you pick up from apartments in Las Vegas?', 'Yes. Leave your tied bags outside your unit door, or wherever your building allows, before your pickup window starts. Add any building or gate instructions in the order details when you book.'],
      ['Which Las Vegas ZIP codes do you serve?', zipText(lv, 'en') + '.'],
      ['Do you serve short-term rentals near the Strip?', 'Yes, if the address is in a ZIP code we serve. Hosts book the same way as anyone else and pay the same {{perBag}} per bag.'],
      ['Is pickup and delivery free in Las Vegas?', 'Yes. Pickup and delivery are free on every order. You pay {{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}).'],
      ['Can I get same-day laundry in Las Vegas?', 'Yes. Same-day Rush is {{rushPerBag}} per bag ({{minBags}}-bag Rush minimum {{rushMinOrder}}): picked up in the morning, 8 AM to 12 PM, and back by 8 PM the same day. Book it by 8 PM the evening before. It depends on a Linen Concierge being available.'],
    ],
    ld: [ld('en', 'Laundry pickup and delivery in Las Vegas', 'Wash, dry and fold with free pickup and delivery in Las Vegas, Nevada.', PATHS.lasVegas.en, ['Las Vegas'], washOffer('en'))],
  });
  add({
    id: 'lasVegas', lang: 'es', path: PATHS.lasVegas.es, altPath: PATHS.lasVegas.en, kind: 'area',
    mainPhrase: 'lavandería cerca de mí en Las Vegas',
    title: 'Lavandería a domicilio cerca de usted en Las Vegas | Porch Pickup',
    description: 'Recogida y entrega de ropa gratis en Las Vegas, desde apartamentos cerca del Strip hasta casas en Centennial Hills. {{perBag}} por bolsa, en unas 24 horas.',
    h1: 'Recogida y entrega de ropa cerca de usted en Las Vegas, NV',
    crumb: 'Las Vegas',
    lead: 'Porch Pickup Laundry recoge ropa en casas y apartamentos de todo Las Vegas, la lava con detergente sin fragancia, la seca, la dobla y se la regresa, normalmente en menos de 24 horas. La recogida y la entrega son gratis.',
    sections: [
      ['Recogida de ropa para todo tipo de hogar en Las Vegas', [
        'En Las Vegas hay de todo: apartamentos y condominios en los vecindarios del centro, rentas a corto plazo cerca del Strip y casas familiares más nuevas hacia las orillas del valle. La recogida funciona igual para todos. Deje sus bolsas cerradas en su puerta antes de que empiece su horario de recogida, y su ropa limpia regresa al mismo lugar.',
      ]],
      ['Apartamentos, condominios y comunidades privadas', [
        'Si vive en un apartamento o condominio, deje sus bolsas donde su edificio lo permita, normalmente afuera de la puerta de su unidad. Al reservar, escriba en los detalles del pedido lo que su Linen Concierge necesite saber, como el número del edificio, instrucciones para la entrada o dónde dejar las bolsas.',
      ]],
      ['Vecindarios y códigos postales donde damos servicio en Las Vegas', [
        `Damos servicio en estos códigos postales de Las Vegas, incluidas las comunidades fuera de los límites de la ciudad alrededor de la ciudad que usan direcciones de Las Vegas: ${zipText(lv, 'es')}.`,
        hoodBlock('es'),
      ]],
      ['Horarios de recogida', [windowsEs, rushLineEs]],
      ['Precios', [priceLineEs, 'Lea más sobre nuestro [servicio de lavado y doblado](' + PATHS.washFold.es + ') o vea la [lista completa de precios](' + PATHS.facts.es + ').']],
      ['Zonas cercanas', ['También recogemos en [Henderson](' + PATHS.henderson.es + '), [Summerlin](' + PATHS.summerlin.es + ') y [North Las Vegas](' + PATHS.northLasVegas.es + ').']],
    ],
    faq: [
      ['¿Recogen en apartamentos de Las Vegas?', 'Sí. Deje sus bolsas cerradas afuera de la puerta de su unidad, o donde su edificio lo permita, antes de que empiece su horario de recogida. Escriba cualquier instrucción del edificio o de la entrada en los detalles del pedido al reservar.'],
      ['¿En qué códigos postales de Las Vegas dan servicio?', zipText(lv, 'es') + '.'],
      ['¿Dan servicio a rentas a corto plazo cerca del Strip?', 'Sí, si la dirección está en un código postal donde damos servicio. Los anfitriones reservan igual que cualquier persona y pagan el mismo precio de {{perBag}} por bolsa.'],
      ['¿La recogida y la entrega son gratis en Las Vegas?', 'Sí. La recogida y la entrega son gratis en todos los pedidos. Usted paga {{perBag}} por bolsa, con un mínimo de {{minBags}} bolsas ({{minOrder}}).'],
      ['¿Puedo tener mi ropa el mismo día en Las Vegas?', 'Sí. El servicio urgente cuesta {{rushPerBag}} por bolsa (mínimo de {{minBags}} bolsas, {{rushMinOrder}}): recogemos en la mañana, de 8 a. m. a 12 p. m., y regresa antes de las 8 p. m. el mismo día. Resérvelo antes de las 8 p. m. del día anterior. Depende de que haya un Linen Concierge disponible.'],
    ],
    ld: [ld('es', 'Recogida y entrega de ropa en Las Vegas', 'Lavado, secado y doblado con recogida y entrega gratis en Las Vegas, Nevada.', PATHS.lasVegas.es, ['Las Vegas'], washOffer('es'))],
  });

  // ---------- Henderson ----------
  const hz = Z.henderson;
  add({
    id: 'henderson', lang: 'en', path: PATHS.henderson.en, altPath: PATHS.henderson.es, kind: 'area',
    mainPhrase: 'laundry delivery Henderson NV',
    title: 'Laundry Delivery in Henderson, NV | Porch Pickup Laundry',
    description: 'Wash, dry and fold with free pickup and delivery in Henderson, including Green Valley and Anthem. {{perBag}} a bag, usually back within 24 hours.',
    h1: 'Laundry pickup and delivery in Henderson, NV',
    crumb: 'Henderson',
    lead: 'Porch Pickup Laundry picks up laundry across Henderson, washes it with fragrance-free detergent, dries and folds it, and brings it back to your door, usually within 24 hours. Pickup and delivery are free.',
    sections: [
      ['Laundry pickup in Henderson', [
        'Henderson is the second-largest city in Nevada, and much of it is made up of master-planned communities with single-family homes, townhomes and gated neighborhoods. Leave your tied bags on your porch or by your front door before your pickup window starts. Your Linen Concierge brings the clean, folded laundry back to the same spot.',
      ]],
      ['Gated neighborhoods', [
        'If your neighborhood is gated, add the gate instructions in the order details when you book, so your Linen Concierge can reach your door for pickup and delivery.',
      ]],
      ['Henderson ZIP codes we serve', [
        `<p>We serve these Henderson ZIP codes: <span class="zips">${esc(zipText(hz, 'en'))}</span>.</p>`,
        ...(hood.greenValley.length ? [`    <h3>Green Valley</h3>\n    <p>One of the first master-planned communities in Henderson. ZIP codes in and around it that we serve: <span class="zips">${esc(zipText(hood.greenValley, 'en'))}</span>.</p>`] : []),
        ...(hood.anthem.length ? [`    <h3>Anthem</h3>\n    <p>In the hills of southern Henderson. ZIP codes in and around it that we serve: <span class="zips">${esc(zipText(hood.anthem, 'en'))}</span>.</p>`] : []),
      ]],
      ['Pickup windows', [windowsEn, rushLineEn]],
      ['Prices', [priceLineEn, 'Comforters, dog beds and large blankets have their own prices: see [comforter and bedding laundry](' + PATHS.comforter.en + ').']],
      ['Nearby areas', ['We also pick up in [Las Vegas](' + PATHS.lasVegas.en + '), [Summerlin](' + PATHS.summerlin.en + ') and [North Las Vegas](' + PATHS.northLasVegas.en + ').']],
    ],
    faq: [
      ['Do you pick up in Green Valley and Anthem?', 'Yes. Both are in our Henderson service area.'],
      ['What if I live in a gated neighborhood?', 'Add your gate instructions in the order details when you book, so your Linen Concierge can reach your door.'],
      ['Which Henderson ZIP codes do you serve?', zipText(hz, 'en') + '.'],
      ['How long does laundry take in Henderson?', 'Most orders are back within 24 hours of pickup. With Same-day Rush, a morning pickup comes back by 8 PM the same day.'],
      ['How much does laundry pickup cost in Henderson?', '{{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}). Pickup and delivery are free.'],
    ],
    ld: [ld('en', 'Laundry pickup and delivery in Henderson', 'Wash, dry and fold with free pickup and delivery in Henderson, Nevada.', PATHS.henderson.en, ['Henderson'], washOffer('en'))],
  });
  add({
    id: 'henderson', lang: 'es', path: PATHS.henderson.es, altPath: PATHS.henderson.en, kind: 'area',
    mainPhrase: 'lavandería a domicilio en Henderson NV',
    title: 'Lavandería a domicilio en Henderson, NV | Porch Pickup Laundry',
    description: 'Lavado, secado y doblado con recogida y entrega gratis en Henderson, incluidos Green Valley y Anthem. {{perBag}} por bolsa, normalmente en 24 horas.',
    h1: 'Recogida y entrega de ropa en Henderson, NV',
    crumb: 'Henderson',
    lead: 'Porch Pickup Laundry recoge ropa en todo Henderson, la lava con detergente sin fragancia, la seca, la dobla y se la regresa a su puerta, normalmente en menos de 24 horas. La recogida y la entrega son gratis.',
    sections: [
      ['Recogida de ropa en Henderson', [
        'Henderson es la segunda ciudad más grande de Nevada, y gran parte de ella son comunidades planificadas con casas, casas adosadas y vecindarios privados. Deje sus bolsas cerradas en el porche o junto a la puerta antes de que empiece su horario de recogida. Su Linen Concierge regresa la ropa limpia y doblada al mismo lugar.',
      ]],
      ['Vecindarios privados', [
        'Si su vecindario tiene entrada controlada, escriba las instrucciones para la entrada en los detalles del pedido al reservar, para que su Linen Concierge pueda llegar a su puerta para la recogida y la entrega.',
      ]],
      ['Códigos postales de Henderson donde damos servicio', [
        `<p>Damos servicio en estos códigos postales de Henderson: <span class="zips">${esc(zipText(hz, 'es'))}</span>.</p>`,
        ...(hood.greenValley.length ? [`    <h3>Green Valley</h3>\n    <p>Una de las primeras comunidades planificadas de Henderson. Códigos postales en la zona y sus alrededores donde damos servicio: <span class="zips">${esc(zipText(hood.greenValley, 'es'))}</span>.</p>`] : []),
        ...(hood.anthem.length ? [`    <h3>Anthem</h3>\n    <p>En las colinas del sur de Henderson. Códigos postales en la zona y sus alrededores donde damos servicio: <span class="zips">${esc(zipText(hood.anthem, 'es'))}</span>.</p>`] : []),
      ]],
      ['Horarios de recogida', [windowsEs, rushLineEs]],
      ['Precios', [priceLineEs]],
      ['Zonas cercanas', ['También recogemos en [Las Vegas](' + PATHS.lasVegas.es + '), [Summerlin](' + PATHS.summerlin.es + ') y [North Las Vegas](' + PATHS.northLasVegas.es + ').']],
    ],
    faq: [
      ['¿Recogen en Green Valley y Anthem?', 'Sí. Las dos zonas están dentro de nuestra zona de servicio en Henderson.'],
      ['¿Qué pasa si vivo en un vecindario privado?', 'Escriba las instrucciones para la entrada en los detalles del pedido al reservar, para que su Linen Concierge pueda llegar a su puerta.'],
      ['¿En qué códigos postales de Henderson dan servicio?', zipText(hz, 'es') + '.'],
      ['¿Cuánto tarda la ropa en Henderson?', 'La mayoría de los pedidos regresan en menos de 24 horas después de la recogida. Con el servicio urgente, una recogida en la mañana regresa antes de las 8 p. m. el mismo día.'],
      ['¿Cuánto cuesta la recogida de ropa en Henderson?', '{{perBag}} por bolsa, con un mínimo de {{minBags}} bolsas ({{minOrder}}). La recogida y la entrega son gratis.'],
    ],
    ld: [ld('es', 'Recogida y entrega de ropa en Henderson', 'Lavado, secado y doblado con recogida y entrega gratis en Henderson, Nevada.', PATHS.henderson.es, ['Henderson'], washOffer('es'))],
  });

  // ---------- Summerlin ----------
  const sz = Z.summerlin;
  const nearSummerlin = ['89128', '89145'].filter((z) => f.serviceZips.includes(z));
  add({
    id: 'summerlin', lang: 'en', path: PATHS.summerlin.en, altPath: PATHS.summerlin.es, kind: 'area',
    mainPhrase: 'wash and fold Summerlin',
    title: 'Wash and Fold in Summerlin, Las Vegas | Porch Pickup Laundry',
    description: 'Free laundry pickup and delivery in Summerlin and Summerlin South, washed, dried and folded. {{perBag}} a bag, usually back within 24 hours.',
    h1: 'Wash and fold laundry pickup in Summerlin',
    crumb: 'Summerlin',
    lead: 'Porch Pickup Laundry picks up laundry in Summerlin, washes it with fragrance-free detergent and no dryer sheets, dries and folds it, and brings it back, usually within 24 hours. Pickup and delivery are free.',
    sections: [
      ['Wash and fold in Summerlin', [
        'Summerlin is a large master-planned community on the west side of the Las Vegas valley, next to the Red Rock Canyon National Conservation Area. Part of it is in the city of Las Vegas and part, Summerlin South, is in unincorporated Clark County. Either way, Summerlin addresses use Las Vegas as the city, so enter Las Vegas as the city when you book.',
        'Some Summerlin neighborhoods are gated. If yours is, add the gate instructions in the order details so your Linen Concierge can reach your door.',
      ]],
      ['Summerlin ZIP codes we serve', [
        `<p>We serve these Summerlin ZIP codes: <span class="zips">${esc(zipText(sz, 'en'))}</span>.${nearSummerlin.length ? ` Nearby ZIP codes ${esc(zipText(nearSummerlin, 'en'))} are in our service area too.` : ''}</p>`,
      ]],
      ['Pickup windows', [windowsEn, rushLineEn]],
      ['Prices', [priceLineEn]],
      ['Nearby areas', ['We also pick up in [Las Vegas](' + PATHS.lasVegas.en + '), [Henderson](' + PATHS.henderson.en + ') and [North Las Vegas](' + PATHS.northLasVegas.en + ').']],
    ],
    faq: [
      ['Do you serve Summerlin South?', 'Yes. Summerlin South is in our service area.'],
      ['What city do I enter for a Summerlin address?', 'Las Vegas. Summerlin addresses use Las Vegas as the city, with ZIP codes such as ' + zipText(sz, 'en') + '.'],
      ['Which Summerlin ZIP codes do you serve?', zipText(sz, 'en') + '.' + (nearSummerlin.length ? ' Nearby ' + zipText(nearSummerlin, 'en') + ' too.' : '')],
      ['Do I need to be home for pickup?', 'No. Leave your tied bags on your porch or by your front door before your pickup window starts. Your clean, folded laundry comes back to the same spot.'],
      ['What detergent do you use?', 'A fragrance-free detergent on every order, with no dryer sheets.'],
    ],
    ld: [ld('en', 'Wash and fold laundry pickup in Summerlin', 'Wash, dry and fold with free pickup and delivery in Summerlin, Las Vegas, Nevada.', PATHS.summerlin.en, ['Summerlin'], washOffer('en'))],
  });
  add({
    id: 'summerlin', lang: 'es', path: PATHS.summerlin.es, altPath: PATHS.summerlin.en, kind: 'area',
    mainPhrase: 'lavado y doblado en Summerlin',
    title: 'Lavado y doblado en Summerlin, Las Vegas | Porch Pickup Laundry',
    description: 'Recogida y entrega de ropa gratis en Summerlin y Summerlin South: lavada, secada y doblada. {{perBag}} por bolsa, normalmente en 24 horas.',
    h1: 'Recogida de ropa para lavado y doblado en Summerlin',
    crumb: 'Summerlin',
    lead: 'Porch Pickup Laundry recoge ropa en Summerlin, la lava con detergente sin fragancia y sin toallitas para secadora, la seca, la dobla y se la regresa, normalmente en menos de 24 horas. La recogida y la entrega son gratis.',
    sections: [
      ['Lavado y doblado en Summerlin', [
        'Summerlin es una comunidad planificada grande en el lado oeste del valle de Las Vegas, junto al Área de Conservación Nacional Red Rock Canyon. Una parte está en la ciudad de Las Vegas y otra, Summerlin South, está en el condado de Clark. De cualquier forma, las direcciones de Summerlin usan Las Vegas como ciudad, así que escriba Las Vegas como ciudad al reservar.',
        'Algunos vecindarios de Summerlin tienen entrada controlada. Si el suyo la tiene, escriba las instrucciones para la entrada en los detalles del pedido para que su Linen Concierge pueda llegar a su puerta.',
      ]],
      ['Códigos postales de Summerlin donde damos servicio', [
        `<p>Damos servicio en estos códigos postales de Summerlin: <span class="zips">${esc(zipText(sz, 'es'))}</span>.${nearSummerlin.length ? ` Los códigos postales cercanos ${esc(zipText(nearSummerlin, 'es'))} también están en nuestra zona de servicio.` : ''}</p>`,
      ]],
      ['Horarios de recogida', [windowsEs, rushLineEs]],
      ['Precios', [priceLineEs]],
      ['Zonas cercanas', ['También recogemos en [Las Vegas](' + PATHS.lasVegas.es + '), [Henderson](' + PATHS.henderson.es + ') y [North Las Vegas](' + PATHS.northLasVegas.es + ').']],
    ],
    faq: [
      ['¿Dan servicio en Summerlin South?', 'Sí. Summerlin South está dentro de nuestra zona de servicio.'],
      ['¿Qué ciudad escribo para una dirección de Summerlin?', 'Las Vegas. Las direcciones de Summerlin usan Las Vegas como ciudad, con códigos postales como ' + zipText(sz, 'es') + '.'],
      ['¿En qué códigos postales de Summerlin dan servicio?', zipText(sz, 'es') + '.' + (nearSummerlin.length ? ' También en los cercanos ' + zipText(nearSummerlin, 'es') + '.' : '')],
      ['¿Tengo que estar en casa para la recogida?', 'No. Deje sus bolsas cerradas en el porche o junto a la puerta antes de que empiece su horario de recogida. Su ropa limpia y doblada regresa al mismo lugar.'],
      ['¿Qué detergente usan?', 'Detergente sin fragancia en todos los pedidos, sin toallitas para secadora.'],
    ],
    ld: [ld('es', 'Recogida de ropa para lavado y doblado en Summerlin', 'Lavado, secado y doblado con recogida y entrega gratis en Summerlin, Las Vegas, Nevada.', PATHS.summerlin.es, ['Summerlin'], washOffer('es'))],
  });

  // ---------- North Las Vegas ----------
  const nz = Z.northLasVegas;
  add({
    id: 'northLasVegas', lang: 'en', path: PATHS.northLasVegas.en, altPath: PATHS.northLasVegas.es, kind: 'area',
    mainPhrase: 'laundry pickup North Las Vegas',
    title: 'Laundry Pickup in North Las Vegas, NV | Porch Pickup Laundry',
    description: 'Free laundry pickup and delivery in North Las Vegas, including Aliante. Washed with fragrance-free detergent, {{perBag}} a bag, usually back in 24 hours.',
    h1: 'Laundry pickup and delivery in North Las Vegas',
    crumb: 'North Las Vegas',
    lead: 'Porch Pickup Laundry picks up laundry in North Las Vegas, washes it with fragrance-free detergent, dries and folds it, and brings it back, usually within 24 hours. Pickup and delivery are free.',
    sections: [
      ['Laundry pickup in North Las Vegas', [
        'North Las Vegas is its own city, separate from Las Vegas, at the north end of the valley. It has established neighborhoods near its southern edge and many newer subdivisions to the north, including the master-planned community of Aliante. Pickup is the same everywhere we serve: leave your tied bags at your door before your window starts.',
      ]],
      ['Hot days', [
        'Las Vegas valley summers are very hot. Your bags need to be out before your pickup window starts, so on hot days set them out close to the start of the window, in the shade if you can, rather than the night before.',
      ]],
      ['North Las Vegas ZIP codes we serve', [
        `<p>We serve these North Las Vegas ZIP codes: <span class="zips">${esc(zipText(nz, 'en'))}</span>.</p>`,
      ]],
      ['Pickup windows', [windowsEn, rushLineEn]],
      ['Prices', [priceLineEn]],
      ['Nearby areas', ['We also pick up in [Las Vegas](' + PATHS.lasVegas.en + '), [Henderson](' + PATHS.henderson.en + ') and [Summerlin](' + PATHS.summerlin.en + ').']],
    ],
    faq: [
      ['Is North Las Vegas in your service area?', 'Yes. We serve these North Las Vegas ZIP codes: ' + zipText(nz, 'en') + '.'],
      ['Do you pick up in Aliante?', 'Yes. Aliante is in our North Las Vegas service area.'],
      ['Should I leave my bags out the night before?', 'Your bags need to be out before your pickup window starts. On hot days, setting them out close to the start of the window, in the shade if you can, is a good idea.'],
      ['How do I pay?', 'By card, online when you book. Your card is charged the {{minBags}}-bag minimum ({{minOrder}}) and saved. Extra bags or specialty items are charged to the same card at pickup.'],
      ['Can I tip my Linen Concierge?', 'Yes. Tips are optional, and 100% of every tip goes to your Linen Concierge.'],
    ],
    ld: [ld('en', 'Laundry pickup and delivery in North Las Vegas', 'Wash, dry and fold with free pickup and delivery in North Las Vegas, Nevada.', PATHS.northLasVegas.en, ['North Las Vegas'], washOffer('en'))],
  });
  add({
    id: 'northLasVegas', lang: 'es', path: PATHS.northLasVegas.es, altPath: PATHS.northLasVegas.en, kind: 'area',
    mainPhrase: 'recogida de ropa en North Las Vegas',
    title: 'Recogida de ropa en North Las Vegas, NV | Porch Pickup Laundry',
    description: 'Recogida y entrega de ropa gratis en North Las Vegas, incluido Aliante. Lavada con detergente sin fragancia, {{perBag}} por bolsa, en unas 24 horas.',
    h1: 'Recogida y entrega de ropa en North Las Vegas',
    crumb: 'North Las Vegas',
    lead: 'Porch Pickup Laundry recoge ropa en North Las Vegas, la lava con detergente sin fragancia, la seca, la dobla y se la regresa, normalmente en menos de 24 horas. La recogida y la entrega son gratis.',
    sections: [
      ['Recogida de ropa en North Las Vegas', [
        'North Las Vegas es una ciudad aparte de Las Vegas, en el norte del valle. Tiene vecindarios establecidos cerca de su orilla sur y muchas subdivisiones más nuevas hacia el norte, incluida la comunidad planificada de Aliante. La recogida es igual en toda nuestra zona: deje sus bolsas cerradas en su puerta antes de que empiece su horario.',
      ]],
      ['Días de calor', [
        'Los veranos en el valle de Las Vegas son muy calurosos. Sus bolsas deben estar afuera antes de que empiece su horario de recogida, así que en días de calor sáquelas poco antes de que empiece el horario, a la sombra si puede, en lugar de la noche anterior.',
      ]],
      ['Códigos postales de North Las Vegas donde damos servicio', [
        `<p>Damos servicio en estos códigos postales de North Las Vegas: <span class="zips">${esc(zipText(nz, 'es'))}</span>.</p>`,
      ]],
      ['Horarios de recogida', [windowsEs, rushLineEs]],
      ['Precios', [priceLineEs]],
      ['Zonas cercanas', ['También recogemos en [Las Vegas](' + PATHS.lasVegas.es + '), [Henderson](' + PATHS.henderson.es + ') y [Summerlin](' + PATHS.summerlin.es + ').']],
    ],
    faq: [
      ['¿North Las Vegas está en su zona de servicio?', 'Sí. Damos servicio en estos códigos postales de North Las Vegas: ' + zipText(nz, 'es') + '.'],
      ['¿Recogen en Aliante?', 'Sí. Aliante está dentro de nuestra zona de servicio en North Las Vegas.'],
      ['¿Debo dejar mis bolsas afuera la noche anterior?', 'Sus bolsas deben estar afuera antes de que empiece su horario de recogida. En días de calor, conviene sacarlas poco antes de que empiece el horario, a la sombra si puede.'],
      ['¿Cómo pago?', 'Con tarjeta, en línea al reservar. Cobramos a su tarjeta el mínimo de {{minBags}} bolsas ({{minOrder}}) y la guardamos. Las bolsas adicionales o los artículos especiales se cobran a la misma tarjeta al recoger su ropa.'],
      ['¿Puedo dejar propina a mi Linen Concierge?', 'Sí. Las propinas son opcionales y el 100% de cada propina va para su Linen Concierge.'],
    ],
    ld: [ld('es', 'Recogida y entrega de ropa en North Las Vegas', 'Lavado, secado y doblado con recogida y entrega gratis en North Las Vegas, Nevada.', PATHS.northLasVegas.es, ['North Las Vegas'], washOffer('es'))],
  });

  // ---------- Wash and fold ----------
  add({
    id: 'washFold', lang: 'en', path: PATHS.washFold.en, altPath: PATHS.washFold.es, kind: 'service',
    mainPhrase: 'wash and fold Las Vegas',
    title: 'Wash and Fold Service in Las Vegas | Porch Pickup Laundry',
    description: 'Wash, dry and fold with fragrance-free detergent and no dryer sheets. {{perBag}} per 13-gallon bag, free pickup and delivery, usually back in 24 hours.',
    h1: 'Wash and fold laundry service in Las Vegas',
    crumb: 'Wash and fold',
    lead: 'Your everyday laundry, washed, dried and folded for you, with free pickup and delivery in Las Vegas, Henderson, Summerlin and North Las Vegas. {{perBag}} per bag, usually back within 24 hours.',
    sections: [
      ['What is included', [
        ul(['Sorted by color and fabric type', 'Washed with fragrance-free detergent on the right cycle', 'No dryer sheets', 'Dried and neatly folded, sorted by type', 'Picked up from and returned to your door, free']),
      ]],
      ['Price', [priceLineEn, 'When you book, your card is charged the {{minBags}}-bag minimum ({{minOrder}}) and saved. Extra bags are counted at pickup and charged to the same card. Comforters, dog beds and large blankets have their own prices: see [comforter and bedding laundry](' + PATHS.comforter.en + ').']],
      ['How it works', [
        ol(['Book online at porchpickuplaundry.com and pick a day and a pickup window. No app to download, no subscription.', 'Leave your tied bags on your porch or by your front door before the window starts.', 'A local Linen Concierge washes, dries and folds your laundry.', 'Your clean, folded laundry comes back to your door, usually within 24 hours.']),
      ]],
      ['Delicates and what to keep out', [
        'Anything labeled hand wash, dry clean only, or otherwise especially delicate should be separated in its own labeled bag with a note. We sort everything by color and fabric type and use the appropriate cycle.',
        'Porch Pickup Laundry washes, dries and folds. It does not dry clean, iron or press. Not sure which you need? Read [wash and fold or dry cleaning](/guides/wash-and-fold-or-dry-cleaning/).',
      ]],
      ['Same-day Rush service', [rushLineEn.replace(/^Need it the same day\? /, '') + ' See [same-day Rush laundry](' + PATHS.sameDay.en + ').']],
    ],
    faq: [
      ['What does wash and fold include?', 'Your laundry is sorted by color and fabric type, washed with fragrance-free detergent on the right cycle, dried without dryer sheets, and neatly folded. Pickup and delivery are free.'],
      ['How much is wash and fold in Las Vegas?', '{{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}). One bag is a standard 13-gallon kitchen bag, tied closed.'],
      ['Do you weigh my laundry?', 'No. You pay a flat {{perBag}} per bag. One bag is a standard 13-gallon kitchen bag, tied closed.'],
      ['What detergent do you use?', 'A fragrance-free detergent on every order. No perfumes, no scents and no dryer sheets.'],
      ['Do you iron or dry clean?', 'No. Porch Pickup Laundry washes, dries and folds. It does not iron, press or dry clean.'],
      ['How fast will I get my laundry back?', 'Most orders are back within 24 hours of pickup. Same-day Rush brings a morning pickup back by 8 PM the same day.'],
    ],
    ld: [businessLd(f, 'en'), ld('en', 'Wash, dry and fold', 'Wash, dry and fold laundry service with free pickup and delivery. One bag is a standard 13-gallon kitchen bag, tied closed.', PATHS.washFold.en, CITIES, washOffer('en'))],
  });
  add({
    id: 'washFold', lang: 'es', path: PATHS.washFold.es, altPath: PATHS.washFold.en, kind: 'service',
    mainPhrase: 'lavado y doblado en Las Vegas',
    title: 'Servicio de lavado y doblado en Las Vegas | Porch Pickup Laundry',
    description: 'Lavado, secado y doblado con detergente sin fragancia y sin toallitas para secadora. {{perBag}} por bolsa de 13 galones, recogida y entrega gratis.',
    h1: 'Servicio de lavado y doblado en Las Vegas',
    crumb: 'Lavado y doblado',
    lead: 'Su ropa de todos los días, lavada, secada y doblada, con recogida y entrega gratis en Las Vegas, Henderson, Summerlin y North Las Vegas. {{perBag}} por bolsa, normalmente de regreso en menos de 24 horas.',
    sections: [
      ['Qué incluye', [
        ul(['Separamos por color y tipo de tela', 'Lavamos con detergente sin fragancia en el ciclo adecuado', 'Sin toallitas para secadora', 'Secada y bien doblada, separada por tipo de prenda', 'Recogida y entrega en su puerta, gratis']),
      ]],
      ['Precio', [priceLineEs, 'Al reservar, cobramos a su tarjeta el mínimo de {{minBags}} bolsas ({{minOrder}}) y la guardamos. Las bolsas adicionales se cuentan al recoger la ropa y se cobran a la misma tarjeta. Los edredones, las camas de perro y las cobijas grandes tienen su propio precio: {{comforter}}, {{dogBed}} y {{largeBlanket}} cada uno.']],
      ['Cómo funciona', [
        ol(['Reserve en línea en porchpickuplaundry.com y elija un día y un horario de recogida. No hay que descargar ninguna aplicación y no hay suscripción.', 'Deje sus bolsas cerradas en el porche o junto a la puerta antes de que empiece el horario.', 'Un Linen Concierge local lava, seca y dobla su ropa.', 'Su ropa limpia y doblada regresa a su puerta, normalmente en menos de 24 horas.']),
      ]],
      ['Prendas delicadas y lo que no debe enviar', [
        'Todo lo que diga lavar a mano, solo lavado en seco o que sea especialmente delicado debe ir aparte, en su propia bolsa marcada y con una nota. Separamos todo por color y tipo de tela y usamos el ciclo adecuado.',
        'Porch Pickup Laundry lava, seca y dobla. No hace lavado en seco ni planchado.',
      ]],
      ['Servicio urgente el mismo día', [rushLineEs.replace(/^¿La necesita el mismo día\? /, '')]],
    ],
    faq: [
      ['¿Qué incluye el lavado y doblado?', 'Separamos su ropa por color y tipo de tela, la lavamos con detergente sin fragancia en el ciclo adecuado, la secamos sin toallitas para secadora y la doblamos con cuidado. La recogida y la entrega son gratis.'],
      ['¿Cuánto cuesta el lavado y doblado en Las Vegas?', '{{perBag}} por bolsa, con un mínimo de {{minBags}} bolsas ({{minOrder}}). Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo.'],
      ['¿Pesan mi ropa?', 'No. Usted paga un precio fijo de {{perBag}} por bolsa. Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo.'],
      ['¿Qué detergente usan?', 'Detergente sin fragancia en todos los pedidos. Sin perfumes, sin aromas y sin toallitas para secadora.'],
      ['¿Planchan o lavan en seco?', 'No. Porch Pickup Laundry lava, seca y dobla. No plancha ni hace lavado en seco.'],
      ['¿Qué tan rápido regresa mi ropa?', 'La mayoría de los pedidos regresan en menos de 24 horas después de la recogida. Con el servicio urgente, una recogida en la mañana regresa antes de las 8 p. m. el mismo día.'],
    ],
    ld: [businessLd(f, 'es'), ld('es', 'Lavado, secado y doblado', 'Servicio de lavado, secado y doblado con recogida y entrega gratis. Una bolsa es una bolsa de cocina estándar de 13 galones, cerrada con un nudo.', PATHS.washFold.es, CITIES, washOffer('es'))],
  });

  // ---------- Same-day Rush ----------
  add({
    id: 'sameDay', lang: 'en', path: PATHS.sameDay.en, kind: 'service',
    mainPhrase: 'same day laundry service Las Vegas',
    title: 'Same-Day Laundry Service in Las Vegas | Porch Pickup Laundry',
    description: 'Book Rush by 8 PM, leave your bags out for a morning pickup, and your laundry is back by 8 PM that day. {{rushPerBag}} per bag in the Las Vegas valley.',
    h1: 'Same-day Rush laundry service in Las Vegas',
    crumb: 'Same-day Rush',
    lead: 'Same-day Rush picks up your laundry in the morning and brings it back washed, dried and folded by 8 PM the same day, anywhere we serve in Las Vegas, Henderson, Summerlin and North Las Vegas.',
    sections: [
      ['How same-day Rush works', [
        ol(['Book Rush online by 8 PM the evening before your pickup day.', 'Choose the morning window. Rush is only for morning pickups, 8 AM to 12 PM.', 'Leave your tied bags on your porch or by your front door before 8 AM.', 'Your laundry comes back washed, dried and folded by 8 PM that day.']),
      ]],
      ['Price', [
        'Rush is {{rushPerBag}} per bag, ' + rushWordEn + ' the standard {{perBag}}, with a {{minBags}}-bag Rush minimum of {{rushMinOrder}}. One bag is a standard 13-gallon kitchen bag, tied closed. Pickup and delivery are free.',
        'When you book, your card is charged the Rush minimum ({{rushMinOrder}}) and saved. Extra bags are counted at pickup and charged to the same card.',
      ]],
      ['Availability', [
        'Rush depends on a Linen Concierge being available that day. If no Linen Concierge can take a paid order, it is canceled and refunded in full before the pickup window.',
      ]],
      ['Not in a rush?', ['Standard [wash and fold](' + PATHS.washFold.en + ') is {{perBag}} per bag and most orders are back within 24 hours of pickup.']],
    ],
    faq: [
      ['How does same-day laundry work?', 'Book Rush by 8 PM the evening before, leave your bags out for a morning pickup between 8 AM and 12 PM, and your laundry comes back washed, dried and folded by 8 PM that day.'],
      ['When do I need to book Rush?', 'By 8 PM the evening before your pickup day.'],
      ['How much does Rush cost?', '{{rushPerBag}} per bag, with a {{minBags}}-bag Rush minimum of {{rushMinOrder}}. Pickup and delivery are free.'],
      ['Can I get an afternoon Rush pickup?', 'No. Rush is only for morning pickups, 8 AM to 12 PM, so there is time to wash, dry and fold before 8 PM.'],
      ['What if no Linen Concierge is available?', 'If no Linen Concierge can take a paid order, it is canceled and refunded in full before the pickup window.'],
    ],
    ld: [businessLd(f, 'en'), ld('en', 'Same-day Rush laundry', 'Morning pickup, back by 8 PM the same day. Book by 8 PM the evening before.', PATHS.sameDay.en, CITIES, [{ name: 'Same-day Rush', cents: f.rushPerBagCents, unit: 'bag' }])],
  });

  // ---------- Comforters and large items ----------
  add({
    id: 'comforter', lang: 'en', path: PATHS.comforter.en, kind: 'service',
    mainPhrase: 'comforter cleaning Las Vegas',
    title: 'Comforter Cleaning in Las Vegas | Porch Pickup Laundry',
    description: 'Comforters {{comforter}}, dog beds {{dogBed}} and large blankets {{largeBlanket}} each, washed separately and dried thoroughly, with free pickup and delivery in Las Vegas.',
    h1: 'Comforter, bedding and large item laundry in Las Vegas',
    crumb: 'Comforters and bedding',
    lead: 'Comforters, dog beds and large blankets are too big for a kitchen bag, so they have their own flat prices. We wash them separately and dry them thoroughly, with free pickup and delivery.',
    sections: [
      ['Prices for large items', [
        ul(['Comforters: {{comforter}} each', 'Dog beds: {{dogBed}} each', 'Large blankets: {{largeBlanket}} each']),
        'Fixed price per item, no weighing. Sheets and pillowcases go in your regular bags at {{perBag}} per bag.',
      ]],
      ['How they are washed', [
        'Comforters, dog beds and large blankets are washed separately from your other laundry and dried thoroughly to keep them fluffy and fresh, with the same fragrance-free detergent and no dryer sheets.',
      ]],
      ['How to add them to an order', [
        'Book your pickup as usual and mention the large items in the order details. Leave them out with your bags before the pickup window. Specialty items are counted at pickup and charged to the card you booked with.',
      ]],
      ['Everyday laundry too', ['Most people send large items along with their regular laundry: [wash and fold](' + PATHS.washFold.en + ') is {{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}).']],
    ],
    faq: [
      ['How much does comforter cleaning cost in Las Vegas?', 'Comforters are {{comforter}} each, with free pickup and delivery.'],
      ['Do you wash dog beds?', 'Yes. Dog beds are {{dogBed}} each and are washed separately.'],
      ['How do I add a comforter to my order?', 'Book your pickup as usual and mention the comforter in the order details. Specialty items are counted at pickup and charged to the card you booked with.'],
      ['Are large items washed with my other laundry?', 'No. Comforters, dog beds and large blankets are washed separately and dried thoroughly.'],
      ['What detergent do you use?', 'A fragrance-free detergent, with no dryer sheets.'],
    ],
    ld: [businessLd(f, 'en'), ld('en', 'Comforter, bedding and large item laundry', 'Comforters, dog beds and large blankets washed separately and dried thoroughly. Fixed price per item.', PATHS.comforter.en, CITIES,
      f.specialty.map((s) => ({ name: s.nameEn, cents: s.cents, unit: 'item' })))],
  });

  // ---------- Airbnb hosts ----------
  add({
    id: 'airbnb', lang: 'en', path: PATHS.airbnb.en, kind: 'service',
    mainPhrase: 'Airbnb laundry service Las Vegas',
    title: 'Airbnb Laundry Service in Las Vegas | Porch Pickup Laundry',
    description: 'Sheets and towels picked up from your rental, washed, dried and folded, usually back within 24 hours. {{perBag}} a bag, same-day Rush for morning pickups.',
    h1: 'Laundry service for Airbnb and short-term rental hosts in Las Vegas',
    crumb: 'Airbnb and rental hosts',
    lead: 'Short-term rental hosts use the same wash, dry and fold service as everyone else: sheets, towels and bath mats picked up at the door, washed with fragrance-free detergent and folded, usually back within 24 hours.',
    sections: [
      ['How hosts use it', [
        ul(['Strip the beds and gather towels into 13-gallon kitchen bags at checkout, and tie them closed.', 'Make up the rental with a clean spare set.', 'Book a pickup online and leave the bags at the door before the window starts. Nobody needs to be there.', 'The clean, folded laundry comes back to the same door, usually within 24 hours.']),
        'For more ideas, read [how Airbnb hosts handle laundry between guests](/guides/airbnb-laundry-turnover-las-vegas/).',
      ]],
      ['Tight turnovers', [rushLineEn]],
      ['Price', [
        'Hosts pay the same price as everyone: {{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}). One bag is a standard 13-gallon kitchen bag, tied closed. Comforters are {{comforter}} each and large blankets {{largeBlanket}} each. There are no contracts: you book each pickup online and pay by card.',
      ]],
      ['What it is and what it is not', [
        'Porch Pickup Laundry washes, dries and folds your linens. It does not clean the rental, make beds or stage the property.',
      ]],
      ['Where', ['Las Vegas, Henderson, Summerlin and North Las Vegas, including short-term rentals near the Strip. See the [Las Vegas ZIP codes we serve](' + PATHS.lasVegas.en + ').']],
    ],
    faq: [
      ['Can you do laundry for my Airbnb in Las Vegas?', 'Yes, if the rental is in a ZIP code we serve. Book online, leave the tied bags at the door before the pickup window, and the clean laundry comes back to the same door.'],
      ['How fast can I get linens back?', 'Most orders are back within 24 hours of pickup. Same-day Rush brings a morning pickup back by 8 PM the same day if you book by 8 PM the evening before, subject to Linen Concierge availability.'],
      ['Do I need to be at the rental for pickup?', 'No. Leave the tied bags at the door before the pickup window starts, and the clean laundry comes back to the same door.'],
      ['Is there special pricing for hosts?', 'No. Hosts pay the same {{perBag}} per bag as everyone else, with a {{minBags}}-bag minimum ({{minOrder}}). There are no contracts.'],
      ['Do you make beds or clean the rental?', 'No. Porch Pickup Laundry washes, dries and folds laundry only.'],
    ],
    ld: [businessLd(f, 'en'), ld('en', 'Laundry for short-term rental hosts', 'Wash, dry and fold for sheets and towels from short-term rentals, with free pickup and delivery.', PATHS.airbnb.en, CITIES, washOffer('en'))],
  });

  // ---------- Small businesses ----------
  add({
    id: 'business', lang: 'en', path: PATHS.business.en, kind: 'service',
    mainPhrase: 'towel and linen laundry for small businesses Las Vegas',
    title: 'Towel and Linen Laundry, Las Vegas | Porch Pickup Laundry',
    description: 'Towels and linens for salons, massage studios and small gyms, washed with fragrance-free detergent and folded. {{perBag}} a bag, free pickup and delivery.',
    h1: 'Towel and linen laundry for small businesses in Las Vegas',
    crumb: 'Small businesses',
    lead: 'Salons, massage studios, small gyms and other small businesses can send their towels and linens through the same wash, dry and fold service our home customers use, with free pickup and delivery.',
    sections: [
      ['How it works for a business', [
        'Book a pickup online for your business address, if it is in our service area. Leave the tied bags at your door before the pickup window starts, and the clean, folded towels and linens come back to the same door, usually within 24 hours. Pickup windows are 8 AM to 12 PM and 12 PM to 8 PM.',
      ]],
      ['Fragrance-free', [
        'Everything is washed with a fragrance-free detergent, with no dryer sheets, so towels come back without added scent.',
      ]],
      ['Price', [
        'Business orders are priced the same as home orders: {{perBag}} per bag, with a {{minBags}}-bag minimum ({{minOrder}}). One bag is a standard 13-gallon kitchen bag, tied closed. There are no contracts and no volume discounts. You book each pickup online and pay by card.',
        'Questions about larger or regular orders? Email us at [info@nraai.com](mailto:info@nraai.com).',
      ]],
      ['Need towels back today?', [rushLineEn]],
    ],
    faq: [
      ['Do you pick up from businesses?', 'Yes, if the address is in our service area. Leave the tied bags at your door before the pickup window starts.'],
      ['Is there business pricing?', 'No. Businesses pay the same {{perBag}} per bag as home customers, with a {{minBags}}-bag minimum ({{minOrder}}). There are no contracts.'],
      ['What detergent do you use on towels?', 'A fragrance-free detergent, with no dryer sheets.'],
      ['How often can I book?', 'As often as you need. Each pickup is booked online.'],
      ['How fast do towels come back?', 'Most orders are back within 24 hours of pickup. Same-day Rush brings a morning pickup back by 8 PM the same day, subject to Linen Concierge availability.'],
    ],
    ld: [businessLd(f, 'en'), ld('en', 'Towel and linen laundry for small businesses', 'Wash, dry and fold for towels and linens from small businesses, with free pickup and delivery.', PATHS.business.en, CITIES, washOffer('en'))],
  });

  // ---------- Linen Concierge ----------
  const example = money(conciergeCents(f, f.minOrderCents));
  add({
    id: 'concierge', lang: 'en', path: PATHS.concierge.en, altPath: PATHS.concierge.es, kind: 'concierge',
    mainPhrase: 'get paid to do laundry from home Las Vegas; laundry side hustle Las Vegas',
    title: 'Get Paid to Do Laundry From Home in Las Vegas | Porch Pickup',
    description: 'Become a Linen Concierge: pick up laundry near you, wash and fold it at home, and keep {{conciergePct}}% of every order plus 100% of tips. No cost to join.',
    h1: 'Get paid to do laundry from home in Las Vegas',
    crumb: 'Become a Linen Concierge',
    lead: 'Linen Concierges are independent contractors who pick up laundry near their home in the Las Vegas valley, wash, dry and fold it with their own washer and dryer, and bring it back. You keep {{conciergePct}}% of every order plus 100% of tips.',
    sections: [
      ['How it works', [
        ol(['Apply online in about 10 minutes. There is no cost to join.', 'We review your application within 2 business days.', 'Set up how you get paid, then start accepting orders near you.', 'Pick up the laundry, wash, dry and fold it at home, and deliver it back.']),
      ]],
      ['How pay works', [
        'You keep {{conciergePct}}% of every order, and you see what an order pays before you accept it. For example, on a standard {{minBags}}-bag order ({{perBag}} per bag, {{minOrder}}), your share is ' + example + ', plus any tip.',
        'Rush orders pay ' + rushWordEn + '. Comforters and blankets pay extra. Tips are optional for customers, and 100% of every tip goes to you.',
        'Your pay goes straight to your bank account after each order is delivered and paid. How much you receive depends on the orders you choose to accept; no amount is promised.',
      ]],
      ['What you need', [
        ul(['A car and car insurance', "A driver's license", 'A washer and dryer at home', 'A smartphone', 'A bank account or debit card to get paid']),
        'You use your own fragrance-free detergent and supplies.',
      ]],
      ['You choose', [
        'There are no set hours, no minimum number of orders and no quotas. You accept only the orders that fit your day, and you choose how far from home you travel, from 3 to 15 miles.',
        'If you are looking for a laundry side hustle in Las Vegas that you run from home, read [how to earn from home doing laundry](/guides/earn-from-home-doing-laundry-las-vegas/) for the costs and taxes to think about first.',
      ]],
      ['Apply', [`<p><a class="btn" href="${APP}/apply">Apply to be a Linen Concierge</a></p>`]],
    ],
    faq: [
      ['How much do Linen Concierges keep?', '{{conciergePct}}% of every order, plus 100% of tips.'],
      ['What does a standard order pay?', 'On a standard {{minBags}}-bag order ({{perBag}} per bag, {{minOrder}}), your share is ' + example + ', plus any tip.'],
      ['Is there a cost to join?', 'No. There is no cost to join, and there are no fees and no quotas.'],
      ['Do I choose which orders I take?', 'Yes. You see what an order pays before you accept it, and you accept only the orders that fit your day.'],
      ['What do I need?', "A car and car insurance, a driver's license, a washer and dryer at home, a smartphone, and a bank account or debit card to get paid. You use your own fragrance-free detergent and supplies."],
      ['How do I get paid?', 'Straight to your bank account after each order is delivered and paid.'],
      ['Do I keep my tips?', 'Yes. 100% of every tip goes to you.'],
      ['How far will I drive?', 'You choose how far from home you travel, from 3 to 15 miles.'],
      ['How do I apply?', 'Apply online at app.porchpickuplaundry.com/apply. It takes about 10 minutes, and we review applications within 2 business days.'],
    ],
    ld: [],
  });
  add({
    id: 'concierge', lang: 'es', path: PATHS.concierge.es, altPath: PATHS.concierge.en, kind: 'concierge',
    mainPhrase: 'gane dinero lavando ropa desde casa en Las Vegas',
    title: 'Gane dinero lavando ropa desde casa en Las Vegas | Porch Pickup',
    description: 'Hágase Linen Concierge: recoja ropa cerca de usted, lávela y dóblela en casa y quédese con el {{conciergePct}}% de cada pedido más el 100% de las propinas.',
    h1: 'Gane dinero lavando ropa desde su casa en Las Vegas',
    crumb: 'Hágase Linen Concierge',
    lead: 'Los Linen Concierges son contratistas independientes que recogen ropa cerca de su casa en el valle de Las Vegas, la lavan, la secan y la doblan con su propia lavadora y secadora, y la llevan de regreso. Usted se queda con el {{conciergePct}}% de cada pedido más el 100% de las propinas.',
    sections: [
      ['Cómo funciona', [
        ol(['Envíe su solicitud en línea en unos 10 minutos. Unirse no cuesta nada.', 'Revisamos su solicitud en un plazo de 2 días hábiles.', 'Configure cómo quiere recibir sus pagos y empiece a aceptar pedidos cerca de usted.', 'Recoja la ropa, lávela, séquela y dóblela en su casa, y llévela de regreso.']),
      ]],
      ['Cómo recibe su pago', [
        'Usted se queda con el {{conciergePct}}% de cada pedido y ve cuánto paga un pedido antes de aceptarlo. Por ejemplo, en un pedido estándar de {{minBags}} bolsas ({{perBag}} por bolsa, {{minOrder}}), su parte es ' + example + ', más la propina si la hay.',
        'Los pedidos urgentes pagan ' + rushWordEs + '. Los edredones y las cobijas pagan más. Las propinas son opcionales para los clientes, y el 100% de cada propina es para usted.',
        'Su pago va directo a su cuenta bancaria después de que cada pedido se entrega y se paga. Lo que reciba depende de los pedidos que decida aceptar; no se promete ninguna cantidad.',
      ]],
      ['Lo que necesita', [
        ul(['Carro y seguro de auto', 'Licencia de manejo', 'Lavadora y secadora en casa', 'Un teléfono inteligente', 'Una cuenta bancaria o tarjeta de débito para recibir sus pagos']),
        'Usted usa su propio detergente sin fragancia y sus propios artículos.',
      ]],
      ['Usted decide', [
        'No hay horario fijo, ni un número mínimo de pedidos, ni cuotas. Usted acepta solo los pedidos que le acomodan y decide qué tan lejos de su casa viaja, de 3 a 15 millas.',
      ]],
      ['Envíe su solicitud', [`<p><a class="btn" href="${APP}/apply">Envíe su solicitud para ser Linen Concierge</a></p>`]],
    ],
    faq: [
      ['¿Con cuánto se quedan los Linen Concierges?', 'Con el {{conciergePct}}% de cada pedido, más el 100% de las propinas.'],
      ['¿Cuánto paga un pedido estándar?', 'En un pedido estándar de {{minBags}} bolsas ({{perBag}} por bolsa, {{minOrder}}), su parte es ' + example + ', más la propina si la hay.'],
      ['¿Cuesta algo unirse?', 'No. Unirse no cuesta nada, y no hay cargos ni cuotas.'],
      ['¿Yo decido qué pedidos acepto?', 'Sí. Usted ve cuánto paga un pedido antes de aceptarlo y acepta solo los que le acomodan.'],
      ['¿Qué necesito?', 'Carro y seguro de auto, licencia de manejo, lavadora y secadora en casa, un teléfono inteligente y una cuenta bancaria o tarjeta de débito para recibir sus pagos. Usted usa su propio detergente sin fragancia y sus propios artículos.'],
      ['¿Cómo recibo mis pagos?', 'Directo en su cuenta bancaria después de que cada pedido se entrega y se paga.'],
      ['¿Me quedo con mis propinas?', 'Sí. El 100% de cada propina es para usted.'],
      ['¿Qué tan lejos tendré que manejar?', 'Usted decide qué tan lejos de su casa viaja, de 3 a 15 millas.'],
      ['¿Cómo envío mi solicitud?', 'Envíe su solicitud en línea en app.porchpickuplaundry.com/apply. Toma unos 10 minutos, y revisamos las solicitudes en un plazo de 2 días hábiles.'],
    ],
    ld: [],
  });

  return pages;
}
