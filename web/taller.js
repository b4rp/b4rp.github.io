/* Lo que se usa en Proyectos: cuatro retos para resolver ahí mismo y el taller, que convierte una imagen en letras.
   De cada flag solo está su huella. La imagen no sale del navegador. */
const TALLER = (() => {
  const {lee, pon} = EXTRAS.memoria;

  /* ---------- retos: uno por nivel. Los textos están en idioma.js (reto.<nivel>: título, enunciado y pista) ---------- */
  const RETOS_AQUI = [
    ['easy', 'u4ki{vhg_ng_zktg_laxee_obxgx_ngt_zktg_kxlihgltubebwtw}', '50a521855e6bba49a58020a33fe3d182430400151231cd4e012297463c5b8039'],
    ['medium', 'NjIzNDcyNzA3YjYzNjE3MDYxNWY3NDcyNjE3MzVmNjM2MTcwNjE3ZA==', '412c685404d92451b128718a219b6f9db9a2b79b71500060d64f57d3a7037eca'],
    ['hard', '386e282a212f3405293536350538232e3f05383b292e3b27', '624642e7a58cf183797842add7cfac14ba9586652be61ca7d89e987049fce905'],
    ['insane', 'DQYDCRkCBhE3GBU2GQ0rEQsWHAcVNhIeFRwKKAkYCxkFXBY=', '66d23bef904e2989a0ebbc74148242b2119ef65bf13d603d2ae6c526190a7bf3']];
  const hechos = () => { const l = lee('mini', []); return Array.isArray(l) ? l.filter(n => RETOS_AQUI.some(r => r[0] === n)) : []; };
  const correr = (s, n) => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt() - 97 + n) % 26 + 97));
  const retos = () => `<section class="minirretos" id="p-retos"><h2>${t('reto.h')}</h2><p>${t('reto.p')}</p><div>${RETOS_AQUI.map(([n, cifra]) => {
    const [titulo, texto] = t('reto.' + n);
    return `<form class="reto" data-n="${n}"><p class="cab"><b>${titulo}</b>${placa(n)}</p><p>${texto}</p><button type="button" class="cifra" aria-label="${t('copiar')}"><code>${cifra}</code><small>${t('copiar')}</small></button>
    ${n === 'easy' ? `<label class="rueda">${t('reto.rueda')} <input type="range" min="0" max="25" value="0"><output>0</output></label>` : ''}<details><summary>${t('reto.pista')}</summary><p>${t('reto.' + n)[2]}</p></details>
    <p class="flag"><input type="text" placeholder="b4rp{…}" aria-label="${t('reto.flag', titulo)}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120"><button type="submit">${t('reto.enviar')}</button></p><p class="dice" role="status"></p></form>`;
  }).join('')}</div></section>`;
  const huella = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  function montarRetos() {
    document.querySelectorAll('.reto').forEach((f, i) => {
      const [n, cifra, h] = RETOS_AQUI[i], caja = f.querySelector('.flag input'), dice = f.querySelector('.dice'), rueda = f.querySelector('.rueda input'), code = f.querySelector('code'), copia = f.querySelector('.cifra');
      const listo = () => { f.classList.add('listo'); dice.textContent = t('reto.si'); }; if (hechos().includes(n)) listo();
      if (rueda) rueda.oninput = () => { code.textContent = correr(cifra, +rueda.value); f.querySelector('output').textContent = rueda.value; };
      copia.onclick = async () => { const s = copia.querySelector('small'); try { await navigator.clipboard.writeText(code.textContent); s.textContent = t('copiado'); } catch { s.textContent = t('falla'); } clearTimeout(copia.vuelta); copia.vuelta = setTimeout(() => { s.textContent = t('copiar'); }, 1500); };
      f.onsubmit = async e => {
        e.preventDefault(); const v = caja.value.trim(); if (!v || !globalThis.crypto?.subtle) return;
        if (await huella(v) !== h) { dice.textContent = t('reto.no'); f.classList.remove('mal'); void f.offsetWidth; f.classList.add('mal'); return; }
        const l = hechos(); if (!l.includes(n)) pon('mini', [...l, n]); listo(); LECTURA.festejar(f.querySelector('.flag button')); dispatchEvent(new CustomEvent('zeus', {detail: t(hechos().length === RETOS_AQUI.length ? 'z.mini' : 'z.uno')}));
      };
    });
  }

  /* ---------- taller de letras ---------- */
  const LETRAS_T = ' .:-=+*ox%#8@', MAX = 1600; let imagen = null, propia = false, color = 'arana', columnas = 110, texto = '';
  const taller = () => `<article class="pieza" id="p-taller"><div class="foto lamina" tabindex="-1"><canvas role="img" aria-label="${t('taller.lienzo')}"></canvas></div>
    <div><h2>${t('taller.h')}</h2><p>${t('taller.p')}</p>
    <p class="mandos"><label class="boton">${t('taller.elegir')}<input type="file" accept="image/*" class="oculto-visual"></label>
    <label>${t('taller.detalle')} <input type="range" min="40" max="200" step="2" value="${columnas}"></label>
    <span role="group" aria-label="${t('taller.color')}">${['arana', 'propio'].map(c => `<button type="button" data-c="${c}" aria-pressed="${c === color}">${t('taller.' + c)}</button>`).join('')}</span></p>
    <p class="mandos"><button type="button" class="ir" data-t="png">${t('taller.png')}</button><button type="button" class="ir" data-t="txt">${t('taller.txt')}</button></p><p class="dice" role="status"></p></div></article>`;
  function dibujar() {
    const c = document.querySelector('.lamina canvas'); if (!c || !imagen) return; const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim(), dia = document.documentElement.dataset.tema === 'claro';
    const iw = imagen.naturalWidth || 300, ih = imagen.naturalHeight || 300, prop = Math.max(.2, Math.min(5, ih / iw)), N = columnas, F = Math.max(4, Math.min(260, Math.round(N * prop * .6))), px = Math.max(6, Math.min(MAX / N, MAX / (F / .6))), py = px / .6;
    const m = document.createElement('canvas'); m.width = N; m.height = F; const mg = m.getContext('2d', {willReadFrequently: true}); mg.imageSmoothingQuality = 'high'; mg.drawImage(imagen, 0, 0, N, F); const p = mg.getImageData(0, 0, N, F).data;
    /* se estira el contraste para que una foto apagada también se entienda */
    let bajo = 255, alto = 0; const luz = new Float32Array(N * F); for (let i = 0; i < luz.length; i++) { luz[i] = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2]; if (p[i * 4 + 3] > 40) { bajo = Math.min(bajo, luz[i]); alto = Math.max(alto, luz[i]); } }
    c.width = Math.round(N * px); c.height = Math.round(F * py); const g = c.getContext('2d'); g.fillStyle = v('--fondo'); g.fillRect(0, 0, c.width, c.height); g.font = `700 ${(px * 1.55).toFixed(1)}px 'Space Mono',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; texto = '';
    for (let y = 0; y < F; y++) {
      let linea = '';
      for (let x = 0; x < N; x++) {
        const i = y * N + x, r = p[i * 4], gg = p[i * 4 + 1], b = p[i * 4 + 2], a = p[i * 4 + 3] / 255; let k = a < .15 ? 0 : (luz[i] - bajo) / (alto - bajo || 1); if (a >= .15) { if (dia) k = 1 - k; k = Math.max(.12, k) * a; }
        const rojo = a > .15 && r > 80 && r > 1.45 * Math.max(gg, b); if (rojo) k = Math.max(k, .55);
        const l = LETRAS_T[Math.min(LETRAS_T.length - 1, Math.round(k * (LETRAS_T.length - 1)))]; linea += l; if (l === ' ') continue;
        g.fillStyle = color === 'propio' ? `rgb(${r},${gg},${b})` : rojo ? v0.alerta : v0.texto; g.globalAlpha = color === 'propio' ? 1 : .35 + .65 * k; g.fillText(l, (x + .5) * px, (y + .5) * py);
      } texto += linea.trimEnd() + '\n';
    } g.globalAlpha = 1;
  }
  let v0 = {}; const tintas = () => { const s = getComputedStyle(document.documentElement); v0 = {texto: s.getPropertyValue('--texto').trim(), alerta: s.getPropertyValue('--alerta').trim()}; };
  const redibujar = () => { tintas(); dibujar(); };
  function poner(archivo, dice) {
    if (!archivo || !/^image\//.test(archivo.type)) { dice.textContent = t('taller.mala'); return; }
    const u = URL.createObjectURL(archivo), i = new Image(); i.onload = () => { imagen = i; propia = true; dice.textContent = ''; redibujar(); URL.revokeObjectURL(u); }; i.onerror = () => { dice.textContent = t('taller.mala'); URL.revokeObjectURL(u); }; i.src = u;
  }
  function montarTaller() {
    const e = $('#p-taller'), dice = e.querySelector('.dice'), lam = e.querySelector('.lamina'); let pide = 0;
    e.querySelector('[type=file]').onchange = x => { poner(x.target.files[0], dice); x.target.value = ''; };
    e.querySelector('[type=range]').oninput = x => { columnas = +x.target.value; cancelAnimationFrame(pide); pide = requestAnimationFrame(redibujar); };
    e.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { color = b.dataset.c; e.querySelectorAll('[data-c]').forEach(o => o.setAttribute('aria-pressed', o === b)); redibujar(); });
    e.querySelector('[data-t=png]').onclick = () => lam.firstChild.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'b4rp-letras.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
    e.querySelector('[data-t=txt]').onclick = async () => { try { await navigator.clipboard.writeText(texto); dice.textContent = t('copiado'); } catch { dice.textContent = t('falla'); } };
    lam.ondragover = x => { x.preventDefault(); lam.classList.add('encima'); }; lam.ondragleave = () => lam.classList.remove('encima'); lam.ondrop = x => { x.preventDefault(); lam.classList.remove('encima'); poner(x.dataTransfer.files[0], dice); };
    oir('paste', x => { const f = [...x.clipboardData?.files || []].find(o => /^image\//.test(o.type)); if (f) { x.preventDefault(); poner(f, dice); } }); oir('tema', redibujar);
    if (imagen) redibujar(); else { const i = new Image(); i.onload = () => { if (!propia) { imagen = i; redibujar(); } }; i.src = 'icono.svg'; }
    document.fonts.ready.then(() => { if (lam.isConnected) redibujar(); });
  }

  /* #/proyectos/retos y #/proyectos/taller bajan hasta su sitio */
  function montar(id) {
    montarRetos(); montarTaller();
    /* en el celular, Zeus y su camita se quitan mientras hay retos o taller a la vista: taparían los botones */
    const ve = new Set(), o = new IntersectionObserver(es => { es.forEach(x => ve[x.isIntersecting ? 'add' : 'delete'](x.target)); document.body.classList.toggle('manos', ve.size > 0); }, {rootMargin: '-45% 0px 0px'});
    ['#p-retos', '#p-taller'].forEach(q => o.observe($(q))); soltar.push(() => { o.disconnect(); document.body.classList.remove('manos'); });
    const e = id && document.getElementById('p-' + id); if (e) requestAnimationFrame(() => e.scrollIntoView({block: 'start', behavior: 'instant'})); }
  return {retos, taller, montar, texto: () => texto};
})();
