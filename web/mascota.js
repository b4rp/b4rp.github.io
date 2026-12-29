/* Zeus, poodle toy: la mascota del blog. Dibujo vectorial propio hecho a partir de sus fotos. */
(() => {
  const {zanahoria} = ZEUS;

  const n = document.createElement('div');
  n.id = 'zeus';
  n.innerHTML = `<p aria-live="polite"></p>${ZEUS.sueno}
    <button type="button" class="cuerpo" aria-label="${t('z.cuerpo')}">
      <svg viewBox="0 0 200 182">${ZEUS.svg}</svg>
      <span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
    </button>
    <button type="button" class="ocultar" aria-label="${t('z.ocultar')}">×</button>`;
  const cama = document.createElement('div');
  cama.id = 'cama'; cama.setAttribute('aria-hidden', 'true');
  cama.innerHTML = '<img src="camita.png" width="380" height="160" alt="">';
  /* el borde delantero va aparte, por encima de Zeus, para que duerma dentro */
  const frente = document.createElement('div');
  frente.id = 'cama-frente'; frente.setAttribute('aria-hidden', 'true');
  frente.innerHTML = '<img src="camita-frente.png" width="380" height="160" alt="">';
  const juguete = document.createElement('button');
  juguete.type = 'button'; juguete.id = 'zanahoria'; juguete.hidden = true;
  juguete.setAttribute('aria-label', t('z.lanzar'));
  juguete.innerHTML = `<svg viewBox="-3 -3 52 22">${zanahoria}</svg>`;
  const menu = document.createElement('div');
  menu.id = 'zmenu'; menu.hidden = true; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', t('z.acciones'));
  const ETIQ = {caricia: 'm.caricia', zanahoria: 'm.zanahoria', soltar: 'm.soltar', correr: 'm.correr', siesta: 'm.siesta', ocultar: 'm.ocultar'};
  menu.innerHTML = '<b>Zeus</b>' + Object.keys(ETIQ).map(a => `<button type="button" data-a="${a}">${t(ETIQ[a])}</button>`).join('');
  /* el rayo (por Zeus) abre el menú: queda fijo abajo a la izquierda, no se mueve con él */
  const rayo = document.createElement('button');
  rayo.type = 'button'; rayo.id = 'zrayo';
  rayo.setAttribute('aria-label', t('z.menu')); rayo.setAttribute('aria-haspopup', 'true'); rayo.setAttribute('aria-expanded', 'false');
  rayo.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 1 4 14h6l-2 9 12-14h-7z"/></svg>';
  /* la mano de Spider-Man con la que se le acaricia (dibujo en mano.js) */
  const mano = document.createElement('div');
  mano.id = 'mano'; mano.setAttribute('aria-hidden', 'true'); mano.innerHTML = MANO.svg;
  document.body.append(cama, n, frente, juguete, menu, rayo, mano);

  const globo = n.querySelector('p'), boton = n.querySelector('.cuerpo'), svg = boton.querySelector('svg');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRASES = new Proxy({}, {get: (_, k) => t('z.frases')[k]});
  const azar = l => l[Math.random() * l.length | 0];
  const ahora = () => performance.now();

  let x = 0, destino = null, alLlegar = null, cuadro = 0, antes = 0;
  let mira = 1, puntero = null, dormido = false, oculto = false, finDicho = false, enBoca = true, enCama = false;
  let velocidad = 0, callar, sueno, ladrido, seguir, vuelve, vuelo, siesta = false;   /* siesta: no se despierta solo (menú o lectura) */
  let leyendo = false, porLectura = false, laTenia = false;
  let fase = 0, orejas = 0, vOrejas = 0, cuerpo = 0, vCuerpo = 0;   /* galope y resortes: orejas y cuerpo siguen al movimiento */

  const ancho = () => n.offsetWidth || 144;
  /* ancho útil: sin contar la barra de desplazamiento */
  const pantalla = () => document.documentElement.clientWidth;
  const limite = v => Math.max(4, Math.min(pantalla() - ancho() - 4, v));
  const xCama = () => cama.offsetLeft + cama.offsetWidth / 2 - ancho() / 2;
  /* o está dentro de la camita o está fuera: si al parar la pisaría, se mete en ella */
  const pisaCama = v => !cama.hidden && Math.abs(v - xCama()) < (ancho() + cama.offsetWidth) / 2;
  /* Su sitio: nunca encima de lo que se lee. Se sienta a los lados del contenido, que mide lo mismo que la cabecera; en el inicio, desde el borde
     hasta donde empieza la figura; y si no cabe en ninguno, en su camita. Corriendo sí cruza por delante. */
  const cabecera = document.querySelector('.barra-sup>div'), enInicio = () => document.body.classList.contains('en-inicio');
  const columna = () => { const r = cabecera.getBoundingClientRect(); return [r.left + 20, r.right - 20]; };
  function huecos() {
    const fin = pantalla() - ancho() - 4; if (enInicio()) return [[4, innerWidth >= 900 && innerHeight > 500 && zonaFigura ? Math.max(4, Math.min(fin, zonaFigura.izq - ancho() * .9)) : fin]];
    const [a, b] = columna(); return [[48, a - ancho() - 10], [b + 10, fin]].filter(([i, d]) => d >= i);
  }
  const sitio = v => { let s = null; for (const [i, d] of huecos()) { const c = Math.max(i, Math.min(d, v)); if (s === null || Math.abs(c - v) < Math.abs(s - v)) s = c; } return s === null || pisaCama(s) ? xCama() : s; };
  const marcarCama = () => n.classList.toggle('en-cama', !oculto && n.dataset.estado !== 'corriendo' && Math.abs(x - xCama()) < 3);

  function colocar() {
    n.style.left = x + 'px'; marcarCama();
    n.classList.toggle('izq', x + ancho() / 2 > pantalla() / 2); if (globo.classList.contains('ver')) ubicarGlobo();
  }
  /* el globo va en el mismo hueco que él: ni se sale de la pantalla ni tapa el contenido */
  function ubicarGlobo() {
    const W = pantalla(), medio = x + ancho() / 2, [a, b] = columna(), [i, d] = enInicio() || innerWidth < 1100 ? [4, W - 4] : medio < a ? [4, a - 8] : medio > b ? [b + 8, W - 4] : [4, W - 4];
    globo.style.maxWidth = Math.min(200, d - i) + 'px'; const g = globo.offsetWidth;
    globo.style.right = 'auto'; globo.style.left = Math.max(i, Math.min(d - g, medio > W / 2 ? x + ancho() - 30 - g : x + 30)) - x + 'px';
  }
  function decir(texto) {
    if (oculto) return;
    globo.textContent = texto; globo.classList.add('ver'); ubicarGlobo();
    clearTimeout(callar); callar = setTimeout(() => globo.classList.remove('ver'), 3200);
  }
  const saludar = texto => { if (innerWidth >= 900 && innerHeight > 500) decir(texto); };   /* en el celular el globo taparía el texto: ahí solo habla si lo tocan */
  function estado(e) {
    const antes = n.dataset.estado; n.dataset.estado = e; marcarCama();
    if (antes === 'corriendo' && e !== antes) { Object.values(PARTES).forEach(p => { p.style.transform = ''; }); asentar(); }
    /* cambio de postura con un rebote suave */
    if (antes && antes !== e && !quieto) svg.animate([{scale: '1.07 .9'}, {scale: '.96 1.05'}, {scale: '1 1'}], {duration: 320, easing: 'ease-out'});
  }
  /* ---------- galope: cada articulación sale de la fase, y la fase, de lo que avanza; así las patas no resbalan ---------- */
  const parte = c => svg.querySelector(c);
  const PARTES = {giro: parte('.giro'), cabeza: parte('.cabeza'), cola: parte('.depie .cola'), pluma: parte('.depie .pluma'), o1: parte('.o1'), o2: parte('.o2'), sombra: parte('.sombra')};
  for (const i of [1, 2, 3, 4]) { PARTES['p' + i] = parte('.p' + i); PARTES['r' + i] = parte(`.p${i} .rodilla`); }
  function galopar(brio) {   /* brio: 0 = trote, 1 = galope tendido */
    const P = Math.PI * 2, s = (f, d = 0) => Math.sin(P * f + d), c = (f, d = 0) => Math.cos(P * f + d), amp = .5 + .5 * brio;
    const giro = (e, g, mas = '') => { PARTES[e].style.transform = `${mas}rotate(${g.toFixed(1)}deg)`; };
    /* al trote van en diagonal; al galope, las de atrás juntas y las de delante medio ciclo después */
    const atras = (i, f) => { giro('p' + i, (4 + 38 * c(f)) * amp); giro('r' + i, (8 + 28 * s(f)) * amp); }, delante = (i, f) => { giro('p' + i, (-8 + 38 * c(f)) * amp); giro('r' + i, (27 + 37 * s(f, .35)) * amp); };
    atras(3, fase); atras(1, fase + .5 - .41 * brio); delante(4, fase + .5); delante(2, fase + 1 - .41 * brio);
    PARTES.giro.style.transform = `translateY(${(-amp * (6 + 6 * c(fase * 2))).toFixed(1)}px) rotate(${(4.5 * brio * s(fase)).toFixed(1)}deg) scaleX(${(1 + .03 * brio * c(fase)).toFixed(3)})`;
    giro('cabeza', -4 * brio * s(fase), `translateY(${(2.6 * amp * c(fase * 2, -.9)).toFixed(1)}px) `);
    giro('cola', -14 - 10 * brio + 8 * s(fase, -1)); giro('pluma', 12 * s(fase, -2.1));
    giro('o1', 8 + amp * (12 + 9 * s(fase * 2, -.6))); giro('o2', -7 - amp * (10 + 9 * s(fase * 2, -1.1)));
    PARTES.sombra.style.transform = `scaleX(${(.84 - .13 * amp * c(fase * 2)).toFixed(3)})`;
  }
  /* resortes: al arrancar las orejas se quedan atrás y al frenar se van hacia delante */
  function resortes(dt, metaOrejas, metaCuerpo) {
    for (let d = dt; d > 0; d -= .008) { vOrejas += ((metaOrejas - orejas) * 150 - vOrejas * 9) * .008; orejas += vOrejas * .008; vCuerpo += ((metaCuerpo - cuerpo) * 190 - vCuerpo * 15) * .008; cuerpo += vCuerpo * .008; }
    PARTES.o1.style.rotate = PARTES.o2.style.rotate = orejas.toFixed(1) + 'deg'; PARTES.giro.style.rotate = cuerpo.toFixed(1) + 'deg';
  }
  function asentar() {
    let a = ahora();
    requestAnimationFrame(function f(t) {
      if (cuadro) return;   /* volvió a correr */
      resortes(Math.min(.05, Math.max(0, t - a) / 1000), 0, 0); a = t;
      if (Math.abs(orejas) + Math.abs(vOrejas) * .1 + Math.abs(cuerpo) + Math.abs(vCuerpo) * .1 > .3) return requestAnimationFrame(f);
      orejas = vOrejas = cuerpo = vCuerpo = 0; PARTES.o1.style.rotate = PARTES.o2.style.rotate = PARTES.giro.style.rotate = '';
    });
  }
  function voltear(d) { mira = d; svg.style.transform = d < 0 ? 'scaleX(-1)' : ''; }

  function llegar() {
    cancelAnimationFrame(cuadro); cuadro = 0; destino = null;
    estado('sentado');
    const f = alLlegar; alLlegar = null; if (f) f();
  }
  function paso(t) {
    const dt = Math.min(.05, (t - antes) / 1000); antes = t;
    const falta = destino - x;
    /* arranca suave, toma vuelo y frena al llegar */
    const iba = velocidad; velocidad = Math.max(60, Math.min(velocidad + 900 * dt, 360, Math.abs(falta) * 4.5));
    const avance = velocidad * dt, brio = Math.max(0, Math.min(1, (velocidad - 110) / 200)), empuje = dt ? (velocidad - iba) / dt : 0;
    /* la zancada se alarga con la velocidad, y mide lo que mide él en pantalla */
    fase = (fase + avance / ((78 + 92 * brio) * ancho() / 172)) % 1; galopar(brio);
    resortes(dt, velocidad / 360 * 9 + Math.max(-14, Math.min(8, empuje / 90)), Math.max(-5, Math.min(7, -empuje / 170)));
    if (Math.abs(falta) <= avance) { x = destino; colocar(); return llegar(); }
    x += Math.sign(falta) * avance; colocar();
    cuadro = requestAnimationFrame(paso);
  }
  function correr(a, fin = null, ahi = false) {   /* ahi: hasta ese punto aunque tape algo (nunca a medias sobre la camita); después, volver() */
    if (oculto) return;
    clearTimeout(vuelve); destino = !ahi ? sitio(a) : pisaCama(limite(a)) ? xCama() : limite(a); alLlegar = fin;
    if (quieto) { x = destino; colocar(); return llegar(); }
    if (Math.abs(destino - x) < 6) { x = destino; colocar(); return llegar(); }
    voltear(destino > x ? 1 : -1); estado('corriendo');
    if (!cuadro) { antes = ahora(); velocidad = 60; fase = .5; cuadro = requestAnimationFrame(paso); }
  }

  /* un momento después se corre al hueco más cercano */
  const volver = () => { clearTimeout(vuelve); vuelve = setTimeout(() => { if (!cuadro && !dormido && !vuelo && !oculto) mimando() ? volver() : correr(x); }, 1100); };
  /* una carrera hasta la otra punta */
  const vuelta = (fin = () => {}) => correr(x + ancho() / 2 > pantalla() / 2 ? 4 : pantalla(), () => { fin(); volver(); }, true);

  /* ---------- siesta ---------- */
  const acostar = () => { if (enBoca) dejar(); dormido = true; voltear(1); estado('dormido'); decir('z z z'); };
  function dormir() {
    if (vuelo || (cuadro && alLlegar)) return despierta();   /* no interrumpe la búsqueda */
    correr(xCama(), acostar);
  }
  function despierta() {
    if (siesta) return;
    clearTimeout(sueno);
    if (!oculto) sueno = setTimeout(dormir, 30000);
    if (dormido) { dormido = false; estado('sentado'); decir(t('z.desperte')); if (!enBoca) gesto('g-bosteza', 1300); }
    else if (alLlegar === acostar) alLlegar = null;
  }

  /* ---------- zanahoria ---------- */
  function boca(si) { enBoca = si; enCama = false; juguete.classList.remove('en-cama'); n.classList.toggle('con-juguete', si); juguete.hidden = si || oculto; }
  /* la zanahoria se queda en la camita hasta que la lances o la vaya a buscar */
  const ponerEnCama = () => { juguete.style.left = (cama.offsetLeft + 24) + 'px'; };
  function dejar() { boca(false); enCama = true; juguete.classList.add('en-cama'); ponerEnCama(); }
  function lanzar() {
    if (vuelo || oculto) return;
    siesta = false; despierta();
    cancelAnimationFrame(cuadro); cuadro = 0; alLlegar = null; estado('sentado');
    const desde = enBoca ? x + ancho() / 2 : juguete.offsetLeft;
    let hasta = 20 + Math.random() * (pantalla() - 100);
    if (Math.abs(hasta - desde) < innerWidth / 4) hasta = desde > pantalla() / 2 ? 40 : pantalla() - 100;
    boca(false);
    /* si cae sobre la camita, cae dentro */
    if (pisaCama(hasta + juguete.offsetWidth / 2 - ancho() / 2)) { hasta = cama.offsetLeft + (cama.offsetWidth - juguete.offsetWidth) / 2; juguete.classList.add('en-cama'); }
    juguete.style.left = hasta + 'px';
    decir(t('z.voy'));
    const recoger = () => { vuelo = null; correr(juguete.offsetLeft + juguete.offsetWidth / 2 - ancho() / 2, () => { boca(true); decir(t('z.tengo')); despierta(); volver(); }, true); };
    if (quieto) return recoger();
    vuelo = juguete.animate([
      {transform: `translate(${desde - hasta}px,-70px) rotate(0)`},
      {transform: `translate(${(desde - hasta) / 2}px,-200px) rotate(360deg)`, offset: .5},
      {transform: 'translate(0,0) rotate(720deg)'}], {duration: 750, easing: 'ease-in-out'});
    vuelo.onfinish = recoger;
  }
  juguete.onclick = lanzar;

  /* ---------- caricias: la mano de Spider-Man ----------
     Con el mouse encima, la mano ocupa el lugar del cursor y él siente cada pasada. Con un toque, el teclado o el menú,
     la mano baja sola, lo acaricia y se va. mimo va de 0 a 1: sube con el roce y se apaga solo. */
  let sobre = null, sola = 0, aprieta = 0, mimo = 0, tope = 0, manoX = 0, manoY = 0, ladeo = 0, cuadroMano = 0, antesMano = 0, corazon = 0, hablo = -9e9;
  const mimando = () => !!sobre || !!sola || mimo > .08;
  const enCabeza = () => { const r = boton.getBoundingClientRect(); return {x: r.left + r.width * (mira < 0 ? .3 : .7), y: r.top + r.height * (dormido ? .62 : .3), w: r.width}; };
  const blando = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  boton.onclick = e => {
    if (oculto) { mostrar(true); return; }
    if (e.target.closest('.zboca') && enBoca) return lanzar();
    acariciar();
  };
  boton.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || oculto || n.dataset.estado === 'corriendo') return;
    if (e.target.closest('.zboca') && enBoca) { sobre = null; return; }   /* ahí se agarra la zanahoria */
    if (!sobre && !sola) { manoX = e.clientX; manoY = e.clientY; }
    sobre = {x: e.clientX, y: e.clientY}; sola = 0; animarMano();
  });
  boton.addEventListener('pointerleave', () => { sobre = null; });
  function acariciar() {
    siesta = false; despierta(); decir(azar(FRASES.clic)); hablo = ahora();
    n.classList.add('ladra'); clearTimeout(ladrido); ladrido = setTimeout(() => n.classList.remove('ladra'), 900);
    if (n.dataset.estado === 'corriendo') return;
    if (sobre) {   /* clic con la mano puesta: rasca con ganas y él da un saltito */
      aprieta = ahora(); mimo = 1;
      if (!quieto) svg.animate([{translate: '0 0', scale: '1 1'}, {translate: '0 0', scale: '1.06 .92', offset: .2}, {translate: '0 -12px', scale: '.97 1.04', offset: .5}, {translate: '0 0', scale: '1.04 .95', offset: .8}, {translate: '0 0', scale: '1 1'}], {duration: 460, easing: 'ease-in-out'});
    } else {
      if (!sola) { const c = enCabeza(); manoX = c.x + mira * 60; manoY = c.y - 130; }
      sola = Math.max(sola, ahora() - (sola ? 450 : 0));   /* si insisten, sigue acariciando */
    }
    animarMano();
  }
  const animarMano = () => { if (!cuadroMano) { antesMano = ahora(); cuadroMano = requestAnimationFrame(moverMano); } };
  function moverMano(t) {
    const dt = Math.min(.05, Math.max(0, t - antesMano) / 1000), c = enCabeza(), u = c.w / 172; antesMano = t;
    if (oculto || n.dataset.estado === 'corriendo') { sobre = null; sola = 0; mimo = 0; }
    let meta = sobre, toca = !!sobre;
    if (sola) {   /* llega, tres pasadas de la frente hacia la nuca y se va */
      const v = (t - sola) / 1000, dentro = v - .34; toca = dentro > 0 && v < 2.5;
      if (v > 2.85) { sola = 0; toca = false; }
      else if (quieto) meta = {x: c.x, y: c.y - 18 * u};
      else if (v > 2.5) meta = {x: c.x + mira * 70 * u, y: c.y - 170 * u};
      else { const k = Math.max(0, dentro) / .72 % 1, va = k < .68 ? blando(k / .68) : 1 - blando((k - .68) / .32), sube = k < .68 ? 0 : Math.sin((k - .68) / .32 * Math.PI) * 13; meta = {x: c.x + mira * (22 - 56 * va) * u, y: c.y + (-20 + 16 * va * va - sube) * u}; }
    }
    if (meta) {
      const rasca = t - aprieta < 800 && !quieto ? Math.sin(t / 26) * 6 * u : 0, k = quieto ? 1 : 1 - Math.exp(-dt * (sola ? 13 : 30)), dx = (meta.x + rasca - manoX) * k, dy = (meta.y - manoY) * k, d = Math.hypot(dx, dy);
      manoX += dx; manoY += dy; if (toca) mimo = Math.min(1, mimo + (quieto ? 1 : d / (c.w * .95) + (sola ? dt * 1.5 : 0)));
      ladeo += (Math.max(-16, Math.min(16, dt ? dx / dt * .035 : 0)) - ladeo) * Math.min(1, dt * 12);
      mano.style.transform = `translate(${manoX.toFixed(1)}px,${manoY.toFixed(1)}px) rotate(${(mira * 24 + ladeo).toFixed(1)}deg) scaleX(${mira})`;
      mano.classList.toggle('rasca', toca && d / (dt || 1) > 40);
    }
    const seVe = !!sobre || sola && t - sola < 2550; mano.classList.toggle('ver', !!seVe); n.classList.toggle('con-mano', !!seVe);
    mimo = Math.max(0, mimo - dt / 1.6); tope = Math.max(tope, mimo);
    const gusta = mimo > (n.classList.contains('mimo') ? .06 : .24); n.classList.toggle('mimo', gusta); n.classList.toggle('cosquillas', gusta && mimo > .72);
    /* busca la mano con la cabeza y se deja aplastar un poco */
    if (gusta) { const lado = Math.max(-1, Math.min(1, (manoX - c.x) / (44 * u))) * mira, f = Math.min(1, mimo * 2.2); PARTES.cabeza.style.rotate = (lado * 10 * f).toFixed(1) + 'deg'; PARTES.cabeza.style.translate = `${(lado * 3 * f).toFixed(1)}px ${(3.5 * f).toFixed(1)}px`; }
    else PARTES.cabeza.style.rotate = PARTES.cabeza.style.translate = '';
    if (gusta && !quieto && t > corazon && mimo > .4) { corazon = t + 330; latir(c.x + (Math.random() - .5) * 60 * u, c.y - 34 * u); }
    if (gusta && sobre && mimo > .6 && t - hablo > 6500) { hablo = t; decir(azar(FRASES.mimo)); }
    if (!gusta && tope > .5 && !meta) { tope = 0; if (n.dataset.estado === 'sentado') gesto('g-sacude', 620); }   /* al terminar se sacude */
    cuadroMano = meta || mimo ? requestAnimationFrame(moverMano) : 0;
    if (!cuadroMano) tope = 0;
  }
  function latir(px, py) {
    const h = document.createElement('i'); h.className = 'corazon'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.600A5 5 0 0 1 22 8c0 4-3 7.500-10 13Z"/></svg>'; document.body.append(h);
    const lado = (Math.random() - .5) * 70, g = (Math.random() - .5) * 40, en = (a, b, s) => `translate(${px + a}px,${py + b}px) rotate(${g}deg) scale(${s})`;
    h.animate([{transform: en(0, 0, .2), opacity: 0}, {transform: en(lado * .5, -26, 1), opacity: 1, offset: .25}, {transform: en(lado, -86, .8), opacity: 0}], {duration: 1100, easing: 'ease-out'}).onfinish = () => h.remove();
  }

  function mostrar(si) {
    siesta = false; cerrarMenu(); oculto = !si; n.classList.toggle('oculto', oculto); cama.hidden = oculto;
    juguete.hidden = oculto || enBoca;
    try { localStorage.setItem('zeus', si ? 'si' : 'no'); } catch {}
    cancelAnimationFrame(cuadro); cuadro = 0; alLlegar = null; clearTimeout(sueno);
    dormido = false; estado('sentado');
    if (si) { x = sitio(x); colocar(); despierta(); }
  }
  n.querySelector('.ocultar').onclick = () => mostrar(false);

  /* ---------- menú de acciones ---------- */
  function cerrarMenu() { menu.hidden = true; rayo.setAttribute('aria-expanded', 'false'); }
  rayo.onclick = () => {
    if (oculto) return mostrar(true);
    if (!menu.hidden) return cerrarMenu();
    menu.querySelector('[data-a="siesta"]').textContent = t(siesta || dormido ? 'm.despertar' : 'm.siesta');
    menu.querySelector('[data-a="soltar"]').textContent = t(enCama ? 'm.tomar' : 'm.soltar');
    menu.hidden = false; rayo.setAttribute('aria-expanded', 'true');
    const r = rayo.getBoundingClientRect();
    menu.style.left = Math.min(r.left, pantalla() - menu.offsetWidth - 8) + 'px';
    menu.style.bottom = (innerHeight - r.top + 8) + 'px';
    globo.classList.remove('ver');
    menu.querySelector('button').focus({preventScroll: true});
  };
  const ACCIONES = {
    caricia: acariciar,
    zanahoria: lanzar,
    soltar: () => {
      if (vuelo || (!enBoca && !enCama)) return;   /* la está buscando */
      const tomar = enCama;
      siesta = false; despierta(); clearTimeout(seguir);
      decir(tomar ? t('z.mia') : t('z.dejo'));
      correr(xCama(), tomar ? () => { boca(true); decir(t('z.tengo')); } : () => { dejar(); decir(t('z.quedo')); });
    },
    correr: () => {
      siesta = false; despierta();
      vuelta(() => decir(t('z.carrera')));
      decir(t('z.correr'));
    },
    siesta: () => {
      if (siesta || dormido) { siesta = false; despierta(); return; }
      if (vuelo) return;
      siesta = true; porLectura = false; clearTimeout(sueno); clearTimeout(seguir); decir(t('z.camita'));
      correr(xCama(), acostar);
    },
    ocultar: () => mostrar(false)
  };
  menu.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    cerrarMenu(); ACCIONES[b.dataset.a]();
  };
  addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !rayo.contains(e.target)) cerrarMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); rayo.focus({preventScroll: true}); } });
  addEventListener('hashchange', cerrarMenu);
  /* al cambiar de idioma se retraducen los textos de Zeus */
  addEventListener('zeus', e => { if (!oculto) { if (!siesta) despierta(); decir(e.detail); gesto('celebra', 3500); } });   /* extras.js y lectura.js: celebra un reto o la flag */
  addEventListener('idioma', () => {
    cerrarMenu();
    boton.setAttribute('aria-label', t('z.cuerpo')); n.querySelector('.ocultar').setAttribute('aria-label', t('z.ocultar'));
    juguete.setAttribute('aria-label', t('z.lanzar')); menu.setAttribute('aria-label', t('z.acciones')); rayo.setAttribute('aria-label', t('z.menu'));
    menu.querySelectorAll('[data-a]').forEach(b => b.textContent = t(ETIQ[b.dataset.a]));
  });
  addEventListener('resize', cerrarMenu);

  /* ---------- reacciones ---------- */
  addEventListener('pointermove', e => {
    despierta(); puntero = e.clientX;
    if (oculto) return;
    const r = svg.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width * (mira < 0 ? .27 : .73)), dy = e.clientY - (r.top + r.height * .37);
    const largo = Math.hypot(dx, dy) || 1, f = Math.min(1, largo / 120);
    n.style.setProperty('--ox', (dx / largo * 2.4 * f * mira).toFixed(2) + 'px');
    n.style.setProperty('--oy', (dy / largo * 2 * f).toFixed(2) + 'px');
    n.style.setProperty('--giro', (dy / largo * 5 * f).toFixed(2) + 'deg');
    /* si el cursor se aleja, lo sigue sin ponerse debajo */
    clearTimeout(seguir);
    seguir = setTimeout(() => {
      const lejos = puntero - (x + ancho() / 2);
      if (!quieto && !siesta && !leyendo && menu.hidden && !dormido && !vuelo && (enBoca || enCama) && !alLlegar && !mimando() && Math.abs(lejos) > 320) correr(x + lejos - Math.sign(lejos) * 130);
    }, 900);
  }, {passive: true});

  addEventListener('scroll', () => {
    despierta();
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max > 300 && scrollY / max > .98 && !finDicho) { finDicho = true; saludar(azar(FRASES.fin)); }
  }, {passive: true});
  addEventListener('keydown', despierta);

  /* con menos de 1100 px no hay márgenes: fuera del inicio solo aparece al final, en el espacio que le guarda el pie */
  const cierre = document.querySelector('footer p:last-child');
  function hayLugar() {
    const si = innerWidth >= 1100 || enInicio() || innerHeight - cierre.getBoundingClientRect().bottom > 170;
    if (document.body.classList.toggle('sin-sitio', !si) && !menu.hidden) cerrarMenu();
  }
  addEventListener('scroll', hayLugar, {passive: true}); addEventListener('resize', hayLugar);
  /* cada página deja huecos distintos */
  addEventListener('pagina', () => { hayLugar(); if (!leyendo && !cuadro && !dormido && !vuelo) correr(x); });

  /* de vez en cuando sale a correr solo */
  setInterval(() => {
    if (!quieto && !siesta && !leyendo && menu.hidden && !dormido && !vuelo && !cuadro && !mimando() && !document.hidden && Math.random() < .25) vuelta();
  }, 9000);

  /* gestos sueltos mientras está sentado; con la zanahoria en la boca no jadea ni bosteza */
  const GESTOS = {'g-ladea': 1700, 'g-ladea-2': 1700, 'g-jadea': 1700, 'g-oreja': 1000, 'g-cola': 1700, 'g-olfatea': 1500, 'g-bosteza': 1300, 'g-sacude': 620};
  function gesto(g, dura) { if (quieto && g !== 'celebra') return; n.classList.add(g); setTimeout(() => n.classList.remove(g), dura); }
  setInterval(() => {
    if (quieto || oculto || document.hidden || n.dataset.estado !== 'sentado' || mimando()) return;
    const g = azar(Object.keys(GESTOS).filter(k => !enBoca || k !== 'g-jadea' && k !== 'g-bosteza')); gesto(g, GESTOS[g]);
  }, 4200);

  /* dentro de un writeup duerme en su camita para no tapar el texto; al salir despierta */
  function modoLectura(yaAcostado) {
    const era = leyendo; leyendo = B4.posts.some(p => location.hash.replace(/^#\/?/, '').split('/').slice(0, 2).join('/') === 'post/' + p.id);
    document.body.classList.toggle('leyendo', leyendo);
    if (leyendo && !era && !siesta && !oculto) {
      if (vuelo) { vuelo.cancel(); vuelo = null; }
      if (!enBoca && !enCama) boca(true);   /* la estaba buscando */
      siesta = porLectura = true; laTenia = enBoca;
      clearTimeout(sueno); clearTimeout(seguir);
      if (yaAcostado) { x = xCama(); colocar(); acostar(); } else correr(xCama(), acostar);
    } else if (!leyendo && era && porLectura) {
      porLectura = siesta = false; despierta();
      if (laTenia && enCama) boca(true);
    }
  }
  addEventListener('hashchange', () => modoLectura(false));

  function alCambiarPagina() {
    const ruta = location.hash.replace(/^#\/?/, '').split('/')[0] || 'inicio';
    finDicho = false;
    setTimeout(() => saludar(azar(FRASES[ruta] || FRASES.inicio)), 1300);
  }
  addEventListener('hashchange', alCambiarPagina);
  addEventListener('resize', () => {
    x = cuadro ? limite(x) : dormido ? xCama() : sitio(x); colocar();
    if (destino !== null) destino = sitio(destino);
    if (enCama) ponerEnCama();
    else if (!enBoca) juguete.style.left = Math.min(parseFloat(juguete.style.left), pantalla() - juguete.offsetWidth - 4) + 'px';
  });

  x = sitio(innerWidth * .72); estado('sentado'); boca(true); colocar(); alCambiarPagina();
  let guardado; try { guardado = localStorage.getItem('zeus'); } catch {}
  if (guardado === 'no') mostrar(false); else despierta();
  modoLectura(true); hayLugar(); setTimeout(() => document.body.classList.add('con-zeus'), 500);
})();
