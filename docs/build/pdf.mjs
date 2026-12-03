/*
 * pdf.mjs — Genera docs/Documentacion_Distribuciones_de_Probabilidad.pdf
 *
 *   node docs/build/capturas.mjs   (antes, para tener las capturas)
 *   node docs/build/pdf.mjs
 *
 * 1. Construye el HTML de la documentación con los datos del proyecto.
 * 2. Lo imprime a PDF con Edge/Chrome sin ventana.
 * 3. Lee los marcadores del PDF (pypdf) para saber en qué página quedó cada
 *    título y cada figura, y vuelve a imprimir con el índice completo.
 * 4. Agrega los metadatos (título, autor, palabras clave).
 *
 * Requiere Python 3 con pypdf (pip install pypdf). Si pypdf está en otra
 * carpeta, indícala con la variable de entorno PYTHONPATH.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchBrowser } from './cdp.mjs';
import { construir, OUT, ROOT } from './documento.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HTML = path.join(OUT, 'documentacion.html');
const FINAL = path.join(ROOT, 'docs', 'Documentacion_Distribuciones_de_Probabilidad.pdf');
const PY = process.env.PYTHON || 'python';

const norm = (s) => s.replace(/\s+/g, '');

async function imprimir(page, html, destino) {
  writeFileSync(HTML, html);
  await page.goto(pathToFileURL(HTML).href);
  await page.eval(`await document.fonts.ready; await new Promise(r => setTimeout(r, 400)); return 1;`);
  const r = await page.send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
    generateDocumentOutline: true,
    generateTaggedPDF: true,
  });
  writeFileSync(destino, Buffer.from(r.data, 'base64'));
}

function leerPaginas(pdf) {
  const out = execFileSync(PY, [path.join(HERE, 'pdfutil.py'), 'paginas', pdf], { encoding: 'utf8' });
  return JSON.parse(out);
}

const browser = await launchBrowser(9364);
const page = await browser.newPage();
await page.send('Page.enable');
await page.send('Runtime.enable');
const ver = await (await fetch(`http://127.0.0.1:${browser.port}/json/version`)).json();
const entorno = { browser: String(ver.Browser || '').replace('Edg/', '').replace('HeadlessChrome/', ''), node: process.version };

try {
  let paginas = {}, figPaginas = {};
  let tmp = path.join(OUT, 'pasada.pdf');
  let anterior = '';
  for (let pasada = 1; pasada <= 4; pasada++) {
    const { html } = construir({ paginas, figPaginas, entorno });
    await imprimir(page, html, tmp);
    const info = leerPaginas(tmp);
    const nuevo = JSON.stringify(info);
    console.log(`Pasada ${pasada}: ${info.total} páginas, ${Object.keys(info.titulos).length} títulos, ${Object.keys(info.figuras).length} figuras`);
    paginas = {};
    for (const [t, p] of Object.entries(info.titulos)) paginas[norm(t)] = p;
    figPaginas = info.figuras;
    if (pasada > 1 && nuevo === anterior) break; // los números ya no cambian
    anterior = nuevo;
  }
  execFileSync(PY, [path.join(HERE, 'pdfutil.py'), 'metadatos', tmp, FINAL]);
  copyFileSync(HTML, path.join(OUT, 'documentacion-final.html'));
  console.log(`PDF: ${FINAL} (${(statSync(FINAL).size / 1048576).toFixed(1)} MB)`);
} finally {
  page.close();
  await browser.close();
}
