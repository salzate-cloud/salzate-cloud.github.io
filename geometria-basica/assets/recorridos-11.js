/* Geometría Básica — recorridos de los apéndices B, C y D (parte 1) (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  function vec(g, a, b, col, lw) { D.flecha(g, a, b, 'rgba(0,0,0,.3)', (lw || 3) + 3); D.flecha(g, a, b, col, lw || 3); }
  function ejes(g, px, xr, yr, col, et) { D.flecha(g, px([xr[0], 0]), px([xr[1], 0]), col, 1.6); D.flecha(g, px([0, yr[0]]), px([0, yr[1]]), col, 1.6); for (var i = Math.ceil(xr[0]); i < xr[1]; i++) if (i) D.seg(g, [px([i, 0])[0], px([i, 0])[1] - 4], [px([i, 0])[0], px([i, 0])[1] + 4], col, 1.2); for (i = Math.ceil(yr[0]); i < yr[1]; i++) if (i) D.seg(g, [px([0, i])[0] - 4, px([0, i])[1]], [px([0, i])[0] + 4, px([0, i])[1]], col, 1.2); if (et) { D.rotulo(g, et[0], px([xr[1], 0])[0] - 6, px([xr[1], 0])[1] - 12, col, 12, 800); D.rotulo(g, et[1], px([0, yr[1]])[0] + 12, px([0, yr[1]])[1] + 6, col, 12, 800); } }
  function huella(g, c, ang, esc, col) { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.scale(esc[0], esc[1]); g.fillStyle = col; g.beginPath(); g.ellipse(0, 6, 11, 17, 0, 0, 7); g.fill(); [[-9, -16, 4], [-3, -20, 4.5], [3, -20, 4.5], [9, -16, 4], [13, -9, 3.5]].forEach(function (t) { g.beginPath(); g.arc(t[0], t[1], t[2], 0, 7); g.fill(); }); g.restore(); }
  function carita(g, T, col) { // dibuja una carita transformada por T (función punto → punto)
    var cont = []; for (var i = 0; i <= 40; i++) { var a = i / 40 * 2 * PI; cont.push(T([Math.cos(a), Math.sin(a)])); }
    D.camino(g, cont); g.fillStyle = rgba(col, .35); g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
    [[-.35, .3], [.35, .3]].forEach(function (o) { var e = []; for (var i = 0; i <= 16; i++) { var a = i / 16 * 2 * PI; e.push(T([o[0] + .1 * Math.cos(a), o[1] + .14 * Math.sin(a)])); } D.camino(g, e); g.fillStyle = '#2b2d31'; g.fill(); });
    var b = []; for (i = 0; i <= 16; i++) { var t = PI + .4 + i / 16 * (PI - .8); b.push(T([.5 * Math.cos(t), .5 * Math.sin(t) - .05])); } g.save(); g.strokeStyle = '#2b2d31'; g.lineWidth = 3; g.beginPath(); b.forEach(function (p, k) { if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
  }

  /* =====================================================================
     B.1 · Cambiar el punto de partida (traslación de ejes)
     ===================================================================== */
  R['traslacion-de-ejes'] = function (raiz) {
    var W = 720, H = 440, O = [80, 400], K = 40;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K), Math.round((O[1] - q[1]) / K)]; }
    crear(raiz, {
      id: 'B-1', icono: '⛪', titulo: 'Recorrido: el nuevo punto de partida', sub: 'Descubra la traslación de ejes · unos 5 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [[440, 40, 150, 90]] },
      estado: function () { return { P: [10, 7], h: [3, 2] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.P), col: '#d1495b', mover: function (q) { var c = co(q); st.P = [clamp(c[0], 0, 15), clamp(c[1], 0, 9)]; } }, { p: px(st.h), col: '#2e86ab', mover: function (q) { var c = co(q); st.h = [clamp(c[0], 0, 12), clamp(c[1], 0, 7)]; } }]; },
      dibujar: function (g, st) {
        ejes(g, px, [-.5, 15.5], [-.5, 9.3], '#6b4a2b', ['x', 'y']);
        var pxn = function (p) { return px([p[0] + st.h[0], p[1] + st.h[1]]); };
        ejes(g, pxn, [-st.h[0] - .3, 15.5 - st.h[0]], [-st.h[1] - .3, 9.3 - st.h[1]], '#2e86ab', ["x′", "y′"]);
        var o = px(st.h); g.save(); g.fillStyle = '#efe2c8'; g.fillRect(o[0] - 12, o[1] - 22, 24, 20); g.fillStyle = '#2e86ab'; g.beginPath(); g.moveTo(o[0] - 15, o[1] - 22); g.lineTo(o[0], o[1] - 36); g.lineTo(o[0] + 15, o[1] - 22); g.fill(); g.fillStyle = '#6b4a2b'; g.fillRect(o[0] - 1, o[1] - 46, 2, 10); g.fillRect(o[0] - 4, o[1] - 43, 8, 2); g.restore();
        var p = px(st.P); D.seg(g, px([0, 0]), p, 'rgba(107,74,43,.5)', 2, [5, 4]); D.seg(g, o, p, 'rgba(46,134,171,.7)', 2.5, [5, 4]);
        D.estrella(g, p, 13, '#ffd23f');
        D.burbuja(g, 'desde la plaza O: (' + st.P.join(', ') + ')', 170, 28, '#6b4a2b'); D.burbuja(g, "desde la iglesia O′ = (" + st.h.join(', ') + "): (" + (st.P[0] - st.h[0]) + ', ' + (st.P[1] - st.h[1]) + ')', 470, 28, '#2e86ab');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Las direcciones de un pueblo se daban desde la plaza <i>O</i>. Ahora se quieren dar desde la iglesia <i>O</i>′, con ejes paralelos a los viejos.</p>'); E.apuesta('La iglesia está en (3, 2). Un punto que desde la plaza es (10, 7), ¿qué coordenadas tiene desde la iglesia?', [['7,5', '(7, 5)'], ['13,9', '(13, 9)'], ['10,7', '(10, 7)']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la estrella (roja) y la iglesia (azul). <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['P desde O', "O′", "P desde O′"], fila: function (st) { return ['(' + st.P.join(', ') + ')', '(' + st.h.join(', ') + ')', '<b>(' + (st.P[0] - st.h[0]) + ', ' + (st.P[1] - st.h[1]) + ')</b>']; }, sep: function (st) { return st.P.concat(st.h); }, minSep: 1 }); },
        function (E) { E.pregunta("Si O′ = (h, k), ¿qué fórmulas dan las coordenadas nuevas?", [['f', "x′ = x − h, y′ = y − k"], ['g', "x′ = x + h, y′ = y + k"], ['h', "x′ = h − x, y′ = k − y"]], { correcta: 'f', ok: '¡Eso! Es una resta de vectores:', mal: 'Pruebe con el ejemplo de la apuesta.', alAcertar: function () { E.prueba(['El vector de <i>O</i> a <i>P</i> es la suma del de <i>O</i> a <i>O</i>′ y el de <i>O</i>′ a <i>P</i>.', 'Así (<i>x</i>, <i>y</i>) = (<i>h</i>, <i>k</i>) + (<i>x</i>′, <i>y</i>′), es decir, <b><i>x</i>′ = <i>x</i> − <i>h</i>, <i>y</i>′ = <i>y</i> − <i>k</i></b>.', 'Sirve para simplificar ecuaciones: por ejemplo, para centrar una circunferencia en el origen.']); } }); },
        function (E) { E.teorema('eB-1-1', 'Si los ejes se trasladan al punto <i>O</i>′ = (<i>h</i>, <i>k</i>), las coordenadas nuevas de un punto son <i>x</i>′ = <i>x</i> − <i>h</i>, <i>y</i>′ = <i>y</i> − <i>k</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'En el nuevo origen', txt: 'Ponga la estrella justo en la iglesia.', check: function (st) { return st.P[0] === st.h[0] && st.P[1] === st.h[1]; }, ok: 'Desde la iglesia, (0, 0).' },
          { t: 'Calcule', txt: 'La circunferencia (x − 3)² + (y + 2)² = 9: ¿qué h conviene usar para centrarla en el origen?', pedir: 'h =', resp: 3, ok: 'Con O′ = (3, −2) queda x′² + y′² = 9.' }]); }
      ]
    });
  };

  /* =====================================================================
     B.2 · La rueda de Chicago (rotación de un punto)
     ===================================================================== */
  R['rotacion-de-un-punto-alrededor-del-origen'] = function (raiz) {
    var W = 720, H = 450, O = [330, 230], K = 40, P0 = [4, 0];
    function rot(p, t) { return [p[0] * Math.cos(t) - p[1] * Math.sin(t), p[0] * Math.sin(t) + p[1] * Math.cos(t)]; }
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    crear(raiz, {
      id: 'B-2', icono: '🎡', titulo: 'Recorrido: la rueda de Chicago', sub: 'Descubra la fórmula de la rotación · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 420 },
      estado: function () { return { t: rad(35), P: [4, 0] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(rot(st.P, st.t)), col: '#d1495b', mover: function (q) { var a = Math.atan2(O[1] - q[1], q[0] - O[0]) - Math.atan2(st.P[1], st.P[0]); var d = Math.round(deg(a)); if (Math.abs(d % 15) <= 2 || Math.abs(d % 15) >= 13) d = Math.round(d / 15) * 15; st.t = rad(d); } }]; },
      dibujar: function (g, st) {
        g.save(); g.strokeStyle = '#5c636b'; g.lineWidth = 8; g.beginPath(); g.moveTo(O[0] - 90, 420); g.lineTo(O[0], O[1]); g.lineTo(O[0] + 90, 420); g.stroke(); g.restore();
        g.save(); g.strokeStyle = '#d1d5db'; g.lineWidth = 5; g.beginPath(); g.arc(O[0], O[1], 4 * K, 0, 7); g.stroke(); g.lineWidth = 1.5; for (var i = 0; i < 12; i++) { var a = i * PI / 6 + st.t; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(O[0] + 4 * K * Math.cos(a), O[1] - 4 * K * Math.sin(a)); g.stroke(); } g.restore();
        for (i = 0; i < 12; i++) { var b = i * PI / 6 + st.t, c = [O[0] + 4 * K * Math.cos(b), O[1] - 4 * K * Math.sin(b)]; g.save(); g.fillStyle = ['#e76f51', '#2a9d8f', '#e9c46a', '#8ab17d'][i % 4]; g.beginPath(); if (g.roundRect) g.roundRect(c[0] - 11, c[1] + 2, 22, 18, 5); else g.rect(c[0] - 11, c[1] + 2, 22, 18); g.fill(); g.restore(); }
        ejes(g, px, [-5.5, 6.5], [-4.8, 5], 'rgba(30,50,70,.6)', ['x', 'y']);
        var Q = rot(st.P, st.t);
        D.ang(g, O, px(st.P), px(Q), 40, '#d1495b', { txt: fmt(deg(st.t), 0) + '°', burbuja: true, sep: 24 });
        D.punto(g, px(st.P), 'rgba(209,73,91,.5)', 6); D.punto(g, px(Q), '#d1495b', 7);
        D.burbuja(g, 'P = (' + st.P.join(', ') + ')', 120, 28, '#1d6f94'); D.burbuja(g, 'P rotado = (' + fmt(Q[0], 2) + ', ' + fmt(Q[1], 2) + ')', 320, 28, '#d1495b');
        if (st.etapa >= 1) D.burbuja(g, 'cos θ = ' + fmt(Math.cos(st.t), 3) + '   sen θ = ' + fmt(Math.sin(st.t), 3), 560, 28, '#1d3557');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una cabina de la rueda de Chicago empieza en <i>P</i> = (4, 0). La rueda gira un ángulo θ alrededor del centro <i>O</i>.</p>'); E.apuesta('Si gira 90° (en contra de las manecillas del reloj), ¿dónde queda la cabina?', [['04', 'En (0, 4)'], ['40', 'En (4, 4)'], ['m40', 'En (−4, 0)']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Gire la rueda arrastrando la cabina roja. <b>Anote tres ángulos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['θ', 'x rotada', 'y rotada', '4 cos θ, 4 sen θ'], fila: function (st) { var Q = rot(st.P, st.t); return [fmt(deg(st.t), 0) + '°', fmt(Q[0], 2), fmt(Q[1], 2), fmt(4 * Math.cos(st.t), 2) + ', ' + fmt(4 * Math.sin(st.t), 2)]; }, sep: function (st) { return [deg(st.t) / 10]; }, minSep: 1 }); },
        function (E) { E.pregunta('Para un punto cualquiera (x, y), ¿cómo queda al rotarlo θ?', [['f', '(x cos θ − y sen θ, x sen θ + y cos θ)'], ['g', '(x cos θ, y sen θ)'], ['h', '(x + θ, y + θ)']], { correcta: 'f', ok: '¡Eso!', mal: 'Pruebe con (0, 4) rotado 90°: debe dar (−4, 0).', alAcertar: function () { E.prueba(['El punto (1, 0) rota a (cos θ, sen θ) y el punto (0, 1) rota a (−sen θ, cos θ).', 'Como (<i>x</i>, <i>y</i>) = <i>x</i>(1, 0) + <i>y</i>(0, 1) y la rotación respeta sumas y múltiplos, su imagen es <i>x</i>(cos θ, sen θ) + <i>y</i>(−sen θ, cos θ).', 'Es decir, <b>(<i>x</i> cos θ − <i>y</i> sen θ, <i>x</i> sen θ + <i>y</i> cos θ)</b>.']); } }); },
        function (E) { E.teorema('eB-2-1', 'La rotación de ángulo θ alrededor del origen lleva (<i>x</i>, <i>y</i>) a (<i>x</i> cos θ − <i>y</i> sen θ, <i>x</i> sen θ + <i>y</i> cos θ).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Media vuelta', txt: 'Gire 180°.', check: function (st) { return Math.abs(deg(st.t) % 360 - 180) < 1 || Math.abs(deg(st.t) + 180) < 1; }, ok: 'Media vuelta: (x, y) → (−x, −y).' },
          { t: 'Calcule', txt: 'Rote (3, 4) un ángulo de 90°. ¿Primera coordenada?', pedir: 'x =', resp: -4, ok: '(3·0 − 4·1, 3·1 + 4·0) = (−4, 3).' }]); }
      ]
    });
  };

  /* =====================================================================
     B.3 · Girar el papel (rotación de ejes)
     ===================================================================== */
  R['rotacion-de-ejes'] = function (raiz) {
    var W = 720, H = 440, O = [360, 230], K = 40, P = [4, 2];
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function nuevas(t) { return [P[0] * Math.cos(t) + P[1] * Math.sin(t), -P[0] * Math.sin(t) + P[1] * Math.cos(t)]; }
    crear(raiz, {
      id: 'B-3', icono: '🧭', titulo: 'Recorrido: girar el papel', sub: 'Descubra la rotación de ejes · unos 5 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { t: rad(25) }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: [O[0] + 6 * K * Math.cos(st.t), O[1] - 6 * K * Math.sin(st.t)], col: '#2e86ab', mover: function (q) { var d = Math.round(deg(Math.atan2(O[1] - q[1], q[0] - O[0]))); st.t = rad(clamp(d, -80, 80)); } }]; },
      dibujar: function (g, st) {
        ejes(g, px, [-6, 6.5], [-4.8, 5], 'rgba(107,74,43,.45)', ['x', 'y']);
        var c = Math.cos(st.t), s = Math.sin(st.t), pxn = function (p) { return px([p[0] * c - p[1] * s, p[0] * s + p[1] * c]); };
        ejes(g, pxn, [-6, 6.5], [-4.8, 5], '#2e86ab', ["x′", "y′"]);
        var n = nuevas(st.t); D.seg(g, px(P), pxn([n[0], 0]), 'rgba(46,134,171,.7)', 1.5, [5, 4]); D.seg(g, px(P), pxn([0, n[1]]), 'rgba(46,134,171,.7)', 1.5, [5, 4]);
        D.estrella(g, px(P), 12, '#d1495b');
        D.ang(g, O, px([3, 0]), pxn([3, 0]), 60, '#2e86ab', { txt: fmt(deg(st.t), 0) + '°', burbuja: true, sep: 20 });
        D.burbuja(g, 'en los ejes viejos: (4, 2)', 160, 28, '#6b4a2b'); D.burbuja(g, 'en los ejes nuevos: (' + fmt(n[0], 2) + ', ' + fmt(n[1], 2) + ')', 480, 28, '#2e86ab');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">El punto rojo no se mueve. Lo que se gira son los <b>ejes</b> (azules), un ángulo θ.</p>'); E.apuesta('Girar los ejes un ángulo θ cambia las coordenadas del punto igual que…', [['menos', '…girar el punto un ángulo −θ con los ejes quietos'], ['mas', '…girar el punto un ángulo θ'], ['nada', '…no las cambia']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Gire los ejes con la manija azul. <b>Anote tres ángulos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['θ', "x′", "y′"], fila: function (st) { var n = nuevas(st.t); return [fmt(deg(st.t), 0) + '°', fmt(n[0], 2), fmt(n[1], 2)]; }, sep: function (st) { return [deg(st.t) / 10]; }, minSep: 1 }); },
        function (E) { E.pregunta("¿Qué fórmulas dan x′, y′?", [['f', "x′ = x cos θ + y sen θ, y′ = −x sen θ + y cos θ"], ['g', "x′ = x cos θ − y sen θ, y′ = x sen θ + y cos θ"], ['h', "x′ = x − θ, y′ = y − θ"]], { correcta: 'f', ok: '¡Eso! Es la rotación de ángulo −θ.', mal: 'Esa es la rotación del punto por +θ: aquí los ejes van por delante.', alAcertar: function () { E.prueba(['Visto desde los ejes nuevos, el punto parece haber girado −θ.', 'Usando la fórmula de la rotación con −θ: cos(−θ) = cos θ y sen(−θ) = −sen θ.', "Así <b><i>x</i>′ = <i>x</i> cos θ + <i>y</i> sen θ, <i>y</i>′ = −<i>x</i> sen θ + <i>y</i> cos θ</b>. Se usa para eliminar el término <i>xy</i> de una cónica."]); } }); },
        function (E) { E.teorema('eB-3-1', "Si los ejes giran un ángulo θ, las coordenadas nuevas son <i>x</i>′ = <i>x</i> cos θ + <i>y</i> sen θ, <i>y</i>′ = −<i>x</i> sen θ + <i>y</i> cos θ."); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Sobre el eje', txt: "Gire los ejes hasta que el punto quede sobre el eje x′.", check: function (st) { return Math.abs(nuevas(st.t)[1]) < .05; }, ok: 'θ = arctan(2/4) ≈ 27°.' },
          { t: 'Calcule', txt: "Con θ = 90°, ¿cuál es la nueva coordenada x′ de (4, 2)?", pedir: "x′ =", resp: 2, ok: '4·0 + 2·1 = 2.' }]); }
      ]
    });
  };

  /* =====================================================================
     C.1 · Los dos espejos (isometrías)
     ===================================================================== */
  R['isometrias'] = function (raiz) {
    var W = 720, H = 450, O = [300, 300];
    function refl(p, a) { var d = [Math.cos(a), -Math.sin(a)], v = G.s(p, O), t = v[0] * d[0] + v[1] * d[1], pr = G.a(O, G.k(d, t)); return G.a(pr, G.s(pr, p)); }
    function reflAng(ang, a) { return 2 * -a - ang; }
    crear(raiz, {
      id: 'C-1', icono: '🪞', titulo: 'Recorrido: los dos espejos', sub: 'Descubra la composición de reflexiones · unos 6 minutos',
      tema: { osc: '#24160d', osc2: '#3d2717', lienzo: '#f3e8d0', acento: '#9a4a1a', oro: '#2e86ab' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { a1: rad(0), a2: rad(35), F: [470, 230] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: [O[0] + 300 * Math.cos(st.a2), O[1] - 300 * Math.sin(st.a2)], col: '#2e86ab', mover: function (q) { var d = Math.round(deg(Math.atan2(O[1] - q[1], q[0] - O[0]))); st.a2 = rad(clamp(d, 5, 175)); } }, { p: st.F, col: '#d1495b', mover: function (q) { st.F = [clamp(q[0], 30, W - 30), clamp(q[1], 30, O[1] - 20)]; } }]; },
      dibujar: function (g, st) {
        [st.a1, st.a2].forEach(function (a, i) { var p1 = [O[0] - 320 * Math.cos(a), O[1] + 320 * Math.sin(a)], p2 = [O[0] + 320 * Math.cos(a), O[1] - 320 * Math.sin(a)]; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(160,200,230,.9)'; g.lineWidth = 9; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); g.restore(); D.rotulo(g, 'espejo ' + (i + 1), p2[0] - 30, p2[1] - 14, '#1d5f94', 12, 800, 'rgba(255,255,255,.85)'); });
        var F1 = refl(st.F, st.a1), F2 = refl(F1, st.a2);
        var ang0 = .3;
        huella(g, st.F, ang0, [1, 1], '#9a4a1a');
        huella(g, F1, -ang0 + 2 * -st.a1 + PI * 0, [1, -1], 'rgba(154,74,26,.45)');
        huella(g, F2, ang0 + 2 * -(st.a2 - st.a1), [1, 1], '#2e86ab');
        D.seg(g, st.F, F1, 'rgba(0,0,0,.25)', 1.5, [4, 4]); D.seg(g, F1, F2, 'rgba(0,0,0,.25)', 1.5, [4, 4]);
        if (st.etapa >= 1) { g.save(); g.strokeStyle = 'rgba(46,134,171,.5)'; g.setLineDash([3, 5]); g.beginPath(); g.arc(O[0], O[1], G.d(O, st.F), 0, 7); g.stroke(); g.restore(); D.ang(g, O, st.F, F2, 50, '#2e86ab', { txt: fmt(2 * deg(st.a2 - st.a1), 0) + '°', burbuja: true, sep: 20 }); }
        D.burbuja(g, 'ángulo entre los espejos: ' + fmt(deg(st.a2 - st.a1), 0) + '°', 160, 28, '#9a4a1a');
        if (st.etapa >= 1) D.burbuja(g, 'la huella azul es la original girada ' + fmt(2 * deg(st.a2 - st.a1), 0) + '°', 470, 28, '#2e86ab');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una huella se refleja en el espejo 1 (queda al revés, tenue) y esa imagen se refleja en el espejo 2 (azul). Los espejos se cortan en <i>O</i>.</p>'); E.apuesta('¿Qué movimiento lleva la huella original a la azul?', [['rot', 'Una rotación alrededor de O, del doble del ángulo entre los espejos'], ['tras', 'Una traslación'], ['ref', 'Otra reflexión']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Cambie el ángulo entre los espejos (azul) y mueva la huella (roja). <b>Anote tres ángulos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['ángulo entre espejos', 'giro de la huella'], fila: function (st) { return [fmt(deg(st.a2 - st.a1), 0) + '°', '<b>' + fmt(2 * deg(st.a2 - st.a1), 0) + '°</b>']; }, sep: function (st) { return [deg(st.a2) / 5]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Por qué el giro es el doble del ángulo entre los espejos?', [['dos', 'Cada reflexión duplica el ángulo de la huella con su espejo, y las dos cuentas se suman'], ['sim', 'Por simetría'], ['nada', 'Es una coincidencia']], { correcta: 'dos', ok: '¡Eso!', mal: 'Mida el ángulo de la huella con cada espejo.', alAcertar: function () { E.prueba(['Una reflexión es una isometría que invierte la orientación; dos reflexiones la devuelven: el resultado conserva orientación.', 'Si la huella forma un ángulo α con el espejo 1, su reflejo forma −α; con el espejo 2 (a φ del primero), el segundo reflejo queda en 2φ + α.', 'Resultado: <b>rotación de 2φ alrededor de <i>O</i></b>. Si los espejos fueran paralelos, el resultado sería una traslación del doble de su distancia.']); } }); },
        function (E) { E.teorema('eC-1-5', 'La composición de dos reflexiones en rectas que se cortan en <i>O</i> con ángulo φ es una rotación de centro <i>O</i> y ángulo 2φ; si las rectas son paralelas, es una traslación.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Media vuelta', txt: 'Logre que la huella azul quede girada 180°.', check: function (st) { return Math.abs(deg(st.a2 - st.a1) - 90) < .5; }, ok: 'Espejos perpendiculares: simetría central.' },
          { t: 'Calcule', txt: 'Dos espejos forman 25°. ¿Cuántos grados gira la composición?', pedir: 'giro =', unidad: '°', resp: 50, ok: 'El doble.' }]); }
      ]
    });
  };

  /* =====================================================================
     C.2 · La cámara oscura (homotecias)
     ===================================================================== */
  R['homotecias-o-dilataciones'] = function (raiz) {
    var W = 720, H = 440, O = [360, 220], K = 50;
    crear(raiz, {
      id: 'C-2', icono: '📷', titulo: 'Recorrido: la cámara oscura', sub: 'Descubra las homotecias, también con razón negativa · unos 6 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#2a1b11', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { k: -1.5 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: [O[0] + st.k * 120, 400], col: '#ffd166', mover: function (q) { var k = Math.round((q[0] - O[0]) / 120 * 4) / 4; if (Math.abs(k) < .25) k = k < 0 ? -.25 : .25; st.k = clamp(k, -2.5, 2.5); } }]; },
      dibujar: function (g, st) {
        var T = function (p) { return [O[0] + st.k * p[0] * K - 150 * 0, O[1] - st.k * p[1] * K]; }, T0 = function (p) { return [O[0] - 150 + p[0] * K * .0 + (p[0]) * K, O[1] - p[1] * K]; };
        var base = function (p) { return [O[0] - 180 + p[0] * 50, O[1] - p[1] * 50]; };
        var obj = function (p) { return [p[0] - 3.6, p[1]]; };
        var Tf = function (p) { var q = obj(p); return [O[0] + st.k * q[0] * K, O[1] - st.k * q[1] * K]; };
        var Tb = function (p) { var q = obj(p); return [O[0] + q[0] * K, O[1] - q[1] * K]; };
        D.seg(g, [O[0], 40], [O[0], 400], 'rgba(255,255,255,.15)', 14);
        g.save(); g.fillStyle = '#111'; g.beginPath(); g.arc(O[0], O[1], 6, 0, 7); g.fill(); g.restore();
        [[1, 1], [1, -1], [0, 1.2]].forEach(function (p) { D.seg(g, Tb(p), Tf(p), 'rgba(255,230,160,.35)', 1.3, [4, 4]); });
        carita(g, Tb, '#f4a261'); carita(g, Tf, st.k < 0 ? '#5aa9e6' : '#8ab17d');
        D.rotulo(g, 'agujero (centro O)', O[0], 30, '#ffe6b8', 12, 800);
        g.save(); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(O[0] - 300, 392, 600, 16); g.restore(); D.rotulo(g, 'k', O[0] + st.k * 120, 424, '#ffd166', 13, 800);
        D.burbuja(g, 'k = ' + fmt(st.k, 2), 100, 28, '#e0a100', '#2b1a00'); D.burbuja(g, st.k < 0 ? 'imagen invertida (girada 180°)' : 'imagen derecha', 330, 28, st.k < 0 ? '#2e86ab' : '#4a6a1c'); D.burbuja(g, 'área × ' + fmt(st.k * st.k, 2), 560, 28, '#9a4a1a');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En una cámara oscura, la luz de la carita pasa por un agujero <i>O</i> y forma una imagen al otro lado: es una <b>homotecia</b> de centro <i>O</i> y razón <i>k</i>.</p>'); E.apuesta('¿Cómo es la imagen cuando k es negativo?', [['inv', 'Invertida (patas arriba)'], ['der', 'Derecha y más grande'], ['nada', 'No se forma imagen']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la manija amarilla para cambiar <i>k</i>, positivo y negativo. <b>Anote tres razones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['k', 'imagen', 'lados ×', 'área ×'], fila: function (st) { return [fmt(st.k, 2), st.k < 0 ? 'invertida' : 'derecha', fmt(Math.abs(st.k), 2), '<b>' + fmt(st.k * st.k, 2) + '</b>']; }, sep: function (st) { return [st.k * 4]; }, minSep: .5 }); },
        function (E) { E.pregunta('Una homotecia de razón k = −1, ¿qué movimiento es?', [['sim', 'Una simetría central (rotación de 180°)'], ['ref', 'Una reflexión'], ['id', 'La identidad']], { correcta: 'sim', ok: '¡Eso!', mal: 'Pruebe con k = −1.', alAcertar: function () { E.prueba(['La homotecia de centro <i>O</i> y razón <i>k</i> lleva <i>P</i> a <i>O</i> + <i>k</i>(<i>P</i> − <i>O</i>): el punto, la imagen y <i>O</i> están alineados.', 'Multiplica las distancias por |<i>k</i>| y las áreas por <i>k</i>², conserva los ángulos y lleva rectas a rectas paralelas: produce figuras <b>semejantes</b>.', 'Si <i>k</i> < 0 la imagen queda del otro lado de <i>O</i>, girada 180°. Con <i>k</i> = −1 es la simetría central.']); } }); },
        function (E) { E.teorema('eC-2-2', 'Una homotecia de razón <i>k</i> multiplica las distancias por |<i>k</i>|, conserva los ángulos y lleva cada recta a una recta paralela.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Simetría central', txt: 'Ponga k = −1.', check: function (st) { return st.k === -1; }, ok: 'Mismo tamaño, girada 180°.' },
          { t: 'Calcule', txt: 'Con k = −3, ¿cuántas veces crece el área?', pedir: 'factor =', resp: 9, ok: '(−3)² = 9.' }]); }
      ]
    });
  };

  /* =====================================================================
     C.3 · Deformar la foto (transformaciones lineales y matrices)
     ===================================================================== */
  R['transformaciones-lineales-y-matrices'] = function (raiz) {
    var W = 720, H = 440, O = [360, 240], K = 70;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K * 4) / 4, Math.round((O[1] - q[1]) / K * 4) / 4]; }
    function det(st) { return st.e1[0] * st.e2[1] - st.e1[1] * st.e2[0]; }
    crear(raiz, {
      id: 'C-3', icono: '🖼️', titulo: 'Recorrido: deformar la foto', sub: 'Descubra las matrices como transformaciones · unos 6 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { e1: [1.5, .25], e2: [.5, 1.25] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.e1), col: '#d1495b', mover: function (q) { st.e1 = co(q); } }, { p: px(st.e2), col: '#2e86ab', mover: function (q) { st.e2 = co(q); } }]; },
      dibujar: function (g, st) {
        ejes(g, px, [-5, 5], [-3, 3], 'rgba(107,74,43,.4)', ['x', 'y']);
        var T = function (p) { return px([p[0] * st.e1[0] + p[1] * st.e2[0], p[0] * st.e1[1] + p[1] * st.e2[1]]); };
        D.camino(g, [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (p) { return px(p); })); g.strokeStyle = 'rgba(107,74,43,.5)'; g.setLineDash ? g.setLineDash([5, 4]) : 0; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
        D.camino(g, [[0, 0], [1, 0], [1, 1], [0, 1]].map(T)); g.fillStyle = 'rgba(244,162,97,.25)'; g.fill(); g.strokeStyle = '#c47800'; g.lineWidth = 2; g.stroke();
        carita(g, function (p) { return T([.5 + .42 * p[0], .5 + .42 * p[1]]); }, '#e76f51');
        vec(g, px([0, 0]), px(st.e1), '#d1495b', 3); vec(g, px([0, 0]), px(st.e2), '#2e86ab', 3);
        D.burbuja(g, 'matriz [ ' + fmt(st.e1[0], 2) + '  ' + fmt(st.e2[0], 2) + ' ; ' + fmt(st.e1[1], 2) + '  ' + fmt(st.e2[1], 2) + ' ]', 170, 28, '#5c4410'); D.burbuja(g, 'det = ' + fmt(det(st), 2) + ' (área del cuadrado transformado)', 480, 28, Math.abs(det(st)) < 1e-9 ? '#a11d2e' : '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una foto cuadrada se deforma con una <b>transformación lineal</b>. Todo queda decidido por a dónde van los vectores (1, 0) (rojo) y (0, 1) (azul).</p>'); E.apuesta('¿Qué son las columnas de la matriz de la transformación?', [['img', 'Las imágenes de (1, 0) y de (0, 1)'], ['ori', 'Los vectores (1, 0) y (0, 1)'], ['dim', 'El ancho y el alto de la foto']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva las puntas roja y azul. <b>Anote tres matrices</b>, una que aplaste la foto.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['columna 1', 'columna 2', 'det'], fila: function (st) { return ['(' + st.e1.map(function (x) { return fmt(x, 2); }).join(', ') + ')', '(' + st.e2.map(function (x) { return fmt(x, 2); }).join(', ') + ')', '<b>' + fmt(det(st), 2) + '</b>']; }, sep: function (st) { return st.e1.concat(st.e2); }, minSep: .3 }); },
        function (E) { E.pregunta('¿Qué indica que det = 0?', [['plano', 'La foto queda aplastada en una recta: las columnas son paralelas'], ['grande', 'La foto crece mucho'], ['gira', 'La foto gira']], { correcta: 'plano', ok: '¡Eso!', mal: 'Mire la figura cuando el determinante se acerca a 0.', alAcertar: function () { E.prueba(['Como <i>T</i>(<i>x</i>, <i>y</i>) = <i>x T</i>(1, 0) + <i>y T</i>(0, 1), basta saber las imágenes de la base: son las <b>columnas</b> de la matriz.', 'El cuadrado unidad va al paralelogramo de lados las dos columnas: su área es |det|, y todas las áreas se multiplican por |det|.', 'Si det = 0, las columnas son paralelas y la foto se aplasta en una recta (o un punto): la transformación no tiene inversa.']); } }); },
        function (E) { E.teorema('eC-3-1', 'Toda transformación lineal del plano tiene una matriz cuyas columnas son las imágenes de (1, 0) y (0, 1); multiplica las áreas por el valor absoluto de su determinante.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Rotación de 90°', txt: 'Arme la matriz de la rotación de 90°.', check: function (st) { return st.e1[0] === 0 && st.e1[1] === 1 && st.e2[0] === -1 && st.e2[1] === 0; }, ok: 'Columnas (0, 1) y (−1, 0); det = 1.' },
          { t: 'Aplastar', txt: 'Aplaste la foto en una recta (sin que las columnas sean nulas).', check: function (st) { return Math.abs(det(st)) < 1e-9 && Math.hypot(st.e1[0], st.e1[1]) > 0 && Math.hypot(st.e2[0], st.e2[1]) > 0; }, ok: 'Columnas paralelas: det = 0.' },
          { t: 'Calcule', txt: 'det de la matriz con columnas (2, 1) y (1, 3).', pedir: 'det =', resp: 5, ok: '2 · 3 − 1 · 1 = 5.' }]); }
      ]
    });
  };

  /* =====================================================================
     D.2 · La antena parabólica (parábola)
     ===================================================================== */
  R['la-parabola'] = function (raiz) {
    var W = 720, H = 440, V = [360, 360], K = 40;
    function px(p) { return [V[0] + p[0] * K, V[1] - p[1] * K]; }
    function y(st, x) { return x * x / (4 * st.p); }
    crear(raiz, {
      id: 'D-2', icono: '📡', titulo: 'Recorrido: la antena parabólica', sub: 'Descubra la parábola y su foco · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 410 },
      estado: function () { return { p: 2, x: 3 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px([st.x, y(st, st.x)]), col: '#d1495b', mover: function (q) { st.x = clamp((q[0] - V[0]) / K, -7, 7); } }, { p: px([0, st.p]), col: '#e0a100', mover: function (q) { st.p = clamp(Math.round((V[1] - q[1]) / K * 4) / 4, .75, 4); } }]; },
      dibujar: function (g, st) {
        var p = st.p, xs = [];
        for (var x = -8; x <= 8.01; x += .1) { var yy = y(st, x); if (yy < 9.5) xs.push(px([x, yy])); }
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#9aa3ad'; g.lineWidth = 12; g.beginPath(); xs.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); g.strokeStyle = '#eef1f4'; g.lineWidth = 5; g.stroke(); g.restore();
        D.seg(g, px([-8.5, -p]), px([8.5, -p]), '#8e44ad', 2, [8, 5]); D.rotulo(g, 'directriz', px([7, -p])[0], px([7, -p])[1] + 14, '#8e44ad', 12, 800);
        var F = px([0, p]); g.save(); g.fillStyle = '#e0a100'; g.shadowColor = '#ffd23f'; g.shadowBlur = 16; g.beginPath(); g.arc(F[0], F[1], 8, 0, 7); g.fill(); g.restore(); D.etq(g, 'F', F[0] + 16, F[1] - 6, '#7a5a00', 20);
        if (st.etapa >= 1 || st.prueba >= 1) [-6, -4, -2, 2, 4, 6].forEach(function (x) { var Pq = [x, y(st, x)]; if (Pq[1] > 9) return; D.seg(g, px([x, 9.5]), px(Pq), 'rgba(255,200,60,.7)', 1.5); D.seg(g, px(Pq), F, 'rgba(255,200,60,.7)', 1.5); });
        var P = [st.x, y(st, st.x)], Pp = px(P), Dd = px([st.x, -p]);
        D.seg(g, Pp, F, '#d1495b', 3); D.seg(g, Pp, Dd, '#8e44ad', 3); D.punto(g, Pp, '#d1495b', 6);
        D.burbuja(g, 'PF = ' + fmt(G.d(P, [0, p]), 2), 140, 28, '#d1495b'); D.burbuja(g, 'distancia a la directriz = ' + fmt(P[1] + p, 2), 380, 28, '#8e44ad'); D.burbuja(g, 'y = x² ÷ ' + fmt(4 * p, 2), 600, 28, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una antena parabólica recibe ondas que llegan paralelas desde un satélite. El receptor va en un punto especial, el <b>foco</b> <i>F</i>.</p>'); E.apuesta('¿Qué tienen de especial los puntos de la antena?', [['eq', 'Están a igual distancia del foco y de una recta (la directriz)'], ['circ', 'Están a igual distancia del foco'], ['nada', 'Nada en especial']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el punto <i>P</i> por la antena (rojo) y el foco (amarillo). <b>Anote tres puntos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['P', 'PF', 'a la directriz'], fila: function (st) { var P = [st.x, y(st, st.x)]; return ['(' + fmt(P[0], 2) + ', ' + fmt(P[1], 2) + ')', '<b>' + fmt(G.d(P, [0, st.p]), 2) + '</b>', '<b>' + fmt(P[1] + st.p, 2) + '</b>']; }, sep: function (st) { return [st.x, st.p]; }, minSep: .8 }); },
        function (E) { E.pregunta('Si PF = distancia a la directriz y = −p, con F = (0, p), ¿qué ecuación sale?', [['f', 'x² = 4py'], ['g', 'x² + y² = p²'], ['h', 'y = px']], { correcta: 'f', ok: '¡Eso! La ecuación canónica:', mal: 'Plantee √(x² + (y − p)²) = y + p.', alAcertar: function () { E.prueba(['√(<i>x</i>² + (<i>y</i> − <i>p</i>)²) = <i>y</i> + <i>p</i>.', 'Elevando al cuadrado: <i>x</i>² + <i>y</i>² − 2<i>py</i> + <i>p</i>² = <i>y</i>² + 2<i>py</i> + <i>p</i>², es decir, <b><i>x</i>² = 4<i>p y</i></b>.', 'Propiedad de reflexión: los rayos paralelos al eje se reflejan hacia el foco (líneas amarillas). Por eso el receptor va en <i>F</i>.']); } }); },
        function (E) { E.teorema('eD-2-2', 'La parábola de foco (0, <i>p</i>) y directriz <i>y</i> = −<i>p</i> tiene ecuación <i>x</i>² = 4<i>p y</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'y = x²/8', txt: 'Ajuste el foco para que la antena sea y = x² ÷ 8.', check: function (st) { return st.p === 2; }, ok: '4p = 8: p = 2.' },
          { t: 'Calcule', txt: 'La parábola x² = 12y, ¿a qué altura tiene el foco?', pedir: 'p =', resp: 3, ok: '4p = 12.' }]); }
      ]
    });
  };

  /* =====================================================================
     D.3 · El jardinero (elipse)
     ===================================================================== */
  R['la-elipse'] = function (raiz) {
    var W = 720, H = 440, O = [360, 240], K = 34;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function b(st) { return Math.sqrt(Math.max(0, st.a * st.a - st.c * st.c)); }
    function P(st) { return [st.a * Math.cos(st.t), b(st) * Math.sin(st.t)]; }
    crear(raiz, {
      id: 'D-3', icono: '🌷', titulo: 'Recorrido: el jardinero', sub: 'Descubra la elipse con una cuerda y dos estacas · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { a: 6, c: 4, t: 1.1, rastro: [] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(P(st)), col: '#d1495b', mover: function (q) { var x = (q[0] - O[0]) / K, yy = (O[1] - q[1]) / K; st.t = Math.atan2(yy / Math.max(.01, b(st)), x / st.a); } }, { p: px([st.c, 0]), col: '#e0a100', mover: function (q) { st.c = clamp(Math.round((q[0] - O[0]) / K * 4) / 4, 0, st.a - .25); } }]; },
      dibujar: function (g, st) {
        var bb = b(st);
        g.save(); g.fillStyle = 'rgba(120,90,40,.35)'; g.beginPath(); g.ellipse(O[0], O[1], st.a * K, bb * K, 0, 0, 7); g.fill(); g.restore();
        for (var i = 0; i < 40; i++) { var a = i / 40 * 2 * PI, q = px([st.a * .92 * Math.cos(a), bb * .92 * Math.sin(a)]); g.fillStyle = ['#e76f51', '#e9c46a', '#c77dff', '#f4f6f8'][i % 4]; g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fill(); }
        g.save(); g.strokeStyle = 'rgba(60,40,10,.6)'; g.setLineDash([5, 5]); g.lineWidth = 2; g.beginPath(); g.ellipse(O[0], O[1], st.a * K, bb * K, 0, 0, 7); g.stroke(); g.restore();
        var F1 = px([-st.c, 0]), F2 = px([st.c, 0]), Pp = px(P(st));
        g.save(); g.strokeStyle = '#f4f1e8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(F1[0], F1[1]); g.lineTo(Pp[0], Pp[1]); g.lineTo(F2[0], F2[1]); g.stroke(); g.restore();
        [F1, F2].forEach(function (f) { g.save(); g.fillStyle = '#6b4a2b'; g.fillRect(f[0] - 4, f[1] - 14, 8, 18); g.restore(); });
        g.save(); g.strokeStyle = '#2b2d31'; g.lineWidth = 4; g.beginPath(); g.moveTo(Pp[0], Pp[1]); g.lineTo(Pp[0] + 10, Pp[1] - 22); g.stroke(); g.restore();
        D.etq(g, 'F₁', F1[0], F1[1] + 22, '#2a2a10', 18, 'rgba(255,255,255,.8)'); D.etq(g, 'F₂', F2[0], F2[1] + 22, '#2a2a10', 18, 'rgba(255,255,255,.8)');
        var d1 = G.d(P(st), [-st.c, 0]), d2 = G.d(P(st), [st.c, 0]);
        D.burbuja(g, 'PF₁ + PF₂ = ' + fmt(d1, 2) + ' + ' + fmt(d2, 2) + ' = ' + fmt(d1 + d2, 2), 220, 28, '#4a6a1c'); D.burbuja(g, 'a = ' + fmt(st.a, 2) + '  b = ' + fmt(bb, 2) + '  c = ' + fmt(st.c, 2), 540, 28, '#2a3a16');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un jardinero clava dos estacas <i>F</i>₁ y <i>F</i>₂, ata a ellas una cuerda floja y, con un palo que mantiene la cuerda tensa, marca el borde de un cantero de flores.</p>'); E.apuesta('¿Qué figura marca?', [['elip', 'Una elipse'], ['circ', 'Una circunferencia'], ['ovalo', 'Un óvalo cualquiera, sin propiedad especial']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el palo (rojo) alrededor y corra las estacas (amarillo). <b>Anote tres puntos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['PF₁', 'PF₂', 'suma'], fila: function (st) { var p = P(st); return [fmt(G.d(p, [-st.c, 0]), 2), fmt(G.d(p, [st.c, 0]), 2), '<b>' + fmt(G.d(p, [-st.c, 0]) + G.d(p, [st.c, 0]), 2) + '</b>']; }, sep: function (st) { return [st.t * 3, st.c]; }, minSep: 1 }); },
        function (E) { E.pregunta('La suma es siempre 2a (el largo de la cuerda). ¿Qué relación hay entre a, b y c?', [['f', 'a² = b² + c²'], ['g', 'a = b + c'], ['h', 'c² = a² + b²']], { correcta: 'f', ok: '¡Eso!', mal: 'Mire el punto más alto de la elipse.', alAcertar: function () { E.prueba(['En el punto más alto (0, <i>b</i>), los dos tramos de cuerda son iguales: cada uno mide <i>a</i>.', 'Ese tramo es la hipotenusa de un triángulo de catetos <i>b</i> y <i>c</i>: <b><i>a</i>² = <i>b</i>² + <i>c</i>²</b>.', 'Con eso la ecuación queda <i>x</i>²/<i>a</i>² + <i>y</i>²/<i>b</i>² = 1. Si las estacas se juntan (<i>c</i> = 0), es una circunferencia.']); } }); },
        function (E) { E.teorema('eD-3-2', 'La elipse de focos (±<i>c</i>, 0) y suma de distancias 2<i>a</i> tiene ecuación <i>x</i>²/<i>a</i>² + <i>y</i>²/<i>b</i>² = 1, con <i>b</i>² = <i>a</i>² − <i>c</i>².'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Un círculo', txt: 'Junte las estacas.', check: function (st) { return st.c === 0; }, ok: 'Con c = 0, b = a: circunferencia.' },
          { t: 'Calcule', txt: 'Una elipse con a = 5 y c = 3. ¿Cuánto vale b?', pedir: 'b =', resp: 4, ok: '√(25 − 9) = 4.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
