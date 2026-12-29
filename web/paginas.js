/* Las páginas: inicio, writeups, proyectos y about. Los textos en dos idiomas están en idioma.js; las figuras, en formas.js y figuras.js; el motor, en app.js. */
const tecnicas = p => p.tags.filter(g => !/^(windows|linux)$/.test(g)).slice(0, 5).map(etiqueta).join(' · ');
const corto = p => titulo(p).replace(/^BitBastion CTF — /, '').replace(/ — HTB Writeup$/, '');
const retosDe = p => enIngles(p.id)?.retos || p.retos;
const dato = p => p.retos.length ? t('n.retos', p.retos.length) : p.tags.includes('windows') ? 'Windows' : p.tags.includes('linux') ? 'Linux' : '';
/* dificultad de Hack The Box, con su color (extras.css): verde, amarillo, rojo y un rojo más fuerte */
const NIVELES = ['Easy', 'Medium', 'Hard', 'Insane'], placa = n => `<i class="dif ${n.toLowerCase()}">${n[0].toUpperCase() + n.slice(1)}</i>`, dificultad = p => NIVELES.includes(B4.dificultad[p.id]) ? placa(B4.dificultad[p.id]) : '';
const RETOS = B4.posts.reduce((n, p) => n + p.retos.length, 0), MAQUINAS = B4.posts.filter(p => !p.retos.length).length;

/* ---------- plataformas: cada una con su logo (formas.js) y sus writeups. El color va solo en el logo; lo demás sigue la temática del sitio. La lista está en datos.js ----------
   Las que aún no tienen writeups no se muestran. En local, ?todas#/blog las enseña todas. */
const TODAS = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('todas');
const seccion = id => B4.plataformas.find(s => s.id === id), deSeccion = s => B4.posts.filter(p => p.s === s.id);
const SECCIONES = B4.plataformas.filter(s => TODAS || deSeccion(s).length);
const cuenta = s => { const l = deSeccion(s), r = l.reduce((n, p) => n + p.retos.length, 0); return [t('n.writeups', l.length), r && t('n.retos', r)].filter(Boolean).join(' · '); };
const ancha = p => p.s === 'bitbastion';   /* sus portadas son banners; las demás, el avatar circular de la máquina */

const flechita = (href, txt) => `<a class="ir" href="${href}">${txt} →</a>`;
const imagen = p => enIngles(p.id)?.img || p.img;

/* ---------- inicio: cuatro escenas que pasan solas, sin deslizar ----------
   El menú es la cabecera: marca en cuál va y, al señalar una sección, salta a ella. Cada escena es [figuras que se turnan, contenido]; las figuras están en formas.js y figuras.js. */
const escudo = (w, h) => `<canvas class="escudito" width="${w}" height="${h}"></canvas>`, ESCUDO = escudo(600, 480);   /* el de BitBastion, en chico: su banner no se leería */
const chica = p => ancha(p) ? ESCUDO : `<img src="${p.img}" alt="" width="300" height="300">`;
const mini = (href, dibujo, txt) => `<a href="${href}">${dibujo}<b>${txt}</b></a>`;
const inicio = () => {
  const p = B4.posts[0], escena = (r, dice, cont) => `<h2><a href="#/${r}">${t('nav.' + r)}</a></h2><p class="lema">${dice}</p>${cont}${flechita('#/' + r, t('entrar'))}`;
  const lista = [
    ['hacker', `<h1>b4rp</h1><p class="lema">${t('lema')}</p><a class="ultimo" href="${enlace(p)}">${ancha(p) ? escudo(400, 400) : chica(p)}<span><small>${t('ultimo')}</small><b>${corto(p)}</b><em>${seccion(p.s).n} · ${dificultad(p) ? dificultad(p) + ' ' : ''}${p.tags.slice(0, dificultad(p) ? 1 : 3).map(etiqueta).join(', ')}</em></span></a>${flechita(enlace(p), `${t('ultimo')}: ${corto(p)}`)}`],
    ['tela', escena('blog', t('ini.blog', RETOS, MAQUINAS), `<div class="minis">${B4.posts.filter(q => !ancha(q)).slice(0, 2).map(q => mini(enlace(q), chica(q), corto(q))).join('')}${mini('#/blog/bitbastion', ESCUDO, 'BitBastion')}</div>`)],
    ['lanza robot portatil', escena('proyectos', t('ini.proyectos'), `<div class="minis dos">${mini('https://github.com/b4rp/bitbastionctf', escudo(600, 315), 'BitBastion CTF')}${mini('#/proyectos', '<img src="portada-noche.jpg" alt="" width="1366" height="768">', t('este sitio'))}</div>`)],
    ['cyber cabeza huella', escena('about', t('ini.about'), redes())]];
  return `<header id="inicio"><canvas id="retrato" role="img" aria-label="${t('figura')}"></canvas>
  ${lista.map(([f, cont], i) => `<div class="portada tramo${i ? '' : ' on'}" data-forma="${f}"${i ? ' inert' : ''}>${cont}</div>`).join('')}
  <nav class="pasos" aria-label="${t('marcas')}">${['b4rp', t('nav.blog'), t('nav.proyectos'), t('nav.about')].map(n => `<button type="button" aria-label="${n}"></button>`).join('')}</nav></header>`;
};

