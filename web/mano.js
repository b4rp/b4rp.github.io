/* La mano de Spider-Man que acaricia a Zeus: dibujo propio, generado en código. Dedos hacia abajo, brazo desde arriba.
   Guante rojo con la telaraña que nace en la muñeca y baja por cada dedo, lanzarredes y puño de la sudadera de la portada. */
const MANO = (() => {
  const f = v => +v.toFixed(1), P = (x, y) => `${f(x)} ${f(y)}`;
  const TINTA = '#1a0608', HILO = '#3a070b';

  /* curva suave por varios puntos [x, y, radio] */
  function curva(p, n = 7) {
    const s = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n; s.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    }
    return s.push(p.at(-1)), s;
  }
  /* un dedo: silueta, hilo central, vueltas de telaraña hundidas hacia la muñeca y brillo */
  function dedo(clase, puntos, vueltas) {
    const s = curva(puntos), nor = s.map((_, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l, dx / l, dy / l]; });
    const lado = (i, k) => [s[i][0] + nor[i][0] * s[i][2] * k, s[i][1] + nor[i][1] * s[i][2] * k], z = s.length - 1, r = s[z][2], [, , tx, ty] = nor[z];
    const der = s.map((_, i) => lado(i, 1)), izq = s.map((_, i) => lado(i, -1)), [ax, ay] = der[z], [bx, by] = izq[z];
    const silueta = `M${der.map(p => P(...p)).join('L')}C${P(ax + tx * r * 1.35, ay + ty * r * 1.35)} ${P(bx + tx * r * 1.35, by + ty * r * 1.35)} ${P(bx, by)}L${izq.reverse().map(p => P(...p)).join('L')}Z`;
    let tela = `M${s.map(p => P(p[0], p[1])).join('L')}L${P(s[z][0] + tx * r * .6, s[z][1] + ty * r * .6)}`;
    for (const v of vueltas) { const i = Math.round(v * z), [x1, y1] = lado(i, 1), [x2, y2] = lado(i, -1), [cx, cy] = s[i], h = s[i][2] * .55, m = (a, b) => [(a[0] + b[0]) / 2 - nor[i][2] * h, (a[1] + b[1]) / 2 - nor[i][3] * h]; tela += `M${P(x1, y1)}Q${P(...m([x1, y1], [cx, cy]))} ${P(cx, cy)}Q${P(...m([cx, cy], [x2, y2]))} ${P(x2, y2)}`; }
    const brillo = `M${s.slice(3, -2).map((p, i) => P(p[0] + nor[i + 3][0] * p[2] * .55, p[1] + nor[i + 3][1] * p[2] * .55)).join('L')}`;
    return `<g class="dedo ${clase}" style="transform-origin:${puntos[0][0]}px ${puntos[0][1]}px"><path d="${silueta}" fill="url(#mg)" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/><path d="${brillo}" stroke="#ff7a74" stroke-width="1.8" opacity=".55"/><path d="${tela}" stroke="${HILO}" stroke-width=".95"/></g>`;
  }

  const DEDOS = [
    ['d5', [[39.5, 88, 6.6], [35.5, 101, 6.3], [34.5, 112, 5.7], [37, 121, 5]], [.2, .42, .64, .86]],
    ['d4', [[50, 93, 7.3], [47, 109, 7], [46.5, 123, 6.3], [49.5, 134, 5.5]], [.16, .34, .52, .7, .88]],
    ['d3', [[61.5, 95, 7.6], [60.5, 112, 7.3], [60.5, 127, 6.6], [63, 139, 5.7]], [.15, .32, .49, .66, .84]],
    ['d2', [[73, 92, 7.5], [74, 108, 7.2], [74, 121, 6.5], [76, 132, 5.6]], [.16, .34, .52, .7, .88]]
  ];
  const pulgar = dedo('d1', [[70, 68, 10], [84, 77, 8.8], [92.5, 90, 7.4], [93, 103, 6]], [.44, .6, .76, .9]);

  /* dorso: de la muñeca a los nudillos, con la telaraña que sale del lanzarredes */
  const DORSO = 'M45 60C41 68 34.500 76 32.500 86C32 92 36 97 43 97C46 101.500 52 103.500 57 102C62 105.500 68 104 71 100.500C76 101.500 80.500 98 81 92C82 84 83.500 76 80 69C78 65 76 62 75 60Z';
  const O = [60, 54], rayos = [[29, 84], [39.5, 90], [50, 95], [61.5, 97], [73, 94], [83, 82], [86, 70]];
  const enRayo = (i, k) => [O[0] + (rayos[i][0] - O[0]) * k, O[1] + (rayos[i][1] - O[1]) * k];
  let red = rayos.map(r => `M${P(...O)}L${P(...r)}`).join('');
  for (const k of [.36, .56, .76, .95]) for (let i = 0; i < rayos.length - 1; i++) { const a = enRayo(i, k), b = enRayo(i + 1, k), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; red += `M${P(...a)}Q${P(m[0] + (O[0] - m[0]) * .16, m[1] + (O[1] - m[1]) * .16)} ${P(...b)}`; }

  const svg = `<svg viewBox="0 0 120 150" fill="none" stroke-linecap="round" aria-hidden="true"><defs>
      <linearGradient id="mg" x1="0" x2="1"><stop offset="0" stop-color="#f43a3c"/><stop offset=".5" stop-color="#e31e24"/><stop offset="1" stop-color="#ae1118"/></linearGradient>
      <linearGradient id="mm" x1="0" x2="1"><stop offset="0" stop-color="#d5d9e0"/><stop offset=".45" stop-color="#8f95a1"/><stop offset="1" stop-color="#555a66"/></linearGradient>
      <linearGradient id="ms" x1="0" x2="1"><stop offset="0" stop-color="#3b3b44"/><stop offset="1" stop-color="#1f1f25"/></linearGradient>
      <linearGradient id="mv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#fff"/></linearGradient>
      <mask id="mf"><rect x="20" y="-6" width="80" height="60" fill="url(#mv)"/></mask><clipPath id="mc"><path d="${DORSO}"/></clipPath></defs>
    ${pulgar}${DEDOS.map(d => dedo(...d)).join('')}
    <path d="${DORSO}" fill="url(#mg)" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#mc)"><path d="M36 100Q60 88 84 99L84 108H34Z" fill="#e31e24"/><path d="${red}" stroke="${HILO}" stroke-width="1"/><path d="M80 62Q85 80 78 100" stroke="#7d0a10" stroke-width="7" opacity=".35"/><path d="M43 68Q36 78 36 88" stroke="#ff7a74" stroke-width="2.4" opacity=".6"/></g>
    <path d="M36.500 91.500q3-3 6-.4M46.500 96q3.500-3.200 7-.4M58 98q3.600-3.200 7.200-.4M69.500 95q3.400-3 6.800-.4" stroke="#ff8d86" stroke-width="1.5" opacity=".8"/>
    <g class="lanza"><path d="M43.500 52h33l-1 10.500q-15.500 3-31 0Z" fill="url(#mm)" stroke="${TINTA}" stroke-width="2.200" stroke-linejoin="round"/>
      <path d="M48.500 53.500v8M52 53.800v8.200M68 53.800v8.200M71.500 53.500v8" stroke="#3a3e48" stroke-width="1.300"/><path d="M55 51.500h10l1.500 5-2.500 9h-8l-2.500-9Z" fill="#2b2e36" stroke="${TINTA}" stroke-width="1.500" stroke-linejoin="round"/><path d="M58 65.500h4v3.500h-4Z" fill="#aeb4bf" stroke="${TINTA}" stroke-width="1.200"/><circle cx="60" cy="58" r="2" fill="#ff3b40"/></g>
    <g mask="url(#mf)"><path d="M39.500-4L40.500 40H79.500L80.500-4Z" fill="url(#ms)" stroke="#5d5d69" stroke-width="1.600"/><path d="M47 2Q50 18 46 34M73 0Q70 16 74 32M60 10Q62 22 59 34" stroke="#101014" stroke-width="1.600" opacity=".7"/></g>
    <path d="M39 38Q60 42.500 81 38L79 53.500Q60 58 41 53.500Z" fill="#26262c" stroke="#5d5d69" stroke-width="1.600" stroke-linejoin="round"/><path d="${[44.5, 49.5, 54.7, 60, 65.3, 70.5, 75.5].map(x => `M${x} ${f(41.6 - Math.abs(x - 60) * .06)}L${f(60 + (x - 60) * .93)} ${f(54 - Math.abs(x - 60) * .06)}`).join('')}" stroke="#131317" stroke-width="1.500"/></svg>`;
  return {svg};   /* se apoya en el punto (60, 116): lo usan los márgenes de #mano en estilo.css */
})();
