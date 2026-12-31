/* Extras: buscador de todo el sitio (Ctrl K), visor de capturas, progreso de lectura, enlaces a secciones,
   «sigue leyendo» y el relieve de las portadas. Va antes de app.js, que lo llama; de app.js solo se usa lo que ya existe al llamarlo. */
const EXTRAS = (() => {
  const memoria = {lee(k, si) { try { return JSON.parse(localStorage.getItem(k)) ?? si; } catch { return si; } }, pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }};
  const limpio = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const esIndice = s => /^(Índice|Contents)$/.test(s);
  const ventana = (id, dentro) => { const d = document.createElement('dialog'); d.id = id; d.innerHTML = dentro; document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); return d; };

  /* ---------- direcciones ----------
     #/post/web/3 abre la tercera sección. El número vale en los dos idiomas. Los enlaces copiados no llevan idioma: cada quien lo lee en el suyo. */
  const numero = () => +location.hash.split('/')[3] || 0;
  const aSeccion = (id, n) => `#/post/${id}${n ? '/' + n : ''}`;
  const enlaceDe = (p, n) => n || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? location.origin + location.pathname + aSeccion(p.id, n) : `${location.origin}/posts/${p.s === 'bitbastion' ? 'bitbastion-' : ''}${p.id}/`;   /* esta muestra título e imagen al compartirla */

  /* ---------- buscador ---------- */
  const indices = {};
  /* un trozo por sección de cada writeup: {p, n, t: título, x: texto, l: texto sin tildes ni mayúsculas} */
  async function indexar() {
    const lang = LANG; if (indices[lang]) return;
    await Promise.all(B4.posts.map(p => cargar(clave(p.id)))); if (lang !== LANG) return;
    const l = []; let todo = true;
    for (const p of B4.posts) {
      const html = B4.cuerpo[clave(p.id)]; if (!html) { todo = false; continue; }
      let n = 0, va = {p, n: 0, t: '', x: ''}; l.push(va);
      for (const e of new DOMParser().parseFromString(html, 'text/html').body.children) {
        if (e.tagName === 'H2') { const t = e.textContent.trim(); if (esIndice(t)) va = null; else l.push(va = {p, n: ++n, t: t.replace(/ \(\d+ pts\)$/, ''), x: ''}); } else if (va) va.x += ' ' + e.textContent;
      }
    }
    for (const o of l) { o.x = o.x.replace(/\s+/g, ' ').normalize('NFC').trim(); o.l = llano(o.x); o.lt = llano(o.t); o.lp = llano([corto(o.p), seccion(o.p.s).n, ...o.p.tags, ...o.p.tags.map(etiqueta)].join(' ')); }
    if (todo) indices[lang] = l; return l;
  }
  function hallar(v, l) {
    const pal = v.split(/\s+/), porPost = {}, sano = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), entera = pal.map(w => new RegExp(`(?<!\\w)${sano(w)}(?!\\w)`)), junto = pal.length > 1 && new RegExp(pal.map(sano).join('\\W{0,3}'));
    /* vale más la palabra entera que un pedazo («alg» no es «algoritmo»), el título que el texto y, si son varias, que estén juntas: «alg none» halla alg:none */
    return l.map(o => {
      let s = 0; for (const [i, w] of pal.entries()) { const a = o.lt.includes(w), b = o.lp.includes(w), c = o.l.includes(w), e = entera[i]; if (!a && !b && !c) return null; s += (a ? e.test(o.lt) ? 14 : 5 : 0) + (b ? o.n ? 1 : 12 : 0) + (c ? e.test(o.l) ? 5 : 2 : 0); }
      if (junto) s += (junto.test(o.lt) ? 16 : 0) + (junto.test(o.l) ? 14 : 0);
      /* una sección tiene que decir algo de lo buscado por sí misma; si no, basta con su writeup */
      if (o.n && !pal.some(w => o.lt.includes(w) || o.l.includes(w))) return null; return {o, s};
    }).filter(Boolean).sort((a, b) => b.s - a.s).filter(({o}) => (porPost[o.p.id] = (porPost[o.p.id] || 0) + 1) <= 5).slice(0, 18).map(r => r.o);
  }
  const marcar = (txt, pal) => {
    const l = llano(txt), en = new Uint8Array(txt.length); for (const w of pal) for (let i = l.indexOf(w); i >= 0; i = l.indexOf(w, i + w.length)) en.fill(1, i, i + w.length);
    let r = '', i = 0; while (i < txt.length) { let j = i; while (j < txt.length && en[j] === en[i]) j++; const s = limpio(txt.slice(i, j)); r += en[i] ? `<mark>${s}</mark>` : s; i = j; } return r;
  };
  const trozo = (o, pal) => { const i = Math.min(...pal.map(w => o.l.indexOf(w)).filter(i => i >= 0)); if (i === Infinity) return ''; 
    let a = Math.max(0, i - 36), b = Math.min(o.x.length, a + 150); if (a) { const e = o.x.indexOf(' ', a); if (e >= 0 && e < i) a = e + 1; } if (b < o.x.length) { const e = o.x.lastIndexOf(' ', b); if (e > i + 40) b = e; }   /* sin cortar palabras */
    return (a ? '…' : '') + marcar(o.x.slice(a, b), pal) + (b < o.x.length ? '…' : ''); };

  let paleta, caja, lista, elegido = 0, opciones = [], buscado = null;
  const accion = {tema: () => $('#tema').click(), idioma: () => ponerIdioma(LANG === 'es' ? 'en' : 'es'), azar: () => { const p = B4.posts.filter(p => p.retos.length), k = Math.random() * RETOS | 0; let i = k; for (const o of p) { if (i < o.retos.length) return ir(aSeccion(o.id, i + 1)); i -= o.retos.length; } }, juego: () => JUEGO.abrir(), atajos: () => JUEGO.atajos()};
  const ir = h => { if (location.hash === h) llegar(true); else location.hash = h; };
  /* el reto escondido del sitio. Aquí solo está la huella de la flag; las pistas empiezan en la consola */
  const HUELLA = '9b9f2fdc24ea161ed6b42a3284bd02b99962af807e42a546941e84f7df07ca81';
  async function probar(v) {
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))].map(b => b.toString(16).padStart(2, '0')).join(''); if (caja.value.trim() !== v) return;
    const si = h === HUELLA; opciones = []; lista.innerHTML = `<p class="veredicto${si ? ' si' : ''}">${t(si ? 'ctf.si' : 'ctf.no')}</p>`; if (si) { LECTURA.festejar(caja, paleta); dispatchEvent(new CustomEvent('zeus', {detail: t('z.flag')})); }
  }
  console.log('%cb4rp%c\n' + t('ctf.pista'), 'font:700 34px sans-serif;color:#ff3b40', 'font:13px monospace');
  function listar() {
    if (/^b4rp\{.+\}$/.test(caja.value.trim()) && globalThis.crypto?.subtle) return void probar(caja.value.trim());
    const v = llano(caja.value.trim()), pal = v.split(/\s+/).filter(Boolean), l = indices[LANG];
    const fijas = [['#/', t('inicio')], ['#/blog', t('nav.blog')], ['#/proyectos', t('nav.proyectos')], ['#/about', t('nav.about')], ['#/proyectos/retos', t('reto.h')], ['#/proyectos/taller', t('taller.h')]].map(([h, n]) => ({h, n})), hace = [['azar', t('p.azar')], ['juego', t('j.titulo')], ['tema', t('tema')], ['idioma', t('idioma')], ['atajos', t('atajos')]].map(([a, n]) => ({a, n}));
    const lleva = memoria.lee('lectura', {}), sigue = B4.posts.filter(p => lleva[p.id]?.n && lleva[p.id].p < .97).slice(0, 3).map(p => ({h: aSeccion(p.id, lleva[p.id].n + 1), n: corto(p), d: Math.round(lleva[p.id].p * 100) + ' %'}));
    const coincide = o => llano(o.n).includes(v);
    const grupos = v ? [[t('p.hallado'), v.length > 1 && l ? hallar(v, l).map(o => ({h: aSeccion(o.p.id, o.n), n: marcar(o.t || corto(o.p), pal), html: true, d: o.n ? corto(o.p) : seccion(o.p.s).n, k: o.n ? '' : dificultad(o.p), x: trozo(o, pal), pal})) : []], [t('p.ir'), [...fijas, ...hace].filter(coincide)]]
      : [[t('p.seguir'), sigue], [t('p.ir'), fijas], [t('p.hacer'), hace]];
    opciones = grupos.flatMap(g => g[1]); elegido = 0; let i = 0;
    lista.innerHTML = grupos.filter(g => g[1].length).map(([g, os]) => `<div role="group" aria-label="${g}"><p>${g}</p>${os.map(o => `<a role="option" id="op${i}" data-i="${i++}" tabindex="-1" ${o.h ? `href="${o.h}"` : 'href="#"'}><b>${o.html ? o.n : limpio(o.n)}</b>${o.d ? `<em>${o.k || ''}${limpio(o.d)}</em>` : ''}${o.x ? `<small>${o.x}</small>` : ''}</a>`).join('')}</div>`).join('') || `<p>${v.length > 1 && !l ? t('cargando') : t('vacio')}</p>`;
    senalar(0);
  }
  function senalar(i, mover = true) {
    const os = lista.querySelectorAll('a'); elegido = os.length ? (i + os.length) % os.length : 0;
    os.forEach((a, k) => a.setAttribute('aria-selected', k === elegido)); if (os.length) { caja.setAttribute('aria-activedescendant', 'op' + elegido); if (mover) elegido ? os[elegido].scrollIntoView({block: 'nearest'}) : lista.scrollTop = 0; } else caja.removeAttribute('aria-activedescendant');
  }
  function usar(i) { const o = opciones[i]; if (!o) return; paleta.close(); if (o.a) return accion[o.a](); buscado = o.pal || null; ir(o.h); }
  function abrir() {
    if (document.querySelector('dialog[open]')) return;
    if (!paleta) {
      paleta = ventana('paleta', '<div><label><i data-icono="lupa"></i><input type="search" role="combobox" aria-expanded="true" aria-controls="pal-lista" aria-autocomplete="list" autocomplete="off" spellcheck="false"></label><div id="pal-lista" role="listbox"></div><p class="teclas"></p></div>');
      caja = paleta.querySelector('input'); lista = paleta.querySelector('#pal-lista'); pintarIconos(paleta); caja.oninput = listar;
      paleta.addEventListener('keydown', e => { const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (d) { e.preventDefault(); senalar(elegido + d); } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); usar(elegido); } });
      lista.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (a.hash !== '#' && (e.ctrlKey || e.metaKey || e.shiftKey) && opciones[a.dataset.i].h) return; e.preventDefault(); usar(+a.dataset.i); });
      lista.addEventListener('pointermove', e => { const a = e.target.closest('a'); if (a && +a.dataset.i !== elegido) senalar(+a.dataset.i, false); });
    }
    paleta.setAttribute('aria-label', t('buscar todo')); lista.setAttribute('aria-label', t('p.hallado')); caja.placeholder = t('p.pista'); caja.setAttribute('aria-label', t('p.pista')); paleta.querySelector('.teclas').innerHTML = t('p.teclas');
    caja.value = ''; paleta.showModal(); caja.focus(); listar(); indexar().then(() => { if (paleta.open && caja.value) listar(); });
  }
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); paleta?.open ? paleta.close() : abrir(); }
    else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea')) { e.preventDefault(); abrir(); }
  });

  /* ---------- llegar a una sección (y, si se viene del buscador, a lo buscado, que queda marcado) ---------- */
  function llegar(suave) {
    globalThis.CSS?.highlights?.delete('hallado'); if (!titulos.length) return;
    const n = numero(), h = titulos[n - 1], pal = buscado; buscado = null; if (!h && !pal) return;
    const marcas = [];
    if (pal) {
      const fin = titulos[n] || null, w = document.createTreeWalker(vista.querySelector('.cuerpo'), 4);
      while (w.nextNode() && marcas.length < 200) {
        const e = w.currentNode; if (h && !(h.compareDocumentPosition(e) & 4)) continue; if (fin && fin.compareDocumentPosition(e) & 4) break; if (e.parentNode.closest('button')) continue;
        const l = llano(e.data); if (l.length === e.data.length) for (const p of pal) for (let i = l.indexOf(p); i >= 0; i = l.indexOf(p, i + p.length)) { const r = new Range(); r.setStart(e, i); r.setEnd(e, i + p.length); marcas.push(r); }
      }
      if (marcas.length && globalThis.Highlight) CSS.highlights.set('hallado', new Highlight(...marcas));
    }
    if (marcas.length) LECTURA.abrir(marcas[0].startContainer.parentNode.closest('.codigo'));
    /* si lo buscado está en el título de la sección, se muestra desde el título */
    const alTitulo = h && (!marcas.length || h.contains(marcas[0].startContainer)); if (!h && !marcas.length) return;
    const alto = () => Math.max(0, alTitulo ? h.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(h).scrollMarginTop) : marcas[0].getBoundingClientRect().top + scrollY - innerHeight * .35);
    scrollTo({top: alto(), behavior: suave && !reducido ? 'smooth' : 'instant'}); if (suave) return;
    /* las fuentes o las imágenes pueden correr la página: se reacomoda, salvo que el lector ya se haya movido */
    let fue = scrollY; const donde = titulos; [250, 900].forEach(ms => setTimeout(() => { if (donde === titulos && Math.abs(scrollY - fue) < 3 && Math.abs(alto() - scrollY) > 2) { scrollTo({top: alto(), behavior: 'instant'}); fue = scrollY; } }, ms));
  }

  /* ---------- progreso de lectura: solo en este navegador ---------- */
  let lleva = null, sinGuardar = false;
  function avance(parte, n) { if (!lleva || scrollY < 300) return; const o = lleva.todo[lleva.id] ||= {p: 0, n: 0}; if (o.p < .97) o.p = +parte.toFixed(3); o.n = n;   /* por dónde va, no lo más lejos que saltó; terminado, queda leído */
    if (!sinGuardar) { sinGuardar = true; setTimeout(guardar, 700); } }
  function guardar() { if (sinGuardar) { sinGuardar = false; memoria.pon('lectura', lleva.todo); } }
  addEventListener('pagehide', guardar);
  /* «nuevo»: lo publicado desde la última visita, hasta que se abre. En la primera visita no hay nada nuevo */
  let vistos = memoria.lee('vistos', null); if (!Array.isArray(vistos)) memoria.pon('vistos', vistos = B4.posts.map(p => p.id));
  const marca = id => { if (!vistos.includes(id)) return `<span class="leido fin nuevo">${t('nuevo')}</span>`; const o = memoria.lee('lectura', {})[id]; return !o ? '' : o.p >= .97 ? `<span class="leido fin">${t('leido')}</span>` : o.p > .03 ? `<span class="leido" style="--p:${o.p * 100}%"></span>` : ''; };

  /* ---------- lo que se agrega a cada writeup ---------- */
  const minutos = c => { const palabras = s => s.split(/\s+/).length, codigo = [...c.querySelectorAll('pre')].reduce((n, e) => n + palabras(e.textContent), 0); return Math.max(1, Math.round((palabras(c.textContent) - codigo) / 200 + codigo / 450)); };
  function post(p) {
    const yaLeia = lleva?.id === p.id;   /* cambió el idioma: ya está en su sitio, no hay nada que retomar */
    guardar(); lleva = null; const c = vista.querySelector('.cuerpo'); if (!B4.cuerpo[clave(p.id)]) return;
    if (!vistos.includes(p.id)) memoria.pon('vistos', vistos = [...vistos, p.id]);
    const todo = memoria.lee('lectura', {}), antes = todo[p.id], acciones = $('.acciones'); lleva = {id: p.id, todo};
    $('.minutos').textContent = ' · ' + t('min', minutos(c));
    if (!yaLeia && antes?.n > 0 && antes.p < .97 && titulos[antes.n] && !numero()) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'seguir'; b.innerHTML = '<i data-icono="flecha"></i><span></span>'; b.lastChild.textContent = t('seguir en', $('#indice .lista').children[antes.n + 1].title); pintarIconos(b);
      b.onclick = () => { titulos[antes.n].scrollIntoView({behavior: reducido ? 'auto' : 'smooth'}); b.remove(); }; acciones.append(b);
    }
    LECTURA.post(p, c, acciones);
    c.querySelectorAll('p>img').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', [t('ampliar'), i.alt].filter(Boolean).join(': ')); });
  }
  /* los tres que más técnicas comparten; a igualdad, los de la misma plataforma y los más nuevos */
  const sigue = p => { const l = B4.posts.filter(q => q !== p).map((q, i) => ({q, s: q.tags.filter(g => p.tags.includes(g)).length + (q.s === p.s ? .5 : 0) - i / 100})).sort((a, b) => b.s - a.s).slice(0, 3); return `<aside class="sigue"><h2>${t('sigue')}</h2><div class="muro">${l.map(({q}) => `<a class="fila" href="${enlace(q)}">${cuadrito(q)}<b>${corto(q)}</b><em>${seccion(q.s).n}</em></a>`).join('')}</div></aside>`; };

  /* ---------- visor de capturas ---------- */
  let visor, fotos = [], cual = 0;
  function mostrar(i) {
    cual = (i + fotos.length) % fotos.length; const f = fotos[cual], im = visor.querySelector('img'); visor.classList.remove('real'); im.src = f.currentSrc || f.src; im.alt = f.alt;
    visor.querySelector('span').textContent = `${cual + 1}/${fotos.length}`; visor.querySelectorAll('.lado-v').forEach(b => b.hidden = fotos.length < 2);
  }
  function ampliar(foto) {
    if (!visor) {
      visor = ventana('visor', '<div class="marco"><img alt=""></div><span aria-live="polite"></span><button type="button" class="lado-v antes">‹</button><button type="button" class="lado-v luego">›</button><button type="button" class="cerrar">×</button>');
      visor.querySelector('.antes').onclick = () => mostrar(cual - 1); visor.querySelector('.luego').onclick = () => mostrar(cual + 1); visor.querySelector('.cerrar').onclick = () => visor.close();
      /* un clic en la captura la pone a tamaño real, centrada donde se tocó; otro la devuelve. Fuera de ella, se cierra */
      visor.querySelector('.marco').onclick = e => { const im = visor.querySelector('img'), m = e.currentTarget; if (e.target !== im) return visor.close(); const r = im.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (visor.classList.toggle('real')) m.scrollTo(im.offsetWidth * x - m.clientWidth / 2, im.offsetHeight * y - m.clientHeight / 2); };
      visor.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d && !visor.classList.contains('real')) { e.preventDefault(); mostrar(cual + d); } });
      visor.addEventListener('close', () => fotos[cual]?.isConnected && fotos[cual].focus({preventScroll: true}));
    }
    visor.setAttribute('aria-label', t('capturas')); [['.antes', 'anterior'], ['.luego', 'siguiente'], ['.cerrar', 'cerrar']].forEach(([q, k]) => visor.querySelector(q).setAttribute('aria-label', t(k)));
    fotos = [...vista.querySelectorAll('.cuerpo p>img')]; mostrar(fotos.indexOf(foto)); visor.showModal(); visor.querySelector('.cerrar').focus();
  }
  const esFoto = e => e.target.matches?.('.cuerpo p>img');
  document.addEventListener('click', e => { if (esFoto(e)) ampliar(e.target); });
  document.addEventListener('keydown', e => { if (esFoto(e) && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ampliar(e.target); } });
  addEventListener('hashchange', () => { paleta?.close(); visor?.close(); if (lleva && location.hash.split('/')[2] !== lleva.id) { guardar(); lleva = null; } });

  /* ---------- portadas ---------- */
  /* la telaraña de fondo de las máquinas: siempre la misma para cada una; al señalarla se vuelve a tejer (estilo.css) */
  function tela(id) {
    let s = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32, N = 13, giro = azar();
    const rayos = Array.from({length: N}, (_, i) => (i + giro + (azar() - .5) * .4) / N * Math.PI * 2), en = (a, r) => [600 + Math.cos(a) * r, 315 + Math.sin(a) * r].map(Math.round);
    const vuelta = r => rayos.map((a, i) => { const b = rayos[(i + 1) % N] + (i === N - 1 ? Math.PI * 2 : 0); return `${i ? '' : 'M' + en(a, r)}Q${en((a + b) / 2, r * .86)} ${en(b, r)}`; }).join('');
    return `<svg class="telita" viewBox="0 0 1200 630" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${rayos.map(a => `M600 315L${en(a, 760)}`).join('')}"/>${[250, 300, 360, 430, 510, 600].map((r, i) => `<path class="vuelta" style="--i:${i}" pathLength="1" d="${vuelta(r)}"/>`).join('')}</svg>`;
  }
  /* la portada en la que se hizo clic: al abrir su writeup viaja hasta su sitio (navegar() en app.js) */
  let tocada = null;
  document.addEventListener('click', e => { const a = e.target.closest?.('.fila,.destacado,.tapa,.ultimo'); tocada = a && !e.ctrlKey && !e.metaKey && !e.shiftKey ? a : null; }, true);
  const foto = () => { const a = tocada; tocada = null; const i = a?.isConnected && a.hash === location.hash && a.querySelector('.cuadro img,img'); return i || null; };
  /* las técnicas de un writeup llevan a los demás que las usan */
  document.addEventListener('click', e => { const a = e.target.closest?.('[data-tag]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) leido = {busca: a.dataset.tag}; });
  /* las portadas se inclinan hacia el mouse y un brillo lo sigue */
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    let ultima = null; const soltar = () => { if (ultima) { ultima.style.removeProperty('--rx'); ultima.style.removeProperty('--ry'); ultima = null; } };
    addEventListener('pointermove', e => {
      const a = e.target.closest?.('.fila,.destacado,.tapa'), c = a?.querySelector('.cuadro'); if (c !== ultima) soltar(); if (!c) return; ultima = c;
      const r = a.getBoundingClientRect(), x = Math.min(1, (e.clientX - r.left) / c.offsetWidth), y = Math.min(1, (e.clientY - r.top) / c.offsetHeight);
      c.style.cssText = `--rx:${((.5 - y) * 7).toFixed(2)}deg;--ry:${((x - .5) * 7).toFixed(2)}deg;--mx:${(x * 100).toFixed(1)}%;--my:${(y * 100).toFixed(1)}%`;
    }, {passive: true});
    document.documentElement.addEventListener('pointerleave', soltar);
  }

  return {memoria, ventana, accion, foto, abrir, llegar, numero, aSeccion, enlaceDe, avance, marca, post, sigue, tela};
})();
document.getElementById('buscador').onclick = EXTRAS.abrir;
