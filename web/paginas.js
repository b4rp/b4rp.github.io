/* Las páginas: inicio, writeups, proyectos y about. Los textos en dos idiomas están en idioma.js; las figuras, en formas.js; el motor, en app.js. */
const lineaDe = p => B4.linea[LANG][p.id] || B4.linea.es[p.id] || desc(p).split(/(?<=\.)\s/)[0];
const corto = p => titulo(p).replace(/^BitBastion CTF — /, '').replace(/ — HTB Writeup$/, '');
const retosDe = p => enIngles(p.id)?.retos || p.retos;
const evento = p => p.c === 'HTB' ? 'Hack The Box' : 'BitBastion CTF';
const dato = p => p.retos.length ? t('n.retos', p.retos.length) : p.tags.includes('windows') ? 'Windows' : p.tags.includes('linux') ? 'Linux' : '';
const RETOS = B4.posts.reduce((n, p) => n + p.retos.length, 0), MAQUINAS = B4.posts.filter(p => p.c === 'HTB').length;

/* qué figura lleva cada writeup. Las máquinas de Hack The Box usan su propia imagen; el dibujo queda por si no carga.
   Un writeup nuevo sin figura propia lleva la telaraña. */
const DIBUJO = {web: 'mundo', osint: 'ojo', reversing: 'chip', crypto: 'candado', forense: 'huella', stego: 'foto', misc: 'onda', mailing: 'sobre', manage: 'engranaje'};
/* portadas con varias figuras que se turnan solas: [figura, segundos] */
const TURNOS = {mundo: [['mundo', 11], ['lanza', 8.6], ['jeringa', 11]]};
const figuraDe = p => p.c === 'HTB' && p.img ? FORMAS.deImagen('htb-' + p.id, p.img, DIBUJO[p.id] || 'tela') : DIBUJO[p.id] || 'tela';

/* un escenario: la figura a un lado y el texto al otro; al bajar cambian los dos. Cada tramo es [figura, contenido, nombre en el índice] */
const nombre = n => `<h2 class="nombre" style="--l:${Math.max(4, n.length)}">${n}</h2>`;
const flechita = (href, txt) => `<a class="ir" href="${href}">${txt} →</a>`;
const recorrido = (tramos, dice, extra = '') => `<div class="recorrido" style="--n:${tramos.length}"><header id="inicio"><canvas id="retrato" role="img" aria-label="${dice}"></canvas>
  ${tramos.map(([f, cont], i) => `<div class="portada tramo${i ? '' : ' on'}" data-forma="${f}"${i ? ' inert' : ''}>${cont}</div>`).join('')}
  <nav class="marcas" aria-label="${t('marcas')}">${tramos.map(([, , m], i) => `<button type="button"${i ? '' : ' class="on" aria-current="true"'}>${m}</button>`).join('')}${extra}</nav></header></div>`;

const inicio = () => recorrido([
  ['hacker', `<h1>b4rp</h1><p class="lema">${t('lema')}</p><p class="voz" id="voz" aria-live="polite"></p>`, 'b4rp'],
  ...[['tela', 'blog', t('ini.blog', RETOS, MAQUINAS)], ['escudo', 'proyectos', t('ini.proyectos')], ['zeus', 'about', t('ini.about')]]
    .map(([f, r, txt]) => [f, `${nombre(t('nav.' + r))}<p class="grande">${txt}</p>${flechita('#/' + r, t('entrar'))}`, t('nav.' + r)])], t('figura'));

const blog = () => `<h1 class="oculto-visual">${t('nav.blog')}</h1>` + recorrido(B4.posts.map(p => [figuraDe(p),
  `<p class="nota">${[evento(p), dato(p)].filter(Boolean).join(' · ')}</p>${nombre(corto(p))}<p class="grande">${lineaDe(p)}</p>${flechita(enlace(p), t('leer'))}<a class="alalista enmovil" href="#todos">${t('ver todos')} ↓</a>`, corto(p)]), t('figura.blog'),
  `<a class="alalista" href="#todos">${t('buscar todos')} ↓</a>`) +
  `<main class="ancha" id="todos"><h2>${t('todos writeups')}</h2><input id="busca" type="search" placeholder="${t('buscar')}" aria-label="${t('buscar')}">
  ${B4.posts.map(p => `<a class="fila" data-id="${p.id}" href="${enlace(p)}"><b>${corto(p)}</b><span>${lineaDe(p)}</span><em>${dato(p)}</em></a>`).join('')}<p class="sub vacio" hidden>${t('vacio')}</p></main>`;

const proyectos = () => `<main class="pagina ancha"><h1>${t('nav.proyectos')}</h1>
  <article class="pieza"><div class="foto viva"><canvas id="retrato" data-centro role="img" aria-label="${t('escudo')}"></canvas></div>
    <div><h2>BitBastion CTF</h2><p>${t('proy.ctf', RETOS)}</p>${flechita('https://github.com/b4rp/bitbastionctf', t('ver repo'))}${flechita('#/blog', t('leer writeups'))}</div></article>
  <article class="pieza"><div class="foto compara" style="--c:58%"><img src="portada-dia.jpg" alt="${t('portada dia')}" width="1366" height="768"><img src="portada-noche.jpg" alt="${t('portada noche')}" width="1366" height="768"><i></i><input type="range" min="0" max="100" value="58" aria-label="${t('comparar')}"></div>
    <div><h2>${t('este sitio')}</h2><p>${t('proy.sitio')}</p>${flechita('https://github.com/b4rp', t('ver github'))}</div></article></main>`;

