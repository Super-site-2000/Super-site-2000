const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

async function check(url) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': ua } });
    return { url, status: r.status, final: r.url };
  } catch (e) {
    return { url, error: e.cause?.code || e.cause?.message || e.message };
  }
}

const rUpl = await fetch('https://www.upl.pt/', { headers: { 'User-Agent': ua } });
const html = await rUpl.text();
const links = [...new Set((html.match(/href=["']([^"']*(?:eco|sustent|green|campus)[^"']*)["']/gi) || []))];
console.log('Links on upl.pt:', links);

const candidates = [
  'https://www.upl.pt/',
  'https://www.upl.pt/sustentabilidade',
  'https://www.upl.pt/eco-politecnico',
  'https://www.upl.pt/ecocampus',
  'https://www.upl.pt/upl/sustentabilidade',
  'https://greenmetric.ui.ac.id/',
  'https://uigreenmetric.com/',
  'https://www.google.com/maps/dir/?api=1&destination=38.74642,-9.19242&travelmode=transit',
];

for (const c of candidates) {
  console.log(await check(c));
}