/* ---------- writeups: el más nuevo en grande y el resto en un muro, con filtro por plataforma y buscador ---------- */
const cuadrito = p => `<span class="cuadro${ancha(p) ? '' : ' maquina'}">${ancha(p) ? '' : EXTRAS.tela(p.id)}<img src="${imagen(p)}" alt="" ${ancha(p) ? 'width="1200" height="630"' : 'width="300" height="300"'}>${dificultad(p)}${EXTRAS.marca(p.id)}</span>`;
const blog = () => `<main class="pagina ancha" id="todos"><h1>${t('nav.blog')}</h1>
  <div class="herramientas"><div class="filtros" role="group" aria-label="${t('filtrar')}">${[['', t('todos'), B4.posts.length], ...SECCIONES.map(s => [s.id, s.n, deSeccion(s).length])].map(([id, n, k]) => `<button type="button" data-id="${id}">${n} <i>${k}</i></button>`).join('')}</div>
  <div class="niveles" role="group" aria-label="${t('filtrar nivel')}">${NIVELES.filter(n => B4.posts.some(p => B4.dificultad[p.id] === n)).map(n => `<button type="button" class="${n.toLowerCase()}" data-n="${n}">${n} <i>${B4.posts.filter(p => B4.dificultad[p.id] === n).length}</i></button>`).join('')}</div>
  <input id="busca" type="search" placeholder="${t('buscar')}" aria-label="${t('buscar')}"></div>
  <a class="destacado"></a>
  <div class="muro">${B4.posts.map(p => `<a class="fila" data-id="${p.id}" href="${enlace(p)}">${cuadrito(p)}<b>${corto(p)}</b><em>${seccion(p.s).n}</em><small></small></a>`).join('')}</div><p class="sub vacio" hidden>${t('vacio')}</p></main>`;

/* la página de una plataforma: su logo y, debajo, una tapa por writeup */
const plataforma = s => `<main class="pagina ancha"><div class="marca-pag"><div>${migas(`<a href="#/blog">${t('nav.blog')}</a>`, s.n)}<h1>${s.n}</h1><p class="sub">${cuenta(s)}${LECTURA.van(deSeccion(s))}</p></div>
  <div class="viva"><canvas id="retrato" data-centro role="img" aria-label="${t('logo de', s.n)}"></canvas></div></div>
  <div class="tapas${deSeccion(s).some(ancha) ? '' : ' maquinas'}">${deSeccion(s).map(p => `<a class="tapa" data-id="${p.id}" href="${enlace(p)}"><img src="${imagen(p)}" alt="" loading="lazy" ${ancha(p) ? 'width="1200" height="630"' : 'width="300" height="300"'}><span><b>${corto(p)}</b>${dato(p) ? `<em>${dificultad(p)}${dato(p)}</em>` : ''}<span>${tecnicas(p)}</span></span></a>`).join('') || `<p class="sub">${t('sin writeups')}</p>`}</div></main>`;

const proyectos = () => `<main class="pagina ancha"><h1>${t('nav.proyectos')}</h1>
  <article class="pieza"><div class="foto viva"><canvas id="retrato" data-centro role="img" aria-label="${t('escudo')}"></canvas></div>
    <div><h2>BitBastion CTF</h2><p>${t('proy.ctf', RETOS)}</p>${flechita('https://github.com/b4rp/bitbastionctf', t('ver repo'))}${flechita('#/blog/bitbastion', t('leer writeups'))}<p class="cats">${B4.posts.filter(p => p.s === 'bitbastion').map(p => `<a href="${enlace(p)}">${corto(p)} <i>${p.retos.length}</i></a>`).join('')}</p></div></article>
  ${TALLER.retos()}
  <article class="pieza vuelta"><div class="foto compara" style="--c:58%"><img src="portada-dia.jpg" alt="${t('portada dia')}" width="1366" height="768"><img src="portada-noche.jpg" alt="${t('portada noche')}" width="1366" height="768"><i></i><input type="range" min="0" max="100" value="58" aria-label="${t('comparar')}"></div>
    <div><h2>${t('este sitio')}</h2><p>${t('proy.sitio')}</p>${flechita('https://github.com/b4rp', t('ver github'))}</div></article>
  ${TALLER.taller()}</main>`;

