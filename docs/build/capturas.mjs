/*
 * capturas.mjs — Toma las capturas de pantalla de la aplicación para la
 * documentación (escritorio y móvil, tema claro y oscuro).
 *
 *   node docs/build/capturas.mjs
 *
 * Levanta el servidor local del proyecto, abre la app en Edge/Chrome sin
 * ventana y guarda las imágenes en docs/build/salida/img junto con
 * docs/build/salida/capturas.json (tamaños y posiciones de elementos).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, sleep } from './cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const OUT = path.join(HERE, 'salida');
const IMG = path.join(OUT, 'img');
mkdirSync(IMG, { recursive: true });

const PORT = 5182;
const ORIGIN = `http://localhost:${PORT}`;

const DESK = { w: 1200, h: 820, dsf: 1.8 };
const TALL = { w: 1200, h: 3800, dsf: 1.6 };
const XTALL = { w: 1200, h: 6400, dsf: 1.6 };
const WIDE = { w: 1720, h: 6400, dsf: 1.3 };
const MID = { w: 1000, h: 900, dsf: 2 };
const PHONE = { w: 390, h: 844, dsf: 2.5, mobile: true };

const OPS = '<=,>=,<=,<=,<=,>=';
const STRICT = '<,>,<=,<=,<=,>=';

/* ------------------------------------------------------------------ */
/* Lista de capturas                                                   */
/* ------------------------------------------------------------------ */
const N200 = { d: 'normal', mu: 200, sigma: 15 };
const SHOTS = [
  {
    name: 'principal', vp: DESK, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4,
    boxes: {
      tabs: '.tabs', acciones: '.top-actions', selector: '#btn-picker', parametros: '.panel-params',
      calculo: '.panel-calc', resultado: '#result', resumen: '.steps-bar', herramientas: '.chart-tools', grafica: '.chart-wrap',
    },
  },
  { name: 'principal-oscuro', vp: DESK, theme: 'dark', hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4 },
  { name: 'selector', vp: DESK, hash: { ...N200, m: 'upper', x1: 224 }, before: `document.getElementById('btn-picker').click();` },
  {
    name: 'busqueda', vp: DESK, hash: { ...N200, m: 'upper', x1: 224 }, selector: '#dlg-picker', pad: 0,
    before: `document.getElementById('btn-picker').click(); await new Promise(r => setTimeout(r, 100));
      const s = document.getElementById('picker-search'); s.value = 'bin'; s.dispatchEvent(new Event('input'));`,
  },
  {
    name: 'panel-control', vp: DESK, hash: { d: 'binomial', n: 100, p: 0.22, m: 'between', x1: 15, x2: 25 },
    selector: '.controls', pad: 10,
  },
  {
    name: 'error', vp: DESK, hash: { d: 'uniform', a: 5, b: 1, m: 'lower', x1: 3 },
    selector: ['.panel-params', '.chart-card'], pad: 10,
  },
  // Tipos de cálculo
  { name: 'modo-izq', vp: MID, hash: { ...N200, m: 'lower', x1: 180, x2: 220 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'modo-der', vp: MID, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'modo-intervalo', vp: MID, hash: { ...N200, m: 'between', x1: 185, x2: 215 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'modo-colas', vp: MID, hash: { ...N200, m: 'tails', x1: 175, x2: 230 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'modo-inversa', vp: MID, hash: { ...N200, m: 'inverse', it: 'central', p: 0.95 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'calc-inversa', vp: DESK, hash: { ...N200, m: 'inverse', it: 'central', p: 0.95 }, decimals: 4, selector: '.panel-calc', pad: 8 },
  { name: 'calc-intervalo', vp: DESK, hash: { d: 'binomial', n: 20, p: 0.5, m: 'between', x1: 8, x2: 12, o: '<=,>=,<,<=,<=,>=' }, selector: '.panel-calc', pad: 8 },
  // Gráfica interactiva
  {
    name: 'tooltip', vp: MID, hash: { d: 'gamma', k: 2, theta: 2, m: 'upper', x1: 8, x2: 10 }, decimals: 4,
    selector: '.chart-card', pad: 0, mouse: { fx: 0.27, fy: 0.45 },
  },
  {
    name: 'arrastre', vp: MID, hash: { ...N200, m: 'between', x1: 185, x2: 215 }, decimals: 4,
    selector: '.chart-card', pad: 0, drag: { handle: 1, to: 228 },
  },
  { name: 'acumulada', vp: MID, hash: { ...N200, m: 'between', x1: 185, x2: 215, v: 'cdf' }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'discreta', vp: MID, hash: { d: 'binomial', n: 20, p: 0.5, m: 'lower', x1: 11, x2: 14 }, selector: '.chart-card', pad: 0 },
  { name: 'discreta-acumulada', vp: MID, hash: { d: 'binomial', n: 20, p: 0.5, m: 'lower', x1: 11, x2: 14, v: 'cdf' }, selector: '.chart-card', pad: 0 },
  // Procedimiento paso a paso
  { name: 'proc-normal', vp: TALL, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4, selector: '#proc-card', pad: 0 },
  { name: 'proc-binomial', vp: TALL, hash: { d: 'binomial', n: 20, p: 0.5, m: 'lower', x1: 3, x2: 8 }, selector: '#proc-card', pad: 0 },
  { name: 'proc-complemento', vp: TALL, hash: { d: 'poisson', lambda: 4, m: 'upper', x1: 3, x2: 8 }, selector: '#proc-card', pad: 0 },
  {
    name: 'proc-suma-larga', vp: WIDE, hash: { d: 'binomial', n: 100, p: 0.22, m: 'upper', x1: 28, x2: 30 },
    selector: '#procedure .proc-step:nth-child(4)', pad: 6,
    before: `const dt = document.querySelector('.proc-details'); if (dt) dt.open = true;
      document.querySelectorAll('.proc-table-wrap').forEach((w) => { w.style.maxHeight = '330px'; });`,
  },
  { name: 'proc-inversa', vp: TALL, hash: { ...N200, m: 'inverse', it: 'left', p: 0.95 }, decimals: 4, selector: '#proc-card', pad: 0 },
  { name: 'proc-especial', vp: TALL, hash: { d: 'chisq', k: 4, m: 'upper', x1: 9.4877, x2: 12 }, decimals: 4, selector: '#proc-card', pad: 0 },
  { name: 'proc-intervalo', vp: TALL, hash: { ...N200, m: 'between', x1: 185, x2: 215 }, decimals: 4, selector: '#proc-card', pad: 0 },
  // Otras secciones
  { name: 'medidas', vp: TALL, hash: { ...N200, m: 'upper', x1: 224 }, selector: 'article.card:has(#stats)', pad: 0 },
  { name: 'formulas', vp: TALL, hash: { ...N200, m: 'upper', x1: 224 }, tab: 'formulas', selector: '#formulas', pad: 0 },
  { name: 'tabla', vp: TALL, hash: { d: 'binomial', n: 20, p: 0.5, m: 'lower', x1: 11, x2: 14 }, tab: 'table', selector: '.view-table .card', pad: 0 },
  { name: 'ayuda', vp: { w: 1200, h: 1120, dsf: 1.8 }, hash: { ...N200, m: 'upper', x1: 224 }, before: `document.getElementById('btn-help').click();` },
  // Galería de distribuciones
  { name: 'g-t', vp: MID, hash: { d: 't', nu: 5, m: 'between', x1: -2, x2: 2 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-chisq', vp: MID, hash: { d: 'chisq', k: 5, m: 'upper', x1: 11.07, x2: 15 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-f', vp: MID, hash: { d: 'f', d1: 5, d2: 10, m: 'upper', x1: 3.33, x2: 5 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-exponencial', vp: MID, hash: { d: 'exponential', lambda: 0.5, m: 'lower', x1: 2, x2: 4 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-beta', vp: MID, hash: { d: 'beta', alpha: 2, beta: 5, m: 'between', x1: 0.1, x2: 0.4 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-poisson', vp: MID, hash: { d: 'poisson', lambda: 4, m: 'tails', x1: 1, x2: 7 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-hiper', vp: MID, hash: { d: 'hypergeometric', N: 50, K: 15, n: 10, m: 'between', x1: 2, x2: 4 }, decimals: 4, selector: '.chart-card', pad: 0 },
  { name: 'g-weibull', vp: MID, hash: { d: 'weibull', k: 1.5, lambda: 1, m: 'upper', x1: 1.5, x2: 2 }, decimals: 4, selector: '.chart-card', pad: 0 },
  // Móvil
  { name: 'movil-inicio', vp: PHONE, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4 },
  { name: 'movil-grafica', vp: PHONE, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4, scrollTo: '.chart-head', scrollOffset: 64 },
  { name: 'movil-calculo', vp: PHONE, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4, scrollTo: '.panel-calc', scrollOffset: 70 },
  { name: 'movil-procedimiento', vp: PHONE, hash: { ...N200, m: 'upper', x1: 224, x2: 230 }, decimals: 4, scrollTo: '.proc-step:nth-child(3)', scrollOffset: 70 },
  { name: 'movil-formulas', vp: PHONE, hash: { ...N200, m: 'upper', x1: 224 }, tab: 'formulas' },
  { name: 'movil-oscuro', vp: PHONE, theme: 'dark', hash: { d: 'binomial', n: 20, p: 0.5, m: 'lower', x1: 11, x2: 14 }, scrollTo: '.chart-head', scrollOffset: 64 },
];

/* ------------------------------------------------------------------ */
function hashOf(h) {
  const q = new URLSearchParams();
  Object.entries(h).forEach(([k, v]) => q.set(k, v));
  if (!h.o) q.set('o', OPS);
  return q.toString();
}

async function settle(page, extra = 250) {
  await page.eval(`await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise(r => setTimeout(r, ${extra})); return 1;`);
}

const rectJS = (sel) => `
  const sels = ${JSON.stringify(Array.isArray(sel) ? sel : [sel])};
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of sels) {
    const el = document.querySelector(s);
    if (!el) throw new Error('No existe ' + s);
    const r = el.getBoundingClientRect();
    x0 = Math.min(x0, r.left + scrollX); y0 = Math.min(y0, r.top + scrollY);
    x1 = Math.max(x1, r.right + scrollX); y1 = Math.max(y1, r.bottom + scrollY);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };`;

async function take(page, s) {
  const vp = s.vp;
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: vp.w, height: vp.h, deviceScaleFactor: vp.dsf, mobile: !!vp.mobile,
  });
  await page.send('Emulation.setTouchEmulationEnabled', { enabled: !!vp.mobile, maxTouchPoints: vp.mobile ? 5 : 1 });
  await page.send('Emulation.setEmulatedMedia', {
    media: 'screen',
    features: [
      { name: 'prefers-color-scheme', value: s.theme || 'light' },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  });
  await page.send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'local_storage' });
  await page.goto(`${ORIGIN}/?captura=${s.name}#${hashOf(s.hash)}`);
  await settle(page, 300);

  if (s.decimals) {
    await page.eval(`const d = document.getElementById('decimals'); d.value = '${s.decimals}'; d.dispatchEvent(new Event('change')); return 1;`);
  }
  if (s.tab) await page.eval(`document.querySelector('.tab[data-view=${s.tab}]').click(); return 1;`);
  if (s.before) await page.eval(`${s.before}; return 1;`);
  await settle(page, 350);

  if (s.scrollTo) {
    await page.eval(`const el = document.querySelector(${JSON.stringify(s.scrollTo)});
      window.scrollTo(0, el.getBoundingClientRect().top + scrollY - ${s.scrollOffset || 0}); return 1;`);
    await settle(page, 300);
  }

  // Ratón sobre la gráfica (tooltip)
  if (s.mouse) {
    const r = await page.eval(`const r = document.getElementById('chart').getBoundingClientRect();
      return { x: r.left + r.width * ${s.mouse.fx}, y: r.top + r.height * ${s.mouse.fy} };`);
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x, y: r.y, pointerType: 'mouse' });
    await settle(page, 200);
  }
  // Arrastrar un marcador (se captura a mitad del arrastre)
  if (s.drag) {
    const pos = await page.eval(`const c = PD.chart.cache, st = PD.chart.state;
      const r = document.getElementById('chart').getBoundingClientRect();
      const h = st.handles[${s.drag.handle}];
      return { x: r.left + c.X(h.value), y: r.top + c.L.top + c.L.ph, tx: r.left + c.X(${s.drag.to}) };`);
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y, pointerType: 'mouse' });
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pos.x, y: pos.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
      const x = pos.x + ((pos.tx - pos.x) * i) / steps;
      await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: pos.y, button: 'left', buttons: 1, pointerType: 'mouse' });
      await sleep(30);
    }
    await settle(page, 200);
  }

  // Posiciones de elementos (para anotar la captura)
  const boxes = {};
  if (s.boxes) {
    for (const [k, sel] of Object.entries(s.boxes)) {
      boxes[k] = await page.eval(`const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();
        return { x: r.left / innerWidth, y: r.top / innerHeight, w: r.width / innerWidth, h: r.height / innerHeight };`);
    }
  }

  let clip;
  if (s.selector) {
    const r = await page.eval(rectJS(s.selector));
    const pad = s.pad ?? 0;
    clip = {
      x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad),
      width: Math.min(vp.w, r.w + 2 * pad), height: r.h + 2 * pad, scale: 1,
    };
    if (clip.y + clip.height > vp.h) throw new Error(`${s.name}: el elemento no cabe en la ventana (${Math.round(clip.y + clip.height)} > ${vp.h})`);
  }
  const shot = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip, fromSurface: true });
  if (s.drag) {
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 0, y: 0, button: 'left', pointerType: 'mouse' });
  }
  const file = `${s.name}.jpg`;
  writeFileSync(path.join(IMG, file), Buffer.from(shot.data, 'base64'));
  const wCss = clip ? clip.width : vp.w;
  const hCss = clip ? clip.height : vp.h;
  return { file, w: Math.round(wCss * vp.dsf), h: Math.round(hCss * vp.dsf), cssW: wCss, cssH: hCss, mobile: !!vp.mobile, boxes };
}

