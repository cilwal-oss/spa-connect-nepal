// For each page with a form: list its fields, submit it with test data (API calls blocked), record payload + success markup.
// Usage: node tools/forms.js /consultancy [/other ...]
const { firefox } = require('playwright');

(async () => {
  const b = await firefox.launch();
  for (const route of process.argv.slice(2)) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const sent = [];
    await p.route('**/api/**', async r => {
      if (r.request().method() === 'GET') return r.continue();
      sent.push(`${r.request().method()} ${r.request().url().replace(/^.*\/api/, '/api')} ${r.request().postData()}`);
      await r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"probe-test","ok":true}' });
    });
    await p.goto('https://spa-growth-hub.emergent.host' + route, { waitUntil: 'networkidle', timeout: 60000 });
    const form = p.locator('main form').first();
    const fields = await form.evaluate(f => [...f.querySelectorAll('input,select,textarea,button')].map(e =>
      `${e.tagName.toLowerCase()}${e.type && e.tagName !== 'BUTTON' ? ':' + e.type : ''}${e.required ? '*' : ''} [${e.dataset.testid || ''}]` +
      (e.tagName === 'SELECT' ? ' options=' + [...e.options].map(o => o.value || o.text).join('|') : '') +
      (e.tagName === 'BUTTON' ? ` "${e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40)}"` : '')));
    console.log(`\n===== ${route}\nFIELDS:\n  ` + fields.join('\n  '));

    // fill every field so required checks pass, and press one option button per group
    for (const el of await form.locator('input,textarea').all()) {
      const t = await el.getAttribute('type');
      if (t === 'checkbox' || t === 'radio' || t === 'hidden') continue;
      await el.fill(t === 'email' ? 'probe@example.com' : t === 'date' ? '2027-01-15' : t === 'number' ? '3' : 'Probe');
    }
    for (const s of await form.locator('select').all()) {
      const n = await s.evaluate(e => e.options.length);
      if (n > 1) await s.selectOption({ index: 1 });
    }
    const toggles = form.locator('button[type=button]');
    if (await toggles.count()) await toggles.first().click();
    await form.locator('button[type=submit], button:not([type=button])').last().click();
    await p.waitForTimeout(1500);
    console.log('SENT:\n  ' + (sent.join('\n  ') || 'nothing'));
    console.log('AFTER:\n  ' + await p.evaluate(() => {
      const s = document.querySelector('[data-testid$=success]');
      return s ? s.outerHTML : (document.querySelector('main form') ? 'form still shown: ' + [...document.querySelectorAll('main form [aria-invalid=true], main form .text-red-600, main form .text-destructive')].map(e => e.innerText).join(' / ') : 'no form, no success panel');
    }));
    await p.close();
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
