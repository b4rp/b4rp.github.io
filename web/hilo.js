/* El hilo del About. Usa la misma araña del fondo (arana.js). */
const ANIM = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const suave = v => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
  let tintas = null; addEventListener('tema', () => { tintas = null; });
  const tinta = () => tintas ||= leerTintas(), leerTintas = () => { const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim(); return {texto: v('--texto'), suave: v('--suave'), acento: v('--acento'), alerta: v('--alerta'), linea: v('--linea-b4'), fondo: v('--fondo')}; };
  /* lienzo nítido que solo trabaja mientras se ve */
  function lienzo(c, medir, cuadro) {
    const g = c.getContext('2d'), turno = RITMO(.25); let W = 0, H = 0, antes = 0, corre = 0, ve = false;
    const ajustar = () => { const e = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; c.width = W * e; c.height = H * e; g.setTransform(e, 0, 0, e, 0, 0); medir(W, H); if (quieto) pinta(0); };
    const pinta = dt => { g.clearRect(0, 0, W, H); cuadro(g, dt, W, H); };
    const paso = t => { corre = 0; if (!c.isConnected || !ve) { antes = 0; return; } turno(t, 9.5, () => { pinta(Math.min(.05, antes ? (t - antes) / 1000 : 0)); antes = t; }); corre = requestAnimationFrame(paso); };
    const mira = new ResizeObserver(ajustar); mira.observe(c); ajustar();
    new IntersectionObserver(e => { ve = e[e.length - 1].isIntersecting; if (ve && !quieto && !corre) corre = requestAnimationFrame(paso); if (ve && quieto) pinta(0); }).observe(c);
    if (quieto) addEventListener('tema', () => c.isConnected && pinta(0));
  }
  /* patas que tiran del hilo por turnos, al ritmo de lo que avanza */
  function trepar(a, x, y, ang, f, fuerza) {
    a.x = x; a.y = y; a.ang = ang;
    a.pies = Arana.PATAS.map((p, i) => { const s = Math.sin(f + i * 2.4), k = .8 + .15 * fuerza * s; const [u, v] = a.mundo(p.hx * .9 + 2.6 * fuerza * Math.cos(f + i * 2.4), p.hy * k); return {x: u, y: v, t: 1}; });
  }

  /* ---------- El hilo: baja nodo por nodo, da una vuelta y teje una telaraña en cada uno; al final se mece y vuelve a subir ---------- */
  function hilo(ol) {
    const c = ol.querySelector('canvas'), lis = [...ol.querySelectorAll('li')], X = 34, a = new Arana(X, 0, 1.45, Math.PI / 2);
    let ys = [], fin = 0, y = 0, v = 0, i = 0, fase = 'baja', t = 0, f = 0, vaiven = 0, vv = 0, reloj = 0, pide = -1, suelta = 0, tejido = lis.map(() => quieto ? 1 : 0), quita = lis.map(() => false), golpe = lis.map(() => 0);
    const marcar = k => lis.forEach((l, j) => { l.classList.toggle('ahora', j === k); });
    lis.forEach((l, j) => { l.onpointerenter = l.onclick = () => { pide = j; suelta = 0; if (quieto) marcar(j); }; l.onpointerleave = () => { if (pide === j) suelta = 1.6; }; });
    lienzo(c, (W, H) => { ys = lis.map(l => l.offsetTop - c.offsetTop + 13); fin = H - 34; if (quieto) { y = fin; a.colgar(X, y, Math.PI / 2, 0); } }, (g, dt) => {
      const col = tinta(); reloj += dt; t += dt;
      const mover = (meta, vel) => { const d = meta - y, q = Math.sign(d) * Math.min(vel, Math.abs(d) * 5 + 16); v += (q - v) * Math.min(1, dt * 7); y += v * dt; if (Math.abs(meta - y) < 1.6) { y = meta; return true; } };
      if (!quieto) {
        if (suelta && (suelta -= dt) <= 0) { suelta = 0; if (pide >= 0) { i = pide; pide = -1; fase = 'baja'; } }
        if (pide >= 0 && fase !== 'pide') { fase = 'pide'; t = 0; }
        if (fase === 'pide') {
          if (pide < 0) fase = 'baja';
          else if (mover(ys[pide], 420)) { tejido[pide] = Math.min(1, tejido[pide] + dt / .5); marcar(pide); }
          for (let k = 0; k < pide; k++) if (ys[k] < y + 2) tejido[k] = Math.min(1, tejido[k] + dt / .4);
        } else if (fase === 'baja') { if (i >= lis.length) { fase = 'fuera'; } else if (mover(ys[i], 120)) { fase = 'teje'; t = 0; golpe[i] = 1; marcar(i); } }
        else if (fase === 'teje') { tejido[i] = Math.max(tejido[i], suave(t / 1.25)); if (t > 1.7) { i++; fase = 'baja'; } }
        else if (fase === 'fuera') { if (mover(fin, 120)) { fase = 'cuelga'; t = 0; vv = 90; marcar(-1); } }
        else if (fase === 'cuelga') { if (t > 7) fase = 'sube'; }
        else if (fase === 'sube') { if (mover(-6, 210)) { fase = 'arriba'; t = 0; } }
        else if (t > 1.3) { i = 0; fase = 'baja'; }   /* arriba espera a que se suelte la primera telaraña */
        /* si se devuelve, recoge el hilo: la telaraña de cada nodo que deja abajo se suelta, se desteje y sube tras ella */
        ys.forEach((n, k) => { if (tejido[k] && n > y + 5 && v < -8) { if (!quita[k]) golpe[k] = 1; quita[k] = true; } if (quita[k] && (tejido[k] = Math.max(0, tejido[k] - dt / .75)) === 0) quita[k] = false; if (n <= y + 5) quita[k] = false; });
        /* por debajo del último nodo cuelga libre: un péndulo */
        const libre = Math.max(0, y - ys[ys.length - 1]); vv += (-vaiven * 9 - vv * .28) * dt; vaiven += vv * dt; if (!libre) vaiven = vv = 0;
        f += (Math.abs(v) * .11 + 1.4) * dt;
        const vuelta = fase === 'teje' ? suave(t / 1.45) : 0, k = Math.min(1, libre / 40) * (fin - ys[ys.length - 1] ? libre / (fin - ys[ys.length - 1]) : 0);
        if (vuelta > 0 && vuelta < 1) { const an = Math.PI / 2 * -1 + vuelta * TAU, r = 15 * Math.sin(Math.PI * vuelta) ** .5; a.caminar(X + Math.cos(an) * r, y + Math.sin(an) * r, an + Math.PI / 2, dt); }
        else trepar(a, X + vaiven * k, y - Math.abs(vaiven * k) * .12, (v < -12 ? -1 : 1) * Math.PI / 2 - vaiven * k * .012, f, Math.min(1, .25 + Math.abs(v) / 70));
      }
      golpe = golpe.map(o => o * Math.exp(-dt * 2.6));
      /* guía apagada, y encima el hilo que ella va soltando, sujeto en cada nodo */
      g.lineCap = 'round'; g.strokeStyle = col.linea; g.lineWidth = 1; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, ys[ys.length - 1]); g.stroke();
      g.strokeStyle = col.texto; g.globalAlpha = .75; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X, 0); let desde = 0;
      for (let k = 0; k <= ys.length; k++) { const llega = k < ys.length && ys[k] < a.y - 1, hasta = llega ? ys[k] : a.y, ex = llega ? X : a.x, m = (golpe[k] || 0) * 9 * Math.sin(reloj * 34); g.quadraticCurveTo(X + m, (desde + hasta) / 2, ex, hasta); desde = hasta; if (!llega) break; }
      g.stroke(); g.globalAlpha = 1;
      ys.forEach((n, k) => {
        const p = tejido[k], suelta = quita[k] ? 1 - p : 0, N = n - suelta * suelta * 34, activo = lis[k].classList.contains('ahora'), giro = k * .7 + suelta * 1.6, R = 21 * (1 - suelta * .35);
        g.fillStyle = col.fondo; g.beginPath(); g.arc(X, n, 6, 0, TAU); g.fill();
        if (p > 0) {
          g.strokeStyle = activo ? col.acento : col.texto; g.globalAlpha = activo ? .95 : .5; g.lineWidth = .9; g.beginPath();
          const largo = j => R * (j % 2 ? .86 : 1.06) * suave(p * 2 - .1), punta = (j, r) => [X + Math.cos(giro + j / 8 * TAU) * r, N + Math.sin(giro + j / 8 * TAU) * r];
          for (let j = 0; j < 8; j++) { g.moveTo(X, N); g.lineTo(...punta(j, largo(j))); }
          for (let w = 0; w < 24 * Math.max(0, p * 1.5 - .5); w++) { const j = w % 8, r = (w / 8 | 0) * .24 + .38, m = giro + (j + .5) / 8 * TAU, s = largo(j) * r, e = largo(j + 1) * r; g.moveTo(...punta(j, s)); g.quadraticCurveTo(X + Math.cos(m) * s * .8, N + Math.sin(m) * s * .8, ...punta(j + 1, e)); }
          g.stroke(); g.globalAlpha = 1;
        }
        g.beginPath(); g.arc(X, n, p > .5 && !suelta ? 4.6 : 4, 0, TAU); g.fillStyle = p > .5 && !suelta ? col.alerta : col.fondo; g.fill(); if (p <= .5 || suelta) { g.strokeStyle = col.suave; g.lineWidth = 1.4; g.stroke(); }
      });
      a.dibujar(g, col.texto, col.alerta);
    });
  }

  return {hilo};
})();
