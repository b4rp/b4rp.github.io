/* Rutas, retrato de caracteres, transición, lector y desplazamiento. */
const $ = s => document.querySelector(s);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;
const vista = $('#vista');

/* ---------- retrato ---------- */
let cv, x;
const mouse = {x: -999, y: -999};
let zonaFigura = null;   /* dónde está su cara, para que la red del fondo no la cruce */
let W, H, paso, puntos = [], humo = [], animando = 0, enPantalla = true;

/* Spider-Man hacker: hacker.svg, dibujo propio que genera importar/figura.py.
   Los colores del dibujo dicen qué es cada cosa: gris = ropa, rojo = traje, celeste = lentes, verde = emblema del portátil. */
const foto = new Image(); foto.src = 'hacker.svg';
const GRIS = 0, ROJO = 1, EMBLEMA = 2, LENTE = 3, CODIGO = '01{}<>/$#;=x', DENSO = '#8%$0B&@', RAMPA = '.:-=+*#%@';

/* La figura se compone píxel a píxel en memoria y se manda al lienzo de una vez: escribir miles de letras por cuadro
   (o copiarlas como imágenes) frenaba toda la página en equipos sin aceleración. Cada letra se dibuja una sola vez,
   en 16 posiciones de cuarto de píxel, para que la cabeza gire suave. */
const MARGEN = 24;
let letras = [], colores = [], claveMolde = '', imagen, pix, BW, BH, sucio = null;
function moldear(texto, rojo) {
  const clave = [paso, BW, texto, rojo].join(); if (clave === claveMolde) return; claveMolde = clave; letras = [];
  const w = paso + 6, h = paso * 2 + 6, m = document.createElement('canvas'); m.width = w; m.height = h;
  const g = m.getContext('2d', {willReadFrequently: true}); g.font = `700 ${paso + 1}px 'Space Mono', monospace`; g.textBaseline = 'top';
  for (const l of RAMPA + DENSO) for (let k = 0; k < 16; k++) {
    g.clearRect(0, 0, w, h); g.fillText(l, 2 + (k >> 2) / 4, 2 + (k & 3) / 4); const d = g.getImageData(0, 0, w, h).data, o = [], a = [];
    for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 10) { o.push(((i / w | 0) - 2) * BW + i % w - 2); a.push(d[i * 4 + 3]); }
    letras.push({o: Int32Array.from(o), a: Uint8Array.from(a)});
  }
  colores = [texto, rojo].map(c => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); const [r, v, b] = g.getImageData(0, 0, 1, 1).data; return b << 16 | v << 8 | r; });
}
document.fonts?.addEventListener('loadingdone', () => { claveMolde = ''; if (cv && cv.isConnected) nombres(); });

function figura() {
  const o = document.createElement('canvas'); o.width = W; o.height = H;
  const g = o.getContext('2d', {willReadFrequently: true});
  /* escritorio: a la derecha y apoyado abajo; pantalla angosta: centrado arriba, con el texto debajo */
  const lado = alLado(); let alto = lado ? Math.min(H * .94, W * .54, 980) : Math.min(H * .5, W * .94);
  /* se corre un poco a la izquierda si la camita de Zeus le taparía el guante */
  const suelta = 'centro' in cv.dataset; if (suelta) alto = Math.min(W, H);
  const cx = suelta || !lado ? W / 2 : Math.max(W * .66, Math.min(W * .7, W - 250 - alto * .35)), base = suelta ? (H + alto) / 2 : lado ? H : 36 + alto, u = alto / 1000;
  zonaFigura = {x: cx, y: base - alto * .6, r: alto * .42, izq: cx - alto / 2, arriba: base - alto, u};
  if (foto.complete && foto.naturalWidth) g.drawImage(foto, zonaFigura.izq, zonaFigura.arriba, alto, alto);
  return g.getImageData(0, 0, W, H).data;
}

