/* Rutas, retrato de caracteres, transición, lector y desplazamiento. */
const $ = s => document.querySelector(s);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;
const vista = $('#vista');

/* ---------- retrato ---------- */
let cv;
const mouse = {x: -999, y: -999};
let zonaFigura = null;   /* dónde está su cara, para que la red del fondo no la cruce */
let W, H, paso, puntos = [], humo = [], animando = 0, enPantalla = true;

/* Spider-Man hacker: hacker.svg, dibujo propio que genera importar/figura.py.
   Los colores del dibujo dicen qué es cada cosa: gris = ropa, rojo = traje, celeste = lentes, verde = emblema del portátil. */
const foto = new Image(); foto.src = 'hacker.svg';
const GRIS = 0, ROJO = 1, EMBLEMA = 2, LENTE = 3, CODIGO = '01{}<>/$#;=x', DENSO = '#8%$0B&@', RAMPA = '.:-=+*#%@';

/* cómo se dibujan las letras: letras.js */
document.fonts?.addEventListener('loadingdone', () => { LETRAS.olvidar(); });

function ubicar() {
  /* escritorio: a la derecha y apoyado abajo; pantalla angosta: centrado arriba, con el texto debajo */
  const lado = alLado(); let alto = lado ? Math.min(H * .94, W * .54, 980) : Math.min(H * .47, W * .9);
  /* se corre un poco a la izquierda si la camita de Zeus le taparía el guante */
  const suelta = 'centro' in cv.dataset; if (suelta) alto = Math.min(W, H);
  const cx = suelta || !lado ? W / 2 : Math.max(W * .66, Math.min(W * .7, W - 250 - alto * .35)), base = suelta ? (H + alto) / 2 : lado ? H : 36 + alto, u = alto / 1000;
  zonaFigura = {x: cx, y: base - alto * .6, r: alto * .42, izq: cx - alto / 2, arriba: base - alto, u};
}
/* lee un dibujo hecho en el recuadro de la figura (con un margen); lo de fuera está vacío y leerlo costaría de más */
function leer(dibuja) {
  const {izq, arriba, u} = zonaFigura, m = 80 * u, x = Math.max(0, Math.floor(izq - m)), y = Math.max(0, Math.floor(arriba - m)), w = Math.max(1, Math.min(W, Math.ceil(izq + 1000 * u + m)) - x), h = Math.max(1, Math.min(H, Math.ceil(arriba + 1000 * u + m)) - y);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d', {willReadFrequently: true}); g.translate(izq - x, arriba - y); dibuja(g, u); return {d: g.getImageData(0, 0, w, h).data, x, y, w, h};
}
/* recorre la rejilla de letras que cae en ese recuadro: sitio de la letra y sitio de su píxel */
function rejilla({x, y, w, h}, f) {
  const a = paso * .75; for (let py = Math.ceil(y / paso) * paso; py < y + h; py += paso) for (let c = Math.ceil(x / a); c * a < x + w; c++) f(c * a, py, ((py - y) * w + (c * a | 0) - x) * 4);
}

/* ---------- las mismas letras forman otra figura (formas.js) ----------
   'hacker' es Spider-Man, tal cual. Para las demás, cada letra recibe un destino nuevo; las que sobran se apagan y, si faltan, nacen más. */
