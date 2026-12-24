/* Las tres figuras de la portada de Web, que se turnan solas (TURNOS en paginas.js): el mundo, la telaraña y la inyección.
   Son figuras vivas: `vivo(q, s)` recibe cada letra (q.X, q.Y en el cuadro de 1000 × 1000) y los segundos desde que se formó la figura,
   y le cambia la luz (q.l, de 0 a 1; por debajo de .09 no se ve) y si es roja (q.rojo). Con `dia` en true, la luz es tinta. */
(() => {
  const F = FORMAS, TAU = Math.PI * 2, G = l => { const v = Math.round(l * 255); return `rgb(${v},${v},${v})`; }, ROJO = l => `rgb(${Math.round(l * 255)},${Math.round(l * 34)},${Math.round(l * 36)})`;
  const piso = g => { if (!alLado()) { g.beginPath(); g.rect(0, 0, 1000, 890); g.clip(); } };   /* en el celular, la figura termina antes del texto */
  const rad = Math.PI / 180, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- 1. El mundo: gira y recibe ataques ---------- */
  const TIERRA = `-168,66 -156,71 -130,70 -110,68 -95,70 -82,68 -86,64 -94,60 -92,57 -82,55 -79,51 -78,58 -77,62 -70,61 -64,59 -56,52 -66,49 -61,46 -70,43 -74,40 -76,36 -81,31 -80,25 -82,29 -84,30 -90,29 -97,27 -97,21 -94,18 -91,19 -90,21 -87,21 -88,16 -84,15 -83,10 -79,9 -78,8 -82,8 -86,12 -92,14 -97,16 -105,20 -110,25 -114,31 -117,33 -121,35 -124,40 -124,47 -130,54 -137,59 -147,60 -154,58 -163,55 -158,58 -162,60 -166,62 -161,65
-44,60 -53,66 -56,72 -68,76 -62,82 -35,83 -20,80 -20,72 -25,69 -38,65
-62,66 -68,70 -80,73 -88,72 -78,68 -72,64 -66,62
-116,69 -105,69 -103,72 -115,73
-90,77 -78,77 -64,82 -75,83 -92,81
-78,8 -72,12 -62,10 -52,5 -50,0 -44,-2 -35,-6 -37,-12 -39,-17 -41,-22 -48,-26 -53,-34 -58,-35 -57,-38 -62,-39 -65,-43 -67,-47 -69,-52 -67,-55 -73,-53 -75,-47 -73,-40 -71,-30 -70,-19 -76,-14 -81,-6 -80,-2 -77,4
-6,36 10,37 11,33 20,31 32,31 33,28 37,21 43,12 51,12 46,2 40,-4 40,-15 35,-20 35,-24 32,-28 27,-34 18,-34 14,-22 12,-16 13,-8 9,-1 9,4 4,6 -4,5 -8,4 -13,9 -17,14 -16,21 -13,27 -9,32
49,-12 50,-16 47,-25 44,-24 44,-17
-9,37 -9,43 -1.5,43.5 -1,46 -4.5,48.5 2,51 7,53.5 9,57 11,54 19,54.5 22,57.5 24,59 30,60 34,64 38,64 41,66 45,68 54,68.5 60,69 68,68.5 68,73 73,72 73,68 80,72 95,76 105,77.5 113,74 130,71 140,72.5 160,69.5 180,69 180,63 170,60 163,59 162,55 157,51 156,57 163,61 155,59 142,59 136,55 141,52 138,46 131,43 127.5,40 129,36 126,34.5 126,38 121,39 118,38.5 122,37 119,35 122,30 118,24 110,21 108,21 106,18 109,13 105,9 103,11 100,13 100,8 104,1.5 101,3 98,9 97,17 94,16 91,22.5 87,21.5 80,15 80,11 77.5,8 74,15 72.5,21 67,25 57,25.5 56,27 50,30 48,29.5 52,24.5 56,26 60,22.5 55,17 44,12.5 39,21 35,28 34.5,31 36,36 30,36.5 27,37 26,40 30,41 41,41.5 37,45 39,47 33,46 30.5,46 28,42 26,40.5 23,40 24,38 22,36.5 19.5,41 13.5,45.5 12.5,44 18.5,40 16,38 10.5,43 7,43.5 3,43 3,42 -1,37
5,59 8,58 11,59 13,55.5 16,56.5 18.5,60 17,62 21.5,65.5 25,65 21,62.5 22,60 30,60 34,64 41,66.5 40,68 28,71 18,69.5 13,66 10,63.5 5,62
-5,50 1.5,51.5 0,53.5 -2,56 -3,58.5 -6,57 -3,54.5 -4.5,53
-10,52 -6,52.5 -6,55 -9,54.5
-23,64 -18,63.5 -14,65 -17,66.5 -23,66
130,32 135,33.5 140,35 142,39.5 145,43.5 142,45.5 140,42 139,38 133,35.5
95,5.5 104,-1 106,-5.5 102,-4
105,-6.5 114,-7.5 114,-8.5 106,-7.5
109,1 113,3 117,7 119,4 116,-4 110,-2.5
119,-5 120,0 125,1.5 121,-2 122,-5
131,-1 138,-2 147,-6 150,-10 143,-8.5 138,-8 133,-4
120,18 122,18 124,12 126,7 122,7.5 121,13
114,-22 114,-34 118,-35 124,-33 131,-31.5 138,-35 141,-38.5 147,-38.5 150,-37 153.5,-28 149,-21 146,-19 142.5,-11 141,-16.5 136,-12 131,-12 126,-14 122,-18
145,-41 148,-41 147,-43.5
173,-35 178,-38 175,-41.5 173,-39.5
172.5,-41 174,-42 170,-46.5 167,-46
-85,22 -75,20 -77,20 -83,22.7
-74,19.5 -69,19 -70,18 -74,18
-180,-72 -140,-75 -100,-73 -60,-74 -57,-64 -62,-66 -40,-78 0,-70 50,-67 100,-66 150,-68 180,-72 180,-90 -180,-90`;
  const MW = 1080, MH = 540; let mapa; const hacerMapa = () => {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d', {willReadFrequently: true}), pon = (l, color) => { g.fillStyle = color; g.beginPath(); l.trim().split(' ').forEach((p, i) => { const [a, b] = p.split(','), q = [(+a + 180) * 3, (90 - b) * 3]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.fill(); };
    TIERRA.split('\n').forEach(l => pon(l, '#fff')); pon('47,45 53,46.5 53,37.5 49,38 50,41', '#000');
    const d = g.getImageData(0, 0, MW, MH).data, m = new Uint8Array(MW * MH); for (let i = 0; i < m.length; i++) m[i] = d[i * 4] > 127 && d[i * 4 + 3] > 127 ? 1 : 0; return m;
  };
  const vec = (lon, lat) => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ATAQUES = [[-70, -20, -3, 40], [37, 55, -74, 40], [116, 39, 2, 48], [-99, 19, -46, -23], [77, 20, 28, -26], [127, 38, 140, 36], [-118, 34, 151, -33], [3, 7, 37, 55], [139, 36, -118, 34], [13, 52, 77, 28]].map(([a, b, c, d], i) => {
    const p = vec(a, b), q = vec(c, d), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n), ang = Math.acos(lim(dot(p, q), -1, 1)); n.forEach((v, k) => n[k] = v / l);
    return {p, q, n, m: [n[1] * p[2] - n[2] * p[1], n[2] * p[0] - n[0] * p[2], n[0] * p[1] - n[1] * p[0]], ang, dur: 2.2 + ang * 1.1, fase: i * 1.37};
  });
  const R = 425, CY = 470, INCL = -.24, ALTO = .3, ca = Math.cos(ALTO), sa = Math.sin(ALTO), ci = Math.cos(INCL), si = Math.sin(INCL);
  F.mundo = g => { g.beginPath(); g.arc(500, CY, R, 0, TAU); g.fillStyle = G(.2); g.fill(); g.strokeStyle = G(1); g.lineWidth = 9; g.stroke(); };
  F.mundo.vivo = (q, s, dia) => {
    mapa ||= hacerMapa();
    if (q.k === undefined) {
      const x = (q.X - 500) / R, y = (CY - q.Y) / R, r2 = x * x + y * y; q.k = r2 < .985 ? 1 : 0;
      if (q.k) { const z = Math.sqrt(1 - r2), a = x * ci - y * si, b0 = x * si + y * ci, b = b0 * ca + z * sa, z2 = z * ca - b0 * sa; q.lat = Math.asin(lim(b, -1, 1)); q.lon = Math.atan2(a, z2); q.j = Math.random() * .1 - .05; q.luz0 = lim(.25 + .85 * (z * .62 + y * .42 - x * .5), .22, 1); q.cl = Math.cos(q.lat); q.sl = b; q.fi = Math.min(MH - 1, (90 - q.lat / rad) * 3 | 0) * MW; }
    }
    if (!q.k) { q.l = .95; q.rojo = false; return; }
    let lon = q.lon - 1.15 + s * .16; lon -= Math.floor(lon / TAU) * TAU; if (lon > Math.PI) lon -= TAU;
    const tierra = mapa[q.fi + Math.min(MW - 1, (lon / rad + 180) * 3 | 0)], gl = Math.abs((lon / rad + 360) % 20 - 10), gb = Math.abs((q.lat / rad + 90) % 20 - 10);
    q.rojo = false; q.l = tierra ? dia ? .9 - .22 * q.luz0 + q.j * .5 : lim(.32 + .62 * q.luz0 + q.j, .3, .98) : gl > 9.35 && gl > 10 - .75 / Math.max(.2, q.cl) || gb > 9.3 ? .24 + .1 * q.luz0 : .1;
    const P0 = q.cl * Math.sin(lon), P2 = q.cl * Math.cos(lon);
    for (const a of ATAQUES) {
      const t = (s + a.fase) % (a.dur + 1.3), h = P0 * a.n[0] + q.sl * a.n[1] + P2 * a.n[2];
      if (t < a.dur) { if (h < .02 && h > -.02) { const c = P0 * a.p[0] + q.sl * a.p[1] + P2 * a.p[2], e = P0 * a.m[0] + q.sl * a.m[1] + P2 * a.m[2], v = Math.atan2(e, c) / a.ang, cab = t / a.dur; if (v >= -.01 && v <= cab && v > cab - .75) { q.rojo = true; q.l = lim(1 - (cab - v) * 1.1, .35); } } }
      else { const c = P0 * a.q[0] + q.sl * a.q[1] + P2 * a.q[2]; if (c > .94) { const d = Math.acos(Math.min(1, c)), on = (t - a.dur) / 1.3; if (d < .035 || Math.abs(d - on * .26) < .016) { q.rojo = true; q.l = d < .035 ? 1 : 1 - on * .7; } } }
    }
  };

  /* ---------- 2. Web = telaraña: la mano de Spider-Man al dispararla ---------- */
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
    piso(g);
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
  F.lanza.vivo = (q, s) => { q.l0 ??= q.l; q.ro ??= q.rojo; if (q.ro || q.l0 > .66 || q.l0 < .3) return; const d = q.d ??= Math.hypot(q.X - OJO[0], q.Y - OJO[1]), c = s - 1.1, hasta = c < 0 ? 0 : c < 6.6 ? (1 - (1 - Math.min(1, c / .75)) ** 3) * 560 : (7.3 - c) / .7 * 560; if (d > hasta) { q.l = 0; return; }
    const o = (d - s * 240) / 360, f = o - Math.floor(o); q.l = hasta - d < 45 && c < .75 ? 1 : f > .86 ? .95 : .46 + .16 * f; };

  /* ---------- 3. La inyección: < jeringa > ---------- */
  const EJE = [535, 455], GIRO = .33, cg = Math.cos(GIRO), sg = Math.sin(GIRO);
  F.jeringa = g => {
    piso(g);
    g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 64; const d = g.createLinearGradient(0, 260, 0, 700); d.addColorStop(0, G(1)); d.addColorStop(1, G(.83)); g.strokeStyle = d; g.beginPath(); g.moveTo(236, 282); g.lineTo(62, 480); g.lineTo(236, 678); g.moveTo(764, 282); g.lineTo(938, 480); g.lineTo(764, 678); g.stroke();
    g.save(); g.translate(...EJE); g.rotate(GIRO); const caja = (x, y, w, h, r, f, b, a = 10) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.strokeStyle = '#000'; g.lineWidth = 30; g.stroke(); g.fillStyle = f; g.fill(); if (b) { g.strokeStyle = b; g.lineWidth = a; g.stroke(); } };
    caja(-16, -390, 32, 200, 4, G(.85)); caja(-66, -412, 132, 34, 10, G(1)); caja(-88, -208, 176, 30, 10, G(1)); caja(-58, -180, 116, 360, 16, G(.12), G(1), 12);
    g.fillStyle = ROJO(.9); g.fillRect(-46, -150, 92, 318); g.fillStyle = G(.9); for (let i = 0; i < 7; i++) g.fillRect(12, -120 + i * 42, i % 2 ? 24 : 36, 9);
    g.beginPath(); g.moveTo(-34, 186); g.lineTo(34, 186); g.lineTo(17, 232); g.lineTo(-17, 232); g.closePath(); g.fillStyle = G(.9); g.fill(); g.beginPath(); g.moveTo(-8, 232); g.lineTo(8, 232); g.lineTo(8, 408); g.lineTo(-8, 432); g.closePath(); g.fillStyle = G(1); g.fill(); g.restore();
    g.fillStyle = 'rgb(110,10,10)'; g.fillRect(366, 874, 52, 124);
  };
  F.jeringa.vivo = (q, s) => {
    q.l0 ??= q.l; q.ro ??= q.rojo; const c = Math.max(0, s - .8) % 5.2;
    if (q.Y > 872 && q.X > 355 && q.X < 430) { q.rojo = true; const v = (s * 1.25) % 1, y = 890 + v * 96, k = 1 + (q.Y - y) / 34; q.l = c > .5 && c < 4.2 && Math.hypot(q.X - 392, (q.Y - y) * (q.Y < y ? .62 : 1)) < 17 ? 1 : 0; return; }
    if (!q.ro) return; const a = q.X - EJE[0], b = q.Y - EJE[1], y = -a * sg + b * cg, nivel = c < 4.2 ? -150 + c / 4.2 * 270 : 120 - (c - 4.2) * 270; q.l = y < nivel - 14 ? .1 : y < nivel ? 1 : .72 + .2 * Math.sin(y * .05 - s * 5); q.rojo = y > nivel - 14;
  };
})();
