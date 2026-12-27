/* ¿la figura va al lado del texto? En escritorio y con el celular acostado; si no, va arriba */
const alLado = () => matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px)').matches;

/* Figuras que forman las letras (el motor está en app.js). Cada una se dibuja en un cuadro de 1000 × 1000 con grises (cuánta luz) y rojo.
   Las que tienen `color` son los logos de las plataformas y conservan los suyos.
   De noche, G(1) es luz; de día, tinta. Con `dia` cambia solo lo que no se entendería así. */
const FORMAS = (() => {
  const TAU = Math.PI * 2, G = l => { const v = Math.round(l * 255); return `rgb(${v},${v},${v})`; }, ROJO = l => `rgb(${Math.round(l * 255)},${Math.round(l * 34)},${Math.round(l * 36)})`;
  const grad = (g, x1, y1, x2, y2, ...p) => { const d = g.createLinearGradient(x1, y1, x2, y2); p.forEach(([k, c]) => d.addColorStop(k, c)); return d; };
  const bola = (g, x, y, r, ...p) => { const d = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r * 1.05); p.forEach(([k, c]) => d.addColorStop(k, c)); return d; };
  const poli = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const caja = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const pinta = (g, relleno, borde, ancho = 12) => { if (relleno) { g.fillStyle = relleno; g.fill(); } if (borde) { g.strokeStyle = borde; g.lineWidth = ancho; g.stroke(); } };
  const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;

  /* el escudo de BitBastion: su contorno y su B de cuadritos. pon(x, y, lado, r): r = de color; sin r, un cuadrito suelto */
  const contorno = (g, k) => { const q = (x, y) => [500 + (x - 500) * k, 490 + (y - 490) * k], [a, b] = [q(500, 60), q(850, 180)]; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...q(850, 480)); g.bezierCurveTo(...q(850, 720), ...q(680, 850), ...q(500, 925)); g.bezierCurveTo(...q(320, 850), ...q(150, 720), ...q(150, 480)); g.lineTo(...q(150, 180)); g.closePath(); };
  const letraB = pon => {
    const B = ['11111', '11111r', '1100011', '1100011', '111111', '11111r', '1100011', '1100011', '1100011', '11111r', '11111'], t = 44, x = 500 - 3.5 * t, y = 482 - 5.5 * t;
    B.forEach((f, j) => [...f].forEach((v, i) => { if (v !== '0') pon(x + i * t, y + j * t, t - 5, v === 'r'); }));
    [[7.9, 1.6, 26], [8.8, 3.1, 18], [7.9, 9.4, 26]].forEach(([i, j, s]) => pon(x + i * t - 12, y + j * t, s));
  };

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
      contorno(g, 1); pinta(g, grad(g, 150, 60, 850, 925, [0, G(.95)], [.5, G(dia ? .8 : .62)], [1, G(dia ? .66 : .34)])); contorno(g, .83); pinta(g, grad(g, 0, 150, 0, 850, [0, G(dia ? .11 : .2)], [1, G(.11)]), G(.05), 10);
      letraB((x, y, w, r) => { caja(g, x, y, w, w, r === undefined ? 2 : 3); pinta(g, r === undefined ? ROJO(.95) : r ? ROJO(1) : G(1)); });
    }
  };
  F.imagenes = {};

  /* ---------- logos de las plataformas: la portada de cada sección de writeups, con sus colores ----------
     Los trazos salen de los logos oficiales (trazos.js, generado por importar/logos/logos.py). Colores: [de noche, de día].
     De día se oscurecen los que se perderían sobre blanco. */
  const COLORES = {
    htb: {cubo: ['#9fef00', '#568a00']},
    thm: {rojo: ['#ff3a40', '#c11111'], gris: ['#f2f2f2', '#2b2b2b']},
    hacksmarter: {todo: ['#f4f4f4', '#141416']},
    vulnhub: {caja: ['#f4f4f4', '#4a4a4a'], flecha: ['#f4f4f4', '#2f7c95'], naranja: ['#ff7a14', '#e05f00']}
  };
  const SITIO = {thm: [505, 440, .87]};   /* centro y tamaño; los números de TryHackMe quedarían detrás de la camita de Zeus */
  for (const id in COLORES) {
    F[id] = (g, dia) => {
      const {caja: [x0, y0, x1, y1], capas} = TRAZOS[id], [cx, cy, t] = SITIO[id] || [535, 495, 1], k = t * Math.min(850 / (x1 - x0), 900 / (y1 - y0));   /* algo a la derecha, para no pisar los nombres largos */
      g.save(); g.translate(cx - (x0 + x1) / 2 * k, cy - (y0 + y1) / 2 * k); g.scale(k, k);
      for (const c in capas) { g.fillStyle = COLORES[id][c][+!!dia]; for (const [d, x, y] of capas[c]) { g.save(); g.translate(x, y); g.fill(new Path2D(d), 'evenodd'); g.restore(); } } g.restore();
    };
    F[id].color = true;
  }
  /* el escudo de BitBastion, en sus verdes. De día la B queda en blanco, como en el logo */
  F.bitbastion = (g, dia) => {
    contorno(g, 1); pinta(g, grad(g, 150, 60, 850, 925, [0, dia ? '#37a077' : '#4db38a'], [.5, dia ? '#21845a' : '#2e9468'], [1, dia ? '#176b49' : '#1f8059'])); contorno(g, .83); pinta(g, grad(g, 0, 150, 0, 850, [0, '#12352d'], [1, '#0a211b']));
    const junta = dia || g.getTransform().a < .5 ? 6 : 0;   /* de día y en chico, los cuadritos van pegados: separados, las letras los cortan */
    letraB((x, y, w, r) => { const verde = r === undefined || r; if (dia && !verde) { caja(g, x, y, w + junta, w + junta); g.globalCompositeOperation = 'destination-out'; pinta(g, '#000'); g.globalCompositeOperation = 'source-over'; } else { caja(g, x, y, w + junta, w + junta, junta ? 0 : 3); pinta(g, verde ? r ? '#7ccfa5' : '#4db38a' : '#ffffff'); } });
  };
  F.bitbastion.color = true;
  /* DockerLabs no es un trazo sino una ilustración: la orca */
  F.imagenes.dockerlabs = new Image(); F.dockerlabs = g => { const i = F.imagenes.dockerlabs; if (i.complete && i.naturalWidth) g.drawImage(i, 110, 65, 860, 860); }; F.dockerlabs.color = true;
  /* espera a que la imagen de una figura esté lista, o a que falle. La de DockerLabs se pide la primera vez que hace falta */
  F.espera = n => { const i = F.imagenes[n]; if (n === 'dockerlabs' && !i.src) { i.onerror = () => { i.fallo = true; }; i.src = 'dockerlabs.webp'; } return !i || i.fallo || i.complete && i.naturalWidth ? Promise.resolve() : new Promise(fin => ['load', 'error'].forEach(e => i.addEventListener(e, () => fin(), {once: true}))); };
  return F;
})();
