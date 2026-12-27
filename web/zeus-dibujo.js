/* Dibujo de Zeus: vector propio, generado en código a partir de sus fotos. Mira a la derecha, suelo en y=176. */
const ZEUS = (() => {
  /* azar repetible: el pelo sale igual en cada carga */
  let semilla = 11;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const f1 = v => +v.toFixed(1);

  const circ = (x, y, r, extra) => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
  /* miembro o tronco: fila de círculos que va de un radio a otro, sin escalones */
  const tramo = (x1, y1, r1, x2, y2, r2) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
    return Array.from({length: n + 1}, (_, i) => [f1(x1 + (x2 - x1) * i / n), f1(y1 + (y2 - y1) * i / n), f1(r1 + (r2 - r1) * i / n)]);
  };
  /* pelaje: una sola silueta con borde rizado, sombra por altura y rizos sueltos */
  function pelo(formas, {tono = 'zg', borde = '#c4b197', rizos = 70, bulto = 3} = {}) {
    const fuera = [];
    formas.forEach(([x, y, r]) => {
      const n = Math.max(6, Math.round(r * 6.283 / (bulto * 1.7)));
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + azar() * .3, px = x + Math.cos(a) * r * .97, py = y + Math.sin(a) * r * .97;
        if (formas.some(([u, v, s]) => (px - u) ** 2 + (py - v) ** 2 < (s - 1.2) ** 2)) continue;
        if (fuera.some(([u, v]) => (px - u) ** 2 + (py - v) ** 2 < (bulto * 1.2) ** 2)) continue;
        fuera.push([f1(px), f1(py), f1(bulto * (.8 + azar() * .35))]);
      }
    });
    const todo = formas.concat(fuera);
    let claros = '', oscuros = '';
    formas.forEach(([x, y, r]) => {
      const n = Math.round(r * r / rizos);
      for (let i = 0; i < n; i++) {
        const a = azar() * 6.283, d = Math.sqrt(azar()) * r * .8, q = 1.5 + azar(), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        const trazo = `M${f1(px - q)} ${f1(py)}a${f1(q)} ${f1(q)} 0 0 1 ${f1(q * 2)} 0q0 ${f1(q * .9)} ${f1(-q * .9)} ${f1(q * .8)}`;
        if (py > y) oscuros += trazo; else claros += trazo;
      }
    });
    return todo.map(c => circ(...c, `fill="url(#${tono})" stroke="${borde}" stroke-width="1.8"`)).join('') +
      todo.map(c => circ(...c, `fill="url(#${tono})"`)).join('') +
      `<path d="${claros}" fill="none" stroke="#e3d6c1" stroke-width=".9" stroke-linecap="round"/>` +
      `<path d="${oscuros}" fill="none" stroke="#c6b296" stroke-width=".9" stroke-linecap="round" opacity=".65"/>`;
  }
  const grupo = (clase, x, y, dentro) => `<g class="${clase}" style="transform-origin:${x}px ${y}px">${dentro}</g>`;

  /* mechón de seda: nace ancho, se afina hasta la punta y no lleva contorno; devuelve solo el trazado */
  const seda = (x, y, c1x, c1y, c2x, c2y, tx, ty, w) => {
    const l = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / l * w, ny = (tx - x) / l * w;
    return `M${f1(x + nx)} ${f1(y + ny)}C${f1(c1x + nx)} ${f1(c1y + ny)} ${f1(c2x + nx * .6)} ${f1(c2y + ny * .6)} ${f1(tx)} ${f1(ty)}C${f1(c2x - nx * .6)} ${f1(c2y - ny * .6)} ${f1(c1x - nx)} ${f1(c1y - ny)} ${f1(x - nx)} ${f1(y - ny)}Z`;
  };
  const pintar = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
  const rayar = (d, color, ancho, opacidad = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" opacity="${opacidad}"/>`;

  /* oreja larga, sedosa y ondulada; d = -1 izquierda, 1 derecha */
  function oreja(ax, ay, d) {
    ax += 5 * d; ay -= 2;
    const X = u => f1(ax + u * d), Y = v => f1(ay + v);
    /* base mullida */
    let s = `<path d="M${X(-4)} ${Y(-3)}C${X(9)} ${Y(-10)} ${X(21)} ${Y(5)} ${X(21)} ${Y(22)}C${X(22)} ${Y(34)} ${X(28)} ${Y(42)} ${X(21)} ${Y(50)}Q${X(12)} ${Y(56)} ${X(4)} ${Y(48)}C${X(-2)} ${Y(38)} ${X(4)} ${Y(28)} ${X(0)} ${Y(18)}C${X(-5)} ${Y(9)} ${X(-9)} ${Y(1)} ${X(-4)} ${Y(-3)}Z" fill="#e4d4ba" stroke="#c9b698" stroke-width=".8"/>`;
    /* capas de mechones, de las puntas hacia la raíz y cada vez más claras */
    [{v: 28, n: 11, largo: 28, color: '#ddcbae'}, {v: 19, n: 11, largo: 27, color: '#eadcc4'}, {v: 10, n: 10, largo: 25, color: '#f5ecdb'}, {v: 1, n: 10, largo: 22, color: '#fdf8ee'}]
      .forEach((capa, k) => {
        let mechas = '', sombras = '', brillos = '';
        for (let i = 0; i < capa.n; i++) {
          const t = i / (capa.n - 1), u = -3 + t * 22 + (azar() - .5) * 2, v = capa.v + Math.sin(t * 3.14) * -3 + azar() * 4;
          const L = capa.largo * (.8 + azar() * .4), onda = 5 + azar() * 2.5, abre = (t - .35) * 9;
          const x0 = ax + u * d, y0 = ay + v, x1 = ax + (u + onda) * d, y1 = y0 + L * .32, x2 = ax + (u + abre - onda) * d, y2 = y0 + L * .68,
            x3 = ax + (u + abre + 1) * d, y3 = y0 + L;
          mechas += seda(x0, y0, x1, y1, x2, y2, x3, y3, 2.6);
          const linea = o => `M${f1(x0 + o)} ${f1(y0 + 2)}C${f1(x1 + o)} ${f1(y1)} ${f1(x2 + o)} ${f1(y2)} ${f1(x3)} ${f1(y3 - 1)}`;
          sombras += linea(1.3 * d); if (i % 2) brillos += linea(-.8 * d);
        }
        s += pintar(mechas, capa.color) + rayar(sombras, '#b39a75', .65, .75) + rayar(brillos, '#fffefb', .55, .65);
      });
    /* pelitos sueltos que se escapan por fuera */
    let sueltos = '';
    for (let i = 0; i < 14; i++) {
      const v = 8 + i * 3.6, u = i % 3 ? 17 + azar() * 6 : -1 + azar() * 5, sale = (i % 3 ? 1 : -1) * (3 + azar() * 5);
      sueltos += `M${X(u - sale * .5)} ${Y(v)}q${f1(sale * d)} ${f1(3 + azar() * 4)} ${f1((sale * .4) * d)} ${f1(9 + azar() * 6)}`;
    }
    s += rayar(sueltos, '#f6eedf', .5, .7);
    /* copete que la une con la cabeza */
    [[-3, 0], [1, -3], [6, -3], [11, 0], [14, 4], [0, 3], [6, 2], [10, 5]].forEach(([u, v]) => {
      s += circ(X(u), Y(v), 3.7, 'fill="#fdf9f0"') + rayar(`M${X(u - 2)} ${Y(v + 1)}q${2 * d} -3 ${4 * d} 0`, '#dccdb2', .7);
    });
    return s;
  }

  /* cola: tallo rizado y un penacho de seda que sube, se abre y cae como una pluma.
     [px, py] = punta del tallo; a0..a1 = abanico en grados (180 atrás, 270 arriba) */
  function cola(tallo, [px, py], a0, a1, largo, caida, atras) {
    const piso = v => Math.min(v, 176);
    let s = '';
    [{n: 34, l: 1, w: 2.4, color: '#e2d3b9'}, {n: 34, l: .9, w: 2.2, color: '#f1e7d5'}, {n: 30, l: .76, w: 2, color: '#fbf5e9'}, {n: 22, l: .56, w: 1.8, color: '#fffdf8'}]
      .forEach((capa, k) => {
        let mechas = '', vetas = '';
        for (let i = 0; i < capa.n; i++) {
          const t = (i + azar()) / capa.n, a = (a0 + (a1 - a0) * t) * Math.PI / 180;
          const L = largo * capa.l * (.75 + azar() * .45), dx = Math.cos(a), dy = Math.sin(a);
          const x0 = px + (azar() - .5) * 6, y0 = piso(py + (azar() - .5) * 6), vaiven = (azar() - .5) * 6;
          const x1 = x0 + dx * L * .55 + vaiven, y1 = piso(y0 + dy * L * .7),
            x2 = x0 + dx * L * .95 - atras * L * .25, y2 = piso(y0 + dy * L * .9 + caida * L * .15),
            x3 = x0 + dx * L * .9 - atras * L * .45 - vaiven, y3 = piso(y0 + dy * L * .6 + caida * L * (.5 + azar() * .3));
          mechas += seda(x0, y0, x1, y1, x2, y2, x3, y3, capa.w);
          if (i % 2) vetas += `M${f1(x0)} ${f1(y0)}C${f1(x1)} ${f1(y1)} ${f1(x2)} ${f1(y2)} ${f1(x3)} ${f1(y3)}`;
        }
        s += pintar(mechas, capa.color) + rayar(vetas, k < 2 ? '#c4ae8c' : '#ffffff', .5, k < 2 ? .6 : .9);
      });
    /* el penacho va en su propio grupo: se mueve un poco después que el tallo */
    return pelo(tallo, {rizos: 40, bulto: 2.6}) + grupo('pluma', px, py, s +
      pelo([[px, py, 6], [px - 3, py + 2, 5]], {borde: '#e2d5bd', rizos: 18, bulto: 2.4}));
  }

  const zanahoria = `<path d="M9 2C20 -3 38 2 46 9c2 2 0 4-3 4C32 17 17 18 9 13 5 10 5 5 9 2Z" fill="#f5821f" stroke="#c25f0c" stroke-width="1.5"/>
    <path d="M18 2v4M26 1v5M34 4v4M22 15v-4M31 14v-4" stroke="#ffa54d" stroke-width="2" stroke-linecap="round"/>
    <path d="M9 3C4 0-2 2-1 5q4 0 3 3-4 3-1 6 5 1 9-2Z" fill="#8fc13e" stroke="#5f8a22" stroke-width="1.2"/>`;

  /* ---------- el traje de Spider-Man ----------
     La misma silueta del cuerpo, lisa: rojo con telaraña, flancos y mangas azules y botas rojas. Cara, orejas, cola y dedos quedan a la vista. */
  let recortes = 0;
  const tela = (formas, tono) => { const borde = tono[0] === 'r' ? '#4a060c' : '#0c1f4d'; return formas.map(c => circ(...c, `fill="url(#${tono})" stroke="${borde}" stroke-width="2"`)).join('') + formas.map(c => circ(...c, `fill="url(#${tono})"`)).join(''); };
  const dentroDe = (formas, dibujo) => { const id = 'z-tela' + ++recortes; return `<clipPath id="${id}">${formas.map(c => circ(...c, '')).join('')}</clipPath><g clip-path="url(#${id})">${dibujo}</g>`; };
  /* telaraña: radios desde un centro y anillos que cuelgan entre ellos */
  const hilos = (x, y, largo, radios, anillo, giro = 0) => {
    const P = (i, r) => { const a = giro + i / radios * 6.2832; return [f1(x + Math.cos(a) * r), f1(y + Math.sin(a) * r)]; }; let d = '';
    for (let i = 0; i < radios; i++) { d += `M${x} ${y}L${P(i, largo).join(' ')}`; for (let r = anillo; r < largo; r += anillo * (1 + r / largo * .5)) d += `M${P(i, r).join(' ')}Q${P(i + .5, r * .84).join(' ')} ${P(i + 1, r).join(' ')}`; }
    return rayar(d, '#3d0409', .8, .8);
  };
  /* la araña del pecho */
  const emblema = (x, y, k, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${k})"><path d="M-1.5-3L-7-7.5L-7.5-14M-2-1L-9.5-3L-12-9.5M-2 1.5L-9 3.5L-11.5 11M-1.5 3.5L-6 8.5L-6 16M1.5-3L7-7.5L7.5-14M2-1L9.5-3L12-9.5M2 1.5L9 3.5L11.5 11M1.5 3.5L6 8.5L6 16" fill="none" stroke="#0d0d12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="0" cy="-3.6" rx="2.9" ry="3" fill="#0d0d12"/><ellipse cx="0" cy="4" rx="3.6" ry="6.2" fill="#0d0d12"/></g>`;
  const luz = (d, w = 3) => rayar(d, '#fff', w, .2);
  /* puño: el borde de la manga sobre el pelo de la pata */
  const puno = (x, y, r, lejos) => `<path d="M${f1(x - r)} ${y}Q${x} ${y + 3.4} ${f1(x + r)} ${y}" fill="none" stroke="${lejos ? '#4d070d' : '#6d0a12'}" stroke-width="2.6" stroke-linecap="round"/>`;

  /* pata con dos articulaciones: cadera (o codo) y rodilla. La tapa redonda esconde la unión con el cuerpo. */
  function pata(clase, [cx, cy, r1], [kx, ky, r2], [ax, ay, r3], tono) {
    const lejos = tono === 'zl', op = {tono, rizos: 55, bulto: 2.7, borde: lejos ? '#b9a488' : '#c4b197'}, azul = lejos ? 'al' : 'az', rojo = lejos ? 'rl' : 'ro';
    const bota = tramo(kx, ky, r2, ax, ay - 1, r3 + .4);
    const abajo = pelo([[ax + 1, ay + 4, 7.5], [ax + 7, ay + 5, 6], [ax - 4, ay + 5, 6]], op) +
      `<path d="M${ax + 4} ${ay + 10}v-4M${ax + 9} ${ay + 9}v-3" stroke="#bda88b" stroke-width="1" stroke-linecap="round"/>` +
      tela(bota, rojo) + dentroDe(bota, hilos(kx + 1, ky - 4, 34, 12, 5, .2)) + puno(ax, ay + 3, r3 - .6, lejos);
    const muslo = tramo(cx, cy, r1, kx, ky, r2);
    return grupo('pata ' + clase, cx, cy, grupo('rodilla', kx, ky, abajo) + tela(muslo, azul) + (lejos ? '' : luz(`M${cx - r1 * .5} ${cy - r1 * .3}Q${cx - r1 * .4} ${cy + 8} ${kx - r2 * .4} ${ky}`, 2)) +
      (lejos ? '' : circ(cx, cy, r1 - .5, `fill="url(#${azul})"`)));
  }

  const colaAlta = grupo('cola', 54, 100, cola(tramo(56, 100, 8, 47, 72, 5.5), [46, 70], 188, 318, 40, .75, .5));
  const colaSuelo = grupo('cola', 66, 160, cola(tramo(66, 160, 8, 50, 164, 6), [48, 164], 158, 214, 40, .1, .1));

  /* tronco: rojo con telaraña, el flanco azul por debajo de `costado`, la araña y un brillo en el lomo */
  const traje = (formas, costado, [x, y], arana, lomo) => tela(formas, 'ro') + dentroDe(formas, hilos(x, y, 96, 22, 7) + `<path d="${costado}" fill="url(#az)" stroke="#0c1f4d" stroke-width="1.6"/>` + luz(lomo)) + arana;

  const DE_PIE = `<g class="depie">
    ${pata('p1', [80, 118, 12], [70, 143, 7.5], [76, 162, 6], 'zl')}
    ${pata('p2', [106, 122, 10], [108, 144, 7.5], [109, 162, 6.5], 'zl')}
    ${colaAlta}
    ${traje([...tramo(66, 108, 21, 90, 108, 18.5), ...tramo(90, 108, 18.5, 114, 111, 24), ...tramo(116, 104, 18, 134, 84, 14)],
      'M30 112Q62 116 84 113Q104 112 112 124L118 150H30Z', [98, 98], emblema(84, 101, .82, -80), 'M52 96Q72 88 98 92')}
    ${pata('p3', [66, 116, 14], [54, 142, 8], [61, 162, 6.5], 'zg')}
    ${pata('p4', [119, 121, 12], [123, 144, 8], [123, 162, 7], 'zg')}</g>`;

  const pie = (x, y) => pelo([[x, y, 7], [x + 7, y + 1, 5.5], [x - 6, y + 1, 5.5]], {rizos: 40, bulto: 2.6}) +
    `<path d="M${x + 4} ${y + 6}v-4M${x + 9} ${y + 5}v-3" stroke="#bda88b" stroke-width="1" stroke-linecap="round"/>`;
  const bota = (formas, x, y) => tela(formas, 'ro') + dentroDe(formas, hilos(x, y, 44, 12, 5, .2));
  const SENTADO = `<g class="sentado">
    ${pelo([[112, 168, 6.5], [115, 170, 7]], {tono: 'zl', borde: '#b9a488'})}
    ${tela(tramo(112, 122, 9, 112, 163, 7), 'rl')}
    ${colaSuelo}
    ${traje([...tramo(84, 146, 25, 119, 111, 20), ...tramo(122, 108, 18, 134, 86, 14)], 'M40 150Q70 128 92 134Q112 138 118 176H40Z', [126, 92], emblema(100, 124, .8, 38), 'M70 126Q84 108 100 100')}
    ${tela([...tramo(82, 152, 21, 96, 158, 15)], 'az')}${luz('M66 148Q70 136 84 135', 3)}
    ${grupo('patita', 96, 164, pie(106, 169) + bota([...tramo(92, 166, 9, 100, 168, 7.5)], 90, 160))}
    ${pie(135, 169)}
    ${tela(tramo(128, 118, 12.5, 130, 142, 9), 'az')}${bota(tramo(130, 141, 9.4, 132, 163, 7.4), 131, 132)}${puno(132, 167, 7, false)}${luz('M121 116Q121 128 124 138', 2)}</g>`;

  const ECHADO = `<g class="echado">
    ${traje([...tramo(72, 152, 22, 96, 148, 26), ...tramo(96, 148, 26, 124, 156, 19)], 'M36 160Q70 150 96 158Q124 164 150 160V190H36Z', [104, 134], emblema(88, 139, .85, -84), 'M60 138Q82 124 108 130')}
    ${tela(tramo(74, 160, 16, 90, 166, 10), 'az')}${luz('M63 156Q68 149 78 148', 2.4)}
    ${pie(136, 169)}${pie(153, 170)}
    ${bota(tramo(120, 166, 9, 131, 168, 7), 116, 160)}
    ${grupo('cola', 58, 162, cola(tramo(58, 162, 8, 82, 171, 6), [84, 171], -30, 22, 34, .1, -.1))}</g>`;

  semilla = 1344068646;   /* la cabeza y los sueños salen igual que antes del traje */
  /* ---------- la máscara ----------
     Cubre la cara hasta el hocico; el copete, las orejas y la nariz quedan fuera. Los ojos son lentes blancos de borde negro que hacen los
     mismos gestos: miran, parpadean, se cierran al dormir y se curvan cuando lo acarician. */
  const CARA = 'M145 40C160 40 172 47 173 62C174 76 169 88 160 95Q145 101 130 95C121 88 116 76 117 62C118 47 130 40 145 40Z';
  const LENTE = 'M-8.6-4.6C-7-9.4 .5-9.2 4.8-5C8-1.8 9 2.4 8.4 5.4C4.6 9.4-3.4 9.6-7 6C-9.6 3-9.8-1-8.6-4.6Z';   /* el izquierdo; el derecho es su reflejo */
  const ojo = (x, l) => `<g transform="translate(${x} 65.5) scale(${l} 1)">
      <path d="${LENTE}" fill="#fbfdfe" stroke="#0d0d12" stroke-width="5.4" stroke-linejoin="round" paint-order="stroke"/><path d="M-7-4.4C-5.4-7.6 0-7.4 3.4-4.2" fill="none" stroke="#c3d3de" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
      <g transform="translate(-.4 .8) scale(${l} 1)"><g class="pupila"><circle r="5" fill="#8fc3e8"/><circle r="2.7" fill="#131a24"/><circle cx="1.9" cy="-2" r="1.5" fill="#fff"/><circle cx="-1.6" cy="2" r=".8" fill="#fff"/></g></g>
      <path class="parpado" d="${LENTE}" fill="#d3222b" stroke="#d3222b" stroke-width="1" style="transform-origin:0 -9px"/>
      <path class="cerrado" d="M-7 1Q0 6.6 6.6 2.4" fill="none" stroke="#0d0d12" stroke-width="2.6" stroke-linecap="round"/><path class="feliz" d="M-7 4Q-1-5.6 6.6 4" fill="none" stroke="#0d0d12" stroke-width="2.8" stroke-linecap="round"/></g>`;
  const MASCARA = `<path d="${CARA}" fill="url(#ma)" stroke="#4a060c" stroke-width="2"/><clipPath id="z-mascara"><path d="${CARA}"/></clipPath><g clip-path="url(#z-mascara)">${hilos(145, 71, 62, 16, 7, .2)}${luz('M126 52Q133 45 145 44.5', 3)}</g>`;

  const CABEZA = `<g class="cabeza">
    ${pelo([[142, 66, 27], [128, 47, 16], [147, 40, 18], [163, 50, 14], [119, 68, 13], [168, 68, 11]], {tono: 'zc', rizos: 48, bulto: 3.4})}
    ${MASCARA}${ojo(134, 1)}${ojo(155.5, -1)}
    ${pelo([[136, 83, 9], [154, 83, 9], [145, 87, 7]], {tono: 'zc', borde: '#dccdb3', rizos: 45, bulto: 2.4})}
    <path class="boca-cerrada" d="M145 82v5M137 88q5 6 8-1q3 7 8 1" fill="none" stroke="#4a3630" stroke-width="1.5" stroke-linecap="round"/>
    <g class="boca-abierta" style="transform-origin:145px 88px">
      <path d="M131 86C130 103 136 113 145 113S160 103 159 86Q145 94 131 86Z" fill="url(#zc)" stroke="#c9b698" stroke-width="1.3"/>
      <path d="M135 88Q140 92 145 88Q150 92 155 88C155 101 151 107 145 107S135 101 135 88Z" fill="#4a1a24" stroke="#4a3630" stroke-width="1.5" stroke-linejoin="round"/>
      <path class="lengua" d="M139 99C137 108 139 116 145 116S153 108 151 99Q145 95 139 99Z" fill="#f5879c" stroke="#c95a72" stroke-width=".9" style="transform-origin:145px 99px"/>
      <path class="lengua" d="M145 100v11" stroke="#d9647c" stroke-width="1" stroke-linecap="round" style="transform-origin:145px 99px"/>
      <path d="M145 82v6" stroke="#4a3630" stroke-width="1.5" stroke-linecap="round"/></g>
    <path d="M137 75q8-6 16 0q0 7-8 10q-8-3-8-10Z" fill="#1a1517"/><ellipse cx="142" cy="75" rx="2.8" ry="1.4" fill="#fff" opacity=".4"/>
    ${grupo('oreja o1', 122, 52, oreja(122, 52, -1))}${grupo('oreja o2', 164, 52, oreja(164, 52, 1))}
    <g class="zboca" transform="translate(122 88) rotate(6)">${zanahoria}</g></g>`;

  /* ---------- lo que sueña: su comida favorita ----------
     Cada plato cabe en ±21 y recibe la luz desde arriba a la izquierda: degradado, borde del mismo tono y brillo. */
  const tinte = (id, colores, giro = '0 0 1 1', tipo = 'linear') => { const [x1, y1, x2, y2] = giro.split(' '); return `<${tipo}Gradient id="c-${id}" ${tipo === 'linear' ? `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"` : `cx="${x1}" cy="${y1}" r="${x2}"`}>${colores.map((c, i) => `<stop offset="${f1(i / (colores.length - 1) * 100)}%" stop-color="${c}"/>`).join('')}</${tipo}Gradient>`; };
  const TINTES = `<defs>${tinte('pollo', ['#ffd27a', '#e8962f', '#b45f14'], '.35 .2 .85 0', 'radial')}${tinte('muslo', ['#ffc766', '#dd8425', '#9c4c0f'], '.35 .25 .8 0', 'radial')}${tinte('hueso', ['#fffdf5', '#f3e2c2', '#d3b88c'])}${tinte('carne', ['#d9803f', '#a94a20', '#6b2710'], '.2 0 .6 1')}
    ${tinte('corte', ['#ffb9a3', '#e0705c', '#b9443a'], '.4 .4 .7 0', 'radial')}${tinte('filete', ['#ee6a6a', '#cf3444', '#a01c30'])}${tinte('costilla', ['#e08a45', '#b3491c', '#6d230b'], '0 0 1 .35')}${tinte('caja', ['#ff5a55', '#e0262c', '#a9141b'], '0 0 1 .3')}
    ${tinte('platano', ['#fff07a', '#ffd92e', '#e9a90f'], '.2 0 .6 1')}${tinte('pan', ['#ffd795', '#e29a42', '#a85c1c'], '.38 .2 .85 0', 'radial')}${tinte('bol', ['#6cc3ee', '#2f8fca', '#175f94'], '0 0 1 .5')}${tinte('arroz', ['#ffffff', '#fbf8f0', '#dcd5c4'], '.4 .2 .85 0', 'radial')}${tinte('plato', ['#ffffff', '#dfe3ea'], '0 0 0 1')}</defs>`;
  const nudos = (x, y, g, r = 3) => `<g transform="translate(${x} ${y}) rotate(${g})">${['stroke="#a98556" stroke-width="2" ', ''].map(t => `<g fill="url(#c-hueso)" ${t}><circle cx="0" cy="${-r * .8}" r="${r}"/><circle cx="0" cy="${r * .8}" r="${r}"/></g>`).join('')}</g>`;
  const vapor = (...xs) => `<g class="vapor" fill="none" stroke="#b3b3be" stroke-width="1.5" stroke-linecap="round">${xs.map(([x, y]) => `<path d="M${x} ${y}q-2.6-2.4 0-4.6t0-4.6"/>`).join('')}</g>`;
  const brillo = (d, w = 2, o = .75) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

  /* papita frita: prisma con cara clara, costado oscuro y punta */
  const papita = (x, y, g, l) => `<g transform="translate(${x} ${y}) rotate(${g})" stroke="#b67a10" stroke-width=".7" stroke-linejoin="round"><path d="M-2.2 0V${-l}H1.3V0Z" fill="#ffd84d"/><path d="M1.3 0V${-l}L2.9 ${-l - 1.3}V0Z" fill="#e8a71e"/><path d="M-2.2 ${-l}L-.6 ${-l - 1.3}H2.9L1.3 ${-l}Z" fill="#fff3ad"/></g>`;
  const granos = (() => {
    const g = [];
    for (let n = 0; n < 900 && g.length < 44; n++) { const x = (azar() - .5) * 28, y = 1.5 - azar() * 14, w = azar() * 3.14; if (x * x / 190 + (y - 1.5) ** 2 / 175 < .93 && g.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > 5.2)) g.push([x, y, w]); }
    return g.map(([x, y, w]) => `M${f1(x - Math.cos(w) * 1.1)} ${f1(y - Math.sin(w) * 1.1)}l${f1(Math.cos(w) * 2.2)} ${f1(Math.sin(w) * 2.2)}`).join('');
  })();
  /* costillar: una sola pieza con cinco lomos; los huesos asoman por debajo, con su tuétano */
  const costillar = (() => {
    const X = [-19.5, -11.7, -3.9, 3.9, 11.7, 19.5], y = x => -x * x / 90, m = i => (X[i] + X[i + 1]) / 2;   /* todo sigue un arco */
    const lomos = (alto, bulto, ida) => (ida ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0]).map(i => `Q${f1(m(i))} ${f1(-y(m(i)) + alto + bulto)} ${f1(X[ida ? i + 1 : i])} ${f1(-y(X[ida ? i + 1 : i]) + alto)}`).join('');
    const borde = -y(19.5), huesos = [0, 1, 2, 3, 4].map(i => { const x = m(i), b = -y(x) + 8, g = -x * .9; return `<g transform="translate(${f1(x)} ${f1(b)}) rotate(${f1(g)})"><path d="M-2.3-3V6.5A2.3 2.3 0 0 0 2.3 6.5V-3Z" fill="url(#c-hueso)" stroke="#a98556" stroke-width="1"/><ellipse cx="0" cy="7" rx="1.2" ry=".9" fill="#c98a6a"/></g>`; }).join('');
    const cuerpo = `M${X[0]} ${f1(borde - 11)}${lomos(-11, -4.5, true)}Q21.5 ${f1(borde - 1)} 19.5 ${f1(borde + 8)}${lomos(8, 3.5, false)}Q-21.5 ${f1(borde - 1)} ${X[0]} ${f1(borde - 11)}Z`;
    const surcos = X.slice(1, -1).map(x => `M${x} ${f1(-y(x) - 9.5)}Q${f1(x * 1.07)} ${f1(-y(x) - 1)} ${x} ${f1(-y(x) + 6.5)}`).join('');
    const marcas = [-14, -5, 4, 13].map(x => `M${x - 2.5} ${f1(-y(x) + 4.5)}L${x + 4} ${f1(-y(x) - 7)}`).join('');
    const luces = [0, 1, 2, 3, 4].map(i => `M${f1(m(i) - 1.8)} ${f1(-y(m(i)) - 9.6)}q-.9 2.6-.6 5`).join('');
    return `<g transform="translate(0 -4) rotate(-6)">${huesos}<path d="${cuerpo}" fill="url(#c-costilla)" stroke="#4d1806" stroke-width="1.3" stroke-linejoin="round"/><path d="${marcas}" stroke="#3d1103" stroke-width="2" stroke-linecap="round" opacity=".38"/><path d="${surcos}" fill="none" stroke="#5a1c07" stroke-width="1.3" stroke-linecap="round"/><path d="${luces}" fill="none" stroke="#ffe0b8" stroke-width="1.7" stroke-linecap="round" opacity=".85"/><path d="M-16-1l.1 0M-8.5 3.5l.1 0M-6-5.5l.1 0M1.5-2l.1 0M7.5 3l.1 0M9.5-5l.1 0M16 1.5l.1 0" stroke="#fff0c4" stroke-width="1.5" stroke-linecap="round"/></g>`;
  })();

  const COMIDAS = [
    /* pollo asado en su plato, con lechuga */ `<ellipse cx="0" cy="14.5" rx="21" ry="4.8" fill="url(#c-plato)" stroke="#9aa3b2" stroke-width="1.1"/><ellipse cx="0" cy="13.6" rx="15.5" ry="3" fill="#cfd5df"/>
      <path d="M-18 12q-2-4 2-4.5q0-3.5 4-2.5l23-.5q4-1.5 4.5 2q4 .5 2.5 4.5q-3 3-7 2.5l-22 .5q-5 .5-7-2Z" fill="#6fbf3f" stroke="#3f8420" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M-17 5C-19-6-10-13.5 0-13C8-12.5 11-9 13-5C18-2 18.5 5 14.5 8.5C10 12.5-3 13-9 12C-14 11-16.5 9-17 5Z" fill="url(#c-pollo)" stroke="#7d3f0c" stroke-width="1.3"/>
      <path d="M-1 9C-3.5 2 1-5 8-4.5C12-4.5 13.5-6.5 15-8.5L17-6.5C15.5-3 16.5 0 15.5 4C14 9.5 3 13-1 9Z" fill="url(#c-muslo)" stroke="#7d3f0c" stroke-width="1.2"/>${nudos(17.3, -8.8, -50, 2.5)}
      <path d="M-12.5 3.5C-10-1.5-4.5-1.5-4 1.5C-4 5-8 7.5-11 6.5" fill="#c9721d" stroke="#7d3f0c" stroke-width="1.1" stroke-linecap="round"/>${brillo('M-11.5-5.5Q-7.5-10-2-10', 2.4)}${brillo('M3.5 .5Q5.5-1.8 8-1.9', 1.6, .7)}<path d="M-6-6l.1 0M-1-6.5l.1 0M-9-2.5l.1 0M2-8.5l.1 0M6 5l.1 0M9.5 3l.1 0" stroke="#8a4a10" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`,
    /* carne con hueso, como la de los dibujos animados */ `<g transform="rotate(-32)"><path d="M-19 0H19" stroke="#a98556" stroke-width="7" stroke-linecap="round"/><path d="M-19 0H19" stroke="#f3e2c2" stroke-width="5" stroke-linecap="round"/>${nudos(-19.5, 0, 0, 3.3)}${nudos(19.5, 0, 0, 3.3)}
      <path d="M-12.5-8C-7-14.5 5-14.5 10.5-10.5C15-7 15 7 10.5 10.5C5 14.5-7 14.5-12.5 8C-15.5 4-15.5-4-12.5-8Z" fill="url(#c-carne)" stroke="#4d1a08" stroke-width="1.3"/>
      <ellipse cx="9.8" cy="0" rx="4.7" ry="10.3" fill="url(#c-corte)" stroke="#4d1a08" stroke-width="1.1"/><ellipse cx="9.8" cy="0" rx="3" ry="7.3" fill="none" stroke="#ffd9c9" stroke-width=".9" opacity=".8"/><ellipse cx="10" cy="0" rx="2" ry="3.2" fill="url(#c-hueso)" stroke="#a98556" stroke-width=".9"/>
      <path d="M-9.5 5.5Q-6 9.5-1 10M-11.5-1Q-11 2-9.8 3.5M-3 5q3 1.5 6 1" fill="none" stroke="#5a2009" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>${brillo('M-9.5-6Q-5-11 2-11', 2.5, .6)}</g>`,
    /* filete con hueso en T, borde de grasa y vetas */ `<path d="M-19.5 1C-21-10-9-14.5 1-11.5C9-16 20.5-11 20.5 0C20.5 9.5 11 11.5 5 14.5C-2 18.5-12 15.5-16.5 9.5C-18.5 7-19.3 4-19.5 1Z" fill="#8e1a2b" stroke="#5a0f1b" stroke-width="1.2"/>
      <path d="M-19.5-2C-21-13-9-17.5 1-14.5C9-19 20.5-14 20.5-3C20.5 6.5 11 8.5 5 11.5C-2 15.5-12 12.5-16.5 6.5C-18.5 4-19.3 1-19.5-2Z" fill="#fff1df" stroke="#d2a98a" stroke-width="1"/>
      <path d="M-16.5-2C-17.5-11-7.5-14-1.5-11.5L-3.5 1.5C-4.5 7-5 9.5-6.5 10C-12.5 9-16 3-16.5-2Z" fill="url(#c-filete)"/><path d="M3-11C10-15.5 17.5-11 17.5-3C17.5 4 10 6 4 8.5C1 10-1 10.5-2.5 10L1-1Z" fill="url(#c-filete)"/>
      <path d="M-5.5-13.3Q1-9.8 7.5-13.6L6-10.2Q3.5-8.5 2.5-5.5L-2 11.5L-5.5 11L-1.8-6Q-1.8-9-4.5-10.3Z" fill="url(#c-hueso)" stroke="#b99466" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M-13-5q3 1 4.5-1.5M-13.5 0q4 2 6.5-.5M-10.5 5q2 .5 3.5-1M7-7.5q3 1.5 5-.5M6-2.5q4 2 8.5-.5M5 3q3 .5 5-1.5" fill="none" stroke="#ffc6c4" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>${brillo('M-14-7Q-12-10.5-8-11', 1.5, .6)}`,
    /* costillar glaseado */ costillar,
    /* papitas en su caja, con la huella de Zeus */ `<path d="M-13-4L-11.5-9Q0-13 11.5-9L13-4L9 6H-9Z" fill="#8d0f16" stroke="#5e080d" stroke-width="1"/>
      ${[[-8.5, 2, -15, 15], [8.5, 2, 15, 14.5], [-3.5, 2, -7, 19.5], [4, 2, 6, 18.5], [-10, 4, -22, 13], [10.5, 4, 22, 12], [0, 3, 1, 17], [-6, 4, -10, 14.5], [6.5, 4, 11, 14], [-1.8, 5, -3, 13], [3, 5, 4, 12.5]].map(q => papita(...q)).join('')}
      <path d="M-13.5-4Q0 6.5 13.5-4L10 18.5Q0 20.5-10 18.5Z" fill="url(#c-caja)" stroke="#6f0b11" stroke-width="1.2" stroke-linejoin="round"/><path d="M-11.5-1Q0 7.5 11.5-1" fill="none" stroke="#fff" stroke-width="1.3" opacity=".9"/>
      <g fill="#fff"><ellipse cx="0" cy="13.3" rx="3.3" ry="2.6"/><ellipse cx="-4.2" cy="10.3" rx="1.3" ry="1.7"/><ellipse cx="-1.5" cy="8.5" rx="1.3" ry="1.8"/><ellipse cx="1.5" cy="8.5" rx="1.3" ry="1.8"/><ellipse cx="4.2" cy="10.3" rx="1.3" ry="1.7"/></g>${brillo('M-10.2 4L-8.6 14.5', 1.4, .5)}`,
    /* plátanos: dos, unidos por el tallo */ `<path d="M-9-15C-5 0 6 7.5 19.5 1.5C21.5 .5 21.3-1.8 19.5-2.5C10-1-1-6-4.5-16Z" fill="#eeb41a" stroke="#8a5f08" stroke-width="1.2" stroke-linejoin="round"/><path d="M-7-14.5C-2.5-3 7 2.5 19.5-.5" fill="none" stroke="#b57f0c" stroke-width="1"/><path d="M18.8-2.7q2.8 .8 1.6 3.6l-1.9 .6Z" fill="#4d3508"/>
      <path d="M-13.5-14C-16 3-5 17 13.5 16C16.5 15.7 17 13 15 11.5C4 9.5-5.5 0-7-14.5Z" fill="url(#c-platano)" stroke="#8a5f08" stroke-width="1.3" stroke-linejoin="round"/><path d="M-10.5-13.5C-11 0-1.5 12.5 14.5 13.7" fill="none" stroke="#d9990f" stroke-width="1.2"/><path d="M14.5 11.3q3 1.3 1.3 4.2l-2.6 .5Z" fill="#4d3508"/>
      <path d="M-13.8-13.5L-12.5-20.5Q-10-22-7.8-20.5L-4.3-15.5Q-8-12.5-13.8-13.5Z" fill="#9bb03a" stroke="#5c6b14" stroke-width="1.2" stroke-linejoin="round"/><path d="M-12.5-20.5Q-10-22-7.8-20.5Q-10-19-12.5-20.5Z" fill="#5a4310"/>${brillo('M-8.3-9C-6.5-1 .5 6.5 7 9', 1.9, .75)}<path d="M-9.5 1.5l1 1.6M-3.5 9l1.7 1M5 13.2l1.8 .3" stroke="#8a5f08" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`,
    /* pancito recién horneado */ `${vapor([-8, -13], [0, -15], [8, -13])}<path d="M-20.5 6C-22-5-11-11 0-11S22-5 20.5 6C20 12.5 13 14 0 14S-20 12.5-20.5 6Z" fill="url(#c-pan)" stroke="#7a3f10" stroke-width="1.3"/><path d="M-19.5 8.5Q0 14 19.5 8.5Q17 13.2 0 13.2T-19.5 8.5Z" fill="#8f4d16" opacity=".45"/>
      ${[-10, 0, 10].map(x => `<path d="M${x - 3.5} 3.5C${x - 4.5}-2 ${x - 1.5}-7 ${x + 2.5}-8.5C${x + 4} -4 ${x + 1.5} 1.5 ${x - 3.5} 3.5Z" fill="#fff0cc" stroke="#b86f25" stroke-width="1" stroke-linejoin="round"/><path d="M${x - 2} .5Q${x - 1.5}-3.5 ${x + 1.5}-6" fill="none" stroke="#f0cf90" stroke-width="1" stroke-linecap="round"/>`).join('')}${brillo('M-16-1Q-14.5-5-11-7', 1.9, .7)}<path d="M-6-6l.1 0M4-8l.1 0M14 1l.1 0M6 5l.1 0M-5 7l.1 0M-13 6l.1 0M15 5l.1 0" stroke="#fff6e0" stroke-width="1.3" stroke-linecap="round"/>`,
    /* arrocito humeante en su bol */ `${vapor([-6, -14], [1, -16], [8, -13])}<ellipse cx="0" cy="0" rx="19.5" ry="4.5" fill="#134d78"/><path d="M-15.5 0C-17-6-11-7.5-9.5-10C-7-14-2.5-14.5 0-13C4-15.5 9-13 10-9.5C15-8 16.5-4 15.5 0Q0 5.5-15.5 0Z" fill="url(#c-arroz)" stroke="#b9ae97" stroke-width="1.1"/><path d="${granos}" stroke="#cfc5ae" stroke-width="1.7" stroke-linecap="round"/><path d="${granos}" stroke="#fffefa" stroke-width=".9" stroke-linecap="round"/>
      <path d="M-19.5 0Q0 9 19.5 0C19 9.5 13 15.5 7.5 17V18.5Q0 20-7.5 18.5V17C-13 15.5-19 9.5-19.5 0Z" fill="url(#c-bol)" stroke="#0f466e" stroke-width="1.3" stroke-linejoin="round"/><path d="M-18.2 3.5Q0 12 18.2 3.5" fill="none" stroke="#eaf8ff" stroke-width="1.5"/><path d="M-12 9.8l2.6 2 2.6-.9 2.7 2 2.7-1 2.7 1 2.7-2 2.6 .9 2.6-2" fill="none" stroke="#bfe6fa" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>${brillo('M-16 5.5Q-15 9.5-12 12.5', 1.5, .55)}`
  ];
  /* repartidos como en un panal: tres arriba, tres en medio y dos abajo */
  const LUGARES = [[62, 41], [110, 77], [154, 41], [107, 35], [37, 79], [142, 111], [183, 81], [76, 113]];
  const nube = [[50, 55, 34], [95, 42, 36], [145, 46, 36], [184, 74, 31], [165, 102, 30], [136, 105, 34], [77, 106, 34], [36, 82, 31], [110, 68, 45]];
  const burbujas = (clase, pts) => `<g class="${clase}">${pts.map(([x, y, r]) => circ(x, y, r, 'fill="#f7f7f9" stroke="#9b9ba6" stroke-width="2"')).join('')}</g>`;
  const sueno = `<svg class="sueno" viewBox="0 0 220 170" aria-hidden="true">${TINTES}
    ${burbujas('rastro-der', [[178, 141, 9], [196, 156, 6], [210, 166, 4]])}${burbujas('rastro-izq', [[42, 141, 9], [24, 156, 6], [10, 166, 4]])}${burbujas('rastro-lado', [[1, 47, 7], [-13, 39, 5], [-24, 33, 3.5]])}
    ${nube.map(c => circ(...c, 'fill="#f7f7f9" stroke="#9b9ba6" stroke-width="4"')).join('')}${nube.map(c => circ(...c, 'fill="#f7f7f9"')).join('')}
    ${LUGARES.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="comida" style="animation-delay:${i * .35}s,${i * .35 + .5}s">${COMIDAS[i]}</g></g>`).join('')}</svg>`;

  const grad = (id, y1, y2, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const DEFS = `<defs>${grad('zg', 75, 180, '#fffaf1', '#e2d2ba')}${grad('zl', 100, 180, '#e3d5bf', '#c8b598')}${grad('zc', 30, 110, '#fffdf8', '#f0e6d4')}${grad('ro', 84, 178, '#f0323a', '#b3121b')}${grad('rl', 110, 178, '#a3141c', '#7a0c13')}${grad('az', 100, 180, '#2f6bd8', '#173c94')}${grad('al', 110, 180, '#1f4796', '#132c62')}${grad('ma', 40, 98, '#f0323a', '#bd151e')}</defs>`;
  const SOMBRA = '<ellipse class="sombra" cx="100" cy="177" rx="66" ry="4.5" fill="#000" opacity=".35"/>';

  return {svg: `${DEFS}${SOMBRA}<g class="giro">${DE_PIE}${SENTADO}${ECHADO}${CABEZA}</g>`, zanahoria, sueno};
})();
