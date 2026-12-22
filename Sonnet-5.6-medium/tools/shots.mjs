// Screenshots chosen moments in headless Chrome and reports page errors.
// Usage: node tools/shots.mjs <outDir> [scene:seconds ...]   (no moments = 4 per scene)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out = 'shots', ...moments] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && existsSync(p));
const profile = mkdtempSync(path.join(tmpdir(), 'gps-shots-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--window-size=1920,1080', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank']);
const port = await new Promise(res => proc.stderr.on('data', d => { const m = /127\.0\.0\.1:(\d+)/.exec(d); if (m) res(m[1]); }));
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map(), errors = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) { wait.get(m.id)(m.result); wait.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value).join(' '));
};
const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async expression => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (!r || r.exceptionDetails) errors.push(r?.exceptionDetails.exception?.description || 'evaluation failed: ' + expression);
  return r?.result.value;
};
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: pathToFileURL(path.join(root, 'index.html')).href + '?t=0' });
await run(`new Promise(r => { const wait = () => window.gps ? r() : setTimeout(wait, 100); wait(); })`);
const scenes = await run('gps.scenes.map(s => ({ dur: s.dur, start: s.start }))');
const list = moments.length ? moments.map(m => m.split(':').map(Number))
  : scenes.flatMap((s, i) => [.25, .5, .75, .97].map(k => [i + 1, Math.round(s.dur * k)]));
for (const [n, sec] of list) {
  await run(`gps.seek(${scenes[n - 1].start + sec}); new Promise(r => setTimeout(r, 1100))`);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(path.join(out, `s${String(n).padStart(2, '0')}_${String(sec).padStart(2, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
}
const ms = await run(`(() => { const r = []; for (const s of gps.scenes) { gps.seek(s.start + s.dur * .8); const a = performance.now(); gps.frame(); r.push(Math.round(performance.now() - a)); } return r.join(' '); })()`);
console.log(`${list.length} shots, ${scenes.length} scenes, ${scenes.reduce((a, s) => a + s.dur, 0)} s; frame ms: ${ms}`);
console.log(errors.length ? 'ERRORS:\n' + [...new Set(errors)].slice(0, 10).join('\n') : 'no page errors');
ws.close(); proc.kill(); process.exit(errors.length ? 1 : 0);