/* el nombre de cada portada, lo más grande posible sin pisar la figura */
function nombres() {
  const lista = [...vista.querySelectorAll('.nombre')]; if (!lista.length || !zonaFigura) return;
  const lado = alLado(), izq = lista[0].getBoundingClientRect().left, hueco = lado ? zonaFigura.izq + 62 * zonaFigura.u - izq - 14 : W - 2 * izq, r = document.createRange();
  lista.forEach(e => { e.style.fontSize = '100px'; r.selectNodeContents(e); const w = r.getBoundingClientRect().width; e.style.fontSize = Math.min(lado ? Math.min(150, H * .24) : 84, hueco / w * 100).toFixed(1) + 'px'; });
}

/* ---------- las mismas letras forman otra figura (formas.js) ----------
   'hacker' es Spider-Man, tal cual. Para las demás, cada letra recibe un destino nuevo; las que sobran se apagan y, si faltan, nacen más. */
let forma = 'hacker', previa = 'hacker', gastadas = {}, nacio = 0;   /* nacio: cuándo empezó la figura de ahora */
/* luz (o tinta, de día) → qué letra y cuánto se marca. De día todo lo dibujado se ve: nada se invierte, así no se pierden los tonos medios */
const nivel = l => Math.min(8, l * 9 | 0), nivelDia = (rojo, l) => nivel(rojo ? .45 + .55 * l : l), deNoche = (rojo, l) => l < .09 ? 0 : rojo ? .3 + .7 * l : .16 + .84 * l ** 1.5, deDia = (rojo, l) => l < .09 ? 0 : rojo ? .7 + .3 * l : .32 + .68 * l;
function blancos(n) {
  const {izq, arriba, u} = zonaFigura, medidas = [W, H, izq].join(); if (gastadas.de !== medidas) gastadas = {de: medidas}; if (gastadas[n]) return gastadas[n];
  const l = [], leer = dibuja => { const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d', {willReadFrequently: true}); g.translate(izq, arriba); g.scale(u, u); g.translate(45, 25); g.scale(.91, .91); dibuja(g); return g.getImageData(0, 0, W, H).data; }, tinta = g => FORMAS[n](g, true);
  const d = leer(FORMAS[n]), vivo = FORMAS[n].vivo, color = FORMAS[n].aColor?.(), D = color ? d : leer(tinta);   /* las imágenes de Hack The Box conservan sus colores */
  for (let py = 0; py < H; py += paso) for (let px = 0; px < W; px += paso * .75) {
    const i = (py * W + (px | 0)) * 4, r = d[i], v = d[i + 1]; if (d[i + 3] < 100 && D[i + 3] < 100) continue; const luz = d[i + 3] < 100 ? 0 : r / 255, luz2 = D[i + 3] < 100 ? 0 : D[i] / 255; if (!color && luz < .09 && luz2 < .09) continue;
    if (color) {   /* de noche, aclarado para que se lea sobre negro; de día, letras llenas */
      const b = d[i + 2], m = Math.max(r, v, b, 1), brillo = m / 255, tinte = f => (Math.min(255, b * f) | 0) << 16 | (Math.min(255, v * f) | 0) << 8 | (Math.min(255, r * f) | 0) || 2;
      l.push({x: px, y: py, tono: tinte((90 + m * .65) / m), dia: tinte(.92), c: 3 + (brillo * 5.9 | 0), c2: 8, a: .35 + .65 * brillo, a2: 1}); continue;
    }
    const rojo = r - v > 45 && luz > 0, rojo2 = D[i] - D[i + 1] > 45 && luz2 > 0;
    l.push({x: px, y: py, X: ((px - izq) / u - 45) / .91, Y: ((py - arriba) / u - 25) / .91, l: luz, vivo, rojo, rojo2, c: nivel(luz), c2: nivelDia(rojo2, luz2), a: deNoche(rojo, luz), a2: deDia(rojo2, luz2)});
  }
  if (l.length) gastadas[n] = l; return l;
}
function formar(n, ya = reducido) {
  if (n === forma && !ya) return; previa = forma; forma = n; nacio = performance.now(); if (!cv || !puntos.length) return;
  const T = n === 'hacker' ? null : blancos(n), ahora = performance.now(), ruido = W * .22;
  if (T && !T.length) { const mio = cv; FORMAS.espera(n).then(() => { if (forma === n && cv === mio && blancos(n).length) { forma = previa; formar(n, ya); } }); return; }   /* su imagen aún no llega */
  if (T) while (puntos.length < T.length) { const q = puntos[Math.random() * puntos.length | 0]; puntos.push({hx: q.hx, hy: q.hy, x: q.x, y: q.y, vx: 0, vy: 0, tipo: GRIS, c: 4, c2: 4, a: .4, a2: .4, giro: 0, mano: 0, extra: true, al: 0}); }
  const orden = puntos.map(p => [p.x + Math.random() * ruido, p]).sort((a, b) => a[0] - b[0]), M = T && T.map(q => [q.x + Math.random() * ruido, q]).sort((a, b) => a[0] - b[0]);
  let antes = -1;
  orden.forEach(([, p], i) => {
    if (T) { const j = Math.floor(i * M.length / orden.length); p.prox = j === antes ? {...M[j][1], sobra: true} : M[j][1]; antes = j; } else p.prox = null;
    if (ya) { p.t = p.prox; p.cuando = 0; p.al = (p.t ? p.t.sobra : p.extra) ? 0 : 1; p.x = p.t ? p.t.x : p.hx; p.y = p.t ? p.t.y : p.hy; } else p.cuando = ahora + Math.random() * 320;
  });
  if (reducido) cuadro();
}

function armar() {
  const huellas = forma !== 'hacker' || previa !== 'hacker' ? puntos.filter(p => p.al !== 0).map(p => [p.x, p.y]) : [];
  W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; paso = W < 700 ? 4 : H > 880 ? 7 : 6; puntos = []; humo = [];
  BW = W + MARGEN * 2; BH = H + MARGEN * 2; imagen = x.createImageData(BW, BH); pix = new Uint32Array(imagen.data.buffer); sucio = null;
  const d = figura(), {izq, arriba, u} = zonaFigura, col = {};
  nombres();
  for (let py = 0; py < H; py += paso) for (let px = 0; px < W; px += paso * .75) {
    const i = (py * W + (px | 0)) * 4, r = d[i], v = d[i + 1], b = d[i + 2]; if (d[i + 3] < 100) continue;
    const tipo = v - b > 60 ? EMBLEMA : b - r > 60 ? LENTE : r - v > 45 ? ROJO : GRIS, luz = (tipo === ROJO ? r : v) / 255; if (luz < .09) continue;
    const k = Math.min(8, luz * 9 | 0), linea = !tipo && luz > .8,   /* contornos: se marcan en los dos temas */
      dx = (px - izq) / u, dy = (py - arriba) / u;
    const p = {hx: px, hy: py, x: reducido ? px : Math.random() * W, y: reducido ? py : Math.random() * H, vx: 0, vy: 0, tipo,
      /* oscuro: lo iluminado brilla; claro: al revés, como dibujo a lápiz (el rojo es rojo en los dos) */
      c: k, c2: tipo || linea ? k : 8 - k, a: tipo ? .3 + .7 * luz : .16 + .84 * luz ** 1.5, a2: tipo ? .55 + .45 * luz : linea ? .95 : .3 + .7 * (1 - luz) ** 1.25,
      /* la cara gira más que la capucha; el cuerpo y el portátil quedan quietos */
      giro: ((dx - 500) / 212) ** 2 + ((dy - 420) / 305) ** 2 < 1 ? 1 : dy < 690 ? .4 : 0,
      mano: tipo === ROJO && dy > 870 ? (dx < 500 ? -1 : 1) : 0};
    if (tipo === LENTE) { p.f = py / paso | 0; p.n = px * 7 | 0; const e = col[px] ||= {a: py, b: py, l: []}; e.b = py; e.l.push(p); }
    puntos.push(p);
  }
  /* a qué altura del lente está cada punto: así se entrecierra */
  Object.values(col).forEach(({a, b, l}) => l.forEach(p => p.ojo = Math.abs((p.hy - (a + b) / 2) / ((b - a) / 2 || 1))));
  puntos.sort((p, q) => p.tipo - q.tipo);
  if (huellas.length) puntos.forEach(p => { [p.x, p.y] = huellas[Math.random() * huellas.length | 0]; });
  if (forma !== 'hacker') { const n = forma; formar(n, true); if (!reducido) puntos.forEach(p => { [p.x, p.y] = huellas.length ? huellas[Math.random() * huellas.length | 0] : [Math.random() * W, Math.random() * H]; }); }
}

let mx = 0, my = 0, abierto = 1, atento = 0;
function cuadro() {
  const estilo = getComputedStyle(raiz), ver = n => estilo.getPropertyValue(n), texto = ver('--texto'), rojo = ver('--alerta');
  const radio = Math.min(110, W * .18), claro = raiz.dataset.tema === 'claro', s = reducido ? 0 : performance.now() / 1000;
  x.clearRect(0, 0, W, H); x.textBaseline = 'top'; moldear(texto, rojo);
  if (sucio) for (let f = sucio[1]; f < sucio[3]; f++) pix.fill(0, f * BW + sucio[0], f * BW + sucio[2]);
  let x0 = BW, y0 = BH, x1 = 0, y1 = 0;
  const letra = (i, fila, alfa, X, Y) => {
    X += MARGEN; Y += MARGEN; if (!(X >= 4 && Y >= 4 && X < BW - paso - 8 && Y < BH - paso * 2 - 8)) return;
    const cx = X | 0, cy = Y | 0, {o, a} = letras[i * 16 + ((X - cx) * 4 | 0) * 4 + ((Y - cy) * 4 | 0)], b = cy * BW + cx, c = fila < 2 ? colores[fila] : fila;
    for (let j = 0; j < o.length; j++) { const k = b + o[j], v = a[j] * alfa | 0; if (v > pix[k] >>> 24) pix[k] = v << 24 | c; }
    if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
  };
  const {x: fx, y: fy, r: fr, izq, arriba, u} = zonaFigura, hay = mouse.x > -900, lejos = Math.hypot(mouse.x - fx, mouse.y - fy);
  const boton = performance.now() < atento;   /* al cambiar el tema se vuelve hacia el interruptor */
  /* mira hacia el mouse; entrecierra los lentes si se lo acercan y parpadea cada tanto */
  if (!reducido) {
    mx += ((boton ? 1 : hay ? Math.max(-1, Math.min(1, (mouse.x - fx) / (W * .4))) : Math.sin(s * .5) * .35) - mx) * (boton ? .14 : .06);
    my += ((boton ? -1 : hay ? Math.max(-1, Math.min(1, (mouse.y - fy) / (H * .5))) : Math.sin(s * .37) * .25) - my) * (boton ? .14 : .06);
    abierto += ((s % 5.3 < .16 ? .06 : hay && lejos < fr * 1.1 ? .55 : 1) - abierto) * .35;
  }
  const gx = mx * 26 * u, gy = my * 18 * u + Math.sin(s * 1.6) * 2 * u, late = reducido ? 1 : .72 + .28 * Math.sin(s * 2.2);
  const tecla = [-1, 1].map(m => reducido ? 0 : Math.max(0, Math.sin(s * 13 + m * 1.6)) * (Math.sin(s * 1.1 + m) > -.5 ? -9 : 0) * u);
  let tipo = -1, fila = 0;
  const reloj = performance.now(), flota = reducido ? 0 : Math.sin(s * 1.1) * 7 * u; tipo = -2;
  for (const p of puntos) {
    if (p.cuando && reloj > p.cuando) { p.t = p.prox; p.cuando = 0; }
    const q = p.t; p.al = (p.al ?? 1) + (((q ? q.sobra : p.extra) ? 0 : 1) - (p.al ?? 1)) * .1;
    if (q) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < radio && d > 1) { const f = (1 - d / radio) * 3; p.vx += dx / d * f; p.vy += dy / d * f; }
      p.vx = (p.vx + (q.x - p.x) * .055) * .8; p.vy = (p.vy + (q.y - p.y) * .055) * .8; p.x += p.vx; p.y += p.vy; if (p.al < .04) continue;
      /* en pleno viaje son código suelto; al llegar, dibujan. Lo rojo se mueve un poco más: da profundidad */
      if (q.vivo) { q.vivo(q, reducido ? 3 : (reloj - nacio) / 1000, claro); q.rojo2 = q.rojo; q.c = nivel(q.l); q.c2 = nivelDia(q.rojo, q.l); q.a = deNoche(q.rojo, q.l); q.a2 = deDia(q.rojo, q.l); }
      const viaja = Math.abs(p.vx) + Math.abs(p.vy) > 3.2, rojo = claro ? q.rojo2 : q.rojo, a = claro ? q.a2 : q.a, hondo = rojo ? .8 : .4; if (!a) continue;
      letra(viaja ? RAMPA.length + (p.hx + p.hy | 0) % DENSO.length : claro ? q.c2 : q.c, q.tono ? claro ? q.dia : q.tono : +!!rojo, (viaja ? .55 : a * (rojo ? .8 + .2 * late : 1)) * p.al, p.x + gx * hondo, p.y + gy * hondo + flota); continue;
    }
    if (p.al < .04) { p.x = p.hx; p.y = p.hy; continue; }
    if (p.tipo !== tipo) { tipo = p.tipo; fila = +(tipo === ROJO || tipo === EMBLEMA); }
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < radio && d > 1) { const f = (1 - d / radio) * 3; p.vx += dx / d * f; p.vy += dy / d * f; }
    p.vx = (p.vx + (p.hx - p.x) * .035) * .84; p.vy = (p.vy + (p.hy - p.y) * .035) * .84;
    p.x += p.vx; p.y += p.vy;
    const X = p.x + gx * p.giro, Y = p.y + gy * p.giro + (p.mano ? tecla[p.mano < 0 ? 0 : 1] : 0);
    if (tipo === LENTE) {
      if (p.ojo > abierto) continue;
      /* código reflejado que sube por los lentes; de día el lente queda en blanco con el código tenue */
      letra(RAMPA.length + (p.n + p.f + (s * 9 | 0)) * 5 % DENSO.length, fila, (claro ? .2 : .82 + .18 * ((p.f + p.n) % 3 / 2)) * p.al, X, Y); continue;
    }
    letra(claro ? p.c2 : p.c, fila, (tipo === EMBLEMA ? late : claro ? p.a2 : p.a) * p.al, X, Y);
  }
  if (x1) { sucio = [Math.max(0, x0 - 3), Math.max(0, y0 - 3), Math.min(BW, x1 + paso + 6), Math.min(BH, y1 + paso * 2 + 6)]; x.putImageData(imagen, -MARGEN, -MARGEN, sucio[0], sucio[1], sucio[2] - sucio[0], sucio[3] - sucio[1]); } else sucio = null;
  /* código que sale de la pantalla y sube */
  if (!reducido) {
    if (forma === 'hacker' && humo.length < 34 && Math.random() < .35) humo.push({x: izq + (300 + Math.random() * 400) * u, y: arriba + 745 * u, v: (.35 + Math.random() * .6) * u * 2.2, c: CODIGO[Math.random() * CODIGO.length | 0], t: 0, r: Math.random() < .3});
    x.font = `${Math.max(9, 17 * u)}px 'Space Mono', monospace`;
    humo = humo.filter(h => (h.t += .009) < 1);
    for (const h of humo) { h.y -= h.v; x.globalAlpha = Math.sin(h.t * Math.PI) * .85; x.fillStyle = h.r ? rojo : texto; x.fillText(h.c, h.x + Math.sin(h.t * 7 + h.x) * 3, h.y); }
  }
  x.globalAlpha = 1;
}
const visible = () => enPantalla && !!cv && cv.isConnected;
/* como mucho unos 60 cuadros por segundo: en pantallas más rápidas no se acelera */
let ultimo = 0;
function bucle(t) { if (!visible()) { animando = 0; return; } if (t - ultimo > 14) { ultimo = t; cuadro(); } animando = requestAnimationFrame(bucle); }
function seguir() { if (reducido) { if (cv && cv.isConnected) cuadro(); } else if (!animando && visible()) animando = requestAnimationFrame(bucle); }
const mirarRetrato = new IntersectionObserver(e => { enPantalla = e[e.length - 1].isIntersecting; seguir(); });