let forma = 'hacker', previa = 'hacker', gastadas = {};
/* luz (o tinta, de día) → qué letra y cuánto se marca. De día todo lo dibujado se ve: nada se invierte, así no se pierden los tonos medios */
const nivel = l => Math.min(8, l * 9 | 0), nivelDia = (rojo, l) => nivel(rojo ? .45 + .55 * l : l), deNoche = (rojo, l) => l < .09 ? 0 : rojo ? .3 + .7 * l : .16 + .84 * l ** 1.5, deDia = (rojo, l) => l < .09 ? 0 : rojo ? .7 + .3 * l : .32 + .68 * l;
const trazar = (n, dia) => leer((g, u) => { g.scale(u, u); g.translate(45, 25); g.scale(.91, .91); FORMAS[n](g, dia); });
let medias = {};   /* figuras a medio preparar: ya leídas de noche o de día */
const alDia = () => { const de = [W, H, paso, zonaFigura.izq].join(); if (gastadas.de !== de) { gastadas = {de}; medias = {}; } };
function blancos(n) {
  alDia(); if (gastadas[n]) return gastadas[n];
  const l = [], noche = medias[n + 0] || trazar(n, false), {d} = noche, {d: D} = medias[n + 1] || trazar(n, true), color = FORMAS[n].color;   /* los logos de las plataformas conservan sus colores */
  delete medias[n + 0]; delete medias[n + 1];
  rejilla(noche, (px, py, i) => {
    const r = d[i], v = d[i + 1]; if (d[i + 3] < 100 && D[i + 3] < 100) return; const luz = d[i + 3] < 100 ? 0 : r / 255, luz2 = D[i + 3] < 100 ? 0 : D[i] / 255; if (!color && luz < .09 && luz2 < .09) return;
    if (color) {   /* de noche, los tonos oscuros se aclaran para que se lean sobre negro; de día, letras llenas */
      const tinte = (d, i, f) => (Math.min(255, d[i + 2] * f) | 0) << 16 | (Math.min(255, d[i + 1] * f) | 0) << 8 | (Math.min(255, d[i] * f) | 0) || 2, m = Math.max(r, v, d[i + 2], 1), brillo = m / 255, de = d[i + 3] < 100 ? 0 : 1, dia = D[i + 3] < 100 ? 0 : 1;
      l.push({x: px, y: py, tono: tinte(d, i, (90 + m * .65) / m), dia: tinte(D, i, 1), c: 3 + (brillo * 5.9 | 0), c2: 8, a: de * (.35 + .65 * brillo), a2: dia}); return;
    }
    const rojo = r - v > 45 && luz > 0, rojo2 = D[i] - D[i + 1] > 45 && luz2 > 0;
    l.push({x: px, y: py, rojo, rojo2, c: nivel(luz), c2: nivelDia(rojo2, luz2), a: deNoche(rojo, luz), a2: deDia(rojo2, luz2)});
  });
  if (l.length) gastadas[n] = l; return l;
}
/* en los ratos libres deja listas las demás figuras de la página, de a un paso: así pasar de una a otra no da tirones */
const libre = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 1500}) : setTimeout(f, 60);
let encargo = 0;
async function adelantar() {
  const mio = ++encargo, sigue = ms => new Promise(r => setTimeout(() => libre(r), ms)).then(() => mio === encargo && visible());
  for (const n of [...vista.querySelectorAll('.tramo')].flatMap(e => e.dataset.forma.split(' '))) {
    if (n === 'hacker' || gastadas[n]) continue; await FORMAS.espera(n); if (!await sigue(90)) return;
    for (const dia of [0, 1]) { if (!await sigue(90)) return; alDia(); if (!gastadas[n]) medias[n + dia] ||= trazar(n, !!dia); }
    if (!await sigue(90)) return; blancos(n);
  }
}
/* de izquierda a derecha, con algo de desorden. Los índices viajan dentro del número: ordenar números es mucho más rápido */
const enOrden = (l, ruido) => { const k = new Float64Array(l.length); for (let i = 0; i < l.length; i++) k[i] = Math.max(0, Math.round((l[i].x + Math.random() * ruido + 2000) * 32)) * 65536 + i; k.sort(); return Array.from(k, v => l[v % 65536]); };
function formar(n, ya = reducido) {
  if (n === forma && !ya) return; previa = forma; forma = n; if (!cv || !puntos.length) return;
  const T = n === 'hacker' ? null : blancos(n), ahora = performance.now(), ruido = W * .22;
  if (T && !T.length) { const mio = cv; FORMAS.espera(n).then(() => { if (forma === n && cv === mio && blancos(n).length) { forma = previa; formar(n, ya); } }); return; }   /* su imagen aún no llega */
  if (T) while (puntos.length < T.length) { const q = puntos[Math.random() * puntos.length | 0]; puntos.push({hx: q.hx, hy: q.hy, x: q.x, y: q.y, vx: 0, vy: 0, tipo: GRIS, c: 4, c2: 4, a: .4, a2: .4, giro: 0, mano: 0, extra: true, al: 0}); }
  const M = T && enOrden(T, ruido);
  let antes = -1;
  enOrden(puntos, ruido).forEach((p, i) => {
    if (T) { const j = Math.floor(i * M.length / puntos.length); p.prox = j === antes ? {...M[j], sobra: true} : M[j]; antes = j; } else p.prox = null;
    if (ya) { p.t = p.prox; p.cuando = 0; p.al = (p.t ? p.t.sobra : p.extra) ? 0 : 1; p.x = p.t ? p.t.x : p.hx; p.y = p.t ? p.t.y : p.hy; } else p.cuando = ahora + Math.random() * 320;
  });
  if (reducido) cuadro();
}

