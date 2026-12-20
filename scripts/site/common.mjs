// Shared constants and helpers for the site build (app LAUNCH_PLAN.md sections 14 and 15).
// Every price, minimum and share comes from the facts (the app's settings, or data/facts.json); nothing here
// types a price. No em dashes in this file or in anything it writes.

export const SITE = 'https://porchpickuplaundry.com';
export const APP = 'https://app.porchpickuplaundry.com';
export const PHONE_DISPLAY = '(702) 707-4919';
export const PHONE_TEL = '+17027074919';
export const PHONE_LD = '+1-702-707-4919';
export const EMAIL = 'info@nraai.com';
export const OG_IMAGE = SITE + '/home_laundry_logo.png';
export const BUSINESS_NAME = 'Porch Pickup Laundry Co.';
export const CITIES = ['Las Vegas', 'Henderson', 'Summerlin', 'North Las Vegas'];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** $17.99, or $30 for whole dollars (the way the site writes prices). */
export const money = (cents) => '$' + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));
/** 17.99 or 30.00, for structured data. */
export const decimal = (cents) => (cents / 100).toFixed(2);

export function listJoin(items, lang) {
  const and = lang === 'es' ? ' y ' : ' and ';
  return items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + and + items[items.length - 1];
}

/** The Linen Concierge share of a customer amount, rounded to the cent. */
export const conciergeCents = (f, cents) => Math.round((cents * f.conciergePct) / 100);

const specialtyCents = (f, kind) => {
  const s = f.specialty.find((x) => x.kind === kind);
  if (!s) throw new Error('the facts have no specialty item "' + kind + '"');
  return s.cents;
};

/** Every value a page, the home page template or a guide may use as a {{token}}. */
export function tokens(f) {
  const t = {
    perBag: money(f.perBagCents),
    minBags: String(f.minBags),
    minOrder: money(f.minOrderCents),
    rushPerBag: money(f.rushPerBagCents),
    rushMinOrder: money(f.rushMinOrderCents),
    rushPct: String(f.rushPct),
    comforter: money(specialtyCents(f, 'comforter')),
    dogBed: money(specialtyCents(f, 'dog_bed')),
    largeBlanket: money(specialtyCents(f, 'large_blanket')),
    conciergePct: String(f.conciergePct),
    conciergeExample: money(conciergeCents(f, f.minOrderCents)),
    tipsPct: String(f.tipsToConciergePct),
  };
  // The names the guide writer used.
  Object.assign(t, {
    price_per_bag: t.perBag,
    min_bags: t.minBags,
    min_order: t.minOrder,
    rush_price_per_bag: t.rushPerBag,
    rush_min_order: t.rushMinOrder,
    price_comforter: t.comforter,
    price_dog_bed: t.dogBed,
    price_large_blanket: t.largeBlanket,
    concierge_share: t.conciergePct + '%',
    concierge_example: t.conciergeExample,
  });
  return t;
}

/** Fills {{name}} from map. An unknown token is an error, so nothing ships half built. */
export function fill(text, map, where = 'text') {
  return String(text).replace(/\{\{([a-zA-Z_]+)\}\}/g, (m, name) => {
    if (!Object.prototype.hasOwnProperty.call(map, name)) throw new Error('unknown token ' + m + ' in ' + where);
    return map[name];
  });
}

/** Today's date in Las Vegas, YYYY-MM-DD. */
export function todayVegas() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  return get('year') + '-' + get('month') + '-' + get('day');
}

export function longDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(dt);
}

export const ldScript = (obj) => '<script type="application/ld+json">\n' + JSON.stringify(obj, null, 2).replace(/</g, '\\u003c') + '\n</script>';

/** Plain text of a small HTML fragment (for FAQ answers that carry a link). */
export const stripTags = (html) => String(html).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** Words that never appear anywhere on the site (no weights, no per-pound prices). */
export const WEIGHT_WORDS = /\b(pounds?|lbs?|libras?|kilos?|kilogramos?)\b|per pound|por libra/i;
/** Linen Concierge pages: independent contractor wording only. */
export const CONCIERGE_BANNED = /\b(jobs?|hire[sd]?|hiring|employees?|employ(?:ed|ment)?|wages?|salar(?:y|ies)|shifts?|trabajos?|empleos?|empleados?|contratar|contratamos|salarios?|sueldos?|turnos?)\b/i;
/** Claims the site never makes. */
export const CLAIM_BANNED = /\b(number one|#1|no\. 1|best in|the best|top[- ]rated|award[- ]winning|el mejor|la mejor|n[uú]mero uno)\b/i;
