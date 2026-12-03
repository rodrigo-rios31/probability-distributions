/*
 * Parte 2: catálogo de distribuciones (capítulo 7) y manual de usuario con
 * capturas de pantalla (capítulo 8).
 */
export default function parte2({ h, PD }) {
  const { M, MD } = h;
  const D = PD.dist;
  const P = (id, prm, op, x) => D.probOp(D.byId[id], Object.assign(D.defaults(D.byId[id]), prm), op, x);
  const B = (id, prm, a, b, o1 = '<=', o2 = '<=') => D.probBetween(D.byId[id], Object.assign(D.defaults(D.byId[id]), prm), a, b, o1, o2);
  const p4 = (v) => h.prob(v, 4);
  const N200 = { mu: 200, sigma: 15 };

  /* --------------------------- Capítulo 7 --------------------------- */
  const fila = (etq, tex, ancho = false) => {
    const partes = String(tex).split('\\qquad').map((t) => h.tex(t.trim()));
    return `<div class="fila${ancho ? ' ancho' : ''}"><span>${etq}</span><div>${partes.join('<br>')}</div></div>`;
  };
  const tarjeta = (d) => {
    const t = d.tex;
    const dens = d.type === 'discrete' ? t.pmf : t.pdf;
    const largo = (s) => s && s.length > 110;
    return `<div class="dcard">
      <div class="dn"><b>${h.esc(d.name)}</b><span>${d.type === 'discrete' ? 'Discreta' : 'Continua'}</span></div>
      ${fila('Notación', d.notationTex)}
      ${fila('Parámetros', t.params, largo(t.params))}
      ${fila('Soporte', t.support, largo(t.support))}
      ${fila(d.type === 'discrete' ? 'Masa' : 'Densidad', dens, largo(dens))}
      ${fila('Media', t.mean, largo(t.mean))}
      ${fila('Varianza', t.variance, largo(t.variance))}
      <div class="fila"><span>Usos</span><div>${h.esc(d.uses.slice(0, 2).join('; '))}.</div></div>
    </div>`;
  };
  const cont = D.list.filter((d) => d.type === 'continuous');
  const disc = D.list.filter((d) => d.type === 'discrete');

  const cap7 = `
${h.sec('Catálogo de distribuciones')}
${h.p(`La aplicación incluye ${D.list.length} distribuciones. Las fichas de este capítulo se generaron directamente de las definiciones del código (<code>js/distributions.js</code>), por lo que muestran exactamente las fórmulas que usa el programa. En la geométrica y la binomial negativa se puede elegir si X cuenta los <i>ensayos</i> hasta el éxito o los <i>fracasos</i> antes del éxito.`)}
${h.sub('Distribuciones continuas')}
<div class="catalogo">${cont.map(tarjeta).join('')}</div>
${h.sub('Distribuciones discretas')}
<div class="catalogo">${disc.map(tarjeta).join('')}</div>
`;

  /* --------------------------- Capítulo 8 --------------------------- */
  const izq = P('normal', N200, '<=', 180);
  const der = P('normal', N200, '>=', 224);
  const entre = B('normal', N200, 185, 215);
  const cl = P('normal', N200, '<=', 175), cr = P('normal', N200, '>=', 230);
  const invC = D.inverseValues(D.byId.normal, N200, 'central', 0.95);
  const b20 = { n: 20, p: 0.5 };
  const bLe11 = P('binomial', b20, '<=', 11), bLt11 = P('binomial', b20, '<', 11);
  const b8a12 = B('binomial', b20, 8, 12, '<', '<=');
  const pois3 = P('poisson', { lambda: 4 }, '>=', 3);
  const chi = P('chisq', { k: 4 }, '>=', 9.4877);
  const gam = P('gamma', { k: 2, theta: 2 }, '>=', 8);

  const leyenda = [
    ['Selector de distribución', 'muestra la distribución elegida, su tipo y su notación; al tocarlo se abre el catálogo.'],
    ['Parámetros', 'campos numéricos con deslizador y botón ± para cada parámetro.'],
    ['Cálculo', 'tipo de cálculo (cola izquierda, derecha, intervalo, dos colas o inverso) y valores de x.'],
    ['Resultado', 'la probabilidad buscada en grande, su complemento y el porcentaje.'],
    ['Resumen y enlace', 'fórmula resumida del cálculo y acceso al procedimiento completo.'],
    ['Herramientas de la gráfica', 'densidad o acumulada, líneas μ ± σ y descarga en PNG.'],
    ['Gráfica interactiva', 'área sombreada con su valor y marcadores rojos arrastrables.'],
    ['Pestañas', 'Calculadora, Fórmulas y Tabla.'],
    ['Acciones', 'copiar enlace para compartir, tema claro u oscuro y ayuda.'],
  ];

  const g = (id, prm, texto, op, a, b) => {
    const d = D.byId[id];
    const pp = Object.assign(D.defaults(d), prm);
    let v;
    if (op === 'between') v = D.probBetween(d, pp, a, b);
    else if (op === 'tails') v = D.probOp(d, pp, '<=', a) + D.probOp(d, pp, '>=', b);
    else v = D.probOp(d, pp, op, a);
    return `${texto} = ${p4(v)}`;
  };

  const cap8 = `
${h.sec('Manual de usuario y funcionalidades')}
${h.p('Este capítulo describe cada función de la aplicación con capturas de pantalla tomadas del programa en ejecución. Las capturas de escritorio corresponden a una ventana de 1200 píxeles de ancho (o 1000 en los recortes de gráficas) y las de celular a una pantalla de 390 × 844 píxeles.')}

${h.sub('Pantalla principal')}
${h.p(`En computadora la pantalla se divide en dos columnas: a la izquierda el panel de control y a la derecha el resultado, la gráfica, el procedimiento y las medidas (${h.ref('principal-anotada')}). En el celular los mismos bloques se apilan en una sola columna (sección 8.13).`)}
${h.figAnotada('principal', 'Zonas de la pantalla principal (los números corresponden a la lista siguiente).', [
    { caja: 'selector' }, { caja: 'parametros' }, { caja: 'calculo' }, { caja: 'resultado' }, { caja: 'resumen' },
    { caja: 'herramientas', dx: -0.004, dy: -0.012 }, { caja: 'grafica' }, { caja: 'tabs', dx: -0.004, dy: 0.0 }, { caja: 'acciones', dx: -0.006, dy: 0.0 },
  ], 'principal-anotada').replace('class="fig anotada"', 'class="fig anotada" style="--ancho:88%"')}
<ol class="leyenda">${leyenda.map(([t, dsc], i) => `<li><span>${i + 1}</span><div><b>${t}:</b> ${dsc}</div></li>`).join('')}</ol>

${h.sub('Selección de la distribución')}
${h.p(`Al tocar el selector se abre el catálogo (${h.ref('selector')}): las ${cont.length} distribuciones continuas y ${disc.length} discretas aparecen con una miniatura de su forma. La que está en uso se resalta. El buscador filtra por nombre o notación sin importar acentos (${h.ref('busqueda')}); con <code>Enter</code> se elige la primera coincidencia y con la tecla <code>/</code> se abre el selector desde cualquier parte. Al cambiar de distribución se recuperan los últimos parámetros y valores que se usaron con ella.`)}
${h.fig('selector', 'Catálogo de distribuciones con miniaturas de su forma.')}
${h.fig('busqueda', 'Búsqueda: al escribir “bin” quedan la binomial y la binomial negativa.', { ancho: '78%' })}

${h.sub('Parámetros')}
<div class="grid g2" style="grid-template-columns: 37% 1fr">
  ${h.fig('panel-control', 'Panel de control con la distribución binomial.')}
  <div>
    ${h.p('Cada parámetro tiene un campo numérico, un deslizador y una breve descripción (por ejemplo “Número de ensayos”). Los campos aceptan <b>expresiones</b>, que se evalúan de forma segura al escribir:')}
    ${h.table(['Se escribe', 'Se obtiene'], [
      ['<code>1/6</code>', '0.166667'], ['<code>sqrt(2)</code>', '1.414214'], ['<code>5%</code>', '0.05'],
      ['<code>2.5e-3</code>', '0.0025'], ['<code>pi/4</code>', '0.785398'], ['<code>2^10</code>', '1024'], ['<code>0,35</code>', '0.35 (acepta coma decimal)'],
    ], { cls: 'compacta' })}
    ${h.ul([
      'El botón <b>±</b> cambia el signo (útil en teclados de celular sin tecla “−”).',
      'Las flechas <code>↑</code>/<code>↓</code> aumentan o reducen el valor; con <code>Shift</code>, diez veces más.',
      '<b>Restablecer</b> vuelve a los valores por defecto de la distribución.',
    ])}
  </div>
</div>
${h.p(`Si un parámetro no es válido, el campo se marca en rojo y aparece un mensaje que explica la condición; la gráfica muestra el mismo aviso en lugar de una curva incorrecta (${h.ref('error')}).`)}
${h.fig('error', 'Validación de parámetros: en la uniforme continua se requiere a &lt; b.', { ancho: '92%' })}

${h.sub('Tipos de cálculo')}
${h.p('El panel <b>Cálculo</b> tiene cinco botones con un dibujo de la región que calcula cada uno:')}
${h.table(['Modo', 'Calcula', 'Ejemplo con N(200, 15)'], [
    ['Cola izquierda', 'P(X ≤ x) o P(X &lt; x)', `P(X ≤ 180) = ${p4(izq)}`],
    ['Cola derecha', 'P(X ≥ x) o P(X &gt; x)', `P(X ≥ 224) = ${p4(der)}`],
    ['Intervalo', 'P(x₁ ≤ X ≤ x₂), con &lt; o ≤ en cada extremo', `P(185 ≤ X ≤ 215) = ${p4(entre)}`],
    ['Dos colas', 'P(X ≤ x₁) + P(X ≥ x₂)', `${p4(cl)} + ${p4(cr)} = ${p4(cl + cr)}`],
    ['Inverso', 'x a partir de una probabilidad p: percentil, cola derecha, intervalo central o valores críticos', `Intervalo central del 95 %: [${h.num(invC.x1, 7)}, ${h.num(invC.x2, 7)}]`],
  ], { widths: ['17%', '43%', '40%'], cls: 'compacta' })}
${h.grid([
    h.fig('modo-izq', `Cola izquierda: P(X ≤ 180) = ${p4(izq)}.`),
    h.fig('modo-der', `Cola derecha: P(X ≥ 224) = ${p4(der)}.`),
  ])}
${h.grid([
    h.fig('modo-intervalo', `Intervalo: P(185 ≤ X ≤ 215) = ${p4(entre)}, la regla empírica de μ ± σ.`),
    h.fig('modo-colas', 'Dos colas: cada cola muestra su propia probabilidad sobre la gráfica.'),
  ])}
${h.grid([
    h.fig('modo-inversa', 'Cálculo inverso: intervalo central que contiene el 95 % de la probabilidad.'),
    `<div>${h.fig('calc-inversa', 'Opciones del cálculo inverso.')}
     ${h.p('En el modo <b>Inverso</b> se elige qué se busca y se escribe la probabilidad p:')}
     ${h.ul([
      '<b>Cola izquierda:</b> x tal que P(X ≤ x) = p (percentil).',
      '<b>Cola derecha:</b> x tal que P(X ≥ x) = p.',
      '<b>Central:</b> x₁, x₂ con P(x₁ ≤ X ≤ x₂) = p y colas iguales.',
      '<b>Dos colas:</b> valores críticos con α = p repartido en las dos colas.',
    ])}</div>`,
  ])}

${h.sub('Desigualdades estrictas en distribuciones discretas')}
<div class="grid g2" style="grid-template-columns: 44% 1fr">
  ${h.fig('calc-intervalo', 'Cada extremo del intervalo tiene su propia desigualdad.')}
  <div>
    ${h.p(`En una distribución discreta sí importa si el extremo se incluye. Con X ~ Bin(20, 0.5): P(X ≤ 11) = ${h.prob(bLe11, 4)}, mientras que P(X &lt; 11) = P(X ≤ 10) = ${h.prob(bLt11, 4)}.`)}
    ${h.p(`La aplicación convierte cada desigualdad a enteros: por ejemplo, P(8 &lt; X ≤ 12) = P(9 ≤ X ≤ 12) = F(12) − F(8) = ${h.prob(b8a12, 4)}. Debajo de los campos se muestra P(X = x) del valor elegido.`)}
  </div>
</div>
${h.nota('En las distribuciones continuas P(X = x) = 0, así que &lt; y ≤ dan el mismo resultado; la aplicación lo indica con una nota debajo de los campos.', { tipo: 'info' })}

${h.sub('Resultado')}
${h.p('La parte superior de la tarjeta principal muestra:')}
${h.ul([
    'La <b>probabilidad buscada</b> escrita en notación matemática, por ejemplo P(X ≥ 224), y su valor en grande.',
    'El <b>complemento</b> (o, en dos colas, cada cola y el centro) y el <b>porcentaje</b>.',
    'El selector de <b>decimales</b> (4, 6, 8, 10 o 12). Los valores muy pequeños se muestran en notación científica, por ejemplo 1.128588 × 10⁻¹⁹.',
    'El botón <b>copiar</b>, que copia “P(X ≥ 224) = 0.0548” al portapapeles.',
    'Un <b>resumen</b> de la fórmula usada y el enlace <b>Ver procedimiento paso a paso</b>, que desplaza la página hasta el procedimiento.',
  ])}

${h.sub('Gráfica interactiva')}
${h.p('La gráfica se dibuja en un canvas de alta resolución y se actualiza al instante. Sus funciones son:')}
${h.ul([
    '<b>Área sombreada exacta</b> de la región calculada; en discretas, las barras incluidas se colorean.',
    '<b>Valor de la probabilidad</b> escrito sobre cada área (dentro si cabe, o encima con una línea guía).',
    '<b>Marcadores rojos arrastrables</b> con el ratón o con el dedo; también se puede hacer clic en cualquier punto para mover ahí el marcador más cercano.',
    '<b>Tooltip</b> con x, f(x) y F(x) (o P(X = x) y P(X ≤ x)) al pasar el ratón.',
    '<b>Líneas de la media y de μ ± σ, ± 2σ, ± 3σ</b>, que se pueden ocultar con el botón μ ± σ.',
    '<b>Vista acumulada</b> F(x), donde la probabilidad aparece como una banda vertical entre F(x₁) y F(x₂).',
    '<b>Descarga en PNG</b> con el título de la distribución y el resultado.',
  ])}
${h.grid([
    h.fig('tooltip', `Tooltip sobre la gamma (k = 2, θ = 2) y P(X ≥ 8) = ${p4(gam)}.`),
    h.fig('arrastre', 'Arrastrando el marcador x₂: el resultado y la etiqueta cambian en tiempo real.'),
  ])}
${h.grid([
    h.fig('acumulada', 'Vista acumulada F(x): la banda vertical es la probabilidad del intervalo.'),
    h.fig('discreta', `Distribución discreta: Bin(20, 0.5) y P(X ≤ 11) = ${p4(bLe11)}.`),
  ])}
${h.grid([
    h.fig('discreta-acumulada', 'Función acumulada escalonada de una distribución discreta, con puntos abiertos y cerrados.'),
    `<div>${h.fig('png-exportado', 'Imagen PNG descargada con el botón de la gráfica.', { cls: 'sin-borde' })}
     ${h.p('La imagen exportada incluye el título con los parámetros, el resultado y la gráfica a doble resolución, lista para pegarse en un reporte o una presentación.')}</div>`,
  ])}

${h.sub('Procedimiento paso a paso')}
${h.p('Debajo de la gráfica, la tarjeta <b>Procedimiento</b> explica cómo se obtuvo el resultado, con las fórmulas en notación matemática y los valores del problema sustituidos. Los pasos están numerados y los valores clave aparecen resaltados en verde, como al subrayar a mano. El procedimiento cambia según la distribución y el tipo de cálculo, y se actualiza al mover cualquier dato.')}
${h.p(`La ${h.ref('proc-normal')} muestra el ejercicio que motivó esta función: X ~ N(200, 15) y P(X ≥ 224). Los pasos son los mismos que en un curso: plantear la integral de la densidad (con una nota para comprobarla en una calculadora científica sustituyendo ∞ por μ + 10σ), estandarizar Z = (224 − 200)/15 = 24/15 = 1.60, buscar Φ(1.60) = 0.9452 en la tabla normal y aplicar el complemento: 1 − 0.9452 = 0.0548.`)}
${h.fig('proc-normal', 'Procedimiento de P(X ≥ 224) con X ~ N(200, 15): planteamiento, estandarización, tabla Z, complemento y resultado.', { maxh: '8.3in' })}
${h.p(`En las distribuciones discretas se calcula cada término P(X = k) mostrando la combinación, las potencias y su producto, y después se suman (${h.ref('proc-binomial')}). Si la suma directa es larga pero el complemento es corto, se usa la regla del complemento (${h.ref('proc-complemento')}).`)}
${h.fig('proc-binomial', 'Binomial: P(X ≤ 3) con X ~ Bin(20, 0.5) sumando los cuatro términos.', { maxh: '8.3in' })}
${h.fig('proc-complemento', `Poisson: P(X ≥ 3) con λ = 4 calculado como 1 − [P(X = 0) + P(X = 1) + P(X = 2)] = ${h.prob(pois3, 6)}.`, { maxh: '8.3in' })}
${h.p(`Cuando la suma tiene muchos términos se muestran el primero, el segundo y el último, la suma total, la equivalencia con la función acumulada y una tabla desplegable con todos los términos y la suma acumulada (${h.ref('proc-suma-larga')}). Para las distribuciones que usan funciones especiales se indica cuál se usa y con qué argumentos; si la forma es entera, se escribe como suma finita (${h.ref('proc-especial')}).`)}
${h.fig('proc-suma-larga', 'Suma de 73 términos en Bin(100, 0.22), P(X ≥ 28), con la tabla de términos abierta.', { maxh: '8.3in' })}
${h.fig('proc-especial', `Chi-cuadrado con k = 4: P(X ≥ 9.4877) = ${p4(chi)} mediante la función gamma incompleta, escrita como suma finita.`, { maxh: '8.3in' })}
${h.p(`En el cálculo inverso el procedimiento explica cómo se despeja x: en la normal se busca z en la tabla “al revés” y se aplica x = μ + zσ (${h.ref('proc-inversa')}); en las distribuciones con inversa cerrada se despeja de F(x) = p, y en las demás se indica la solución numérica y se comprueba sustituyendo.`)}
${h.fig('proc-inversa', 'Cálculo inverso: percentil 95 de N(200, 15).', { ancho: '86%' })}

${h.sub('Medidas de la distribución')}
${h.fig('medidas', 'Medidas de N(200, 15).')}
${h.table(['Medida', 'Definición', 'Nota'], [
    ['Media', M`\mu = E[X]`, 'Valor esperado.'],
    ['Varianza y desviación estándar', M`\sigma^2 = E[(X-\mu)^2],\ \ \sigma = \sqrt{\sigma^2}`, 'Dispersión alrededor de la media.'],
    ['Mediana', M`\mathrm{Me} = Q(0.5)`, 'Fórmula cerrada o cuantil numérico.'],
    ['Moda', M`\arg\max f(x)`, 'Puede ser un intervalo o dos valores (por ejemplo Bin(20, 0.5) tiene moda 10).'],
    ['Asimetría', M`\gamma_1 = E[(X-\mu)^3]/\sigma^3`, '0 en distribuciones simétricas.'],
    ['Curtosis (exceso)', M`\gamma_2 = E[(X-\mu)^4]/\sigma^4 - 3`, '0 en la normal.'],
    ['Soporte', M`x \in [a,\ b]`, 'Valores posibles de X.'],
  ], { widths: ['25%', '40%', '35%'], cls: 'compacta' })}
${h.p('Cuando una medida no existe se muestra “No definido” (por ejemplo, la media de la Cauchy) y si es infinita se muestra ∞ (por ejemplo, la varianza de la t de Student con ν ≤ 2).')}

${h.sub('Pestaña Fórmulas')}
${h.p(`Muestra la ficha completa de la distribución elegida (${h.ref('formulas')}): notación, descripción, usos, parámetros, soporte, función de densidad o masa, función acumulada, media, varianza y desviación estándar (con su valor para los parámetros actuales), función generadora de momentos y una relación clave. Al final incluye las reglas generales para calcular probabilidades.`)}
${h.fig('formulas', 'Pestaña Fórmulas de la distribución normal.', { maxh: '8.3in' })}

${h.sub('Pestaña Tabla')}
${h.p(`Genera una tabla de probabilidades para el rango indicado (${h.ref('tabla')}). En las continuas las columnas son x, f(x), F(x) y P(X &gt; x), y se elige el paso; en las discretas son x, P(X = x), P(X ≤ x) y P(X ≥ x), y las filas que forman parte del cálculo actual se resaltan. El botón <b>Automático</b> propone un rango, <b>Copiar</b> la copia separada por tabuladores (se pega directo en Excel) y <b>Descargar CSV</b> genera el archivo. La tabla admite hasta 2001 filas.`)}
${h.fig('tabla', 'Tabla de Bin(20, 0.5); las filas resaltadas corresponden a P(X ≤ 11).', { maxh: '8.3in' })}

${h.sub('Tema claro y oscuro')}
${h.p(`La aplicación sigue el tema del sistema operativo y el botón del sol o la luna permite cambiarlo; la elección se recuerda. Todos los colores, incluidos los de la gráfica, están definidos como variables CSS para cada tema (${h.ref('principal-oscuro')}).`)}
${h.fig('principal-oscuro', 'Tema oscuro.')}

${h.sub('Versión para celular')}
${h.p(`En pantallas angostas el diseño pasa a una sola columna en este orden: selector, resultado y gráfica, cálculo, parámetros, procedimiento y medidas. Las pestañas se mueven a una <b>barra inferior</b> como en una app nativa, los botones y marcadores son más grandes para el dedo, y la gráfica se arrastra con el dedo sin bloquear el desplazamiento vertical de la página (${h.ref('movil-inicio')} a ${h.ref('movil-oscuro')}).`)}
${h.grid([
    h.fig('movil-inicio', 'Inicio: selector y resultado.'),
    h.fig('movil-grafica', 'Gráfica con su etiqueta.'),
    h.fig('movil-calculo', 'Cálculo y parámetros.'),
  ], 3)}
${h.grid([
    h.fig('movil-procedimiento', 'Procedimiento.'),
    h.fig('movil-formulas', 'Pestaña Fórmulas.'),
    h.fig('movil-oscuro', 'Tema oscuro en el celular.'),
  ], 3)}

${h.sub('Ayuda')}
${h.p(`El botón <b>?</b> abre una guía rápida con los pasos de uso, la diferencia entre &lt; y ≤, la precisión de los cálculos y los atajos de teclado (${h.ref('ayuda')}).`)}
${h.fig('ayuda', 'Ventana de ayuda.')}

${h.sub('Otras funciones')}
${h.table(['Función', 'Descripción'], [
    ['Compartir', 'El botón de enlace copia una dirección con toda la configuración, por ejemplo <code>…/probability-distributions/#d=normal&amp;mu=200&amp;sigma=15&amp;m=upper&amp;x1=224</code>; al abrirla se ve el mismo cálculo.'],
    ['Guardado automático', 'La última configuración y el tema se guardan en el navegador y se recuperan al volver a abrir la aplicación.'],
    ['Instalación (PWA)', 'En Chrome para Android, menú ⋮ → <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>. Queda con su ícono, como una app más.'],
    ['Sin conexión', 'Después de la primera visita, el service worker guarda todos los archivos y la aplicación funciona sin internet. Las actualizaciones se descargan solas.'],
    ['Atajos de teclado', '<code>/</code> abre el buscador de distribuciones; <code>↑</code>/<code>↓</code> cambian el valor de un campo (<code>Shift</code> ×10); <code>Esc</code> cierra las ventanas.'],
  ], { widths: ['22%', '78%'], cls: 'compacta' })}

${h.sub('Galería de distribuciones')}
${h.p('Algunos ejemplos de otras distribuciones con distintos tipos de cálculo:')}
${h.grid([
    h.fig('g-t', g('t', { nu: 5 }, 't de Student (ν = 5): P(−2 ≤ X ≤ 2)', 'between', -2, 2)),
    h.fig('g-chisq', g('chisq', { k: 5 }, 'χ² (k = 5): P(X ≥ 11.07)', '>=', 11.07)),
    h.fig('g-f', g('f', { d1: 5, d2: 10 }, 'F(5, 10): P(X ≥ 3.33)', '>=', 3.33)),
  ], 3)}
${h.grid([
    h.fig('g-exponencial', g('exponential', { lambda: 0.5 }, 'Exponencial (λ = 0.5): P(X ≤ 2)', '<=', 2)),
    h.fig('g-beta', g('beta', { alpha: 2, beta: 5 }, 'Beta(2, 5): P(0.1 ≤ X ≤ 0.4)', 'between', 0.1, 0.4)),
    h.fig('g-poisson', g('poisson', { lambda: 4 }, 'Poisson (λ = 4): P(X ≤ 1) + P(X ≥ 7)', 'tails', 1, 7)),
  ], 3)}
${h.grid([
    h.fig('g-hiper', g('hypergeometric', { N: 50, K: 15, n: 10 }, 'Hipergeométrica (50, 15, 10): P(2 ≤ X ≤ 4)', 'between', 2, 4)),
    h.fig('g-weibull', g('weibull', { k: 1.5, lambda: 1 }, 'Weibull (k = 1.5, λ = 1): P(X ≥ 1.5)', '>=', 1.5)),
    '<div></div>',
  ], 3)}
`;

  return [cap7, cap8].join('\n');
}
