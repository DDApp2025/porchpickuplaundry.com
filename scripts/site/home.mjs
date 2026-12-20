// Builds the home page in English (index.html) and Spanish (es/index.html), and js/i18n.js, from
// templates/index.html and templates/i18n.js (app LAUNCH_PLAN.md section 15).
//
// templates/i18n.js holds every visible string in both languages, with prices as {{tokens}} filled from the
// app's settings. templates/index.html marks every string with data-i18n (as before) and carries a
// {{t:key}} / {{h:key}} / {{a:key}} placeholder where the text goes, so each language's page is written out as
// plain HTML that reads without script, and the in-page language switch (js/i18n.js) still works on top.
// No em dashes in this file or in anything it writes.

import vm from 'node:vm';
import { SITE, esc, fill, ldScript, stripTags } from './common.mjs';
import { PATHS } from './content.mjs';

/** Dictionary entries the build adds (area cards and footer links), per language. */
export function generatedEntries(guides) {
  const e = { en: {}, es: {} };
  const both = (k, en, es) => { e.en[k] = en; e.es[k] = es; };
  const areas = [
    ['lasVegas', 'Las Vegas', 'Apartments, condos and homes across the city and the communities around it, including Spring Valley, Enterprise, Paradise and Centennial Hills.', 'Apartamentos, condominios y casas en toda la ciudad y las comunidades a su alrededor, como Spring Valley, Enterprise, Paradise y Centennial Hills.'],
    ['henderson', 'Henderson', 'Green Valley, Anthem and the rest of Henderson.', 'Green Valley, Anthem y el resto de Henderson.'],
    ['summerlin', 'Summerlin', 'Summerlin and Summerlin South on the west side of the valley.', 'Summerlin y Summerlin South, en el lado oeste del valle.'],
    ['northLasVegas', 'North Las Vegas', 'North Las Vegas, including Aliante.', 'North Las Vegas, incluido Aliante.'],
  ];
  for (const [id, name, en, es] of areas) {
    both(`gen.area.${id}.name`, name, name);
    both(`gen.area.${id}.text`, en, es);
    both(`gen.area.${id}.href`, PATHS[id].en, PATHS[id].es);
  }
  both('gen.col.areas', 'Service Areas', 'Zonas de servicio');
  both('gen.col.services', 'Services', 'Servicios');
  both('gen.col.guides', 'Guides', 'Guías (en inglés)');
  const services = [
    ['washFold', 'Wash and fold', 'Lavado y doblado'],
    ['sameDay', 'Same-day Rush laundry', 'Lavandería urgente el mismo día (en inglés)'],
    ['comforter', 'Comforters and bedding', 'Edredones y ropa de cama (en inglés)'],
    ['airbnb', 'Airbnb and rental hosts', 'Anfitriones de Airbnb (en inglés)'],
    ['business', 'Small businesses', 'Pequeños negocios (en inglés)'],
    ['concierge', 'Become a Linen Concierge', 'Hágase Linen Concierge'],
  ];
  for (const [id, en, es] of services) {
    both(`gen.svc.${id}.text`, en, es);
    both(`gen.svc.${id}.href`, PATHS[id].en, PATHS[id].es || PATHS[id].en);
  }
  both('gen.guides.all', 'All guides', 'Todas las guías (en inglés)');
  guides.forEach((g, i) => {
    both(`gen.guide.${i + 1}.text`, g.title, g.title);
  });
  return e;
}

function jsString(v) {
  return "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
}

/** Non-ASCII characters as \uXXXX, so js/i18n.js is plain ASCII whatever the server says about its charset. */
const asciiOnly = (s) => s.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

export function renderI18n(template, T, generated) {
  let out = template;
  for (const lang of ['en', 'es']) {
    const marker = new RegExp(`\\n\\s*// @@GENERATED_${lang.toUpperCase()}@@[^\\n]*`);
    if (!marker.test(out)) throw new Error('templates/i18n.js has no @@GENERATED_' + lang.toUpperCase() + '@@ marker');
    const lines = Object.entries(generated[lang]).map(([k, v]) => `\n      ${jsString(k)}: ${jsString(v)},`).join('');
    out = out.replace(marker, `\n      // Area cards and footer links (written by scripts/build-facts.mjs).${lines}`);
  }
  out = fill(out, T, 'templates/i18n.js');
  // Comments in the template may say "{{" in prose; a real token left behind would be a bug.
  if (/\{\{[a-zA-Z_:.]+\}\}/.test(out)) throw new Error('a token was left in js/i18n.js');
  return asciiOnly(out);
}

/** The dictionaries of a rendered js/i18n.js, by running it with a minimal browser stand-in. */
export function loadDictionaries(js) {
  const sandbox = {
    window: {},
    navigator: { languages: ['en-US'], language: 'en-US' },
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    document: { querySelectorAll: () => [], documentElement: { setAttribute: () => {}, getAttribute: () => 'en' }, dispatchEvent: () => {} },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
    URL,
  };
  sandbox.window.location = { href: SITE + '/' };
  vm.createContext(sandbox);
  vm.runInContext(js, sandbox);
  return sandbox.window.PPL_I18N.dictionaries;
}

