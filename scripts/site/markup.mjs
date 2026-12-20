// Tiny text-to-HTML helpers for the page content and the guides. Text is escaped first, then two marks are
// turned into HTML: [link text](/path/) and **bold**. No em dashes in this file or in anything it writes.

import { esc } from './common.mjs';

export function inline(text) {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, href) => `<a href="${href.replace(/&amp;/g, '&')}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/** The visible text of inline markup (links and bold removed), for FAQ structured data. */
export const plain = (text) => String(text).replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');

/**
 * Markdown, the subset the guides use: ## and ### headings, paragraphs, "- " lists, "1. " lists, **bold**,
 * [links](url). A bare https URL in text becomes a link too.
 */
export function markdown(src) {
  const lines = String(src).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let para = [];
  let list = null; // { tag, items }
  const flushPara = () => { if (para.length) { out.push('<p>' + linkify(inline(para.join(' '))) + '</p>'); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.tag}>` + list.items.map((i) => '<li>' + linkify(inline(i)) + '</li>').join('') + `</${list.tag}>`); list = null; } };
  for (const raw of lines) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { flushPara(); flushList(); continue; }
    if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      flushPara(); flushList();
      const level = m[1].length;
      out.push(`<h${level}>` + inline(m[2]) + `</h${level}>`);
      continue;
    }
    if ((m = line.match(/^\s*-\s+(.*)$/))) {
      flushPara();
      if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; }
      list.items.push(m[1]);
      continue;
    }
    if ((m = line.match(/^\s*\d+\.\s+(.*)$/))) {
      flushPara();
      if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; }
      list.items.push(m[1]);
      continue;
    }
    if (/^#\s/.test(line)) throw new Error('a guide may not have its own H1 (the title is the H1): ' + line);
    flushList();
    para.push(line.trim());
  }
  flushPara(); flushList();
  return out.join('\n');
}

function linkify(html) {
  // A bare https URL (not already inside an attribute or a link) becomes a link; a trailing " ." is tidied.
  return html.replace(/(^|[\s(])(https:\/\/[a-z0-9.-]+(?:\/[^\s<]*)?)/gi, (m, pre, url) => {
    const clean = url.replace(/[.,]$/, '');
    const rest = url.slice(clean.length);
    return `${pre}<a href="${clean}">${clean.replace(/^https:\/\//, '')}</a>${rest}`;
  }).replace(/<\/a> \./g, '</a>.');
}

/** Front matter (--- key: value ---) and body of a guide. */
export function frontMatter(src) {
  const m = String(src).replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('a guide has no front matter');
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    let v = line.slice(i + 1).trim();
    if (/^".*"$/.test(v)) v = v.slice(1, -1);
    meta[line.slice(0, i).trim()] = v;
  }
  return { meta, body: m[2] };
}
