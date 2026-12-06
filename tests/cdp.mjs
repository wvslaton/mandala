// usage: node cdp.mjs <url> <seconds>  -> prints #out text when it stops saying "running"
import { spawn } from 'node:child_process';
const [url, secs = '30'] = process.argv.slice(2);
const chrome = spawn('google-chrome', ['--headless', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files',
  '--remote-debugging-port=9333', '--user-data-dir=/tmp/cdp-prof-' + Date.now(), 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50; i++) {
  try { const t = await (await fetch('http://127.0.0.1:9333/json')).json(); const pg = t.find(x => x.type === 'page'); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch {}
  await sleep(200);
}
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.navigate', { url });
const end = Date.now() + (+secs) * 1000;
let txt = '';
while (Date.now() < end) {
  await sleep(500);
  const r = await send('Runtime.evaluate', { expression: "document.getElementById('out') ? document.getElementById('out').textContent : ''", returnByValue: true });
  txt = r.result?.result?.value || '';
  if (txt && txt !== 'running' && !txt.endsWith('…')) { await sleep(1500); const r2 = await send('Runtime.evaluate', { expression: "document.getElementById('out').textContent", returnByValue: true }); txt = r2.result.result.value; break; }
}
console.log(txt);
chrome.kill();
process.exit(0);