const [HTB, THM] = ['htb', 'thm'].map(id => REDES.find(r => r.id === id).u);
const about = () => {
  const cert = (a, b) => `<p class="cert"><b>${a}</b><span>${b}</span></p>`;
  return `<main class="pagina ancha"><h1>${t('hola')}</h1><p class="grande medio">${t('about.p')}</p>
  ${redes()}
  <div class="hilado"><ol class="hitos"><canvas aria-hidden="true"></canvas>${t('hitos', RETOS).map(([f, n, x]) => `<li><time>${f}</time><b>${n}</b><span>${x}</span></li>`).join('')}</ol>
  <div class="lado"><h2>${t('certificaciones')}</h2>${cert('CRTOM', 'Red Team Leaders')}${cert('CPPS', 'Hack &amp; Fix')}
    <h2>${t('plataformas')}</h2><p class="insignias"><a href="${HTB}"><img src="https://www.hackthebox.com/badge/image/96938" alt="Hack The Box"></a><a href="${THM}"><img src="https://tryhackme-badges.s3.amazonaws.com/b4rp.png" alt="TryHackMe"></a></p>
    <h2>${t('herramientas')}</h2>${t('stack').map(([a, b]) => cert(a, b)).join('')}</div></div>
  <iframe class="caballero" src="contenido/ascii-knight.html" title="ASCII Knight" loading="lazy"></iframe><p class="legal">${t('legal')}</p></main>`;
};

/* el mismo dibujo y la misma frase que 404.html (importar/publicar.py) */
const nada = () => `<main class="pagina nada"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="cuerda" d="M24 5V-400"/>${COLGADO}</svg><h1>404</h1><p>${t('404')}</p><p><a href="#/">b4rp</a><a href="#/blog">${t('nav.blog')}</a></p></main>`;

/* ---------- comportamiento ---------- */
const soltar = [];   /* lo que hay que quitar al cambiar de página */
const oir = (que, f, o) => { addEventListener(que, f, o); soltar.push(() => removeEventListener(que, f, o)); };
/* el caballero ASCII del About se mueve solo mientras se ve: fuera de la pantalla se le guarda el turno */
function caballero() {
  const f = $('.caballero'); let ve = false;
  const turno = () => { try { const w = f.contentWindow, pide = w.pide ||= w.requestAnimationFrame.bind(w); w.requestAnimationFrame = ve ? pide : g => { w.guardado = g; }; if (ve && w.guardado) { pide(w.guardado); w.guardado = null; } } catch {} };
  const o = new IntersectionObserver(e => { ve = e[e.length - 1].isIntersecting; turno(); }); o.observe(f); f.addEventListener('load', turno); soltar.push(() => o.disconnect());
}
/* los escuditos se dibujan con la misma figura de formas.js */
function escuditos() { vista.querySelectorAll('.escudito').forEach(c => { const g = c.getContext('2d'), k = c.height * .84 / 1000; g.translate(c.width / 2 - 500 * k, c.height / 2 - 492 * k); g.scale(k, k); FORMAS.bitbastion(g); }); }

