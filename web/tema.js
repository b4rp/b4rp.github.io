/* Tema claro/oscuro: el interruptor y la telaraña que sale de él y abre el otro tema.
   La página se recorta con View Transitions y #capa dibuja encima, justo sobre el borde del corte.
   Los dos se calculan con el mismo tiempo, así no se despegan. */
(() => {
  const $ = s => document.querySelector(s), raiz = document.documentElement;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leer = k => { try { return localStorage.getItem(k); } catch {} }, guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };   /* puede estar bloqueado */
  const boton = $('#tema'), capa = $('#capa'), g = capa.getContext('2d');
  const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const suave = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, sale = t => 1 - (1 - t) ** 3;
  const poligono = p => `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  const claro = () => raiz.dataset.tema === 'claro';
  const arco = (a, c, b, u) => [0, 1].map(k => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * c[k] + u * u * b[k]);

  /* Recibe el tamaño de la página, el centro del interruptor (x, y), la distancia a la esquina más lejana (R) y el color.
     Devuelve ms, corte(t) = recorte de la página nueva y dibuja(t) = los hilos que van encima. */
  function telarana({W, x, y, R, acento}) {
    /* sale del interruptor: primero se disparan los hilos, luego la tela se cierra anillo por anillo */
    const n = W < 700 ? 16 : 24, ang = Array.from({length: n}, (_, i) => (i + (Math.random() - .5) * .35) / n * Math.PI * 2), tope = R * 1.22, frente = t => suave(tramo(t, .12, .88)) * tope;
    const punto = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r], seno = (i, r) => { const a = ang[i], b = ang[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0); return [punto(a, r), punto((a + b) / 2, r * .86), punto(b, r)]; };
    const anillos = []; for (let r = 26, d = 26; r < tope; d *= 1.13, r += d) anillos.push(r);
    const anillo = r => { g.beginPath(); for (let i = 0; i < n; i++) { const [p, c, q] = seno(i, r); if (!i) g.moveTo(...p); g.quadraticCurveTo(...c, ...q); } g.stroke(); };
    return {ms: 1150, corte: t => { const p = []; for (let i = 0; i < n; i++) for (const u of [0, .25, .5, .75]) p.push(arco(...seno(i, frente(t)), u)); return {clipPath: poligono(p)}; }, dibuja(t) {
      const r = frente(t), h = sale(tramo(t, 0, .45)) * tope, fin = 1 - tramo(t, .78, 1); g.strokeStyle = acento; g.lineCap = 'round';
      g.globalAlpha = .75 * fin; g.lineWidth = 1.3; g.beginPath(); ang.forEach(a => { g.moveTo(...punto(a, 14)); g.lineTo(...punto(a, h)); }); g.stroke();
      anillos.forEach(q => { const v = q > r + 90 ? 0 : q > r ? 1 - (q - r) / 90 : Math.max(.12, 1 - (r - q) / (tope * .55)); if (q < h && v) { g.globalAlpha = v * .8 * fin; anillo(q); } });
      if (r > 4) { g.globalAlpha = fin; g.lineWidth = 2.4; g.shadowColor = acento; g.shadowBlur = 14; anillo(r); g.shadowBlur = 0; }
    }};
  }

  /* ---------- interruptor: de noche cuelga una araña; de día, Spider-Man de cabeza. forma: 1 = noche, 0 = día.
     La araña trepa por su hilo y desaparece, y por el mismo sitio baja él. ---------- */
  const espejo = p => `${p}<g transform="translate(48 0) scale(-1 1)">${p}</g>`, hilo = y => `<path class="hilo" d="M24 ${y}V-70"/>`;
  const ARANA = `${espejo('<path d="M26.4 30.5 32.5 35.5 30.5 44.5M27 29 36.5 31 39 40.5M27 27 37 23.5 43 30M26.4 25.5 34 15.5 41.5 13"/>')}<ellipse class="lleno" cx="24" cy="19" rx="6.4" ry="7.6"/><circle class="lleno" cx="24" cy="29.6" r="3.9"/><path class="rojo" d="M21.6 15.5h4.8L24 19l2.4 3.5h-4.8L24 19Z"/>`;
  /* agarrado al hilo con los pies. Sus colores no cambian con el tema */
  const COLGADO = window.COLGADO = `${espejo('<path d="M20.5 21.5 10.8 14.8l11.8-8.6" stroke="#1b1b21" stroke-width="5.4"/><path d="m15.2 11.6 7.4-5.4" stroke="#d3191f" stroke-width="5.4"/>')}<path d="M18.6 19.5Q24 17.5 29.4 19.5L31.2 29.5H16.8Z" fill="#d3191f" stroke="#1b1b21" stroke-width="1.4"/><path d="M18.5 20 20.4 28M29.5 20 27.6 28" stroke="#1b1b21" stroke-width="2.6"/>${espejo('<path d="m17.6 28-7-2.4" stroke="#1b1b21" stroke-width="4.4"/><path d="m10.6 25.6 1.9 6.9" stroke="#d3191f" stroke-width="4.4"/>')}
    <g transform="translate(24 37) rotate(180) scale(.66) translate(-24 -24.5)" stroke="none"><path d="M24 7.5C15.5 7.5 11 14 11 22.5c0 5.5 1.4 9.8 4.3 13.2 2.6 3 5 5.8 8.7 5.8s6.1-2.8 8.7-5.8C35.6 32.3 37 28 37 22.5 37 14 32.5 7.5 24 7.5Z" fill="#e31e24" stroke="#1b1b21" stroke-width="1.8"/>${espejo('<path fill="#120203" d="M23.3 29.2C21 24.6 15.7 23.4 11.7 17c-1.7 5.8-.9 13 3.8 17.2 3.3-.6 6.4-2.2 7.8-5Z"/><path class="mirada" fill="#fff" d="M20.7 28.6c-1.7-2.7-5.2-3.9-7.3-7-.8 2.7-.3 7.6 2.7 10 1.9.2 4.3-.9 4.6-3Z"/>')}</g>`;
  boton.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><g class="noche">${hilo(12)}${ARANA}</g><g class="dia">${hilo(5)}${COLGADO}</g></svg>`;
  const [noche, dia] = boton.firstElementChild.children, bajar = (e, y) => e.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
  let forma = 1, meta = 1, moviendo = 0, vel = 0;
  function mudar() { bajar(noche, (forma - 1) * 74); bajar(dia, -forma * 74); }
  function llevar(k) {
    meta = k; if (reducido) { forma = k; return mudar(); } if (moviendo) return;
    let a = performance.now(); moviendo = 1;
    requestAnimationFrame(function f(t) {
      for (let d = Math.min(.05, (t - a) / 1000); d > 0; d -= .008) { vel += ((meta - forma) * 190 - vel * 17) * .008; forma += vel * .008; }
      a = t; if (Math.abs(meta - forma) < .002 && Math.abs(vel) < .02) { forma = meta; moviendo = 0; } mudar(); if (moviendo) requestAnimationFrame(f);
    });
  }

  const estado = () => boton.setAttribute('aria-checked', !claro());
  raiz.dataset.tema = leer('tema') || 'oscuro'; estado(); forma = meta = claro() ? 0 : 1; mudar();
  boton.onpointerenter = () => llevar(claro() ? .22 : .8); boton.onpointerleave = () => llevar(claro() ? 0 : 1);

  let turno = 0;
  boton.onclick = () => {
    const cambiar = () => { raiz.dataset.tema = claro() ? 'oscuro' : 'claro'; guardar('tema', raiz.dataset.tema); estado(); llevar(claro() ? 0 : 1); dispatchEvent(new Event('tema')); };
    if (reducido || !document.startViewTransition) return cambiar();
    const mio = ++turno, r = boton.getBoundingClientRect(); let e, recorte;
    raiz.classList.add('cambiando');
    const v = document.startViewTransition(() => {
      cambiar();
      const W = capa.width = raiz.clientWidth, H = capa.height = innerHeight, x = r.left + r.width / 2, y = r.top + r.height / 2, s = getComputedStyle(raiz);
      e = telarana({W, x, y, R: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), acento: s.getPropertyValue('--acento').trim()});
      capa.hidden = false;
    });
    v.ready.then(() => {
      if (mio !== turno) return;
      const N = 60, a = recorte = raiz.animate(Array.from({length: N + 1}, (_, i) => e.corte(i / N)), {duration: e.ms, fill: 'both', pseudoElement: '::view-transition-new(root)'});
      (function pinta() {
        if (mio !== turno) return;
        const t = Math.min(1, (a.currentTime || 0) / e.ms); g.clearRect(0, 0, capa.width, capa.height); g.globalAlpha = 1;
        if (t < 1) { e.dibuja(t); requestAnimationFrame(pinta); }
      })();
    }).catch(() => {});
    v.finished.finally(() => { recorte?.cancel();   /* si no, el recorte quedaría puesto para el próximo cambio */
      if (mio === turno) { capa.hidden = true; raiz.classList.remove('cambiando'); } });
  };
})();
