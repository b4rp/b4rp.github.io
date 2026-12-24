/* ¿la figura va al lado del texto? En escritorio y con el celular acostado; si no, va arriba */
const alLado = () => matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px)').matches;

/* Figuras que forman las letras (el motor está en app.js). Cada una se dibuja en un cuadro de 1000 × 1000 con grises (cuánta luz) y rojo.
   Son dibujo propio en código, menos las máquinas de Hack The Box: esas salen de su propia imagen.
   De noche, G(1) es luz; de día, tinta. Con `dia` cambia solo lo que no se entendería así: lo negro de verdad (pupila, cerradura) va en tinta y los brillos, en blanco. */
const FORMAS = (() => {
  const TAU = Math.PI * 2, G = l => { const v = Math.round(l * 255); return `rgb(${v},${v},${v})`; }, ROJO = l => `rgb(${Math.round(l * 255)},${Math.round(l * 34)},${Math.round(l * 36)})`;
  const grad = (g, x1, y1, x2, y2, ...p) => { const d = g.createLinearGradient(x1, y1, x2, y2); p.forEach(([k, c]) => d.addColorStop(k, c)); return d; };
  const bola = (g, x, y, r, ...p) => { const d = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r * 1.05); p.forEach(([k, c]) => d.addColorStop(k, c)); return d; };
  const poli = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const caja = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const pinta = (g, relleno, borde, ancho = 12) => { if (relleno) { g.fillStyle = relleno; g.fill(); } if (borde) { g.strokeStyle = borde; g.lineWidth = ancho; g.stroke(); } };
  const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;

  const F = {
    /* la telaraña con su araña */
    tela(g) {
      const n = 12, cx = 500, cy = 480, p = (i, r) => { const a = i / n * TAU + .13, q = r * (1 + .06 * Math.sin(i * 2.3)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; };
      g.lineCap = 'round'; g.strokeStyle = G(.72); g.lineWidth = 9; g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(cx, cy); g.lineTo(...p(i, 455)); } g.stroke();
      for (let k = 1; k <= 7; k++) { g.beginPath(); g.strokeStyle = G(.42 + k * .07); g.lineWidth = 8; for (let i = 0; i < n; i++) { const r = 60 * k + 6, [mx, my] = p(i + .5, r * .82); g.moveTo(...p(i, r)); g.quadraticCurveTo(mx, my, ...p(i + 1, r)); } g.stroke(); }
      const x = 610, y = 600; g.strokeStyle = G(.95); g.lineWidth = 15; g.lineJoin = 'round'; g.beginPath();
      [[-1, -120, -95, -175, -25], [-1, -130, -20, -185, 70], [-1, -115, 60, -150, 160], [-1, -75, 100, -80, 205]].forEach(([, a, b, c, d]) => [1, -1].forEach(s => { g.moveTo(x + s * -22, y - 20); g.lineTo(x + s * a, y + b); g.lineTo(x + s * c, y + d); })); g.stroke();
      g.beginPath(); g.ellipse(x, y + 48, 58, 76, 0, 0, TAU); pinta(g, bola(g, x, y + 40, 76, [0, G(1)], [1, G(.5)])); g.beginPath(); g.arc(x, y - 42, 34, 0, TAU); pinta(g, G(.9));
      poli(g, [x - 24, y + 12], [x + 24, y + 12], [x, y + 46]); pinta(g, ROJO(1)); poli(g, [x - 24, y + 80], [x + 24, y + 80], [x, y + 46]); pinta(g, ROJO(1));
    },
    /* el escudo de BitBastion */
    escudo(g, dia) {
      const c = k => { const q = (x, y) => [500 + (x - 500) * k, 490 + (y - 490) * k], [a, b] = [q(500, 60), q(850, 180)]; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...q(850, 480)); g.bezierCurveTo(...q(850, 720), ...q(680, 850), ...q(500, 925)); g.bezierCurveTo(...q(320, 850), ...q(150, 720), ...q(150, 480)); g.lineTo(...q(150, 180)); g.closePath(); };
      c(1); pinta(g, grad(g, 150, 60, 850, 925, [0, G(.95)], [.5, G(dia ? .8 : .62)], [1, G(dia ? .66 : .34)])); c(.83); pinta(g, grad(g, 0, 150, 0, 850, [0, G(dia ? .11 : .2)], [1, G(.11)]), G(.05), 10);
      const B = ['11111', '11111r', '1100011', '1100011', '111111', '11111r', '1100011', '1100011', '1100011', '11111r', '11111'], t = 44, x = 500 - 3.5 * t, y = 482 - 5.5 * t;
      B.forEach((f, j) => [...f].forEach((v, i) => { if (v !== '0') { caja(g, x + i * t, y + j * t, t - 5, t - 5, 3); pinta(g, v === 'r' ? ROJO(1) : G(1)); } }));
      [[7.9, 1.6, 26], [8.8, 3.1, 18], [7.9, 9.4, 26]].forEach(([i, j, s]) => { caja(g, x + i * t - 12, y + j * t, s, s, 2); pinta(g, ROJO(.95)); });
    },
    /* Zeus, sentado, con su zanahoria: el mismo dibujo de la mascota */
    zeus(g, dia) { const i = F.imagenes.zeus; if (!i.complete || !i.naturalWidth) return;
      const c = document.createElement('canvas'); c.width = c.height = 760; const h = c.getContext('2d', {willReadFrequently: true}); h.drawImage(i, 0, 34, 760, 692); const D = h.getImageData(0, 0, 760, 760), d = D.data;
      const orilla = k => d0[k + 3] > 120 && [-36, 36, -760 * 36, 760 * 36].some(o => !(d0[k + o + 3] > 120)), d0 = dia && d.slice();
      for (let k = 0; k < d.length; k += 4) { const [r, v, b] = [d[k], d[k + 1], d[k + 2]], l = (r * .3 + v * .59 + b * .11) / 255; if (dia && !(r - b > 95 && r > 150)) { d[k] = d[k + 1] = d[k + 2] = 255 * (orilla(k) ? 1 : b - r > 30 ? .8 : .12 + .88 * Math.min(1, Math.max(0, (.9 - l) * 3.2))); continue; } if (r - b > 95 && r > 150) { d[k] = 255 * Math.min(1, l * 1.6); d[k + 1] = d[k + 2] = 30; } else { const q = 255 * (b - r > 30 ? .55 : Math.max(.1, Math.min(1, (l - .5) * 2.15)) ** 1.15); d[k] = d[k + 1] = d[k + 2] = q; } }
      h.putImageData(D, 0, 0); g.drawImage(c, 60, 60, 880, 880);
    },
    /* OSINT: el ojo */
    ojo(g, dia) {
      const alm = () => { g.beginPath(); g.moveTo(40, 500); g.bezierCurveTo(220, 210, 780, 210, 960, 500); g.bezierCurveTo(780, 770, 220, 770, 40, 500); g.closePath(); };
      g.save(); alm(); g.clip(); g.fillStyle = bola(g, 500, 520, 480, [0, G(dia ? .1 : .42)], [.6, G(dia ? .16 : .3)], [1, G(dia ? .34 : .1)]); g.fillRect(0, 0, 1000, 1000);
      g.beginPath(); g.arc(500, 490, 208, 0, TAU); pinta(g, bola(g, 500, 520, 215, [0, ROJO(.95)], [.6, ROJO(.7)], [1, ROJO(.38)]));
      g.lineWidth = 7; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, r = 118 + (i % 3) * 16; g.strokeStyle = i % 2 ? ROJO(1) : G(.05); g.beginPath(); g.moveTo(500 + Math.cos(a) * r, 490 + Math.sin(a) * r); g.lineTo(500 + Math.cos(a) * 196, 490 + Math.sin(a) * 196); g.stroke(); }
      g.beginPath(); g.arc(500, 490, 208, 0, TAU); pinta(g, null, G(1), 13); g.beginPath(); g.arc(500, 490, 96, 0, TAU); pinta(g, dia ? G(1) : '#000'); g.beginPath(); g.arc(455, 440, 34, 0, TAU); pinta(g, dia ? '#000' : G(1)); g.beginPath(); g.arc(550, 545, 15, 0, TAU); pinta(g, dia ? '#000' : G(.8)); g.restore();
      alm(); pinta(g, null, G(1), 18); g.beginPath(); g.moveTo(75, 390); g.bezierCurveTo(250, 130, 750, 130, 925, 390); pinta(g, null, G(dia ? .85 : .6), 13);
      g.strokeStyle = G(.85); g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 9; i++) { const k = i / 8, a = Math.PI * (1.2 + k * .6), x = 500 + Math.cos(a) * 500, y = 560 + Math.sin(a) * 400; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 70, y + Math.sin(a) * 82); } g.stroke();
    },
    /* Reversing: el chip */
    chip(g, dia) {
      g.fillStyle = G(.78); for (let i = 0; i < 8; i++) { const p = 236 + i * 70; [[p, 70, 34, 130], [p, 800, 34, 130], [70, p, 130, 34], [800, p, 130, 34]].forEach(q => g.fillRect(...q)); }
      caja(g, 180, 180, 640, 640, 36); pinta(g, grad(g, 180, 180, 820, 820, [0, G(dia ? .1 : .5)], [.5, G(dia ? .16 : .24)], [1, G(dia ? .3 : .13)]), G(1), 15);
      g.strokeStyle = G(dia ? .9 : .62); g.lineWidth = dia ? 11 : 9; g.beginPath(); for (let i = 0; i < 5; i++) { const p = 300 + i * 100, q = 400 + i * 50; g.moveTo(p, 215); g.lineTo(p, 270); g.lineTo(q, 330); g.moveTo(p, 785); g.lineTo(p, 730); g.lineTo(q, 670); g.moveTo(215, p); g.lineTo(270, p); g.lineTo(330, q); g.moveTo(785, p); g.lineTo(730, p); g.lineTo(670, q); } g.stroke();
      caja(g, 340, 340, 320, 320, 20); pinta(g, bola(g, 500, 500, 230, [0, ROJO(1)], [1, ROJO(.42)]), G(1), 13);
      g.font = '700 190px "Space Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = dia ? G(1) : '#000'; g.fillText('0x', 500, 498); g.beginPath(); g.arc(236, 236, 17, 0, TAU); pinta(g, G(1));
    },
    /* Crypto: el candado */
    candado(g, dia) {
      g.lineCap = 'butt'; g.beginPath(); g.moveTo(300, 500); g.lineTo(300, 330); g.arc(500, 330, 200, Math.PI, 0); g.lineTo(700, 500); pinta(g, null, G(1), 104); pinta(g, null, grad(g, 250, 0, 750, 0, ...(dia ? [[0, G(.12)], [.25, G(.2)], [.8, G(.34)], [1, G(.5)]] : [[0, G(.72)], [.25, G(.42)], [.8, G(.3)], [1, G(.16)]])), 78);
      caja(g, 180, 450, 640, 470, 54); pinta(g, grad(g, 180, 450, 820, 920, [0, G(dia ? .1 : .88)], [.4, G(dia ? .22 : .5)], [1, G(dia ? .5 : .17)]), G(1), 16); caja(g, 222, 492, 556, 386, 30); pinta(g, null, G(dia ? .75 : .3), 9);
      g.beginPath(); g.arc(500, 640, 84, 0, TAU); pinta(g, bola(g, 500, 640, 90, [0, ROJO(1)], [1, ROJO(.6)])); poli(g, [466, 690], [534, 690], [566, 830], [434, 830]); pinta(g, ROJO(.9)); g.beginPath(); g.arc(500, 640, 34, 0, TAU); pinta(g, dia ? G(1) : '#000');
      g.fillStyle = G(.95); [[250, 520], [750, 520], [250, 850], [750, 850]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); });
    },
    /* Forense: la huella */
    huella(g) {
      g.save(); g.beginPath(); g.ellipse(500, 490, 335, 440, 0, 0, TAU); g.clip(); g.lineCap = 'round'; g.lineWidth = 19; const r = azar(9);
      for (let k = 0; k < 13; k++) { const a = 26 + k * 39, b = 34 + k * 50, cy = 560 - k * 5, rojo = k === 4; let t = Math.PI * (.78 - Math.min(.5, k * .05)); const fin = Math.PI * (2.22 + Math.min(.5, k * .05));
        while (t < fin) { const l = .5 + r() * 1.5, e = Math.min(fin, t + l); g.strokeStyle = rojo ? ROJO(1) : G(.55 + .4 * r()); g.beginPath(); for (let q = t; q <= e; q += .05) { const o = 1 + .035 * Math.sin(q * 3 + k * .6), x = 500 + Math.cos(q) * a * o + Math.sin(k * .5) * 8, y = cy + Math.sin(q) * b * o; q === t ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); t = e + .085 + r() * .05; } }
      g.restore();
      g.strokeStyle = ROJO(.9); g.lineWidth = 13; [[90, 30, 1, 1], [910, 30, -1, 1], [90, 950, 1, -1], [910, 950, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x, y + b * 90); g.lineTo(x, y); g.lineTo(x + a * 90, y); g.stroke(); });
    },
    /* Stego: una foto que se deshace en bits */
    foto(g, dia) {
      caja(g, 70, 170, 860, 660, 26); pinta(g, G(.1), G(1), 22); g.save(); caja(g, 100, 200, 800, 600, 10); g.clip(); g.fillStyle = grad(g, 0, 200, 0, 800, [0, G(.1)], [1, G(dia ? .14 : .3)]); g.fillRect(100, 200, 800, 600);
      g.beginPath(); g.arc(680, 360, 88, 0, TAU); pinta(g, bola(g, 680, 360, 90, [0, ROJO(1)], [1, ROJO(.72)]));
      poli(g, [40, 800], [350, 330], [640, 800]); pinta(g, grad(g, 200, 330, 620, 800, [0, G(dia ? .9 : 1)], [.45, G(dia ? .7 : .55)], [1, G(dia ? .45 : .2)])); poli(g, [350, 330], [420, 440], [370, 480], [335, 430], [285, 490], [280, 436]); pinta(g, dia ? '#000' : G(1)); if (dia) { poli(g, [285, 432], [350, 330], [414, 434]); pinta(g, null, G(1), 9); } poli(g, [430, 800], [650, 500], [960, 800]); pinta(g, grad(g, 560, 500, 900, 800, [0, G(.82)], [1, G(dia ? .5 : .3)]));
      const r = azar(21); for (let y = 500; y < 830; y += 34) for (let x = 520; x < 920; x += 34) if (r() < (x + y - 1050) / 520) { g.fillStyle = r() < .28 ? ROJO(1) : r() < .5 ? G(.02) : G(.95); g.fillRect(x, y, 27, 27); } g.restore();
      for (let i = 0; i < 26; i++) { const x = 900 + r() * 90, y = 640 + r() * 300, s = 12 + r() * 16; g.fillStyle = r() < .4 ? ROJO(.95) : G(.8); g.fillRect(x - r() * 160 * (y > 850), y, s, s); }
    },
    /* Misc: el WAV; debajo, b4rp en morse */
    onda(g, dia) {
      const r = azar(33); g.lineCap = 'round'; for (let i = 0; i < 23; i++) { const k = i / 22, e = Math.sin(Math.PI * k) ** 1.1, h = 26 + 330 * e * (.42 + .58 * Math.abs(Math.sin(i * 1.7) * .6 + r() * .5)), x = 70 + i * 39, c = Math.abs(i - 11) < 3; g.lineWidth = 23; g.strokeStyle = c ? ROJO(1) : grad(g, 0, 440 - h, 0, 440 + h, [0, G(1)], [.5, G(dia ? .74 : .5)], [1, G(.9)]); g.beginPath(); g.moveTo(x, 440 - h); g.lineTo(x, 440 + h); g.stroke(); }
      const m = '-... ....- .-. .--.'; let w = 0; const a = {'-': 62, '.': 20, ' ': 34}; [...m].forEach(c => w += a[c] + 20); let x = 500 - w / 2; [...m].forEach(c => { if (c !== ' ') { caja(g, x, 870, a[c], 20, 10); pinta(g, c === '-' ? ROJO(1) : G(1)); } x += a[c] + 20; });
    },
    /* Mailing: el sobre lacrado */
    sobre(g) {
      caja(g, 70, 210, 860, 600, 30); pinta(g, grad(g, 70, 210, 930, 810, [0, G(.72)], [.6, G(.38)], [1, G(.16)]), G(1), 17);
      g.lineJoin = 'round'; g.beginPath(); g.moveTo(84, 796); g.lineTo(400, 520); g.moveTo(916, 796); g.lineTo(600, 520); pinta(g, null, G(.92), 12); poli(g, [80, 222], [920, 222], [540, 575], [460, 575]); pinta(g, grad(g, 0, 210, 0, 580, [0, G(.95)], [1, G(.42)]), G(1), 15);
      g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 118 + 9 * Math.sin(a * 7); g.lineTo(500 + Math.cos(a) * q, 545 + Math.sin(a) * q); } g.closePath(); pinta(g, bola(g, 500, 545, 125, [0, ROJO(1)], [1, ROJO(.55)]), G(.04), 12);
      g.strokeStyle = '#000'; g.lineWidth = 11; g.beginPath(); [[-60, -46, -76, 4], [-66, 4, -78, 50], [-50, 44, -46, 80], [-52, -62, -30, -86]].forEach(([a, b, c, d]) => [1, -1].forEach(s => { g.moveTo(500, 540); g.lineTo(500 + s * a, 540 + b); g.lineTo(500 + s * c, 540 + d); })); g.stroke(); g.beginPath(); g.ellipse(500, 560, 24, 34, 0, 0, TAU); pinta(g, '#000'); g.beginPath(); g.arc(500, 515, 16, 0, TAU); pinta(g, '#000');
    },
    /* Manage: los engranajes del servidor */
    engranaje(g) {
      const rueda = (x, y, R, n, giro, l, rojo) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = giro + i / n * TAU, d = TAU / n; [[0, .8], [.13, 1], [.37, 1], [.5, .8]].forEach(([k, r]) => g.lineTo(x + Math.cos(a + d * k) * R * r, y + Math.sin(a + d * k) * R * r)); for (let k = .5; k <= 1; k += .1) g.lineTo(x + Math.cos(a + d * k) * R * .8, y + Math.sin(a + d * k) * R * .8); } g.closePath(); pinta(g, bola(g, x, y, R, [0, G(l)], [.6, G(l * .55)], [1, G(l * .24)]), G(1), 14);
        g.beginPath(); g.arc(x, y, R * .58, 0, TAU); pinta(g, null, G(.1), 14); g.beginPath(); g.arc(x, y, R * .33, 0, TAU); pinta(g, rojo ? bola(g, x, y, R * .33, [0, ROJO(1)], [1, ROJO(.6)]) : '#000', G(1), 13); if (rojo) { g.beginPath(); g.arc(x, y, R * .13, 0, TAU); pinta(g, '#000'); } };
      rueda(410, 420, 350, 12, .1, .95, true); rueda(760, 770, 205, 9, .24, .8, false);
    }
  };
  /* Zeus sale del dibujo de la mascota; se quitan las poses que no van */
  F.imagenes = {zeus: new Image()};
  F.prepararZeus = () => { if (F.imagenes.zeus.src || typeof ZEUS === 'undefined') return; const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 182" width="1000" height="910"><style>.depie,.echado,.cerrado,.parpado,.feliz,.boca-abierta,.zzz,.sombra{display:none}</style>${ZEUS.svg}</svg>`; F.imagenes.zeus.src = URL.createObjectURL(new Blob([s], {type: 'image/svg+xml'})); };

  /* ---------- máquinas de Hack The Box: la figura es su imagen, con sus colores ----------
     Si la imagen no carga, se usa el dibujo de respaldo. */
  const SITIO = [125, 75, 860, 860];   /* algo a la derecha: el aro ocupa todo el ancho y pisaría los nombres largos */
  F.deImagen = (n, url, respaldo) => {
    if (F.imagenes[n]) return n; const i = F.imagenes[n] = new Image(); if (/^https?:/.test(url)) i.crossOrigin = 'anonymous';
    i.onerror = () => { i.fallo = true; }; F[n] = (g, dia) => { if (i.fallo) F[respaldo](g, dia); else if (i.complete && i.naturalWidth) g.drawImage(i, ...SITIO); };
    F[n].aColor = () => !i.fallo; i.src = url; return n;
  };
  /* espera a que la imagen de una figura esté lista, o a que falle */
  F.espera = n => { const i = F.imagenes[n]; return !i || i.fallo || i.complete && i.naturalWidth ? Promise.resolve() : new Promise(fin => ['load', 'error'].forEach(e => i.addEventListener(e, () => fin(), {once: true}))); };
  return F;
})();
