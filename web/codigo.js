/* El código: la luz que baja por la figura, los títulos que se descifran y la escena en letras de cada writeup. */
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches, SIGNOS = '01{}<>/$#;=x+*%&|:', signo = () => SIGNOS[Math.random() * SIGNOS.length | 0];

/* ---------- la luz que baja por la figura ----------
   Columnas de luz que caen y encienden las letras de la figura a su paso (app.js). Por sí solas no se ven: en el fondo no llueve nada. */
const GOTAS = (() => {
  const punta = [], largo = [], azar = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  let AN = 15;
  /* dónde va cada columna ahora mismo. Cada una tiene su velocidad, su largo y su pausa */
  function ahora() { AN = innerWidth < 700 ? 8 : 15; const s = performance.now() / 1000, n = Math.ceil(innerWidth / AN); for (let i = 0; i < n; i++) { const v = 110 + 130 * azar(i + 1), l = largo[i] = 160 + 220 * azar(i + .3), c = innerHeight + l + v * (2 + 15 * azar(i + .7)); punta[i] = (s * v + azar(i + .5) * c) % c; } }
  /* cuánto encienden un punto de la pantalla: 1 en la punta, 0 donde no hay */
  const pulso = (x, y) => { const i = x / AN | 0, d = punta[i] - y; return d >= 0 && d < largo[i] ? (1 - d / largo[i]) ** 2 : 0; };
  return {ahora, pulso};
})();

/* ---------- títulos que se descifran ----------
   El texto de verdad sigue en su sitio, transparente: encima van sus letras, una por una, cambiando hasta quedar en la que es.
   Van en ::before, así ni los lectores de pantalla ni el buscador las ven. */
