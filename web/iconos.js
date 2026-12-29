/* Iconos propios de línea (viewBox 24×24). Firma común: trazo abierto que termina en un nodo de color (<N x y r>). */
const ICONOS = {
  menu:     '<path d="M4 7h16M4 12h9M4 17h16"/><N 17.6 12>',
  casa:     '<path d="M4 11.2 12 4.6l8 6.6M6.6 9.6V19H17.4v-3.6"/><N 17.4 12>',
  flecha:   '<path d="m9.5 6 6 6-6 6"/>',
  subir:    '<path d="M12 15V5.5M6 11.5l6-6 6 6"/><N 12 19>',
  lupa:     '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4 4"/><N 19.6 19.6>',
  mira:     '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.8v4M12 17.2v4M2.8 12h4M17.2 12h4"/><N 12 12>',
  letra:    '<path d="M3 18.5 8.2 5.5l5.2 13M4.8 14h6.8"/><path d="M20.5 18.5v-7M20.5 15a3 3.4 0 1 1-6 0 3 3.4 0 0 1 6 0"/>',
  copiar:   '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.6A1.6 1.6 0 0 0 13.4 4H5.6A1.6 1.6 0 0 0 4 5.6v7.8A1.6 1.6 0 0 0 5.6 15"/>',
  enlace:   '<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'
};
const icono = n => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n].replace(/<N (\S+) (\S+?)(?: (\S+))?>/g, (_, x, y, r) => `<circle class="nodo" cx="${x}" cy="${y}" r="${r || 1.6}"/>`)}</svg>`;
const pintarIconos = (raiz = document) => raiz.querySelectorAll('[data-icono]').forEach(e => e.innerHTML = icono(e.dataset.icono));

/* ---------- marcas: los enlaces del About ----------
   Para agregar una red: su dibujo en MARCAS (un trazo en 24×24) y una línea en REDES. Sin `u` no es enlace: solo se muestra el usuario.
   Las que tienen logo en trazos.js (htb, hacksmarter, vulnhub) no necesitan dibujo; el de thm va simplificado, porque sus números no se leen en chico. telegram, youtube y correo ya están listas para usar. */
const MARCAS = {
  github: 'M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.25.82-.57l-.01-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.81 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3',
  discord: 'M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.6 1.25a18.3 18.3 0 0 0-5.5 0c-.16-.39-.4-.87-.61-1.25a.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.88 1.52.07.07 0 0 0-.04.03C.53 9.05-.32 13.58.1 18.06c0 .02.01.04.03.05a19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1 0-.13l.37-.29a.07.07 0 0 1 .07-.01 14.2 14.2 0 0 0 12.07 0 .07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1 0 .13 12.3 12.3 0 0 1-1.88.89.08.08 0 0 0-.04.1c.36.7.77 1.37 1.23 2a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .04-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.98 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.95-2.42 2.16-2.42s2.18 1.1 2.16 2.42c0 1.34-.95 2.42-2.16 2.42Z',
  thm: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12.2 16.2H5.7a4.7 4.7 0 0 1-.6-9.36 6.4 6.4 0 0 1 12.1-.9 4.7 4.7 0 0 1 5.6 4.9"/><path d="M15.4 13.4h2.1v3.4h-2.1zM20.2 13.4h2.1v3.4h-2.1zM15.4 18.6h2.1v3.4h-2.1zM20.2 18.6h2.1v2.1h-2.1z"/>',
  telegram: 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.56 8.16-1.97 9.3c-.15.65-.54.81-1.09.5l-3-2.21-1.45 1.4c-.16.16-.3.3-.6.3l.21-3.06 5.57-5.03c.24-.22-.05-.33-.38-.12l-6.88 4.33-2.96-.92c-.64-.2-.66-.64.14-.95l11.56-4.46c.54-.2 1 .13.85.92Z',
  youtube: 'M23.5 6.2a3 3 0 0 0-2.1-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.14c1.9.51 9.4.51 9.4.51s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.15A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z',
  correo: 'M2.4 4h19.2A2.4 2.4 0 0 1 24 6.4v11.2a2.4 2.4 0 0 1-2.4 2.4H2.4A2.4 2.4 0 0 1 0 17.6V6.4A2.4 2.4 0 0 1 2.4 4Zm.9 2.2 8.7 6.7 8.7-6.7H3.3ZM2.2 8v9.8h19.6V8L12 15.6 2.2 8Z'
};
const REDES = [
  {id: 'github', n: 'GitHub', u: 'https://github.com/b4rp'},
  {id: 'htb', n: 'Hack The Box', u: 'https://app.hackthebox.com/public/users/96938'},
  {id: 'thm', n: 'TryHackMe', u: 'https://tryhackme.com/p/b4rp'},
  {id: 'discord', n: 'Discord'}
];
const marca = id => {
  const d = MARCAS[id]; if (d) return `<svg class="marca-red" viewBox="0 0 24 24" aria-hidden="true">${d[0] === '<' ? d : `<path d="${d}"/>`}</svg>`;
  const {caja: [x, y, X, Y], capas} = TRAZOS[id], l = Math.max(X - x, Y - y);
  return `<svg class="marca-red" viewBox="${(x + X - l) / 2} ${(y + Y - l) / 2} ${l} ${l}" aria-hidden="true">${Object.values(capas).flat().map(([d, a, b]) => `<path transform="translate(${a} ${b})" fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
};
/* solo los dibujos, en fila; el nombre sale al dejar el mouse encima. La que no es enlace lleva al lado el usuario */
const redes = () => `<ul class="redes">${REDES.map(r => `<li>${r.u ? `<a class="red ${r.id}" href="${r.u}" title="${r.n}" aria-label="${r.n}: b4rp">${marca(r.id)}</a>` : `<button type="button" class="red ${r.id}" title="${r.n}"><span class="oculto-visual">${r.n}, ${t('copiar')}: </span>${marca(r.id)}<small>b4rp</small></button>`}</li>`).join('')}</ul>`;
/* las que no tienen enlace: un clic copia el usuario */
document.addEventListener('click', async e => { const b = e.target.closest?.('button.red'); if (!b) return; const s = b.querySelector('small'); try { await navigator.clipboard.writeText('b4rp'); s.textContent = t('copiado'); } catch { s.textContent = t('falla'); } clearTimeout(b.vuelta); b.vuelta = setTimeout(() => { s.textContent = 'b4rp'; }, 1500); });
