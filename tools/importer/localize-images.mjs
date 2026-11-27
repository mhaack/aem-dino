#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Localize page images: download every image that workspace pages load from the source site
 * into content/media-da/media/ and point the pages at the local copy (/media-da/media/<file>),
 * the same convention the home page uses.
 *
 * Run from the project root after a (re-)import:
 *   node tools/importer/localize-images.mjs [--dry-run]
 *
 * - Scans content/**\/*.plain.html (img src, source srcset), skipping content/media-da.
 * - Only rewrites URLs on SOURCE_HOSTS; other hosts are left alone.
 * - Keeps the source file name; a different image with the same name gets a numeric suffix.
 * - Records every origin URL → local path in tools/importer/image-map.json, so later runs
 *   reuse the same file names and skip downloads that already exist.
 * - A failed download leaves that page's URL unchanged and is listed at the end.
 */
import {
  readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, realpathSync,
} from 'node:fs';
import path from 'node:path';

const SOURCE_HOSTS = ['dino-fakten.de', 'www.dino-fakten.de'];
const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'content');
const MEDIA_DIR = path.join(CONTENT, 'media-da', 'media');
const MEDIA_URL = '/media-da/media';
const MAP_FILE = path.join(ROOT, 'tools', 'importer', 'image-map.json');
const DRY = process.argv.includes('--dry-run');

function walk(dir, out = []) {
  readdirSync(dir).forEach((name) => {
    const p = path.join(dir, name);
    const st = statSync(p); // follows symlinks (content/ may be a link)
    if (st.isDirectory()) {
      if (path.relative(CONTENT, p).split(path.sep)[0] !== 'media-da') walk(p, out);
    } else if (name.endsWith('.plain.html')) out.push(p);
  });
  return out;
}

const isSource = (url) => {
  try { return SOURCE_HOSTS.includes(new URL(url).hostname); } catch { return false; }
};

const imageMap = existsSync(MAP_FILE) ? JSON.parse(readFileSync(MAP_FILE, 'utf8')) : {};
const usedNames = new Map(Object.entries(imageMap).map(([u, p]) => [path.basename(p), u]));
if (existsSync(MEDIA_DIR)) {
  readdirSync(MEDIA_DIR).forEach((f) => { if (!usedNames.has(f)) usedNames.set(f, null); });
}

function localNameFor(url) {
  if (imageMap[url]) return path.basename(imageMap[url]);
  const base = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'image');
  const safe = base.replace(/[^A-Za-z0-9._-]+/g, '-');
  let name = safe;
  const ext = path.extname(safe);
  const stem = safe.slice(0, safe.length - ext.length);
  for (let i = 2; usedNames.has(name) && usedNames.get(name) !== url; i += 1) name = `${stem}-${i}${ext}`;
  usedNames.set(name, url);
  return name;
}

async function download(url, dest) {
  if (existsSync(dest)) return true;
  const resp = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (image localization)' } });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const type = resp.headers.get('content-type') || '';
  if (!type.startsWith('image/')) throw new Error(`not an image (${type})`);
  writeFileSync(dest, Buffer.from(await resp.arrayBuffer()));
  return true;
}

const files = walk(realpathSync(CONTENT) === CONTENT ? CONTENT : CONTENT);
const ATTR = /\b(src|srcset)="([^"]+)"/g;
const urls = new Set();
const pages = files.map((f) => {
  const html = readFileSync(f, 'utf8');
  [...html.matchAll(ATTR)].forEach(([, , v]) => {
    v.split(',').map((s) => s.trim().split(/\s+/)[0]).filter(isSource).forEach((u) => urls.add(u));
  });
  return { f, html };
});

console.log(`${files.length} pages, ${urls.size} source images`);
if (!DRY) mkdirSync(MEDIA_DIR, { recursive: true });

const failed = {};
let downloaded = 0;
const queue = [...urls];
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    const name = localNameFor(url);
    try {
      const existed = existsSync(path.join(MEDIA_DIR, name));
      if (!DRY) await download(url, path.join(MEDIA_DIR, name));
      if (!existed) downloaded += 1;
      imageMap[url] = `${MEDIA_URL}/${name}`;
    } catch (e) {
      failed[url] = e.message;
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

let changedPages = 0;
pages.forEach(({ f, html }) => {
  const next = html.replace(ATTR, (m, attr, v) => {
    const out = v.split(',').map((part) => {
      const [u, ...rest] = part.trim().split(/\s+/);
      return imageMap[u] && !failed[u] ? [imageMap[u], ...rest].join(' ') : part.trim();
    }).join(', ');
    return `${attr}="${out}"`;
  });
  if (next !== html) {
    changedPages += 1;
    if (!DRY) writeFileSync(f, next);
  }
});

if (!DRY) writeFileSync(MAP_FILE, `${JSON.stringify(imageMap, null, 2)}\n`);
console.log(`${DRY ? '[dry run] ' : ''}downloaded ${downloaded}, pages updated ${changedPages}, failed ${Object.keys(failed).length}`);
Object.entries(failed).forEach(([u, e]) => console.log(`  ✗ ${u}: ${e}`));
