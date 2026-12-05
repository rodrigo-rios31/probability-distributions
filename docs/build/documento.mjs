/*
 * documento.mjs — Genera la documentación del proyecto en HTML (lista para
 * imprimirse a PDF con pdf.mjs).
 *
 * Toma los datos directamente del proyecto para que el documento coincida
 * con el programa: catálogo de distribuciones (con sus fórmulas), resultados
 * de las pruebas automáticas, historial de git, tamaños de archivo y las
 * capturas de pantalla generadas por capturas.mjs.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import parte1 from './contenido/parte1.mjs';
import parte2 from './contenido/parte2.mjs';
import parte3 from './contenido/parte3.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..', '..');
export const OUT = path.join(HERE, 'salida');

['special', 'distributions', 'format', 'procedure'].forEach((f) => require(path.join(ROOT, 'js', `${f}.js`)));
const katex = require(path.join(ROOT, 'vendor', 'katex', 'katex.min.js'));
const PD = globalThis.PD;

/* ------------------------------------------------------------------ */
/* Datos del proyecto (se calculan una sola vez)                       */
/* ------------------------------------------------------------------ */
let DATA = null;

function lineas(file) {
  return readFileSync(path.join(ROOT, file), 'utf8').split('\n').length - 1;
}
function bytes(p) {
  const full = path.join(ROOT, p);
  const st = statSync(full);
  if (st.isFile()) return st.size;
  return readdirSync(full).reduce((a, f) => a + bytes(path.join(p, f)), 0);
}

function ejecutarPrueba(file) {
  try {
    return execFileSync(process.execPath, [path.join(ROOT, 'tests', file)], { encoding: 'utf8', cwd: ROOT });
  } catch (e) {
    return String(e.stdout || '') + String(e.stderr || '');
  }
}

function muestraReferencia() {
  // Casos más extremos (cola más pequeña) de cada distribución en tests/reference.json
  const ref = JSON.parse(readFileSync(path.join(ROOT, 'tests', 'reference.json'), 'utf8'));
  const elegidos = {};
  for (const c of ref) {
    if (!(c.fn === 'sf' || c.fn === 'cdf') || !(c.expected > 1e-300)) continue;
    const prev = elegidos[c.dist];
    if (!prev || c.expected < prev.expected) elegidos[c.dist] = c;
  }
  return Object.values(elegidos).map((c) => {
    const d = PD.dist.byId[c.dist];
    const got = d[c.fn](c.x, c.params);
    return { ...c, got, rel: Math.abs(got - c.expected) / c.expected, name: d.name };
  });
}

export function datos() {
  if (DATA) return DATA;
  const acc = ejecutarPrueba('accuracy.test.js');
  const proc = ejecutarPrueba('procedure.test.js');
  const mAcc = /(\d+) comprobaciones, (\d+) fallas\. Peor error relativo vs referencia: ([\d.e+-]+)/.exec(acc) || [];
  const mProc = /(\d+) procedimientos generados, (\d+) fórmulas renderizadas con KaTeX, (\d+) fallas/.exec(proc) || [];
  const git = execFileSync('git', ['log', '--format=%h|%ad|%s', '--date=format:%d/%m/%Y %H:%M'], { cwd: ROOT, encoding: 'utf8' })
    .trim().split('\n').map((l) => { const [h, f, s] = l.split('|'); return { hash: h, fecha: f, msg: s }; }).reverse();
  const archivos = [
    ['index.html', 'Estructura de la interfaz: barra superior, panel de control, vistas y diálogos.'],
    ['css/styles.css', 'Estilos: tema claro/oscuro, diseño adaptable, componentes y animaciones.'],
    ['js/special.js', 'Núcleo numérico: funciones gamma, beta, normal, incompletas, Loader y Brent.'],
    ['js/distributions.js', 'Catálogo de las 22 distribuciones y cálculo de probabilidades, cuantiles y medidas.'],
    ['js/format.js', 'Formato de números para la interfaz, la gráfica y LaTeX.'],
    ['js/chart.js', 'Gráfica interactiva en canvas: curva, barras, sombreado, etiquetas y marcadores.'],
    ['js/procedure.js', 'Generador del procedimiento paso a paso con fórmulas y sustituciones.'],
    ['js/app.js', 'Controlador: estado, eventos, resultados, fórmulas, tabla, selector y persistencia.'],
    ['sw.js', 'Service worker: caché para uso sin conexión (PWA).'],
    ['server.js', 'Servidor estático local sin dependencias (Node.js).'],
    ['instalar-y-ejecutar.ps1', 'Script de PowerShell: instala Node.js si falta, inicia el servidor y abre el navegador.'],
    ['Ejecutar.cmd', 'Lanzador de doble clic para el script de PowerShell (Windows).'],
    ['manifest.webmanifest', 'Manifiesto de la aplicación web instalable.'],
    ['tests/accuracy.test.js', 'Pruebas de precisión contra valores de referencia de 50 dígitos.'],
    ['tests/procedure.test.js', 'Pruebas del procedimiento: resultados y fórmulas KaTeX.'],
    ['tests/gen_reference.py', 'Generador de valores de referencia con mpmath (Python).'],
  ].map(([f, desc]) => ({ f, desc, lineas: lineas(f), kb: bytes(f) / 1024 }));
  const capturas = JSON.parse(readFileSync(path.join(OUT, 'capturas.json'), 'utf8'));
  DATA = {
    pruebas: {
      acc: { checks: +mAcc[1], fails: +mAcc[2], worst: parseFloat(mAcc[3]) },
      proc: { builds: +mProc[1], formulas: +mProc[2], fails: +mProc[3] },
      salidaAcc: acc.trim().split('\n').slice(-1)[0],
      salidaProc: proc.trim().split('\n').slice(-1)[0],
    },
    git,
    archivos,
    tamano: {
      app: (bytes('js') + bytes('css') + bytes('index.html') + bytes('sw.js') + bytes('manifest.webmanifest') + bytes('icons')) / 1024,
      katex: bytes('vendor/katex') / 1024,
    },
    referencia: muestraReferencia(),
    capturas,
    PD,
  };
  return DATA;
}