/* Spider-Man en letras; se lee una vez por tamaño y luego se copia */
let moldes = new Map();
function hacker() {
  const clave = [W, H, paso, zonaFigura.izq, foto.complete && foto.naturalWidth].join(); if (moldes.has(clave)) return moldes.get(clave);
  const {izq, arriba, u} = zonaFigura, col = {}, l = [], hay = foto.complete && foto.naturalWidth, z = leer((g, u) => { if (hay) g.drawImage(foto, 0, 0, 1000 * u, 1000 * u); }), {d} = z;
  rejilla(z, (px, py, i) => {
    const r = d[i], v = d[i + 1], b = d[i + 2]; if (d[i + 3] < 100) return;
    const tipo = v - b > 60 ? EMBLEMA : b - r > 60 ? LENTE : r - v > 45 ? ROJO : GRIS, luz = (tipo === ROJO ? r : v) / 255; if (luz < .09) return;
    const k = Math.min(8, luz * 9 | 0), linea = !tipo && luz > .8,   /* contornos: se marcan en los dos temas */
      dx = (px - izq) / u, dy = (py - arriba) / u;
    const p = {hx: px, hy: py, x: px, y: py, vx: 0, vy: 0, tipo,
      /* oscuro: lo iluminado brilla; claro: al revés, como dibujo a lápiz (el rojo es rojo en los dos) */
      c: k, c2: tipo || linea ? k : 8 - k, a: tipo ? .3 + .7 * luz : .16 + .84 * luz ** 1.5, a2: tipo ? .55 + .45 * luz : linea ? .95 : .3 + .7 * (1 - luz) ** 1.25,
      /* la cara gira más que la capucha; el cuerpo y el portátil quedan quietos */
      giro: ((dx - 500) / 212) ** 2 + ((dy - 420) / 305) ** 2 < 1 ? 1 : dy < 690 ? .4 : 0,
      mano: tipo === ROJO && dy > 870 ? (dx < 500 ? -1 : 1) : 0, al: 1, t: null, prox: null, cuando: 0, extra: false, ojo: 0, f: 0, n: 0};
    if (tipo === LENTE) { p.f = py / paso | 0; p.n = px * 7 | 0; const e = col[px] ||= {a: py, b: py, l: []}; e.b = py; e.l.push(p); }
    l.push(p);
  });
  /* a qué altura del lente está cada punto: así se entrecierra */
  Object.values(col).forEach(({a, b, l}) => l.forEach(p => p.ojo = Math.abs((p.hy - (a + b) / 2) / ((b - a) / 2 || 1))));
  l.sort((p, q) => p.tipo - q.tipo); if (hay) { if (moldes.size > 5) moldes.clear(); moldes.set(clave, l); } return l;
}
/* las letras llegan cayendo, cada una por su columna */
const deArriba = y => y - H * (.3 + Math.random() * .9);
let cajaCv = {left: 0, top: 0}; const ubicarCv = () => { if (cv?.isConnected) cajaCv = cv.getBoundingClientRect(); };
addEventListener('scroll', ubicarCv, {passive: true});
function armar() {
  const huellas = forma !== 'hacker' || previa !== 'hacker' ? puntos.filter(p => p.al > .04).map(p => [p.x, p.y]) : [];
  LETRAS.medir(cv); W = cv.width; H = cv.height; paso = W < 700 ? 4 : H > 880 ? 7 : 6; humo = [];
  ubicar(); ubicarCv(); puntos = hacker().map(p => ({...p, x: p.hx, y: reducido ? p.hy : deArriba(p.hy)}));
  if (huellas.length) puntos.forEach(p => { [p.x, p.y] = huellas[Math.random() * huellas.length | 0]; });
  if (forma !== 'hacker') { const n = forma; formar(n, true); if (!reducido) puntos.forEach(p => { if (huellas.length) [p.x, p.y] = huellas[Math.random() * huellas.length | 0]; else p.y = deArriba(p.y); }); }
}

