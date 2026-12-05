/*
 * Parte 3: validación (9), instalación y despliegue (10), limitaciones (11),
 * conclusiones (12), referencias y anexos.
 */
export default function parte3({ h, d, PD }) {
  const { M } = h;
  const D = PD.dist;
  const acc = d.pruebas.acc, pr = d.pruebas.proc;
  const n10 = (v) => h.num(v, 10);
  const relTxt = (v) => (v === 0 ? '0' : h.num(v, 2));

  const refApps = [
    ['N(100, 16): P(X &lt; 110)', 'Referencia 1', '0.734014', D.probOp(D.byId.normal, { mu: 100, sigma: 16 }, '<', 110), 6],
    ['Bin(100, 0.22): P(X ≥ 28)', 'Referencia 1', '0.094533', D.probOp(D.byId.binomial, { n: 100, p: 0.22 }, '>=', 28), 6],
    ['Bin(20, 0.5): P(X ≤ 11)', 'Referencia 2', '0.748', D.probOp(D.byId.binomial, { n: 20, p: 0.5 }, '<=', 11), 3],
    ['N(0, 1): P(−2 ≤ X ≤ 2)', 'Referencia 2', '0.954', D.probBetween(D.byId.normal, { mu: 0, sigma: 1 }, -2, 2), 3],
    ['N(200, 15): P(X ≥ 224)', 'Calculadora y Minitab del usuario', '0.0548', D.probOp(D.byId.normal, { mu: 200, sigma: 15 }, '>=', 224), 4],
  ];

  const nombresFn = { cdf: 'F(x)', sf: 'S(x) = P(X > x)', pdf: 'f(x)', pmf: 'P(X = x)' };

  /* --------------------------- Capítulo 9 --------------------------- */
  const cap9 = `
${h.sec('Validación y pruebas')}
${h.sub('Estrategia de pruebas')}
${h.p('La validación se hizo en tres niveles, de lo más interno a lo más visible:')}
${h.ol([
    `<b>Precisión numérica</b> (<code>tests/accuracy.test.js</code>): cada función de cada distribución se compara con valores calculados con 50 dígitos de precisión.`,
    `<b>Procedimiento</b> (<code>tests/procedure.test.js</code>): se generan miles de procedimientos, se renderiza cada fórmula con KaTeX y se comprueba que el resultado final coincide con la calculadora.`,
    '<b>Interfaz</b>: verificación en el navegador, en escritorio y en celular, de todas las distribuciones, modos y vistas, además de la revisión visual de las capturas.',
  ])}
${h.p('Las dos primeras pruebas se ejecutan con un solo comando, <code>npm test</code>, y terminan con código de error si algo falla.')}

${h.sub('Pruebas de precisión numérica')}
${h.p('Los valores de referencia se generaron con la librería <b>mpmath</b> de Python, que trabaja con precisión arbitraria (aquí 50 dígitos), mediante el script <code>tests/gen_reference.py</code>. Para cada distribución se eligieron valores de x en el centro y en las colas extremas: por ejemplo z = −38 en la normal, n = 5000 en la binomial o λ = 2500 en Poisson. La prueba verifica cuatro cosas:')}
${h.ul([
    `Que F(x), S(x) y la densidad o masa coincidan con la referencia con error relativo menor que ${M`10^{-9}`}.`,
    `Que los cuantiles sean consistentes: ${M`F(Q(p)) = p`} y ${M`S(S^{-1}(q)) = q`} para p entre ${M`10^{-12}`} y 0.999999, en las ${D.list.length} distribuciones.`,
    'Que en las discretas la suma acumulada de P(X = k) coincida con F(k).',
    'Que en las continuas la integral numérica de la densidad (regla de Simpson con 20 000 subintervalos) entre los cuantiles 0.1 y 0.9 dé 0.8.',
  ])}
${h.code(d.pruebas.salidaAcc, 'Resultado de node tests/accuracy.test.js')}
${h.nota(`<b>${acc.checks.toLocaleString('es-MX')} comprobaciones, ${acc.fails} fallas.</b> El peor error relativo frente a la referencia fue ${h.num(acc.worst, 3)}, es decir, coinciden al menos 11 cifras significativas en todos los casos.`, { tipo: 'ok', titulo: 'Resultado' })}
${h.p('La tabla siguiente muestra, para cada distribución con valores de referencia, el caso de cola más extrema de la prueba:')}
${h.table(['Distribución', 'Función', 'x', 'Referencia (mpmath)', 'Aplicación', 'Error relativo'], d.referencia.map((c) => [
    h.esc(c.name), nombresFn[c.fn], `<span class="r">${h.num(c.x, 6)}</span>`, `<span class="r">${n10(c.expected)}</span>`, `<span class="r">${n10(c.got)}</span>`, `<span class="r">${relTxt(c.rel)}</span>`,
  ]), { widths: ['17%', '17%', '9%', '21%', '21%', '15%'], cls: 'compacta' })}

${h.sub('Pruebas del procedimiento')}
${h.p(`Esta prueba genera el procedimiento para las ${D.list.length} distribuciones con varios conjuntos de parámetros (incluidos casos extremos como n = 1000 o λ = 2500), varios pares de valores x₁, x₂ (dentro y fuera del soporte, invertidos, no enteros y en colas de ${M`10^{-9}`}), los cuatro tipos de cálculo con tres combinaciones de desigualdades y el cálculo inverso con cuatro probabilidades. Para cada uno comprueba que todas las fórmulas son LaTeX válido para KaTeX y que el resultado final coincide con el de la calculadora.`)}
${h.code(d.pruebas.salidaProc, 'Resultado de node tests/procedure.test.js')}
${h.p(`La prueba también revisa el ejemplo de referencia de la segunda iteración: que aparezcan la sustitución (224 − 200)/15, la fracción 24/15, el valor z = 1.6000 = 1.60, la integral de 224 a ∞ y el resultado 0.0548. Gracias a ella se detectó y corrigió un error de sintaxis en fórmulas con números en notación científica (sección 4.4).`)}

${h.sub('Comparación con las aplicaciones de referencia')}
${h.table(['Cálculo', 'Fuente', 'Valor de la fuente', 'Esta aplicación'], refApps.map(([c, f, v, ours, dec]) => [c, f, `<span class="r">${v}</span>`, `<span class="r"><b>${h.prob(ours, dec)}</b> (${n10(ours)})</span>`]), { widths: ['30%', '25%', '18%', '27%'], cls: 'compacta' })}
${h.p('Todos los valores coinciden. En el caso Bin(100, 0.22) la referencia 1 muestra 0.094533 porque trunca el sexto decimal; el valor exacto es 0.0945339808…, que redondeado a seis decimales es 0.094534.')}

${h.sub('Verificación de la interfaz')}
${h.ul([
    `Se recorrieron automáticamente las ${D.list.length} distribuciones con los 5 tipos de cálculo y las 2 vistas de la gráfica (220 combinaciones), comprobando que no hubiera errores en la consola, que cada procedimiento terminara en su resultado, que no hubiera fórmulas con error y que cada área sombreada tuviera su etiqueta.`,
    'Se probó el arrastre de los marcadores con ratón y la colocación de las etiquetas en distribuciones continuas y discretas.',
    'Se revisó el diseño en tamaño de escritorio y de celular (390 × 844), en tema claro y oscuro.',
    'Se verificó el sitio publicado en GitHub Pages, incluida la actualización automática del service worker.',
    'Las capturas de este documento se tomaron con un script (<code>docs/build/capturas.mjs</code>) que abre la aplicación real, por lo que reflejan su estado actual.',
  ])}
`;

  /* --------------------------- Capítulo 10 -------------------------- */
  const cap10 = `
${h.sec('Instalación, ejecución y despliegue')}
${h.sub('Requisitos')}
${h.table(['Para…', 'Se necesita'], [
    ['Usar la aplicación', 'Cualquier navegador moderno: Chrome, Edge, Firefox o Safari, en computadora o celular.'],
    ['Ejecutarla localmente en Windows', 'Nada: <code>Ejecutar.cmd</code> instala Node.js automáticamente si falta (sección 10.2).'],
    ['Ejecutarla localmente en macOS o Linux', 'Node.js 18 o posterior (se usó la versión 26). También funciona abriendo <code>index.html</code> directamente.'],
    ['Ejecutar las pruebas', 'Node.js.'],
    ['Regenerar los valores de referencia', 'Python 3 con la librería mpmath.'],
    ['Regenerar esta documentación', 'Node.js, Microsoft Edge o Google Chrome, y Python 3 con pypdf.'],
  ], { widths: ['32%', '68%'], cls: 'compacta' })}

${h.sub('Ejecución local')}
${h.h3('En Windows: instalación automática')}
${h.p('Para pasar la aplicación a otras personas basta con compartir la carpeta del proyecto (o el ZIP que se descarga de GitHub con <b>Code → Download ZIP</b>). La persona solo tiene que hacer <b>doble clic en <code>Ejecutar.cmd</code></b>. Ese archivo abre el script de PowerShell <code>instalar-y-ejecutar.ps1</code>, que:')}
${h.ol([
    'Busca <b>Node.js 18 o posterior</b>, la única dependencia: se usa para el servidor local. No hay paquetes de npm que instalar porque la librería de fórmulas (KaTeX) ya viene incluida.',
    'Si no lo encuentra, instala <b>Node.js LTS con winget</b>, el instalador oficial de Windows. Si winget no está disponible o falla (por ejemplo, sin permisos de administrador), descarga la <b>versión portátil oficial</b> de nodejs.org dentro de la carpeta <code>.runtime</code> del proyecto y verifica su firma SHA-256 antes de usarla.',
    'Inicia el servidor en un puerto libre (5173 por defecto), escuchando solo en la propia computadora para que Windows no muestre el aviso del firewall, y abre la aplicación en el navegador.',
  ])}
${h.table(['Opción', 'Qué hace'], [
    ['<code>.\\instalar-y-ejecutar.ps1</code>', 'Instala lo que falte, inicia la aplicación y abre el navegador (lo mismo que <code>Ejecutar.cmd</code>).'],
    ['<code>-Verificar</code>', 'Instala lo que falte, ejecuta las pruebas automáticas, comprueba que el servidor responde y termina.'],
    ['<code>-SoloInstalar</code>', 'Solo instala Node.js si hace falta.'],
    ['<code>-Portable</code>', 'Usa Node.js portátil dentro del proyecto, sin instalar nada en el sistema ni pedir administrador.'],
    ['<code>-Puerto 8080</code>, <code>-SinNavegador</code>', 'Elige otro puerto o no abre el navegador.'],
  ], { widths: ['34%', '66%'], cls: 'compacta' })}
${h.p('El lanzador <code>.cmd</code> ejecuta PowerShell con <code>-ExecutionPolicy Bypass</code>, porque Windows bloquea por defecto la ejecución directa de archivos <code>.ps1</code>. Se probaron los dos caminos: con Node.js ya instalado y con la descarga portátil. El camino de winget no se ejecutó en el equipo de desarrollo porque ya tenía Node.js; si falla, el script recurre a la versión portátil.')}
${h.h3('En cualquier sistema, con Node.js instalado')}
${h.code(`git clone https://github.com/rodrigo-rios31/probability-distributions.git
cd probability-distributions
node server.js
# Abrir http://localhost:5173 en el navegador`, 'Terminal')}
${h.p('El servidor <code>server.js</code> no tiene dependencias: sirve los archivos estáticos con los tipos MIME correctos. También se puede abrir <code>index.html</code> con doble clic; en ese caso todo funciona excepto el modo sin conexión, que requiere HTTP o HTTPS.')}

${h.sub('Pruebas automáticas')}
${h.code(`npm test
# equivale a:
node tests/accuracy.test.js
node tests/procedure.test.js

# Regenerar los valores de referencia (opcional):
pip install mpmath
python tests/gen_reference.py > tests/reference.json`, 'Terminal')}

${h.sub('Publicación en GitHub Pages')}
${h.ol([
    'Crear el repositorio y subir el código (se hizo con GitHub CLI: <code>gh repo create probability-distributions --public --source . --push</code>).',
    'Activar GitHub Pages desde la rama <code>main</code> y la carpeta raíz.',
    'Cada vez que se sube un cambio a <code>main</code>, GitHub Pages vuelve a publicar el sitio en uno o dos minutos.',
    'Al modificar archivos de la aplicación se incrementa la versión de la caché en <code>sw.js</code> (<code>pd-v1</code>, <code>pd-v2</code>…) para que las apps instaladas descarguen la versión nueva; los archivos se precargan con <code>cache: \'reload\'</code> para no guardar copias viejas.',
  ])}

${h.sub('Instalación en el celular (Android)')}
${h.ol([
    'Abrir <b>https://rodrigo-rios31.github.io/probability-distributions/</b> en Chrome.',
    'Tocar el menú <b>⋮</b> y elegir <b>Instalar app</b> (o <b>Agregar a la pantalla principal</b>).',
    'La aplicación queda con su ícono en el celular y se abre en pantalla completa, sin la barra del navegador.',
    'Después de abrirla una vez con internet, funciona sin conexión. Cuando hay una versión nueva, se descarga sola y se muestra la siguiente vez que se abre.',
  ])}
${h.p('En iPhone, desde Safari: botón <b>Compartir</b> → <b>Agregar a inicio</b>.')}

${h.sub('Generación de esta documentación')}
${h.p('El PDF se genera con dos scripts incluidos en <code>docs/build/</code>, de modo que puede rehacerse cuando la aplicación cambie:')}
${h.code(`node docs/build/capturas.mjs   # abre la app sin ventana y toma las capturas
node docs/build/pdf.mjs        # arma el documento e imprime el PDF`, 'Terminal')}
${h.p('<code>capturas.mjs</code> levanta el servidor local, controla Microsoft Edge (o Chrome) sin ventana mediante el protocolo de depuración de Chromium y guarda las capturas. <code>pdf.mjs</code> genera el HTML del documento con los datos actuales del proyecto (catálogo, pruebas, historial de git), lo imprime a PDF, calcula los números de página del índice con pypdf y vuelve a imprimirlo con el índice completo.')}
`;

  /* --------------------------- Capítulo 11 -------------------------- */
  const cap11 = `
${h.sec('Limitaciones y trabajo futuro')}
${h.sub('Limitaciones conocidas')}
${h.ul([
    '<b>La gráfica no tiene zoom ni desplazamiento manual.</b> El rango del eje x es automático (del cuantil 0.0005 al 0.9995); un valor de x fuera de ese rango se indica con una flecha en el borde.',
    `<b>Los deslizadores tienen un rango fijo</b> (por ejemplo, μ entre −10 y 10). Los valores fuera del rango se escriben en el campo y el deslizador queda en su extremo, como se ve en la ${h.ref('principal')} con μ = 200.`,
    '<b>En el celular, el título del eje vertical puede quedar encimado</b> sobre etiquetas largas del eje, como “0.015”.',
    '<b>El procedimiento muestra hasta 8 términos explícitos.</b> Las sumas más largas se resumen y sus términos se muestran en una tabla de hasta 500 filas.',
    '<b>Doble precisión.</b> Los resultados tienen alrededor de 15 cifras significativas; para la t de Student con ν &gt; 10⁷ se usa la normal como aproximación.',
    '<b>Íconos en formato SVG.</b> Algunos lanzadores antiguos de Android prefieren íconos PNG para la instalación.',
    '<b>Idioma.</b> La interfaz solo está en español.',
  ])}
${h.sub('Trabajo futuro')}
${h.ul([
    'Zoom y desplazamiento en la gráfica, y ajuste automático del rango de los deslizadores.',
    'Más distribuciones: Rayleigh, Gumbel, Maxwell, logarítmica, Zipf, entre otras.',
    'Módulos de inferencia: intervalos de confianza y pruebas de hipótesis a partir de datos de muestra.',
    'Exportar el procedimiento a PDF o Word para entregarlo como tarea o reporte.',
    'Íconos PNG y pantalla de bienvenida para la instalación como PWA.',
    'Integración continua con GitHub Actions para ejecutar las pruebas en cada cambio.',
    'Versión en inglés.',
  ])}
`;

  /* --------------------------- Capítulo 12 -------------------------- */
  const cap12 = `
${h.sec('Conclusiones')}
${h.p(`Se desarrolló una aplicación que fusiona y amplía las funciones de las dos aplicaciones de referencia: ${D.list.length} distribuciones, cinco tipos de cálculo con desigualdades estrictas y no estrictas, cálculo inverso, gráfica interactiva con marcadores arrastrables y el valor de la probabilidad sobre el área, fórmulas, medidas, tablas exportables y, sobre todo, un procedimiento paso a paso que explica cada resultado como se haría a mano.`)}
${h.p(`Todos los objetivos se cumplieron. La exactitud de los cálculos, el requisito más importante, se logró implementando algoritmos numéricos publicados (Cody, Lanczos, Lentz, Loader y Brent) y comprobándolos contra referencias de 50 dígitos: ${acc.checks.toLocaleString('es-MX')} comprobaciones sin fallas y un error relativo máximo de ${h.num(acc.worst, 3)}. La decisión de calcular las colas directamente, en lugar de restar de 1, permite obtener probabilidades exactas incluso cuando son extremadamente pequeñas.`)}
${h.p('El desarrollo iterativo, con verificación en cada etapa, permitió detectar errores que no son evidentes al leer el código: una capa invisible que bloqueaba el arrastre, una regla de CSS que movía la barra de pestañas en el celular y fórmulas mal formadas en casos extremos. La retroalimentación del usuario en la segunda iteración llevó a las dos funciones más útiles para el estudio: el valor de la probabilidad sobre la gráfica y el procedimiento paso a paso.')}
${h.p('Al ser una aplicación web progresiva, el resultado funciona en cualquier dispositivo, se instala como app, trabaja sin conexión y se publica sin costo. Su organización en módulos independientes facilita agregar nuevas distribuciones y funciones en el futuro.')}
`;

  /* --------------------------- Referencias -------------------------- */
  const refs = [
    'Acklam, P. J. (2003). <i>An algorithm for computing the inverse normal cumulative distribution function</i>. Publicación en línea.',
    'Brent, R. P. (1973). <i>Algorithms for Minimization without Derivatives</i>. Prentice-Hall.',
    'Cody, W. J. (1969). Rational Chebyshev approximations for the error function. <i>Mathematics of Computation</i>, 23(107), 631–637.',
    'Johansson, F., et al. <i>mpmath: a Python library for arbitrary-precision floating-point arithmetic</i> (versión 1.4). https://mpmath.org',
    'Johnson, N. L., Kotz, S. y Balakrishnan, N. (1994–1995). <i>Continuous Univariate Distributions</i> (2.ª ed., vols. 1 y 2). Wiley.',
    'Johnson, N. L., Kemp, A. W. y Kotz, S. (2005). <i>Univariate Discrete Distributions</i> (3.ª ed.). Wiley.',
    'KaTeX. <i>The fastest math typesetting library for the web</i>. https://katex.org',
    'Lanczos, C. (1964). A precision approximation of the gamma function. <i>SIAM Journal on Numerical Analysis, Series B</i>, 1, 86–96.',
    'Lentz, W. J. (1976). Generating Bessel functions in Mie scattering calculations using continued fractions. <i>Applied Optics</i>, 15(3), 668–671.',
    'Loader, C. (2000). <i>Fast and accurate computation of binomial probabilities</i>. Reporte técnico.',
    'Mozilla. <i>MDN Web Docs: Canvas API, Service Worker API, Web App Manifest</i>. https://developer.mozilla.org',
    'Press, W. H., Teukolsky, S. A., Vetterling, W. T. y Flannery, B. P. (2007). <i>Numerical Recipes: The Art of Scientific Computing</i> (3.ª ed.). Cambridge University Press.',
    'R Core Team. <i>R: A Language and Environment for Statistical Computing</i> (biblioteca nmath: pnorm, dbinom, dpois). R Foundation for Statistical Computing.',
    'Walpole, R. E., Myers, R. H., Myers, S. L. y Ye, K. (2012). <i>Probabilidad y estadística para ingeniería y ciencias</i> (9.ª ed.). Pearson.',
  ];
  const referencias = `
${h.secLibre('Referencias', 'referencias')}
<ol class="refs">${refs.map((r) => `<li>${r}</li>`).join('')}</ol>
`;

  /* --------------------------- Anexos -------------------------------- */
  const ex = (file, a, b, titulo, opts) => {
    const e = h.extracto(file, a, b, opts);
    const lineas = e.texto.split('\n').length;
    return h.code(e.texto, `${file} — líneas ${e.linea} a ${e.linea + lineas - 1} · ${titulo}`);
  };
  const anexoA = `
${h.secLibre('Anexo A. Fragmentos de código', 'anexo-a')}
${h.p('Se incluyen algunos fragmentos representativos tomados directamente del código fuente.')}
${h.h3('A.1 Distribución normal: algoritmo de Cody')}
${ex('js/special.js', '  /** Devuelve [Φ(x), 1 − Φ(x)]', '    return [cum, ccum];\n  }', 'Φ(x) y 1 − Φ(x) con precisión completa')}
${h.h3('A.2 Probabilidad binomial: método de Loader')}
${ex('js/special.js', '  // P(X = x) para X ~ Bin(n, p)', "    return Math.exp(lc - 0.5 * lf);\n  }", 'sin factoriales ni pérdida de precisión')}
${h.h3('A.3 Probabilidad de un intervalo con la cola más precisa')}
${ex('js/distributions.js', '  /**\n   * P(x1 op1 X op2 x2)', '    return Math.max(0, Math.min(1, r));\n  }', 'elige F o S según convenga')}
${h.h3('A.4 Cadena de igualdades del procedimiento')}
${ex('js/procedure.js', '  /** lhs = e₁ = e₂ = …', '\n\n  /** Potencia', 'genera las líneas alineadas en LaTeX', { incluirHasta: false })}
${h.h3('A.5 Colocación de la etiqueta de probabilidad en la gráfica')}
${ex('js/chart.js', '          const heightPx = base - c.Y(fTop);', '            if (!box) box =', 'dentro del área si cabe; si no, encima con línea guía', { incluirHasta: false })}
`;

  const glosario = [
    ['Función de densidad (pdf)', 'Función f(x) de una variable continua; el área bajo ella en un intervalo es la probabilidad de ese intervalo.'],
    ['Función de masa (pmf)', 'Probabilidad P(X = k) de cada valor de una variable discreta.'],
    ['Función de distribución acumulada', 'F(x) = P(X ≤ x).'],
    ['Función de supervivencia', 'S(x) = P(X > x) = 1 − F(x), probabilidad de la cola derecha.'],
    ['Cuantil o percentil', 'Valor x que deja una probabilidad p a su izquierda: F(x) = p.'],
    ['Valor crítico', 'Valor que deja en la cola (o en las dos colas) una probabilidad α fijada.'],
    ['Estandarización', 'Transformación Z = (X − μ)/σ que convierte una normal en la normal estándar N(0, 1).'],
    ['Función gamma incompleta', 'γ(a, x) = ∫₀ˣ t^(a−1) e^(−t) dt; su versión regularizada P(a, x) da la acumulada de la gamma, χ² y Poisson.'],
    ['Función beta incompleta', 'Iₓ(a, b); da la acumulada de la beta, t, F, binomial y binomial negativa.'],
    ['Error relativo', '|valor calculado − valor exacto| / |valor exacto|.'],
    ['Doble precisión', 'Formato numérico de 64 bits de JavaScript, con unas 15–16 cifras significativas.'],
    ['Canvas', 'Elemento HTML sobre el que se dibuja con JavaScript; aquí, la gráfica.'],
    ['KaTeX', 'Librería que convierte fórmulas escritas en LaTeX en texto matemático para la web.'],
    ['PWA', 'Aplicación web progresiva: sitio web que se puede instalar y usar sin conexión.'],
    ['Service worker', 'Script del navegador que guarda los archivos de la aplicación para usarla sin conexión.'],
    ['GitHub Pages', 'Servicio gratuito de GitHub para publicar sitios estáticos desde un repositorio.'],
  ];
  const anexoB = `
${h.secLibre('Anexo B. Glosario', 'anexo-b')}
${h.table(['Término', 'Significado'], glosario.map(([t, s]) => [`<b>${t}</b>`, s]), { widths: ['30%', '70%'], cls: 'compacta' })}
`;

  return [cap9, cap10, cap11, cap12, referencias, anexoA, anexoB].join('\n');
}