/* ------------------------------------------------------------------ */
const server = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
  env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore',
});
await sleep(600);
const browser = await launchBrowser(9352);
const page = await browser.newPage();
await page.send('Page.enable');
await page.send('Runtime.enable');

const meta = {};
const errors = [];
try {
  const solo = process.env.SOLO ? process.env.SOLO.split(',') : null;
  for (const s of SHOTS.filter((x) => !solo || solo.includes(x.name))) {
    try {
      meta[s.name] = await take(page, s);
      process.stdout.write(`✓ ${s.name}\n`);
    } catch (e) {
      errors.push(`${s.name}: ${e.message}`);
      process.stdout.write(`✗ ${s.name}: ${e.message}\n`);
    }
  }
  // Imagen exportada con el botón PNG de la propia aplicación
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 940, deviceScaleFactor: 1, mobile: false });
  await page.send('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'local_storage' });
  await page.goto(`${ORIGIN}/?captura=png#${hashOf({ ...N200, m: 'upper', x1: 224, x2: 230 })}`);
  await settle(page, 300);
  await page.eval(`const d = document.getElementById('decimals'); d.value = '4'; d.dispatchEvent(new Event('change')); return 1;`);
  await settle(page, 300);
  const dataUrl = await page.eval(`return PD.chart.toPNG(document.getElementById('chart-title').textContent,
    'P(X ≥ 224) = ' + document.getElementById('result-value').textContent);`);
  writeFileSync(path.join(IMG, 'png-exportado.png'), Buffer.from(dataUrl.split(',')[1], 'base64'));
  const dims = await page.eval(`return { w: PD.chart.size.w * 2, h: (PD.chart.size.h + 64) * 2 };`);
  meta['png-exportado'] = { file: 'png-exportado.png', w: dims.w, h: dims.h };
  console.log('✓ png-exportado');
} finally {
  page.close();
  await browser.close();
  server.kill();
}
// Conserva los datos de capturas previas cuando solo se rehacen algunas
let prev = {};
try { prev = JSON.parse(readFileSync(path.join(OUT, 'capturas.json'), 'utf8')); } catch (e) { /* primera vez */ }
writeFileSync(path.join(OUT, 'capturas.json'), JSON.stringify({ ...prev, ...meta }, null, 1));
console.log(`\n${Object.keys(meta).length} capturas en ${IMG}`);
if (errors.length) { console.log('Errores:\n' + errors.join('\n')); process.exitCode = 1; }
