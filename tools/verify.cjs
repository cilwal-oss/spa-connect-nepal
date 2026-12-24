// Check every page of the static copy against the live site: same height, no broken images, no dead internal links.
// Usage: node tools/verify.cjs  (LIVE / LOCAL env vars override the two base URLs)
const { firefox } = require('playwright');
const fs = require('fs');
const path = require('path');

const LIVE = process.env.LIVE || 'https://spa-growth-hub.emergent.host';
const LOCAL = process.env.LOCAL || 'http://127.0.0.1:8080';
const SITE = path.join(__dirname, '..', 'site');

// every saved page is site/<route>/index.html
const routes = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) walk(path.join(dir, f.name));
    else if (f.name === 'index.html') routes.push('/' + path.relative(SITE, dir).split(path.sep).join('/'));
  }
})(SITE);
const routeSet = new Set(routes.map(r => (r === '/' ? '/' : r.replace(/\/$/, ''))));

async function measure(tab, url) {
  await tab.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await tab.waitForTimeout(500);
  return tab.evaluate(() => ({
    h: document.documentElement.scrollHeight,
    broken: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src')),
    links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
  }));
}

(async () => {
  const browser = await firefox.launch();
  const tab = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  let problems = 0;
  for (const r of routes.sort()) {
    const route = r === '/' ? '/' : r.replace(/\/$/, '');
    const [live, local] = [await measure(tab, LIVE + route), await measure(tab, LOCAL + route)];
    const dead = [...new Set(local.links.filter(l => l.startsWith('/') && !l.startsWith('//')).map(l => l.split('#')[0].split('?')[0] || '/'))].filter(l => !routeSet.has(l));
    const ok = Math.abs(live.h - local.h) <= 2 && !local.broken.length && !dead.length;
    if (!ok) problems++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${route.padEnd(52)} live ${live.h} / copy ${local.h}` +
      (local.broken.length ? ` | broken img: ${local.broken.join(', ')}` : '') + (dead.length ? ` | dead links: ${dead.join(', ')}` : ''));
  }
  console.log(`\n${routes.length} pages checked, ${problems} with problems`);
  await browser.close();
  process.exit(problems ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