/* las escenas del inicio. Mientras el mouse o el teclado están sobre el menú o el contenido, no cambian; con movimiento reducido no pasan solas */
let escenaVa = 0, vueltas = [];
function escenas(sigue) {
  const DURA = [7000, 8000, 8000, 8000], caja = $('#inicio'), es = [...caja.querySelectorAll('.tramo')], menu = $('#nav'), enlaces = [...menu.children], pasos = [...caja.querySelectorAll('.pasos button')];
  let reloj = 0, espera = 0, sujeto = false, desde = null; if (!sigue) { escenaVa = 0; vueltas = [0, -1, -1, -1]; }
  const marcar = () => {
    es.forEach((e, k) => { e.classList.toggle('on', k === escenaVa); e.inert = k !== escenaVa; }); enlaces.forEach((a, k) => a.classList.toggle('activo', k === escenaVa - 1));
    pasos.forEach((b, k) => k === escenaVa ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); document.body.classList.toggle('solo-mascara', !escenaVa);   /* el nombre pasa arriba cuando el grande no está */
  };
  const seguir = () => { clearTimeout(reloj); if (!reducido && !sujeto) reloj = setTimeout(() => document.hidden ? seguir() : ver(escenaVa + 1), DURA[escenaVa]); };
  const ver = i => { clearTimeout(espera); i = (i + es.length) % es.length; if (i !== escenaVa) { escenaVa = i; const f = es[i].dataset.forma.split(' '); marcar(); formar(f[++vueltas[i] % f.length]); } seguir(); };
  const sujetar = v => { if (v !== sujeto) { sujeto = v; seguir(); } };
  const pon = (e, que, f) => { e.addEventListener(que, f); soltar.push(() => e.removeEventListener(que, f)); }, raton = f => e => { if (e.pointerType === 'mouse') f(e); };
  enlaces.forEach((a, i) => { pon(a, 'pointerenter', raton(() => { clearTimeout(espera); espera = setTimeout(() => ver(i + 1), 70); sujetar(true); })); pon(a, 'focus', () => { if (a.matches(':focus-visible')) { ver(i + 1); sujetar(true); } }); pon(a, 'blur', () => sujetar(false)); });
  pon(menu, 'pointerleave', raton(() => { clearTimeout(espera); sujetar(false); }));
  pon(caja, 'pointerover', raton(e => sujetar(!!e.target.closest('.tramo *')))); pon(caja, 'pointerleave', raton(() => sujetar(false)));
  pon(caja, 'focusin', e => { if (e.target.matches(':focus-visible')) sujetar(true); }); pon(caja, 'focusout', () => sujetar(false));
  /* en el celular: puntos, o deslizar el dedo hacia los lados */
  pasos.forEach((b, i) => b.onclick = () => ver(i));
  pon(caja, 'touchstart', e => { desde = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }); pon(caja, 'touchend', e => { if (!desde) return; const d = e.changedTouches[0], x = d.clientX - desde[0], y = d.clientY - desde[1]; desde = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) ver(escenaVa + (x < 0 ? 1 : -1)); });
  oir('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest('input,#tema')) ver(escenaVa + (e.key === 'ArrowRight' ? 1 : -1)); });
  soltar.push(() => { clearTimeout(reloj); clearTimeout(espera); }); marcar(); seguir();
}

/* al filtrar, el grande pasa a ser el más nuevo de esa plataforma; al buscar, solo queda el muro */
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function muro() {
  const caja = $('#busca'), grande = $('.destacado'), botones = [...vista.querySelectorAll('.filtros button')], niveles = [...vista.querySelectorAll('.niveles button')], filas = [...vista.querySelectorAll('.fila')];
  const textos = new Map(B4.posts.map(p => [p.id, llano([p.t, titulo(p), seccion(p.s).n, dato(p), B4.dificultad[p.id] || '', desc(p), ...p.tags, ...p.tags.map(etiqueta), ...p.retos, ...retosDe(p)].join(' '))]));
  /* bajo cada portada, los retos y las técnicas que coinciden con lo buscado */
  const halla = (p, v) => v.length > 1 ? [...new Set([...retosDe(p), ...p.tags.map(etiqueta)])].filter(x => llano(x).includes(v)).slice(0, 3).join(' · ') : '';
  const ver = () => {
    const v = llano(caja.value.trim()), f = leido.filtro || '', conNivel = B4.posts.some(p => (!f || p.s === f) && B4.dificultad[p.id]), n = conNivel && leido.nivel || '', l = B4.posts.filter(p => (!f || p.s === f) && (!n || B4.dificultad[p.id] === n) && textos.get(p.id).includes(v)), g = v ? null : l[0];
    botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === f)); $('.niveles').hidden = !conNivel; niveles.forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n)); grande.hidden = !g; $('.vacio').hidden = l.length > 0;
    if (g) { grande.href = enlace(g); grande.dataset.id = g.id; grande.innerHTML = `${cuadrito(g)}<span><small>${f ? t('ultimo de', seccion(f).n) : t('ultimo')}</small><b>${corto(g)}</b><em>${seccion(g.s).n} · ${g.f}</em><span class="tecs">${g.tags.slice(0, 5).map(x => `<i>${etiqueta(x)}</i>`).join('')}</span><span class="leer">${t('leer')} →</span></span>`; }
    filas.forEach(a => { const p = l.find(q => q.id === a.dataset.id); a.hidden = !p || p === g; a.lastChild.textContent = p && v ? halla(p, v) : ''; });
  };
  if (leido.filtro && !SECCIONES.some(s => s.id === leido.filtro)) leido.filtro = '';
  if (leido.busca) { caja.value = leido.busca; delete leido.busca; }
  botones.forEach(b => b.onclick = () => { leido = {filtro: b.dataset.id, nivel: leido.nivel}; ver(); }); niveles.forEach(b => b.onclick = () => { leido = {filtro: leido.filtro, nivel: leido.nivel === b.dataset.n ? '' : b.dataset.n}; ver(); }); caja.oninput = ver; ver();
}
function comparador() { const c = $('.compara'); c.querySelector('input').oninput = e => c.style.setProperty('--c', e.target.value + '%'); }