function areaCards() {
  return ['lasVegas', 'henderson', 'summerlin', 'northLasVegas'].map((id) =>
    `      <div class="area-card reveal">
        <h3><a href="{{a:gen.area.${id}.href}}" data-i18n="gen.area.${id}.name" data-i18n-attr="href:gen.area.${id}.href">{{t:gen.area.${id}.name}}</a></h3>
        <p data-i18n="gen.area.${id}.text">{{t:gen.area.${id}.text}}</p>
      </div>`).join('\n');
}

function footerColumns(guides) {
  const li = (key, hrefKey) => `          <li><a href="{{a:${hrefKey}}}" data-i18n="${key}" data-i18n-attr="href:${hrefKey}">{{t:${key}}}</a></li>`;
  const liFixed = (key, href) => `          <li><a href="${href}" data-i18n="${key}">{{t:${key}}}</a></li>`;
  return `      <div class="footer-col">
        <h3 data-i18n="gen.col.areas">{{t:gen.col.areas}}</h3>
        <ul>
${['lasVegas', 'henderson', 'summerlin', 'northLasVegas'].map((id) => li(`gen.area.${id}.name`, `gen.area.${id}.href`)).join('\n')}
        </ul>
      </div>
      <div class="footer-col">
        <h3 data-i18n="gen.col.services">{{t:gen.col.services}}</h3>
        <ul>
${['washFold', 'sameDay', 'comforter', 'airbnb', 'business', 'concierge'].map((id) => li(`gen.svc.${id}.text`, `gen.svc.${id}.href`)).join('\n')}
          <li><a href="{{a:footer.serviceDetailsHref}}" data-i18n="footer.serviceDetails" data-i18n-attr="href:footer.serviceDetailsHref">{{t:footer.serviceDetails}}</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3 data-i18n="gen.col.guides">{{t:gen.col.guides}}</h3>
        <ul>
${liFixed('gen.guides.all', PATHS.guides.en)}
${guides.map((g, i) => liFixed(`gen.guide.${i + 1}.text`, g.path)).join('\n')}
        </ul>
      </div>
      <div class="footer-col">
        <h3 data-i18n="footer.explore">{{t:footer.explore}}</h3>
        <ul>
          <li><a href="#how" data-i18n="nav.how">{{t:nav.how}}</a></li>
          <li><a href="#pricing" data-i18n="nav.pricing">{{t:nav.pricing}}</a></li>
          <li><a href="#area" data-i18n="nav.area">{{t:nav.area}}</a></li>
          <li><a href="#faq" data-i18n="nav.faq">{{t:nav.faq}}</a></li>
          <li><a href="https://app.porchpickuplaundry.com/my-orders" data-i18n="topbar.myOrder">{{t:topbar.myOrder}}</a></li>
        </ul>
      </div>`;
}

/** The home page FAQ, in page order, as plain text: [question, answer]. */
export function homeFaq(template, dict) {
  const items = [];
  const re = /data-i18n="(faq\.q\d+)"[\s\S]*?data-i18n(?:-html)?="(faq\.a[0-9A-Za-z]+)"/g;
  for (const m of template.matchAll(re)) items.push([dict[m[1]], stripTags(dict[m[2]])]);
  return items;
}

const LD_START = '<!-- facts-jsonld:start (built by scripts/build-facts.mjs from the app settings; do not edit by hand) -->';
const LD_END = '<!-- facts-jsonld:end -->';

export function renderHome(template, lang, dicts, T, guides, businessLd, f) {
  const dict = dicts[lang];
  let html = template.replace('{{areaCards}}', areaCards()).replace('{{footerColumns}}', footerColumns(guides));
  const faq = homeFaq(template, dict);
  const ld = [
    businessLd(f, lang),
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const get = (key) => {
    if (!Object.prototype.hasOwnProperty.call(dict, key)) throw new Error(`templates/index.html uses "${key}", which the "${lang}" dictionary does not have`);
    return dict[key];
  };
  const fixed = {
    lang,
    canonical: SITE + PATHS.home[lang],
    ogLocale: lang === 'es' ? 'es_US' : 'en_US',
    ogLocaleAlt: lang === 'es' ? 'en_US' : 'es_US',
    enActive: lang === 'en' ? ' is-active' : '',
    esActive: lang === 'es' ? ' is-active' : '',
    enPressed: lang === 'en' ? 'true' : 'false',
    esPressed: lang === 'es' ? 'true' : 'false',
    jsonld: LD_START + '\n' + ld.map(ldScript).join('\n') + '\n' + LD_END,
  };
  html = html.replace(/\{\{([a-zA-Z]+)(?::([a-zA-Z0-9._-]+))?\}\}/g, (m, kind, key) => {
    if (key === undefined) {
      if (Object.prototype.hasOwnProperty.call(fixed, kind)) return fixed[kind];
      if (Object.prototype.hasOwnProperty.call(T, kind)) return T[kind];
      throw new Error('unknown token ' + m + ' in templates/index.html');
    }
    if (kind === 't') return esc(get(key)).replace(/&quot;/g, '"');
    if (kind === 'h') return get(key);
    if (kind === 'a') return esc(get(key));
    if (kind === 'href') {
      const p = PATHS[{ 'same-day': 'sameDay', facts: 'facts', airbnb: 'airbnb', business: 'business', concierge: 'concierge' }[key] || key];
      if (!p) throw new Error('unknown page ' + key);
      return p[lang] || p.en;
    }
    throw new Error('unknown token ' + m + ' in templates/index.html');
  });
  return html;
}