let mx = 0, my = 0, abierto = 1, atento = 0;
let tintas = [], temaVisto = null;
/* f: cuánto tiempo pasó, en sesentavos de segundo. Con tirones, los resortes dan varios pasos chicos: se ve igual de rápido y no se descontrola */
/* las figuras de figuras.js se mueven mientras se ven: antes de cada cuadro se cambia el sitio y la luz de sus letras */
let enEscena = '', nace = 0;
function animar() {
  if (forma !== enEscena) { enEscena = forma; nace = performance.now(); }
  const mueve = FORMAS[forma]?.mueve, l = gastadas[forma]; if (!mueve || !l || reducido) return;
  const {izq, arriba, u} = zonaFigura, s = (performance.now() - nace) / 1000; let q; const p = {a: (X, Y) => { q.x = izq + (45 + .91 * X) * u; q.y = arriba + (25 + .91 * Y) * u; }};
  for (q of l) {
    if (q.X === undefined) { q.X = ((q.x - izq) / u - 45) / .91; q.Y = ((q.y - arriba) / u - 25) / .91; q.r0 = q.rojo; q.lz = q.rojo ? (q.a - .3) / .7 : q.a <= .16 ? 0 : ((q.a - .16) / .84) ** (1 / 1.5); }
    mueve(q, s, p);
  }
}
function cuadro(f = 1) {
  animar();
  if (temaVisto !== raiz.dataset.tema) { temaVisto = raiz.dataset.tema; const e = getComputedStyle(raiz); tintas = ['--texto', '--alerta'].map(v => e.getPropertyValue(v).trim()); }
  const veces = Math.max(1, Math.ceil(f / 1.25)), h = f / veces, frenoA = .8 ** h, frenoB = .84 ** h, llega = a => 1 - (1 - a) ** f, {letra} = LETRAS;
  const radio = Math.min(110, W * .18), claro = raiz.dataset.tema === 'claro', s = reducido ? 0 : performance.now() / 1000;
  const {x: fx, y: fy, r: fr, izq, arriba, u} = zonaFigura, hay = mouse.x > -900, lejos = Math.hypot(mouse.x - fx, mouse.y - fy);
  LETRAS.moldear([[RAMPA + DENSO, paso + 1, true], [CODIGO, Math.max(9, 17 * u)]], tintas); LETRAS.empezar();
  const boton = performance.now() < atento;   /* al cambiar el tema se vuelve hacia el interruptor */
  /* mira hacia el mouse; entrecierra los lentes si se lo acercan y parpadea cada tanto */
  if (!reducido) {
    mx += ((boton ? 1 : hay ? Math.max(-1, Math.min(1, (mouse.x - fx) / (W * .4))) : Math.sin(s * .5) * .35) - mx) * llega(boton ? .14 : .06);
    my += ((boton ? -1 : hay ? Math.max(-1, Math.min(1, (mouse.y - fy) / (H * .5))) : Math.sin(s * .37) * .25) - my) * llega(boton ? .14 : .06);
    abierto += ((s % 5.3 < .16 ? .06 : hay && lejos < fr * 1.1 ? .55 : 1) - abierto) * llega(.35);
  }
  const gx = mx * 26 * u, gy = my * 18 * u + Math.sin(s * 1.6) * 2 * u, late = reducido ? 1 : .72 + .28 * Math.sin(s * 2.2);
  const tecla = [-1, 1].map(m => reducido ? 0 : Math.max(0, Math.sin(s * 13 + m * 1.6)) * (Math.sin(s * 1.1 + m) > -.5 ? -9 : 0) * u);
  let tipo = -2, fila = 0;
  /* la luz que baja por la figura la enciende: la punta va en blanco y cambia la letra; la estela solo la aviva */
  GOTAS.ahora(); const {left: ox, top: oy} = cajaCv, {pulso} = GOTAS;
  const pinta = (i, tinta, a, x, y) => { const z = reducido ? 0 : pulso(x + ox, y + oy); if (!z) return letra(i, tinta, a, x, y); const punta = z > .74 && tinta < 2; letra(punta ? RAMPA.length + (Math.random() * DENSO.length | 0) : i, punta ? 0 : tinta, a + (1 - a) * z * .8, x, y); };
  const reloj = performance.now(), flota = reducido ? 0 : Math.sin(s * 1.1) * 7 * u, apaga = llega(.1);
  /* un resorte hacia (a, b); el mouse aparta las letras que tiene cerca */
  const tirar = (p, a, b, k, freno) => {
    let ex = 0, ey = 0; if (hay) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < radio && d > 1) { const e = (1 - d / radio) * 3 / d; ex = dx * e; ey = dy * e; } }
    for (let i = 0; i < veces; i++) { p.vx = (p.vx + ((a - p.x) * k + ex) * h) * freno; p.vy = (p.vy + ((b - p.y) * k + ey) * h) * freno; p.x += p.vx * h; p.y += p.vy * h; }
  };
  for (const p of puntos) {
    if (p.cuando && reloj > p.cuando) { p.t = p.prox; p.cuando = 0; }
    const q = p.t; p.al += (((q ? q.sobra : p.extra) ? 0 : 1) - p.al) * apaga;
    if (q) {
      tirar(p, q.x, q.y, .055, frenoA); if (p.al < .04) continue;
      /* en pleno viaje son código suelto; al llegar, dibujan. Lo rojo se mueve un poco más: da profundidad */
      const viaja = Math.abs(p.vx) + Math.abs(p.vy) > 3.2, rojo = claro ? q.rojo2 : q.rojo, a = claro ? q.a2 : q.a, hondo = rojo ? .8 : .4; if (!a) continue;
      pinta(viaja ? RAMPA.length + (p.hx + p.hy | 0) % DENSO.length : claro ? q.c2 : q.c, q.tono ? claro ? q.dia : q.tono : +!!rojo, (viaja ? .55 : a * (rojo ? .8 + .2 * late : 1)) * p.al, p.x + gx * hondo, p.y + gy * hondo + flota); continue;
    }
    if (p.al < .04) { p.x = p.hx; p.y = p.hy; continue; }
    if (p.tipo !== tipo) { tipo = p.tipo; fila = +(tipo === ROJO || tipo === EMBLEMA); }
    tirar(p, p.hx, p.hy, .035, frenoB);
    const X = p.x + gx * p.giro, Y = p.y + gy * p.giro + (p.mano ? tecla[p.mano < 0 ? 0 : 1] : 0);
    if (tipo === LENTE) {
      if (p.ojo > abierto) continue;
      /* código reflejado que sube por los lentes; de día el lente queda en blanco con el código tenue */
      letra(RAMPA.length + (p.n + p.f + (s * 9 | 0)) * 5 % DENSO.length, fila, (claro ? .2 : .82 + .18 * ((p.f + p.n) % 3 / 2)) * p.al, X, Y); continue;
    }
    pinta(claro ? p.c2 : p.c, fila, (tipo === EMBLEMA ? late : claro ? p.a2 : p.a) * p.al, X, Y);
  }
  /* código que sale de la pantalla y sube */
  if (!reducido) {
    if (forma === 'hacker' && humo.length < 34 && Math.random() < .35 * f) humo.push({x: izq + (300 + Math.random() * 400) * u, y: arriba + 745 * u, v: (.35 + Math.random() * .6) * u * 2.2, c: Math.random() * CODIGO.length | 0, t: 0, r: Math.random() < .3});
    humo = humo.filter(o => (o.t += .009 * f) < 1);
    for (const o of humo) { o.y -= o.v * f; letra(RAMPA.length + DENSO.length + o.c, +o.r, Math.sin(o.t * Math.PI) * .85, o.x + Math.sin(o.t * 7 + o.x) * 3, o.y); }
  }
  LETRAS.terminar();
}
const visible = () => enPantalla && !!cv && cv.isConnected;
/* con tarjeta gráfica, a todo lo que dé la pantalla; sin ella, unas 60-70 veces por segundo y siempre a intervalos parejos */
let ultimo = 0; const turnoLetras = RITMO(.45);
function bucle(t) { if (!visible()) { animando = 0; return; } turnoLetras(t, LETRAS.grafica ? 0 : 9.5, () => { cuadro(ultimo ? Math.min(6, (t - ultimo) * .06) : 1); ultimo = t; }); animando = requestAnimationFrame(bucle); }
function seguir() { if (reducido) { if (cv && cv.isConnected) cuadro(); } else if (!animando && visible()) { ultimo = 0; animando = requestAnimationFrame(bucle); } }
const mirarRetrato = new IntersectionObserver(e => { enPantalla = e[e.length - 1].isIntersecting; seguir(); });

