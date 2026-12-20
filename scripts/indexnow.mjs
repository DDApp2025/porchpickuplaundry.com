// Tells IndexNow (Bing and the other engines that share it) about the site's pages: every address in
// sitemap.xml plus llms.txt, or only the addresses given on the command line.
//
//   node scripts/indexnow.mjs                    every page in sitemap.xml, and llms.txt
//   node scripts/indexnow.mjs /guides/ /es/      only these paths
//
// The key file (the 32-character .txt at the site root) must already be live, and so must the pages.
// No em dashes in this file.

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://porchpickuplaundry.com';
const keyFile = readdirSync(root).find((n) => /^[0-9a-f]{32}\.txt$/.test(n));
if (!keyFile) throw new Error('no IndexNow key file at the site root');
const key = keyFile.replace('.txt', '');

const args = process.argv.slice(2);
const urls = args.length
  ? args.map((p) => (p.startsWith('http') ? p : SITE + p))
  : [...readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).concat(SITE + '/llms.txt');

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'porchpickuplaundry.com', key, keyLocation: `${SITE}/${keyFile}`, urlList: urls }),
});
console.log(`IndexNow answered ${res.status} for ${urls.length} addresses.`);
if (res.status >= 400) process.exit(1);
