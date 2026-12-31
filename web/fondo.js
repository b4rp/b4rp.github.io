/* Fondo vivo: telarañas sueltas que derivan por toda la página y arañas que las recorren. Nada de hilos entre telas:
   para pasar de una a otra, las arañas cruzan andando. El mouse aparta la tela y enciende los hilos que tiene cerca;
   las arañas huyen de él. Un clic teje una telaraña nueva ahí (o sacude la que haya), manda una onda roja y las
   arañas acuden a ver qué cayó. Código propio. */
(() => {
  const c = document.getElementById('fondo'), g = c.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ONDA = 620, FIN = 1.3, azar = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.random() * l.length | 0];
  const tramo = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  let W = 0, H = 0, serie = 0, telas = [], nodos = [], paquetes = [], brotes = [], aranas = [], colgada = null, raton = null, cuadro = 0, antes = 0, texto = null, altura = 0, nido = null, mira = 0, color;

  /* Tela: un centro y varios radios con elasticidad; las vueltas se calculan entre ellos. edad: segundos desde que
     empezó a tejerse (negativa = espera su turno). vida: las del clic se deshacen solas. */
  const nudo = extra => { const n = {x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, rojo: 0, red: [], ...extra}; nodos.push(n); return n; };
  function tejer(x, y, R, edad = 9, vida = Infinity) {
    const n = Math.round(R > 110 ? azar(9, 12) : azar(7, 9)), vueltas = Math.max(3, Math.round(R / 24)), fija = vida < Infinity;
    const T = {id: ++serie, x, y, R, edad, vida, vueltas, giro: azar(0, 6), vg: fija ? 0 : azar(-.02, .02), vx: fija ? 0 : azar(-7, 7), vy: fija ? 0 : azar(-7, 7), f: Array.from({length: vueltas + 1}, (_, k) => (k / vueltas) ** .88)};
    T.centro = nudo({tela: T}); T.radios = Array.from({length: n}, (_, i) => nudo({tela: T, a: (i + azar(-.2, .2)) / n * Math.PI * 2, r: R * azar(.8, 1.1), sale: azar(1.04, 1.16), fase: azar(0, 6)}));
    T.radios.forEach((o, i) => { const s = T.radios[(i + 1) % n]; o.red.push(T.centro, s); s.red.push(o); T.centro.red.push(o); });
    telas.push(T); return T;
  }
  /* el texto de las escenas del inicio, todas ocupan el mismo sitio: las telas se quedan a su alrededor, no detrás */
function leerTexto() {
    const e = document.querySelector('.tramo.on'), r = document.createRange(); texto = null; if (!e) return; altura = e.getBoundingClientRect().top;
    const suma = b => { if (b.width) texto = texto ? {x1: Math.min(texto.x1, b.left), x2: Math.max(texto.x2, b.right), y1: Math.min(texto.y1, b.top), y2: Math.max(texto.y2, b.bottom)} : {x1: b.left, x2: b.right, y1: b.top, y2: b.bottom}; };
    for (const e of document.querySelectorAll('.tramo')) { e.querySelectorAll('img,canvas,svg').forEach(o => suma(o.getBoundingClientRect())); for (const w = document.createTreeWalker(e, 4); w.nextNode();) if (w.currentNode.data.trim()) { r.selectNodeContents(w.currentNode); suma(r.getBoundingClientRect()); } }
  }
  const hastaTexto = (x, y) => { if (!texto) return [1e4, 0, 0]; const dx = x - Math.max(texto.x1, Math.min(texto.x2, x)), dy = y - Math.max(texto.y1, Math.min(texto.y2, y)), d = Math.hypot(dx, dy);
    if (d) return [d, dx / d, dy / d]; const mx = x - (texto.x1 + texto.x2) / 2, my = y - (texto.y1 + texto.y2) / 2, m = Math.hypot(mx, my) || 1; return [0, mx / m, my / m]; };
  /* la camita de Zeus: ninguna araña la toca. Es una cúpula con centro bajo la pantalla que la cubre con margen para las
     patas; se lee de los estilos, así vale también con Zeus oculto y nadie está encima cuando vuelve. */
  function leerCama() {
    const e = document.getElementById('cama'); if (!e) return; const s = getComputedStyle(e), w = parseFloat(s.width), alto = w * 160 / 380;
    nido = {x: s.left === 'auto' ? W - parseFloat(s.right) - w / 2 : parseFloat(s.left) + w / 2, y: H + 10, a: (w / 2 + 34) * 1.19, b: (parseFloat(s.bottom) + alto + 44) * 1.19};
  }
  /* distancia hasta la cúpula (negativa = dentro) y hacia dónde queda afuera */
  const hastaCama = (x, y) => { if (!nido) return [1e4, 0, 0]; const dx = x - nido.x, dy = Math.min(y, H) - nido.y, m = Math.hypot(dx, dy), q = ((dx / nido.a) ** 4 + (dy / nido.b) ** 4) ** .25; return [m - m / q, dx / m, dy / m]; };
  const rodear = ([x, y]) => { const [d, ux, uy] = hastaCama(x, y); return d < 0 ? [x - ux * d, Math.min(y, H) - uy * d] : [x, y]; };
  /* las patas pisan por delante del cuerpo: tampoco pueden entrar, ni al dar un paso largo */
  const alzar = cuerpo => cuerpo.pies.forEach(p => { for (const [x, y] of [['x', 'y'], ['x1', 'y1']]) { const [d, ux, uy] = hastaCama(p[x] ?? 1e4, p[y] ?? 0); if (d < -10) { p[x] -= ux * (d + 10); p[y] -= uy * (d + 10); } } });
  const techo = x => { const u = nido ? Math.abs(x - nido.x) / nido.a : 1; return u < 1 ? nido.y - nido.b * (1 - u ** 4) ** .25 : H; };
  function medir() {
    const e = Math.min(devicePixelRatio || 1, 2), w = document.documentElement.clientWidth, h = innerHeight, primera = !W;
    if (w === W && h === H) return;
    const poco = w === W && Math.abs(h - H) < 200;   /* la barra del navegador del celular se esconde: no rehacer nada */
    W = w; H = h; c.width = W * e; c.height = H * e; g.setTransform(e, 0, 0, e, 0, 0); leerCama(); if (poco) return;
    telas = []; nodos = []; paquetes = []; brotes = []; aranas = []; colgada = null; leerTexto();
    /* reparto parejo: primero una por cuarto de pantalla y luego el resto, siempre en el punto más libre de varios al azar */
    const total = Math.round(Math.max(3, Math.min(11, W * H / 155000)));
    for (let i = 0; i < total; i++) {
      const R = (W < 700 ? .7 : 1) * (i % 3 ? azar(66, 120) : azar(125, 175)), libre = p => Math.min(hastaTexto(...p)[0], hastaCama(...p)[0], ...telas.map(T => Math.hypot(T.x - p[0], T.y - p[1]) - T.R));
      const p = Array.from({length: 24}, () => { const [a, b] = [[0, 0], [1, 1], [1, 0], [0, 1]][i] || [azar(0, 1), azar(0, 1)]; return i < 4 ? [azar(a, a + 1) * W / 2, 60 + azar(b, b + 1) * (H - 60) / 2] : [a * W, 60 + b * (H - 60)]; }).reduce((m, q) => libre(q) > libre(m) ? q : m); tejer(...p, R, primera && !quieto ? -.15 * i : 9);
    }
    situar(0, 0);
    for (let i = 0; i < (W < 700 ? 2 : 4); i++) { const buenas = telas.filter(T => T.x > 20 && T.x < W - 20 && T.y > 90 && T.y < H - 20), T = (buenas.length ? buenas : telas)[i % (buenas.length || telas.length)], a = {T, i: 0, k: T.vueltas}; aranas.push({a, b: {T, i: 1, k: T.vueltas}, p: Math.random(), pausa: Math.random(), huye: 0, cuerpo: new Arana(...rodear(lugar(a)), azar(.8, 1.15))}); }
  }
  function colores() {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    color = {acento: v('--acento'), suave: v('--suave'), alerta: v('--alerta'), texto: v('--texto')};
  }
  const X = o => o.x + o.dx, Y = o => o.y + o.dy;

  /* Un sitio es {T, i, k}: tela, radio y vuelta (0 = centro); o un punto suelto {x, y}. */
  const lugar = q => { if (!q.T) return [q.x, q.y]; const {T, i, k} = q, o = T.radios[i], cx = X(T.centro), cy = Y(T.centro); return [cx + (X(o) - cx) * T.f[k], cy + (Y(o) - cy) * T.f[k]]; };
  const lejos = (q, p) => { const [x, y] = lugar(q); return Math.hypot(x - p.x, y - p.y); };
  /* de un sitio a otro: por la vuelta, que va hundida hacia el centro, o en línea recta */
  function ruta(a, b, p) {
    const [x1, y1] = lugar(a), [x2, y2] = lugar(b);
    if (!a.T || a.T !== b.T || a.k !== b.k) return [x1 + (x2 - x1) * p, y1 + (y2 - y1) * p];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, cx = mx + (X(a.T.centro) - mx) * .2, cy = my + (Y(a.T.centro) - my) * .2, u = 1 - p;
    return [u * u * x1 + 2 * u * p * cx + p * p * x2, u * u * y1 + 2 * u * p * cy + p * p * y2];
  }
  /* dónde están la figura, el texto de la portada y las listas. Se mide solo cuando la página se mueve o cambia: hacerlo en cada cuadro obliga al navegador a recalcularla entera */
  let sitios = null;
  const mirar = () => sitios ||= {
    figura: cv && cv.isConnected && zonaFigura ? cv.getBoundingClientRect() : null, tramo: document.querySelector('.tramo.on')?.getBoundingClientRect().top,
    otros: [...document.querySelectorAll('#todos,footer .frase')].map(o => o.getBoundingClientRect()).filter(b => b.width && b.bottom > -60 && b.top < H + 60)
  };
  const olvidar = () => { sitios = null; };
  /* sitios donde una araña se ve: dentro de la pantalla, bajo la cabecera y fuera de la cara de la figura */
  const enCara = (x, y) => { const b = mirar().figura; return b && Math.hypot(x - zonaFigura.x, y - b.top - zonaFigura.y) < zonaFigura.r; };
  const seVe = q => { const [x, y] = lugar(q); return x > 16 && x < W - 16 && y > 84 && y < H - 16 && !enCara(x, y) && hastaCama(x, y)[0] > 4; };
  const viva = T => T.vida - T.edad > FIN && T.edad > .8;
  function pasos({T, i, k}) {   /* por dónde se puede seguir sin salir de la tela */
    const n = T.radios.length; if (!k) return T.radios.map((_, j) => ({T, i: j, k: 1}));
    return [{T, i: (i + 1) % n, k}, {T, i: (i + n - 1) % n, k}, {T, i, k: k - 1}, ...(k < T.vueltas ? [{T, i, k: k + 1}] : [])];
  }
  /* el borde más cercano de las telas vecinas: hasta ahí cruza una araña */
  const orillas = (p, sin) => telas.filter(T => T !== sin && viva(T))
    .map(T => T.radios.map((_, i) => ({T, i, k: T.vueltas})).filter(seVe)).filter(l => l.length).map(l => l.reduce((m, o) => lejos(o, p) < lejos(m, p) ? o : m)).sort((a, b) => lejos(a, p) - lejos(b, p)).slice(0, 3);

  function situar(dt, t) {
    for (const T of telas) {
      T.edad += dt;
      if (T.vida === Infinity) {
        for (const O of telas) if (O !== T && O.vida === Infinity) { const d = Math.hypot(T.x - O.x, T.y - O.y) || 1, f = T.R + O.R + 26 - d; if (f > 0) { T.vx += (T.x - O.x) / d * f * .2 * dt; T.vy += (T.y - O.y) / d * f * .2 * dt; } }
        const [d, ux, uy] = hastaTexto(T.x, T.y), f = T.R * .9 - d; if (f > 0) { T.vx += ux * f * .2 * dt; T.vy += uy * f * .2 * dt; }
        const [c, cx, cy] = hastaCama(T.x, T.y), e = T.R - c; if (e > 0) { T.vx += cx * e * .3 * dt; T.vy += cy * e * .3 * dt; }
        /* rebota con suavidad en los bordes y no pasa de una velocidad tranquila */
        T.vx += ((T.x < 0) - (T.x > W)) * 12 * dt; T.vy += ((T.y < 30) - (T.y > H)) * 12 * dt; const v = Math.hypot(T.vx, T.vy); if (v > 11) { T.vx *= 11 / v; T.vy *= 11 / v; }
        T.x += T.vx * dt; T.y += T.vy * dt; T.giro += T.vg * dt;
      }
      T.centro.x = T.x; T.centro.y = T.y;
      for (const o of T.radios) { const r = o.r * (1 + .05 * Math.sin(t / 1700 + o.fase)); o.x = T.x + Math.cos(o.a + T.giro) * r; o.y = T.y + Math.sin(o.a + T.giro) * r; }
    }
  }
  function mover(dt, t) {
    const k = dt * 60, freno = .9 ** k; if (t > mira) { mira = t + 800; leerTexto(); olvidar(); } situar(dt, t);
    for (const n of nodos) {
      n.rojo = Math.max(0, n.rojo - dt / 2); let fx = -n.dx * .03, fy = -n.dy * .03;
      for (const o of n.red) { fx += (o.dx - n.dx) * .035; fy += (o.dy - n.dy) * .035; }   /* la vibración pasa por los hilos */
      if (raton) { const a = X(n) - raton.x, b = Y(n) - raton.y, d = Math.hypot(a, b); if (d < 120 && d > 1) { const f = (1 - d / 120) * 1.7; fx += a / d * f; fy += b / d * f; } }
      n.vx = (n.vx + fx * k) * freno; n.vy = (n.vy + fy * k) * freno;
    }
    for (const n of nodos) { n.dx += n.vx * k; n.dy += n.vy * k; }

    /* onda del clic: llega antes a lo que está cerca, lo enciende y lo empuja */
    const listos = brotes.filter(b => b.t <= t); brotes = brotes.filter(b => b.t > t);
    for (const {n, fuerza, ux, uy} of listos) { n.rojo = Math.max(n.rojo, fuerza); n.vx += ux * fuerza * 7; n.vy += uy * fuerza * 7; }

    /* las telas del clic se deshacen: quien esté en ellas se va antes */
    for (const s of aranas) for (const T of new Set([s.a.T, s.b.T])) if (T && T.vida - T.edad < FIN) cruzar(s, T);
    paquetes = paquetes.filter(q => q.a.T.vida - q.a.T.edad > FIN);
    if (telas.some(T => T.edad > T.vida)) { telas = telas.filter(T => T.edad <= T.vida); nodos = nodos.filter(n => telas.includes(n.tela)); }

    if (paquetes.length < 6 && Math.random() < dt * 1.8) { const T = uno(telas); if (viva(T)) { const a = {T, i: Math.random() * T.radios.length | 0, k: 1 + Math.random() * T.vueltas | 0}; paquetes.push({a, b: uno(pasos(a)), p: 0, saltos: 6}); } }
    paquetes = paquetes.filter(q => {
      const [x, y] = lugar(q.a), [z, w] = lugar(q.b); q.p += dt * 95 / Math.max(14, Math.hypot(x - z, y - w)); if (q.p < 1) return true;
      if (!--q.saltos) return false; const viene = q.a; q.a = q.b; q.b = uno(pasos(q.b).filter(o => o.i !== viene.i || o.k !== viene.k)); q.p = 0; return true;
    });

    for (const s of aranas) andar(s, dt);
    /* cada tanto una baja colgada de su hilo, se queda un momento y vuelve a subir */
    if (!colgada && !document.body.classList.contains('leyendo') && Math.random() < dt / 7) colgada = {x: rincon(), t: 0, hondo: azar(H * .25, H * .62), dura: azar(7, 10), cuerpo: new Arana(0, -40, azar(1, 1.35), Math.PI / 2)};
    if (colgada) {
      const q = colgada, s = v => v * v * (3 - 2 * v); q.t += dt; const u = q.t / q.dura; if (u >= 1) colgada = null;
      else { const baja = u < .35 ? s(u / .35) : u > .72 ? 1 - s((u - .72) / .28) : 1; q.cuerpo.colgar(q.x + Math.sin(q.t * 1.3) * 9 * baja, -30 + (Math.min(q.hondo, techo(q.x)) + 30) * baja, u > .72 ? -Math.PI / 2 : Math.PI / 2, u > .35 && u < .72 ? q.t * .4 : q.t * 1.6); }
    }
  }
  /* por dónde baja la colgada: ni sobre la cara ni sobre el texto */
  const rincon = () => { for (let i = 0; i < 12; i++) { const x = azar(W * .05, W * .95); if (!(zonaFigura && cv?.isConnected && Math.abs(x - zonaFigura.x) < zonaFigura.r * 1.1) && !(texto && x > texto.x1 - 20 && x < texto.x2 + 20)) return x; } return azar(0, 1) < .5 ? W * .03 : W * .97; };
  /* deja la tela en la que está y camina hasta la orilla de otra (o hasta el sitio que se le diga) */
  function cruzar(s, sin, hasta) {
    const p = {x: s.cuerpo.x, y: s.cuerpo.y}, op = orillas(p, sin), b = hasta || (s.huye && raton && op.length ? op.reduce((m, o) => lejos(o, raton) > lejos(m, raton) ? o : m) : uno(op));
    if (b) { s.a = p; s.b = b; s.p = 0; s.pausa = 0; }
  }
  function andar(s, dt) {
    const {cuerpo} = s, susto = raton && Math.hypot(cuerpo.x - raton.x, cuerpo.y - raton.y) < 95;
    if (susto && !s.huye) { s.meta = false; s.pausa = 0; if (lejos(s.a, raton) > lejos(s.b, raton)) { [s.a, s.b] = [s.b, s.a]; s.p = 1 - s.p; } }
    s.huye = susto ? 1.1 : Math.max(0, s.huye - dt);
    const [x1, y1] = lugar(s.a), [x2, y2] = lugar(s.b), v = document.body.classList.contains('leyendo') ? 26 : s.huye ? 200 : s.meta ? 170 : s.a.T === s.b.T ? 40 : 62;
    if ((s.pausa -= dt) <= 0) {   /* al rodear la camita el camino es más largo: ahí avanza de a menos para no correr */
      let da = v * dt / Math.max(8, Math.hypot(x2 - x1, y2 - y1)); const largo = p => { const [x, y] = rodear(ruta(s.a, s.b, p)); return Math.hypot(x - cuerpo.x, y - cuerpo.y); };
      for (let i = 0; i < 5 && largo(Math.min(1, s.p + da)) > v * dt * 1.6 + 1; i++) da /= 2;
      s.p = Math.min(1, s.p + da);
    }
    const [x, y] = rodear(ruta(s.a, s.b, s.p)), [u, w] = rodear(ruta(s.a, s.b, s.p + .03)); cuerpo.caminar(x, y, Math.atan2(w - y, u - x), dt); alzar(cuerpo);
    if (s.p < 1) return;
    if (!s.b.T) return cruzar(s);   /* volvió a un punto suelto: sigue hacia la tela más a mano */
    if (s.meta) { s.meta = false; s.pausa = azar(1, 2.2); }
    const viene = s.a, aqui = s.b, borde = aqui.k === aqui.T.vueltas;
    if (borde && (s.huye || Math.random() < .22) && orillas(cuerpo, aqui.T).length) return cruzar(s, aqui.T);
    let op = pasos(aqui).filter(o => !aranas.some(q => q !== s && q.b.T === o.T && q.b.i === o.i && q.b.k === o.k)); if (!op.length) op = pasos(aqui);
    if (op.some(seVe)) op = op.filter(seVe); else if (orillas(cuerpo, aqui.T).length) return cruzar(s, aqui.T);
    s.a = aqui; s.p = 0;
    if (s.huye && raton) s.b = op.reduce((m, o) => lejos(o, raton) > lejos(m, raton) ? o : m);
    else { const sigue = op.filter(o => o.i !== viene.i || o.k !== viene.k); s.b = uno(sigue.length ? sigue : op); if (s.pausa <= 0 && Math.random() < .22) s.pausa = azar(.5, 2.6); }
  }

  /* mancha de bordes suaves, para apagar el fondo detrás de un texto */
  const velo = document.createElement('canvas'); velo.width = velo.height = 64;
  { const h = velo.getContext('2d'), m = h.createImageData(64, 64), s = v => { v = Math.min(1, Math.min(v, 63 - v) / 13); return v * v * (3 - 2 * v); }; for (let i = 0; i < 4096; i++) m.data[i * 4 + 3] = 255 * s(i % 64) * s(i >> 6); h.putImageData(m, 0, 0); }
  /* de un tamaño cualquiera, sin deformar el borde: las esquinas y los lados por un lado, el centro por otro */
  const apagar = (x, y, w, h, m) => { if (y > H + m || y + h < -m) return; const O = [0, 13, 51, 64], A = [x - m, x, x + w, x + w + m], B = [y - m, y, y + h, y + h + m]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.drawImage(velo, O[i], O[j], O[i + 1] - O[i], O[j + 1] - O[j], A[i], B[j], A[i + 1] - A[i], B[j + 1] - B[j]); };
  function dibujar() {
    g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineWidth = 1;
    const tono = document.documentElement.dataset.tema === 'claro' ? 1.75 : 1;   /* sobre blanco, un hilo gris se pierde antes */
    const luz = (x, y) => raton ? Math.max(0, 1 - Math.hypot(x - raton.x, y - raton.y) / 170) : 0;
    for (const T of telas) {
      const cx = X(T.centro), cy = Y(T.centro), n = T.radios.length, queda = tramo(T.vida - T.edad, 0, FIN); if (T.edad <= 0 || !queda) continue;
      const P = T.radios.map(o => [X(o), Y(o)]), sale = tramo(T.edad, 0, .5), cerca = raton && Math.hypot(cx - raton.x, cy - raton.y) < T.R * 1.3 + 170, roja = T.centro.rojo > .02 || T.radios.some(o => o.rojo > .02);
      const radio = i => { const [x, y] = P[i], f = T.radios[i].sale * sale; g.moveTo(cx, cy); g.lineTo(cx + (x - cx) * f, cy + (y - cy) * f); };
      const vuelta = (i, k) => {   /* un tramo entre dos radios, hundido hacia el centro */
        const f = T.f[k], p = P[i], q = P[(i + 1) % n], a = cx + (p[0] - cx) * f, b = cy + (p[1] - cy) * f, d = cx + (q[0] - cx) * f, e = cy + (q[1] - cy) * f, mx = (a + d) / 2, my = (b + e) / 2;
        g.moveTo(a, b); g.quadraticCurveTo(mx + (cx - mx) * .2, my + (cy - my) * .2, d, e); return [mx, my];
      };
      /* la tela entera, de una pasada por vuelta; las vueltas se cierran de dentro hacia fuera */
      const teje = k => tramo(T.edad, .3 + k * .13, .55 + k * .13);
      g.strokeStyle = color.suave; g.globalAlpha = Math.min(1, .46 * tono) * queda; g.beginPath(); for (let i = 0; i < n; i++) radio(i); g.stroke();
      for (let k = 1; k <= T.vueltas; k++) { const v = teje(k); if (!v) break; g.globalAlpha = Math.min(1, (.46 - .2 * k / T.vueltas) * tono) * v * queda; g.beginPath(); for (let i = 0; i < n; i++) vuelta(i, k); g.stroke(); }
      if (!cerca && !roja) continue;
      /* encima, solo los tramos que toca la onda o que el mouse tiene cerca */
      const resalta = (haz, rojo, alfa) => { if (alfa < .02 && rojo < .02) return; g.beginPath(); haz(); g.strokeStyle = rojo > alfa ? color.alerta : color.acento; g.globalAlpha = Math.min(1, Math.max(rojo, alfa)) * queda; g.stroke(); };
      for (let i = 0; i < n; i++) {
        const o = T.radios[i], s = T.radios[(i + 1) % n], [x, y] = P[i], par = Math.min(o.rojo, s.rojo);
        resalta(() => radio(i), Math.min(o.rojo, Math.max(T.centro.rojo, .01)), luz((cx + x) / 2, (cy + y) / 2) * .6);
        for (let k = 1; k <= T.vueltas; k++) { const v = teje(k), f = T.f[k], q = P[(i + 1) % n]; if (v) resalta(() => vuelta(i, k), par * .85 * v, luz(cx + ((x + q[0]) / 2 - cx) * f, cy + ((y + q[1]) / 2 - cy) * f) * .75 * v); }
      }
    }
    g.fillStyle = color.acento;
    for (const q of paquetes) for (let i = 0; i < 6; i++) {   /* destellos que corren por la tela: cabeza y estela */
      const p = q.p - i * .06; if (p < 0) break;
      g.globalAlpha = 1 - i / 6; g.beginPath(); g.arc(...ruta(q.a, q.b, p), 2 - i * .26, 0, 7); g.fill();
    }
    if (colgada) {   /* su hilo se pierde hacia arriba */
      const {cuerpo, x} = colgada, d = g.createLinearGradient(0, cuerpo.y - 170, 0, cuerpo.y); d.addColorStop(0, '#0000'); d.addColorStop(1, color.suave);
      g.globalAlpha = .7; g.strokeStyle = d; g.beginPath(); g.moveTo(x, cuerpo.y - 170); g.lineTo(cuerpo.x, cuerpo.y); g.stroke();
    }
    g.globalAlpha = 1; for (const s of [...aranas, ...(colgada ? [colgada] : [])]) s.cuerpo.dibujar(g, color.texto, color.alerta);
    /* todo se apaga detrás de la figura y de los textos. La portada se queda fija al bajar: su sitio se lee del lienzo */
    g.globalCompositeOperation = 'destination-out';
    const {figura: caja, tramo: alto, otros} = mirar();
    if (caja && cv?.isConnected) {
      const {x, y, r, arriba, u} = zonaFigura, cara = forma === 'hacker', cx = caja.left + x, cy = caja.top + (cara ? y : arriba + 475 * u), R = cara ? r * 1.05 : 545 * u;
      if (cy + R > 0) { const d = g.createRadialGradient(cx, cy, cara ? r * .6 : 400 * u, cx, cy, R); d.addColorStop(0, '#000'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(cx - R, cy - R, R * 2, R * 2); }
    }
    g.globalAlpha = .9; if (texto && alto !== undefined) apagar(texto.x1, texto.y1 + alto - altura, texto.x2 - texto.x1, texto.y2 - texto.y1, 48);
    for (const b of otros) apagar(b.left, b.top, b.width, b.height, 34);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  /* va más lento que la pantalla: es el fondo y se mueve poco. Leyendo, todavía menos, para no gastar batería */
  const turno = RITMO(.25);
  function bucle(t) { turno(t, document.body.classList.contains('leyendo') ? 26 : 9.5, () => { mover(Math.max(0, Math.min(.05, (t - antes) / 1000)), t); antes = t; dibujar(); }); cuadro = requestAnimationFrame(bucle); }

  addEventListener('resize', () => { olvidar(); medir(); dibujar(); });
  addEventListener('scroll', olvidar, {passive: true}); new MutationObserver(olvidar).observe(document.getElementById('vista'), {childList: true});
  new MutationObserver(() => { colores(); dibujar(); }).observe(document.documentElement, {attributeFilter: ['data-tema']});
  medir(); colores(); dibujar();
  if (quieto) return;   /* movimiento reducido: todo queda dibujado, sin moverse */

  addEventListener('pointermove', e => { raton = e.pointerType === 'touch' ? null : {x: e.clientX, y: e.clientY}; }, {passive: true});
  document.documentElement.addEventListener('pointerleave', () => { raton = null; });
  addEventListener('click', e => {
    /* solo clics en el fondo: ni enlaces ni botones, ni leyendo, seleccionando texto o cambiando el tema */
    if (document.documentElement.classList.contains('cambiando') || e.target.closest?.('a,button,input,#zmenu') || document.body.classList.contains('leyendo') || String(getSelection())) return;
    const x = e.clientX, y = e.clientY, t = performance.now(); let T = telas.find(o => o.edad > 0 && o.vida - o.edad > FIN && Math.hypot(o.x - x, o.y - y) < o.R * .95);   /* también la que se está tejiendo: un doble clic no hace dos */
    const R = Math.min(azar(50, 80), hastaCama(x, y)[0] + 20);   /* cerca de la camita la tela sale más chica; encima, no sale */
    if (!T && R > 36) {
      T = tejer(x, y, R, .001, 9); situar(0, t); T.centro.rojo = 1; T.radios.forEach(o => { o.rojo = 1; });
      telas.filter(o => o.vida < Infinity).slice(0, -4).forEach(o => { o.vida = Math.min(o.vida, o.edad + FIN); });   /* como mucho cuatro a la vez */
    }
    for (const n of nodos) { const a = X(n) - x, b = Y(n) - y, d = Math.hypot(a, b) || 1; if (d < ONDA) brotes.push({n, fuerza: (1 - d / ONDA) ** .7, ux: a / d, uy: b / d, t: t + d * 1.1}); }
    if (T) aranas.forEach((s, j) => { const m = T.radios.length; cruzar(s, null, {T, i: Math.round(j * m / aranas.length) % m, k: Math.max(1, T.vueltas - 1)}); s.meta = true; });
  });
  const ritmo = () => { cancelAnimationFrame(cuadro); cuadro = 0; if (!document.hidden) { antes = performance.now(); cuadro = requestAnimationFrame(bucle); } };
  document.addEventListener('visibilitychange', ritmo); ritmo();
  window.redFondo = () => ({telas: telas.length, nuevas: telas.filter(T => T.vida < Infinity).length, rojos: nodos.filter(n => n.rojo > 0).length, paquetes: paquetes.length,
    aranas: aranas.map(s => ({x: s.cuerpo.x, y: s.cuerpo.y, huye: s.huye > 0, meta: !!s.meta, tela: s.a.T && s.a.T === s.b.T ? s.a.T.id : -1})), colgada: colgada && {x: colgada.cuerpo.x, y: colgada.cuerpo.y}, nido,
    pies: [...aranas, ...(colgada ? [colgada] : [])].flatMap(s => [[s.cuerpo.x, s.cuerpo.y], ...s.cuerpo.pies.map(p => [p.x, p.y])]),
    redes: telas.map(T => ({x: X(T.centro), y: Y(T.centro), r: Math.max(...T.radios.map(o => Math.hypot(X(o) - X(T.centro), Y(o) - Y(T.centro)) * o.sale))})), vibra: Math.max(...nodos.map(o => Math.hypot(o.dx, o.dy)))});
})();