function montarRetrato() {
  cv = LETRAS.montar($('#retrato')); enPantalla = true;
  const zona = $('#inicio') || cv;   /* en el inicio también mira si el mouse está sobre el texto */
  zona.onpointermove = e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
  zona.onpointerleave = zona.onpointerup = zona.onpointercancel = () => { mouse.x = mouse.y = -999; };
  mirarRetrato.disconnect(); mirarRetrato.observe($('#inicio') || cv);
  armar(); seguir(); if (!reducido) setTimeout(adelantar, 1100);
  if (!foto.complete) foto.addEventListener('load', () => { if (cv && cv.isConnected) { armar(); seguir(); } }, {once: true});
}

addEventListener('retrato', () => { if (cv) montarRetrato(); });

/* ---------- páginas ---------- */
const enlace = p => `#/post/${p.id}`;
const migas = (...partes) => `<p class="migas"><a href="#/" aria-label="${t('inicio')}"><i data-icono="casa"></i></a>${partes.map(t => `<i data-icono="flecha"></i><span>${t}</span>`).join('')}</p>`;
/* las secciones y filas aparecen al llegar a ellas */
const alVer = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
  e.target.style.transitionDelay = i * 60 + 'ms'; e.target.classList.add('ver'); alVer.unobserve(e.target);
}), {rootMargin: '0px 0px -8% 0px'});
function aparecer() {
  alVer.disconnect(); if (reducido) return;
  vista.querySelectorAll('.pieza').forEach(e => { e.classList.add('rev'); alVer.observe(e); });
}