function montarRetrato() {
  cv = $('#retrato'); x = cv.getContext('2d'); enPantalla = true;
  cv.onpointermove = e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
  cv.onpointerleave = cv.onpointerup = cv.onpointercancel = () => { mouse.x = mouse.y = -999; };
  mirarRetrato.disconnect(); mirarRetrato.observe($('#inicio') || cv);
  armar(); seguir();
  if (!foto.complete) foto.addEventListener('load', () => { if (cv && cv.isConnected) { armar(); seguir(); } }, {once: true});
}

/* ---------- voz interior: cambia las frases aquí ---------- */
let turnoVoz = 0;
async function hablar() {
  const mio = ++turnoVoz, el = $('#voz'), pausa = ms => new Promise(r => setTimeout(r, ms));
  const sigue = () => mio === turnoVoz && el.isConnected;
  const FRASES = t('voz');
  if (reducido) { el.textContent = FRASES[2]; return; }
  for (let i = 0; sigue(); i = (i + 1) % FRASES.length) {
    el.textContent = '';
    for (const c of FRASES[i]) { await pausa(45); if (!sigue()) return; el.textContent += c; }
    await pausa(2600);
  }
}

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
const articulo = p => `<main class="pagina lectura"><nav id="indice" aria-label="${t('indice')}"></nav><div class="texto">${migas(`<a href="#/blog">${t('nav.blog')}</a>`, corto(p).toLowerCase())}
  <h1>${titulo(p)}</h1><p class="sub">${p.f} · ${p.c}</p><p class="temas">${[...new Set(p.tags.map(etiqueta))].map(g => '#' + g).join(' ')}</p>
  <div class="acciones"><button type="button" id="compartir"><i data-icono="enlace"></i><span>${t('copiar enlace')}</span></button></div>
  <img class="banner ${p.c.toLowerCase()}" src="${enIngles(p.id)?.img || p.img}" alt="">
  <p class="entrada">${desc(p)}</p>${soloEs(p.id)}
  ${cuerpo(p.id)}</div></main>`;

