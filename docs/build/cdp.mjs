/*
 * cdp.mjs — Cliente mínimo del protocolo de depuración de Chromium (CDP),
 * sin dependencias. Se usa para tomar capturas de pantalla de la aplicación
 * e imprimir la documentación a PDF con Microsoft Edge / Google Chrome en
 * modo sin ventana (headless).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Inicia el navegador sin ventana con el puerto de depuración abierto. */
export async function launchBrowser(port = 9333) {
  const exe = CANDIDATES.find((p) => existsSync(p));
  if (!exe) throw new Error('No se encontró Microsoft Edge ni Google Chrome (define la variable BROWSER).');
  const profile = mkdtempSync(path.join(tmpdir(), 'pd-doc-'));
  const proc = spawn(exe, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--allow-file-access-from-files',
    'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 150; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) break;
    } catch (e) { /* aún no */ }
    await sleep(100);
  }
  return {
    exe,
    port,
    async newPage() {
      const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
      const t = await r.json();
      return connect(t.webSocketDebuggerUrl);
    },
    async close() {
      try { proc.kill(); } catch (e) { /* ya cerrado */ }
      await sleep(400);
      try { rmSync(profile, { recursive: true, force: true }); } catch (e) { /* bloqueado */ }
    },
  };
}

/** Conecta a un objetivo CDP y devuelve { send, once, close }. */
export function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    const waiters = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString());
      if (msg.id && pending.has(msg.id)) {
        const { res, rej, method } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${method}: ${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method && waiters.has(msg.method)) {
        const list = waiters.get(msg.method);
        waiters.delete(msg.method);
        list.forEach((fn) => fn(msg.params));
      }
    };
    ws.onerror = (e) => reject(e);
    ws.onopen = () => {
      const page = {
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const i = ++id;
            pending.set(i, { res, rej, method });
            ws.send(JSON.stringify({ id: i, method, params }));
          });
        },
        once(method, timeout = 30000) {
          return new Promise((res, rej) => {
            const t = setTimeout(() => rej(new Error(`Tiempo agotado esperando ${method}`)), timeout);
            const list = waiters.get(method) || [];
            list.push((p) => { clearTimeout(t); res(p); });
            waiters.set(method, list);
          });
        },
        /** Evalúa JavaScript en la página y devuelve su valor (admite await). */
        async eval(expr) {
          const r = await page.send('Runtime.evaluate', {
            expression: `(async () => { ${expr} })()`,
            awaitPromise: true,
            returnByValue: true,
          });
          if (r.exceptionDetails) {
            throw new Error(`Error en la página: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
          }
          return r.result.value;
        },
        /** Navega y espera a que la página termine de cargar. */
        async goto(url) {
          const loaded = page.once('Page.loadEventFired', 30000);
          await page.send('Page.navigate', { url });
          await loaded;
        },
        close() { ws.close(); },
      };
      resolve(page);
    };
  });
}
