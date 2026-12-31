/* La escena de cada writeup de BitBastion. Las máquinas la sacan de su avatar; las categorías no tienen ilustración, así que se dibujan aquí
   y codigo.js las pinta en letras igual que a las máquinas (LAMINAS). Cada una con su color, y con lo suyo alrededor del centro, donde va el escudo.
   g: lienzo de W × H. (X, Y): el centro de la escena. azar(): siempre la misma serie, para que la portada no cambie de una visita a otra.
   libre: el escudo no va en el centro, así que ahí también se dibuja.
   En letras quedan 100 columnas × 35 filas: los trazos de menos de 12 px se pierden. */
const ESCENAS = (() => {
  const TAU = Math.PI * 2, linea = (g, color, ancho, ...p) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const forma = (g, color, ...p) => { g.fillStyle = color; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const luz = (g, W, H, x, y, r, color) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, color); d.addColorStop(1, 'transparent'); g.fillStyle = d; g.fillRect(0, 0, W, H); };
  const E = {
    /* Web: un pasillo de servidores encendidos */
    web(g, W, H, X, Y, azar) {
      g.fillStyle = '#020b16'; g.fillRect(0, 0, W, H); const A = 660, B = 350, en = (s, z, v) => [X + s * A / z, Y + v * B / z], N = 9, z0 = .82;
      for (let i = 0; i < 7; i++) linea(g, '#0b3a5e', 9, [X, Y], [X + (i - 3) * 330, Y + 700]);
      for (const s of [-1, 1]) for (let i = N; i >= 0; i--) {
        const a = z0 + i * .42, b = a + .36, k = Math.min(1, 1.25 / a); forma(g, `rgb(${10 * k | 0},${74 * k | 0},${128 * k | 0})`, en(s, a, -1), en(s, b, -1), en(s, b, 1), en(s, a, 1)); linea(g, `rgba(80,190,255,${.55 * k})`, 12 * k, en(s, a, -1), en(s, a, 1));
        for (let f = 0; f < 11; f++) for (let c = 0; c < 4; c++) {
          const r = azar(); if (r < .16) continue; const v = -.86 + f * .165, p = a + .05 + c * .075, q = p + .055, color = r > .95 ? '#ff4a50' : r > .82 ? '#7dffc8' : r > .55 ? '#43c8ff' : '#2784d0'; forma(g, color, en(s, p, v), en(s, q, v), en(s, q, v + .085), en(s, p, v + .085));
        }
      }
      luz(g, W, H, X, Y, 260, '#9fe6ff');
    },
    /* OSINT: una ciudad de noche, vista desde arriba, con los sitios marcados */
    osint(g, W, H, X, Y, azar) {
      g.fillStyle = '#150b03'; g.fillRect(0, 0, W, H); const P = 96, Q = 90;
      for (let i = -8; i < 8; i++) for (let j = -5; j < 5; j++) {   /* manzanas, con sus ventanas encendidas */
        const x = X + i * P + 12, y = Y + j * Q + 18, n = azar(); g.fillStyle = `rgb(${70 + n * 60 | 0},${34 + n * 30 | 0},8)`; g.fillRect(x, y, P - 24, Q - 36);
        for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) if (azar() > .66) { g.fillStyle = azar() > .5 ? '#ffd98a' : '#ff9d3c'; g.fillRect(x + a * 12, y + b * 18, 12, 18); }
      }
      for (let i = -8; i <= 8; i++) if (i % 3 === 0) { g.fillStyle = '#ffb04a'; g.fillRect(X + i * P - 12, 0, 24, H); } for (let j = -5; j <= 5; j++) if (j % 2) { g.fillStyle = '#e58a2c'; g.fillRect(0, Y + j * Q - 9, W, 18); }
      const rio = () => { g.beginPath(); g.moveTo(X - 720, Y + 60); g.bezierCurveTo(X - 420, Y - 60, X - 330, Y + 330, X, Y + 250); g.bezierCurveTo(X + 330, Y + 170, X + 420, Y + 60, X + 720, Y + 190); g.stroke(); }; g.strokeStyle = '#2b8fd0'; g.lineWidth = 104; rio(); g.strokeStyle = '#06243c'; g.lineWidth = 72; rio();
      for (const [x, y, r] of [[X + 420, Y - 120, 1.1], [X - 420, Y - 150, .85]]) { g.fillStyle = '#150b03'; g.beginPath(); g.arc(x, y, 112 * r, 0, TAU); g.fill(); g.strokeStyle = '#ff3b40'; g.lineWidth = 18; g.beginPath(); g.arc(x, y, 98 * r, 0, TAU); g.stroke(); g.fillStyle = '#ff5a5e'; g.beginPath(); g.arc(x, y - 20 * r, 42 * r, 0, TAU); g.fill(); forma(g, '#ff5a5e', [x - 38 * r, y - 4 * r], [x + 38 * r, y - 4 * r], [x, y + 64 * r]); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 20 * r, 17 * r, 0, TAU); g.fill(); }
    },
    /* Reversing: el chip y sus pistas, que llegan hasta el borde */
    reversing(g, W, H, X, Y, azar, libre) {
      g.fillStyle = '#021006'; g.fillRect(0, 0, W, H); const C = libre ? 84 : 176, P = libre ? 18 : 38, colores = ['#1fd15c', '#8dff5a', '#12843a', '#1fd15c', '#e8d44a'];
      g.lineJoin = 'round'; for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = -4; i <= 4; i++) {
        const lado = i * P, tuerce = Math.sign(i) * (Math.abs(i) * 26 + azar() * 30), va = C + 34 + (4 - Math.abs(i)) * 34, lejos = va + Math.abs(tuerce), fin = ux ? 330 + azar() * 420 : 420, p = (a, b) => [X + ux * a + uy * b, Y + uy * a + ux * b], c = colores[azar() * colores.length | 0];
        linea(g, c, 13, p(C, lado), p(va, lado), p(lejos, lado + tuerce), p(Math.max(fin, lejos + 20), lado + tuerce)); const [x, y] = p(Math.max(fin, lejos + 20), lado + tuerce); g.fillStyle = c; g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill(); g.fillStyle = '#021006'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
      }
      for (let i = 0; i < 9; i++) { const x = X + (i % 2 ? 1 : -1) * (300 + azar() * 330), y = Y - 290 + azar() * 580, w = 44 + azar() * 70, h = 34 + azar() * 40; g.fillStyle = '#0c4a22'; g.fillRect(x - w / 2, y - h / 2, w, h); g.strokeStyle = '#8dff5a'; g.lineWidth = 9; g.strokeRect(x - w / 2, y - h / 2, w, h); }
      g.fillStyle = '#062b13'; g.fillRect(X - C, Y - C, C * 2, C * 2); g.strokeStyle = '#8dff5a'; g.lineWidth = 15; g.strokeRect(X - C, Y - C, C * 2, C * 2); if (libre) { g.fillStyle = '#d8ff9a'; g.fillRect(X - 34, Y - 34, 68, 68); }
    },
    /* Crypto: los anillos de un disco de cifrado, enormes, con sus casillas */
    crypto(g, W, H, X, Y, azar, libre) {
      g.fillStyle = '#0c0902'; g.fillRect(0, 0, W, H); let k = 0;
      for (let r = libre ? 44 : 200; r < 800; r += 78, k++) {
        const acero = k % 2, n = Math.round(r * TAU / (acero ? 60 : 118)), giro = azar() * TAU, tono = l => acero ? `rgb(${150 * l | 0},${178 * l | 0},${215 * l | 0})` : `rgb(${255 * l | 0},${186 * l | 0},${44 * l | 0})`; g.lineWidth = acero ? 32 : 50;
        g.strokeStyle = tono(.3); g.beginPath(); g.arc(X, Y, r, 0, TAU); g.stroke();
        for (let i = 0; i < n; i++) { g.strokeStyle = tono(azar() > .8 ? 1 : .5 + .3 * azar()); g.beginPath(); g.arc(X, Y, r, giro + i / n * TAU, giro + (i + .74) / n * TAU); g.stroke(); }
      }
    },
    /* Forense: una huella bajo luz ultravioleta */
    forense(g, W, H, X, Y, azar) {
      g.fillStyle = '#120826'; g.fillRect(0, 0, W, H); const d = g.createLinearGradient(X - 600, 0, X + 600, 0); d.addColorStop(0, '#6f9bff'); d.addColorStop(.3, '#a78bff'); d.addColorStop(.7, '#e79bff'); d.addColorStop(1, '#8fdcff'); g.strokeStyle = d; g.lineCap = 'round';
      const f1 = azar() * 6, f2 = azar() * 6;
      for (let r = 46, k = 0; r < 860; r += 52, k++) {
        const punto = a => { const o = 1 + .07 * Math.sin(a * 2 + f1 + r * .006) + .05 * Math.sin(a * 3 + f2 - r * .009); return [X + Math.cos(a) * r * o * .98, Y + 34 + Math.sin(a) * r * o * (Math.sin(a) < 0 ? 1.02 : 1.3)]; };
        g.lineWidth = 27; let a = azar() * TAU; const fin = a + TAU;
        while (a < fin - .06) { const largo = Math.min(fin - a, .5 + azar() * 2.2); g.globalAlpha = .7 + azar() * .3; g.beginPath(); for (let t = 0; t <= 1.001; t += .04) g.lineTo(...punto(a + largo * t)); g.stroke(); a += largo + 42 / r; }
      }
      g.globalAlpha = 1; g.lineCap = 'butt';
    },
    /* Stego: el espectrograma de un audio que esconde algo */
    stego(g, W, H, X, Y, azar) {
      const tono = v => { const c = [[8, 2, 20], [84, 16, 112], [190, 40, 118], [250, 110, 70], [255, 214, 120], [255, 252, 220]], i = Math.min(4.999, Math.max(0, v) * 5), a = c[i | 0], b = c[(i | 0) + 1], t = i % 1; return `rgb(${a.map((n, j) => n + (b[j] - n) * t | 0)})`; }, f = Array.from({length: 6}, () => azar() * 6);
      for (let x = 0; x < W; x += 12) { const u = (x - X) / 100, golpe = Math.max(0, Math.sin(u * 1.9 + f[0])) ** 2 * .6 + Math.max(0, Math.sin(u * 4.3 + f[1])) ** 4 * .5, melodia = .3 + .13 * Math.sin(u * .9 + f[2]) + .05 * Math.sin(u * 3.1 + f[3]);
        for (let y = 0; y < H; y += 18) { const h = 1 - y / H; let v = .1 + .55 * golpe * Math.exp(-h * 1.7) + azar() * .14; for (let n = 1; n < 5; n++) v += Math.exp(-(((h - melodia * n * .62) / .034) ** 2)) * (.95 - n * .13); g.fillStyle = tono(v); g.fillRect(x, y, 12, 18); } }
    },
    /* Misc: un código QR gigante */
    misc(g, W, H, X, Y, azar) {
      const M = 36, alto = Math.floor(H / M), x0 = X - 16.5 * M, y0 = (H - alto * M) / 2, cuadro = (c, f, n, color) => { g.fillStyle = color; g.fillRect(x0 + c * M, y0 + f * M, n * M, n * M); }; g.fillStyle = '#07080a'; g.fillRect(0, 0, W, H);
      const izq = Math.ceil(-x0 / M), der = Math.floor((W - x0) / M); for (let f = 0; f < alto; f++) for (let c = izq; c < der; c++) { const r = azar(); if (r > .5) cuadro(c, f, 1, r > .955 ? '#ff5a5e' : r > .8 ? '#ffffff' : '#a9b6c6'); }
      const ojos = alto > 14 ? [[1, 1], [1, alto - 8], [25, 1]] : [[25, 1]]; for (const [c, f] of ojos) { cuadro(c - 1, f - 1, 9, '#07080a'); cuadro(c, f, 7, '#ffffff'); cuadro(c + 1, f + 1, 5, '#07080a'); cuadro(c + 2, f + 2, 3, '#ff3b40'); }
    }
  };
  /* un writeup sin escena propia usa una de estas, siempre la misma para él */
  const nombres = Object.keys(E), semilla = id => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return {
    nombres,
    /* ancha: la tira que va dentro del writeup; ahí el escudo está a la izquierda y la escena se centra a la derecha */
    dibujar(id, W, H, ancha) {
      let s = semilla(id) % 2147483646 + 1; const azar = () => (s = s * 16807 % 2147483647) / 2147483647, c = document.createElement('canvas'); c.width = W; c.height = H; for (let i = 0; i < 4; i++) azar();
      (E[id] || E[nombres[semilla(id) % nombres.length]])(c.getContext('2d', {willReadFrequently: true}), W, H, ancha ? W * .8 : W / 2, H / 2, azar, ancha); return c;
    }
  };
})();
