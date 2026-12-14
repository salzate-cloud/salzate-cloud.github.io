/* Geometría Básica — escenas de los problemas (parte 2): espacio, analítica, vectores, apéndices. */
(function () {
  'use strict';
  if (!window.PV) return;
  var P = window.PV, R = P.reg, C = P.COL;

  function flecha(g, a, b, col, w, txt) {
    var d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]);
    if (l < 2) return;
    var u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], k = Math.min(12, l * .4);
    P.linea(g, a, [b[0] - u[0] * k * .6, b[1] - u[1] * k * .6], col, w || 3);
    g.fillStyle = col; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - u[0] * k + n[0] * k * .45, b[1] - u[1] * k + n[1] * k * .45); g.lineTo(b[0] - u[0] * k - n[0] * k * .45, b[1] - u[1] * k - n[1] * k * .45); g.closePath(); g.fill();
    if (txt) P.etiqueta(g, txt, b[0] + n[0] * 14 + u[0] * 6, b[1] + n[1] * 14 + u[1] * 6, { col: col, tam: 16, it: false, peso: '600' });
  }

  /* ===== Capítulo 11 · Un bote que cruza un río ===== */
  R['un-bote-que-cruza-un-rio'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Lleve el bote exactamente al muelle Q',
      sub: 'El motor da 4 m/s respecto al agua; la corriente, 3 m/s. Elija hacia dónde apunta la proa y zarpe. Mire las flechas: la velocidad real es la suma de las dos.',
      ratio: 0.62,
      idea: 'La velocidad respecto a la orilla es la <b>suma de vectores</b> motor + corriente. Para llegar justo enfrente, la componente a lo largo del río debe anularse: 4·sen θ = 3, así que sen θ = 3/4 y θ ≈ 48,6° río arriba. Entonces la velocidad real es √(4² − 3²) = √7 ≈ 2,65 m/s y el cruce tarda 300/√7 ≈ 113 s.'
    });
    var L = E.L, g = E.g, th = 0, tt = 0, viaje = null, rastro = [];
    var orA = 360, orB = 60, s = (orA - orB) / 300, Px = 230;      // px por metro
    function pos(t) { var a = P.rad(th), vx = -4 * Math.sin(a) + 3, vy = 4 * Math.cos(a); return [Px + vx * t * s, orA - vy * t * s, vx, vy]; }
    function dibujar() {
      var W = L.W, Hh = L.H;
      P.pasto(g, 0, 0, W, orB, 2); P.pasto(g, 0, orA, W, Hh - orA, 6);
      P.agua(g, 0, orB, W, orA - orB, tt * 1.6, false);
      // corriente: partículas que fluyen a la derecha
      var r = P.azar(4);
      g.fillStyle = 'rgba(255,255,255,.55)';
      for (var i = 0; i < 40; i++) { var x = ((r() * W + tt * 3 * s * 6) % (W + 40)) - 20, y = orB + 10 + r() * (orA - orB - 20); g.fillRect(x, y, 10, 1.6); }
      // muelles
      g.fillStyle = '#8a6a3a'; g.fillRect(Px - 14, orB - 18, 28, 22); g.fillRect(Px - 14, orA - 4, 28, 20);
      P.etiqueta(g, 'Q', Px + 26, orB - 10); P.etiqueta(g, 'P', Px + 26, orA + 12);
      // rastro y bote
      if (rastro.length > 1) { g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.setLineDash([4, 5]); g.beginPath(); rastro.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); g.restore(); }
      var b = viaje ? viaje.p : [Px, orA - 4];
      bote(g, b[0], b[1], -P.rad(th));
      // vectores (desde el bote)
      var a = P.rad(th), k = 24, o = [b[0], b[1]];
      var vm = [o[0] - 4 * Math.sin(a) * k, o[1] - 4 * Math.cos(a) * k], vc = [o[0] + 3 * k, o[1]], vr = [vm[0] + 3 * k, vm[1]];
      P.linea(g, vm, vr, 'rgba(25,85,160,.5)', 1.5, [4, 4]); P.linea(g, vc, vr, 'rgba(0,110,120,.5)', 1.5, [4, 4]);
      flecha(g, o, vm, C.teal, 3.2); flecha(g, o, vc, C.azul, 3.2); flecha(g, o, vr, C.verde, 4);
      P.rotulo(g, 'motor 4 m/s', vm[0] - 52, vm[1] - 4, C.teal); P.rotulo(g, 'corriente 3 m/s', vc[0] + 64, vc[1] + 16, C.azul); P.rotulo(g, 'real ' + P.fmt(Math.hypot(3 - 4 * Math.sin(a), 4 * Math.cos(a)), 2) + ' m/s', vr[0] + 58, vr[1] - 8, C.verde);
      P.rotulo(g, 'proa: ' + (th === 0 ? 'perpendicular a la orilla' : P.fmt(Math.abs(th), 1) + '° río ' + (th > 0 ? 'arriba' : 'abajo')), 560, 24, C.teal);
      if (viaje && viaje.fin) P.rotulo(g, viaje.fin, W / 2, Hh - 18, viaje.ok ? C.verde : C.ambar);
    }
    function bote(g, x, y, ang) {
      g.save(); g.translate(x, y); g.rotate(ang);
      g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(3, 3, 10, 22, 0, 0, 7); g.fill();
      var gr = g.createLinearGradient(-10, 0, 10, 0); gr.addColorStop(0, '#c94f2c'); gr.addColorStop(1, '#8f2f17');
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(11, -8, 9, 18); g.lineTo(-9, 18); g.quadraticCurveTo(-11, -8, 0, -24); g.fill();
      g.fillStyle = '#f2e6cc'; g.fillRect(-5, -2, 10, 9); g.fillStyle = '#333'; g.fillRect(-3, 18, 6, 5);
      g.restore();
    }
    function zarpar() {
      if (viaje && !viaje.fin) return;
      rastro = []; var t0 = performance.now();
      viaje = { p: [Px, orA - 4], fin: null };
      var T = 300 / (4 * Math.cos(P.rad(th)));
      (function paso(t) {
        var tm = Math.min(T, (t - t0) / 1000 * 30);                     // 30 s de río por segundo real
        var q = pos(tm); viaje.p = [q[0], q[1]]; rastro.push(viaje.p);
        if (tm < T) { dibujar(); requestAnimationFrame(paso); return; }
        var deriva = (q[0] - Px) / s, vr = Math.hypot(q[2], q[3]);
        viaje.ok = Math.abs(deriva) < 5;
        viaje.fin = 'Llegó ' + (Math.abs(deriva) < 0.5 ? 'justo a Q' : P.fmt(Math.abs(deriva), 0) + ' m ' + (deriva > 0 ? 'río abajo' : 'río arriba') + ' de Q') + ' en ' + P.fmt(T, 0) + ' s, a ' + P.fmt(vr, 2) + ' m/s.';
        dibujar();
        if (viaje.ok) E.lograr('¡Al muelle! Con la proa a ' + P.fmt(th, 1) + '° río arriba la corriente queda compensada.');
        else E.mensaje(th === 0 ? 'Así llega la pregunta del libro: 225 m río abajo, en 75 s, a 5 m/s. Ahora corrija el rumbo.' : 'Corrija el rumbo y zarpe de nuevo.');
      })(t0);
    }
    L.dibujar = dibujar;
    E.deslizador('Proa (río arriba +)', -30, 70, 0.1, 0, function (v) { th = v; if (!viaje || viaje.fin) { viaje = null; rastro = []; } dibujar(); }, '°');
    E.boton('⛵ Zarpar', zarpar);
    P.cuandoVisible(el, function (t) { tt = t; if (!viaje || viaje.fin) dibujar(); });
  };

  /* ===== Capítulo 12 · La palanca de Arquímedes ===== */
  R['la-palanca-de-arquimedes'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Levante la roca de 600 kg con la fuerza de una persona',
      sub: 'Puede mover el punto de apoyo y elegir el ángulo con que empuja. Su fuerza máxima: 400 N. Lo que cuenta es el momento: fuerza × distancia × sen(ángulo).',
      ratio: 0.58,
      idea: 'Cada fuerza hace girar la barra según su <b>momento</b> respecto al apoyo, la magnitud del producto vectorial |r × F| = |r|·|F|·sen θ. La roca hace un momento 6000 N · d₁; usted, F · d₂ · sen θ. Gana quien tenga más momento: empuje lejos del apoyo y perpendicular a la barra (sen 90° = 1). Si empuja oblicuo, parte de la fuerza se desperdicia.'
    });
    var L = E.L, g = E.g, apoyo = 2.2, F = 300, ang = 90, inclin = 0;
    var Lbar = 10, s = 58, x0 = 70, yb = 270;         // barra de 10 m
    function dibujar() {
      var W = L.W, Hh = L.H;
      P.cielo(g, W, Hh, false);
      P.pasto(g, 0, yb + 70, W, Hh - yb - 70, 9);
      // cerros
      g.fillStyle = '#a9c78f'; g.beginPath(); g.moveTo(0, yb + 72); g.quadraticCurveTo(200, yb - 20, 420, yb + 72); g.fill();
      var d1 = apoyo, d2 = Lbar - apoyo, Mr = 6000 * d1, Mf = F * d2 * Math.sin(P.rad(ang)), gana = Mf > Mr;
      var objetivo = gana ? 0.16 : -0.12;
      inclin += (objetivo - inclin) * 0.25;
      var piv = [x0 + apoyo * s, yb + 10];
      // apoyo (cuña)
      P.sombraSuave(g, function () { g.fillStyle = '#7d7d7d'; g.beginPath(); g.moveTo(piv[0], piv[1]); g.lineTo(piv[0] - 26, yb + 70); g.lineTo(piv[0] + 26, yb + 70); g.closePath(); g.fill(); });
      // barra
      g.save(); g.translate(piv[0], piv[1]); g.rotate(inclin);
      var gr = g.createLinearGradient(0, -7, 0, 7); gr.addColorStop(0, '#b47a3e'); gr.addColorStop(1, '#7a4f24');
      g.fillStyle = gr; P.redondo(g, -apoyo * s, -7, Lbar * s, 12, 5); g.fill();
      // roca
      var rx = -apoyo * s + 24;
      var rg = g.createRadialGradient(rx - 14, -60, 8, rx, -40, 52); rg.addColorStop(0, '#a3a3a3'); rg.addColorStop(1, '#5c5c5c');
      g.fillStyle = rg; g.beginPath(); g.ellipse(rx, -38, 46, 34, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '700 14px system-ui'; g.textAlign = 'center'; g.fillText('600 kg', rx, -34);
      // la mano y la fuerza
      var hx = d2 * s - 8, a = P.rad(ang);
      var fv = [Math.cos(a), Math.sin(a)];   // ángulo medido desde la barra
      var largo = 30 + F / 5;
      flecha(g, [hx - fv[0] * largo, -fv[1] * largo - 6], [hx, -6], C.rojo, 4);
      g.restore();
      P.persona(g, x0 + Lbar * s - 10 + Math.cos(P.rad(ang)) * -50, yb + 68, 1.5, '#2f6e8f');
      // medidor de momentos
      var mx = 470, my = 40, wmax = 220, maxM = 30000;
      P.rotulo(g, 'momento de la roca: ' + Math.round(Mr) + ' N·m', mx + 110, my, '#555');
      g.fillStyle = '#9a9a9a'; g.fillRect(mx, my + 18, Math.min(wmax, Mr / maxM * wmax), 12);
      P.rotulo(g, 'su momento: ' + Math.round(Mf) + ' N·m', mx + 110, my + 54, gana ? C.verde : C.rojo);
      g.fillStyle = gana ? '#2e9a5a' : '#c0392b'; g.fillRect(mx, my + 72, Math.min(wmax, Mf / maxM * wmax), 12);
      P.etiqueta(g, 'O', piv[0], yb + 88, { tam: 16 });
      P.rotulo(g, 'd₁ = ' + P.fmt(d1, 1) + ' m', x0 + d1 * s / 2, yb + 112, '#555');
      P.rotulo(g, 'd₂ = ' + P.fmt(d2, 1) + ' m', piv[0] + d2 * s / 2, yb + 112, '#555');
      if (gana && !E.logrado) E.lograr('¡Se levanta! Momento suyo ' + Math.round(Mf) + ' N·m contra ' + Math.round(Mr) + ' N·m de la roca.');
      if (Math.abs(objetivo - inclin) > 0.002) requestAnimationFrame(dibujar);
    }
    L.dibujar = dibujar;
    E.deslizador('Punto de apoyo (d₁)', 0.6, 5, 0.1, apoyo, function (v) { apoyo = v; dibujar(); }, ' m');
    E.deslizador('Su fuerza', 50, 400, 10, F, function (v) { F = v; dibujar(); }, ' N');
    E.deslizador('Ángulo con la barra', 20, 90, 1, ang, function (v) { ang = v; dibujar(); }, '°');
    dibujar();
  };

  /* ===== Apéndice C · El problema de Herón ===== */
  R['el-problema-de-heron'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Encuentre el camino más corto: de la casa A al río y a la casa B',
      sub: 'Arrastre el punto del río donde se recoge el agua. El contador mide el recorrido. Luego pulse «Caminar».',
      ratio: 0.6,
      idea: 'Refleje <i>B</i> en la orilla: <i>B′</i>. Para cualquier punto <i>X</i> del río, <i>XB = XB′</i> (la reflexión conserva distancias), así que <i>AX + XB = AX + XB′</i>, que es mínimo cuando <i>A</i>, <i>X</i> y <i>B′</i> están alineados. En ese punto los ángulos con la orilla son iguales: es la ley de reflexión de los espejos.'
    });
    var L = E.L, g = E.g, A = [140, 90], B = [560, 170], X = [600, 300], ori = 300, ver = false, cam = null;
    function len(x) { return P.dist(A, [x, ori]) + P.dist([x, ori], B); }
    function mejorX() { var Bp = [B[0], 2 * ori - B[1]]; return A[0] + (Bp[0] - A[0]) * (ori - A[1]) / (Bp[1] - A[1]); }
    function dibujar() {
      var W = L.W, Hh = L.H;
      P.pasto(g, 0, 0, W, ori, 13);
      P.agua(g, 0, ori, W, Hh - ori, performance.now() / 1000, false);
      g.fillStyle = 'rgba(160,130,80,.6)'; g.fillRect(0, ori - 4, W, 6);
      casa(g, A, '#c0603a'); casa(g, B, '#2f6e8f');
      var x = [X[0], ori], m = mejorX();
      g.save(); g.strokeStyle = 'rgba(110,80,40,.85)'; g.lineWidth = 3; g.setLineDash([2, 7]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(A[0], A[1] + 14); g.lineTo(x[0], x[1]); g.lineTo(B[0], B[1] + 14); g.stroke(); g.restore();
      if (ver) {
        var Bp = [B[0], 2 * ori - B[1]];
        P.linea(g, [m, ori], Bp, 'rgba(255,255,255,.9)', 2, [6, 5]);
        P.linea(g, B, Bp, 'rgba(255,255,255,.6)', 1.2, [3, 4]);
        g.globalAlpha = .55; casa(g, [Bp[0], Bp[1] - 14], '#2f6e8f'); g.globalAlpha = 1;
        P.etiqueta(g, 'B′', Bp[0] + 24, Bp[1], { col: '#fff', halo: 'rgba(30,70,100,.8)' });
        P.linea(g, A, [m, ori], 'rgba(0,102,51,.7)', 2);
      }
      cubo(g, x);
      P.manija(g, x);
      P.etiqueta(g, 'A', A[0] - 30, A[1]); P.etiqueta(g, 'B', B[0] + 30, B[1]);
      var l = len(X[0]) / 10, lm = len(m) / 10, exceso = (l / lm - 1) * 100;
      P.rotulo(g, 'recorrido: ' + P.fmt(l, 1) + ' m', 140, Hh - 22, exceso < 0.4 ? C.verde : C.ambar);
      if (cam) P.persona(g, cam[0], cam[1] + 6, 1, '#7a3e9a');
      if (exceso < 0.4 && !E.logrado) E.lograr('¡El más corto! ' + P.fmt(lm, 1) + ' m. Pulse «Mostrar la reflexión» para ver por qué.');
    }
    function casa(g, p, col) {
      P.sombraSuave(g, function () { g.fillStyle = '#f1e7d2'; g.fillRect(p[0] - 18, p[1] - 6, 36, 26); });
      g.fillStyle = col; g.beginPath(); g.moveTo(p[0] - 24, p[1] - 4); g.lineTo(p[0], p[1] - 24); g.lineTo(p[0] + 24, p[1] - 4); g.closePath(); g.fill();
      g.fillStyle = '#6b4a24'; g.fillRect(p[0] - 5, p[1] + 6, 10, 14);
    }
    function cubo(g, p) { g.fillStyle = '#9aa3a8'; g.beginPath(); g.moveTo(p[0] - 8, p[1] - 22); g.lineTo(p[0] + 8, p[1] - 22); g.lineTo(p[0] + 6, p[1] - 8); g.lineTo(p[0] - 6, p[1] - 8); g.fill(); }
    L.dibujar = dibujar;
    P.arrastre(L, function () {
      return [{ p: [X[0], ori], mover: function (p) { X = [P.clamp(p[0], 20, L.W - 20), ori]; } },
        { p: A, mover: function (p) { A = [P.clamp(p[0], 40, L.W - 40), P.clamp(p[1], 40, ori - 40)]; } },
        { p: B, mover: function (p) { B = [P.clamp(p[0], 40, L.W - 40), P.clamp(p[1], 40, ori - 40)]; } }];
    }, dibujar);
    E.boton('🚶 Caminar', function () {
      var t0 = performance.now(), x = [X[0], ori], l1 = P.dist(A, x), tot = l1 + P.dist(x, B);
      (function paso(t) {
        var d = Math.min(tot, (t - t0) / 1000 * 220);
        cam = d < l1 ? [A[0] + (x[0] - A[0]) * d / l1, A[1] + (x[1] - A[1]) * d / l1] : [x[0] + (B[0] - x[0]) * (d - l1) / (tot - l1), x[1] + (B[1] - x[1]) * (d - l1) / (tot - l1)];
        dibujar(); if (d < tot) requestAnimationFrame(paso); else setTimeout(function () { cam = null; dibujar(); }, 700);
      })(t0);
    });
    E.boton('Mostrar la reflexión', function () { ver = !ver; this.textContent = ver ? 'Ocultar la reflexión' : 'Mostrar la reflexión'; dibujar(); }, true);
    P.cuandoVisible(el, function () { if (!cam) dibujar(); });
  };

  /* ===== Apéndice D · Las antenas parabólicas ===== */
  R['las-antenas-parabolicas'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Coloque el receptor donde llega toda la señal',
      sub: 'Los rayos del satélite llegan paralelos al eje y rebotan en el plato. Arrastre el receptor por el eje hasta que la señal sea máxima. Compare con un plato redondo.',
      ratio: 0.62,
      idea: 'En una parábola, el rayo que llega paralelo al eje se refleja hacia el <b>foco</b>: la recta tangente forma ángulos iguales con el rayo y con la recta al foco (propiedad focal). Por eso todos los rayos se juntan en un punto. En un plato circular solo los rayos cercanos al eje pasan cerca del centro de la mitad del radio: la señal se reparte (aberración).'
    });
    var L = E.L, g = E.g, f = 70, y = 150, forma = 'parabola', tt = 0;
    var V = [360, 380], ancho = 250;
    function curva(x) { return forma === 'parabola' ? x * x / (4 * f) : 2 * f - Math.sqrt(Math.max(0, 4 * f * f - x * x)); }
    function deriv(x) { return forma === 'parabola' ? x / (2 * f) : x / Math.sqrt(Math.max(1e-6, 4 * f * f - x * x)); }
    function dibujar() {
      var W = L.W, Hh = L.H;
      var gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#1b2b4a'); gr.addColorStop(1, '#46638f');
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      P.pasto(g, 0, V[1] + 12, W, Hh - V[1] - 12, 3);
      var R0 = [V[0], V[1] - y], aciertos = 0, n = 15;
      for (var i = 0; i < n; i++) {
        var x = -ancho / 2 + 10 + i * (ancho - 20) / (n - 1);
        var px = V[0] + x, py = V[1] - curva(x);
        // rayo incidente con pulsos
        g.save(); g.strokeStyle = 'rgba(255,230,120,.8)'; g.lineWidth = 1.6; g.setLineDash([10, 8]); g.lineDashOffset = -tt * 60;
        g.beginPath(); g.moveTo(px, 0); g.lineTo(px, py); g.stroke(); g.restore();
        // reflejado: d = (0,1) hacia abajo en pantalla; normal de la curva
        var m = deriv(x), nn = [-m, 1], l = Math.hypot(nn[0], nn[1]); nn = [nn[0] / l, nn[1] / l];
        var d = [0, -1], dot = d[0] * nn[0] + d[1] * nn[1], r = [d[0] - 2 * dot * nn[0], d[1] - 2 * dot * nn[1]];
        var rs = [r[0], -r[1]];                       // a pantalla (y hacia abajo)
        var t = Math.abs(rs[1]) < 1e-6 ? -1 : (R0[1] - py) / rs[1];
        var hit = [px + rs[0] * Math.max(0, t), R0[1]];
        var ok = Math.abs(hit[0] - R0[0]) < 9 && t > 0;
        if (ok) aciertos++;
        g.save(); g.strokeStyle = ok ? 'rgba(120,255,170,.9)' : 'rgba(255,170,90,.7)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + rs[0] * 420, py + rs[1] * 420); g.stroke(); g.restore();
      }
      // plato
      g.save(); g.lineWidth = 7; g.strokeStyle = '#d8dde2'; g.beginPath();
      for (var k = -ancho / 2; k <= ancho / 2; k += 4) { var yy = V[1] - curva(k); if (k === -ancho / 2) g.moveTo(V[0] + k, yy); else g.lineTo(V[0] + k, yy); }
      g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8a949b'; g.stroke(); g.restore();
      g.fillStyle = '#6b7378'; g.fillRect(V[0] - 6, V[1], 12, 14);
      P.linea(g, [V[0], 20], [V[0], V[1]], 'rgba(255,255,255,.35)', 1, [3, 5]);
      // receptor
      g.fillStyle = '#e0e4e8'; g.beginPath(); g.arc(R0[0], R0[1], 9, 0, 7); g.fill(); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(R0[0], R0[1], 4, 0, 7); g.fill();
      P.manija(g, R0, '#9cc8ff');
      if (forma === 'parabola') { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(V[0], V[1] - f, 3, 0, 7); g.fill(); }
      // barras de señal
      var pct = aciertos / n;
      for (var b2 = 0; b2 < 5; b2++) { g.fillStyle = b2 < Math.round(pct * 5) ? '#78f0a8' : 'rgba(255,255,255,.2)'; g.fillRect(610 + b2 * 16, 70 - b2 * 9, 11, 16 + b2 * 9); }
      P.rotulo(g, 'señal ' + Math.round(pct * 100) + ' %', 650, 104, pct > .9 ? C.verde : C.ambar);
      P.rotulo(g, 'plato ' + (forma === 'parabola' ? 'parabólico' : 'circular'), 120, 30, C.teal);
      if (pct > .9 && forma === 'parabola' && !E.logrado) E.lograr('¡Señal completa! El receptor está en el foco: a ' + P.fmt(f / 10, 1) + ' unidades del vértice.');
    }
    L.dibujar = dibujar;
    P.arrastre(L, function () { return [{ p: [V[0], V[1] - y], mover: function (p) { y = P.clamp(V[1] - p[1], 20, 330); } }]; }, dibujar);
    E.boton('Cambiar a plato circular', function () { forma = forma === 'parabola' ? 'circulo' : 'parabola'; this.textContent = forma === 'parabola' ? 'Cambiar a plato circular' : 'Volver al plato parabólico'; dibujar(); }, true);
    E.deslizador('Profundidad del plato (distancia focal)', 45, 110, 1, f, function (v) { f = v; dibujar(); });
    P.cuandoVisible(el, function (t) { tt = t; dibujar(); });
  };

  /* ===== Capítulo 8 · La tumba de Arquímedes ===== */
  R['la-tumba-de-arquimedes'] = function (el) {
    var E = P.Escena(el, {
      reto: '¿Qué fracción del cilindro ocupa la esfera?',
      sub: 'Primero apueste. Después llene el cilindro con la esfera adentro, saque la esfera y mire hasta dónde baja el agua.',
      ratio: 0.6,
      idea: 'Con radio r: cilindro π r²·2r = 2π r³; esfera (4/3)π r³; cono (2/3)π r³. La esfera es <b>2/3</b> del cilindro, y el cono 1/3: <b>cono + esfera = cilindro</b>. Arquímedes lo obtuvo comparando secciones (Cavalieri). Las superficies guardan la misma razón: 4π r² frente a 6π r².'
    });
    var L = E.L, g = E.g, nivel = 0, esfera = true, fase = 0, apuesta = null;
    var cx = 300, base = 360, r = 120, hcil = 2 * r, ex = 0.32;    // elipse de perspectiva
    function dibujar() {
      var W = L.W, Hh = L.H;
      // fondo: piedra de la tumba con maleza
      var gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#dcd3c2'); gr.addColorStop(1, '#b9ae98');
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      P.pasto(g, 0, Hh - 30, W, 30, 17);
      var top = base - hcil;
      // agua
      var hn = nivel * hcil;
      if (hn > 0) {
        g.fillStyle = 'rgba(70,150,200,.55)';
        g.beginPath(); g.moveTo(cx - r, base); g.lineTo(cx - r, base - hn); g.ellipse(cx, base - hn, r, r * ex, 0, Math.PI, 0, false); g.lineTo(cx + r, base); g.ellipse(cx, base, r, r * ex, 0, 0, Math.PI, false); g.fill();
        g.fillStyle = 'rgba(140,200,235,.7)'; g.beginPath(); g.ellipse(cx, base - hn, r, r * ex, 0, 0, 7); g.fill();
      }
      // esfera con luz
      if (esfera) {
        var sg = g.createRadialGradient(cx - 40, base - r - 45, 10, cx, base - r, r);
        sg.addColorStop(0, '#fff6dc'); sg.addColorStop(.5, '#e0b860'); sg.addColorStop(1, '#8f6a22');
        g.fillStyle = sg; g.beginPath(); g.arc(cx, base - r, r - 2, 0, 7); g.fill();
        if (hn > 0) { g.fillStyle = 'rgba(70,150,200,.35)'; g.save(); g.beginPath(); g.rect(cx - r, base - hn, 2 * r, hn); g.clip(); g.beginPath(); g.arc(cx, base - r, r - 2, 0, 7); g.fill(); g.restore(); }
      }
      // cilindro de vidrio
      g.save(); g.strokeStyle = 'rgba(60,80,90,.85)'; g.lineWidth = 2.2;
      g.beginPath(); g.ellipse(cx, top, r, r * ex, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(cx - r, top); g.lineTo(cx - r, base); g.moveTo(cx + r, top); g.lineTo(cx + r, base); g.stroke();
      g.beginPath(); g.ellipse(cx, base, r, r * ex, 0, 0, Math.PI); g.stroke();
      g.setLineDash([5, 5]); g.beginPath(); g.ellipse(cx, base, r, r * ex, 0, Math.PI, 2 * Math.PI); g.stroke();
      g.restore();
      var vg = g.createLinearGradient(cx - r, 0, cx + r, 0); vg.addColorStop(0, 'rgba(255,255,255,.35)'); vg.addColorStop(.2, 'rgba(255,255,255,0)'); vg.addColorStop(.8, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(255,255,255,.25)');
      g.fillStyle = vg; g.fillRect(cx - r, top, 2 * r, hcil);
      // marcas de tercios
      for (var k = 1; k < 3; k++) { var yy = base - k * hcil / 3; P.linea(g, [cx + r + 4, yy], [cx + r + 18, yy], '#3c4a52', 2); P.etiqueta(g, k + '/3', cx + r + 36, yy, { it: false, tam: 15 }); }
      P.rotulo(g, 'agua: ' + Math.round(nivel * 100) + ' % del cilindro', 560, 60, C.azul);
      if (!esfera && fase === 3) P.rotulo(g, 'la esfera ocupaba ' + Math.round((1 - nivel) * 100) + ' %', 560, 96, C.verde);
    }
    function animarNivel(a, b, ms, fin) { var t0 = performance.now(); (function paso(t) { var s = Math.min(1, (t - t0) / ms); nivel = a + (b - a) * s; dibujar(); if (s < 1) requestAnimationFrame(paso); else if (fin) fin(); })(t0); }
    L.dibujar = dibujar;
    var opc = P.h('div', 'pv-opc pv-fila');
    ['1/2', '2/3', '3/4'].forEach(function (t) {
      var b = P.h('button', 'pv-op', 'La esfera ocupa ' + t); b.type = 'button';
      b.addEventListener('click', function () { apuesta = t; Array.prototype.forEach.call(opc.children, function (x) { x.classList.toggle('elegida', x === b); }); E.mensaje('Apostó por ' + t + '. Ahora llene el cilindro.'); });
      opc.appendChild(b);
    });
    E.ctr.appendChild(opc);
    E.boton('💧 Llenar con la esfera adentro', function () { esfera = true; fase = 1; animarNivel(0, 1, 1800, function () { fase = 2; E.mensaje('Lleno. Ahora saque la esfera.'); }); });
    E.boton('Sacar la esfera', function () {
      if (fase < 2) { E.mensaje('Primero llene el cilindro.', 'mal'); return; }
      esfera = false; animarNivel(1, 1 / 3, 1400, function () {
        fase = 3; nivel = 1 / 3; dibujar();
        if (apuesta === '2/3') E.lograr('¡Bien apostado! El agua quedó en 1/3: la esfera ocupaba 2/3 del cilindro.');
        else E.lograr('El agua bajó hasta 1/3: la esfera ocupaba 2/3 del cilindro' + (apuesta ? ' (usted apostó ' + apuesta + ')' : '') + '.');
      });
    }, true);
    E.boton('Reiniciar', function () { nivel = 0; esfera = true; fase = 0; dibujar(); }, true);
    dibujar();
  };

  /* ===== Capítulo 9 · Una antena para tres pueblos ===== */
  R['una-antena-para-tres-pueblos'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Ubique la antena con el menor alcance que cubra los tres pueblos',
      sub: 'Arrastre la antena. El círculo es su alcance: la distancia al pueblo más lejano. Hágalo lo más pequeño posible. (Los pueblos también se mueven.)',
      ratio: 0.66,
      idea: 'Si la antena está a la misma distancia de <i>A</i> y <i>B</i>, está en la <b>mediatriz</b> de <i>AB</i>; si además equidista de <i>B</i> y <i>C</i>, está en la de <i>BC</i>. El cruce es el <b>circuncentro</b>. En coordenadas: igualar <i>d(P,A)² = d(P,B)²</i> y <i>d(P,B)² = d(P,C)²</i> da dos ecuaciones lineales; con A=(0,0), B=(8,0), C=(2,6): P=(4,2), alcance √20 ≈ 4,47 km. (Si el triángulo es obtuso, lo óptimo es el punto medio del lado mayor.)'
    });
    var L = E.L, g = E.g, s = 50, O = [110, 400];
    var V = [[0, 0], [8, 0], [2, 6]], An = [6, 4.5], ver = false;
    function X(p) { return [O[0] + p[0] * s, O[1] - p[1] * s]; }
    function M(q) { return [(q[0] - O[0]) / s, (O[1] - q[1]) / s]; }
    function radio(p) { return Math.max.apply(null, V.map(function (v) { return P.dist(p, v); })); }
    function optimo() {   // círculo mínimo que contiene los tres puntos
      var best = null;
      for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) { var m = [(V[i][0] + V[j][0]) / 2, (V[i][1] + V[j][1]) / 2]; if (radio(m) <= P.dist(m, V[i]) + 1e-9 && (!best || radio(m) < radio(best))) best = m; }
      if (best) return best;
      var a = V[0], b = V[1], c = V[2], d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
      var ux = ((a[0] * a[0] + a[1] * a[1]) * (b[1] - c[1]) + (b[0] * b[0] + b[1] * b[1]) * (c[1] - a[1]) + (c[0] * c[0] + c[1] * c[1]) * (a[1] - b[1])) / d;
      var uy = ((a[0] * a[0] + a[1] * a[1]) * (c[0] - b[0]) + (b[0] * b[0] + b[1] * b[1]) * (a[0] - c[0]) + (c[0] * c[0] + c[1] * c[1]) * (b[0] - a[0])) / d;
      return [ux, uy];
    }
    function dibujar() {
      var W = L.W, Hh = L.H;
      P.pasto(g, 0, 0, W, Hh, 31);
      // cuadrícula de mapa
      for (var i = -2; i <= 12; i++) { P.linea(g, X([i, -1]), X([i, 8]), 'rgba(255,255,255,.28)', 1); }
      for (var j = -1; j <= 8; j++) { P.linea(g, X([-2, j]), X([12, j]), 'rgba(255,255,255,.28)', 1); }
      P.linea(g, X([-2, 0]), X([12, 0]), 'rgba(255,255,255,.6)', 1.5); P.linea(g, X([0, -1]), X([0, 8]), 'rgba(255,255,255,.6)', 1.5);
      // caminos entre pueblos
      [[0, 1], [1, 2], [2, 0]].forEach(function (q) { P.linea(g, X(V[q[0]]), X(V[q[1]]), 'rgba(170,130,80,.65)', 6); });
      var ra = radio(An), c = X(An);
      g.fillStyle = 'rgba(25,85,160,.12)'; g.strokeStyle = 'rgba(25,85,160,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], ra * s, 0, 7); g.fill(); g.stroke();
      if (ver) {
        var o = optimo(), co = X(o);
        [[0, 1], [1, 2]].forEach(function (q) {
          var a = V[q[0]], b = V[q[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [-(b[1] - a[1]), b[0] - a[0]];
          P.linea(g, X([m[0] - d[0] * 2, m[1] - d[1] * 2]), X([m[0] + d[0] * 2, m[1] + d[1] * 2]), C.ambar, 1.8, [6, 5]);
        });
        g.fillStyle = C.ambar; g.beginPath(); g.arc(co[0], co[1], 5, 0, 7); g.fill();
      }
      ['A', 'B', 'C'].forEach(function (n, i) { pueblo(g, X(V[i])); P.etiqueta(g, n + ' (' + String(V[i][0]).replace('.', ',') + ', ' + String(V[i][1]).replace('.', ',') + ')', X(V[i])[0], X(V[i])[1] + 26, { tam: 15 }); });
      antena(g, c);
      var rmin = radio(optimo());
      P.rotulo(g, 'antena en (' + P.fmt(An[0], 2) + ', ' + P.fmt(An[1], 2) + ')', 590, 26, C.azul);
      P.rotulo(g, 'alcance: ' + P.fmt(ra, 2) + ' km', 590, 56, ra - rmin < 0.04 ? C.verde : C.ambar);
      if (ra - rmin < 0.04 && !E.logrado) E.lograr('¡Alcance mínimo: ' + P.fmt(rmin, 2) + ' km! La antena equidista de los tres pueblos.');
    }
    function pueblo(g, p) { P.sombraSuave(g, function () { g.fillStyle = '#f1e7d2'; g.fillRect(p[0] - 12, p[1] - 8, 11, 10); g.fillRect(p[0] + 2, p[1] - 12, 11, 14); }); g.fillStyle = '#b34a2a'; g.fillRect(p[0] - 13, p[1] - 11, 13, 4); g.fillRect(p[0] + 1, p[1] - 15, 13, 4); }
    function antena(g, p) {
      P.linea(g, [p[0] - 9, p[1] + 4], [p[0], p[1] - 34], '#5b6268', 2.5); P.linea(g, [p[0] + 9, p[1] + 4], [p[0], p[1] - 34], '#5b6268', 2.5);
      P.linea(g, [p[0] - 6, p[1] - 8], [p[0] + 6, p[1] - 8], '#5b6268', 1.5); P.linea(g, [p[0] - 4, p[1] - 20], [p[0] + 4, p[1] - 20], '#5b6268', 1.5);
      g.fillStyle = '#e74c3c'; g.beginPath(); g.arc(p[0], p[1] - 36, 4, 0, 7); g.fill();
      P.manija(g, p);
    }
    L.dibujar = dibujar;
    P.arrastre(L, function () {
      var m = [{ p: X(An), mover: function (q) { An = M(q); An = [Math.round(An[0] * 20) / 20, Math.round(An[1] * 20) / 20]; } }];
      V.forEach(function (v, i) { m.push({ p: X(v), r: 16, mover: function (q) { var t = M(q); V[i] = [Math.round(t[0] * 2) / 2, Math.round(t[1] * 2) / 2]; } }); });
      return m;
    }, dibujar);
    E.boton('Mostrar las mediatrices', function () { ver = !ver; this.textContent = ver ? 'Ocultar las mediatrices' : 'Mostrar las mediatrices'; dibujar(); }, true);
    E.boton('Pueblos del libro', function () { V = [[0, 0], [8, 0], [2, 6]]; dibujar(); }, true);
    dibujar();
  };

  /* ===== Capítulo 10 · ¿Cómo sabe un GPS dónde está? (versión en el plano) ===== */
  R['como-sabe-un-gps-donde-esta'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Encuentre al receptor con las distancias de los satélites',
      sub: 'Cada satélite dice a qué distancia está el receptor: un círculo. Encienda los satélites uno por uno y toque el mapa donde crea que está. (En el plano bastan tres; en el espacio, cuatro esferas.)',
      ratio: 0.62,
      idea: 'Con un satélite el receptor está en una circunferencia (en el espacio, una esfera); con dos, en sus dos puntos de corte; el tercero decide cuál. Algebraicamente, restar las ecuaciones (x−a)²+(y−b)² = r² de dos satélites elimina los cuadrados y deja una ecuación <b>lineal</b>: la recta por los dos puntos de corte. Dos restas dan dos rectas, y su intersección es el receptor.'
    });
    var L = E.L, g = E.g, sats = [[120, 90], [600, 110], [360, 380]], Rx = null, enc = 0, marca = null, tt = 0;
    function nuevo() { Rx = [200 + Math.random() * 320, 150 + Math.random() * 160]; enc = 0; marca = null; E.mensaje(''); }
    function dibujar() {
      var W = L.W, Hh = L.H;
      // mapa estilizado: tierra y mar
      g.fillStyle = '#cfe3ee'; g.fillRect(0, 0, W, Hh);
      g.fillStyle = '#e7dfc8'; g.beginPath(); g.moveTo(80, 60); g.bezierCurveTo(300, 20, 520, 80, 650, 160); g.bezierCurveTo(690, 300, 520, 410, 330, 390); g.bezierCurveTo(140, 370, 40, 220, 80, 60); g.fill();
      g.strokeStyle = 'rgba(150,130,90,.35)'; g.lineWidth = 1; for (var k = 0; k < 6; k++) { g.beginPath(); g.ellipse(360, 230, 60 + k * 40, 40 + k * 26, .2, 0, 7); g.stroke(); }
      for (var i = 0; i < enc; i++) {
        var d = P.dist(sats[i], Rx), pulso = (tt * 0.6 + i * .3) % 1;
        g.strokeStyle = ['#c0392b', '#1955a0', '#7a3e9a'][i]; g.lineWidth = 2.2; g.beginPath(); g.arc(sats[i][0], sats[i][1], d, 0, 7); g.stroke();
        g.globalAlpha = 1 - pulso; g.lineWidth = 1.2; g.beginPath(); g.arc(sats[i][0], sats[i][1], d * pulso, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
      sats.forEach(function (s, i) { satelite(g, s, i < enc, ['#c0392b', '#1955a0', '#7a3e9a'][i]); });
      if (marca) { g.strokeStyle = '#1d2420'; g.lineWidth = 2.5; P.linea(g, [marca[0] - 8, marca[1] - 8], [marca[0] + 8, marca[1] + 8], '#1d2420', 2.5); P.linea(g, [marca[0] - 8, marca[1] + 8], [marca[0] + 8, marca[1] - 8], '#1d2420', 2.5); }
      if (E.logrado || (marca && enc === 3)) { g.fillStyle = '#006633'; g.beginPath(); g.arc(Rx[0], Rx[1], 7, 0, 7); g.fill(); }
    }
    function satelite(g, p, on, col) {
      g.save(); g.translate(p[0], p[1]);
      g.fillStyle = '#2f5d8a'; g.fillRect(-26, -6, 16, 12); g.fillRect(10, -6, 16, 12);
      g.fillStyle = on ? col : '#9aa3a8'; g.fillRect(-9, -9, 18, 18);
      g.restore();
    }
    L.dibujar = dibujar;
    L.c.addEventListener('click', function (e) {
      marca = L.punto(e);
      var err = P.dist(marca, Rx);
      if (enc < 2) E.mensaje('Con ' + enc + ' satélite' + (enc === 1 ? '' : 's') + ' todavía hay muchos lugares posibles. Encienda otro.', 'mal');
      else if (err < 14) E.lograr('¡Ahí está! ' + (enc === 2 ? 'Le atinó a uno de los dos cortes: con el tercer satélite no hay duda.' : 'Los tres círculos se cortan en un solo punto.'));
      else E.mensaje('No. El receptor tiene que estar en ' + (enc === 2 ? 'uno de los dos puntos de corte' : 'el punto común de los tres círculos') + '.', 'mal');
      dibujar();
    });
    E.boton('📡 Encender otro satélite', function () { if (enc < 3) enc++; dibujar(); });
    E.boton('Otro receptor', function () { nuevo(); dibujar(); }, true);
    nuevo();
    P.cuandoVisible(el, function (t) { tt = t; dibujar(); });
  };

  /* ===== Capítulo 1 · La diagonal del cuadrado ===== */
  R['la-diagonal-del-cuadrado'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Busque una unidad que mida exactamente el lado y la diagonal',
      sub: 'El lado mide n unidades. Cambie n (la unidad se hace más pequeña) y mire cuánto sobra de la diagonal. ¿Llega a cero alguna vez?',
      ratio: 0.55,
      idea: 'Si una unidad midiera el lado n veces y la diagonal m veces exactas, sería m² = 2n² (Pitágoras), y √2 = m/n sería racional. La demostración por <b>reducción al absurdo</b> del capítulo muestra que eso es imposible. Lo que sobra nunca es cero; las fracciones 7/5, 17/12, 41/29, 99/70… se acercan cada vez más sin llegar.'
    });
    var L = E.L, g = E.g, n = 5, mejor = [];
    function dibujar() {
      var W = L.W, Hh = L.H, lado = 270, x0 = 60, y0 = 360;
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, Hh);
      // cuadrado con la cuadrícula de la unidad
      var u = lado / n;
      g.fillStyle = 'rgba(0,102,51,.07)'; g.fillRect(x0, y0 - lado, lado, lado);
      if (n <= 60) { g.strokeStyle = 'rgba(0,102,51,.22)'; g.lineWidth = 1; for (var i = 1; i < n; i++) { P.linea(g, [x0 + i * u, y0], [x0 + i * u, y0 - lado], 'rgba(0,102,51,.18)', 1); P.linea(g, [x0, y0 - i * u], [x0 + lado, y0 - i * u], 'rgba(0,102,51,.18)', 1); } }
      g.strokeStyle = C.verdeO; g.lineWidth = 2.4; g.strokeRect(x0, y0 - lado, lado, lado);
      // diagonal con marcas de la unidad
      var d = n * Math.SQRT2, m = Math.floor(d), resto = d - m;
      P.linea(g, [x0, y0], [x0 + lado, y0 - lado], C.ambar, 3);
      var ux = u / Math.SQRT2;
      for (var k = 1; k <= Math.min(m, 140); k++) { var p = [x0 + k * ux, y0 - k * ux]; P.linea(g, [p[0] - 4, p[1] - 4], [p[0] + 4, p[1] + 4], '#8a5600', 1.5); }
      // lupa del pedazo que sobra
      var fin = [x0 + m * ux, y0 - m * ux];
      g.save(); g.strokeStyle = C.rojo; g.lineWidth = 6; g.beginPath(); g.moveTo(fin[0], fin[1]); g.lineTo(x0 + lado, y0 - lado); g.stroke(); g.restore();
      P.rotulo(g, 'lado = ' + n + ' unidades', x0 + lado / 2, y0 + 22, C.verdeO);
      P.rotulo(g, 'diagonal = ' + m + ' unidades y sobra ' + P.fmt(resto, 4), 520, 90, C.ambar);
      // barra del sobrante
      g.fillStyle = '#eee'; g.fillRect(400, 130, 240, 18); g.fillStyle = C.rojo; g.fillRect(400, 130, 240 * resto, 18);
      P.rotulo(g, 'lo que sobra (de una unidad)', 520, 168, C.rojo);
      // mejores aproximaciones
      g.font = '14px system-ui'; g.fillStyle = '#34413a'; g.textAlign = 'left';
      g.fillText('Las veces que más cerca se llegó:', 400, 218);
      mejor.slice(-6).forEach(function (q, i) { g.fillText('n = ' + q[0] + ':  sobra ' + P.fmt(q[1], 5) + ' (o falta ' + P.fmt(1 - q[1], 5) + ')', 400, 244 + i * 22); });
    }
    L.dibujar = dibujar;
    E.deslizador('n (lado en unidades)', 1, 1000, 1, n, function (v) {
      n = v; var r = (n * Math.SQRT2) % 1, c = Math.min(r, 1 - r);
      if (!mejor.length || c < Math.min(mejor[mejor.length - 1][1], 1 - mejor[mejor.length - 1][1])) mejor.push([n, r]);
      if (mejor.length >= 5 && !E.logrado) E.lograr('Por más pequeña que sea la unidad, siempre sobra un pedazo. No es mala suerte: es un teorema.');
      dibujar();
    });
    dibujar();
  };

  /* ===== Apéndice A · Una curva por puntos dados ===== */
  R['una-curva-por-puntos-dados'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Ajuste la parábola para que pase por los tres puntos',
      sub: 'Mueva a, b y c de y = ax² + bx + c. Cada punto impone una ecuación lineal en a, b, c; el error se ve como las barras rojas.',
      ratio: 0.6,
      idea: 'Los puntos (1,2), (2,3), (3,6) dan a + b + c = 2, 4a + 2b + c = 3, 9a + 3b + c = 6: un sistema lineal. Su determinante es −2 ≠ 0, así que la solución es única y la regla de Cramer la da: a = 1, b = −2, c = 3.'
    });
    var L = E.L, g = E.g, a = 0.5, b = 0, c = 1, pts = [[1, 2], [2, 3], [3, 6]];
    var O = [120, 380], s = 50;
    function X(p) { return [O[0] + p[0] * s, O[1] - p[1] * s]; }
    function dibujar() {
      var W = L.W, Hh = L.H;
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, Hh);
      for (var i = -2; i <= 11; i++) P.linea(g, X([i, -1]), X([i, 8]), 'rgba(200,190,160,.4)', 1);
      for (var j = -1; j <= 8; j++) P.linea(g, X([-2, j]), X([11, j]), 'rgba(200,190,160,.4)', 1);
      P.linea(g, X([-2, 0]), X([11, 0]), '#666', 1.4); P.linea(g, X([0, -1]), X([0, 8]), '#666', 1.4);
      g.strokeStyle = C.teal; g.lineWidth = 3; g.beginPath();
      for (var x = -2; x <= 6; x += .05) { var q = X([x, a * x * x + b * x + c]); if (x === -2) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
      g.stroke();
      var err = 0;
      pts.forEach(function (p) {
        var y = a * p[0] * p[0] + b * p[0] + c, e = Math.abs(y - p[1]); err += e;
        P.linea(g, X(p), X([p[0], y]), C.rojo, 3);
        g.fillStyle = C.tinta; var q = X(p); g.beginPath(); g.arc(q[0], q[1], 6, 0, 7); g.fill();
        P.etiqueta(g, '(' + p[0] + ', ' + p[1] + ')', q[0] + 34, q[1] - 6, { tam: 15, it: false });
      });
      P.rotulo(g, 'y = ' + P.fmt(a, 2) + 'x² ' + (b < 0 ? '− ' : '+ ') + P.fmt(Math.abs(b), 2) + 'x ' + (c < 0 ? '− ' : '+ ') + P.fmt(Math.abs(c), 2), 540, 30, C.teal);
      P.rotulo(g, 'error total: ' + P.fmt(err, 2), 540, 62, err < 0.06 ? C.verde : C.rojo);
      if (err < 0.06 && !E.logrado) E.lograr('¡Pasa por los tres! a = 1, b = −2, c = 3, la única solución del sistema.');
    }
    L.dibujar = dibujar;
    E.deslizador('a', -1, 2, 0.05, a, function (v) { a = v; dibujar(); });
    E.deslizador('b', -4, 3, 0.05, b, function (v) { b = v; dibujar(); });
    E.deslizador('c', -2, 6, 0.05, c, function (v) { c = v; dibujar(); });
    dibujar();
  };

  /* ===== Apéndice B · Una curva torcida ===== */
  R['una-curva-torcida'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Gire los ejes hasta enderezar la curva x² + xy + y² = 3',
      sub: 'Gire el sistema de coordenadas. Cuando los ejes nuevos coincidan con los ejes de simetría, el término en xy desaparece.',
      ratio: 0.62,
      idea: 'Al rotar los ejes un ángulo θ, el coeficiente del término mixto se vuelve B cos 2θ + (C − A) sen 2θ. Con A = C = 1, B = 1 se anula para θ = 45°. En los ejes nuevos la ecuación es (3/2)x′² + (1/2)y′² = 3: una <b>elipse</b> de semiejes √2 y √6.'
    });
    var L = E.L, g = E.g, th = 10, O = [360, 225], s = 58;
    function dibujar() {
      var W = L.W, Hh = L.H, t = P.rad(th);
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, Hh);
      for (var i = -7; i <= 7; i++) { P.linea(g, [O[0] + i * s, 0], [O[0] + i * s, Hh], 'rgba(200,190,160,.35)', 1); P.linea(g, [0, O[1] + i * s], [W, O[1] + i * s], 'rgba(200,190,160,.35)', 1); }
      P.linea(g, [0, O[1]], [W, O[1]], '#999', 1.2); P.linea(g, [O[0], 0], [O[0], Hh], '#999', 1.2);
      // curva
      g.fillStyle = 'rgba(0,102,51,.1)'; g.strokeStyle = C.verde; g.lineWidth = 3; g.beginPath();
      for (var k = 0; k <= 200; k++) {
        var a = k / 200 * 2 * Math.PI, u = Math.sqrt(2) * Math.cos(a), v = Math.sqrt(6) * Math.sin(a);
        var x = (u - v) / Math.SQRT2, y = (u + v) / Math.SQRT2, q = [O[0] + x * s, O[1] - y * s];
        if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
      }
      g.fill(); g.stroke();
      // ejes girados
      var ex = [Math.cos(t), -Math.sin(t)], ey = [Math.sin(t), Math.cos(t)], Lg = 320;
      P.linea(g, [O[0] - ex[0] * Lg, O[1] - ex[1] * Lg], [O[0] + ex[0] * Lg, O[1] + ex[1] * Lg], C.ambar, 2.4);
      P.linea(g, [O[0] + ey[0] * Lg, O[1] + ey[1] * Lg], [O[0] - ey[0] * Lg, O[1] - ey[1] * Lg], C.ambar, 2.4);
      P.etiqueta(g, 'x′', O[0] + ex[0] * 300 + 10, O[1] + ex[1] * 300 - 12, { col: '#8a5600' });
      P.etiqueta(g, 'y′', O[0] - ey[0] * 200 + 14, O[1] - ey[1] * 200, { col: '#8a5600' });
      var A = 1 + 0, B = 1, Cc = 1, Bp = B * Math.cos(2 * t) + (Cc - A) * Math.sin(2 * t);
      var Ap = A * Math.cos(t) * Math.cos(t) + B * Math.sin(t) * Math.cos(t) + Cc * Math.sin(t) * Math.sin(t);
      var Cp = A * Math.sin(t) * Math.sin(t) - B * Math.sin(t) * Math.cos(t) + Cc * Math.cos(t) * Math.cos(t);
      P.rotulo(g, P.fmt(Ap, 2) + ' x′² ' + (Bp < 0 ? '− ' : '+ ') + P.fmt(Math.abs(Bp), 2) + ' x′y′ + ' + P.fmt(Cp, 2) + ' y′² = 3', 360, 26, Math.abs(Bp) < 0.02 ? C.verde : '#8a5600');
      if (Math.abs(Bp) < 0.02 && !E.logrado) E.lograr('¡Enderezada! Con θ = 45° queda (3/2)x′² + (1/2)y′² = 3: una elipse.');
    }
    L.dibujar = dibujar;
    E.deslizador('Giro de los ejes θ', 0, 90, 0.5, th, function (v) { th = v; dibujar(); }, '°');
    dibujar();
  };
})();