/* ---------- contenido real: contenido/<id>.js y contenido/en/<id>.js, generados por importar/importar.rb ---------- */
const clave = id => enIngles(id) ? 'en/' + id : id;   /* lo que aún no está traducido se ve en español, con un aviso */
const cargando = {};
const cargar = id => B4.cuerpo[id] ? Promise.resolve() : cargando[id] ||= new Promise(fin => {
  const s = document.createElement('script'); s.src = `contenido/${id}.js`;
  s.onload = s.onerror = () => { if (!B4.cuerpo[id]) delete cargando[id]; fin(); };
  document.head.appendChild(s);
});
const cuerpo = id => `<div class="cuerpo">${B4.cuerpo[clave(id)] || `<p class="sub">${t('cargando')}</p>`}</div>`;
const soloEs = id => LANG === 'en' && !enIngles(id) ? `<p class="aviso">${t('solo es')}</p>` : '';
const articulo = p => `<main class="pagina lectura"><nav id="indice" aria-label="${t('indice')}"></nav><div class="texto">${migas(`<a href="#/blog">${t('nav.blog')}</a>`, `<a href="#/blog/${p.s}">${seccion(p.s).n}</a>`, corto(p).toLowerCase())}
  <h1>${titulo(p)}</h1><p class="sub">${p.f} · ${seccion(p.s).n}<span class="minutos"></span></p><p class="temas">${p.tags.filter((g, i) => p.tags.findIndex(o => etiqueta(o) === etiqueta(g)) === i).map(g => `<a href="#/blog" data-tag="${etiqueta(g)}">#${etiqueta(g)}</a>`).join(' ')}</p>
  <div class="acciones"><button type="button" id="compartir"><i data-icono="enlace"></i><span>${t('copiar enlace')}</span></button></div>
  ${LECTURA.ficha(p)}
  <p class="entrada">${desc(p)}</p>${soloEs(p.id)}
  ${cuerpo(p.id)}${EXTRAS.sigue(p)}</div></main>`;

async function copiar(boton, texto) {
  const s = boton.querySelector('span'), antes = s.dataset.antes ||= s.textContent;
  try { await navigator.clipboard.writeText(texto); s.textContent = t('copiado'); } catch { s.textContent = t('falla'); }
  clearTimeout(boton.vuelta); boton.vuelta = setTimeout(() => s.textContent = antes, 1500);
}
let titulos = [];
const anchoIndice = matchMedia('(min-width:1240px)');
anchoIndice.addEventListener('change', () => { const d = $('#indice details'); if (d) d.open = anchoIndice.matches; });
/* bloques de código, enlaces internos y etiquetas de lenguaje del contenido importado */
function vestir() {
  vista.querySelectorAll('.cuerpo pre').forEach(pre => {
    const caja = pre.closest('div[class*="language-"]') || pre, len = /language-(\w+)/.exec(caja.className)?.[1];
    const b = document.createElement('div'); b.className = !len || /^(text|plaintext)$/.test(len) ? 'codigo salida' : 'codigo';
    b.innerHTML = `<div><span>${!len || /^(text|plaintext)$/.test(len) ? t('texto') : len}</span><button type="button" class="copiar"><i data-icono="copiar"></i><span>${t('copiar')}</span></button></div>`;
    caja.replaceWith(b); b.append(pre);
  });
  vista.querySelectorAll('.copiar').forEach(b => b.onclick = () => copiar(b, b.closest('.codigo').querySelector('code').textContent));
  pintarIconos(vista.querySelector('.cuerpo'));
}
function montarPost(p) {
  vestir();
  titulos = [...vista.querySelectorAll('.cuerpo > h2')].filter(h => !/^(Índice|Contents)$/.test(h.textContent));
  /* ancho: columna a la derecha, siempre abierta; angosto: barra plegable bajo la cabecera */
  const indice = $('#indice'); indice.innerHTML = `<details><summary><span>${t('indice')}</span><em></em><small></small></summary><div class="lista"><i></i></div></details>`;
  const caja = indice.firstChild, lista = indice.querySelector('.lista'); caja.open = anchoIndice.matches; indice.hidden = !titulos.length;
  /* si la página cambia de alto en pleno viaje (llega la fuente o una imagen), al terminar se reacomoda;
     si el lector se movió por su cuenta, no se toca */
  let viaje = 0;
  const ir = h => {
    const mio = ++viaje, alto = () => h.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(h).scrollMarginTop), meta = alto();
    h.scrollIntoView({behavior: reducido ? 'auto' : 'smooth'});
    addEventListener('scrollend', () => {
      if (mio === viaje && h.isConnected && Math.abs(scrollY - meta) < 3 && Math.abs(alto() - meta) > 2) ir(h);
    }, {once: true});
  };
  titulos.forEach((h, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.title = h.textContent.replace(/ \(\d+ pts\)$/, ''); b.textContent = LANG === 'en' ? b.title.replace(/^(\d+ — .+?) \([^()]*\)$/, '$1') : b.title;   /* en inglés, «Galletas (Cookies)» se lista como «Galletas» */ b.onclick = () => { if (!anchoIndice.matches) caja.open = false; ir(h); }; lista.appendChild(b);
    const a = document.createElement('button'); a.type = 'button'; a.className = 'ancla'; a.textContent = '#'; a.setAttribute('aria-label', t('copiar enlace') + ': ' + h.textContent); a.title = t('copiar enlace'); h.appendChild(a);
    /* va a la sección, deja su dirección en la barra y la copia */
    a.onclick = async () => {
      ir(h); history.replaceState(null, '', EXTRAS.aSeccion(p.id, i + 1));
      try { await navigator.clipboard.writeText(EXTRAS.enlaceDe(p, i + 1)); a.textContent = '✓ ' + t('copiado'); } catch { a.textContent = t('falla'); }
      clearTimeout(a.vuelta); a.vuelta = setTimeout(() => a.textContent = '#', 1500);
    };
  });
  $('#compartir').onclick = e => copiar(e.currentTarget, EXTRAS.enlaceDe(p));
  EXTRAS.post(p);
}

/* ---------- transición entre páginas: fundido suave ---------- */
const tc = $('#transicion');
function barrido(tapar, ms) {
  return new Promise(fin => {
    let hecho = false;
    const terminar = () => { if (hecho) return; hecho = true; fin(); };
    const a = tc.animate([{opacity: tapar ? 0 : 1}, {opacity: tapar ? 1 : 0}], {duration: ms * .55, easing: 'ease', fill: 'forwards'});
    a.onfinish = terminar;
    setTimeout(terminar, ms + 200); /* por si la pestaña está oculta y no hay cuadros */
  });
}

/* ---------- rutas ---------- */
/* qué archivo de contenido necesita la dirección actual */
const pide = () => {
  const [ruta, id] = location.hash.replace(/^#\/?/, '').split('/');
  return ruta === 'post' && B4.posts.some(o => o.id === id) ? clave(id) : '';
};
let leido = {};   /* al volver de un writeup, la lista se abre en su portada (id), con el filtro que tenía */
const aLaVista = cuales => { const e = leido.id && [...vista.querySelectorAll(cuales)].find(o => o.dataset.id === leido.id && !o.hidden); if (e && e.getBoundingClientRect().bottom > innerHeight) e.scrollIntoView({block: 'center', behavior: 'instant'}); };
/* una dirección que no existe muestra el 404, no el inicio */
const existe = (ruta, id) => !/^#\/./.test(location.hash) || (ruta === 'post' ? B4.posts.some(o => o.id === id) : ruta === 'blog' ? !id || B4.plataformas.some(s => s.id === id) : ruta === 'proyectos' ? !id || /^(retos|taller)$/.test(id) : ruta === 'about' && !id);
/* sigue: al cambiar de idioma, el inicio se queda en la escena en que estaba */
let pintada = '';
const sinSeccion = () => location.hash.split('/').slice(0, 3).join('/');
function pintar(sigue = false) {
  pintada = sinSeccion();
  const [ruta, id] = location.hash.replace(/^#\/?/, '').split('/');
  const p = ruta === 'post' && B4.posts.find(o => o.id === id), falta = pide();
  if (falta && !B4.cuerpo[falta]) cargar(falta).then(() => { if (pide() === falta && B4.cuerpo[falta]) pintar(); });
  const s = ruta === 'blog' && SECCIONES.find(o => o.id === id), perdida = !existe(ruta, id), portada = !perdida && !p && !['blog', 'proyectos', 'about'].includes(ruta);
  titulos = []; cv = null; soltar.splice(0).forEach(f => f());
  if (perdida) vista.innerHTML = nada();
  else if (p) vista.innerHTML = articulo(p);
  else if (s) vista.innerHTML = plataforma(s);
  else if (ruta === 'blog') vista.innerHTML = blog();
  else if (ruta === 'proyectos') vista.innerHTML = proyectos();
  else if (ruta === 'about') vista.innerHTML = about();
  else vista.innerHTML = inicio();
  document.body.classList.toggle('en-inicio', portada); document.body.classList.remove('solo-mascara');
  pintarIconos(vista); aparecer();
  scrollTo({top: 0, behavior: 'instant'});
  document.title = perdida ? '404 | b4rp' : p ? titulo(p) + ' | b4rp' : s ? s.n + ' | b4rp' : ['blog', 'proyectos', 'about'].includes(ruta) ? t('nav.' + ruta) + ' | b4rp' : 'b4rp';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#/' + (p ? 'blog' : ruta)));
  if (perdida) leido = {};
  else if (p) { montarPost(p); leido = {...leido, s: p.s, id: p.id}; EXTRAS.llegar(); }
  else if (ruta === 'about') { ANIM.hilo($('.hitos')); caballero(); }
  else if (ruta === 'blog' && !s) { muro(); aLaVista('.destacado,.fila'); }
  else {
    /* las letras parten de la figura que se estaba viendo */
    previa = forma; if (!portada || !sigue) forma = s ? s.id : portada ? 'hacker' : 'escudo'; montarRetrato();
    if (s) { aLaVista('.tapa'); leido = {...leido, s: s.id}; } else { leido = {}; if (portada) escenas(sigue); else { comparador(); TALLER.montar(id); } }
  }
  alDesplazar(); dispatchEvent(new Event('pagina'));
}
let turno = 0;
async function navegar() {
  const mio = ++turno;
  cerrarMenu();
  /* otra sección del writeup que ya está abierto: solo se baja hasta ella */
  if (EXTRAS.numero() && sinSeccion() === pintada && titulos.length) { if (!reducido) barrido(false, 200); return EXTRAS.llegar(true); }
  if (reducido) return pintar();
  /* desde una portada, su imagen viaja hasta el writeup en lugar del fundido */
  const foto = EXTRAS.foto();
  if (foto && pide() && document.startViewTransition && !raiz.classList.contains('cambiando') && getComputedStyle(tc).opacity === '0') {
    await Promise.race([cargar(pide()), new Promise(r => setTimeout(r, 1200))]); if (mio !== turno) return;
    foto.style.viewTransitionName = 'portada'; raiz.classList.add('abriendo');
    const v = document.startViewTransition(() => { foto.style.viewTransitionName = ''; pintar(); const b = $('.ficha>img'); if (b) b.style.viewTransitionName = 'portada'; });
    v.ready.catch(() => {}); return v.finished.catch(() => {}).then(() => { const b = $('.ficha>img'); if (b) b.style.viewTransitionName = ''; raiz.classList.remove('abriendo'); });
  }
  await Promise.all([barrido(true, 450), pide() && Promise.race([cargar(pide()), new Promise(r => setTimeout(r, 2500))])]); if (mio !== turno) return;
  pintar(); await barrido(false, 500);
}
addEventListener('hashchange', navegar);

/* ---------- desplazamiento: progreso, índice y botón subir ---------- */
const barra = $('#progreso');
barra.innerHTML = '<i></i>';
function alDesplazar() {
  const leyendo = titulos.length > 0; $('#subir').hidden = scrollY < 400;
  if (!leyendo) { barra.firstChild.style.width = 0; return; }   /* fuera de los writeups no hay progreso ni índice que medir */
  const max = raiz.scrollHeight - innerHeight; barra.firstChild.style.width = (max > 0 ? Math.min(1, scrollY / max) : 1) * 100 + '%';
  let actual = 0; titulos.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) actual = i; });
  if (leyendo && max > 0 && scrollY >= max - 2) actual = titulos.length - 1;
  EXTRAS.avance(max > 0 ? Math.min(1, scrollY / Math.max(1, max - $('.sigue').offsetHeight - $('footer').offsetHeight)) : 1, actual);
  const marca = $('#indice .lista > i');
  if (marca && leyendo) {
    const b = $('#indice .lista').children[actual + 1];
    marca.style.cssText = `transform:translateY(${b.offsetTop}px);height:${b.offsetHeight}px`;
    $('#indice em').textContent = b.textContent; $('#indice small').textContent = `${actual + 1}/${titulos.length}`;
  }
  document.querySelectorAll('#indice button').forEach((b, i) => {
    if (i === actual && !b.classList.contains('on')) { const c = b.parentNode; c.scrollTop = b.offsetTop - c.clientHeight / 2; }   /* el índice largo acompaña la lectura */
    b.classList.toggle('on', i === actual);
  });
}
addEventListener('scroll', alDesplazar, {passive: true});
$('#subir').onclick = () => scrollTo({top: 0, behavior: reducido ? 'auto' : 'smooth'});
const cerrarMenu = () => { $('#nav').classList.remove('abierto'); $('#menu').setAttribute('aria-expanded', 'false'); };
$('#nav').onclick = e => { if (e.target.closest('a')) cerrarMenu(); };
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('abierto'));

/* ---------- tema: ver tema.js ---------- */
addEventListener('tema', () => { atento = performance.now() + 1300; if (cv) cuadro(); });

let pendiente; addEventListener('resize', () => { clearTimeout(pendiente); pendiente = setTimeout(() => { if (cv && cv.isConnected) { armar(); seguir(); } alDesplazar(); }, 200); });
/* ---------- idioma ---------- */
$('#idioma').onclick = () => ponerIdioma(LANG === 'es' ? 'en' : 'es');
/* las dos versiones tienen los mismos títulos: se vuelve a la misma sección y a la misma altura dentro de ella */
function lugar() {
  const linea = 100, marcas = () => { const c = vista.querySelector('.cuerpo'); return c ? [0, ...[...c.querySelectorAll('h2,h3')].map(h => h.getBoundingClientRect().top + scrollY), c.getBoundingClientRect().bottom + scrollY] : []; };
  const y = scrollY, m = marcas(), i = m.findLastIndex(v => v <= y + linea), k = i < 0 || i === m.length - 1 ? 0 : (y + linea - m[i]) / (m[i + 1] - m[i] || 1);
  return () => { const n = marcas(), igual = y > 0 && m.length > 2 && n.length === m.length && i < m.length - 1; scrollTo({top: igual ? n[i] + (n[i + 1] - n[i]) * k - linea : y, behavior: 'instant'}); };
}
let turnoIdioma = 0;
addEventListener('idioma', async () => {
  const mio = ++turnoIdioma, hash = location.hash, falta = pide();
  if (falta && !B4.cuerpo[falta]) await Promise.race([cargar(falta), new Promise(r => setTimeout(r, 2500))]);
  if (mio !== turnoIdioma) return;
  const volver = lugar(); pintar(true); if (hash === location.hash) volver();
});
/* el pie solo se anima mientras se ve */
new IntersectionObserver(e => $('footer').classList.toggle('vivo', e[e.length - 1].isIntersecting)).observe($('footer'));
traducirFijos();
pintarIconos(); pintar();