async function copiar(boton, texto) {
  const s = boton.querySelector('span'), antes = s.dataset.antes ||= s.textContent;
  try { await navigator.clipboard.writeText(texto); s.textContent = t('copiado'); } catch { s.textContent = t('falla'); }
  clearTimeout(boton.vuelta); boton.vuelta = setTimeout(() => s.textContent = antes, 1500);
}
let titulos = [];
const anchoIndice = matchMedia('(min-width:1100px)');
anchoIndice.addEventListener('change', () => { const d = $('#indice details'); if (d) d.open = anchoIndice.matches; });
/* bloques de código, enlaces internos y etiquetas de lenguaje del contenido importado */
function vestir() {
  vista.querySelectorAll('.cuerpo pre').forEach(pre => {
    const caja = pre.closest('div[class*="language-"]') || pre, len = /language-(\w+)/.exec(caja.className)?.[1];
    const b = document.createElement('div'); b.className = 'codigo';
    b.innerHTML = `<div><span>${!len || /^(text|plaintext)$/.test(len) ? t('texto') : len}</span><button type="button" class="copiar"><i data-icono="copiar"></i><span>${t('copiar')}</span></button></div>`;
    caja.replaceWith(b); b.append(pre);
  });
  vista.querySelectorAll('.copiar').forEach(b => b.onclick = () => copiar(b, b.closest('.codigo').querySelector('code').textContent));
  pintarIconos(vista.querySelector('.cuerpo'));
}
function montarPost() {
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
  titulos.forEach(h => {
    const b = document.createElement('button'); b.type = 'button'; b.title = h.textContent.replace(/ \(\d+ pts\)$/, ''); b.textContent = LANG === 'en' ? b.title.replace(/^(\d+ — .+?) \([^()]*\)$/, '$1') : b.title;   /* en inglés, «Galletas (Cookies)» se lista como «Galletas» */ b.onclick = () => { if (!anchoIndice.matches) caja.open = false; ir(h); }; lista.appendChild(b);
    const a = document.createElement('button'); a.type = 'button'; a.className = 'ancla'; a.textContent = '#'; a.setAttribute('aria-label', t('ir') + ' ' + h.textContent); a.onclick = () => ir(h); h.appendChild(a);
  });
  $('#compartir').onclick = e => { const u = new URL(location); u.searchParams.set('lang', LANG); copiar(e.currentTarget, u.href); };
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
let leido = '';   /* al volver de un writeup, la lista abre en el suyo */
function pintar() {
  const [ruta, id] = location.hash.replace(/^#\/?/, '').split('/');
  const p = ruta === 'post' && B4.posts.find(o => o.id === id), falta = pide();
  if (falta && !B4.cuerpo[falta]) cargar(falta).then(() => { if (pide() === falta && B4.cuerpo[falta]) pintar(); });
  titulos = []; cv = null; soltar.splice(0).forEach(f => f());
  if (p) vista.innerHTML = articulo(p);
  else if (ruta === 'blog') vista.innerHTML = blog();
  else if (ruta === 'proyectos') vista.innerHTML = proyectos();
  else if (ruta === 'about') vista.innerHTML = about();
  else vista.innerHTML = inicio();
  pintarIconos(vista); aparecer();
  scrollTo({top: 0, behavior: 'instant'});
  document.title = p ? titulo(p) + ' | b4rp' : ['blog', 'proyectos', 'about'].includes(ruta) ? t('nav.' + ruta) + ' | b4rp' : 'b4rp';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('activo', a.getAttribute('href') === '#/' + (p ? 'blog' : ruta)));
  if (p) { montarPost(); leido = p.id; }
  else if (ruta === 'about') ANIM.hilo($('.hitos'));
  else {
    /* las letras parten de la figura que se estaba viendo */
    previa = forma; forma = ruta === 'proyectos' ? 'escudo' : $('.tramo').dataset.forma; montarRetrato();
    if (ruta === 'proyectos') comparador(); else recorrer(ruta === 'blog' ? B4.posts.findIndex(o => o.id === leido) : 0);
    if (ruta === 'blog') buscador(); if ($('#voz')) hablar();
    if (ruta !== 'blog') leido = '';
  }
  alDesplazar();
}
let turno = 0;
async function navegar() {
  const mio = ++turno;
  cerrarMenu();
  if (reducido) return pintar();
  await Promise.all([barrido(true, 450), pide() && Promise.race([cargar(pide()), new Promise(r => setTimeout(r, 2500))])]); if (mio !== turno) return;
  pintar(); await barrido(false, 500);
}
addEventListener('hashchange', navegar);

/* ---------- desplazamiento: progreso, índice y botón subir ---------- */
const barra = $('#progreso');
barra.innerHTML = '<i></i>';
function alDesplazar() {
  const max = raiz.scrollHeight - innerHeight, leyendo = titulos.length > 0;
  barra.firstChild.style.width = (leyendo ? (max > 0 ? Math.min(1, scrollY / max) : 1) * 100 : 0) + '%';
  $('#subir').hidden = scrollY < 400;
  let actual = 0; titulos.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) actual = i; });
  if (leyendo && max > 0 && scrollY >= max - 2) actual = titulos.length - 1;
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
  const volver = lugar(); pintar(); if (hash === location.hash) volver();
});
traducirFijos(); FORMAS.prepararZeus();
pintarIconos(); pintar();
