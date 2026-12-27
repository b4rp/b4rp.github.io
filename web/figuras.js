/* Figuras del inicio, dibujadas en el cuadro de 1000 × 1000 de formas.js, que además se mueven.
   mueve(q, s, p) cambia cada letra en cada cuadro: q.X, q.Y es su sitio en el dibujo, s los segundos desde que se formó y p.a(X, Y) la lleva a otro lugar.
   La llama animar(), en app.js. */
(() => {
  const F = FORMAS, TAU = Math.PI * 2, G = l => { const v = Math.round(l * 255); return `rgb(${v},${v},${v})`; }, ROJO = l => `rgb(${Math.round(l * 255)},${Math.round(l * 34)},${Math.round(l * 36)})`;
  const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  /* luz de una letra: la misma cuenta del motor */
  const luz = (q, l, rojo = q.rojo) => { if (q.luzAntes === l && q.rojoAntes === rojo) return; q.luzAntes = l; q.rojoAntes = rojo; q.rojo = q.rojo2 = rojo; q.c = nivel(l); q.c2 = nivelDia(rojo, l); q.a = deNoche(rojo, l); q.a2 = deDia(rojo, l); };

  /* ---------- Proyectos: la mano de Spider-Man al dispararla ---------- */
  const RAYOS = 16, OJO = [500, 520], rr = i => i / RAYOS * TAU + .08, punta = (i, r) => { const q = r * (1 + .05 * Math.sin(i * 2.7)); return [OJO[0] + Math.cos(rr(i)) * q, OJO[1] + Math.sin(rr(i)) * q]; };
  const curva = (p, n = 26) => { const s = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; s.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } return s.push(p.at(-1)), s; };
  const bolas = (g, s, mas, color) => { g.fillStyle = color; s.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, Math.max(1, r + mas), 0, TAU); g.fill(); }); };
  const dedo = (g, pts, vueltas) => {
    const s = curva(pts), z = s.length - 1; bolas(g, s, 15, '#000'); bolas(g, s, 0, ROJO(1)); bolas(g, s, -9, ROJO(.56)); g.fillStyle = ROJO(.86); s.forEach(([x, y, r]) => { g.beginPath(); g.arc(x - r * .3, y - r * .12, r * .4, 0, TAU); g.fill(); });
    g.strokeStyle = '#000'; g.lineWidth = 8; g.lineCap = 'butt'; g.beginPath(); s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    for (const v of vueltas) { const i = Math.round(v * z), a = s[Math.max(0, i - 2)], b = s[Math.min(z, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, [x, y, r] = s[i], q = r - 3; [1, -1].forEach(m => { g.moveTo(x, y); g.quadraticCurveTo(x - dy * q * .5 * m - dx * r * .32, y + dx * q * .5 * m - dy * r * .32, x - dy * q * m, y + dx * q * m); }); }
    g.stroke();
  };
  F.lanza = g => {
    g.lineCap = 'round'; g.strokeStyle = G(.6); g.lineWidth = 11; g.beginPath(); for (let i = 0; i < RAYOS; i++) { g.moveTo(...OJO); g.lineTo(...punta(i, 470)); } g.stroke();
    for (let k = 1; k <= 6; k++) { g.beginPath(); g.strokeStyle = G(.5); g.lineWidth = 11; for (let i = 0; i < RAYOS; i++) { const r = 74 * k + 12; g.moveTo(...punta(i, r)); g.quadraticCurveTo(...punta(i + .5, r * .86), ...punta(i + 1, r)); } g.stroke(); }
    g.save(); g.translate(500, 560); g.rotate(-.13); g.translate(-500, -560);
    /* antebrazo y muñeca */
    const brazo = () => { g.beginPath(); g.moveTo(405, 720); g.bezierCurveTo(396, 820, 372, 930, 356, 1120); g.lineTo(664, 1120); g.bezierCurveTo(646, 930, 618, 820, 606, 720); g.closePath(); }; brazo(); g.strokeStyle = '#000'; g.lineWidth = 34; g.stroke(); g.fillStyle = G(.2); g.fill(); g.strokeStyle = G(.95); g.lineWidth = 10; g.stroke();
    g.strokeStyle = G(.42); g.lineWidth = 9; g.beginPath(); [[440, 800, 418, 1000], [508, 810, 510, 1010], [574, 800, 598, 1000]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.quadraticCurveTo(a, (b + d) / 2, c, d); }); g.stroke();
    /* palma */
    dedo(g, [[624, 505, 44], [664, 400, 42], [690, 306, 39], [706, 222, 33]], [.2, .4, .6, .8]);
    dedo(g, [[410, 470, 49], [390, 350, 47], [373, 235, 43], [366, 128, 36]], [.17, .34, .51, .68, .85]);
    const palma = () => { g.beginPath(); g.moveTo(398, 735); g.bezierCurveTo(372, 660, 352, 590, 360, 500); g.bezierCurveTo(362, 440, 420, 420, 500, 424); g.bezierCurveTo(580, 420, 664, 440, 668, 510); g.bezierCurveTo(672, 600, 632, 660, 612, 735); g.closePath(); };
    palma(); g.strokeStyle = '#000'; g.lineWidth = 22; g.stroke(); const d = g.createRadialGradient(450, 560, 20, 510, 600, 220); d.addColorStop(0, ROJO(.86)); d.addColorStop(1, ROJO(.5)); g.fillStyle = d; g.fill(); g.strokeStyle = ROJO(1); g.lineWidth = 10; g.stroke();
    g.save(); palma(); g.clip(); g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); const c = [505, 745], pr = (i, r) => { const a = -Math.PI + (i + .5) / 7 * Math.PI; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
    for (let i = 0; i < 7; i++) { g.moveTo(...c); g.lineTo(...pr(i, 380)); } for (const r of [80, 145, 210, 275]) for (let i = -1; i < 7; i++) { g.moveTo(...pr(i, r)); g.quadraticCurveTo(...pr(i + .5, r * .86), ...pr(i + 1, r)); } g.stroke(); g.restore();
    /* los dos dedos que aprietan el gatillo, doblados sobre la palma, y el pulgar */
    dedo(g, [[566, 446, 43], [570, 500, 42], [558, 566, 39], [540, 618, 33]], [.3, .55, .8]); dedo(g, [[482, 438, 46], [484, 500, 44], [486, 572, 41], [490, 632, 35]], [.3, .55, .8]);
    dedo(g, [[404, 668, 52], [334, 610, 47], [278, 530, 41], [246, 440, 33]], [.3, .5, .7, .88]);
    /* lanzarredes */
    g.beginPath(); g.roundRect(380, 712, 250, 72, 16); g.strokeStyle = '#000'; g.lineWidth = 26; g.stroke(); const m = g.createLinearGradient(380, 0, 630, 0); m.addColorStop(0, G(.95)); m.addColorStop(.5, G(.62)); m.addColorStop(1, G(.4)); g.fillStyle = m; g.fill(); g.strokeStyle = G(1); g.lineWidth = 8; g.stroke();
    g.beginPath(); g.roundRect(458, 690, 94, 112, 14); g.fillStyle = G(.12); g.fill(); g.strokeStyle = G(1); g.lineWidth = 9; g.stroke(); g.beginPath(); g.arc(505, 746, 21, 0, TAU); g.fillStyle = ROJO(1); g.fill();
    g.restore();
  };
  /* al llegar dispara: la telaraña sale de la mano, queda tendida con pulsos y se recoge */
  F.lanza.mueve = (q, s) => {
    if (q.r0 || q.lz > .66 || q.lz < .3) return; const d = q.d ??= Math.hypot(q.X - OJO[0], q.Y - OJO[1]), c = s - 1.1, hasta = c < 0 ? 0 : c < 6.6 ? (1 - (1 - Math.min(1, c / .75)) ** 3) * 560 : (7.3 - c) / .7 * 560; if (d > hasta) return luz(q, 0);
    const o = (d - s * 240) / 360, f = o - Math.floor(o); luz(q, hasta - d < 45 && c < .75 ? 1 : f > .86 ? .95 : .46 + .16 * f);
  };

  F.huella = g => {
      g.save(); g.beginPath(); g.ellipse(500, 490, 335, 440, 0, 0, TAU); g.clip(); g.lineCap = 'round'; g.lineWidth = 19; const r = azar(9);
      for (let k = 0; k < 13; k++) { const a = 26 + k * 39, b = 34 + k * 50, cy = 560 - k * 5, rojo = k === 4; let t = Math.PI * (.78 - Math.min(.5, k * .05)); const fin = Math.PI * (2.22 + Math.min(.5, k * .05));
        while (t < fin) { const l = .5 + r() * 1.5, e = Math.min(fin, t + l); g.strokeStyle = rojo ? ROJO(1) : G(.55 + .4 * r()); g.beginPath(); for (let q = t; q <= e; q += .05) { const o = 1 + .035 * Math.sin(q * 3 + k * .6), x = 500 + Math.cos(q) * a * o + Math.sin(k * .5) * 8, y = cy + Math.sin(q) * b * o; q === t ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); t = e + .085 + r() * .05; } }
      g.restore();
      g.strokeStyle = ROJO(.9); g.lineWidth = 13; [[90, 30, 1, 1], [910, 30, -1, 1], [90, 950, 1, -1], [910, 950, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x, y + b * 90); g.lineTo(x, y); g.lineTo(x + a * 90, y); g.stroke(); });
  };
  /* un lector rojo la recorre de arriba abajo; lo que acaba de leer queda encendido un momento */
  F.huella.mueve = (q, s) => {
    if (q.Y < 125 && (q.X < 185 || q.X > 815) || q.Y > 855 && (q.X < 185 || q.X > 815)) return;
    const v = s * .27 % 2, y = 30 + 920 * (v < 1 ? v : 2 - v), d = (q.Y - y) * (v < 1 ? 1 : -1);
    if (Math.abs(d) < 11) luz(q, 1, true); else if (d < 0 && d > -210) luz(q, lim(q.lz * .62 + .42 * (1 + d / 210)), q.r0 || d > -46); else luz(q, q.lz * .62, q.r0);
  };

  /* miembros con volumen: una curva de puntos [x, y, radio] rellena, con borde negro que la separa de lo que tiene detrás */
  const miembro = (g, pts, tono, vueltas = 0) => {
    const s = curva(pts), z = s.length - 1; bolas(g, s, 13, '#000'); bolas(g, s, 0, tono(1)); bolas(g, s, -9, tono(.6)); g.fillStyle = tono(.86); s.forEach(([x, y, r]) => { g.beginPath(); g.arc(x - r * .3, y - r * .15, r * .42, 0, TAU); g.fill(); });
    if (!vueltas) return; g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); s.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    for (let k = 1; k <= vueltas; k++) { const i = Math.round(k / (vueltas + 1) * z), a = s[Math.max(0, i - 2)], b = s[Math.min(z, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, [x, y, r] = s[i], q = r - 2; g.moveTo(x - dy * q, y + dx * q); g.quadraticCurveTo(x - dx * r * .4, y - dy * r * .4, x + dy * q, y - dx * q); } g.stroke();
  };

  /* ---------- About: Spider-Man colgado de cabeza ---------- */
  const espejo = (g, f) => [1, -1].forEach(m => { g.save(); if (m < 0) { g.translate(1000, 0); g.scale(-1, 1); } f(m); g.restore(); });
  F.cabeza = (g, dia) => {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = G(.95); g.lineWidth = 13; g.beginPath(); g.moveTo(500, -60); g.lineTo(500, 420); g.stroke();
    const gris = l => G(l * .8);
    /* muslos y botas: las rodillas afuera y los pies juntos sobre el hilo */
    espejo(g, () => { miembro(g, [[560, 520, 62], [680, 425, 60], [778, 318, 50]], gris); miembro(g, [[782, 312, 50], [690, 232, 46], [592, 176, 38], [528, 118, 28]], ROJO, 5); });
    /* torso: costados grises y centro rojo con telaraña */
    const torso = () => { g.beginPath(); g.moveTo(418, 505); g.bezierCurveTo(430, 440, 570, 440, 582, 505); g.bezierCurveTo(590, 580, 630, 640, 652, 700); g.bezierCurveTo(610, 752, 390, 752, 348, 700); g.bezierCurveTo(370, 640, 410, 580, 418, 505); g.closePath(); };
    torso(); g.strokeStyle = '#000'; g.lineWidth = 28; g.stroke(); g.fillStyle = G(.5); g.fill(); g.strokeStyle = G(.9); g.lineWidth = 9; g.stroke();
    const pecho = () => { g.beginPath(); g.moveTo(436, 486); g.lineTo(564, 486); g.lineTo(560, 590); g.lineTo(640, 700); g.quadraticCurveTo(500, 752, 360, 700); g.lineTo(440, 590); g.closePath(); };
    g.save(); torso(); g.clip(); pecho(); g.fillStyle = ROJO(.9); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 9; g.stroke(); pecho(); g.clip(); g.lineWidth = 7; g.beginPath();
    for (let i = -3; i <= 3; i++) { g.moveTo(500, 760); g.lineTo(500 + i * 62, 450); } for (let y = 510; y < 720; y += 42) { g.moveTo(340, y - 14); g.quadraticCurveTo(500, y + 26, 660, y - 14); } g.stroke();
    /* emblema */
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(500, 628, 27, 40, 0, 0, TAU); g.fill(); g.lineWidth = 11; g.beginPath(); espejo(g, () => { [[45, -44, 62, -84], [58, -14, 92, -34], [58, 16, 92, 44], [40, 42, 58, 84]].forEach(([a, b, c, d]) => { g.moveTo(512, 628 + b * .4); g.lineTo(500 + a, 628 + b); g.lineTo(500 + c, 628 + d); }); }); g.stroke(); g.restore();
    /* brazos: codos afuera y las dos manos en el hilo */
    espejo(g, m => { miembro(g, [[636, 690, 52], [742, 640, 48], [782, 560, 42]], m > 0 ? ROJO : ROJO, 3); miembro(g, [[782, 556, 43], [690, 470, 40], [598, 408, 35], [540, m > 0 ? 372 : 330, 33]], ROJO, 5); });
    espejo(g, m => { const y = m > 0 ? 372 : 330; g.beginPath(); g.ellipse(514, y, 36, 30, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.ellipse(514, y, 27, 21, 0, 0, TAU); g.fillStyle = ROJO(1); g.fill(); });
    /* la máscara de la portada, del revés */
    g.save(); g.translate(500, 812); g.scale(3.05, -3.05); g.translate(-42.1, -60); const cara = new Path2D('M84,56.75C82.65,72,81.17,88.81,71.31,100.23c-8.11,9.39-15.46,20.91-29.17,20.91c-13.72,0-21.06-11.52-29.18-20.91C3.09,88.81,1.7,72,0.35,56.75C0.34-19.05,83.99-18.75,84,56.75Z');
    g.strokeStyle = '#000'; g.lineWidth = 11; g.stroke(cara); const d = g.createRadialGradient(42, 40, 4, 42, 62, 76); d.addColorStop(0, ROJO(1)); d.addColorStop(.6, ROJO(.86)); d.addColorStop(1, ROJO(.5)); g.fillStyle = d; g.fill(cara);
    g.save(); g.clip(cara); g.strokeStyle = '#000'; g.lineWidth = 2.3; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .22; g.moveTo(42.1, 64); g.lineTo(42.1 + Math.cos(a) * 100, 64 + Math.sin(a) * 100); }
    for (const r of [15, 28, 42, 57, 73]) for (let i = 0; i < 14; i++) { const p = (k, q) => [42.1 + Math.cos(k / 14 * TAU + .22) * q, 64 + Math.sin(k / 14 * TAU + .22) * q]; g.moveTo(...p(i, r)); g.quadraticCurveTo(...p(i + .5, r * .86), ...p(i + 1, r)); } g.stroke(); g.restore();
    const lentes = new Path2D('M31.06,65.41 c-4.99-8.45-16.22-11.8-22.84-22.09c-3.28,7.73-1.59,24.57,8.29,32.23C22.27,76.44,30.09,72.34,31.06,65.41L31.06,65.41z M53.33,65.41c4.99-8.45,16.23-11.8,22.84-22.09c3.28,7.73,1.59,24.57-8.29,32.23C62.12,76.44,54.3,72.34,53.33,65.41L53.33,65.41z'); g.strokeStyle = '#000'; g.lineWidth = 9; g.stroke(lentes); if (dia) { g.strokeStyle = G(1); g.lineWidth = 9; g.stroke(lentes); } g.fillStyle = dia ? '#000' : G(1); g.strokeStyle = dia ? '#000' : G(1); g.lineWidth = 2.4; g.fill(lentes); g.stroke(lentes); g.restore();
  };
  /* se mece colgado del hilo y parpadea */
  F.cabeza.mueve = (q, s, p) => {
    const a = Math.sin(s * 1.25) * .062 * lim(s / 2), y = q.Y + 60, x = q.X - 500, c = Math.cos(a), n = Math.sin(a); p.a(500 + x * c - y * n, -60 + x * n + y * c);
    q.ojo ??= !q.r0 && q.lz > .9 && q.Y > 735 && Math.abs(x) > 14; if (q.ojo) { q.dia ??= [q.c2, q.a2]; luz(q, s % 4.7 < .15 && Math.abs(q.Y - 806) > 12 ? 0 : 1, false); [q.c2, q.a2] = q.dia; }
  };

  /* ---------- About: Spider-Man cyberpunk ----------
     Media máscara de tela y media de máquina, cresta de púas, chaqueta de cuello alto y lluvia de código detrás. */
  const CIRCUITOS = [[[556, 214], [556, 300]], [[616, 210], [616, 268], [660, 306]], [[668, 548], [604, 594], [604, 650]], [[548, 552], [548, 640]]];
  const craneo = (g, m = 0) => { g.beginPath(); g.moveTo(500, 140 - m); g.bezierCurveTo(620 + m, 140 - m, 700 + m, 230, 700 + m, 360); g.bezierCurveTo(700 + m, 450, 684 + m, 530, 648 + m, 596); g.lineTo(566 + m * .6, 694 + m); g.quadraticCurveTo(500, 722 + m, 434 - m * .6, 694 + m); g.lineTo(352 - m, 596); g.bezierCurveTo(316 - m, 530, 300 - m, 450, 300 - m, 360); g.bezierCurveTo(300 - m, 230, 380 - m, 140 - m, 500, 140 - m); g.closePath(); };
  const lente = (g, k = 1) => { const c = [394, 424], q = (x, y) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]; g.beginPath(); g.moveTo(...q(474, 492)); g.quadraticCurveTo(...q(430, 392), ...q(322, 330)); g.quadraticCurveTo(...q(312, 432), ...q(350, 484)); g.quadraticCurveTo(...q(404, 528), ...q(474, 492)); g.closePath(); };
  const enLente = (X, Y) => { const x = X > 500 ? 1000 - X : X; return x > 318 && x < 478 && Y > 330 && Y < 516; };
  F.cyber = (g, dia) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    /* lluvia de código: solo el lugar donde cae; la luz se la da el movimiento */
    g.fillStyle = G(.17); for (let x = 64; x < 940; x += 46) g.fillRect(x, 20, 24, 1040);
    /* cresta de una pieza, con las puntas rojas */
    const cresta = () => { g.beginPath(); [[430, 210], [384, 66], [440, 112], [442, 2], [482, 84], [500, -30], [518, 84], [558, 2], [560, 112], [616, 66], [570, 210]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    cresta(); g.strokeStyle = '#000'; g.lineWidth = 30; g.stroke(); const cr = g.createLinearGradient(0, 200, 0, -20); cr.addColorStop(0, G(.45)); cr.addColorStop(.58, G(1)); cr.addColorStop(.59, ROJO(1)); cr.addColorStop(1, ROJO(1)); g.fillStyle = cr; g.fill();
    g.strokeStyle = '#000'; g.lineWidth = 10; g.beginPath(); [[462, 190, 446, 96], [500, 190, 500, 70], [538, 190, 554, 96]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.lineTo(c, d); }); g.stroke();
    /* cuerpo: pecho rojo con telaraña y emblema, y la chaqueta abierta */
    const pecho = () => { g.beginPath(); g.moveTo(420, 690); g.lineTo(580, 690); g.lineTo(668, 1120); g.lineTo(332, 1120); g.closePath(); };
    g.strokeStyle = '#000'; g.lineWidth = 30; pecho(); g.stroke(); g.fillStyle = ROJO(.8); g.fill(); g.save(); pecho(); g.clip(); g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); for (let i = -4; i <= 4; i++) { g.moveTo(500, 650); g.lineTo(500 + i * 62, 1120); } for (let y = 770; y < 1120; y += 46) { g.moveTo(320, y - 18); g.quadraticCurveTo(500, y + 30, 680, y - 18); } g.stroke(); g.restore();
    g.beginPath(); g.ellipse(500, 880, 30, 46, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 26; const patas = () => { g.beginPath(); espejo(g, () => { [[44, -52, 60, -122], [62, -20, 86, -62], [62, 28, 86, 76], [44, 60, 60, 134]].forEach(([a, b, c, d]) => { g.moveTo(510, 880 + b * .4); g.lineTo(500 + a, 880 + b); g.lineTo(500 + c, 880 + d); }); }); g.stroke(); }; patas(); g.strokeStyle = G(1); g.lineWidth = 11; patas(); g.beginPath(); g.ellipse(500, 880, 19, 35, 0, 0, TAU); g.fillStyle = G(1); g.fill();
    espejo(g, m => {
      /* hombro */
      const manga = () => { g.beginPath(); g.moveTo(642, 742); g.bezierCurveTo(740, 748, 850, 790, 900, 868); g.quadraticCurveTo(924, 930, 930, 1120); g.lineTo(640, 1120); g.closePath(); };
      manga(); g.strokeStyle = '#000'; g.lineWidth = 32; g.stroke(); const d = g.createLinearGradient(640, 740, 900, 1120); d.addColorStop(0, G(.36)); d.addColorStop(1, G(.62)); g.fillStyle = d; g.fill(); g.strokeStyle = G(.98); g.lineWidth = 13; g.stroke();
      g.strokeStyle = '#000'; g.lineWidth = 30; g.beginPath(); g.moveTo(716, 1120); g.quadraticCurveTo(716, 890, 838, 836); g.stroke(); g.strokeStyle = ROJO(1); g.lineWidth = 13; g.stroke();
      for (const [x, y] of [[760, 804], [812, 830], [858, 868]]) { g.beginPath(); g.arc(x, y - 16, 19, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y - 16, 11, 0, TAU); g.fillStyle = G(1); g.fill(); }
      /* cuello alto y solapa */
      const cuello = () => { g.beginPath(); g.moveTo(742, 566); g.lineTo(772, 742); g.lineTo(664, 1120); g.lineTo(574, 1120); g.lineTo(610, 800); g.lineTo(588, 740); g.lineTo(676, 640); g.closePath(); };
      cuello(); g.strokeStyle = '#000'; g.lineWidth = 32; g.stroke(); const c = g.createLinearGradient(590, 0, 770, 0); c.addColorStop(0, G(.34)); c.addColorStop(1, G(.7)); g.fillStyle = c; g.fill(); g.strokeStyle = G(1); g.lineWidth = 13; g.stroke();
      g.strokeStyle = ROJO(1); g.lineWidth = 14; g.beginPath(); g.moveTo(718, 636); g.lineTo(730, 738); g.lineTo(640, 968); g.stroke();
    });
    /* cabeza: media de tela... */
    craneo(g, 0); g.strokeStyle = '#000'; g.lineWidth = 40; g.stroke(); const r = g.createRadialGradient(420, 260, 30, 460, 420, 360); r.addColorStop(0, ROJO(1)); r.addColorStop(.6, ROJO(.86)); r.addColorStop(1, ROJO(.55)); g.fillStyle = r; g.fill();
    g.save(); craneo(g); g.clip(); g.strokeStyle = '#000'; g.lineWidth = 10; g.beginPath(); const C = [500, 505]; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .2; g.moveTo(...C); g.lineTo(C[0] + Math.cos(a) * 480, C[1] + Math.sin(a) * 480); }
    for (const R of [80, 150, 212, 272, 332]) for (let i = 0; i < 16; i++) { const p = (k, q) => [C[0] + Math.cos(k / 16 * TAU + .2) * q, C[1] + Math.sin(k / 16 * TAU + .2) * q]; g.moveTo(...p(i, R)); g.quadraticCurveTo(...p(i + .5, R * .87), ...p(i + 1, R)); } g.stroke();
    /* ...y media de máquina, con el corte en zigzag */
    const corte = [[508, 100], [484, 214], [524, 268], [492, 344], [520, 410], [488, 500], [522, 572], [494, 640], [512, 740]];
    g.beginPath(); corte.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(760, 740); g.lineTo(760, 100); g.closePath(); g.strokeStyle = '#000'; g.lineWidth = 26; g.stroke(); const h = g.createLinearGradient(500, 160, 700, 660); h.addColorStop(0, G(.66)); h.addColorStop(.5, G(.46)); h.addColorStop(1, G(.34)); g.fillStyle = h; g.fill();
    g.strokeStyle = G(1); g.lineWidth = 11; g.beginPath(); corte.forEach(([x, y], i) => i ? g.lineTo(x + 8, y) : g.moveTo(x + 8, y)); g.stroke();
    CIRCUITOS.forEach(l => { const via = () => { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }; g.strokeStyle = '#000'; g.lineWidth = 36; via(); g.strokeStyle = ROJO(1); g.lineWidth = 15; via(); const [x, y] = l.at(-1); g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fillStyle = ROJO(1); g.fill(); });
    g.restore(); craneo(g); g.strokeStyle = G(.95); g.lineWidth = 9; g.save(); g.beginPath(); g.rect(505, 0, 400, 760); g.clip(); craneo(g); g.stroke(); g.restore();
    /* lentes: la de siempre y, con la misma forma, la de máquina: marco de metal y luz roja */
    lente(g, 1.13); g.fillStyle = dia ? G(1) : '#000'; g.fill(); if (!dia) { g.strokeStyle = '#000'; g.lineWidth = 12; g.stroke(); } lente(g, dia ? .86 : .96); g.fillStyle = dia ? '#000' : G(1); g.fill();
    g.save(); g.translate(1000, 0); g.scale(-1, 1); lente(g, 1.2); g.fillStyle = '#000'; g.fill(); g.strokeStyle = G(1); g.lineWidth = 13; g.stroke(); lente(g, .84); g.fillStyle = ROJO(1); g.fill(); g.restore();
    /* auricular con antena */
    g.strokeStyle = '#000'; g.lineWidth = 34; g.beginPath(); g.moveTo(726, 380); g.lineTo(782, 176); g.stroke(); g.strokeStyle = G(1); g.lineWidth = 12; g.stroke(); g.beginPath(); g.arc(784, 168, 20, 0, TAU); g.fillStyle = ROJO(1); g.fill();
    g.beginPath(); g.roundRect(688, 356, 62, 128, 24); g.strokeStyle = '#000'; g.lineWidth = 26; g.stroke(); g.fillStyle = G(.7); g.fill(); g.strokeStyle = G(1); g.lineWidth = 11; g.stroke(); g.beginPath(); g.roundRect(709, 388, 20, 64, 8); g.fillStyle = ROJO(1); g.fill();
  };
  /* cae el código, el escáner recorre la lente roja, los circuitos laten, la otra lente parpadea y cada pocos segundos falla la señal */
  let S = -1, vx = 0, vy = 0, pulso = 0, barre = 0, falla = false; const salto = new Float32Array(40);   /* lo que es igual para todas las letras se calcula una vez por cuadro */
  F.cyber.mueve = (q, s, p) => {
    if (s !== S) { S = s; vx = Math.sin(s * .9) * 7; vy = Math.sin(s * 1.7) * 4; pulso = .62 + .05 * Math.round(4 * Math.sin(s * 4)); barre = 426 + Math.sin(s * 2.1) * 84; falla = s % 5.2 > 4.75 && s > 3; if (falla) for (let i = 0; i < 40; i++) { const h = (i * 7919 + Math.floor(s * 16) * 10473) % 7; salto[i] = h < 3 ? (h - 1) * 46 + 14 : 0; } }
    if (q.que === undefined) {
      const {X, Y} = q; q.que = 0;
      if (!q.r0 && q.lz > .08 && q.lz < .25) { q.que = 1; const c = Math.round((X - 76) / 46), r = azar(c * 97 + 13); r(); q.vel = 190 + r() * 260; q.fase = r() * 1500; }
      else if (q.r0 && X > 522 && enLente(X, Y)) q.que = 3;
      else if (q.r0 && X > 505 && Y < 700 && X < 700) { let mejor = 40; CIRCUITOS.forEach((l, k) => { let antes = 0; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], L = Math.hypot(c - a, d - b), t = lim(((X - a) * (c - a) + (Y - b) * (d - b)) / L ** 2), e = Math.hypot(X - a - (c - a) * t, Y - b - (d - b) * t); if (e < mejor) { mejor = e; q.que = 4; q.lejos = antes + L * t + k * 130; } antes += L; } }); }
      else if (q.r0 && X > 760 && Y < 192) q.que = 5;
      else if (!q.r0 && q.lz > .8 && X < 480 && enLente(X, Y)) { q.que = 6; q.dia = [q.c2, q.a2]; }
    }
    if (q.que === 1) { const d = (s * q.vel + q.fase) % 1500 - 160 - q.Y; if (d < 0 || d > 330) luz(q, 0, false); else luz(q, d < 24 ? 1 : .52 * (1 - Math.floor(d / 22) / 15) + .08, d < 24); return; }
    if (q.que === 3) { const v = Math.abs(q.Y - barre) < 13; luz(q, v ? 1 : pulso, !v); }
    else if (q.que === 4) { const o = ((q.lejos - s * 210) % 260 + 260) % 260; luz(q, o > 205 ? 1 : .5, o <= 205); }
    else if (q.que === 5) luz(q, s % 1.4 < .7 ? 1 : .25, true);
    else if (q.que === 6) { luz(q, s % 4.3 < .15 && Math.abs(q.Y - 430) > 14 ? 0 : 1, false); [q.c2, q.a2] = q.dia; }
    p.a(q.X + vx * (1 - q.Y / 1000) + (falla ? salto[Math.max(0, q.Y / 44 | 0)] : 0), q.Y + vy);
  };

  /* ---------- Proyectos: la araña robot ---------- */
  const PATAS = [[[120, -70], [265, -300], [430, 20], [478, 350]], [[135, -20], [330, -165], [400, 130], [372, 400]], [[120, 45], [262, 0], [290, 210], [236, 420]], [[90, -110], [150, -340], [330, -420], [452, -330]]];
  const CX = 500, CYR = 500, pata = [];
  F.robot = g => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    espejo(g, () => [3, 0, 1, 2].forEach(k => {
      const P = PATAS[k].map(([x, y]) => [CX + x, CYR + y]), an = [30, 25, 17];
      for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = an[i], v = i === 2 ? 4 : an[i + 1] * .9; const tramo = () => { g.beginPath(); g.moveTo(a[0] + nx * w, a[1] + ny * w); g.lineTo(b[0] + nx * v, b[1] + ny * v); g.lineTo(b[0] - nx * v, b[1] - ny * v); g.lineTo(a[0] - nx * w, a[1] - ny * w); g.closePath(); };
        tramo(); g.strokeStyle = '#000'; g.lineWidth = 24; g.stroke(); const d = g.createLinearGradient(a[0] + nx * w, a[1] + ny * w, a[0] - nx * w, a[1] - ny * w); d.addColorStop(0, G(1)); d.addColorStop(1, G(.6)); g.fillStyle = d; g.fill();
        if (i < 2) { g.strokeStyle = '#000'; g.lineWidth = 9; g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * .25, a[1] + (b[1] - a[1]) * .25); g.lineTo(a[0] + (b[0] - a[0]) * .78, a[1] + (b[1] - a[1]) * .78); g.stroke(); } }
      for (const i of [1, 2]) { g.beginPath(); g.arc(...P[i], 37 - i * 6, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(...P[i], 27 - i * 5, 0, TAU); g.fillStyle = ROJO(1); g.fill(); }
    }));
    /* abdomen, cabeza y el ojo */
    const bola = (x, y, rx, ry, l) => { g.beginPath(); g.ellipse(x, y, rx + 12, ry + 12, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); const d = g.createRadialGradient(x - rx * .4, y - ry * .5, 8, x, y, Math.max(rx, ry) * 1.1); d.addColorStop(0, G(l)); d.addColorStop(1, G(l * .34)); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = d; g.fill(); g.strokeStyle = G(.9); g.lineWidth = 8; g.stroke(); };
    bola(CX, CYR - 150, 142, 128, .82); g.strokeStyle = '#000'; g.lineWidth = 11; g.beginPath(); for (const o of [-84, 0, 84]) { g.moveTo(CX + o, CYR - 265 + Math.abs(o) * .4); g.quadraticCurveTo(CX + o * 1.25, CYR - 170, CX + o, CYR - 60); } g.stroke();
    bola(CX, CYR + 20, 158, 138, .9); g.beginPath(); g.arc(CX, CYR + 26, 92, 0, TAU); g.fillStyle = '#000'; g.fill(); g.strokeStyle = G(1); g.lineWidth = 11; g.stroke(); g.beginPath(); g.arc(CX, CYR + 26, 58, 0, TAU); g.fillStyle = ROJO(1); g.fill(); g.beginPath(); g.arc(CX, CYR + 26, 23, 0, TAU); g.fillStyle = '#000'; g.fill();
    espejo(g, () => { g.beginPath(); g.arc(CX + 118, CYR - 46, 17, 0, TAU); g.fillStyle = ROJO(1); g.fill(); g.beginPath(); g.moveTo(CX + 40, CYR + 146); g.lineTo(CX + 66, CYR + 212); g.lineTo(CX + 26, CYR + 244); g.strokeStyle = '#000'; g.lineWidth = 36; g.stroke(); g.strokeStyle = G(.95); g.lineWidth = 17; g.stroke(); });
  };
  /* camina en el sitio: cada pata sube a su turno, el cuerpo cabecea y el ojo mira a los lados */
  F.robot.mueve = (q, s, p) => {
    const w = s * 3.1;
    if (q.pata === undefined) {
      const m = q.X < CX ? -1 : 1, x = (q.X - CX) * m, y = q.Y - CYR; let mejor = 1e9; q.pata = -1; q.ojo = Math.hypot(q.X - CX, y - 26) < 82;
      const cuerpo = Math.hypot(x / 172, (y - 20) / 152) < 1 || Math.hypot(x / 156, (y + 150) / 142) < 1 || x < 90 && y > 130;
      if (!cuerpo) PATAS.forEach((P, k) => { let antes = 0; const largos = P.slice(1).map((b, i) => Math.hypot(b[0] - P[i][0], b[1] - P[i][1])), total = largos.reduce((a, b) => a + b); P.slice(1).forEach((b, i) => { const a = P[i], t = lim(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / largos[i] ** 2), d = Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t); if (d < mejor) { mejor = d; q.pata = k; q.lejos = (antes + largos[i] * t) / total; q.turno = k * 1.7 + (m < 0 ? Math.PI : 0); } antes += largos[i]; }); });
    }
    const sube = Math.sin(w * .5) * 7;
    if (q.pata < 0) { if (q.ojo) p.a(q.X + Math.sin(s * .9) * 20, q.Y + sube); else p.a(q.X, q.Y + sube); return; }
    const f = Math.sin(w + q.turno), k = q.lejos; p.a(q.X + Math.cos(w + q.turno) * 15 * k, q.Y + sube * (1 - k) - Math.max(0, f) * 46 * k);
  };

  /* ---------- Proyectos: el portátil que escribe solo ---------- */
  const LINEAS = (() => { const r = azar(37), l = []; for (let i = 0; i < 9; i++) { const sangria = [0, 1, 1, 2, 2, 1, 1, 0, 0][i], t = []; let x = 178 + sangria * 52; const tope = 560 + r() * 250; while (x < tope) { const w = 40 + r() * 120; t.push([x, Math.min(w, 822 - x), r() < .3]); x += w + 26; } l.push(t); } return l; })(), Y0 = 172, SALTO = 53;
  F.portatil = g => {
    g.lineJoin = 'round'; g.beginPath(); g.roundRect(108, 96, 784, 572, 30); g.fillStyle = G(.1); g.fill(); g.strokeStyle = G(1); g.lineWidth = 22; g.stroke();
    LINEAS.forEach((t, i) => t.forEach(([x, w, rojo]) => { g.beginPath(); g.roundRect(x, Y0 + i * SALTO - 13, w, 26, 8); g.fillStyle = rojo ? ROJO(1) : G(.86); g.fill(); }));
    g.beginPath(); g.moveTo(108, 700); g.lineTo(892, 700); g.lineTo(972, 878); g.lineTo(28, 878); g.closePath(); const d = g.createLinearGradient(0, 700, 0, 878); d.addColorStop(0, G(.62)); d.addColorStop(1, G(.34)); g.fillStyle = d; g.fill(); g.strokeStyle = G(1); g.lineWidth = 12; g.stroke();
    g.fillStyle = '#000'; for (let f = 0; f < 3; f++) { const y = 718 + f * 36, a = 132 - f * 16, n = 13; for (let i = 0; i < n; i++) { const w = (1000 - 2 * a) / n; g.fillRect(a + i * w + 5, y, w - 10, 26); } } g.beginPath(); g.roundRect(392, 832, 216, 34, 6); g.fill();
    g.beginPath(); g.roundRect(24, 880, 952, 26, 13); g.fillStyle = G(.95); g.fill();
  };
  F.portatil.mueve = (q, s) => {
    q.linea ??= q.lz > .3 && q.X > 160 && q.X < 830 && q.Y > Y0 - 22 && q.Y < Y0 + 9 * SALTO - 24 ? Math.round((q.Y - Y0) / SALTO) : -1; if (q.linea < 0) return;
    const v = Math.max(0, s - .9) * 1.35 % 12.5, i = Math.floor(v), x = 170 + (v - i) * 700;
    if (v > 11.6 || q.linea < i || q.linea === i && q.X < x) luz(q, q.linea === i && x - q.X < 46 ? 1 : q.lz, q.linea === i && x - q.X < 46 || q.r0); else luz(q, 0, false);
  };
})();
