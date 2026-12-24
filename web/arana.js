/* Arañas: dibujo y forma de caminar. Las usa el fondo (fondo.js).
   Cada pata pisa un punto fijo y da un paso solo cuando el cuerpo se alejó, por turnos, como una araña de verdad. */
class Arana {
  /* hacia dónde mira = +x. ax, ay: de dónde nace la pata; hx, hy: dónde pisa en reposo */
  static PATAS = [-1, 1].flatMap(l => [[.5, 15], [1.08, 12.5], [1.92, 12.5], [2.56, 15.5]].map(([a, r], i) => ({ax: 4.6 - i * 1.3, ay: l * 2, hx: 2 + Math.cos(a) * r, hy: l * Math.sin(a) * r, turno: (i + (l > 0)) % 2})));
  constructor(x, y, esc = 1, ang = 0) { Object.assign(this, {x, y, esc, ang, turno: 0}); this.plantar(); }
  mundo(lx, ly) { const c = Math.cos(this.ang) * this.esc, s = Math.sin(this.ang) * this.esc; return [this.x + lx * c - ly * s, this.y + lx * s + ly * c]; }
  plantar() { this.pies = Arana.PATAS.map(p => { const [x, y] = this.mundo(p.hx, p.hy); return {x, y, t: 1}; }); }
  caminar(x, y, hacia, dt) {
    const dx = x - this.x, dy = y - this.y; this.x = x; this.y = y;
    let giro = (hacia - this.ang) % (Math.PI * 2); if (giro > Math.PI) giro -= Math.PI * 2; if (giro < -Math.PI) giro += Math.PI * 2;
    this.ang += giro * Math.min(1, dt * 9);
    if (Math.hypot(dx, dy) > 24) return this.plantar();   /* apareció en otro sitio: no estirar las patas */
    let pasos = 0;
    this.pies.forEach((p, i) => {
      if (p.t < 1) { p.t = Math.min(1, p.t + dt / .085); const k = p.t * p.t * (3 - 2 * p.t); p.x = p.x0 + (p.x1 - p.x0) * k; p.y = p.y0 + (p.y1 - p.y0) * k; pasos++; return; }
      const P = Arana.PATAS[i], [mx, my] = this.mundo(P.hx, P.hy), lejos = Math.hypot(mx - p.x, my - p.y);
      if (P.turno === this.turno && lejos > 3.2 * this.esc || lejos > 9 * this.esc) { const a = dt ? 5 : 0; p.x0 = p.x; p.y0 = p.y; p.x1 = mx + dx * a; p.y1 = my + dy * a; p.t = 0; pasos++; }
    });
    if (!pasos) this.turno ^= 1;
  }
  /* colgada de un hilo: patas recogidas que se mueven solas */
  colgar(x, y, ang, t) {
    this.x = x; this.y = y; this.ang = ang;
    this.pies = Arana.PATAS.map((p, i) => { const k = .8 + .13 * Math.sin(t * 7 + i * 1.9); const [a, b] = this.mundo(p.hx * .95, p.hy * k); return {x: a, y: b, t: 1}; });
  }
  dibujar(g, cuerpo, marca) {
    const e = this.esc; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = cuerpo; g.lineWidth = 1.15 * e;
    g.beginPath();
    this.pies.forEach((p, i) => {
      const P = Arana.PATAS[i], [a, b] = this.mundo(P.ax, P.ay), [cx, cy] = this.mundo(2, 0), mx = a + (p.x - a) * .48, my = b + (p.y - b) * .48, d = Math.hypot(mx - cx, my - cy) || 1, sube = 4.2 * e;
      g.moveTo(a, b); g.lineTo(mx + (mx - cx) / d * sube, my + (my - cy) / d * sube); g.lineTo(p.x, p.y);
    });
    g.stroke();
    const bola = (lx, rx, ry) => { const [x, y] = this.mundo(lx, 0); g.beginPath(); g.ellipse(x, y, rx * e, ry * e, this.ang, 0, 7); g.fill(); };
    bola(-6.2, 6.4, 4.9); bola(2.6, 3.7, 3); 
    g.fillStyle = marca; g.beginPath();   /* reloj de arena rojo */
    [[-9, -1.9], [-9, 1.9], [-6.2, 0], [-3.4, 1.9], [-3.4, -1.9], [-6.2, 0]].forEach(([lx, ly], i) => { const [x, y] = this.mundo(lx, ly); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
  }
}
