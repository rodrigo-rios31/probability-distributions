/*
 * Parte 1: portada, índices y capítulos 1–6.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

export default function parte1({ h, d, entorno, PD }) {
  const { M, MD } = h;
  const D = PD.dist, S = PD.special;
  const icono = readFileSync(path.join(ROOT, 'icons', 'icon.svg'), 'utf8').replace('<svg ', '<svg class="logo" ');
  const nCont = D.list.filter((x) => x.type === 'continuous').length;
  const nDisc = D.list.filter((x) => x.type === 'discrete').length;
  const acc = d.pruebas.acc, pr = d.pruebas.proc;
  const worst = h.num(acc.worst, 3).replace(' × 10', '×10');
  const ultimo = d.git[d.git.length - 1];
  const totalLineas = d.archivos.filter((a) => !a.f.startsWith('tests/')).reduce((s, a) => s + a.lineas, 0);
  const pZ9 = S.pnormBoth(9)[1];

  /* ---------------------------------------------------------------- */
  const portada = `
<section class="portada">
  <svg class="curvas" viewBox="0 0 800 300" preserveAspectRatio="none">
    <path d="M0 290 C180 290 250 250 320 150 C360 90 380 40 400 40 C420 40 440 90 480 150 C550 250 620 290 800 290" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M0 295 C220 295 300 270 360 200 C380 175 390 150 400 150 C410 150 420 175 440 200 C500 270 580 295 800 295" fill="none" stroke="#fff" stroke-width="2"/>
  </svg>
  ${icono}
  <div class="kicker">DOCUMENTACIÓN DEL PROYECTO</div>
  <div class="titulo">Distribuciones de<br>Probabilidad</div>
  <p class="subtitulo">Calculadora web de distribuciones de probabilidad con gráficas interactivas, fórmulas y procedimiento paso a paso.</p>
  <div class="captura"><img src="img/principal.jpg" alt=""></div>
  <div class="meta">
    <div><span>Autor</span><b>Rodrigo Rios</b></div>
    <div><span>Fecha</span><b>2 de diciembre de 2026</b></div>
    <div><span>Contenido</span><b>Documentación técnica y manual de usuario</b></div>
    <div style="grid-column: span 2"><span>Aplicación publicada</span><b>https://rodrigo-rios31.github.io/probability-distributions/</b></div>
    <div><span>Código fuente</span><b>github.com/rodrigo-rios31/<br>probability-distributions</b></div>
  </div>
</section>`;

  const indice = `
${h.secLibre('Índice', 'indice', { toc: false })}
⟦TOC⟧
<h1 id="figuras" class="libre">Índice de figuras</h1>
⟦LOF⟧`;

  /* ---------------------------------------------------------------- */
  const cap1 = `
${h.sec('Introducción')}
${h.sub('Descripción general')}
${h.p(`<b>Distribuciones de Probabilidad</b> es una aplicación web progresiva (PWA) para calcular probabilidades, percentiles y medidas de <b>${D.list.length} distribuciones de probabilidad</b> (${nCont} continuas y ${nDisc} discretas). Reúne en una sola herramienta las funciones de dos aplicaciones móviles de referencia, una calculadora con fórmulas y estadísticos y una aplicación visual con marcadores que se arrastran sobre la gráfica, y agrega un <b>procedimiento paso a paso</b> que explica cada resultado con las fórmulas utilizadas y la sustitución de valores, tal como se resolvería a mano en un curso de probabilidad y estadística.`)}
${h.p(`Todos los cálculos se realizan con fórmulas matemáticas y algoritmos numéricos de doble precisión implementados en el propio proyecto, sin librerías estadísticas externas. La exactitud se verificó con pruebas automáticas contra valores de referencia calculados con 50 dígitos de precisión. La aplicación funciona en computadora y en celular, se puede instalar como app y trabaja sin conexión a internet.`)}
${h.tiles([
    { v: D.list.length, l: `distribuciones (${nCont} continuas, ${nDisc} discretas)` },
    { v: '5', l: 'tipos de cálculo: cola izquierda, derecha, intervalo, dos colas e inverso' },
    { v: worst, l: `error relativo máximo frente a referencias de 50 dígitos` },
    { v: h.num(pr.builds, 6), l: `procedimientos verificados automáticamente` },
  ])}
${h.fig('principal', 'Pantalla principal de la aplicación: distribución normal N(200, 15) y la probabilidad P(X ≥ 224) = 0.0548 escrita sobre el área sombreada.', { ancho: '96%' })}

${h.sub('Objetivos')}
${h.h3('Objetivo general')}
${h.p('Desarrollar una aplicación que fusione las funciones de dos aplicaciones de referencia de distribuciones de probabilidad, con cálculos basados en fórmulas matemáticas de probabilidad y estadística, gráficas precisas e intuitivas y una interfaz atractiva para el usuario.')}
${h.h3('Objetivos específicos')}
${h.ul([
    `Implementar las funciones de densidad o masa, distribución acumulada, supervivencia y cuantiles de ${D.list.length} distribuciones con precisión de doble precisión, incluso en las colas extremas.`,
    'Graficar cada distribución con el área de probabilidad sombreada, el valor de la probabilidad escrito sobre ella y marcadores que se pueden arrastrar con el ratón o con el dedo.',
    'Explicar cada cálculo con un procedimiento paso a paso: datos, planteamiento, fórmulas, sustitución de valores, operaciones y resultado.',
    'Presentar las fórmulas de cada distribución, sus medidas (media, varianza, desviación estándar, mediana, moda, asimetría y curtosis) y tablas de probabilidad exportables.',
    'Ofrecer una interfaz adaptable a computadora y celular, con tema claro y oscuro, instalable y utilizable sin conexión.',
    'Validar la exactitud con pruebas automatizadas y publicar la aplicación en internet.',
  ])}

${h.sub('Alcance')}
${h.table(['Incluye', 'No incluye'], [[
    h.ul([
      `${nCont} distribuciones continuas y ${nDisc} discretas con sus parámetros.`,
      'Probabilidades de cola izquierda, cola derecha, intervalo y dos colas, con &lt; y ≤.',
      'Cálculo inverso: percentiles, intervalos centrales y valores críticos.',
      'Gráfica de densidad (o masa) y de distribución acumulada.',
      'Procedimiento paso a paso, fórmulas, medidas y tablas.',
      'Exportación a PNG y CSV, enlace para compartir, PWA sin conexión.',
    ]),
    h.ul([
      'Análisis de datos de muestra (cargar archivos o capturar observaciones).',
      'Pruebas de hipótesis completas e intervalos de confianza a partir de datos.',
      'Ajuste de distribuciones a datos y distribuciones multivariadas.',
      'Cuentas de usuario o almacenamiento en un servidor.',
    ]),
  ]], { widths: ['55%', '45%'] })}

${h.sub('Acceso a la aplicación')}
${h.table(['Recurso', 'Dirección'], [
    ['Aplicación publicada (GitHub Pages)', '<b>https://rodrigo-rios31.github.io/probability-distributions/</b>'],
    ['Repositorio del código fuente', 'https://github.com/rodrigo-rios31/probability-distributions'],
    ['Ejecución local', 'Abrir <code>index.html</code>, o bien ejecutar <code>node server.js</code> y entrar a <code>http://localhost:5173</code>'],
  ], { widths: ['34%', '66%'] })}
`;

  /* ---------------------------------------------------------------- */
  const cap2 = `
${h.sec('Antecedentes y requerimientos')}
${h.sub('Aplicaciones de referencia')}
${h.p('El proyecto partió de dos aplicaciones de Google Play, ambas llamadas <i>Probability Distributions</i>, de las que se proporcionaron capturas de la tienda. El objetivo fue fusionar sus funciones en un solo programa y mejorarlas.')}
${h.table(['Aplicación', 'Características observadas en las capturas'], [
    ['<b>Probability Distributions</b><br><span class="pie-nota">Bognar Software · precio en la tienda: $43.00 · más de 100 descargas</span>',
      'Parámetros con botón ± para cambiar el signo; selector de desigualdad (por ejemplo P(X &lt; x) o P(X ≥ x)); resultado numérico con 6 decimales; gráfica con el área sombreada; barras para distribuciones discretas; media, varianza y desviación estándar; páginas de fórmulas y de ayuda.'],
    ['<b>Probability Distributions</b><br><span class="pie-nota">Madiyar Aitbayev · gratuita · 4.9 ★ (1 K opiniones)</span>',
      'Selector desplegable de distribución; cola inferior (Lower Tail), superior y central (Middle); puntos rojos sobre el eje que marcan los límites del intervalo; resultado del tipo P(a ≤ X ≤ b); página de notación y fórmulas (función de densidad, media y varianza).'],
  ], { widths: ['30%', '70%'] })}
${h.nota('Las características se describen a partir de las capturas de pantalla proporcionadas; no se analizó el código ni el funcionamiento interno de esas aplicaciones.', { tipo: 'info' })}

${h.sub('Requerimientos funcionales')}
${h.table(['Clave', 'Requerimiento', 'Cómo se cumple'], [
    ['RF-01', 'Seleccionar la distribución a estudiar.', `Selector con buscador y ${D.list.length} distribuciones con miniatura de su forma.`],
    ['RF-02', 'Capturar y validar los parámetros.', 'Campos que aceptan expresiones, deslizadores, botón ± y mensajes de error.'],
    ['RF-03', 'Calcular P(X ≤ x), P(X ≥ x), P(a ≤ X ≤ b) y dos colas.', 'Cuatro modos de cálculo con resultado, complemento y porcentaje.'],
    ['RF-04', 'Distinguir &lt; y ≤ en distribuciones discretas.', 'Selectores de desigualdad en cada extremo.'],
    ['RF-05', 'Calcular percentiles y valores críticos (cálculo inverso).', 'Modo inverso: cola izquierda, derecha, intervalo central y dos colas.'],
    ['RF-06', 'Graficar la distribución con el área de probabilidad.', 'Gráfica en canvas con sombreado exacto, vista de densidad y acumulada.'],
    ['RF-07', 'Mover los límites directamente sobre la gráfica.', 'Marcadores rojos que se arrastran con el ratón o el dedo.'],
    ['RF-08', 'Mostrar el valor de la probabilidad sobre la gráfica.', 'Etiqueta con el valor de cada área sombreada.'],
    ['RF-09', 'Mostrar el procedimiento con las fórmulas utilizadas.', 'Tarjeta “Procedimiento” con pasos numerados y sustituciones.'],
    ['RF-10', 'Mostrar las medidas de la distribución.', 'Media, varianza, desviación, mediana, moda, asimetría, curtosis y soporte.'],
    ['RF-11', 'Consultar las fórmulas de cada distribución.', 'Pestaña “Fórmulas” con notación LaTeX, descripción y usos.'],
    ['RF-12', 'Generar tablas de probabilidad.', 'Pestaña “Tabla” con rango configurable, copia a Excel y CSV.'],
    ['RF-13', 'Compartir y exportar resultados.', 'Copiar resultado, descargar la gráfica en PNG y copiar un enlace con la configuración.'],
  ], { widths: ['10%', '40%', '50%'], cls: 'compacta' })}

${h.sub('Requerimientos no funcionales')}
${h.table(['Clave', 'Requerimiento', 'Resultado'], [
    ['RNF-01', 'Precisión numérica.', `Error relativo máximo de ${worst} frente a referencias de 50 dígitos.`],
    ['RNF-02', 'Interfaz atractiva y adaptable.', 'Diseño de tarjetas, tema claro y oscuro, versión móvil con barra de pestañas inferior.'],
    ['RNF-03', 'Respuesta inmediata.', 'Cálculo y redibujado en tiempo real mientras se arrastran los marcadores.'],
    ['RNF-04', 'Uso sin conexión e instalación en el celular.', 'Aplicación web progresiva con service worker y manifiesto.'],
    ['RNF-05', 'Sin servidor propio.', 'Sitio estático publicado en GitHub Pages.'],
    ['RNF-06', 'Idioma español.', 'Toda la interfaz, el procedimiento y los mensajes están en español.'],
  ], { widths: ['12%', '38%', '50%'], cls: 'compacta' })}

${h.sub('Segunda iteración: retroalimentación del usuario')}
${h.p('Después de publicar la primera versión, el usuario la probó con un ejercicio resuelto con calculadora científica y Minitab: X ~ N(200, 15), P(X ≥ 224) = 0.0548. A partir de ese ejemplo pidió dos mejoras, que se implementaron en la segunda versión:')}
${h.ol([
    '<b>Mostrar el valor de la probabilidad en la gráfica</b>, no solo el sombreado, como lo hace Minitab (requerimiento RF-08).',
    '<b>Mostrar el procedimiento de cada operación con las fórmulas utilizadas</b>: planteamiento con la integral, estandarización Z = (x − μ)/σ, búsqueda en la tabla normal y resultado (requerimiento RF-09).',
  ])}

${h.sub('Comparativa de funciones')}
${h.table(['Función', 'Referencia 1<br>(Bognar)', 'Referencia 2<br>(Aitbayev)', 'Este proyecto'], [
    ['Cola izquierda y derecha', '<span class="si">✓</span>', '<span class="si">✓</span>', '<span class="si">✓</span>'],
    ['Intervalo central P(a ≤ X ≤ b)', '<span class="no">—</span>', '<span class="si">✓</span>', '<span class="si">✓</span>'],
    ['Dos colas', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Cálculo inverso (percentiles y valores críticos)', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Marcadores sobre la gráfica', '<span class="no">—</span>', '<span class="si">✓</span>', '<span class="si">✓</span> arrastrables'],
    ['Valor de la probabilidad sobre la gráfica', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Media, varianza y desviación estándar', '<span class="si">✓</span>', '<span class="no">—</span>', '<span class="si">✓</span> y 5 medidas más'],
    ['Página de fórmulas', '<span class="si">✓</span>', '<span class="si">✓</span>', '<span class="si">✓</span>'],
    ['Procedimiento paso a paso', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Gráfica de la distribución acumulada', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Tabla de probabilidades exportable', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Tema oscuro', '<span class="no">—</span>', '<span class="no">—</span>', '<span class="si">✓</span>'],
    ['Plataformas', 'Android', 'Android', 'Cualquier navegador; instalable (PWA)'],
    ['Costo', '$43.00', 'Gratuita', 'Gratuita'],
  ], { widths: ['40%', '17%', '17%', '26%'], cls: 'compacta' })}
${h.p('<span class="pie-nota">✓ = disponible; — = no se observa en las capturas proporcionadas.</span>')}
`;

  /* ---------------------------------------------------------------- */
  const cap3 = `
${h.sec('Tecnologías utilizadas')}
${h.sub('Tecnologías de la aplicación')}
${h.table(['Tecnología', 'Versión', 'Uso en el proyecto'], [
    ['<b>HTML5</b>', '—', 'Estructura de la interfaz; elementos <code>&lt;canvas&gt;</code> para la gráfica y <code>&lt;dialog&gt;</code> para el selector y la ayuda.'],
    ['<b>CSS3</b>', '—', 'Diseño con variables (tokens de color), Grid y Flexbox, consultas de medios para móvil, tema claro/oscuro con <code>prefers-color-scheme</code>, <code>color-mix()</code> y desenfoque de fondo.'],
    ['<b>JavaScript</b> (ES2020+)', '—', 'Toda la lógica: funciones especiales, distribuciones, gráfica, procedimiento e interfaz. Sin frameworks ni paso de compilación.'],
    ['<b>Canvas 2D API</b>', '—', 'Dibujo de la gráfica de alta resolución (curvas, barras, sombreado, etiquetas y marcadores arrastrables).'],
    ['<b>KaTeX</b>', '0.16.11', 'Renderizado de fórmulas escritas en LaTeX (procedimiento, pestaña Fórmulas). Incluido en el proyecto para funcionar sin conexión.'],
    ['<b>Service Worker</b> y <b>Web App Manifest</b>', '—', 'Aplicación web progresiva: instalación en el celular y uso sin conexión (caché de archivos).'],
    ['<b>Web Storage</b> (localStorage)', '—', 'Guarda la última configuración y el tema elegido.'],
    ['<b>Clipboard API</b>, <b>Blob</b>', '—', 'Copiar resultados y tablas; descargar la tabla en CSV y la gráfica en PNG.'],
  ], { widths: ['24%', '11%', '65%'], cls: 'compacta' })}

${h.sub('Herramientas de desarrollo, pruebas y publicación')}
${h.table(['Herramienta', 'Versión', 'Uso'], [
    ['<b>Node.js</b>', entorno.node || process.version, 'Servidor local (<code>server.js</code>), ejecución de las pruebas automáticas y generación de esta documentación.'],
    ['<b>Python</b> + <b>mpmath</b>', '3.12 + 1.4.1', 'Cálculo de valores de referencia con 50 dígitos de precisión para validar las fórmulas.'],
    ['<b>Git</b>, <b>GitHub</b> y <b>GitHub CLI</b>', '2.56 / — / 2.105', 'Control de versiones, repositorio público y creación del repositorio desde la terminal.'],
    ['<b>GitHub Pages</b>', '—', 'Publicación gratuita de la aplicación como sitio estático con HTTPS.'],
    ['<b>Microsoft Edge</b> (Chromium)', entorno.browser || '158', 'Verificación visual en escritorio y móvil, capturas de pantalla y generación de este PDF.'],
    ['<b>Claude Code</b> (Anthropic)', '—', 'Asistente de programación con inteligencia artificial con el que se escribieron el código, las pruebas y esta documentación, a partir de los requerimientos y la retroalimentación del autor.'],
  ], { widths: ['26%', '15%', '59%'], cls: 'compacta' })}

${h.sub('Justificación de la elección')}
${h.ul([
    '<b>Aplicación web en lugar de app nativa.</b> Un solo código funciona en Android, iOS, Windows, macOS y Linux; se instala como app gracias a la PWA y se publica gratis con HTTPS.',
    `<b>JavaScript sin frameworks.</b> La aplicación ocupa unos ${Math.round(d.tamano.app)} KB (más ${Math.round(d.tamano.katex)} KB de KaTeX), no requiere compilación y el código matemático se puede probar directamente con Node.js.`,
    '<b>Canvas 2D en lugar de una librería de gráficas.</b> Permite controlar la precisión (muestreo por píxel y puntos críticos), dibujar el sombreado exacto, las etiquetas y los marcadores, y responder al arrastre en tiempo real.',
    '<b>Funciones especiales propias.</b> El navegador no incluye Φ(x), Γ(x) ni las funciones gamma y beta incompletas. Se implementaron algoritmos publicados (Cody, Lanczos, Lentz, Loader, Brent), los mismos que usan programas como R, con precisión comparable.',
    '<b>KaTeX.</b> Muestra fórmulas con calidad tipográfica y es lo bastante rápido para actualizar el procedimiento mientras se arrastra un marcador.',
    '<b>Python + mpmath solo para pruebas.</b> La aritmética de precisión arbitraria da valores “exactos” contra los cuales comparar; no forma parte de la aplicación.',
  ])}
`;

  /* ---------------------------------------------------------------- */
  const fases = [
    ['Análisis de las aplicaciones de referencia', 'Se estudiaron las capturas de ambas apps, se listaron sus funciones y se definieron los requerimientos (capítulo 2).', 'Lista de requerimientos'],
    ['Diseño de la arquitectura', 'Se eligió una aplicación web sin frameworks dividida en módulos: núcleo numérico, catálogo de distribuciones, gráfica, procedimiento e interfaz.', 'Estructura de archivos y contratos entre módulos'],
    ['Núcleo numérico', 'Implementación de las funciones especiales (gamma, normal, gamma y beta incompletas, Loader, Brent).', '<code>js/special.js</code>'],
    ['Catálogo de distribuciones', `Definición de las ${D.list.length} distribuciones: parámetros, validación, densidad, F(x), S(x), cuantiles, medidas y fórmulas LaTeX.`, '<code>js/distributions.js</code>'],
    ['Pruebas de precisión', 'Generación de valores de referencia de 50 dígitos con mpmath y prueba automática de cada función, cuantil y suma de probabilidades.', '<code>tests/accuracy.test.js</code>'],
    ['Gráfica interactiva', 'Dibujo en canvas de alta resolución, sombreado, marcadores arrastrables, tooltip y vista acumulada.', '<code>js/chart.js</code>'],
    ['Interfaz y lógica', 'Maquetación, estilos, selector, parámetros, modos de cálculo, resultados, fórmulas, tabla, tema y persistencia.', '<code>index.html</code>, <code>css/styles.css</code>, <code>js/app.js</code>'],
    ['Verificación en navegador y corrección de errores', 'Se recorrieron las 22 distribuciones en todos los modos en escritorio y móvil; se corrigieron los errores encontrados (sección 4.4).', 'Versión estable'],
    ['Publicación', 'Repositorio en GitHub, GitHub Pages y modo sin conexión (PWA).', 'Sitio publicado'],
    ['Segunda iteración', 'Etiqueta con el valor de la probabilidad sobre la gráfica y generador del procedimiento paso a paso, con su propia prueba automática.', '<code>js/procedure.js</code>, <code>tests/procedure.test.js</code>'],
    ['Documentación', 'Capturas automáticas de la aplicación y generación de este documento.', '<code>docs/</code>'],
  ];
  const cap4 = `
${h.sec('Metodología y proceso de elaboración')}
${h.sub('Enfoque de desarrollo')}
${h.p('El proyecto se desarrolló de forma <b>iterativa e incremental</b>: cada componente se construyó y verificó antes de pasar al siguiente. Las funciones numéricas se validaron contra valores de referencia de alta precisión antes de construir la interfaz, y la interfaz se verificó en un navegador real, en tamaño de escritorio y de celular, recorriendo todas las distribuciones y modos de cálculo.')}
${h.p('El desarrollo se realizó con el apoyo de <b>Claude Code</b>, un asistente de programación con inteligencia artificial de Anthropic. A partir de los requerimientos y de la retroalimentación del autor, el asistente escribió el código, ejecutó las pruebas y revisó la aplicación en el navegador; los resultados se verificaron con pruebas automáticas y revisión visual.')}

${h.sub('Fases del desarrollo')}
<ol class="fases">${fases.map(([t, desc, art]) => `<li><b>${t}</b>${desc}<div class="art">Producto: ${art}</div></li>`).join('')}</ol>

${h.sub('Historial de versiones')}
${h.p('El historial se registró con Git. Cada versión publicada corresponde a un commit en la rama <code>main</code> del repositorio:')}
${h.table(['Commit', 'Fecha', 'Descripción'], d.git.map((c) => [`<span class="mono">${c.hash}</span>`, c.fecha, h.esc(c.msg)]), { widths: ['13%', '22%', '65%'] })}
${h.p('Durante la elaboración de esta documentación se encontró y corrigió un error adicional en el procedimiento de las distribuciones con soporte infinito (última fila de la tabla de la sección 4.4); las capturas de este documento ya incluyen esa corrección.')}

${h.sub('Problemas encontrados y soluciones')}
${h.p('Durante la verificación aparecieron varios problemas. La tabla resume cada uno, su causa y la solución aplicada:')}
${h.table(['Problema', 'Causa', 'Solución'], [
    ['Los marcadores no se podían arrastrar con el ratón.', 'El aviso de error de la gráfica tenía <code>display: grid</code>, que anulaba el atributo <code>hidden</code>: una capa invisible tapaba el canvas.', 'Regla global <code>[hidden] { display: none !important }</code>.'],
    ['En el celular la barra de pestañas aparecía arriba.', '<code>backdrop-filter</code> en la cabecera crea un nuevo bloque contenedor para los elementos <code>position: fixed</code>.', 'Quitar el desenfoque de la cabecera en pantallas angostas.'],
    ['Al pasar a “Intervalo” podía quedar x₁ &gt; x₂.', 'Se heredaban los valores del modo anterior.', 'Reasignar valores por defecto si el intervalo queda invertido.'],
    ['Banda incorrecta en la vista acumulada con intervalos vacíos.', 'Se dibujaba un rectángulo de altura negativa.', 'No dibujar regiones vacías.'],
    ['Probabilidades de cola diminutas se volvían 0.', 'Calcular 1 − F(x) pierde todas las cifras cuando F(x) ≈ 1.', 'Calcular la cola S(x) directamente con su propia fórmula (sección 6.5).'],
    ['Fórmulas con error de sintaxis LaTeX (detectado por las pruebas).', 'Un número en notación científica usado como base de una potencia: 4.47×10⁻⁵ʲ.', 'Paréntesis automáticos para bases negativas o en notación científica.'],
    ['La etiqueta de probabilidad tapaba barras discretas.', 'El criterio para colocarla “dentro” del área era el mismo que en las continuas.', 'Criterio más estricto en discretas; si no cabe, se coloca encima con una línea guía.'],
    ['El resaltado de valores clave no se veía.', 'KaTeX dibuja <code>\\boxed</code> con la clase <code>fbox</code>, no <code>boxed</code>.', 'Estilo sobre <code>.fbox</code> con fondo verde detrás del número.'],
    ['En Poisson, P(X ≥ k) no se explicaba con el complemento, sino con una suma infinita resumida (encontrado al preparar esta documentación).', 'Con soporte infinito, el conteo de valores fuera del intervalo hacía ∞ − ∞ = NaN, y la comparación con el límite de 8 términos siempre fallaba.', 'Contar como 0 los valores fuera del intervalo cuando este llega al extremo del soporte; se agregó una prueba de regresión.'],
  ], { widths: ['30%', '38%', '32%'], cls: 'compacta' })}
`;

  /* ---------------------------------------------------------------- */
  // Diagrama de arquitectura (SVG)
  const caja = (x, y, w, hh, t, s, fill, stroke) => `
    <rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
    <text x="${x + w / 2}" y="${y + (s ? hh / 2 - 4 : hh / 2 + 4)}" text-anchor="middle" font-family="Segoe UI" font-size="12.5" font-weight="700" fill="#1e1b4b">${t}</text>
    ${s ? `<text x="${x + w / 2}" y="${y + hh / 2 + 13}" text-anchor="middle" font-family="Segoe UI" font-size="10" fill="#475569">${s}</text>` : ''}`;
  const flecha = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#6366f1" stroke-width="1.6" marker-end="url(#pf)"/>`;
  const diagrama = `<div class="diagrama"><svg viewBox="0 0 720 430" xmlns="http://www.w3.org/2000/svg">
    <defs><marker id="pf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#6366f1"/></marker></defs>
    <text x="8" y="16" font-family="Segoe UI" font-size="10" font-weight="700" fill="#94a3b8" letter-spacing="1.5">PRESENTACIÓN</text>
    ${caja(8, 24, 470, 50, 'Interfaz', 'index.html · css/styles.css · diálogos · tema claro/oscuro', '#eef2ff', '#a5b4fc')}
    ${caja(492, 24, 220, 50, 'KaTeX 0.16.11', 'renderizado de fórmulas LaTeX', '#f5f3ff', '#c4b5fd')}
    <text x="8" y="104" font-family="Segoe UI" font-size="10" font-weight="700" fill="#94a3b8" letter-spacing="1.5">CONTROL</text>
    ${caja(8, 112, 470, 52, 'js/app.js — controlador', 'estado · eventos · resultado · fórmulas · tabla · persistencia', '#e0e7ff', '#818cf8')}
    ${caja(492, 112, 220, 52, 'Plataforma', 'sw.js · manifest · localStorage · #enlace', '#ecfeff', '#67e8f9')}
    <text x="8" y="194" font-family="Segoe UI" font-size="10" font-weight="700" fill="#94a3b8" letter-spacing="1.5">COMPONENTES</text>
    ${caja(8, 202, 225, 52, 'js/chart.js', 'gráfica interactiva (Canvas 2D)', '#f0f9ff', '#7dd3fc')}
    ${caja(253, 202, 225, 52, 'js/procedure.js', 'procedimiento paso a paso', '#f0f9ff', '#7dd3fc')}
    ${caja(492, 202, 220, 52, 'js/format.js', 'formato de números y LaTeX', '#f8fafc', '#cbd5e1')}
    <text x="8" y="284" font-family="Segoe UI" font-size="10" font-weight="700" fill="#94a3b8" letter-spacing="1.5">DOMINIO</text>
    ${caja(8, 292, 470, 52, 'js/distributions.js', `${D.list.length} distribuciones · F(x), S(x), cuantiles, medidas, fórmulas`, '#ecfdf5', '#6ee7b7')}
    <text x="8" y="374" font-family="Segoe UI" font-size="10" font-weight="700" fill="#94a3b8" letter-spacing="1.5">NÚCLEO NUMÉRICO</text>
    ${caja(8, 382, 470, 44, 'js/special.js', 'Γ(x) · Φ(x) · Φ⁻¹(p) · P(a, x) · Iₓ(a, b) · Loader · Brent', '#fefce8', '#fde047')}
    ${flecha(243, 74, 243, 110)}
    ${flecha(478, 138, 490, 138)}
    ${flecha(120, 164, 120, 200)}
    ${flecha(365, 164, 365, 200)}
    ${flecha(470, 164, 560, 200)}
    ${flecha(120, 254, 120, 290)}
    ${flecha(365, 254, 365, 290)}
    ${flecha(478, 64, 492, 64)}
    ${flecha(243, 344, 243, 380)}
    <path d="M478 150 C 500 230, 495 300, 480 318" fill="none" stroke="#6366f1" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#pf)"/>
  </svg></div>`;

  const arbol = `<div class="arbol">Probability Distributions/
├── index.html              <span class="c">interfaz</span>
├── css/styles.css          <span class="c">estilos</span>
├── js/
│   ├── special.js          <span class="c">funciones especiales</span>
│   ├── distributions.js    <span class="c">catálogo de distribuciones</span>
│   ├── format.js           <span class="c">formato de números</span>
│   ├── chart.js            <span class="c">gráfica interactiva</span>
│   ├── procedure.js        <span class="c">procedimiento paso a paso</span>
│   └── app.js              <span class="c">controlador de la interfaz</span>
├── vendor/katex/           <span class="c">KaTeX 0.16.11 (fórmulas)</span>
├── icons/icon.svg          <span class="c">ícono de la aplicación</span>
├── manifest.webmanifest    <span class="c">manifiesto PWA</span>
├── sw.js                   <span class="c">service worker (sin conexión)</span>
├── server.js               <span class="c">servidor local</span>
├── instalar-y-ejecutar.ps1 <span class="c">instalación y arranque en Windows</span>
├── Ejecutar.cmd            <span class="c">lanzador de doble clic</span>
├── tests/                  <span class="c">pruebas automáticas y referencias</span>
├── docs/                   <span class="c">esta documentación y su generador</span>
├── package.json
└── README.md</div>`;

  const cap5 = `
${h.sec('Arquitectura del software')}
${h.sub('Visión general')}
${h.p('La aplicación es un sitio estático: no tiene servidor de aplicación ni base de datos. Todo se ejecuta en el navegador. El código está organizado en capas, de modo que cada módulo depende solo de los de abajo; así el núcleo matemático puede probarse por separado con Node.js, sin interfaz.')}
${diagrama}
${h.p('<span class="pie-nota">Figura de arquitectura: las flechas indican qué módulo usa a cuál. <code>format.js</code> lo usan todos los componentes; la línea discontinua indica que <code>app.js</code> también llama directamente al catálogo de distribuciones.</span>')}

${h.sub('Estructura de archivos')}
${arbol}
${h.table(['Archivo', 'Líneas', 'Tamaño', 'Contenido'], d.archivos.map((a) => [`<code>${a.f}</code>`, `<span class="r">${a.lineas.toLocaleString('es-MX')}</span>`, `${a.kb.toFixed(1)} KB`, a.desc]), { widths: ['27%', '9%', '10%', '54%'], cls: 'compacta' })}
${h.p(`En total, la aplicación tiene ${totalLineas.toLocaleString('es-MX')} líneas de código (sin contar las pruebas ni KaTeX).`)}

${h.sub('Flujo de un cálculo')}
${h.p('Cada vez que el usuario cambia un dato, la aplicación recorre el mismo ciclo, que tarda unos milisegundos y por eso permite actualizar todo mientras se arrastra un marcador:')}
${h.ol([
    'El usuario cambia un parámetro, un valor de x o arrastra un marcador de la gráfica.',
    'El campo evalúa la expresión escrita (<code>parseNum</code>: admite <code>1/6</code>, <code>sqrt(2)</code>, <code>5%</code>…) y actualiza el <b>estado</b>.',
    '<code>recompute()</code> llama a <code>compute()</code>, que valida los parámetros (<code>validate</code>) y calcula la probabilidad con <code>probOp</code> o <code>probBetween</code> (o <code>inverseValues</code> en el modo inverso).',
    'Se determinan las regiones sombreadas, la probabilidad de cada una (<code>regionProb</code>) y la posición de los marcadores.',
    'La gráfica recibe el nuevo estado (<code>chart.setState</code>) y se redibuja en el siguiente cuadro de animación.',
    'Se generan el procedimiento (<code>PD.procedure.build</code>) y las medidas (<code>stats</code>), y KaTeX convierte las fórmulas a HTML.',
    'El estado se guarda en <code>localStorage</code> para conservarlo al volver a abrir la aplicación.',
  ])}

${h.sub('Modelo de una distribución')}
${h.p('Cada distribución es un objeto con la misma interfaz, lo que permite que la gráfica, el procedimiento y la interfaz funcionen con cualquiera de ellas sin código especial:')}
${h.table(['Campo', 'Descripción'], [
    ['<code>id</code>, <code>name</code>, <code>type</code>', 'Identificador, nombre en español y tipo (<code>continuous</code> o <code>discrete</code>).'],
    ['<code>params</code>', 'Lista de parámetros: clave, símbolo, valor por defecto, límites, si es entero y rango del deslizador.'],
    ['<code>validate(p)</code>', 'Restricciones entre parámetros (por ejemplo a &lt; b, K ≤ N).'],
    ['<code>support(p)</code>', 'Soporte [mínimo, máximo] de X (puede ser infinito).'],
    ['<code>pdf(x, p)</code> / <code>pmf(k, p)</code>', 'Función de densidad (continuas) o de masa de probabilidad (discretas).'],
    ['<code>cdf(x, p)</code>, <code>sf(x, p)</code>', 'F(x) = P(X ≤ x) y S(x) = P(X &gt; x), cada una con su propia fórmula para conservar precisión.'],
    ['<code>quantile(q, p)</code>, <code>isf(q, p)</code>', 'Inversas de F y de S (opcionales; si faltan se calculan numéricamente).'],
    ['<code>mean</code>, <code>variance</code>, <code>skewness</code>, <code>kurtosis</code>, <code>median</code>, <code>mode</code>', 'Medidas de la distribución con fórmula cerrada.'],
    ['<code>tex</code>, <code>description</code>, <code>uses</code>', 'Fórmulas LaTeX, descripción y usos para la pestaña Fórmulas.'],
  ], { widths: ['38%', '62%'], cls: 'compacta' })}

${h.sub('Estado, persistencia y enlaces')}
${h.p('El estado de la aplicación es un objeto con la distribución elegida, los parámetros y valores de x de <i>cada</i> distribución (para recuperarlos al volver a ella), el modo de cálculo, las desigualdades, la configuración del cálculo inverso, el tipo de gráfica, los decimales y la pestaña activa. Se guarda en <code>localStorage</code> (claves <code>pd-state-v1</code> y <code>pd-theme</code>).')}
${h.p('El botón <b>Compartir</b> copia un enlace que lleva la configuración en el fragmento <code>#</code> de la dirección; al abrirlo, la aplicación la restaura:')}
${h.table(['Parámetro', 'Significado', 'Ejemplo'], [
    ['<code>d</code>', 'Distribución', '<code>d=normal</code>'],
    ['<code>mu</code>, <code>sigma</code>, <code>n</code>, <code>p</code>…', 'Parámetros de la distribución', '<code>mu=200&amp;sigma=15</code>'],
    ['<code>m</code>', 'Modo: <code>lower</code>, <code>upper</code>, <code>between</code>, <code>tails</code>, <code>inverse</code>', '<code>m=upper</code>'],
    ['<code>x1</code>, <code>x2</code>', 'Valores de x', '<code>x1=224</code>'],
    ['<code>o</code>', 'Las seis desigualdades elegidas', '<code>o=&lt;=,&gt;=,&lt;=,&lt;=,&lt;=,&gt;=</code>'],
    ['<code>it</code>, <code>p</code>', 'Tipo de cálculo inverso y probabilidad', '<code>it=left&amp;p=0.95</code>'],
    ['<code>v</code>', 'Vista acumulada', '<code>v=cdf</code>'],
  ], { widths: ['24%', '46%', '30%'], cls: 'compacta' })}

${h.sub('Funciones principales de cada módulo')}
${h.table(['Módulo', 'Función', 'Responsabilidad'], [
    ['special.js', '<code>lgamma</code>, <code>gamma</code>', 'Logaritmo de la función gamma (Lanczos) y tabla exacta de ln n!.'],
    ['', '<code>pnormBoth</code>, <code>qnorm</code>', 'Φ(x) y 1 − Φ(x) con el algoritmo de Cody; Φ⁻¹(p) con Acklam + Halley.'],
    ['', '<code>gammaIncBoth</code>, <code>betaIncBoth</code>', 'Funciones gamma y beta incompletas regularizadas (y sus complementos).'],
    ['', '<code>dbinomRaw</code>, <code>dpoisRaw</code>', 'Probabilidades binomial y de Poisson sin pérdida de precisión (Loader).'],
    ['', '<code>brent</code>', 'Búsqueda de raíces para los cuantiles.'],
    ['distributions.js', '<code>probOp</code>, <code>probBetween</code>', 'P(X op x) e intervalos con &lt; o ≤, eligiendo F o S según la precisión.'],
    ['', '<code>quantile</code>, <code>isf</code>, <code>inverseValues</code>', 'Cuantiles continuos y discretos y valores del cálculo inverso.'],
    ['', '<code>stats</code>, <code>plotRange</code>', 'Medidas de la distribución y rango automático de la gráfica.'],
    ['chart.js', '<code>compute</code>, <code>draw</code>', 'Muestreo de la curva o barras, escalas y dibujo completo.'],
    ['', '<code>drawRegionLabels</code>', 'Coloca el valor de la probabilidad sobre cada área sombreada.'],
    ['', '<code>onDown</code>, <code>onMove</code>, <code>toPNG</code>', 'Arrastre de marcadores, tooltip y exportación a imagen.'],
    ['procedure.js', '<code>build</code>', 'Genera los pasos del procedimiento según la distribución y el modo.'],
    ['', '<code>zSteps</code>, <code>cdfSteps</code>, <code>sumInterval</code>', 'Estandarización, fórmula de F(x) y sumas término a término.'],
    ['app.js', '<code>compute</code>, <code>recompute</code>', 'Calcula el resultado y actualiza la pantalla completa.'],
    ['', '<code>renderProcedure</code>, <code>renderFormulas</code>, <code>renderTable</code>', 'Pinta el procedimiento, la pestaña Fórmulas y la tabla.'],
    ['', '<code>parseNum</code>, <code>numField</code>', 'Evaluación segura de expresiones y campos numéricos con ±.'],
    ['format.js', '<code>num</code>, <code>prob</code>, <code>texNum</code>', 'Formato de números (notación científica con ×10ⁿ) para pantalla y LaTeX.'],
  ], { widths: ['17%', '35%', '48%'], cls: 'compacta' })}
`;

  /* ---------------------------------------------------------------- */
  const cap6 = `
${h.sec('Fundamentos matemáticos y algoritmos')}
${h.sub('Conceptos básicos')}
${h.p(`Para una variable aleatoria continua X con función de densidad ${M`f(x)`}, la probabilidad de un intervalo es el área bajo la curva; para una discreta, la suma de la función de masa ${M`P(X=k)`}:`)}
${MD`P(a \le X \le b) = \int_a^b f(x)\,dx \qquad\qquad P(a \le X \le b) = \sum_{k=a}^{b} P(X = k)`}
${h.p(`La aplicación trabaja con cuatro funciones de cada distribución: la distribución acumulada ${M`F(x) = P(X \le x)`}, la de supervivencia o cola derecha ${M`S(x) = P(X > x) = 1 - F(x)`}, el cuantil ${M`Q(p) = \min\{x : F(x) \ge p\}`} y el cuantil de cola derecha (inversa de ${M`S`}).`)}

${h.sub('Probabilidad de cada tipo de cálculo')}
${h.table(['Tipo', 'Continuas', 'Discretas (k entero)'], [
    ['Cola izquierda', M`P(X \le x) = F(x)`, M`P(X \le x) = F(\lfloor x \rfloor),\; P(X < x) = F(\lceil x \rceil - 1)`],
    ['Cola derecha', M`P(X \ge x) = S(x)`, M`P(X \ge x) = S(\lceil x\rceil - 1),\; P(X > x) = S(\lfloor x \rfloor)`],
    ['Intervalo', M`F(b) - F(a)\ \text{ó}\ S(a) - S(b)`, M`F(b) - F(a - 1)\ \text{(con ≤ en ambos)}`],
    ['Dos colas', M`F(a) + S(b)`, M`F(a) + S(b - 1)\ \text{(con ≤ y ≥)}`],
    ['Inverso', M`x = Q(p)\ \text{o}\ x = S^{-1}(p)`, M`\min\{k : F(k) \ge p\}`],
  ], { widths: ['16%', '38%', '46%'] })}
${h.p(`En las continuas ${M`P(X = x) = 0`}, por lo que &lt; y ≤ dan el mismo resultado; en las discretas no, y la aplicación ajusta los límites a enteros como muestra la tabla. En el intervalo se usa ${M`F(b)-F(a)`} si ${M`F(a) \le 0.5`} y ${M`S(a)-S(b)`} en caso contrario, para restar siempre los números más pequeños posibles.`)}

${h.sub('Funciones especiales y algoritmos numéricos')}
${h.p('JavaScript solo trae funciones elementales (exponencial, logaritmo, potencias). Las funciones especiales que necesitan las distribuciones se implementaron en <code>js/special.js</code> con algoritmos publicados:')}
${h.h3('Función gamma: aproximación de Lanczos')}
${MD`\Gamma(z+1) = \sqrt{2\pi}\,\left(z + g + \tfrac{1}{2}\right)^{z+\frac{1}{2}} e^{-\left(z+g+\frac{1}{2}\right)} \left[c_0 + \sum_{k=1}^{8} \frac{c_k}{z+k}\right], \qquad g = 7`}
${h.p(`Se trabaja con ${M`\ln\Gamma`} para evitar desbordamientos, se usa la reflexión ${M`\Gamma(x)\Gamma(1-x) = \pi/\sin(\pi x)`} para ${M`x < 0.5`} y una tabla exacta de ${M`\ln n!`} hasta ${M`n = 256`}.`)}
${h.h3('Distribución normal: algoritmo de Cody')}
${h.p(`${M`\Phi(x)`} se evalúa con las aproximaciones racionales de Cody (1969) en tres tramos: ${M`|x| \le 0.674`}, ${M`0.674 < |x| \le \sqrt{32}`} y ${M`|x| > \sqrt{32}`}. Devuelve a la vez ${M`\Phi(x)`} y ${M`1-\Phi(x)`}, cada uno con precisión relativa completa. Para no perder cifras en ${M`e^{-x^2/2}`} se separa ${M`x^2 = x_s^2 + (x-x_s)(x+x_s)`} con ${M`x_s = \lfloor 16x \rfloor / 16`}.`)}
${h.h3('Cuantil normal: Acklam con refinamiento de Halley')}
${h.p(`La aproximación racional de Acklam da ${M`\Phi^{-1}(p)`} con error relativo menor que ${M`1.15\times10^{-9}`}; dos iteraciones del método de Halley la llevan a precisión de máquina:`)}
${MD`u = \left[\Phi(x_n) - p\right]\sqrt{2\pi}\,e^{x_n^2/2}, \qquad x_{n+1} = x_n - \frac{u}{1 + x_n u / 2}`}
${h.h3('Funciones gamma incompletas regularizadas')}
${h.p(`${M`P(a,x) = \gamma(a,x)/\Gamma(a)`} se calcula con su serie cuando ${M`x < a + 1`}, y ${M`Q(a,x) = 1 - P(a,x)`} con una fracción continua evaluada por el método de Lentz cuando ${M`x \ge a + 1`}. Así siempre se obtiene directamente la cola más pequeña:`)}
${MD`P(a,x) = \frac{x^a e^{-x}}{\Gamma(a)} \sum_{n=0}^{\infty} \frac{x^n}{a(a+1)\cdots(a+n)} \qquad Q(a,x) = \frac{x^a e^{-x}}{\Gamma(a)}\cdot\cfrac{1}{x+1-a-\cfrac{1\cdot(1-a)}{x+3-a-\cfrac{2\cdot(2-a)}{x+5-a-\cdots}}}`}
${h.h3('Función beta incompleta regularizada')}
${MD`I_x(a,b) = \frac{x^a(1-x)^b}{a\,B(a,b)} \cdot \cfrac{1}{1+\cfrac{d_1}{1+\cfrac{d_2}{1+\cdots}}}, \quad d_{2m+1} = -\frac{(a+m)(a+b+m)\,x}{(a+2m)(a+2m+1)},\quad d_{2m} = \frac{m(b-m)\,x}{(a+2m-1)(a+2m)}`}
${h.p(`La fracción continua converge rápido si ${M`x < (a+1)/(a+b+2)`}; en otro caso se usa la simetría ${M`I_x(a,b) = 1 - I_{1-x}(b,a)`}. Para parámetros grandes, el factor inicial se calcula con el método de Loader.`)}
${h.h3('Probabilidades binomial y de Poisson: método de Loader')}
${h.p(`Calcular ${M`\binom{n}{k}p^k(1-p)^{n-k}`} con factoriales desborda o pierde precisión para n grande. El método de punto de silla de Loader (2000), el mismo que usa R, lo evita:`)}
${MD`P(X=k) = \sqrt{\frac{n}{2\pi k(n-k)}}\;\exp\!\big[\delta(n) - \delta(k) - \delta(n-k) - D(k, np) - D(n-k, nq)\big]`}
${h.p(`donde ${M`\delta(n) = \ln n! - \ln\!\big(\sqrt{2\pi n}\,(n/e)^n\big)`} es el error de la fórmula de Stirling y ${M`D(x,\mu) = x\ln(x/\mu) + \mu - x`} se evalúa con una serie cuando ${M`x \approx \mu`}. Para Poisson: ${M`P(X=k) = e^{-\delta(k) - D(k,\lambda)}/\sqrt{2\pi k}`}.`)}
${h.h3('Cuantiles: método de Brent y bisección entera')}
${h.p(`Cuando una distribución no tiene inversa en forma cerrada, el cuantil se obtiene resolviendo ${M`F(x) - p = 0`}: se acota la raíz expandiendo un intervalo desde ${M`\mu \pm \sigma`} y se aplica el método de Brent (bisección, secante e interpolación cuadrática inversa) hasta precisión de máquina. En las discretas se busca el menor k con ${M`F(k) \ge p`} por bisección sobre los enteros.`)}

${h.sub('Relación de cada distribución con las funciones especiales')}
${h.table(['Distribución', 'Cálculo de F(x)'], [
    ['Normal, lognormal', M`\Phi\!\left(\tfrac{x-\mu}{\sigma}\right),\ \Phi\!\left(\tfrac{\ln x-\mu}{\sigma}\right)`],
    ['t de Student', M`1 - \tfrac{1}{2} I_{\nu/(\nu+x^2)}\!\left(\tfrac{\nu}{2}, \tfrac{1}{2}\right)\ (x \ge 0)`],
    ['Chi-cuadrado, gamma', M`P\!\left(\tfrac{k}{2}, \tfrac{x}{2}\right),\ P\!\left(k, \tfrac{x}{\theta}\right)`],
    ['F de Fisher, beta', M`I_{d_1x/(d_1x+d_2)}\!\left(\tfrac{d_1}{2}, \tfrac{d_2}{2}\right),\ I_x(\alpha, \beta)`],
    ['Binomial, binomial negativa', M`I_{1-p}(n-k,\, k+1),\ I_p(r,\, k+1)`],
    ['Poisson', M`Q(k+1, \lambda)`],
    ['Hipergeométrica', 'Suma de P(X = k) con la recurrencia de cocientes, desde el extremo más corto.'],
    ['Exponencial, uniforme, Weibull, Cauchy, logística, Laplace, Pareto, triangular, geométrica, uniforme discreta, Bernoulli', 'Fórmula cerrada (sin funciones especiales).'],
  ], { widths: ['40%', '60%'] })}

${h.sub('Precisión en las colas')}
${h.p(`Restar de 1 pierde cifras cuando el resultado es pequeño. Por ejemplo, ${M`P(Z > 9)`} vale ${M`${PD.fmt.texNum(pZ9)}`}, pero en doble precisión ${M`\Phi(9)`} se redondea a 1 y ${M`1-\Phi(9) = 0`}. Por eso cada distribución define <code>sf(x)</code> con su propia fórmula (la cola directa de Cody, ${M`Q(a,x)`}, el complemento de ${M`I_x`}, ${M`e^{-\lambda x}`}…) y la aplicación usa F o S según cuál sea menor. Con esto las probabilidades de cola son exactas incluso en valores del orden de ${M`10^{-300}`}.`)}

${h.sub('Algoritmo de la gráfica')}
${h.ul([
    `<b>Muestreo.</b> La curva se evalúa en ${M`\max(300,\ 2\times\text{ancho en píxeles})`} puntos, más los puntos críticos (extremos del soporte y moda), para no perder picos ni discontinuidades.`,
    '<b>Escala vertical robusta.</b> Si la densidad es infinita en un extremo (por ejemplo χ² con 1 grado de libertad), la escala se fija con el percentil 97 de los valores muestreados para que la gráfica siga siendo legible.',
    '<b>Rango automático.</b> El eje x cubre del cuantil 0.0005 al 0.9995 (o todo el soporte si es acotado o pequeño).',
    '<b>Discretas.</b> Barras al 74 % del ancho de cada entero; en la vista acumulada, función escalonada con puntos abiertos y cerrados.',
    '<b>Etiqueta de probabilidad.</b> Se coloca dentro del área si cabe; si no, encima de la curva desplazándose hacia la cola hasta encontrar un lugar libre, con una línea guía hacia el área.',
    '<b>Interacción.</b> Los marcadores se arrastran con eventos de puntero (ratón y táctil). En el celular un toque fuera de un marcador no lo mueve hasta soltar el dedo, para no interferir con el desplazamiento de la página.',
    '<b>Nitidez.</b> El canvas se dimensiona con <code>devicePixelRatio</code> (hasta 3×) para verse nítido en pantallas de alta densidad.',
  ])}

${h.sub('Generación del procedimiento')}
${h.p('El procedimiento es una lista de pasos <code>{ título, texto, fórmulas, nota, tabla }</code> que <code>js/procedure.js</code> construye según la distribución y el tipo de cálculo. Las fórmulas se escriben en LaTeX con los valores sustituidos y KaTeX las muestra. Se usan cuatro estrategias:')}
${h.table(['Estrategia', 'Distribuciones', 'Pasos'], [
    ['Estandarización y tabla Z', 'Normal, lognormal', 'Integral planteada, Z = (x − μ)/σ con sustitución, Φ(z) de la tabla, complemento o diferencia.'],
    ['Fórmula cerrada de F(x)', 'Exponencial, uniforme, Weibull, Cauchy, logística, Laplace, Pareto, triangular, geométrica, uniforme discreta', 'F(x) general, sustitución numérica paso a paso, combinación.'],
    ['Función especial', 't, χ², F, gamma, beta', 'F(x) con la función gamma o beta incompleta y sus argumentos; para formas enteras, suma finita (Erlang) o binomial.'],
    ['Suma de términos', 'Binomial, Poisson, binomial negativa, hipergeométrica, Bernoulli', 'Hasta 8 términos explícitos; si hay más, complemento (si es más corto) o suma resumida con tabla de todos los términos.'],
  ], { widths: ['22%', '33%', '45%'], cls: 'compacta' })}
${h.p('Los valores finales del procedimiento se calculan con las mismas funciones que el resultado principal, por lo que siempre coinciden. Esto se comprueba automáticamente (capítulo 9).')}
`;

  return [portada, indice, cap1, cap2, cap3, cap4, cap5, cap6].join('\n');
}
