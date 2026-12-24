/* Iconos propios de línea (viewBox 24×24). Firma común: trazo abierto que termina en un nodo de color (<N x y r>). */
const ICONOS = {
  menu:     '<path d="M4 7h16M4 12h9M4 17h16"/><N 17.6 12>',
  casa:     '<path d="M4 11.2 12 4.6l8 6.6M6.6 9.6V19H17.4v-3.6"/><N 17.4 12>',
  flecha:   '<path d="m9.5 6 6 6-6 6"/>',
  subir:    '<path d="M12 15V5.5M6 11.5l6-6 6 6"/><N 12 19>',
  copiar:   '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.6A1.6 1.6 0 0 0 13.4 4H5.6A1.6 1.6 0 0 0 4 5.6v7.8A1.6 1.6 0 0 0 5.6 15"/>',
  enlace:   '<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'
};
const icono = n => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n].replace(/<N (\S+) (\S+?)(?: (\S+))?>/g, (_, x, y, r) => `<circle class="nodo" cx="${x}" cy="${y}" r="${r || 1.6}"/>`)}</svg>`;
const pintarIconos = (raiz = document) => raiz.querySelectorAll('[data-icono]').forEach(e => e.innerHTML = icono(e.dataset.icono));