function descifrar(e, ms = 620) {
  if (QUIETO || !e || !e.isConnected || e.descifrando || document.hidden) return; const nodos = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(), l = [], de = e.getBoundingClientRect(); if (!de.width) return;
  const esc = de.width / (e.offsetWidth || de.width);
  while (nodos.nextNode()) { const n = nodos.currentNode; if (n.parentElement.closest('button,i') && e !== n.parentElement) continue; for (let i = 0; i < n.data.length; i++) if (n.data[i].trim()) { r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (b.width) l.push({t: n.data[i], x: (b.left - de.left) / esc, y: (b.top - de.top) / esc, w: b.width / esc, h: b.height / esc}); } }
  if (!l.length || l.length > 90) return; e.descifrando = true;
  const capa = document.createElement('span'); capa.className = 'capa-cifra'; capa.setAttribute('aria-hidden', 'true');
  l.forEach((o, i) => { o.e = document.createElement('i'); o.e.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;line-height:${o.h}px`; capa.append(o.e); o.fin = ms * (.3 + .7 * (i + Math.random() * 2) / (l.length + 1)); });
  const pos = getComputedStyle(e).position; if (pos === 'static') e.classList.add('con-capa'); e.classList.add('descifrando'); e.append(capa); const t0 = performance.now(); let paso = 0;
  const fin = () => { removeEventListener('resize', fin); capa.remove(); e.classList.remove('descifrando', 'con-capa'); e.descifrando = false; }; addEventListener('resize', fin);   /* si cambia el tamaño, las medidas ya no sirven */
  (function f() {
    if (!capa.isConnected) return fin(); const s = performance.now() - t0; if (s > ms + 60) return fin();
    if (s >= paso) { paso = s + 38; for (const o of l) { if (o.ya) continue; if (s >= o.fin) { o.ya = true; o.e.dataset.c = o.t; o.e.className = 'ya'; } else if (s > o.fin - 330) o.e.dataset.c = signo(); } }
    requestAnimationFrame(f);
  })();
  setTimeout(() => { if (e.descifrando && capa.isConnected) fin(); }, ms + 900);   /* por si la pestaña se tapa a mitad */
}
/* los títulos, al entrar o al llegar a ellos; los enlaces del menú y los nombres de las portadas, al señalarlos */
const alLlegar = new IntersectionObserver(l => l.forEach(o => { if (o.isIntersecting) { alLlegar.unobserve(o.target); descifrar(o.target); } }), {rootMargin: '0px 0px -10% 0px'});
addEventListener('pagina', () => { alLlegar.disconnect(); descifrar(document.querySelector('.pagina h1,.tramo.on h1,.tramo.on h2'), 760); document.querySelectorAll('.pagina:not(.lectura) h2').forEach(h => alLlegar.observe(h)); LAMINAS.preparar(); });
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const a = e.target.closest?.('#nav a,.fila,.destacado,.tapa,.ultimo,.minis a,.logo'); if (!a || a.contains(e.relatedTarget)) return;
  descifrar(a.matches('#nav a') ? a : a.matches('.logo') ? null : a.querySelector('b'), 380);
});

/* ---------- la escena de cada writeup, hecha con sus propias letras de color ----------
   La de una máquina sale del avatar de su cabecera: se toma lo que hay dentro del marco redondo y se pinta en letras detrás de él. La de una categoría
   de BitBastion está dibujada en escenas.js. Un writeup nuevo no necesita nada: si no tiene la suya, le toca una de esas. */
const LAMINAS = (() => {
  const RAMPA = ' .:-=+*#%@', AW = 12, AH = 18, hechas = new Map(), activas = new Set(); let cuadro = 0, antes = 0;
  /* ancho y alto en letras de 12 × 18, y cuánto se achica el lienzo: la grande, las del muro, la tira de dentro del writeup y las miniaturas del inicio */
  const TAM = {grande: [1200, 630, 1], muro: [1200, 630, .64], tira: [1200, 333, 1], mini: [360, 288, 1]};
  const lienzo = (p, tam) => { const [w, h, e] = TAM[tam]; return `<canvas class="lamina-cod ${tam}" data-id="${p.id}" data-tam="${tam}" width="${Math.round(w * e)}" height="${Math.round(h * e)}" aria-hidden="true"></canvas>`; };
  async function origen(p, w, h, tam) {   /* lo que se va a pasar a letras: [imagen, qué parte] */
    if (conEscudo(p)) return [ESCENAS.dibujar(p.id, 1200, 1200 * h / w, tam === 'tira'), 0, 0, 1200, 1200 * h / w];
    const im = new Image(); im.src = p.img; await im.decode(); const iw = im.naturalWidth, ih = im.naturalHeight, n = document.createElement('canvas').getContext('2d'); n.drawImage(im, 0, 0, 3, 3, 0, 0, 1, 1);
    const f = n.getImageData(0, 0, 1, 1).data[3] < 40 ? .58 : 1, an = Math.min(iw * f, ih * f * w / h), al = an * h / w; return [im, (iw - an) / 2, (ih - al) / 2, an, al];
  }
  /* Pintar una escena entera de una vez detiene la página: se hace de a pocas filas, sin pasar de unos milisegundos por cuadro */
  const otroCuadro = () => new Promise(r => requestAnimationFrame(r));
  function leer(de, w, h) { const cols = Math.ceil(w / AW), filas = Math.ceil(h / AH), m = document.createElement('canvas'), n = m.getContext('2d', {willReadFrequently: true}); m.width = cols; m.height = filas; n.imageSmoothingQuality = 'high'; n.drawImage(...de, 0, 0, cols, filas); return {cols, filas, d: n.getImageData(0, 0, cols, filas).data}; }
  async function pintar({cols, filas, d}, w, h, e, alfa) {
    const c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e); const k = c.getContext('2d'); k.scale(e, e); k.font = "700 17px 'Space Mono',Consolas,monospace"; k.textBaseline = 'top'; let t = performance.now();
    for (let y = 0; y < filas; y++) {
      for (let x = 0; x < cols; x++) { const i = (y * cols + x) * 4, a = Math.max(d[i], d[i + 1], d[i + 2], 1), v = (a / 255) ** .8, s = (150 + a * .41) / a; if (a < 3) continue; k.fillStyle = `rgb(${d[i] * s | 0},${d[i + 1] * s | 0},${d[i + 2] * s | 0})`; k.globalAlpha = alfa * (.22 + .78 * v); k.fillText(alfa === 1 && Math.random() < .3 ? signo() : RAMPA[Math.min(9, 1 + v * 8.9 | 0)], x * AW, y * AH); }
      if (performance.now() - t > 4) { await otroCuadro(); t = performance.now(); }
    }
    /* se apaga donde va el avatar y, en la tira, donde va el texto. Aquí y no con una máscara de CSS: la primera vez, prepararla paraba la página 120 ms */
    const r = Math.min(w, h) / 2, f = w > h * 3 ? k.createLinearGradient(0, 0, w, 0) : k.createRadialGradient(w / 2, h / 2, r * .72, w / 2, h / 2, r * 1.08);
    (w > h * 3 ? [[0, .27], [.24, .13], [.58, .2], [1, 1]] : [[0, .13], [1, 1]]).forEach(([p, a]) => f.addColorStop(p, `rgba(0,0,0,${a})`)); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, w, h);
    return c;
  }
  function dibujar(c) {
    const {apagada, viva} = c.dibujo, g = c.getContext('2d'), an = AW * c.esc; g.clearRect(0, 0, c.width, c.height); g.drawImage(apagada, 0, 0); if (!viva) return;
    for (const o of c.gotas) { const x = o.i * an, y = Math.max(0, o.y - o.l) * c.esc, h = Math.min(c.height, o.y * c.esc) - y; for (let k = 0; k < 3 && h > 0; k++) { const a = y + h * k / 3; g.globalAlpha = (k + 1) / 3; g.drawImage(viva, x, a, an, h / 3, x, a, an, h / 3); } } g.globalAlpha = 1;
  }
  async function preparar() {
    preparar.ojo?.disconnect(); activas.clear(); cola.length = 0; await document.fonts?.ready.catch(() => {});
    const ojo = preparar.ojo = new IntersectionObserver(l => l.forEach(({target: c, isIntersecting: v}) => { if (v && !c.gotas) montar(c); if (c.closest('.destacado,.ficha')) mueve(c, v); }), {rootMargin: '200px'});
    document.querySelectorAll('.lamina-cod').forEach(c => ojo.observe(c));
  }
  const cola = []; let ocupada = false;
  function montar(c) { c.gotas = []; cola.push(c); if (!ocupada) { ocupada = true; atender(); } }
  async function atender() { while (cola.length) { const c = cola.shift(); if (c.isConnected) { try { await una(c); } catch {} await otroCuadro(); } } ocupada = false; }
  async function una(c) {
    const {id, tam} = c.dataset, [w, h, e] = TAM[tam], clave = id + tam, p = B4.posts.find(o => o.id === id); let d = hechas.get(clave);
    if (!d) { const celdas = leer(await origen(p, w, h, tam), w, h); await otroCuadro(); d = {celdas, apagada: await pintar(celdas, w, h, e, conEscudo(p) ? .4 : .3)}; if (hechas.size > 30) hechas.delete(hechas.keys().next().value); hechas.set(clave, d); }   /* no se guardan más de treinta: cada una ocupa memoria */
    c.esc = e; c.dibujo = d; dibujar(c); c.classList.add('lista'); if (activas.has(c)) encender(c);
  }
  /* la capa encendida se pinta la primera vez que hace falta */
  function encender(c) { const d = c.dibujo, [w, h, e] = TAM[c.dataset.tam]; if (d && !d.viva) d.pide ||= pintar(d.celdas, w, h, e, 1).then(v => { d.viva = v; }); }
  /* la grande se enciende siempre, despacio; las demás, al señalarlas */
  function mueve(c, si) { if (QUIETO) return; if (si) { activas.add(c); encender(c); } c.termina = !si; if (!cuadro && activas.size) { antes = performance.now(); cuadro = requestAnimationFrame(bucle); } }
  function bucle(t) {
    cuadro = 0; const dt = Math.min(.08, (t - antes) / 1000); if (dt < .03) { cuadro = requestAnimationFrame(bucle); return; } antes = t;
    for (const c of activas) {
      if (!c.isConnected) { activas.delete(c); continue; } if (!c.dibujo?.viva) { if (c.termina) activas.delete(c); continue; } const n = c.width / c.esc / AW, rapida = c.closest(':hover');
      if (!c.termina && c.gotas.length < n * (rapida ? .5 : .16)) for (let k = rapida ? 4 : 1; k--;) c.gotas.push({i: Math.random() * n | 0, y: 0, v: 260 + Math.random() * 420, l: 110 + Math.random() * 200});
      for (const o of c.gotas) o.y += o.v * dt * (rapida ? 1.7 : .8); c.gotas = c.gotas.filter(o => (o.y - o.l) * c.esc < c.height); dibujar(c); if (c.termina && !c.gotas.length) activas.delete(c);
    }
    if (activas.size && !document.hidden) cuadro = requestAnimationFrame(bucle);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && activas.size && !cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(bucle); } });
  document.addEventListener('pointerover', e => { const a = e.target.closest?.('.fila,.destacado,.tapa,.minis a'), c = a?.querySelector('.lamina-cod'); if (!c || a.contains(e.relatedTarget) || e.pointerType !== 'mouse') return; mueve(c, true); if (!a.matches('.destacado')) a.addEventListener('pointerleave', () => mueve(c, false), {once: true}); });
  return {lienzo, preparar};
})();

/* ---------- barra de desplazamiento propia (el porqué, en codigo.css) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const c = document.body.appendChild(document.createElement('div')), i = c.appendChild(document.createElement('i')), R = document.documentElement; c.id = 'carril'; c.setAttribute('aria-hidden', 'true');
  let alto = 0, largo = 0, toma = null; const via = () => innerHeight - 6;
  const sigue = () => { i.style.transform = `translateY(${alto ? (via() - largo) * Math.max(0, Math.min(1, scrollY / alto)) : 0}px)`; };
  const mide = () => { const h = R.scrollHeight; alto = Math.max(0, h - innerHeight); c.hidden = alto < 2; largo = Math.max(48, via() * innerHeight / h); i.style.height = largo + 'px'; sigue(); };
  new ResizeObserver(mide).observe(document.body); addEventListener('resize', mide); addEventListener('pagina', mide); addEventListener('scroll', sigue, {passive: true});
  const lleva = e => { if (toma !== null) scrollTo({top: (e.clientY - 3 - toma) / (via() - largo) * alto, behavior: 'instant'}); };
  c.onpointerdown = e => { if (e.button) return; e.preventDefault(); c.setPointerCapture(e.pointerId); const r = i.getBoundingClientRect(); toma = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top : largo / 2; c.classList.add('agarra'); lleva(e); };
  c.onpointermove = lleva; c.onlostpointercapture = () => { toma = null; c.classList.remove('agarra'); };
}
