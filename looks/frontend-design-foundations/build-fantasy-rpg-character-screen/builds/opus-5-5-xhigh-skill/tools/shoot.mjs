// Drives headless Chrome over CDP to screenshot the character screen in several states.
// Usage: node tools/shoot.mjs <page-url> <out-dir>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const [url, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9333;
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${outDir}/.profile`, 'about:blank',
], { stdio: 'ignore' });

let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    wsUrl = list.find(t => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {}
}
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
const consoleLines = [];
ws.addEventListener('message', ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') consoleLines.push('EXCEPTION ' + JSON.stringify(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
  if (msg.method === 'Runtime.consoleAPICalled') consoleLines.push(msg.params.type + ' ' + msg.params.args.map(a => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async expr => {
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails));
  return res.result?.result?.value;
};
const shot = async (name, full = false) => {
  const res = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full });
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(res.result.data, 'base64'));
};
const viewport = (width, height, mobile = false) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
const key = async (k, code = k) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: { Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38 }[k] ?? k.toUpperCase().charCodeAt(0) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
};
const click = async selector => {
  const box = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
  }
};

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

await viewport(1440, 900);
await send('Page.navigate', { url });
await sleep(2500);
await evaluate('document.fonts.ready.then(() => true)');
await shot('01-desktop-status');
const geometry = `JSON.stringify({
  body: Math.round(document.querySelector('.status-panel__body').getBoundingClientRect().height),
  rows: [...document.querySelectorAll('.stat-list__row, .resist-grid__item, .ui-meter')].map(r => Math.round(r.getBoundingClientRect().top)),
  page: document.documentElement.scrollHeight,
})`;
const before = await evaluate(geometry);

// Open the weapon picker with the mouse
await click('.equip-slot[data-slot="weapon"]');
await sleep(400);
await shot('02-desktop-weapon-picker');

// Arrow to the relic (mixed gains and losses)
await key('ArrowDown');
await sleep(150);
await shot('03-desktop-picker-mixed');

// Equip with Enter, toast appears
await key('Enter');
await sleep(400);
await shot('04-desktop-equipped-toast');

// Body armor picker: preview the mantle (mixed DEF/M.DEF + fire resist), then a locked item
await click('.equip-slot[data-slot="body"]');
await sleep(300);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
await key('ArrowDown');
await sleep(150);
await shot('05a-desktop-mantle-preview');
const during = await evaluate(geometry);
console.log('status geometry unchanged during preview:', before === during);
if (before !== during) console.log(before, '\n', during);
await evaluate(`document.querySelector('.equip-option[aria-disabled="true"]').click()`);
await sleep(200);
await shot('05-desktop-locked');
await key('Escape');

// Switch to Tavi with E three times, open weapon picker (empty state)
await key('e'); await key('e'); await key('e');
await sleep(300);
await shot('06-desktop-tavi');
await click('.equip-slot[data-slot="weapon"]');
await sleep(300);
await shot('07-desktop-empty-picker');
await key('Escape');

// Smaller laptop, tablet and phone
await viewport(1280, 800);
await sleep(400);
await shot('07a-laptop-1280');
await viewport(1024, 768);
await sleep(400);
await shot('08-tablet');
await viewport(390, 844, true);
await sleep(400);
await shot('09-phone', true);

const metrics = await evaluate(`({
  docWidth: document.documentElement.scrollWidth,
  viewport: innerWidth,
  fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight),
})`);
console.log(JSON.stringify(metrics));
console.log(consoleLines.join('\n') || 'no console output');

ws.close();
chrome.kill();
