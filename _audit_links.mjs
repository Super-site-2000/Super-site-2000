import fs from 'node:fs';
import path from 'node:path';
import { locations } from './src/data/locations.js';

const ROOT = process.cwd();
const htmlFiles = [
  'index.html',
  'mapa.html',
  'programa.html',
  'projetos.html',
  'parcerias.html',
  'guia.html',
  'privacidade.html',
];

const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.js'), 'utf8');
const locationIds = new Set(locations.map(l => l.id));

const srcFiles = [];
function collectSrc(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectSrc(full);
    else if (entry.name.endsWith('.js')) srcFiles.push(full);
  }
}
collectSrc(path.join(ROOT, 'src'));

const internalLinks = new Set();
const externalLinks = new Set();

const hrefRegex = /href\s*=\s*["']([^"']+)["']/g;
for (const file of [...htmlFiles.map(f => path.join(ROOT, f)), ...srcFiles]) {
  const content = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = hrefRegex.exec(content)) !== null) {
    const href = m[1];
    if (href.includes('${')) continue; // template literal checked dynamically
    if (href.startsWith('https://') || href.startsWith('http://')) {
      externalLinks.add(href);
    } else if (href.startsWith('/') || href.startsWith('#')) {
      internalLinks.add(`${path.basename(file)} -> ${href}`);
    }
  }
}

// Also check dynamic ?local=${...} locations
console.log('=== INTERNAL LINKS AUDIT ===');
let internalErrors = 0;
for (const entry of Array.from(internalLinks).sort()) {
  const [sourceFile, href] = entry.split(' -> ');
  if (href.startsWith('#')) {
    const targetFile = sourceFile.endsWith('.html') ? sourceFile : 'index.html';
    const targetContent = fs.readFileSync(path.join(ROOT, targetFile), 'utf8');
    const id = href.slice(1);
    const exists = new RegExp(`id=["']${id}["']`).test(targetContent);
    console.log(`[ANCHOR] ${entry} -> ${exists ? 'OK' : 'MISSING'}`);
    if (!exists) internalErrors++;
    continue;
  }

  const [pathnameAndQuery, hash] = href.split('#');
  const [pathname, query] = pathnameAndQuery.split('?');
  const fileName = pathname.replace(/^\//, '');
  if (fileName.startsWith('src/')) {
    const existsOnDisk = fs.existsSync(path.join(ROOT, fileName));
    console.log(`[ASSET] ${entry} -> disk:${existsOnDisk}`);
    if (!existsOnDisk) internalErrors++;
    continue;
  }
  const inVite = viteConfig.includes(fileName);
  const existsOnDisk = fs.existsSync(path.join(ROOT, fileName));
  const existsInDist = fs.existsSync(path.join(ROOT, 'dist', fileName));

  let anchorOk = true;
  if (hash && existsOnDisk) {
    const targetContent = fs.readFileSync(path.join(ROOT, fileName), 'utf8');
    anchorOk = new RegExp(`id=["']${hash}["']`).test(targetContent);
  }

  let paramOk = true;
  if (query) {
    const params = new URLSearchParams(query);
    if (params.has('local')) {
      paramOk = locationIds.has(params.get('local'));
    }
  }

  const ok = inVite && existsOnDisk && existsInDist && anchorOk && paramOk;
  console.log(
    `[INTERNAL] ${entry} -> vite:${inVite} disk:${existsOnDisk} dist:${existsInDist} anchor:${anchorOk} param:${paramOk}`
  );
  if (!ok) internalErrors++;
}

console.log('\n=== EXTERNAL LINKS AUDIT ===');
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
for (const url of Array.from(externalLinks).sort()) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': ua, Accept: 'text/html,application/xhtml+xml' },
    });
    clearTimeout(timer);
    console.log(`[EXTERNAL] ${url} -> HTTP ${res.status} (final: ${res.url})`);
    if (res.status >= 400) internalErrors++;
  } catch (err) {
    console.log(`[EXTERNAL] ${url} -> ERROR: ${err.message}`);
    internalErrors++;
  }
}

if (internalErrors > 0) {
  process.exitCode = 1;
}