/* ------------------------------------------------------------------ */
/* Ayudantes de maquetación                                            */
/* ------------------------------------------------------------------ */
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function crearAyudantes(estado) {
  const tex = (s, display = false) => katex.renderToString(s, { displayMode: display, throwOnError: true, strict: 'ignore' });
  const raw = (strings, vals) => String.raw({ raw: strings.raw || strings }, ...vals);
  const h = {
    esc,
    tex,
    /** Matemática en línea: M`\int f(x)dx` */
    M: (strings, ...vals) => tex(raw(strings, vals)),
    /** Matemática centrada */
    MD: (strings, ...vals) => `<div class="eq">${tex(raw(strings, vals), true)}</div>`,
    sec(titulo, id) {
      estado.cap += 1; estado.sub = 0;
      const num = `${estado.cap}.`;
      const anchor = id || `s${estado.cap}`;
      estado.toc.push({ nivel: 1, num, titulo, id: anchor });
      return `<h1 id="${anchor}"><span class="num">${num}</span> ${titulo}</h1>`;
    },
    /** Sección sin número (índice, referencias, anexos) */
    secLibre(titulo, id, { toc = true } = {}) {
      if (toc) estado.toc.push({ nivel: 1, num: '', titulo, id });
      return `<h1 id="${id}" class="libre">${titulo}</h1>`;
    },
    sub(titulo) {
      estado.sub += 1;
      const num = estado.cap ? `${estado.cap}.${estado.sub}` : '';
      const id = `s${estado.cap}-${estado.sub}`;
      estado.toc.push({ nivel: 2, num, titulo, id });
      return `<h2 id="${id}"><span class="num">${num}</span> ${titulo}</h2>`;
    },
    h3: (t) => `<h3>${t}</h3>`,
    p: (html) => `<p>${html}</p>`,
    ul: (items, cls = '') => `<ul class="${cls}">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`,
    ol: (items, cls = '') => `<ol class="${cls}">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`,
    /** Figura numerada a partir de una captura */
    fig(nombre, caption, { ancho = '100%', maxh = '7.6in', cls = '', img = null } = {}) {
      const cap = estado.capturas[nombre];
      const file = img || (cap ? cap.file : `${nombre}.jpg`);
      if (!img && !cap) throw new Error(`No existe la captura ${nombre}`);
      estado.fig += 1;
      estado.figs.push({ n: estado.fig, nombre, caption });
      estado.refs[nombre] = estado.fig;
      return `<figure class="fig ${cls}" style="--ancho:${ancho}">
        <img src="img/${file}" style="max-height:${maxh}" alt="${esc(caption.replace(/<[^>]+>/g, ''))}">
        <figcaption><b>Figura ${estado.fig}.</b> ${caption}</figcaption></figure>`;
    },
    /** Captura con números sobre las zonas indicadas (cajas en capturas.json) */
    figAnotada(nombre, caption, marcas, alias = null) {
      const cap = estado.capturas[nombre];
      estado.fig += 1;
      estado.figs.push({ n: estado.fig, nombre, caption });
      estado.refs[alias || nombre] = estado.fig;
      const badges = marcas.map((m, i) => {
        const b = cap.boxes[m.caja];
        const x = (b.x + (m.dx ?? 0.006)) * 100, y = (b.y + (m.dy ?? 0.012)) * 100;
        const rect = m.marco === false ? '' : `<span class="marco" style="left:${b.x * 100}%;top:${b.y * 100}%;width:${b.w * 100}%;height:${b.h * 100}%"></span>`;
        return `${rect}<span class="badge" style="left:${x}%;top:${y}%">${i + 1}</span>`;
      }).join('');
      return `<figure class="fig anotada"><div class="anot"><img src="img/${cap.file}" alt="">${badges}</div>
        <figcaption><b>Figura ${estado.fig}.</b> ${caption}</figcaption></figure>`;
    },
    /** Varias figuras en cuadrícula */
    grid: (figs, cols = 2, cls = '') => `<div class="grid g${cols} ${cls}">${figs.join('')}</div>`,
    /** Referencia a una figura (se resuelve al final) */
    ref: (nombre) => `⟦fig:${nombre}⟧`,
    table(headers, rows, { cls = '', widths = null } = {}) {
      const col = widths ? `<colgroup>${widths.map((w) => `<col style="width:${w}">`).join('')}</colgroup>` : '';
      return `<table class="${cls}">${col}<thead><tr>${headers.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    },
    nota(html, { tipo = 'info', titulo = '' } = {}) {
      return `<div class="nota ${tipo}">${titulo ? `<b class="nt">${titulo}</b>` : ''}${html}</div>`;
    },
    code(src, titulo = '') {
      return `<div class="code">${titulo ? `<div class="code-t">${esc(titulo)}</div>` : ''}<pre>${esc(src.replace(/^\n+|\s+$/g, ''))}</pre></div>`;
    },
    tiles: (items) => `<div class="tiles">${items.map((t) => `<div class="tile"><div class="tv">${t.v}</div><div class="tl">${t.l}</div></div>`).join('')}</div>`,
    /** Fragmento de un archivo del proyecto entre dos marcas de texto */
    extracto(file, desde, hasta, { incluirHasta = true } = {}) {
      const src = readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
      const i = src.indexOf(desde);
      if (i < 0) throw new Error(`No se encontró «${desde}» en ${file}`);
      let j = src.indexOf(hasta, i + desde.length);
      if (j < 0) throw new Error(`No se encontró «${hasta}» en ${file}`);
      if (incluirHasta) j += hasta.length;
      const linea = src.slice(0, i).split('\n').length;
      // Quita la sangría común para que el fragmento se lea sin desplazamiento
      const lineas = src.slice(i, j).replace(/\s+$/, '').split('\n');
      const sangria = Math.min(...lineas.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
      return { texto: lineas.map((l) => l.slice(sangria)).join('\n'), linea };
    },
    num: (v, sig = 6) => PD.fmt.num(v, sig),
    prob: (v, dec = 6) => PD.fmt.prob(v, dec),
    br: '<div class="salto"></div>',
  };
  return h;
}

/* ------------------------------------------------------------------ */
/* Construcción del documento                                          */
/* ------------------------------------------------------------------ */
/**
 * paginas: { "titulo normalizado": página } para el índice
 * figPaginas: { n: página } para la lista de figuras
 */
export function construir({ paginas = {}, figPaginas = {}, entorno = {} } = {}) {
  const d = datos();
  const estado = { cap: 0, sub: 0, fig: 0, toc: [], figs: [], refs: {}, capturas: d.capturas };
  const h = crearAyudantes(estado);
  const ctx = { h, d, entorno, PD };

  const cuerpo = [parte1(ctx), parte2(ctx), parte3(ctx)].join('\n');

  // Índice. Chromium a veces duplica en los marcadores el texto de un título
  // que cae al inicio de una página ("5.25.2 Estructura… Estructura…"), así que
  // se comparan las variantes sin espacios.
  const ns = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, '');
  const pag = (e) => {
    const n = ns(e.num), t = ns(e.titulo);
    for (const k of [n + t, n + n + t + t, n + n + t, n + t + t]) {
      if (paginas[k]) return String(paginas[k]);
    }
    return '';
  };
  const toc = `<nav class="toc">${estado.toc.map((e) => `
      <a class="toc-${e.nivel}" href="#${e.id}"><span class="tn">${e.num}</span><span class="tt">${e.titulo}</span><span class="tp">${pag(e)}</span></a>`).join('')}
    </nav>`;
  const lof = `<nav class="toc lof">${estado.figs.map((f) => `
      <a class="toc-2"><span class="tn">${f.n}</span><span class="tt">${f.caption.replace(/<[^>]+>/g, '').replace(/\.$/, '')}</span><span class="tp">${figPaginas[f.n] || ''}</span></a>`).join('')}
    </nav>`;

  let html = cuerpo.replace('⟦TOC⟧', toc).replace('⟦LOF⟧', lof);
  html = html.replace(/⟦fig:([\w-]+)⟧/g, (m, n) => {
    if (!estado.refs[n]) throw new Error(`Referencia a figura inexistente: ${n}`);
    return `figura ${estado.refs[n]}`;
  });

  const css = readFileSync(path.join(HERE, 'documento.css'), 'utf8');
  const doc = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Distribuciones de Probabilidad — Documentación del proyecto</title>
<link rel="stylesheet" href="../../../vendor/katex/katex.min.css">
<style>${css}</style>
</head>
<body>
${html}
</body>
</html>`;
  return { html: doc, toc: estado.toc, figs: estado.figs };
}

// Uso directo: node docs/build/documento.mjs → salida/documentacion.html
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { html } = construir();
  writeFileSync(path.join(OUT, 'documentacion.html'), html);
  console.log('HTML generado en', path.join(OUT, 'documentacion.html'));
}
