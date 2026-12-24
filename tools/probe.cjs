// Record what the live React app changes in the page when you interact with it.
// Usage: node tools/probe.js <route> <action> [<action> ...]
//   action = click:<css selector>  |  fill:<css selector>=<text>  |  wait:<ms>
//   selectors may use Playwright syntax, e.g. click:button:has-text("Spa Equipment")
const { firefox } = require('playwright');

const [route, ...actions] = process.argv.slice(2);

(async () => {
  const b = await firefox.launch();
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1280), height: 800 } });
  // Never let a probe write to the real backend: answer every non-GET API call locally and log its payload.
  await p.route('**/api/**', async route => {
    const r = route.request();
    if (r.method() === 'GET') return route.continue();
    console.log(`\n>>> BLOCKED ${r.method()} ${r.url().replace(/^.*\/api/, '/api')}\n    payload: ${(r.postData() || '').slice(0, 1500)}`);
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'probe-test', ok: true }) });
  });
  await p.goto('https://spa-growth-hub.emergent.host' + route, { waitUntil: 'networkidle', timeout: 60000 });

  for (const a of actions) {
    await p.evaluate(() => {
      window.__muts = [];
      const describe = n => n.nodeType === 1
        ? n.tagName.toLowerCase() + (n.dataset && n.dataset.testid ? `[data-testid=${n.dataset.testid}]` : '') + ` "${(n.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`
        : `#text "${n.textContent.trim().slice(0, 40)}"`;
      window.__obs && window.__obs.disconnect();
      window.__obs = new MutationObserver(list => {
        for (const m of list) {
          if (m.type === 'attributes') window.__muts.push(`ATTR ${m.attributeName} on ${describe(m.target)}: "${(m.oldValue || '').slice(0, 160)}" -> "${(m.target.getAttribute(m.attributeName) || '').slice(0, 160)}"`);
          if (m.type === 'characterData') window.__muts.push(`TEXT "${(m.oldValue || '').slice(0, 60)}" -> "${m.target.textContent.slice(0, 60)}"`);
          m.addedNodes.forEach(n => window.__muts.push(`ADD into ${describe(m.target)}: ${n.nodeType === 1 ? n.outerHTML.slice(0, 1500) : describe(n)}`));
          m.removedNodes.forEach(n => window.__muts.push(`REMOVE from ${describe(m.target)}: ${describe(n)}`));
        }
      });
      window.__obs.observe(document.getElementById('root'), { subtree: true, childList: true, attributes: true, attributeOldValue: true, characterData: true, characterDataOldValue: true });
    });

    const [kind, ...rest] = a.split(':');
    const arg = rest.join(':');
    if (kind === 'click') await p.click(arg);
    else if (kind === 'fill') { const i = arg.lastIndexOf('='); await p.fill(arg.slice(0, i), arg.slice(i + 1)); }
    else if (kind === 'wait') await p.waitForTimeout(+arg);
    await p.waitForTimeout(600);

    const muts = await p.evaluate(() => window.__muts);
    console.log(`\n### ${a}  (${muts.length} changes)`);
    muts.slice(0, 60).forEach(m => console.log('  ' + m));
    if (muts.length > 60) console.log(`  ... ${muts.length - 60} more`);
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
