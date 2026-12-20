// Checks the site translations. Run from the repo folder: node scripts/check-i18n.mjs
//
// Fails (exit code 1) when:
//  - a data-i18n, data-i18n-html, data-i18n-placeholder or data-i18n-attr key in index.html is missing
//    from any dictionary in js/i18n.js
//  - a dictionary is missing a key that the English dictionary has, or has a key English does not
//  - a value is empty or a placeholder (TODO, FIXME, TBD, XXX, "translate")
//  - the English dictionary no longer matches the English text in index.html (they must stay the same,
//    because the page shows the HTML text until the script runs and to visitors without JavaScript)
//  - an em dash (U+2014) appears in index.html or js/i18n.js
// Prints a warning (not a failure) for a translated value that is the same as the English one.

import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const js = readFileSync(path.join(root, 'js', 'i18n.js'), 'utf8');

// Run js/i18n.js with a minimal browser stand-in to get its dictionaries.
const sandbox = {
  window: {},
  navigator: { languages: ['en-US'], language: 'en-US' },
  localStorage: { getItem: () => null, setItem: () => {} },
  document: {
    querySelectorAll: () => [],
    documentElement: { setAttribute: () => {}, getAttribute: () => 'en' },
    dispatchEvent: () => {},
  },
  CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
  URL,
};
sandbox.window.location = { href: 'https://porchpickuplaundry.com/' };
vm.createContext(sandbox);
vm.runInContext(js, sandbox);
const dicts = sandbox.window.PPL_I18N && sandbox.window.PPL_I18N.dictionaries;

const failures = [];
const warnings = [];
if (!dicts || !dicts.en) {
  console.error('FAIL: js/i18n.js did not expose window.PPL_I18N.dictionaries.en');
  process.exit(1);
}
const langs = Object.keys(dicts);
const realKeys = (d) => Object.keys(d).filter((k) => !k.startsWith('_'));

const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&copy;/g, '\u00a9').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0');
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// 1. Keys used in index.html, with the English text the HTML carries for each use.
const used = []; // { key, kind, htmlText }
const elRe = /<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\sdata-i18n(-html)?="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g;
for (const m of html.matchAll(elRe)) {
  const isHtml = Boolean(m[3]);
  used.push({ key: m[4], kind: isHtml ? 'html' : 'text', htmlText: isHtml ? norm(m[6]) : norm(decode(m[6])) });
}
const tagRe = /<[a-zA-Z][^>]*>/g;
const attrRe = /([\w:-]+)="([^"]*)"/g;
for (const t of html.matchAll(tagRe)) {
  const attrs = {};
  for (const a of t[0].matchAll(attrRe)) attrs[a[1]] = decode(a[2]);
  if (attrs['data-i18n-placeholder']) {
    used.push({ key: attrs['data-i18n-placeholder'], kind: 'placeholder', htmlText: norm(attrs.placeholder || '') });
  }
  if (attrs['data-i18n-attr']) {
    for (const pair of attrs['data-i18n-attr'].split(';')) {
      const i = pair.indexOf(':');
      if (i < 1) { failures.push(`bad data-i18n-attr "${pair}"`); continue; }
      const name = pair.slice(0, i).trim();
      used.push({ key: pair.slice(i + 1).trim(), kind: 'attr ' + name, htmlText: norm(attrs[name] || '') });
    }
  }
}
// Keys the page script uses through T('...') / showErrorKey('...') / fromEnglish keys.
for (const m of html.matchAll(/\b(?:T|showErrorKey)\('([a-zA-Z0-9.]+)'\)/g)) used.push({ key: m[1], kind: 'script', htmlText: null });
for (const m of html.matchAll(/showErrorKey\([^)]*?\?\s*'([a-zA-Z0-9.]+)'\s*:\s*'([a-zA-Z0-9.]+)'\)/g)) {
  used.push({ key: m[1], kind: 'script', htmlText: null });
  used.push({ key: m[2], kind: 'script', htmlText: null });
}

