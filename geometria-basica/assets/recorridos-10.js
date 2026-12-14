/* Geometría Básica — recorridos de 12.2–12.7, 8.8 y 5.1 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  function Pr(c, k) { return function (p) { return [c[0] + k * (p[0] - .55 * p[1]), c[1] - k * (p[2] + .35 * p[1])]; }; }
  function vec(g, a, b, col, lw) { D.flecha(g, a, b, 'rgba(0,0,0,.3)', (lw || 3) + 3); D.flecha(g, a, b, col, lw || 3); }
  function n3(v) { return Math.hypot(v[0], v[1], v[2]); } function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  /* =====================================================================
     12.2 · El remolcador (proyección ortogonal)
     ===================================================================== */
  R['proyeccion-ortogonal-y-bases-ortonormales'] = function (raiz) {
    var W = 720, H = 440, B = [250, 260], K = 30;
    function proy(st) { var u = st.F, d = [1, 0]; var t = u[0] * d[0] + u[1] * d[1]; return [t * d[0], t * d[1]]; }
    function barco(g, p, col, esc) { g.save(); g.translate(p[0], p[1]); g.scale(esc, esc); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(4, 6, 62, 18, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.moveTo(-60, -14); g.lineTo(44, -14); g.quadraticCurveTo(70, 0, 44, 14); g.lineTo(-60, 14); g.closePath(); g.fill(); g.fillStyle = '#f4f6f8'; g.fillRect(-40, -9, 46, 18); g.fillStyle = '#3d4248'; g.fillRect(-20, -5, 10, 10); g.restore(); }
    crear(raiz, {
      id: '12-2', icono: '🚢', titulo: 'Recorrido: el remolcador', sub: 'Descubra la proyección ortogonal · unos 6 minutos',
      tema: { osc: '#0f2f4a', osc2: '#17476e', lienzo: '#2a7fb8', acento: '#17609a', oro: '#f2a541' },
      W: W, H: H, fondo: 'mar',
      estado: function () { return { F: [180, -120] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: G.a(B, st.F), col: '#f2a541', mover: function (q) { var v = G.s(q, B), n = Math.hypot(v[0], v[1]); if (n > 260) v = G.k(G.u(v), 260); if (n < 40) v = G.k(G.u(v), 40); st.F = v; } }]; },
      dibujar: function (g, st) {
        g.fillStyle = '#c9b48a'; g.fillRect(0, 160, W, 18); g.fillRect(0, 342, W, 18); g.fillStyle = '#7aa35a'; g.fillRect(0, 0, W, 160); g.fillRect(0, 360, W, H - 360);
        D.rotulo(g, 'canal (dirección v)', 600, 330, '#fff', 12, 800, 'rgba(0,40,70,.6)'); vec(g, [520, 312], [680, 312], '#ffffff', 2);
        var P = proy(st), T = G.a(B, st.F);
        g.save(); g.strokeStyle = '#3a2a10'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(B[0] + 50, B[1]); g.lineTo(T[0], T[1]); g.stroke(); g.restore();
        barco(g, B, '#7a1f2b', 1); barco(g, T, '#e8a317', .5);
        D.seg(g, T, G.a(B, P), 'rgba(255,255,255,.7)', 1.6, [5, 5]);
        vec(g, B, G.a(B, P), '#2a9d5c', 4); vec(g, G.a(B, P), T, '#5aa9e6', 3); vec(g, B, T, '#f2a541', 4);
        D.ang(g, G.a(B, P), B, T, 12, '#fff', { recto: true });
        if (st.etapa >= 1) { var n = Math.hypot(st.F[0], st.F[1]) / K, c = P[0] / K; D.burbuja(g, '‖F‖ = ' + fmt(n, 2), 110, 28, '#c47800'); D.burbuja(g, 'proyección sobre v = ' + fmt(c, 2), 300, 28, '#2a9d5c'); D.burbuja(g, 'hacia la orilla = ' + fmt(Math.abs(st.F[1]) / K, 2), 520, 28, '#2e86ab'); }
        if (st.prueba >= 2) D.burbuja(g, 'proy_v F = (F · v ÷ ‖v‖²) v', W / 2, 62, '#17609a');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un remolcador jala un barco por un canal recto con una cuerda que no va paralela al canal. Solo una parte de la fuerza <i>F</i> hace avanzar el barco; la otra lo empuja contra la orilla.</p>'); E.apuesta('¿Cuál es la parte de F que hace avanzar el barco por el canal?', [['proy', 'Su sombra sobre la dirección del canal (la proyección)'], ['toda', 'Toda F'], ['perp', 'La parte perpendicular al canal']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el remolcador. La flecha verde es lo que avanza el barco y la azul lo que lo empuja a la orilla. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['‖F‖', 'ángulo', 'proyección', 'hacia la orilla'], fila: function (st) { var n = Math.hypot(st.F[0], st.F[1]); return [fmt(n / K, 2), fmt(deg(Math.atan2(-st.F[1], st.F[0])), 0) + '°', '<b>' + fmt(st.F[0] / K, 2) + '</b>', fmt(Math.abs(st.F[1]) / K, 2)]; }, sep: function (st) { return [st.F[0] / 20, st.F[1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('Las dos partes (verde y azul) suman F y son perpendiculares. ¿Cómo se calcula la verde?', [['f', '(F · v ÷ ‖v‖²) v'], ['fv', '(F · v) v'], ['suma', 'F + v']], {
            correcta: 'f', ok: '¡Eso! Y si ‖v‖ = 1, es simplemente (F · v) v.', mal: 'Hay que dividir por ‖v‖² para que no dependa del tamaño de v.',
            alAcertar: function () { E.prueba(['Se busca un múltiplo λ<i>v</i> tal que <i>F</i> − λ<i>v</i> sea perpendicular a <i>v</i>.', '(<i>F</i> − λ<i>v</i>) · <i>v</i> = 0 da λ = (<i>F</i> · <i>v</i>) ÷ ‖<i>v</i>‖².', 'Así <b>proy<sub>v</sub> <i>F</i> = (<i>F</i> · <i>v</i> ÷ ‖<i>v</i>‖²) <i>v</i></b>, y <i>F</i> = proyección + componente ortogonal. Con una base ortonormal, las coordenadas son estos productos internos.']); } });
        },
        function (E) { E.teorema('e12-2-1', 'La proyección ortogonal de <i>u</i> sobre <i>v</i> ≠ 0 es proy<sub><i>v</i></sub> <i>u</i> = ((<i>u</i> · <i>v</i>) ÷ ‖<i>v</i>‖²) <i>v</i>; y <i>u</i> − proy<sub><i>v</i></sub> <i>u</i> es perpendicular a <i>v</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Sin empujar la orilla', txt: 'Ubique el remolcador para que no empuje nada hacia la orilla.', check: function (st) { return Math.abs(st.F[1]) < 2 && st.F[0] > 0; }, ok: 'F es paralela al canal: la proyección es toda F.' },
          { t: 'Calcule', txt: 'Proyección de (3, 4) sobre (1, 0): ¿su primera coordenada?', pedir: 'x =', resp: 3, ok: '(3·1 + 4·0) ÷ 1 = 3.' },
          { t: 'Con otra dirección', txt: 'Proyección de (2, 4) sobre (1, 1). ¿Su primera coordenada?', pedir: 'x =', resp: 3, ok: '(2 + 4) ÷ 2 = 3: la proyección es (3, 3).' }]); }
      ]
    });
  };

  /* =====================================================================
     12.3 · La llave y el tornillo (producto vectorial)
     ===================================================================== */
  R['el-producto-vectorial'] = function (raiz) {
    var W = 720, H = 440, T = [180, 240], K = 30;
    function r(st) { return [st.d, 0]; }
    function torque(st) { var rr = r(st), F = st.F; return (rr[0] * (-F[1]) - rr[1] * F[0]) / K / K; }
    crear(raiz, {
      id: '12-3', icono: '🔧', titulo: 'Recorrido: la llave y el tornillo', sub: 'Descubra el producto vectorial · unos 8 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { d: 300, F: [60, -100] }; },
      manijas: function (st) { if (st.etapa === 2) return []; var M = [T[0] + st.d, T[1]]; return [{ p: G.a(M, st.F), col: '#d1495b', mover: function (q) { var v = G.s(q, M), n = Math.hypot(v[0], v[1]); if (n > 160) v = G.k(G.u(v), 160); if (n < 30) v = G.k(G.u(v), 30); st.F = v; } }, { p: M, col: '#2e86ab', mover: function (q) { st.d = clamp(q[0] - T[0], 90, 470); } }]; },
      dibujar: function (g, st) {
        var M = [T[0] + st.d, T[1]], tq = torque(st);
        if (st.prueba >= 2) { D.tinte(g, [T, M, G.a(M, st.F), G.a(T, st.F)], 'rgba(46,134,171,.25)'); D.seg(g, G.a(T, st.F), G.a(M, st.F), 'rgba(46,134,171,.7)', 1.5, [5, 4]); D.seg(g, T, G.a(T, st.F), 'rgba(46,134,171,.7)', 1.5, [5, 4]); }
        g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 6; var gr = g.createLinearGradient(0, T[1] - 14, 0, T[1] + 14); gr.addColorStop(0, '#eef1f4'); gr.addColorStop(1, '#8a939c'); g.fillStyle = gr; g.beginPath(); if (g.roundRect) g.roundRect(T[0], T[1] - 13, 500, 26, 13); else g.rect(T[0], T[1] - 13, 500, 26); g.fill(); g.restore();
        g.save(); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(T[0], T[1], 40, 0, 7); g.fill(); g.strokeStyle = '#6b737c'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#3d4248'; g.beginPath(); for (var i = 0; i < 6; i++) { var a = i * PI / 3 + st.giro || 0; g.lineTo(T[0] + 20 * Math.cos(i * PI / 3), T[1] + 20 * Math.sin(i * PI / 3)); } g.closePath(); g.fill(); g.restore();
        D.persona(g, G.a(M, G.k(G.u(st.F), -20)), G.a(M, st.F), '#d1495b', '#3b2a1e');
        vec(g, T, M, '#2e86ab', 3); vec(g, M, G.a(M, st.F), '#d1495b', 4);
        D.ang(g, M, [M[0] + 40, M[1]], G.a(M, st.F), 26, '#c47800', { alfa: .3 });
        D.etq(g, 'r', (T[0] + M[0]) / 2, T[1] + 30, '#1d5f94', 20); D.etq(g, 'F', M[0] + st.F[0] + 14, M[1] + st.F[1] - 10, '#a11d2e', 20);
        if (st.etapa >= 1) { D.burbuja(g, '‖r‖ = ' + fmt(st.d / K, 1) + '   ‖F‖ = ' + fmt(Math.hypot(st.F[0], st.F[1]) / K, 1), 150, 28, '#5c421f'); D.burbuja(g, 'giro (‖r × F‖) = ' + fmt(Math.abs(tq), 1) + (tq > 0 ? ' ↺ afloja' : ' ↻ aprieta'), 460, 28, tq > 0 ? '#2a9d5c' : '#7a1f2b'); }
        if (st.prueba >= 2) D.burbuja(g, '‖r × F‖ = ‖r‖ ‖F‖ sen θ = área del paralelogramo', W / 2, 62, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Para aflojar un tornillo se empuja una llave. El efecto de giro depende de dónde y hacia dónde se empuja: es el <b>producto vectorial</b> <i>r</i> × <i>F</i>.</p>'); E.apuesta('Con la misma fuerza, ¿cómo se afloja más fácil?', [['perp', 'Empujando perpendicular a la llave y lejos del tornillo'], ['par', 'Empujando a lo largo de la llave'], ['cerca', 'Empujando cerca del tornillo']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Cambie hacia dónde empuja (rojo) y en qué punto de la llave (azul). <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['‖r‖', '‖F‖', 'θ', 'giro'], fila: function (st) { var th = Math.abs(deg(Math.atan2(-st.F[1], st.F[0]))); return [fmt(st.d / K, 1), fmt(Math.hypot(st.F[0], st.F[1]) / K, 1), fmt(th, 0) + '°', '<b>' + fmt(Math.abs(torque(st)), 1) + '</b>']; }, sep: function (st) { return [st.d / 20, st.F[0] / 20, st.F[1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('El tamaño del giro es ‖r‖ ‖F‖ sen θ. ¿Qué representa ese número geométricamente?', [['area', 'El área del paralelogramo que forman r y F'], ['per', 'Su perímetro'], ['dot', 'El producto interno']], {
            correcta: 'area', ok: '¡Eso!', mal: 'Con el coseno sería el producto interno; aquí es el seno.',
            alAcertar: function () { E.prueba(['El producto vectorial <i>r</i> × <i>F</i> es un vector perpendicular a <i>r</i> y a <i>F</i> (el eje del tornillo), con el sentido de la mano derecha.', 'Su norma es ‖<i>r</i>‖ ‖<i>F</i>‖ sen θ: base por altura del paralelogramo de lados <i>r</i> y <i>F</i>.', 'Es máximo con θ = 90° y nulo si <i>F</i> va a lo largo de la llave. El área de un triángulo de lados <i>u</i>, <i>v</i> es ½ ‖<i>u</i> × <i>v</i>‖.']); } });
        },
        function (E) { E.teorema('e12-3-5', 'El área del paralelogramo de lados <i>u</i> y <i>v</i> es ‖<i>u</i> × <i>v</i>‖, y la del triángulo es ½ ‖<i>u</i> × <i>v</i>‖.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Máximo giro', txt: 'Logre el mayor giro posible (fuerza de tamaño 5 o más).', check: function (st) { var th = Math.abs(deg(Math.atan2(-st.F[1], st.F[0]))); return st.d > 460 && Math.abs(th - 90) < 2 && Math.hypot(st.F[0], st.F[1]) / K >= 5; }, ok: 'Lejos del tornillo y perpendicular a la llave.' },
          { t: 'Área', txt: 'Área del paralelogramo de lados (3, 0, 0) y (0, 4, 0).', pedir: 'área =', resp: 12, ok: '‖(0, 0, 12)‖ = 12.' },
          { t: 'Triángulo', txt: 'Área del triángulo de lados (1, 0, 0) y (0, 2, 0).', pedir: 'área =', resp: 1, ok: '½ · 2 = 1.' }]); }
      ]
    });
  };

  /* =====================================================================
     12.4 · La caja inclinada (producto mixto)
     ===================================================================== */
  R['producto-mixto-y-triple-producto-vectorial'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([330, 380], 32);
    crear(raiz, {
      id: '12-4', icono: '📦', titulo: 'Recorrido: la caja que se inclina', sub: 'Descubra el producto mixto y el volumen · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 380 },
      estado: function () { return { w: [1, 1, 4] }; },
      manijas: function (st) { if (st.etapa === 2) return []; var u = [4, 0, 0], v = [0, 3, 0]; return [{ p: pr(st.w), col: '#d1495b', mover: function (q) { var x = (q[0] - 330) / 32 + .55 * st.w[1]; st.w = [clamp(Math.round(x * 2) / 2, -3, 5), st.w[1], st.w[2]]; } }, { p: pr([st.w[0], st.w[1], st.w[2] + .8]), col: '#2e86ab', mover: function (q) { var z = (380 - q[1]) / 32 - .35 * st.w[1] - .8; st.w = [st.w[0], st.w[1], clamp(Math.round(z * 2) / 2, 1, 6)]; } }]; },
      dibujar: function (g, st) {
        var u = [4, 0, 0], v = [0, 3, 0], w = st.w, O = [0, 0, 0];
        function A(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
        var b0 = [O, u, A(u, v), v], b1 = b0.map(function (p) { return A(p, w); });
        D.pol(g, b0.map(pr), '#c9955e', { borde: '#6e4420', lw: 2, blur: 12 });
        g.save(); g.globalAlpha = .7; [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(function (e) { D.camino(g, [b0[e[0]], b0[e[1]], b1[e[1]], b1[e[0]]].map(pr)); g.fillStyle = '#e2b47c'; g.fill(); g.strokeStyle = '#6e4420'; g.lineWidth = 1.5; g.stroke(); }); g.restore();
        D.pol(g, b1.map(pr), '#efc995', { borde: '#6e4420', lw: 2, sombra: false });
        for (var k = 0; k < 120; k++) { var p = [rnd(k) * 4, rnd(k + 9) * 3, 0]; p = A(p, [w[0] * rnd(k + 3) * .2 + w[0] * .8, w[1], w[2]]); }
        D.seg(g, pr(w), pr([w[0], w[1], 0]), '#2e86ab', 2, [5, 4]);
        vec(g, pr(O), pr(u), '#1d3557', 2.5); vec(g, pr(O), pr(v), '#1d3557', 2.5); vec(g, pr(O), pr(w), '#d1495b', 3);
        D.etq(g, 'u', pr(u)[0] + 14, pr(u)[1] + 10, '#1d3557', 19); D.etq(g, 'v', pr(v)[0] - 14, pr(v)[1], '#1d3557', 19); D.etq(g, 'w', pr(w)[0] - 18, pr(w)[1] - 4, '#a11d2e', 19);
        if (st.etapa >= 1) { D.burbuja(g, 'w = (' + w.join(', ') + ')', 520, 40, '#d1495b'); D.burbuja(g, 'base ‖u × v‖ = 12 · altura ' + w[2] + ' = volumen ' + 12 * w[2], 520, 72, '#8a5a12'); D.burbuja(g, 'u · (v × w) = ' + fmt(12 * w[2], 1), 520, 104, '#1d3557'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una caja de arena se puede inclinar empujando su tapa. Las aristas desde una esquina son los vectores <i>u</i>, <i>v</i>, <i>w</i>: forman un <b>paralelepípedo</b>.</p>'); E.apuesta('Si se corre la tapa de lado sin cambiar su altura, ¿qué pasa con el volumen de arena que cabe?', [['igual', 'No cambia'], ['crece', 'Crece'], ['baja', 'Disminuye']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Corra la tapa de lado (rojo) y súbala o bájela (azul). <b>Anote tres cajas.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['w', 'altura', 'volumen'], fila: function (st) { return ['(' + st.w.join(', ') + ')', st.w[2], '<b>' + 12 * st.w[2] + '</b>']; }, sep: function (st) { return [st.w[0], st.w[2]]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('¿Por qué u · (v × w) da el volumen?', [['bh', 'v × w (o u × v) da el área de la base y su dirección normal; el producto interno con el otro vector da la altura'], ['suma', 'Porque suma las tres aristas'], ['casual', 'Por casualidad']], {
            correcta: 'bh', ok: '¡Eso!', mal: 'Piense en «base por altura».',
            alAcertar: function () { E.prueba(['‖<i>u</i> × <i>v</i>‖ es el área de la base, y <i>u</i> × <i>v</i> apunta en la dirección perpendicular a ella.', 'El producto interno de <i>w</i> con el vector unitario normal es la altura de la caja (la sombra de <i>w</i> sobre la normal).', 'Así, |<i>w</i> · (<i>u</i> × <i>v</i>)| = área de la base × altura = <b>volumen</b>, y es igual a |<i>u</i> · (<i>v</i> × <i>w</i>)|. Correr la tapa no cambia la altura: Cavalieri otra vez.']); } });
        },
        function (E) { E.teorema('e12-4-1', 'El volumen del paralelepípedo de aristas <i>u</i>, <i>v</i>, <i>w</i> es |<i>u</i> · (<i>v</i> × <i>w</i>)|, el valor absoluto del producto mixto (el determinante de sus coordenadas).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Volumen 36', txt: 'Ajuste la caja para que su volumen sea 36.', check: function (st) { return st.w[2] === 3; }, ok: '12 · 3 = 36, con cualquier inclinación.' },
          { t: 'Determinante', txt: 'Volumen del paralelepípedo de aristas (2, 0, 0), (0, 3, 0) y (1, 1, 5).', pedir: 'V =', resp: 30, ok: '2 · 3 · 5 = 30.' }]); }
      ]
    });
  };

  /* =====================================================================
     12.5 · El dron sobre el techo (distancia de un punto a un plano)
     ===================================================================== */
  R['rectas-y-planos-con-vectores'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([300, 360], 40), n = [0, -.6, .8];
    function dist(st) { return dot3(n, st.P) - 0; }
    function pie(st) { var d = dist(st); return [st.P[0] - d * n[0], st.P[1] - d * n[1], st.P[2] - d * n[2]]; }
    crear(raiz, {
      id: '12-5', icono: '🛸', titulo: 'Recorrido: el dron sobre el techo', sub: 'Descubra la distancia de un punto a un plano · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 330 },
      estado: function () { return { P: [2, 1, 5], Q: [4, 3, 1.8] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: pr(st.P), col: '#d1495b', mover: function (q) { var z = (360 - q[1]) / 40 - .35 * st.P[1]; st.P = [st.P[0], st.P[1], clamp(Math.round(z * 10) / 10, 1, 7)]; } }, { p: pr(st.Q), col: '#2e86ab', mover: function (q) { var x = (q[0] - 300) / 40 + .55 * st.Q[1]; st.Q = [clamp(x, -2, 7), st.Q[1], (st.Q[1] * .6) / .8]; } }]; },
      dibujar: function (g, st) {
        var C = [[-3, 0, 0], [8, 0, 0], [8, 5, 3.75], [-3, 5, 3.75]];
        D.camino(g, C.map(pr)); var gr = g.createLinearGradient(pr(C[0])[0], pr(C[0])[1], pr(C[2])[0], pr(C[2])[1]); gr.addColorStop(0, '#b5543a'); gr.addColorStop(1, '#7a2f1f'); g.fillStyle = gr; g.fill();
        for (var k = 0; k < 10; k++) { var a = G.l(pr(C[0]), pr(C[3]), k / 10), b = G.l(pr(C[1]), pr(C[2]), k / 10); D.seg(g, a, b, 'rgba(0,0,0,.2)', 1.5); }
        var F = pie(st), P = st.P, Q = st.Q;
        D.seg(g, pr(P), pr(Q), '#2e86ab', 2.5, [6, 5]); D.seg(g, pr(P), pr(F), '#2a9d5c', 3.5);
        D.punto(g, pr(F), '#2a9d5c', 5); D.punto(g, pr(Q), '#2e86ab', 5);
        g.save(); var c = pr(P); g.fillStyle = '#4b5563'; g.fillRect(c[0] - 16, c[1] - 5, 32, 10); g.fillStyle = 'rgba(200,220,235,.6)'; [[-18, -4], [18, -4]].forEach(function (d) { g.beginPath(); g.ellipse(c[0] + d[0], c[1] + d[1], 12, 4, 0, 0, 7); g.fill(); }); g.restore();
        vec(g, pr(F), pr([F[0] + 1.6 * n[0], F[1] + 1.6 * n[1], F[2] + 1.6 * n[2]]), '#d1495b', 2.5); D.etq(g, 'n', pr([F[0] + 1.8 * n[0], F[1] + 1.8 * n[1], F[2] + 1.8 * n[2]])[0] + 12, pr([F[0] + 1.8 * n[0], F[1] + 1.8 * n[1], F[2] + 1.8 * n[2]])[1], '#a11d2e', 19);
        if (st.etapa >= 1) { D.burbuja(g, 'distancia por la normal = ' + fmt(dist(st), 2), 190, 28, '#2a9d5c'); D.burbuja(g, 'distancia a Q = ' + fmt(Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]), 2), 450, 28, '#2e86ab'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un dron vuela sobre un techo inclinado. ¿A qué distancia está del techo? El techo es un plano con vector normal <i>n</i>.</p>'); E.apuesta('¿Cuál es el camino más corto del dron al techo?', [['normal', 'El que sigue la dirección de la normal n'], ['vert', 'El vertical, hacia el piso'], ['cualq', 'Cualquiera']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Suba o baje el dron (rojo) y mueva el punto <i>Q</i> del techo (azul). Compare la distancia a <i>Q</i> con la distancia por la normal. <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['por la normal', 'hasta Q'], fila: function (st) { var P = st.P, Q = st.Q; return ['<b>' + fmt(dist(st), 2) + '</b>', fmt(Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]), 2)]; }, sep: function (st) { return [st.P[2], st.Q[0]]; }, minSep: .8 }); },
        function (E) {
          E.pregunta('Si P₀ está en el plano, ¿cómo se calcula la distancia de P al plano?', [['f', '|n · (P − P₀)| ÷ ‖n‖'], ['g', '‖P − P₀‖'], ['h', 'n · P']], {
            correcta: 'f', ok: '¡Eso! Es la proyección de P − P₀ sobre la normal:', mal: '‖P − P₀‖ depende del punto P₀ elegido.',
            alAcertar: function () { E.prueba(['El camino más corto es perpendicular al plano (como el nadador de 3.7): va en la dirección de <i>n</i>.', 'Su largo es el tamaño de la proyección de <i>P</i> − <i>P</i>₀ sobre <i>n</i>: |<i>n</i> · (<i>P</i> − <i>P</i>₀)| ÷ ‖<i>n</i>‖.', 'Si el plano es <i>a x</i> + <i>b y</i> + <i>c z</i> = <i>d</i>: <b><i>dist</i> = |<i>a x</i>₁ + <i>b y</i>₁ + <i>c z</i>₁ − <i>d</i>| ÷ √(<i>a</i>² + <i>b</i>² + <i>c</i>²)</b>.']); } });
        },
        function (E) { E.teorema('e12-5-2', 'La distancia del punto <i>P</i> al plano que pasa por <i>P</i>₀ con normal <i>n</i> es |<i>n</i> · (<i>P</i> − <i>P</i>₀)| ÷ ‖<i>n</i>‖.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'A 2 de distancia', txt: 'Ponga el dron a distancia 2 del techo.', check: function (st) { return Math.abs(dist(st) - 2) < .05; }, ok: 'Medida por la normal.' },
          { t: 'Calcule', txt: 'Distancia de (1, 2, 3) al plano x + 2y + 2z = 0 (dos decimales).', pedir: 'd =', resp: 3.67, tol: .01, ok: '|1 + 4 + 6| ÷ 3 = 11/3 ≈ 3,67.' }]); }
      ]
    });
  };

  /* =====================================================================
     12.6 · El terreno con GPS (área con determinantes)
     ===================================================================== */
  R['puente-la-geometria-analitica-en-lenguaje-vectorial'] = function (raiz) {
    var W = 720, H = 440, O = [80, 385], K = 38;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function area(st) { var A = st.V[0], B = st.V[1], C = st.V[2]; return Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2; }
    crear(raiz, {
      id: '12-6', icono: '📍', titulo: 'Recorrido: el terreno con GPS', sub: 'Descubra el área con el determinante · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { V: [[2, 1], [11, 3], [5, 8]] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return st.V.map(function (p, i) { return { p: px(p), col: '#ffd166', mover: function (q) { var c = [clamp(Math.round((q[0] - O[0]) / K), 0, 15), clamp(Math.round((O[1] - q[1]) / K), 0, 9)], o = st.V[i]; st.V[i] = c; if (area(st) < 1) st.V[i] = o; } }; }); },
      dibujar: function (g, st) {
        var P = st.V.map(px);
        D.camino(g, P); g.fillStyle = 'rgba(244,162,97,.55)'; g.fill(); g.strokeStyle = '#6b4a2b'; g.lineWidth = 3; g.stroke();
        if (st.prueba >= 1) { var A = P[0], B = P[1], C = P[2], Dd = G.a(B, G.s(C, A)); D.tinte(g, [A, B, Dd, C], 'rgba(46,134,171,.18)'); D.seg(g, B, Dd, '#2e86ab', 1.5, [5, 4]); D.seg(g, C, Dd, '#2e86ab', 1.5, [5, 4]); vec(g, A, B, '#1d3557', 2.5); vec(g, A, C, '#1d3557', 2.5); }
        st.V.forEach(function (v, i) { var q = P[i]; g.save(); g.fillStyle = '#d1495b'; g.beginPath(); g.moveTo(q[0], q[1]); g.arc(q[0], q[1] - 18, 9, PI * .8, PI * .2); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q[0], q[1] - 18, 3.5, 0, 7); g.fill(); g.restore(); D.burbuja(g, '(' + v.join(', ') + ')', q[0], q[1] + 20, '#3a2a10'); });
        if (st.etapa >= 1) D.burbuja(g, 'área = ½ |det(B − A, C − A)| = ' + fmt(area(st), 1) + ' hectáreas', W / 2, 28, '#4a6a1c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un agrimensor marca con GPS los tres vértices de un terreno triangular. Solo tiene coordenadas: no puede medir alturas.</p>'); E.apuesta('Con solo las coordenadas, ¿se puede calcular el área exacta?', [['si', 'Sí, con una fórmula de determinante (producto vectorial)'], ['no', 'No, hace falta medir la altura'], ['aprox', 'Solo aproximada']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva los vértices (sus coordenadas son enteras). <b>Anote tres terrenos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['A', 'B', 'C', 'área'], fila: function (st) { return st.V.map(function (v) { return '(' + v.join(', ') + ')'; }).concat(['<b>' + fmt(area(st), 1) + '</b>']); }, sep: function (st) { return [].concat.apply([], st.V); }, minSep: 2 }); },
        function (E) {
          E.pregunta('¿De dónde sale la fórmula ½ |(b₁ − a₁)(c₂ − a₂) − (b₂ − a₂)(c₁ − a₁)|?', [['cruz', 'Es la mitad del área del paralelogramo, ‖(B − A) × (C − A)‖'], ['her', 'De la fórmula de Herón'], ['pit', 'De Pitágoras']], {
            correcta: 'cruz', ok: '¡Eso! El puente entre coordenadas y vectores:', mal: 'Recuerde la llave y el tornillo (12.3).',
            alAcertar: function () { E.prueba(['El triángulo es la mitad del paralelogramo de lados <i>u</i> = <i>B</i> − <i>A</i> y <i>v</i> = <i>C</i> − <i>A</i>.', 'Viendo <i>u</i> y <i>v</i> en el espacio con <i>z</i> = 0, <i>u</i> × <i>v</i> = (0, 0, <i>u</i>₁<i>v</i>₂ − <i>u</i>₂<i>v</i>₁).', 'Así, área = ½ |det(<i>u</i>, <i>v</i>)|: el determinante 2 × 2 mide áreas con signo.']); } });
        },
        function (E) { E.teorema('e12-6-1', 'El determinante de las coordenadas de dos vectores del plano es, salvo el signo, el área del paralelogramo que forman: es la tercera componente de su producto vectorial.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Diez hectáreas', txt: 'Arme un terreno de área exactamente 10.', check: function (st) { return Math.abs(area(st) - 10) < 1e-9; }, ok: 'Por ejemplo base 5 y altura 4.' },
          { t: 'Calcule', txt: 'Área del triángulo (0, 0), (4, 0), (0, 3).', pedir: 'área =', resp: 6, ok: '½ |4 · 3 − 0| = 6.' }]); }
      ]
    });
  };

  /* =====================================================================
     12.7 · El balancín (momentos)
     ===================================================================== */
  R['aplicaciones-a-la-fisica'] = function (raiz) {
    var W = 720, H = 420, F = [360, 330], L = 300, K = 60;
    function mom(st) { return st.m1 * st.x1 - st.m2 * st.x2; }
    function pos(st) { var a = clamp(-mom(st) / 200, -.22, .22), c = Math.cos(a); return [[F[0] - st.x1 * K * c, F[1] - 8 - st.x1 * K * Math.sin(-a)], [F[0] + st.x2 * K * c, F[1] - 8 + st.x2 * K * Math.sin(a)]]; }
    function nino(g, p, m, col) { var s = .7 + m / 80; g.save(); g.translate(p[0], p[1]); g.scale(s, s); g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(-12, -46, 24, 34, 8); else g.rect(-12, -46, 24, 34); g.fill(); g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(0, -58, 11, 0, 7); g.fill(); g.fillStyle = '#3b2a1e'; g.beginPath(); g.arc(0, -62, 11, PI, 0); g.fill(); g.fillStyle = '#2d3e50'; g.fillRect(-11, -14, 9, 14); g.fillRect(2, -14, 9, 14); g.restore(); D.rotulo(g, m + ' kg', p[0], p[1] - 82 * (.7 + m / 80), '#3a2a10', 12, 800, 'rgba(255,255,255,.85)'); }
    crear(raiz, {
      id: '12-7', icono: '⚖️', titulo: 'Recorrido: el balancín', sub: 'Descubra el equilibrio de momentos · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 370 },
      estado: function () { return { m1: 20, m2: 30, x1: 4, x2: 3.5 }; },
      manijas: function (st) { if (st.etapa === 2) return []; var p = pos(st); return [{ p: [p[0][0], p[0][1] - 30], col: '#d1495b', mover: function (q) { st.x1 = clamp(Math.round((F[0] - q[0]) / K * 4) / 4, .5, 5); } }, { p: [p[1][0], p[1][1] - 30], col: '#2e86ab', mover: function (q) { st.x2 = clamp(Math.round((q[0] - F[0]) / K * 4) / 4, .5, 5); } }]; },
      dibujar: function (g, st) {
        var a = clamp(-mom(st) / 200, -.22, .22), c = Math.cos(a), s = Math.sin(a);
        g.save(); g.fillStyle = '#5c636b'; g.beginPath(); g.moveTo(F[0], F[1]); g.lineTo(F[0] - 30, 370); g.lineTo(F[0] + 30, 370); g.closePath(); g.fill(); g.restore();
        g.save(); g.translate(F[0], F[1]); g.rotate(a); g.fillStyle = '#b9783d'; g.fillRect(-L - 20, -8, 2 * L + 40, 12); g.strokeStyle = '#6e4420'; g.strokeRect(-L - 20, -8, 2 * L + 40, 12);
        for (var k = -5; k <= 5; k++) { g.fillStyle = 'rgba(60,30,10,.6)'; g.fillRect(k * K - 1, -8, 2, 6); }
        g.restore();
        var p1 = [F[0] - st.x1 * K * c, F[1] - 8 + st.x1 * K * s * -1], p2 = [F[0] + st.x2 * K * c, F[1] - 8 + st.x2 * K * s];
        p1 = [F[0] - st.x1 * K * c, F[1] - 8 - st.x1 * K * Math.sin(-a)]; p2 = [F[0] + st.x2 * K * c, F[1] - 8 + st.x2 * K * Math.sin(a)];
        nino(g, p1, st.m1, '#d1495b'); nino(g, p2, st.m2, '#2e86ab');
        var eq = Math.abs(mom(st)) < .01;
        D.burbuja(g, st.m1 + ' kg × ' + fmt(st.x1, 2) + ' m = ' + fmt(st.m1 * st.x1, 1), 150, 28, '#d1495b'); D.burbuja(g, st.m2 + ' kg × ' + fmt(st.x2, 2) + ' m = ' + fmt(st.m2 * st.x2, 1), 560, 28, '#2e86ab');
        D.burbuja(g, eq ? '¡En equilibrio!' : (mom(st) > 0 ? 'baja la izquierda' : 'baja la derecha'), W / 2, 62, eq ? '#2a9d5c' : '#6b7280');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos niños juegan en un balancín. Cada peso hace girar la tabla con un <b>momento</b>: peso por distancia al apoyo (la norma de <i>r</i> × <i>F</i>).</p>'); E.apuesta('Un niño de 20 kg se sienta a 3 m del apoyo. ¿Dónde debe sentarse uno de 30 kg para equilibrarlo?', [['2', 'A 2 m'], ['3', 'A 3 m'], ['45', 'A 4,5 m']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Corra a cada niño por la tabla y cambie los pesos. <b>Anote tres equilibrios.</b></p>'); var f = E.fila(); [['m1', 'rojo'], ['m2', 'azul']].forEach(function (k) { E.boton(k[1] + ' −5 kg', function () { st[k[0]] = Math.max(10, st[k[0]] - 5); E.dibujar(); }, 'chico', f); E.boton(k[1] + ' +5 kg', function () { st[k[0]] = Math.min(60, st[k[0]] + 5); E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', valido: function (st) { return Math.abs(mom(st)) < .01 ? null : 'Primero equilibre el balancín.'; }, cols: ['m₁ · x₁', 'm₂ · x₂'], fila: function (st) { return [st.m1 + ' · ' + fmt(st.x1, 2) + ' = ' + fmt(st.m1 * st.x1, 1), st.m2 + ' · ' + fmt(st.x2, 2) + ' = ' + fmt(st.m2 * st.x2, 1)]; }, sep: function (st) { return [st.m1, st.m2, st.x1]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Qué condición da el equilibrio?', [['mom', 'Que los momentos sean iguales: m₁ x₁ = m₂ x₂'], ['pes', 'Que los pesos sean iguales'], ['dist', 'Que las distancias sean iguales']], {
            correcta: 'mom', ok: '¡Eso! La ley de la palanca de Arquímedes, en lenguaje vectorial:', mal: 'Con pesos distintos también hubo equilibrio.',
            alAcertar: function () { E.prueba(['Cada peso <i>F</i> aplicado en <i>r</i> produce un momento <i>r</i> × <i>F</i>, perpendicular a la tabla y al peso.', 'Los dos momentos apuntan en sentidos opuestos; su suma es cero cuando tienen igual tamaño.', 'Como el peso es vertical y la tabla horizontal, ‖<i>r</i> × <i>F</i>‖ = <i>x</i> · <i>m g</i>: equilibrio si <b><i>m</i>₁<i>x</i>₁ = <i>m</i>₂<i>x</i>₂</b>.']); } });
        },
        function (E) { E.teorema(null, 'Un cuerpo rígido está en equilibrio de rotación cuando la suma de los momentos <i>r</i> × <i>F</i> de las fuerzas es el vector nulo.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [['m1', 'rojo'], ['m2', 'azul']].forEach(function (k) { E.boton(k[1] + ' −5 kg', function () { st[k[0]] = Math.max(10, st[k[0]] - 5); E.alMover(); E.dibujar(); }, 'chico', f); E.boton(k[1] + ' +5 kg', function () { st[k[0]] = Math.min(60, st[k[0]] + 5); E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Equilíbrelo', txt: 'Ponga el balancín en equilibrio con pesos distintos.', check: function (st) { return Math.abs(mom(st)) < .01 && st.m1 !== st.m2; }, ok: 'Momentos iguales.' },
          { t: 'Calcule', txt: 'Un niño de 20 kg está a 3 m. ¿A qué distancia va uno de 30 kg?', pedir: 'x =', unidad: 'm', resp: 2, ok: '20 · 3 = 30 · x.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.8 · La esfera de Arquímedes
     ===================================================================== */
  R['la-esfera'] = function (raiz) {
    var W = 720, H = 440, C1 = [220, 230], C2 = [500, 230], Rr = 110;
    function cil(g, c, r, nivel, conEsfera) {
      var top = c[1] - r, bot = c[1] + r;
      g.save(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(c[0] - r, top, 2 * r, 2 * r); g.restore();
      if (nivel > 0) { var y = bot - 2 * r * nivel; g.save(); g.fillStyle = 'rgba(90,169,230,.6)'; g.fillRect(c[0] - r, y, 2 * r, bot - y); g.beginPath(); g.ellipse(c[0], y, r, 14, 0, 0, 7); g.fillStyle = 'rgba(140,200,240,.85)'; g.fill(); g.restore(); }
      if (conEsfera) { var gr = g.createRadialGradient(c[0] - 35, c[1] - 40, 10, c[0], c[1], r); gr.addColorStop(0, '#ffd39a'); gr.addColorStop(1, '#e07b1f'); g.save(); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r - 1, 0, 7); g.fill(); g.restore(); for (var k = 0; k < 40; k++) { var a = rnd(k) * 2 * PI, rr = Math.sqrt(rnd(k + 2)) * r * .9; g.fillStyle = 'rgba(160,70,10,.25)'; g.beginPath(); g.arc(c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), 1.5, 0, 7); g.fill(); } }
      g.save(); g.strokeStyle = 'rgba(60,80,100,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(c[0] - r, top); g.lineTo(c[0] - r, bot); g.moveTo(c[0] + r, top); g.lineTo(c[0] + r, bot); g.stroke(); g.beginPath(); g.ellipse(c[0], top, r, 14, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(c[0], bot, r, 14, 0, 0, PI); g.stroke(); g.restore();
    }
    crear(raiz, {
      id: '8-8', icono: '🍊', titulo: 'Recorrido: la esfera de Arquímedes', sub: 'Descubra el volumen y el área de la esfera · unos 8 minutos',
      tema: { osc: '#3a2a08', osc2: '#5c4410', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { nivel: 0, hecha: false }; },
      alEntrar: function (i, st) { if (i >= 2) { st.nivel = 2 / 3; st.hecha = true; } },
      dibujar: function (g, st) {
        cil(g, C1, Rr, 0, !st.hecha || st.nivel < 2 / 3); cil(g, C2, Rr, st.nivel, false);
        D.rotulo(g, 'esfera de radio r dentro del cilindro', C1[0], C1[1] + Rr + 40, '#3a2a14', 13, 700); D.rotulo(g, 'cilindro igual, vacío', C2[0], C2[1] + Rr + 40, '#3a2a14', 13, 700);
        if (st.nivel > 0) D.burbuja(g, 'nivel = ' + fmt(st.nivel * 100, 0) + ' % del cilindro', C2[0], 30, '#2e86ab');
        if (st.prueba >= 2) D.burbuja(g, 'V = ⅔ · πr² · 2r = ⁴⁄₃ πr³', W / 2, 62, '#8a6a12');
        if (st.prueba >= 3) D.burbuja(g, 'Área = 4πr² = área lateral del cilindro', W / 2, 94, '#c47800');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Arquímedes estaba tan orgulloso de este descubrimiento que lo hizo grabar en su tumba: una esfera dentro del cilindro que la contiene justo.</p>'); E.apuesta('¿Qué fracción del cilindro ocupa la esfera?', [['23', 'Dos tercios'], ['12', 'La mitad'], ['34', 'Tres cuartos']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Llene la esfera de agua y viértala en el cilindro vacío.</p>'); E.boton('💧 Verter el agua de la esfera', function () { st.nivel = 0; E.animar(2600, function (t) { st.nivel = 2 / 3 * t; st.hecha = t > .1; }, function () { st.nivel = 2 / 3; E.dibujar(); }); }, 'prim'); E.anotar({ boton: '📌 Anotar', min: 1, valido: function (st) { return st.nivel > .6 ? null : 'Primero vierta el agua.'; }, cols: ['nivel', 'fracción'], fila: function () { return ['2/3 de la altura', '<b>2/3</b>']; } }); },
        function (E) {
          E.pregunta('Si la esfera ocupa 2/3 del cilindro de radio r y altura 2r, ¿cuál es su volumen?', [['43', '(4/3) π r³'], ['23', '(2/3) π r³'], ['4', '4 π r³']], {
            correcta: '43', ok: '¡Eso! ⅔ de 2πr³. Y la prueba es con Cavalieri:', mal: 'El cilindro tiene volumen πr² · 2r = 2πr³.',
            alAcertar: function () { E.prueba(['Compare media esfera con un cilindro de radio <i>r</i> y altura <i>r</i> al que se le quita un cono invertido.', 'A la altura <i>h</i>, la media esfera tiene sección π(<i>r</i>² − <i>h</i>²) y el cilindro menos el cono, π<i>r</i>² − π<i>h</i>²: <b>iguales</b>. Por Cavalieri, tienen el mismo volumen: π<i>r</i>³ − ⅓π<i>r</i>³ = ⅔π<i>r</i>³.', 'La esfera completa: <b>V = ⁴⁄₃ π<i>r</i>³</b>, exactamente ⅔ del cilindro.', 'Y su área también es la del cilindro sin tapas: <b>4π<i>r</i>²</b>.']); } });
        },
        function (E) { E.teorema('e8-8-2', 'El volumen de una esfera de radio <i>r</i> es ⁴⁄₃ π<i>r</i>³ y su área (Teorema 8.8.3) es 4π<i>r</i>².'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Volumen', txt: 'Una esfera de radio 3. Su volumen es k · π. ¿Cuánto vale k?', pedir: 'k =', resp: 36, ok: '⁴⁄₃ · 27 = 36.' },
          { t: 'Área', txt: 'Una esfera de radio 2. Su área es k · π. ¿Cuánto vale k?', pedir: 'k =', resp: 16, ok: '4 · 4 = 16.' },
          { t: 'Naranja', txt: 'Una naranja de 8 cm de diámetro. ¿Cuántos cm³ tiene? (π ≈ 3,14; a décimas)', pedir: 'V =', unidad: 'cm³', resp: 267.9, tol: .3, ok: '⁴⁄₃ · 3,14 · 64 ≈ 267,9.' }]); }
      ]
    });
  };

  /* =====================================================================
     5.1 · El tangram (postulado del área)
     ===================================================================== */
  R['el-postulado-del-area'] = function (raiz) {
    var W = 720, H = 440, C = [360, 230], S = 50;
    var PZ = [ // cuadrado 4×4 (unidades)
      { P: [[0, 0], [4, 0], [2, 2]], c: '#e76f51', a: 4 }, { P: [[0, 0], [2, 2], [0, 4]], c: '#f4a261', a: 4 },
      { P: [[4, 0], [4, 2], [3, 1]], c: '#e9c46a', a: 1 }, { P: [[2, 2], [3, 1], [4, 2], [3, 3]], c: '#2a9d8f', a: 2 },
      { P: [[2, 2], [3, 3], [1, 3]], c: '#8ab17d', a: 1 }, { P: [[4, 2], [4, 4], [2, 4]], c: '#264653', a: 2 },
      { P: [[0, 4], [1, 3], [3, 3], [2, 4]], c: '#c77dff', a: 2 }];
    var DES = [[-150, -90, .5], [-170, 60, -.4], [170, -110, 1.2], [140, 30, .7], [40, -150, -.9], [190, 120, .3], [-60, 150, -.6]];
    function pz(i, t) { var p = PZ[i], cg = [0, 0]; p.P.forEach(function (q) { cg[0] += q[0] / p.P.length; cg[1] += q[1] / p.P.length; }); var d = DES[i], a = d[2] * t; return p.P.map(function (q) { var x = (q[0] - cg[0]) * S, y = (q[1] - cg[1]) * S, xr = x * Math.cos(a) - y * Math.sin(a), yr = x * Math.sin(a) + y * Math.cos(a); return [C[0] + (cg[0] - 2) * S + xr + d[0] * t, C[1] + (cg[1] - 2) * S + yr + d[1] * t]; }); }
    crear(raiz, {
      id: '5-1', icono: '🧩', titulo: 'Recorrido: el tangram', sub: 'Descubra las propiedades del área · unos 6 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { t: 0 }; },
      dibujar: function (g, st) {
        PZ.forEach(function (p, i) { var P = pz(i, ease(st.t)); D.pol(g, P, p.c, { borde: mezcla(p.c, '#000000', .4), lw: 2, blur: st.t > 0 ? 12 : 6 }); if (st.etapa >= 1) { var c = G.cg(P.length === 3 ? P : [P[0], P[1], P[2]]); var cc = [0, 0]; P.forEach(function (q) { cc[0] += q[0] / P.length; cc[1] += q[1] / P.length; }); D.rotulo(g, String(p.a), cc[0], cc[1], '#fff', 15, 800, 'rgba(0,0,0,.4)'); } });
        if (st.etapa >= 1) D.burbuja(g, 'área total = 4 + 4 + 1 + 2 + 1 + 2 + 2 = 16 unidades', W / 2, 28, '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un tangram es un cuadrado de 4 × 4 cortado en siete piezas. Con ellas se arman muchas figuras distintas.</p>'); E.apuesta('Si desarmo el cuadrado y con las mismas piezas armo otra figura, ¿qué pasa con el área?', [['igual', 'Es la misma'], ['mas', 'Puede ser mayor'], ['menos', 'Puede ser menor']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Desarme y arme el tangram. Los números son el área de cada pieza (en cuadritos de 1 × 1).</p>'); var f = E.fila(); E.boton('💥 Desarmar', function () { E.animar(1400, function (t) { st.t = t; }); }, 'prim', f); E.boton('🧩 Armar', function () { var de = st.t; E.animar(1400, function (t) { st.t = de * (1 - t); }); }, '', f); E.anotar({ boton: '📌 Anotar', min: 2, cols: ['estado', 'suma de áreas'], fila: function (st) { return [st.t > .5 ? 'desarmado' : 'armado', '<b>16</b>']; }, sep: function (st) { return [st.t > .5 ? 1 : 0]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('¿Qué propiedades del área garantizan que siempre dé 16?', [['post', 'Figuras congruentes tienen igual área, y el área de la unión de piezas sin encimar es la suma'], ['color', 'Que las piezas tengan colores'], ['forma', 'Que la figura final sea un cuadrado']], {
            correcta: 'post', ok: '¡Eso! Es el postulado del área:', mal: 'Piense en qué no cambia al mover una pieza.',
            alAcertar: function () { E.prueba(['Mover o girar una pieza produce una figura <b>congruente</b>: tiene la misma área.', 'Si las piezas no se enciman (solo comparten bordes), el área de la figura es la <b>suma</b> de las áreas de las piezas.', 'Y el área del cuadrado unidad es 1, la de un rectángulo es base × altura: así se mide todo lo demás.']); } });
        },
        function (E) { E.teorema('e5-1-1', 'A cada región poligonal le corresponde un número positivo, su área, de modo que figuras congruentes tienen igual área, el área de la unión de regiones que no se enciman es la suma de sus áreas, y el área de un cuadrado de lado 1 es 1.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'El cuadrado', txt: '¿Qué fracción del tangram es la pieza cuadrada (verde azulada)?', pedir: 'fracción =', resp: .125, tol: .001, ok: '2 de 16 = 1/8 = 0,125.' },
          { t: 'Triángulo grande', txt: 'Si el tangram tuviera lado 10 cm, ¿cuánta área tendría un triángulo grande?', pedir: 'área =', unidad: 'cm²', resp: 25, ok: 'Un cuarto del cuadrado: 100 ÷ 4.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