const HTB = 'https://app.hackthebox.com/public/users/96938', THM = 'https://tryhackme.com/p/b4rp';
const about = () => {
  const cert = (a, b) => `<p class="cert"><b>${a}</b><span>${b}</span></p>`;
  return `<main class="pagina ancha"><h1>${t('hola')}</h1><p class="grande medio">${t('about.p')}</p>
  <p class="redes"><a href="https://github.com/b4rp">GitHub</a><a href="${HTB}">Hack The Box</a><a href="${THM}">TryHackMe</a><span>Discord: b4rp</span></p>
  <div class="hilado"><ol class="hitos"><canvas aria-hidden="true"></canvas>${t('hitos', RETOS).map(([f, n, x]) => `<li><time>${f}</time><b>${n}</b><span>${x}</span></li>`).join('')}</ol>
  <div class="lado"><h2>${t('certificaciones')}</h2>${cert('CRTOM', 'Red Team Leaders')}${cert('CPPS', 'Hack &amp; Fix')}
    <h2>${t('plataformas')}</h2><p class="insignias"><a href="${HTB}"><img src="https://www.hackthebox.com/badge/image/96938" alt="Hack The Box"></a><a href="${THM}"><img src="https://tryhackme-badges.s3.amazonaws.com/b4rp.png" alt="TryHackMe"></a></p>
    <h2>${t('herramientas')}</h2>${t('stack').map(([a, b]) => cert(a, b)).join('')}</div></div>
  <iframe class="caballero" src="contenido/ascii-knight.html" title="ASCII Knight" loading="lazy"></iframe><p class="legal">${t('legal')}</p></main>`;
};

/* ---------- comportamiento ---------- */
const soltar = [];   /* lo que hay que quitar al cambiar de página */
const oir = (que, f, o) => { addEventListener(que, f, o); soltar.push(() => removeEventListener(que, f, o)); };
/* al bajar, cada tramo trae su texto y su figura. desde: por cuál empezar */
function recorrer(desde = 0) {
  const caja = $('.recorrido'), ts = [...caja.querySelectorAll('.tramo')], ms = [...caja.querySelectorAll('.marcas button')], paso = () => innerHeight * .8, tope = i => Math.max(0, Math.min(ts.length - 1, i)); let actual = 0, turno = 0, reloj = 0;
  /* con movimiento reducido, o si no se está mirando, no cambian */
  const turnar = () => { clearTimeout(reloj); const l = TURNOS[ts[actual].dataset.forma]; if (l && !reducido) reloj = setTimeout(() => { if (!caja.isConnected) return; if (enPantalla && !document.hidden) formar(l[++turno % l.length][0]); turnar(); }, l[turno % l.length][1] * 1000); };
  const ver = () => {
    if (!caja.isConnected) return; const i = tope(Math.round((scrollY - caja.offsetTop) / paso())); if (i === actual) return; actual = i;
    ts.forEach((e, j) => { e.classList.toggle('on', j === i); e.inert = j !== i; });
    ms.forEach((e, j) => { e.classList.toggle('on', j === i); j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); });
    const l = TURNOS[ts[i].dataset.forma]; formar(l ? l[++turno % l.length][0] : ts[i].dataset.forma); turnar();
  };
  const ir = (i, suave = !reducido) => scrollTo({top: caja.offsetTop + tope(i) * paso(), behavior: suave ? 'smooth' : 'instant'});
  oir('scroll', ver, {passive: true});
  oir('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest('input,#tema')) ir(actual + (e.key === 'ArrowRight' ? 1 : -1)); });
  ms.forEach((e, i) => e.onclick = () => ir(i));
  vista.querySelectorAll('.alalista').forEach(a => a.onclick = e => { e.preventDefault(); $('#todos').scrollIntoView({behavior: reducido ? 'auto' : 'smooth'}); });
  if (desde > 0) { ir(desde, false); ver(); } else turnar();
}
function buscador() {
  const caja = $('#busca'), textos = new Map(B4.posts.map(p => [p.id, [p.t, titulo(p), evento(p), dato(p), lineaDe(p), desc(p), ...p.tags, ...p.tags.map(etiqueta), ...p.retos, ...retosDe(p)].join(' ').toLowerCase()]));
  caja.oninput = () => { const v = caja.value.trim().toLowerCase(); let n = 0; vista.querySelectorAll('.fila').forEach(a => { const si = textos.get(a.dataset.id).includes(v); a.hidden = !si; n += si; }); $('.vacio').hidden = n > 0; };
}
function comparador() { const c = $('.compara'); c.querySelector('input').oninput = e => c.style.setProperty('--c', e.target.value + '%'); }
