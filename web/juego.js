/* Caza de bugs: 30 segundos para atraparlos con telarañas. Sus colores son los de la dificultad (extras.css).
   También la ayuda con los atajos de teclado. Los dos se abren desde el pie, el buscador o el teclado. */
const JUEGO = (() => {
  /* clase, puntos, píxeles por segundo, radio y cuánto sale al principio y al final de la partida */
  const CLASES = [['easy', 10, 75, 25, 10, 3], ['medium', 25, 125, 22, 4, 4], ['hard', 50, 190, 19, 1, 4], ['insane', 100, 270, 18, 0, 3]];
  const DURA = 30, TAU = Math.PI * 2, memoria = EXTRAS.memoria;
  let d, c, g, W = 0, H = 0, tinta = {}, bichos = [], telas = [], avisos = [], puntos = 0, racha = 0, cazados = 0, queda = 0, falta = 0, antes = 0, corre = 0;

  const medir = () => { const e = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * e; c.height = H * e; g.setTransform(e, 0, 0, e, 0, 0); };
  function colores() { const s = getComputedStyle(d); tinta = {texto: s.getPropertyValue('--texto').trim()}; CLASES.forEach(([n]) => { tinta[n] = s.getPropertyValue('--n-' + n).trim(); }); }
  function soltar() {
    const k = 1 - queda / DURA, pesos = CLASES.map(o => o[4] + (o[5] - o[4]) * k); let r = Math.random() * pesos.reduce((a, b) => a + b); const i = Math.max(0, pesos.findIndex(p => (r -= p) < 0));
    const lado = Math.random() * 4 | 0, u = .12 + Math.random() * .76, [x, y] = [[u * W, -30], [W + 30, u * H], [u * W, H + 30], [-30, u * H]][lado];
    bichos.push({i, x, y, a: Math.atan2(H * (.3 + Math.random() * .4) - y, W * (.25 + Math.random() * .5) - x), t: Math.random() * 9, vivo: 0});
  }
  function bicho(b) {
    const [n, , , r] = CLASES[b.i], k = r / 20; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(k, k); g.strokeStyle = g.fillStyle = tinta[n]; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
    for (const l of [-1, 1]) for (let p = 0; p < 3; p++) { const m = Math.sin(b.t * 16 + p * 2.1 + l) * 3, x = 6 - p * 6; g.moveTo(x, l * 6); g.lineTo(x + 2 - p * 2 + m, l * 13); g.lineTo(x + 4 - p * 5 + m, l * 17); }
    for (const l of [-1, 1]) { g.moveTo(13, l * 2); g.quadraticCurveTo(18, l * 3, 20, l * 7); } g.stroke();
    g.beginPath(); g.ellipse(-2, 0, 12, 8.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(11, 0, 4.6, 0, TAU); g.fill();
    g.strokeStyle = '#0b0b0d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, 0); g.lineTo(-13, 0); g.stroke(); g.fillStyle = '#0b0b0d'; for (const [x, y] of [[2, 4], [2, -4], [-6, 4], [-6, -4]]) { g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); } g.restore();
  }
  function tela(o) {
    const crece = Math.min(1, o.t / .22), R = o.R * (1 - (1 - crece) ** 3), n = 9; g.globalAlpha = Math.min(1, (1.3 - o.t) * 2); g.strokeStyle = tinta.texto; g.lineWidth = 1.1; g.beginPath();
    const en = (j, r) => [o.x + Math.cos(o.a + j / n * TAU) * r, o.y + Math.sin(o.a + j / n * TAU) * r];
    for (let j = 0; j < n; j++) { g.moveTo(o.x, o.y); g.lineTo(...en(j, R)); for (const r of [.35, .6, .85]) { g.moveTo(...en(j, R * r)); g.quadraticCurveTo(...en(j + .5, R * r * .8), ...en(j + 1, R * r)); } } g.stroke(); g.globalAlpha = 1;
  }
  function paso(dt) {
    queda = Math.max(0, queda - dt); falta -= dt; if (falta <= 0 && queda > .6) { soltar(); falta = .75 - .4 * (1 - queda / DURA); }
    for (const b of bichos) { const [n, , v] = CLASES[b.i]; b.t += dt; b.vivo += dt; b.a += Math.sin(b.t * 2.3) * dt * 1.1; const q = v * (n === 'insane' ? Math.sin(b.t * 5) > -.2 ? 1.45 : .1 : 1); b.x += Math.cos(b.a) * q * dt; b.y += Math.sin(b.a) * q * dt; }   /* los insane corren y frenan en seco */
    bichos = bichos.filter(b => b.vivo < 1.5 || b.x > -45 && b.x < W + 45 && b.y > -45 && b.y < H + 45); [telas, avisos].forEach(l => l.forEach(o => { o.t += dt; })); telas = telas.filter(o => o.t < 1.3); avisos = avisos.filter(o => o.t < .9);
  }
  function pintar() {
    g.clearRect(0, 0, W, H); bichos.forEach(bicho); telas.forEach(o => { tela(o); if (o.b) { g.globalAlpha = Math.max(0, 1 - o.t / 1.1); bicho({...o.b, x: o.x + Math.sin(o.t * 60) * 2 * Math.max(0, 1 - o.t * 1.5), t: o.t * 2}); g.globalAlpha = 1; } });
    g.textAlign = 'center'; g.font = "700 20px 'Space Grotesk',sans-serif"; avisos.forEach(o => { g.globalAlpha = 1 - o.t / .9; g.fillStyle = tinta[o.n]; g.fillText(o.s, o.x, o.y - 30 - o.t * 40); }); g.globalAlpha = 1;
    d.querySelector('.hud b').textContent = puntos; d.querySelector('.hud span').textContent = Math.ceil(queda); d.querySelector('.hud em').textContent = racha > 2 ? '×' + multi() : '';
  }
  const multi = () => Math.min(4, 1 + (racha / 3 | 0));
  function cuadro(t) { corre = 0; if (!d.open) return; paso(Math.min(.05, antes ? (t - antes) / 1000 : 0)); antes = t; pintar(); if (queda > 0) corre = requestAnimationFrame(cuadro); else terminar(); }
  function tirar(x, y, dedo) {
    if (queda <= 0) return; let cual = null, cerca = 1e9; for (const b of bichos) { const l = Math.hypot(b.x - x, b.y - y); if (l < CLASES[b.i][3] + (dedo ? 20 : 9) && l < cerca) { cual = b; cerca = l; } }
    if (!cual) { racha = 0; telas.push({x, y, a: Math.random(), R: 22, t: .5}); return; }
    const [n, p, , r] = CLASES[cual.i]; bichos.splice(bichos.indexOf(cual), 1); racha++; cazados++; const suma = p * multi(); puntos += suma; telas.push({x: cual.x, y: cual.y, a: Math.random(), R: r * 2.1, t: 0, b: cual}); avisos.push({x: cual.x, y: cual.y, n, s: '+' + suma, t: 0});
  }
  const cartel = (titulo, texto, boton) => { const e = d.querySelector('.cartel'); e.innerHTML = `<h2>${titulo}</h2>${texto}<button type="button" class="lleno">${boton}</button>`; e.hidden = false; e.querySelector('button').onclick = jugar; e.querySelector('button').focus(); };
  function portada() {
    const record = +memoria.lee('caza', 0) || 0;
    cartel(t('j.titulo'), `<p>${t('j.como')}</p><ul>${CLASES.map(([n, p]) => `<li class="${n}"><b>${n[0].toUpperCase() + n.slice(1)}</b> ${p}</li>`).join('')}</ul>${record ? `<p>${t('j.record', record)}</p>` : ''}`, t('j.jugar'));
  }
  function jugar() { d.querySelector('.cartel').hidden = true; colores(); medir(); bichos = []; telas = []; avisos = []; puntos = racha = cazados = antes = falta = 0; queda = DURA; d.querySelector('.cerrar').blur(); cancelAnimationFrame(corre); corre = requestAnimationFrame(cuadro); }
  function terminar() {
    const antesR = +memoria.lee('caza', 0) || 0, nuevo = puntos > antesR; if (nuevo) memoria.pon('caza', puntos);
    cartel(t('j.fin', puntos), `<p>${t('j.cazados', cazados)}</p><p>${nuevo ? t('j.nuevo') : t('j.record', antesR)}</p>`, t('j.otra'));
  }
  function abrir() {
    if (document.querySelector('dialog[open]')) return;
    if (!d) {
      d = EXTRAS.ventana('juego', '<canvas></canvas><p class="hud" aria-hidden="true"><b>0</b><em></em><span>30</span></p><div class="cartel" aria-live="polite"></div><button type="button" class="cerrar">×</button>'); c = d.querySelector('canvas'); g = c.getContext('2d');
      c.addEventListener('pointerdown', e => { e.preventDefault(); tirar(e.clientX, e.clientY, e.pointerType !== 'mouse'); }); d.querySelector('.cerrar').onclick = () => d.close();
      d.addEventListener('close', () => { cancelAnimationFrame(corre); corre = 0; queda = 0; bichos = []; }); addEventListener('resize', () => { if (d.open) medir(); }); addEventListener('hashchange', () => d.close());
    }
    d.setAttribute('aria-label', t('j.titulo')); d.querySelector('.cerrar').setAttribute('aria-label', t('cerrar')); d.showModal(); colores(); medir(); queda = puntos = racha = 0; telas = []; avisos = []; pintar(); d.querySelector('.hud span').textContent = DURA; portada();
  }

  /* ---------- atajos ---------- */
  const irA = h => () => { location.hash = h; };
  const TECLAS = [['g i', 'inicio', irA('#/')], ['g w', 'nav.blog', irA('#/blog')], ['g p', 'nav.proyectos', irA('#/proyectos')], ['g a', 'nav.about', irA('#/about')],
    ['/', 'buscar todo', () => EXTRAS.abrir()], ['r', 'p.azar', () => EXTRAS.accion.azar()], ['t', 'tema', () => EXTRAS.accion.tema()], ['l', 'idioma', () => EXTRAS.accion.idioma()], ['b', 'j.titulo', () => abrir()], ['?', 'atajos', () => atajos()]];
  let ayuda, previa = '', reloj = 0;
  function atajos() {
    if (document.querySelector('dialog[open]')) return; ayuda ||= EXTRAS.ventana('atajos', '<div></div>'); ayuda.setAttribute('aria-label', t('atajos'));
    ayuda.firstChild.innerHTML = `<h2>${t('atajos')}</h2><dl>${TECLAS.map(([k, n]) => `<div><dt>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${t(n)}</dd></div>`).join('')}</dl><button type="button" class="cerrar" aria-label="${t('cerrar')}">×</button>`;
    ayuda.querySelector('.cerrar').onclick = () => ayuda.close(); ayuda.showModal();
  }
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.target.closest?.('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : ''; if (!k || k === '/') { previa = ''; return; }   /* «/» lo atiende extras.js */
    const o = TECLAS.find(([q]) => q === (previa ? previa + ' ' + k : k)); clearTimeout(reloj); previa = '';
    if (o) { e.preventDefault(); o[2](); } else if (k === 'g') { previa = 'g'; reloj = setTimeout(() => { previa = ''; }, 1200); }
  });
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-abre]'); if (b) ({juego: abrir, atajos, buscador: EXTRAS.abrir})[b.dataset.abre](); });
  return {abrir, atajos, estado: () => ({puntos, queda, bichos, racha}), adelantar: s => { queda = Math.min(queda, s); }};
})();
