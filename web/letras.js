/* Fluidez: el ritmo de las animaciones y el dibujante de letras. Lo usan app.js, fondo.js e hilo.js. */

/* Cada animación tiene su turno. `minimo`: cada cuántos milisegundos dibuja como mucho. `parte`: qué parte del tiempo puede ocupar;
   si dibujar cuesta más, lo hace menos seguido. Todo avanza por tiempo y no por cuadro, así la velocidad es la misma en cualquier equipo. */
const RITMO = parte => {
  let ultimo = 0, coste = 0;
  return (t, minimo, dibuja) => {
    const pasa = t - ultimo; if (pasa < Math.max(minimo, Math.min(50, coste / parte)) - .8) return;
    ultimo = t; const a = performance.now(); dibuja(pasa); coste += (performance.now() - a - coste) * .1;
  };
};

/* Miles de letras por cuadro. Con tarjeta gráfica van todas en una sola orden (WebGL); sin ella, la figura se compone píxel a píxel
   en memoria: escribirlas o copiarlas como imágenes frenaba toda la página. Las dos formas dan el mismo dibujo.
   Cada letra se rasteriza una sola vez, en 16 posiciones de cuarto de píxel, para que la figura gire suave. */
const LETRAS = (() => {
  const MARGEN = 24;
  let gl, g, lienzo, W = 0, H = 0, w = 0, h = 0, clave = '', tintas = '', colores = [], n = 0;
  let datos, enteros, U;                                  /* con WebGL: posición, letra y color de cada punto */
  let letras = [], imagen, pix, BW = 0, BH = 0, sucio, x0, y0, x1, y1;   /* sin WebGL */

  const PUNTO = `#version 300 es
    in vec3 p; in vec4 tinta; uniform vec2 lienzo, celda; uniform float lado; out vec4 c; flat out vec2 esquina;
    void main() { float f = floor(p.z / 16.); esquina = vec2(p.z - f * 16., f) * celda; c = tinta; gl_PointSize = lado; gl_Position = vec4((p.xy + lado / 2.) / lienzo * vec2(2, -2) + vec2(-1, 1), 0, 1); }`;
  const COLOR = `#version 300 es
    precision highp float; in vec4 c; flat in vec2 esquina; uniform vec2 celda; uniform float lado; uniform sampler2D hoja; out vec4 sale;
    void main() { vec2 q = floor(gl_PointCoord * lado); if (q.x >= celda.x || q.y >= celda.y) discard; float a = texelFetch(hoja, ivec2(esquina + q), 0).r * c.a; if (a <= 0.) discard; sale = vec4(c.rgb * a, a); }`;

  /* si no hay tarjeta gráfica, el navegador lo dice y no se usa: hacerlo por software sería más lento */
  function encender() {
    const c = document.createElement('canvas'), k = c.getContext('webgl2', {antialias: false, depth: false, failIfMajorPerformanceCaveat: true}); if (!k) return null;
    const p = k.createProgram(); for (const [tipo, txt] of [[k.VERTEX_SHADER, PUNTO], [k.FRAGMENT_SHADER, COLOR]]) { const s = k.createShader(tipo); k.shaderSource(s, txt); k.compileShader(s); k.attachShader(p, s); }
    k.linkProgram(p); if (!k.getProgramParameter(p, k.LINK_STATUS)) return null; k.useProgram(p);
    U = Object.fromEntries(['lienzo', 'celda', 'lado'].map(u => [u, k.getUniformLocation(p, u)]));
    k.bindBuffer(k.ARRAY_BUFFER, k.createBuffer()); const a = k.getAttribLocation(p, 'p'), b = k.getAttribLocation(p, 'tinta');
    k.enableVertexAttribArray(a); k.vertexAttribPointer(a, 3, k.FLOAT, false, 16, 0); k.enableVertexAttribArray(b); k.vertexAttribPointer(b, 4, k.UNSIGNED_BYTE, true, 16, 12);
    k.bindTexture(k.TEXTURE_2D, k.createTexture()); for (const q of [k.TEXTURE_MIN_FILTER, k.TEXTURE_MAG_FILTER]) k.texParameteri(k.TEXTURE_2D, q, k.NEAREST); k.pixelStorei(k.UNPACK_ALIGNMENT, 1);
    k.enable(k.BLEND); k.blendEquation(k.MAX);   /* donde se cruzan dos letras queda la más marcada */
    /* si la tarjeta se reinicia, se sigue sin ella */
    c.addEventListener('webglcontextlost', () => { gl = null; clave = ''; if (!c.isConnected) return; const nuevo = document.createElement('canvas'); for (const {name, value} of c.attributes) nuevo.setAttribute(name, value); c.replaceWith(nuevo); dispatchEvent(new Event('retrato')); });
    lienzo = c; datos = new Float32Array(4 * 4096); enteros = new Uint32Array(datos.buffer); return k;
  }
  /* prepara el lienzo de la página. Con WebGL es siempre el mismo, que se muda: encender uno por página costaría un tirón */
  function montar(hueco) {
    if (gl === undefined) gl = encender(); W = H = 0;
    if (!gl) { g = hueco.getContext('2d'); return hueco; }
    for (const a of [...lienzo.attributes]) lienzo.removeAttribute(a.name); for (const {name, value} of hueco.attributes) lienzo.setAttribute(name, value);
    if (hueco !== lienzo) hueco.replaceWith(lienzo); return lienzo;
  }
  function medir(c) {
    W = c.width = c.clientWidth; H = c.height = c.clientHeight;
    if (gl) { gl.viewport(0, 0, W, H); gl.uniform2f(U.lienzo, W, H); return; }
    clave = ''; BW = W + MARGEN * 2; BH = H + MARGEN * 2; imagen = g.createImageData(BW, BH); pix = new Uint32Array(imagen.data.buffer); sucio = null;
  }
  /* juegos: [[letras, tamaño, negrita]]; tema: sus dos colores */
  function moldear(juegos, tema) {
    if (tintas !== tema.join()) { tintas = tema.join(); const k = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); colores = tema.map(c => { k.clearRect(0, 0, 1, 1); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const [r, v, b] = k.getImageData(0, 0, 1, 1).data; return b << 16 | v << 8 | r; }); }
    const nueva = juegos.join(); if (nueva === clave) return; clave = nueva;
    const alto = Math.max(...juegos.map(j => j[1])), filas = juegos.reduce((s, j) => s + j[0].length, 0); w = Math.ceil(alto * .62) + 6; h = Math.ceil(alto * 1.6) + 5;
    const m = document.createElement('canvas'); m.width = w * 16; m.height = h * filas; const k = m.getContext('2d', {willReadFrequently: true}); k.textBaseline = 'top'; let f = 0;
    for (const [lista, cuerpo, negrita] of juegos) { k.font = `${negrita ? 700 : 400} ${cuerpo}px 'Space Mono', monospace`; for (const l of lista) { for (let q = 0; q < 16; q++) k.fillText(l, q * w + 2 + (q >> 2) / 4, f * h + 2 + (q & 3) / 4); f++; } }
    const d = k.getImageData(0, 0, m.width, m.height).data, hoja = new Uint8Array(m.width * m.height); for (let i = 0; i < hoja.length; i++) hoja[i] = d[i * 4 + 3] > 10 ? d[i * 4 + 3] : 0;
    if (gl) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.width, m.height, 0, gl.RED, gl.UNSIGNED_BYTE, hoja); gl.uniform2f(U.celda, w, h); gl.uniform1f(U.lado, Math.max(w, h)); return; }
    letras = []; for (let i = 0; i < filas * 16; i++) { const o = [], a = [], ex = i % 16 * w, ey = (i >> 4) * h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = hoja[(ey + y) * m.width + ex + x]; if (v) { o.push((y - 2) * BW + x - 2); a.push(v); } } letras.push({o: Int32Array.from(o), a: Uint8Array.from(a)}); }
  }
  function empezar() {
    n = 0; if (gl) return;
    if (sucio) for (let f = sucio[1]; f < sucio[3]; f++) pix.fill(0, f * BW + sucio[0], f * BW + sucio[2]);
    x0 = BW; y0 = BH; x1 = y1 = 0;
  }
  /* i: qué letra, contando los juegos seguidos. tinta: 0 o 1, los colores del tema; más de 1, un color propio */
  function letra(i, tinta, alfa, X, Y) {
    const c = tinta < 2 ? colores[tinta] : tinta;
    if (gl) {
      const cx = Math.floor(X), cy = Math.floor(Y); if (cx < -MARGEN || cy < -MARGEN || !(cx < W && cy < H)) return;
      if (n * 4 === datos.length) { const mas = new Float32Array(datos.length * 2); mas.set(datos); datos = mas; enteros = new Uint32Array(datos.buffer); }
      const k = n++ * 4; datos[k] = cx - 2; datos[k + 1] = cy - 2; datos[k + 2] = i * 16 + ((X - cx) * 4 | 0) * 4 + ((Y - cy) * 4 | 0); enteros[k + 3] = (alfa * 255 << 24 | c) >>> 0; return;
    }
    X += MARGEN; Y += MARGEN; if (!(X >= 4 && Y >= 4 && X < BW - w - 2 && Y < BH - h - 2)) return;
    const cx = X | 0, cy = Y | 0, {o, a} = letras[i * 16 + ((X - cx) * 4 | 0) * 4 + ((Y - cy) * 4 | 0)], b = cy * BW + cx;
    for (let j = 0; j < o.length; j++) { const k = b + o[j], v = a[j] * alfa | 0; if (v > pix[k] >>> 24) pix[k] = v << 24 | c; }
    if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
  }
  function terminar() {
    if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (n) { gl.bufferData(gl.ARRAY_BUFFER, datos.subarray(0, n * 4), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, n); } return; }
    g.clearRect(0, 0, W, H); if (!x1) { sucio = null; return; }
    sucio = [Math.max(0, x0 - 3), Math.max(0, y0 - 3), Math.min(BW, x1 + w), Math.min(BH, y1 + h)]; g.putImageData(imagen, -MARGEN, -MARGEN, sucio[0], sucio[1], sucio[2] - sucio[0], sucio[3] - sucio[1]);
  }
  return {montar, medir, moldear, empezar, letra, terminar, olvidar: () => { clave = ''; }, get grafica() { return !!gl; }};
})();
