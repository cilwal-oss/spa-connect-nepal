// Copy every page of the live Emergent site into ./site as static HTML.
// Each route is rendered in Firefox, then its finished markup is saved with the site's own stylesheet.
// Usage: node tools/snapshot.js
const { firefox } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'https://spa-growth-hub.emergent.host';
const OUT = path.join(__dirname, '..', 'site');
const CSS_NAME = '/assets/site.css';

const outFile = route => path.join(OUT, route === '/' ? '' : route, 'index.html');

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page({ title, description, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="/img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${CSS_NAME}">
<script src="/assets/site.js" defer></script>
</head>
<body>
<div id="root">${body}</div>
</body>
</html>
`;
}

(async () => {
  const browser = await firefox.launch();
  const tab = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const done = new Map(); // route -> title
  const queue = ['/'];
  const assets = new Set();
  let cssUrl = null;

  while (queue.length) {
    const route = queue.shift();
    if (done.has(route)) continue;
    await tab.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
    // scroll through the page so anything revealed on scroll is rendered
    await tab.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
      window.scrollTo(0, 0);
    });
    await tab.waitForTimeout(800);

    const data = await tab.evaluate(() => {
      const root = document.getElementById('root');
      const urls = new Set();
      root.querySelectorAll('img').forEach(i => { urls.add(i.currentSrc || i.src); });
      root.querySelectorAll('[style*="url("]').forEach(e => (e.getAttribute('style').match(/url\(["']?([^"')]+)/g) || []).forEach(m => urls.add(new URL(m.replace(/url\(["']?/, ''), location.href).href)));
      return {
        title: document.title,
        description: (document.querySelector('meta[name="description"]') || {}).content || '',
        body: root.innerHTML,
        links: [...root.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
        urls: [...urls],
        css: [...document.styleSheets].map(s => s.href).find(h => h && h.includes('/static/css/')),
      };
    });

    cssUrl = cssUrl || data.css;
    data.urls.forEach(u => assets.add(u));
    for (let l of data.links) {
      if (l.startsWith(BASE)) l = l.slice(BASE.length);
      if (!l.startsWith('/') || l.startsWith('//')) continue;
      l = l.split('#')[0].split('?')[0] || '/';
      if (!done.has(l) && !queue.includes(l)) queue.push(l);
    }

    const file = outFile(route);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page(data));
    done.set(route, data.title);
    console.log('page ', route);
  }

  // the site's compiled stylesheet, plus any images it references
  const css = await (await fetch(cssUrl)).text();
  for (const m of css.matchAll(/url\(["']?(\/[^"')]+)/g)) assets.add(BASE + m[1]);
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(OUT, CSS_NAME), css);
  console.log('css  ', CSS_NAME, css.length, 'bytes');

  for (const u of assets) {
    const url = new URL(u);
    if (url.origin !== BASE) { console.log('skip ', u); continue; }
    await download(u, path.join(OUT, decodeURIComponent(url.pathname)));
    console.log('asset', url.pathname);
  }
  await download(BASE + '/img/logo.png', path.join(OUT, 'img/logo.png')).catch(e => console.log('no favicon', e.message));

  console.log(`\n${done.size} pages, ${assets.size} assets`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