if (used.length === 0) failures.push('index.html has no data-i18n keys');
const usedKeys = new Set(used.map((u) => u.key));
for (const key of usedKeys) {
  for (const lang of langs) {
    if (!Object.prototype.hasOwnProperty.call(dicts[lang], key)) failures.push(`key "${key}" used in index.html is missing from the "${lang}" dictionary`);
  }
}

// 2. Every dictionary has exactly the English keys; 3. no empty or placeholder values.
const enKeys = realKeys(dicts.en);
// Case sensitive: "todo" is an ordinary Spanish word (all, everything), "TODO" is a placeholder.
const placeholder = /^\s*$|\bTODO\b|\bFIXME\b|\bTBD\b|\bXXX\b|^\s*\[?(translate|missing)\b/;
for (const lang of langs) {
  if (!dicts[lang]._name) failures.push(`"${lang}" dictionary has no _name (the label shown in the switch)`);
  for (const k of enKeys) if (!Object.prototype.hasOwnProperty.call(dicts[lang], k)) failures.push(`"${lang}" is missing key "${k}"`);
  for (const k of realKeys(dicts[lang])) {
    if (!Object.prototype.hasOwnProperty.call(dicts.en, k)) failures.push(`"${lang}" has key "${k}" that English does not`);
    const v = dicts[lang][k];
    if (typeof v !== 'string' || placeholder.test(v)) failures.push(`"${lang}".${k} is empty or a placeholder: ${JSON.stringify(v)}`);
    if (lang !== 'en' && v === dicts.en[k]) warnings.push(`"${lang}".${k} is the same as English: ${JSON.stringify(v)}`);
  }
}

// 4. English dictionary matches the English text in the page.
for (const u of used) {
  if (u.htmlText === null || !Object.prototype.hasOwnProperty.call(dicts.en, u.key)) continue;
  if (norm(dicts.en[u.key]) !== u.htmlText) {
    failures.push(`English text differs for "${u.key}" (${u.kind}):\n    html: ${JSON.stringify(u.htmlText)}\n    en:   ${JSON.stringify(norm(dicts.en[u.key]))}`);
  }
}

// 4b. The Spanish home page (es/index.html, built from the same template) carries the Spanish text.
const esFile = path.join(root, 'es', 'index.html');
if (existsSync(esFile)) {
  const esHtml = readFileSync(esFile, 'utf8');
  if (!/<html lang="es"/.test(esHtml)) failures.push('es/index.html is not marked lang="es"');
  let checked = 0;
  for (const m of esHtml.matchAll(elRe)) {
    const isHtml = Boolean(m[3]);
    const key = m[4];
    if (!Object.prototype.hasOwnProperty.call(dicts.es, key)) continue;
    const got = isHtml ? norm(m[6]) : norm(decode(m[6]));
    checked++;
    if (norm(dicts.es[key]) !== got) failures.push(`Spanish text differs in es/index.html for "${key}":\n    html: ${JSON.stringify(got)}\n    es:   ${JSON.stringify(norm(dicts.es[key]))}`);
  }
  if (checked < 100) failures.push('es/index.html has too few translated texts (' + checked + ')');
  if (esHtml.includes('\u2014')) failures.push('es/index.html contains an em dash (U+2014)');
}

// 5. No em dashes.
for (const [name, text] of [['index.html', html], ['js/i18n.js', js]]) {
  if (text.includes('\u2014')) failures.push(`${name} contains an em dash (U+2014)`);
}

const unused = enKeys.filter((k) => !usedKeys.has(k));
console.log(`Languages: ${langs.join(', ')}. Keys in dictionaries: ${enKeys.length}. Keys used by index.html: ${usedKeys.size}.`);
if (unused.length) console.log(`Keys not used by this version of index.html (fine, kept for the other site version): ${unused.join(', ')}`);
for (const w of warnings) console.log('WARN ' + w);
if (failures.length) {
  for (const f of failures) console.log('FAIL ' + f);
  process.exit(1);
}
console.log('OK: every key exists in every language, no empty or placeholder text, English matches the page.');
