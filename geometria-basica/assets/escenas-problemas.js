/* Geometría Básica — escenas de los problemas (parte 1): plano y semejanza. */
(function () {
  'use strict';
  if (!window.PV) return;
  var P = window.PV, R = P.reg, C = P.COL;

  /* ===== Capítulo 6 · Tales y la pirámide ===== */
  R['tales-y-la-piramide'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Mida la Gran Pirámide sin subirse a ella',
      sub: 'Mueva el sol: las sombras cambian. Use las medidas del bastón y de la sombra para calcular la altura.',
      ratio: 0.56,
      idea: 'Los rayos del sol son paralelos, así que el bastón y su sombra forman un triángulo <b>semejante</b> al que forman la altura de la pirámide y su sombra (medida desde el centro de la base): <i>altura/sombra</i> es la misma razón para los dos. Por eso la respuesta no depende de la hora: con el sol que ponga, <i>H</i> = 2 · (115 + sombra que sobresale) / (sombra del bastón) = 146 m.'
    });
    var L = E.L, g = E.g, elev = 38.66, ver = false;
    var s = 1.25, x0 = 120, suelo = 330;          // escala px/m, borde izquierdo de la base, suelo
    var H = 146, b = 230;
    function dibujar() {
      var W = L.W, Hh = L.H, e = P.rad(elev), t = 1 / Math.tan(e);
      P.cielo(g, W, suelo, elev < 22);
      // sol: a la izquierda, sus rayos van hacia la derecha
      P.arena(g, suelo, W, Hh, 11);
      // dunas lejanas
      g.fillStyle = 'rgba(214,176,112,.55)';
      g.beginPath(); g.moveTo(0, suelo); g.quadraticCurveTo(200, suelo - 26, 420, suelo); g.quadraticCurveTo(600, suelo - 18, W, suelo); g.fill();
      var cx = x0 + b / 2 * s, apex = [cx, suelo - H * s];
      var kk = Math.min((apex[0] - 40) / Math.cos(e), (apex[1] - 30) / Math.sin(e));
      P.sol(g, apex[0] - kk * Math.cos(e), apex[1] - kk * Math.sin(e), 17);
      // sombra de la pirámide (desde el centro de la base, hacia la derecha)
      var sombra = H * t, fuera = sombra - b / 2;
      g.fillStyle = 'rgba(70,50,25,.32)';
      g.beginPath(); g.moveTo(x0 + b * s, suelo + 2); g.lineTo(cx + sombra * s, suelo + 8); g.lineTo(x0 + b * s, suelo + 16); g.closePath(); g.fill();
      if (fuera <= 0) { g.fillStyle = 'rgba(70,50,25,0)'; }
      // pirámide: cara iluminada y cara en sombra
      var gr = g.createLinearGradient(x0, 0, cx, 0); gr.addColorStop(0, '#f1d9a4'); gr.addColorStop(1, '#e2bf7d');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, suelo); g.lineTo(apex[0], apex[1]); g.lineTo(cx + 18, suelo + 10); g.closePath(); g.fill();
      var gr2 = g.createLinearGradient(cx, 0, x0 + b * s, 0); gr2.addColorStop(0, '#b98b4c'); gr2.addColorStop(1, '#9c723a');
      g.fillStyle = gr2; g.beginPath(); g.moveTo(apex[0], apex[1]); g.lineTo(x0 + b * s, suelo); g.lineTo(cx + 18, suelo + 10); g.closePath(); g.fill();
      // hiladas de piedra
      g.strokeStyle = 'rgba(120,85,40,.22)'; g.lineWidth = 1;
      for (var k = 1; k < 14; k++) { var yy = suelo - k * H * s / 14, f = k / 14; g.beginPath(); g.moveTo(lerp(x0, apex[0], f), yy); g.lineTo(lerp(cx + 18, apex[0], f), yy + 10 * (1 - f)); g.lineTo(lerp(x0 + b * s, apex[0], f), yy); g.stroke(); }
      // bastón de Tales y su sombra, con lupa
      var bx = 590, bh = 2, sb = bh * t;
      var lz = [600, 120], lr = 78, zoom = 18;
      g.save(); g.beginPath(); g.arc(lz[0], lz[1], lr, 0, 7); g.clip();
      P.cielo(g, L.W, L.H, elev < 22); P.arena(g, lz[1] + 26, L.W, L.H, 5);
      var pie = [lz[0] - 30, lz[1] + 30];
      g.fillStyle = 'rgba(70,50,25,.35)'; g.fillRect(pie[0], pie[1] - 2, sb * zoom, 5);
      P.linea(g, pie, [pie[0], pie[1] - bh * zoom], '#6b4a24', 4);
      P.persona(g, pie[0] - 16, pie[1], 0.9, '#2f6e8f');
      if (ver) { g.fillStyle = 'rgba(196,120,0,.2)'; g.beginPath(); g.moveTo(pie[0], pie[1]); g.lineTo(pie[0], pie[1] - bh * zoom); g.lineTo(pie[0] + sb * zoom, pie[1]); g.closePath(); g.fill(); }
      P.rotulo(g, 'sombra ' + P.fmt(sb, 2) + ' m', pie[0] + sb * zoom / 2 + 6, pie[1] + 20);
      P.rotulo(g, 'bastón 2 m', pie[0] + 2, pie[1] - bh * zoom - 16, C.teal);
      g.restore();
      g.save(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.beginPath(); g.arc(lz[0], lz[1], lr, 0, 7); g.stroke(); g.restore();
      P.linea(g, [bx, suelo], [bx, suelo - 3], '#6b4a24', 2);
      P.linea(g, [lz[0] - 40, lz[1] + 70], [bx, suelo - 4], 'rgba(138,106,58,.6)', 1.2, [4, 4]);
      // rayos del sol
      g.save(); g.strokeStyle = 'rgba(255,200,60,.55)'; g.lineWidth = 1.4; g.setLineDash([6, 7]);
      g.beginPath(); g.moveTo(apex[0] - kk * Math.cos(e), apex[1] - kk * Math.sin(e)); g.lineTo(cx + sombra * s, suelo + 8); g.stroke(); g.restore();
      if (ver) {
        g.fillStyle = 'rgba(196,120,0,.18)'; g.strokeStyle = C.ambar; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx, suelo + 8); g.lineTo(apex[0], apex[1]); g.lineTo(cx + sombra * s, suelo + 8); g.closePath(); g.fill(); g.stroke();
        P.linea(g, [cx, suelo + 8], apex, C.ambar, 2, [5, 4]);
        P.etiqueta(g, 'H', cx - 14, (suelo + apex[1]) / 2, { col: C.ambar });
      }
      // medidas
      P.linea(g, [x0, suelo + 30], [x0 + b * s, suelo + 30], '#5a4a30', 1.2);
      P.rotulo(g, 'base 230 m', x0 + b * s / 2, suelo + 30);
      if (fuera > 0) {
        P.linea(g, [x0 + b * s, suelo + 52], [cx + sombra * s, suelo + 52], C.ambar, 2);
        P.rotulo(g, 'sobresale ' + P.fmt(fuera, 1) + ' m', x0 + b * s + fuera * s / 2, suelo + 52);
      } else P.rotulo(g, 'la sombra no sale de la base: suba el sol menos', x0 + b * s + 60, suelo + 52, C.rojo);
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    L.dibujar = dibujar;
    E.deslizador('Altura del sol', 22, 62, 0.5, elev, function (v) { elev = v; dibujar(); }, '°');
    E.boton('Mostrar los triángulos', function () { ver = !ver; this.textContent = ver ? 'Ocultar los triángulos' : 'Mostrar los triángulos'; dibujar(); }, true);
    E.respuesta('Altura de la pirámide:', 146, 1.5, 'm', function (ok, v) {
      if (ok) E.lograr('¡Exacto! La pirámide mide unos 146 m. Cambie la altura del sol y compruebe que el cálculo siempre da lo mismo.');
      else E.mensaje('Todavía no. Pista: la sombra de la pirámide se mide desde el <b>centro</b> de la base (115 m) más lo que sobresale. Luego use la proporción bastón/sombra.', 'mal');
    });
    dibujar();
  };

  /* ===== Capítulo 7 · Eratóstenes ===== */
  R['eratostenes-mide-la-tierra'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Calcule la vuelta completa a la Tierra con una sombra',
      sub: 'Los rayos del sol llegan paralelos. Arrastre Alejandría por la superficie y observe el ángulo de la sombra y el ángulo en el centro.',
      ratio: 0.62,
      idea: 'Los rayos son paralelos y la varilla apunta al centro de la Tierra, así que el ángulo de la sombra en Alejandría y el ángulo central entre las dos ciudades son <b>alternos internos</b>: son iguales. Si 7,2° es 1/50 de la vuelta, el arco de 5000 estadios es 1/50 de la circunferencia: 50 · 5000 = 250 000 estadios.'
    });
    var L = E.L, g = E.g, th = 7.2, ver = false, tt = 0;
    var O = [300, 300], Rr = 190;
    function pt(a) { return [O[0] + Rr * Math.sin(P.rad(a)), O[1] - Rr * Math.cos(P.rad(a))]; }
    function dibujar() {
      var W = L.W, Hh = L.H;
      // espacio
      var gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#0f1d33'); gr.addColorStop(1, '#22365a');
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      var r = P.azar(9); g.fillStyle = 'rgba(255,255,255,.7)';
      for (var i = 0; i < 70; i++) g.fillRect(r() * W, r() * Hh, 1.3, 1.3);
      // Tierra con océano, continentes y sombra
      var tg = g.createRadialGradient(O[0] - 80, O[1] - 120, 30, O[0], O[1], Rr);
      tg.addColorStop(0, '#6fb3dc'); tg.addColorStop(1, '#1f5f8e');
      g.fillStyle = tg; g.beginPath(); g.arc(O[0], O[1], Rr, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(O[0], O[1], Rr, 0, 7); g.clip();
      g.fillStyle = '#c9a66b'; g.beginPath(); g.ellipse(O[0] + 10, O[1] - 160, 60, 30, -0.2, 0, 7); g.fill();
      g.fillStyle = '#9dbb6c'; g.beginPath(); g.ellipse(O[0] - 90, O[1] - 60, 40, 26, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(O[0] + 80, O[1] + 40, 50, 30, -0.4, 0, 7); g.fill();
      var sg = g.createLinearGradient(O[0] - Rr, 0, O[0] + Rr, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,20,.45)');
      g.fillStyle = sg; g.fillRect(O[0] - Rr, O[1] - Rr, 2 * Rr, 2 * Rr);
      g.restore();
      // rayos del sol: verticales hacia abajo, animados
      for (var k = 0; k < 9; k++) {
        var x = 30 + k * 80;
        g.save(); g.strokeStyle = 'rgba(255,214,90,.75)'; g.lineWidth = 2; g.setLineDash([14, 10]); g.lineDashOffset = -tt * 40;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 60); g.stroke(); g.restore();
      }
      P.sol(g, 640, 34, 14);
      P.etiqueta(g, 'rayos del sol (paralelos)', 560, 74, { tam: 14, it: false, col: '#ffe8a3', halo: 'rgba(15,29,51,.9)' });
      var Sie = pt(0), Ale = pt(-th);
      // rayos que llegan a cada ciudad
      P.linea(g, [Sie[0], 10], Sie, 'rgba(255,214,90,.95)', 2.2);
      P.linea(g, [Ale[0], 10], Ale, 'rgba(255,214,90,.95)', 2.2);
      // pozo de Siena iluminado
      g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(Sie[0], Sie[1] + 4, 5, 0, 7); g.fill();
      // varilla en Alejandría (apunta al centro) y su sombra
      var u = [(Ale[0] - O[0]) / Rr, (Ale[1] - O[1]) / Rr], tope = [Ale[0] + u[0] * 64, Ale[1] + u[1] * 64];
      var largoS = 64 * Math.tan(P.rad(th));
      var tang = [-u[1], u[0]];          // a lo largo de la superficie hacia Siena
      P.linea(g, Ale, [Ale[0] + tang[0] * largoS, Ale[1] + tang[1] * largoS], 'rgba(10,10,20,.75)', 5);
      P.linea(g, Ale, tope, '#f4e6c8', 3.5);
      // ángulo en la varilla
      g.save(); g.strokeStyle = '#ffcf4a'; g.lineWidth = 2;
      g.beginPath(); g.arc(tope[0], tope[1], 22, Math.PI / 2, Math.atan2(Ale[1] - tope[1], Ale[0] - tope[0]), true); g.stroke(); g.restore();
      // ángulo central
      if (ver) {
        P.linea(g, O, Sie, '#ffcf4a', 2, [6, 5]); P.linea(g, O, Ale, '#ffcf4a', 2, [6, 5]);
        g.save(); g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.5; g.beginPath(); g.arc(O[0], O[1], 56, -Math.PI / 2 - P.rad(th), -Math.PI / 2); g.stroke(); g.restore();
        P.etiqueta(g, P.fmt(th, 1) + '°', O[0] - 16, O[1] - 76, { col: '#ffe08a', halo: 'rgba(15,29,51,.9)', it: false, tam: 16 });
        P.linea(g, Ale, [Ale[0], O[1] - Rr - 60], 'rgba(255,214,90,.5)', 1, [3, 4]);
      }
      // arco entre ciudades
      g.save(); g.strokeStyle = '#ff8f5a'; g.lineWidth = 4; g.beginPath(); g.arc(O[0], O[1], Rr + 6, -Math.PI / 2 - P.rad(th), -Math.PI / 2); g.stroke(); g.restore();
      P.etiqueta(g, 'Siena', Sie[0] + 38, Sie[1] + 18, { col: '#fff', halo: 'rgba(15,29,51,.9)', it: false, tam: 16 });
      P.etiqueta(g, 'Alejandría', Ale[0] - 64, Ale[1] + 10, { col: '#fff', halo: 'rgba(15,29,51,.9)', it: false, tam: 16 });
      P.manija(g, Ale, '#9cc8ff');
      P.rotulo(g, '5000 estadios', (Sie[0] + Ale[0]) / 2 - 30, Math.min(Sie[1], Ale[1]) - 92);
      P.rotulo(g, 'sombra: ' + P.fmt(th, 1) + '° = 1/' + P.fmt(360 / th, 1) + ' de vuelta', 590, 300, C.teal);
      P.rotulo(g, '(el dibujo exagera los ángulos)', 590, 330, '#5a6a8a');
    }
    L.dibujar = dibujar;
    P.arrastre(L, function () { return [{ p: pt(-th), mover: function (p) { var a = Math.atan2(p[0] - O[0], O[1] - p[1]) * 180 / Math.PI; th = P.clamp(-a, 2, 25); E.ultimo = th; } }]; }, dibujar);
    E.boton('Mostrar el ángulo en el centro', function () { ver = !ver; this.textContent = ver ? 'Ocultar el ángulo en el centro' : 'Mostrar el ángulo en el centro'; dibujar(); }, true);
    E.boton('Volver a 7,2°', function () { th = 7.2; dibujar(); }, true);
    E.respuesta('Con 7,2° y 5000 estadios, la vuelta mide', 250000, 500, 'estadios', function (ok) {
      if (ok) E.lograr('¡Así lo calculó Eratóstenes: 250 000 estadios, unos 40 000 km si el estadio medía unos 160 m!');
      else E.mensaje('Pista: 7,2° es una fracción de los 360° de la vuelta. El arco de 5000 estadios es la misma fracción de la circunferencia.', 'mal');
    });
    P.cuandoVisible(el, function (t) { tt = t; dibujar(); });
  };

  /* ===== Capítulo 3 · La distancia a un barco ===== */
  R['la-distancia-a-un-barco'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Mida la distancia al barco sin mojarse',
      sub: 'Usted está en A. 1) Camine por la playa y clave la estaca B. 2) La estaca C queda en el punto medio. 3) Desde B camine tierra adentro, en ángulo recto, hasta ver el barco alineado con C.',
      ratio: 0.66,
      idea: 'Los triángulos <i>SAC</i> y <i>DBC</i> tienen <i>AC = BC</i>, ángulos rectos en <i>A</i> y en <i>B</i>, y los ángulos en <i>C</i> opuestos por el vértice. Por <b>A-L-A</b> son congruentes, así que <i>BD = AS</i>: la distancia al barco se mide en tierra firme.'
    });
    var L = E.L, g = E.g, tt = 0, ok = false;
    var costa = 200, escala = 2.2;           // px por metro
    var A = [180, costa], S = [180, 60], B = [330, costa], D = [330, 340];
    function nuevoBarco() { S = [140 + Math.random() * 120, 40 + Math.random() * 70]; A = [S[0], costa]; B = [A[0] + 150, costa]; D = [B[0], costa + 60]; ok = false; E.mensaje(''); }
    function Cm() { return [(A[0] + B[0]) / 2, costa]; }
    function dibujar() {
      var W = L.W, Hh = L.H;
      P.agua(g, 0, 0, W, costa - 6, tt, false);
      // espuma de la orilla
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.beginPath(); g.moveTo(0, costa - 6);
      for (var x = 0; x <= W; x += 10) g.lineTo(x, costa - 6 + Math.sin(x / 18 + tt * 2) * 3);
      g.lineTo(W, costa + 4); g.lineTo(0, costa + 4); g.fill();
      P.arena(g, costa, W, Hh, 4);
      // barco
      barco(g, S[0], S[1], tt);
      var c = Cm();
      // cuerdas y estacas
      P.linea(g, A, B, '#8a6a3a', 2);
      P.linea(g, B, D, '#8a6a3a', 2);
      escuadra(g, A, -1); escuadra(g, B, 1);
      // línea de mira desde D por C
      var dir = [c[0] - D[0], c[1] - D[1]], n = Math.hypot(dir[0], dir[1]); dir = [dir[0] / n, dir[1] / n];
      var tS = (S[1] - D[1]) / dir[1], X = [D[0] + dir[0] * tS, S[1]];
      var err = Math.abs(X[0] - S[0]);
      ok = err < 6;
      P.linea(g, D, X, ok ? 'rgba(0,102,51,.9)' : 'rgba(196,120,0,.85)', 2, [7, 6]);
      if (ok) P.linea(g, A, S, 'rgba(0,102,51,.6)', 2, [3, 5]);
      [['A', A, [-16, 18]], ['B', B, [16, 18]], ['C', c, [0, 22]], ['D', D, [18, 10]], ['S', S, [24, -14]]].forEach(function (q) {
        estaca(g, q[1], q[0] === 'S');
        P.etiqueta(g, q[0], q[1][0] + q[2][0], q[1][1] + q[2][1]);
      });
      P.persona(g, D[0] - 16, D[1] + 4, 1, '#2f6e8f');
      P.manija(g, B); P.manija(g, D);
      var bd = (D[1] - costa) / escala;
      P.rotulo(g, 'BD = ' + P.fmt(bd, 1) + ' m', D[0] + 70, (costa + D[1]) / 2, ok ? C.verde : C.ambar);
      if (ok) P.rotulo(g, '¡Alineados! D, C y S están en una recta', W / 2, Hh - 18, C.verde);
      else P.rotulo(g, 'Camine tierra adentro desde B hasta que la mira (por C) apunte al barco', W / 2, Hh - 18);
    }
    function estaca(g, p, esBarco) { if (esBarco) return; g.fillStyle = '#6b4a24'; g.fillRect(p[0] - 2, p[1] - 9, 4, 11); g.fillStyle = '#c0392b'; g.fillRect(p[0] - 3, p[1] - 11, 6, 4); }
    function escuadra(g, p, s) { g.save(); g.strokeStyle = '#5a4a30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p[0] + s * 12, p[1]); g.lineTo(p[0] + s * 12, p[1] + 12); g.lineTo(p[0], p[1] + 12); g.stroke(); g.restore(); }
    L.dibujar = dibujar;
    P.arrastre(L, function () {
      return [{ p: B, mover: function (p) { B = [P.clamp(p[0], A[0] + 40, L.W - 30), costa]; D = [B[0], D[1]]; } },
        { p: D, mover: function (p) { D = [B[0], P.clamp(p[1], costa + 15, L.H - 40)]; } }];
    }, dibujar);
    E.boton('Otro barco', function () { nuevoBarco(); dibujar(); }, true);
    E.respuesta('Distancia de A al barco:', function () { return (A[1] - S[1]) / escala; }, 1.2, 'm', function (bien, v, c) {
      if (bien && ok) E.lograr('¡Correcto! El barco está a ' + P.fmt(c, 1) + ' m. Y no se mojó.');
      else if (bien) E.mensaje('El número es correcto, pero primero alinee D, C y el barco: así lo mediría de verdad.', 'mal');
      else E.mensaje('No. Alinee D, C y S, y lea BD: los triángulos SAC y DBC son congruentes.', 'mal');
    });
    P.cuandoVisible(el, function (t) { tt = t; dibujar(); });
  };
  function barco(g, x, y, t) {
    var b = Math.sin(t * 1.6) * 2;
    g.save(); g.translate(x, y + b);
    g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(0, 12, 34, 6, 0, 0, 7); g.fill();
    var gr = g.createLinearGradient(0, 0, 0, 14); gr.addColorStop(0, '#8a4b2a'); gr.addColorStop(1, '#5e301a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-32, 0); g.lineTo(32, 0); g.lineTo(22, 12); g.lineTo(-22, 12); g.closePath(); g.fill();
    g.strokeStyle = '#4a3020'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); g.stroke();
    g.fillStyle = '#f6efe0'; g.beginPath(); g.moveTo(2, -40); g.quadraticCurveTo(26, -22, 24, -4); g.lineTo(2, -4); g.closePath(); g.fill();
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(0, -42); g.lineTo(12, -38); g.lineTo(0, -34); g.fill();
    g.restore();
  }

  /* ===== Capítulo 4 · Los cimientos de una casa ===== */
  R['los-cimientos-de-una-casa'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Deje la casa a escuadra usando solo la cinta',
      sub: 'Los lados ya miden 12 m y 8 m. Arrastre la estaca C para enderezar el trazado y mida las diagonales con la cinta.',
      ratio: 0.6,
      idea: 'Con los lados opuestos iguales el cuadrilátero es un <b>paralelogramo</b>, pero puede quedar ladeado. Un paralelogramo con las <b>diagonales iguales</b> es un rectángulo: los triángulos <i>ABD</i> y <i>BAC</i> resultan congruentes por L-L-L, y los ángulos en <i>A</i> y <i>B</i>, iguales y suplementarios, son rectos.'
    });
    var L = E.L, g = E.g, ang = 68, s = 26, A = [150, 330];
    function vertices() {
      var a = P.rad(ang), B = [A[0] + 12 * s, A[1]], Dd = [A[0] + 8 * s * Math.cos(a), A[1] - 8 * s * Math.sin(a)];
      return { A: A, B: B, C: [B[0] + Dd[0] - A[0], Dd[1]], D: Dd };
    }
    function dibujar() {
      var W = L.W, Hh = L.H, v = vertices();
      P.pasto(g, 0, 0, W, Hh, 21);
      // camino de tierra
      g.fillStyle = 'rgba(160,120,70,.45)'; g.fillRect(0, Hh - 34, W, 22);
      var d1 = P.dist(v.A, v.C) / s, d2 = P.dist(v.B, v.D) / s, iguales = Math.abs(d1 - d2) < 0.06;
      if (iguales) {
        P.sombraSuave(g, function () { g.fillStyle = '#e9e2d4'; g.beginPath(); g.moveTo(v.A[0], v.A[1]); g.lineTo(v.B[0], v.B[1]); g.lineTo(v.C[0], v.C[1]); g.lineTo(v.D[0], v.D[1]); g.closePath(); g.fill(); });
        g.strokeStyle = '#b9ad95'; g.lineWidth = 1; for (var k = 1; k < 12; k++) P.linea(g, [v.A[0] + k * s, v.A[1]], [v.D[0] + k * s, v.D[1]], 'rgba(150,140,120,.35)', 1);
      } else {
        g.fillStyle = 'rgba(120,80,40,.18)'; g.beginPath(); g.moveTo(v.A[0], v.A[1]); g.lineTo(v.B[0], v.B[1]); g.lineTo(v.C[0], v.C[1]); g.lineTo(v.D[0], v.D[1]); g.closePath(); g.fill();
      }
      // cuerdas
      [[v.A, v.B], [v.B, v.C], [v.C, v.D], [v.D, v.A]].forEach(function (q) { P.linea(g, q[0], q[1], '#f4f0e6', 3); P.linea(g, q[0], q[1], '#b89a5a', 1.4, [5, 3]); });
      // cintas de las diagonales
      cinta(g, v.A, v.C, '#f2c230'); cinta(g, v.B, v.D, '#e58b2a');
      ['A', 'B', 'C', 'D'].forEach(function (k, i) { var p = v[k]; g.fillStyle = '#6b4a24'; g.fillRect(p[0] - 3, p[1] - 3, 6, 6); P.etiqueta(g, k, p[0] + [-16, 16, 16, -16][i], p[1] + [16, 16, -14, -14][i]); });
      P.manija(g, v.C);
      P.rotulo(g, 'AC = ' + P.fmt(d1, 2) + ' m', v.A[0] + (v.C[0] - v.A[0]) * .25, v.A[1] + (v.C[1] - v.A[1]) * .25 - 14, '#9a7a10');
      P.rotulo(g, 'BD = ' + P.fmt(d2, 2) + ' m', v.B[0] + (v.D[0] - v.B[0]) * .25, v.B[1] + (v.D[1] - v.B[1]) * .25 - 14, '#a5560f');
      P.rotulo(g, 'ángulo en A: ' + P.fmt(ang, 1) + '°', 600, 40, C.teal);
      P.rotulo(g, '12 m', (v.A[0] + v.B[0]) / 2, v.A[1] + 22, '#5a4a30'); P.rotulo(g, '8 m', (v.A[0] + v.D[0]) / 2 - 26, (v.A[1] + v.D[1]) / 2, '#5a4a30');
      if (iguales) E.lograr('Diagonales iguales: ¡a escuadra! Ya se puede fundir la placa.');
      else E.mensaje(Math.abs(d1 - d2) < 0.5 ? 'Casi: las diagonales difieren en ' + P.fmt(Math.abs(d1 - d2) * 100, 0) + ' cm.' : 'Las diagonales no miden lo mismo: el trazado está ladeado.');
    }
    function cinta(g, a, b, col) { P.linea(g, a, b, 'rgba(0,0,0,.18)', 6); P.linea(g, a, b, col, 4); }
    L.dibujar = dibujar;
    P.arrastre(L, function () {
      return [{ p: vertices().C, r: 26, mover: function (p) { var B = vertices().B; var a = Math.atan2(B[1] - p[1], p[0] - B[0]) * 180 / Math.PI; ang = P.clamp(a, 35, 145); if (Math.abs(ang - 90) < 0.8) ang = 90; } }];
    }, dibujar);
    dibujar();
  };

  /* ===== Capítulo 5 · La regla de los escribas de Edfu ===== */
  R['la-regla-de-los-escribas-de-edfu'] = function (el) {
    var E = P.Escena(el, {
      reto: '¿A favor de quién se equivocan los escribas?',
      sub: 'Arrastre las esquinas del campo. Compare el área verdadera con la que cobraba el templo. Primer reto: un campo con un cobro de más del 25 %. Segundo: un campo donde el campesino pague de más… si puede.',
      ratio: 0.6,
      idea: 'Partiendo el campo por una diagonal en dos triángulos, cada triángulo tiene área a lo sumo la mitad del producto de dos lados. Sumando de las dos maneras posibles, el área real nunca supera ((a+c)/2)·((b+d)/2): la regla <b>siempre cobra de más o lo justo</b>, y es exacta solo para el rectángulo. A favor del templo.'
    });
    var L = E.L, g = E.g, V = [[170, 90], [500, 70], [560, 330], [120, 300]], hecho1 = false, intentos = 0;
    var s = 2;  // px por "codo" (unidad)
    function area() { var a = 0; for (var i = 0; i < 4; i++) { var p = V[i], q = V[(i + 1) % 4]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2 / (s * s); }
    function lado(i) { return P.dist(V[i], V[(i + 1) % 4]) / s; }
    function dibujar() {
      var W = L.W, Hh = L.H;
      // terreno: campos vecinos y el Nilo
      P.pasto(g, 0, 0, W, Hh, 8);
      P.agua(g, 0, Hh - 40, W, 40, 0, true);
      var r = P.azar(5);
      for (var k = 0; k < 6; k++) { g.fillStyle = 'rgba(' + (180 + r() * 40 | 0) + ',' + (170 + r() * 30 | 0) + ',90,.25)'; g.fillRect(r() * W, r() * (Hh - 60), 80 + r() * 90, 50 + r() * 60); }
      // campo: surcos
      g.save(); g.beginPath(); V.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
      g.fillStyle = '#c9a56a'; g.fill(); g.clip();
      g.strokeStyle = 'rgba(110,80,40,.35)'; g.lineWidth = 2; for (var y = 0; y < Hh; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + 30); g.stroke(); }
      g.restore();
      g.strokeStyle = '#5a3d1c'; g.lineWidth = 2.5; g.beginPath(); V.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.stroke();
      var a = lado(0), b = lado(1), c = lado(2), d = lado(3), real = area(), regla = (a + c) / 2 * (b + d) / 2, err = (regla / real - 1) * 100;
      ['a', 'b', 'c', 'd'].forEach(function (n, i) { var p = V[i], q = V[(i + 1) % 4]; P.etiqueta(g, n + ' = ' + Math.round(lado(i)), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 12, { tam: 16 }); });
      V.forEach(function (p) { P.manija(g, p); });
      P.rotulo(g, 'área real: ' + Math.round(real) + ' codos²', 130, 24, C.verde);
      P.rotulo(g, 'cobro del templo: ' + Math.round(regla) + ' codos²', 380, 24, C.ambar);
      P.rotulo(g, (err >= 0 ? '+' : '') + P.fmt(err, 1) + ' %', 600, 24, err > 25 ? C.rojo : '#5a4a30');
      if (err > 25 && !hecho1) { hecho1 = true; E.mensaje('Primer reto logrado: el templo cobra un ' + P.fmt(err, 0) + ' % de más. Ahora intente que la regla cobre <b>menos</b> que el área real.', 'ok'); }
    }
    L.dibujar = dibujar;
    P.arrastre(L, function () { return V.map(function (p, i) { return { p: p, mover: function (q) { V[i] = [P.clamp(q[0], 20, L.W - 20), P.clamp(q[1], 50, L.H - 50)]; intentos++; } }; }); }, function () {
      dibujar();
      if (hecho1 && intentos > 120 && !E.logrado) E.lograr('Por más que lo intente, la regla nunca cobra menos que el área real. Siempre gana el templo (vea la idea).');
    });
    E.boton('Volver a un rectángulo', function () { V = [[150, 90], [550, 90], [550, 300], [150, 300]]; dibujar(); }, true);
    dibujar();
  };

  /* ===== Capítulo 0 · Las cuatro cartas ===== */
  R['las-cuatro-cartas'] = function (el) {
    var RONDAS = [
      { regla: 'Si una carta tiene una <b>vocal</b> en una cara, tiene un <b>número par</b> en la otra.', caras: ['A', 'K', '4', '7'], correctas: [0, 3],
        dorso: ['7', '2', 'E', 'U'],
        por: ['La A sí: si detrás hay un impar, la regla es falsa.', 'La K no: la regla no dice nada de las consonantes.', 'El 4 no: detrás puede haber cualquier cosa; la regla no dice que un par tenga vocal.', 'El 7 sí: si detrás hay una vocal, la regla es falsa (contrarrecíproco).'] },
      { regla: 'Si una persona toma <b>cerveza</b>, es <b>mayor de 18</b> años.', caras: ['🍺 cerveza', '🥤 gaseosa', '25 años', '16 años'], correctas: [0, 3],
        dorso: ['17 años', '15 años', '🍺 cerveza', '🍺 cerveza'],
        por: ['Hay que ver la edad de quien toma cerveza.', 'Quien toma gaseosa no importa.', 'Un mayor de 18 puede tomar lo que quiera.', 'Hay que ver qué toma el de 16: si es cerveza, se viola la regla.'] }
    ];
    var ronda = 0, sel = [false, false, false, false], volteadas = false, anim = 0;
    var E = P.Escena(el, { reto: 'Voltee solo las cartas necesarias', sub: '', ratio: 0.42,
      idea: '«p ⟹ q» solo es falsa cuando p es verdadera y q falsa. Por eso hay que revisar las cartas que muestran <b>p</b> (la vocal) y las que muestran <b>no q</b> (el impar): es el <b>contrarrecíproco</b>. La segunda ronda es la misma lógica; casi todo el mundo la acierta porque es una situación conocida.' });
    var L = E.L, g = E.g;
    var regla = P.h('div', 'pv-regla'); E.cont.insertBefore(regla, E.cont.querySelector('.pv-marco'));
    function pos(i) { return [70 + i * 160, 40]; }
    function dibujar() {
      var W = L.W, Hh = L.H, rd = RONDAS[ronda];
      // mesa de madera
      var gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#9b6a3f'); gr.addColorStop(1, '#7a4f2c');
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      g.strokeStyle = 'rgba(60,35,15,.25)'; g.lineWidth = 1.2; for (var y = 8; y < Hh; y += 17) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(200, y + 6, 450, y - 6, W, y + 3); g.stroke(); }
      rd.caras.forEach(function (txt, i) {
        var p = pos(i), lev = sel[i] ? -12 : 0, w = 120, hh = 200;
        var giro = volteadas && sel[i] ? Math.min(1, anim) : 0, sx = Math.abs(Math.cos(giro * Math.PI)), dorso = giro > 0.5;
        g.save(); g.translate(p[0] + w / 2, p[1] + lev + hh / 2); g.scale(sx || 0.02, 1);
        P.sombraSuave(g, function () { g.fillStyle = dorso ? '#f7efe0' : '#fffdf7'; P.redondo(g, -w / 2, -hh / 2, w, hh, 12); g.fill(); });
        g.strokeStyle = sel[i] ? '#c47800' : '#d9ccb2'; g.lineWidth = sel[i] ? 4 : 1.5; P.redondo(g, -w / 2, -hh / 2, w, hh, 12); g.stroke();
        g.fillStyle = dorso ? '#8a5600' : C.tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
        var t = dorso ? rd.dorso[i] : txt;
        g.font = (t.length > 3 ? '600 20px' : '700 54px') + ' system-ui,sans-serif'; g.fillText(t, 0, 0);
        g.restore();
      });
    }
    function ponerRonda() {
      sel = [false, false, false, false]; volteadas = false; anim = 0;
      regla.innerHTML = '<span>La regla:</span> ' + RONDAS[ronda].regla + ' <em>Toque las cartas que voltearía, y solo esas.</em>';
      E.mensaje(''); dibujar();
    }
    L.dibujar = dibujar;
    L.c.addEventListener('click', function (e) {
      if (volteadas) return;
      var p = L.punto(e);
      for (var i = 0; i < 4; i++) { var q = pos(i); if (p[0] > q[0] && p[0] < q[0] + 120 && p[1] > q[1] - 14 && p[1] < q[1] + 200) { sel[i] = !sel[i]; dibujar(); } }
    });
    E.boton('Voltear las elegidas', function () {
      if (!sel.some(Boolean)) { E.mensaje('Elija al menos una carta.', 'mal'); return; }
      volteadas = true; var t0 = performance.now();
      (function paso(t) { anim = (t - t0) / 500; dibujar(); if (anim < 1) requestAnimationFrame(paso); else juzgar(); })(t0);
    });
    E.boton('Otra regla', function () { ronda = (ronda + 1) % RONDAS.length; ponerRonda(); }, true);
    function juzgar() {
      var rd = RONDAS[ronda], bien = sel.every(function (s, i) { return s === (rd.correctas.indexOf(i) >= 0); });
      var txt = rd.por.map(function (x, i) { return (rd.correctas.indexOf(i) >= 0 ? '✔ ' : '✘ ') + x; }).join('<br>');
      if (bien) E.lograr('¡Exacto! Solo hacía falta voltear esas dos.<br><small>' + txt + '</small>');
      else E.mensaje('No era esa selección.<br><small>' + txt + '</small>', 'mal');
    }
    ponerRonda();
  };

  /* ===== Capítulo 2 · Todo triángulo es isósceles ===== */
  R['todo-triangulo-es-isosceles'] = function (el) {
    var E = P.Escena(el, {
      reto: 'Encuentre el error de la «demostración»',
      sub: 'Esta es la figura hecha con exactitud. Mueva el vértice A y mire con cuidado dónde caen D, E y F. Luego elija dónde está el error.',
      ratio: 0.62,
      idea: 'En una figura exacta, <i>D</i> cae <b>fuera</b> del triángulo (en la circunferencia circunscrita), y de los dos pies, uno cae <b>dentro</b> de su lado y el otro <b>fuera</b>, en la prolongación. Por eso una igualdad se suma (<i>AB = AE + EB</i>) y la otra se resta (<i>AC = AF − FC</i>): no se puede concluir <i>AB = AC</i>. La figura dibujada a mano escondía eso.'
    });
    var L = E.L, g = E.g, A = [250, 34], B = [150, 200], Cc = [500, 200];
    function geom() {
      var M = [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2];
      var u = norm([B[0] - A[0], B[1] - A[1]]), v = norm([Cc[0] - A[0], Cc[1] - A[1]]), bis = norm([u[0] + v[0], u[1] + v[1]]);
      var t = (M[0] - A[0]) / bis[0], D = [A[0] + bis[0] * t, A[1] + bis[1] * t];   // BC horizontal: mediatriz x = Mx
      var E1 = proy(D, A, B), F1 = proy(D, A, Cc);
      return { M: M, D: D, E: E1, F: F1 };
    }
    function norm(a) { var l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; }
    function proy(p, a, b) { var d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [a[0] + d[0] * t, a[1] + d[1] * t, t]; }
    function dibujar() {
      var W = L.W, Hh = L.H, k = geom();
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, Hh);
      g.strokeStyle = 'rgba(200,190,160,.35)'; g.lineWidth = 1; for (var x = 0; x < W; x += 24) P.linea(g, [x, 0], [x, Hh], 'rgba(220,210,185,.5)', .7); for (var y = 0; y < Hh; y += 24) P.linea(g, [0, y], [W, y], 'rgba(220,210,185,.5)', .7);
      // prolongaciones
      function prol(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      P.linea(g, A, prol(A, B, Math.max(1.05, k.E[2] + .1)), 'rgba(90,90,90,.5)', 1.2, [5, 5]);
      P.linea(g, A, prol(A, Cc, Math.max(1.05, k.F[2] + .1)), 'rgba(90,90,90,.5)', 1.2, [5, 5]);
      g.fillStyle = 'rgba(0,102,51,.08)'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(Cc[0], Cc[1]); g.closePath(); g.fill();
      [[A, B], [B, Cc], [Cc, A]].forEach(function (q) { P.linea(g, q[0], q[1], C.tinta, 2.4); });
      P.linea(g, A, k.D, C.teal, 1.6); P.linea(g, k.M, k.D, C.ambar, 1.6, [6, 4]);
      P.linea(g, k.D, k.E, C.morado || '#664896', 1.6); P.linea(g, k.D, k.F, '#664896', 1.6);
      P.linea(g, k.D, B, 'rgba(90,90,90,.6)', 1.2); P.linea(g, k.D, Cc, 'rgba(90,90,90,.6)', 1.2);
      [['A', A, [0, -16]], ['B', B, [-14, 14]], ['C', Cc, [14, 14]], ['M', k.M, [10, -12]], ['D', k.D, [16, 8]], ['E', k.E, [-16, 0]], ['F', k.F, [16, 0]]].forEach(function (q) {
        g.fillStyle = C.tinta; g.beginPath(); g.arc(q[1][0], q[1][1], 3.5, 0, 7); g.fill(); P.etiqueta(g, q[0], q[1][0] + q[2][0], q[1][1] + q[2][1]);
      });
      var dentroE = k.E[2] > 0 && k.E[2] < 1, dentroF = k.F[2] > 0 && k.F[2] < 1;
      P.rotulo(g, 'E está ' + (dentroE ? 'DENTRO' : 'FUERA') + ' de AB', 560, 30, dentroE ? C.verde : C.rojo);
      P.rotulo(g, 'F está ' + (dentroF ? 'DENTRO' : 'FUERA') + ' de AC', 560, 60, dentroF ? C.verde : C.rojo);
      P.rotulo(g, 'D está ' + (k.D[1] > B[1] ? 'FUERA' : 'DENTRO') + ' del triángulo', 560, 90, k.D[1] > B[1] ? C.rojo : C.verde);
      P.manija(g, A);
    }
    L.dibujar = dibujar;
    P.arrastre(L, function () { return [{ p: A, mover: function (p) { A = [P.clamp(p[0], 160, 490), P.clamp(p[1], 24, 150)]; if (Math.abs(A[0] - 325) < 6) A[0] = 331; } }]; }, dibujar);
    var opciones = [['En el paso (1): los triángulos AED y AFD no son congruentes.', false],
      ['En que D, E o F no están donde la figura a mano los pone: un pie cae dentro de su lado y el otro fuera.', true],
      ['En el paso (2): DB no es igual a DC.', false]];
    var caja = P.h('div', 'pv-opc');
    opciones.forEach(function (o) {
      var b = P.h('button', 'pv-op', o[0]); b.type = 'button';
      b.addEventListener('click', function () {
        if (o[1]) E.lograr('¡Eso es! Los pasos (1) a (3) son correctos; el error es la posición de los puntos, que la figura a mano escondía.');
        else E.mensaje('Ese paso es correcto: compruébelo en la figura exacta. El error está en otra parte.', 'mal');
      });
      caja.appendChild(b);
    });
    E.ctr.appendChild(caja);
    dibujar();
  };
})();
