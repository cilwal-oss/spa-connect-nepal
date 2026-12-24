// Screenshot the live Emergent page and the local copy at the same size, for side-by-side checks.
// Usage: node tools/compare.js <live-path> <local-file> <out-dir>   e.g. node tools/compare.js /shop shop.html shots
const { firefox } = require('playwright');
const path = require('path');

const [livePath = '/', localFile = 'index.html', outDir = 'shots'] = process.argv.slice(2);
const targets = {
  live: 'https://spa-growth-hub.emergent.host' + livePath,
  local: 'http://127.0.0.1:8080/' + localFile,
};

(async () => {
  const browser = await firefox.launch();
  for (const [name, url] of Object.entries(targets)) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500); // let fonts and entry animations settle
    const file = path.join(outDir, `${path.basename(localFile, '.html')}-${name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log(`${name}: ${file} (height ${h}px)`);
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
