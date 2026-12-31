/* Lo que se puede hacer dentro de un writeup: poner tus IP en los comandos, marcar retos resueltos, agrandar la letra y plegar códigos largos.
   Todo se guarda solo en el navegador de quien lee. Lo llama extras.js al abrir cada writeup. */
const LECTURA = (() => {
  const {lee, pon} = EXTRAS.memoria;
  const boton = (id, icono, txt, f) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = `<i data-icono="${icono}"></i><span></span>`; b.lastChild.textContent = txt; b.onclick = f; pintarIconos(b); return b; };

  /* ---------- la ficha: el avatar de la máquina o el escudo sobre su escena en letras y, al lado, sus datos ---------- */
  const puntosDe = id => [...(B4.cuerpo[clave(id)] || '').matchAll(/<h2[^>]*>.*?<\/h2>/gs)].map(([h]) => +/\((\d+) pts\)/.exec(h)?.[1] || 0);
  function ficha(p) {
    const n = B4.dificultad[p.id], k = NIVELES.indexOf(n) + 1, so = p.tags.includes('windows') ? 'Windows' : p.tags.includes('linux') ? 'Linux' : '';
    const datos = [[t('f.plataforma'), seccion(p.s).n], so && [t('f.sistema'), so], k && [t('f.dificultad'), `<span class="tinta ${n.toLowerCase()}">${n} <i class="nivel" aria-hidden="true">${NIVELES.map((_, i) => `<i${i < k ? ' class="si"' : ''}></i>`).join('')}</i></span>`], p.retos.length && [t('f.retos'), p.retos.length], p.retos.length && [t('f.puntos'), puntosDe(p.id).reduce((a, b) => a + b, 0)]].filter(Boolean);
    return `<div class="ficha">${LAMINAS.lienzo(p, 'tira')}${emblema(p)}<dl>${datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
  }

  /* ---------- tus IP: cambia la del atacante y la de la máquina en todo el texto, y así se copian ---------- */
  const IP = /\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, ATACA = /^10\.10\.1[45]\./, VALE = /^[a-z\d][a-z\d.:-]{0,252}$/i;   /* 10.10.14.x y 10.10.15.x son las de la VPN de Hack The Box */
  function ips(p, c, acciones) {
    if (p.retos.length) return; const nodos = [], w = document.createTreeWalker(c, 4), sitios = []; while (w.nextNode()) if (w.currentNode.data.search(IP) >= 0) nodos.push(w.currentNode);
    for (const n of nodos) {
      const f = document.createDocumentFragment(); let a = 0;
      for (const m of n.data.matchAll(IP)) { const e = document.createElement('span'); e.textContent = e.dataset.ip = m[0]; f.append(n.data.slice(a, m.index), e); sitios.push(e); a = m.index + m[0].length; }
      f.append(n.data.slice(a)); n.replaceWith(f);
    }
    if (!sitios.length) return;
    const mias = lee('ips', {}), caja = document.createElement('form'); caja.id = 'mis-ip'; caja.onsubmit = e => e.preventDefault();
    const poner = (ataca, v) => sitios.filter(e => ATACA.test(e.dataset.ip) === ataca).forEach(e => { e.textContent = v || e.dataset.ip; e.classList.toggle('mia', !!v); });
    for (const [ataca, k, rotulo] of [[true, 'yo', 'ip.yo'], [false, p.id, 'ip.ella']]) {
      const de = sitios.find(e => ATACA.test(e.dataset.ip) === ataca); if (!de) continue;
      const l = document.createElement('label'), i = document.createElement('input'); l.append(t(rotulo), i); i.placeholder = de.dataset.ip; i.value = typeof mias[k] === 'string' && VALE.test(mias[k]) ? mias[k] : ''; i.autocomplete = 'off'; i.spellcheck = false; i.maxLength = 253;
      i.oninput = () => { const v = i.value.trim(), bien = VALE.test(v); i.setAttribute('aria-invalid', !!v && !bien); poner(ataca, bien ? v : ''); const o = lee('ips', {}); if (bien) o[k] = v; else delete o[k]; pon('ips', o); };
      if (i.value) poner(ataca, i.value); caja.append(l);
    }
    const nota = document.createElement('p'); nota.textContent = t('ip.nota'); caja.append(nota); caja.hidden = ![...caja.querySelectorAll('input')].some(i => i.value);
    const b = boton('verip', 'mira', t('ip.usar'), () => { caja.hidden = !caja.hidden; b.setAttribute('aria-expanded', !caja.hidden); if (!caja.hidden) caja.querySelector('input').focus(); }); b.setAttribute('aria-expanded', !caja.hidden); b.setAttribute('aria-controls', 'mis-ip');
    acciones.append(b); acciones.after(caja);
  }

  /* ---------- retos resueltos ---------- */
  const hechos = id => { const l = lee('retos', {})[id]; return Array.isArray(l) ? l : []; };
  function retos(p, acciones) {
    if (!p.retos.length) return; const puntos = titulos.map(h => +/\((\d+) pts\)/.exec(h.textContent)?.[1] || 0), total = puntos.reduce((a, b) => a + b, 0), lista = $('#indice .lista');
    const marcador = document.createElement('p'); marcador.className = 'marcador'; marcador.setAttribute('aria-live', 'polite'); acciones.after(marcador);
    const ver = () => {
      const l = hechos(p.id).filter(n => puntos[n - 1]), suma = l.reduce((s, n) => s + puntos[n - 1], 0);
      marcador.innerHTML = `<span>${t('r.van', l.length, p.retos.length)}</span><i style="--p:${total ? suma / total * 100 : 0}%"></i><b>${suma}/${total} pts</b>`;
      titulos.forEach((h, i) => { const si = l.includes(i + 1), b = h.querySelector('.resuelto'); lista.children[i + 1].classList.toggle('hecho', si); if (b) { b.setAttribute('aria-pressed', si); b.lastChild.textContent = t(si ? 'r.hecho' : 'r.marcar'); } });
    };
    titulos.forEach((h, i) => {
      if (!puntos[i]) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'resuelto'; b.innerHTML = '<i></i><span></span>'; h.append(b);
      b.onclick = () => {
        const todo = lee('retos', {}), l = hechos(p.id), si = !l.includes(i + 1); todo[p.id] = si ? [...l, i + 1].sort((a, b) => a - b) : l.filter(n => n !== i + 1); pon('retos', todo); ver();
        if (si) { festejar(b); const todos = titulos.every((_, k) => !puntos[k] || hechos(p.id).includes(k + 1)); dispatchEvent(new CustomEvent('zeus', {detail: t(todos ? 'z.todos' : 'z.resuelto', puntos[i])})); }
      };
    }); ver();
  }
  /* cuántos van, para la página de la plataforma */
  const van = l => { const total = l.reduce((n, p) => n + p.retos.length, 0), n = l.reduce((n, p) => n + hechos(p.id).filter(k => k <= p.retos.length).length, 0); return n ? ' · ' + t('r.van', n, total) : ''; };
  /* una telaraña se teje desde el botón y se deshace */
  function festejar(e, donde = document.body) {
    if (reducido) return; const r = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'festejo'; d.style.cssText = `left:${r.left + 9}px;top:${r.top + r.height / 2}px`; d.innerHTML = EXTRAS.tela('fiesta' + Math.random()); donde.append(d); setTimeout(() => d.remove(), 1100);
  }

  /* ---------- letra: tres tamaños ---------- */
  const tamano = () => Math.min(3, Math.max(1, +lee('letra', 1) || 1));
  document.documentElement.dataset.letra = tamano();
  function letra(acciones) {
    const b = boton('letra', 'letra', t('letra'), () => { const volver = lugar(), n = tamano() % 3 + 1; pon('letra', n); raiz.dataset.letra = n; volver(); alDesplazar(); }); acciones.append(b);
  }

  /* ---------- códigos largos: se ven las primeras líneas ---------- */
  const LARGO = 32;
  function abrir(caja) { if (!caja?.classList.contains('plegado')) return; caja.classList.remove('plegado'); caja.querySelector('.desplegar').remove(); }
  function plegar(c) {
    c.querySelectorAll('.codigo').forEach(caja => {
      const pre = caja.querySelector('pre'), n = pre.textContent.replace(/\n$/, '').split('\n').length; if (n <= LARGO) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'desplegar'; b.textContent = t('codigo.ver', n); b.onclick = () => { abrir(caja); }; caja.classList.add('plegado'); caja.append(b);
      pre.addEventListener('scroll', () => { if (pre.scrollTop > 0) { pre.scrollTop = 0; abrir(caja); } });   /* al buscar con Ctrl F dentro de lo plegado, se abre */
    });
  }

  function post(p, c, acciones) { plegar(c); letra(acciones); ips(p, c, acciones); retos(p, acciones); }
  return {post, ficha, abrir, van, festejar};
})();
