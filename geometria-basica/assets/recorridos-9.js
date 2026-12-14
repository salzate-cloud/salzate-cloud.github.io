/* Geometría Básica — recorridos de 9.5, 10.1–10.4, 11.1, 11.3 y 11.4 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  function Pr(c, k) { return function (p) { return [c[0] + k * (p[0] - .55 * p[1]), c[1] - k * (p[2] + .35 * p[1])]; }; }
  function n3(v) { return Math.hypot(v[0], v[1], v[2]); }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vec(g, a, b, col, lw) { D.flecha(g, a, b, 'rgba(0,0,0,.3)', (lw || 3) + 3); D.flecha(g, a, b, col, lw || 3); }
  function cuarto3D(g, pr, L) { // piso y dos paredes
    var C = [[0, 0, 0], [L[0], 0, 0], [L[0], L[1], 0], [0, L[1], 0]];
    D.camino(g, C.map(pr)); g.fillStyle = '#c9a57a'; g.fill();
    D.camino(g, [[0, L[1], 0], [L[0], L[1], 0], [L[0], L[1], L[2]], [0, L[1], L[2]]].map(pr)); g.fillStyle = '#efe3cf'; g.fill();
    D.camino(g, [[0, 0, 0], [0, L[1], 0], [0, L[1], L[2]], [0, 0, L[2]]].map(pr)); g.fillStyle = '#e4d4b8'; g.fill();
    g.strokeStyle = 'rgba(80,60,30,.4)'; g.lineWidth = 1.5; [[[0, 0, 0], [L[0], 0, 0]], [[0, 0, 0], [0, L[1], 0]], [[0, 0, 0], [0, 0, L[2]]]].forEach(function (e) { D.flecha(g, pr(e[0]), pr(e[1]), '#6b4a2b', 2); });
  }

  /* =====================================================================
     9.5 · La carretera en la montaña (pendiente)
     ===================================================================== */
  R['ecuaciones-de-la-recta'] = function (raiz) {
    var W = 720, H = 440, O = [80, 380], K = 40;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K * 2) / 2, Math.round((O[1] - q[1]) / K * 2) / 2]; }
    function m(st) { return (st.B[1] - st.A[1]) / (st.B[0] - st.A[0]); }
    crear(raiz, {
      id: '9-5', icono: '⛰️', titulo: 'Recorrido: la carretera en la montaña', sub: 'Descubra la pendiente y la ecuación de la recta · unos 8 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#dff1fa', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 380 },
      estado: function () { return { A: [1, 1], B: [9, 3], perp: false }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.A), col: '#ffd166', mover: function (q) { var c = co(q); if (Math.abs(c[0] - st.B[0]) >= 1 && c[0] >= 0 && c[0] <= 15 && c[1] >= 0 && c[1] <= 8) st.A = c; } }, { p: px(st.B), col: '#ffd166', mover: function (q) { var c = co(q); if (Math.abs(c[0] - st.A[0]) >= 1 && c[0] >= 0 && c[0] <= 15 && c[1] >= 0 && c[1] <= 8) st.B = c; } }]; },
      dibujar: function (g, st) {
        var A = px(st.A), B = px(st.B), mm = m(st), x0 = -1, x1 = 17, y0 = st.A[1] + mm * (x0 - st.A[0]), y1 = st.A[1] + mm * (x1 - st.A[0]);
        D.camino(g, [px([x0, y0]), px([x1, y1]), px([x1, -1]), px([x0, -1])]); g.fillStyle = 'rgba(110,150,80,.75)'; g.fill();
        g.save(); g.strokeStyle = '#4b4f55'; g.lineWidth = 14; g.beginPath(); g.moveTo(px([x0, y0])[0], px([x0, y0])[1]); g.lineTo(px([x1, y1])[0], px([x1, y1])[1]); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.setLineDash([10, 8]); g.stroke(); g.restore();
        var Cc = [st.B[0], st.A[1]]; D.seg(g, A, px(Cc), '#2e86ab', 3); D.seg(g, px(Cc), B, '#d1495b', 3);
        D.rotulo(g, 'avanza ' + fmt(st.B[0] - st.A[0], 1), (A[0] + px(Cc)[0]) / 2, px(Cc)[1] + 16, '#1d5f94', 12, 800, 'rgba(255,255,255,.85)');
        D.rotulo(g, 'sube ' + fmt(st.B[1] - st.A[1], 1), px(Cc)[0] + 42, (B[1] + px(Cc)[1]) / 2, '#a11d2e', 12, 800, 'rgba(255,255,255,.85)');
        g.save(); var s = px([12, 6.5]); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(s[0], s[1] - 30); g.lineTo(s[0] + 30, s[1]); g.lineTo(s[0], s[1] + 30); g.lineTo(s[0] - 30, s[1]); g.closePath(); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#222'; g.font = '800 13px system-ui'; g.textAlign = 'center'; g.fillText(fmt(mm * 100, 0) + ' %', s[0], s[1] + 5); g.fillRect(s[0] - 2, s[1] + 30, 4, 40); g.restore();
        if (st.perp) { var mp = -1 / mm, q0 = [st.B[0] - 3, st.B[1] - 3 * mp], q1 = [st.B[0] + 3, st.B[1] + 3 * mp]; D.seg(g, px(q0), px(q1), '#8e44ad', 3, [8, 5]); D.ang(g, B, A, px(q1), 14, '#8e44ad', { recto: true }); D.burbuja(g, 'perpendicular: m = ' + fmt(mp, 2), W / 2 + 160, 60, '#8e44ad'); }
        D.punto(g, A, '#2a2a10', 5); D.punto(g, B, '#2a2a10', 5); D.etq(g, 'A', A[0] - 16, A[1] - 14, '#2a2a10', 19); D.etq(g, 'B', B[0] + 16, B[1] - 14, '#2a2a10', 19);
        if (st.etapa >= 1) { var b = st.A[1] - mm * st.A[0]; D.burbuja(g, 'm = ' + fmt(st.B[1] - st.A[1], 1) + ' ÷ ' + fmt(st.B[0] - st.A[0], 1) + ' = ' + fmt(mm, 3), 170, 28, '#4a6a1c'); D.burbuja(g, 'y = ' + fmt(mm, 2) + 'x ' + (b < 0 ? '− ' : '+ ') + fmt(Math.abs(b), 2), 420, 28, '#1d3557'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una carretera sube en línea recta por la montaña. La señal indica su <b>pendiente</b>: cuánto sube por cada unidad que avanza en horizontal.</p>'); E.apuesta('Una señal dice «pendiente 10 %». ¿Cuántos metros sube la carretera por cada 100 m horizontales?', [['10', '10 m'], ['90', '90 m'], ['100', '100 m']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva los puntos <i>A</i> y <i>B</i> de la carretera. <b>Anote tres carreteras</b>, una que baje.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['sube', 'avanza', 'pendiente m', 'ecuación'], fila: function (st) { var mm = m(st), b = st.A[1] - mm * st.A[0]; return [fmt(st.B[1] - st.A[1], 1), fmt(st.B[0] - st.A[0], 1), '<b>' + fmt(mm, 3) + '</b>', 'y = ' + fmt(mm, 2) + 'x ' + (b < 0 ? '− ' : '+ ') + fmt(Math.abs(b), 2)]; }, sep: function (st) { return [m(st) * 5]; }, minSep: .5 }); },
        function (E, st) {
          st.perp = true;
          E.pregunta('La recta morada es perpendicular a la carretera. ¿Qué relación tienen sus pendientes?', [['m1', 'Su producto es −1'], ['igual', 'Son iguales'], ['op', 'Son opuestas (cambian de signo)']], {
            correcta: 'm1', ok: '¡Eso! Por qué:', mal: { igual: 'Pendientes iguales son de rectas paralelas.', op: 'Pruebe con la carretera de pendiente 2: ¿la perpendicular tiene pendiente −2?' },
            alAcertar: function () { E.prueba(['La carretera tiene vector director (1, <i>m</i>₁); la perpendicular, (1, <i>m</i>₂).', 'Son perpendiculares si su producto interno es 0: 1 + <i>m</i>₁<i>m</i>₂ = 0.', 'Es decir, <b><i>m</i>₁ · <i>m</i>₂ = −1</b>. Y son paralelas si <i>m</i>₁ = <i>m</i>₂.']); } });
        },
        function (E) { E.teorema('e9-5-4', 'Dos rectas no verticales de pendientes <i>m</i>₁ y <i>m</i>₂ son paralelas si y solo si <i>m</i>₁ = <i>m</i>₂, y perpendiculares si y solo si <i>m</i>₁ · <i>m</i>₂ = −1.'); E.siguiente('A los retos →'); },
        function (E, st) { st.perp = false; E.retos([
          { t: 'Pendiente ½', txt: 'Arme una carretera de pendiente exactamente 1/2.', check: function (st) { return Math.abs(m(st) - .5) < 1e-9; }, ok: 'Sube 1 por cada 2 que avanza.' },
          { t: 'Perpendicular', txt: 'Una recta tiene pendiente 2. ¿Qué pendiente tiene su perpendicular?', pedir: 'm =', resp: -.5, tol: .001, ok: '−1 ÷ 2.' },
          { t: 'Sobre la recta', txt: 'En y = 2x + 1, ¿cuánto vale y cuando x = 3?', pedir: 'y =', resp: 7, ok: '2 · 3 + 1.' }]); }
      ]
    });
  };

  /* =====================================================================
     10.1 · El dron en la bodega (coordenadas en el espacio)
     ===================================================================== */
  R['coordenadas-en-el-espacio'] = function (raiz) {
    var W = 720, H = 450, pr = Pr([330, 420], 34), L = [10, 8, 8];
    function dron(g, c) { var t = performance.now() / 60; g.save(); g.strokeStyle = '#2b2d31'; g.lineWidth = 3; g.beginPath(); g.moveTo(c[0] - 14, c[1] - 6); g.lineTo(c[0] + 14, c[1] + 6); g.moveTo(c[0] + 14, c[1] - 6); g.lineTo(c[0] - 14, c[1] + 6); g.stroke(); [[-14, -6], [14, -6], [14, 6], [-14, 6]].forEach(function (d, i) { g.fillStyle = 'rgba(200,220,235,.6)'; g.beginPath(); g.ellipse(c[0] + d[0], c[1] + d[1], 9, 3.5, 0, 0, 7); g.fill(); }); g.fillStyle = '#d1495b'; g.fillRect(c[0] - 7, c[1] - 5, 14, 9); g.restore(); }
    crear(raiz, {
      id: '10-1', icono: '🚁', titulo: 'Recorrido: el dron en la bodega', sub: 'Descubra las coordenadas y la distancia en el espacio · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 440 },
      estado: function () { return { P: [6, 3, 4] }; },
      manijas: function (st) { if (st.etapa === 2) return []; var P = st.P; return [{ p: pr([P[0], P[1], 0]), col: '#2e86ab', mover: function (q) { var z = 0, y = clamp(Math.round(((420 - q[1]) / 34) / .35), 0, L[1]), x = clamp(Math.round((q[0] - 330) / 34 + .55 * y), 0, L[0]); st.P = [x, y, P[2]]; } }, { p: pr(P), col: '#d1495b', mover: function (q) { var z = clamp(Math.round((420 - q[1]) / 34 - .35 * P[1]), 0, L[2]); st.P = [P[0], P[1], z]; } }]; },
      dibujar: function (g, st) {
        cuarto3D(g, pr, L); var P = st.P, F = [P[0], P[1], 0];
        D.seg(g, pr([P[0], 0, 0]), pr(F), '#2e86ab', 1.8, [5, 4]); D.seg(g, pr([0, P[1], 0]), pr(F), '#2e86ab', 1.8, [5, 4]); D.seg(g, pr(F), pr(P), '#d1495b', 2, [5, 4]);
        g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(pr(F)[0], pr(F)[1], 16, 6, 0, 0, 7); g.fill(); g.restore();
        if (st.etapa >= 1) { D.seg(g, pr([0, 0, 0]), pr(P), '#8e44ad', 2.5); }
        if (st.prueba >= 1) D.seg(g, pr([0, 0, 0]), pr(F), '#2a9d5c', 2.5);
        dron(g, pr(P)); D.rotulo(g, 'x', pr([L[0], 0, 0])[0] + 12, pr([L[0], 0, 0])[1], '#3a2a14', 14, 800); D.rotulo(g, 'y', pr([0, L[1], 0])[0] - 10, pr([0, L[1], 0])[1] - 6, '#3a2a14', 14, 800); D.rotulo(g, 'z', pr([0, 0, L[2]])[0] - 10, pr([0, 0, L[2]])[1], '#3a2a14', 14, 800);
        D.burbuja(g, 'dron = (' + P.join(', ') + ')', 560, 40, '#d1495b');
        if (st.etapa >= 1) D.burbuja(g, 'distancia a la esquina = ' + fmt(n3(P), 3), 560, 72, '#8e44ad');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un dron vuela dentro de una bodega. Su posición se da con tres números (<i>x</i>, <i>y</i>, <i>z</i>), en metros desde la esquina del piso: a lo largo, a lo ancho y en altura.</p>'); E.apuesta('El dron está en (2, 3, 6). ¿A qué distancia está de la esquina?', [['7', '7 m'], ['11', '11 m'], ['6', '6 m']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la sombra del dron por el piso (azul) y su altura (roja). <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['(x, y, z)', '√(x² + y² + z²)'], fila: function (st) { return ['(' + st.P.join(', ') + ')', '<b>' + fmt(n3(st.P), 3) + '</b>']; }, sep: function (st) { return st.P; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Cómo se calcula la distancia a la esquina?', [['pit2', 'Con Pitágoras dos veces: en el piso y luego en vertical'], ['suma', 'x + y + z'], ['max', 'La mayor coordenada']], {
            correcta: 'pit2', ok: '¡Eso! Como el palo en la caja:', mal: 'Pruebe con (2, 3, 6): da 7.',
            alAcertar: function () { E.prueba(['La sombra del dron en el piso está a √(<i>x</i>² + <i>y</i>²) de la esquina (verde).', 'El triángulo esquina–sombra–dron es rectángulo: la distancia es √(<i>x</i>² + <i>y</i>² + <i>z</i>²).', 'Entre dos puntos cualesquiera: <b><i>d</i> = √((Δ<i>x</i>)² + (Δ<i>y</i>)² + (Δ<i>z</i>)²)</b>.']); } });
        },
        function (E) { E.teorema('e10-1-2', 'La distancia entre (<i>x</i>₁, <i>y</i>₁, <i>z</i>₁) y (<i>x</i>₂, <i>y</i>₂, <i>z</i>₂) es √((<i>x</i>₂ − <i>x</i>₁)² + (<i>y</i>₂ − <i>y</i>₁)² + (<i>z</i>₂ − <i>z</i>₁)²).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'A 3 metros', txt: 'Ubique el dron a exactamente 3 m de la esquina, sin tocar paredes ni piso.', check: function (st) { return Math.abs(n3(st.P) - 3) < 1e-9 && st.P.every(function (x) { return x > 0; }); }, ok: '(1, 2, 2) o una permutación: 1 + 4 + 4 = 9.' },
          { t: 'Calcule', txt: 'Distancia entre (1, 2, 3) y (4, 6, 3).', pedir: 'd =', resp: 5, ok: '√(9 + 16 + 0) = 5.' }]); }
      ]
    });
  };

  /* =====================================================================
     10.2 · Dos aviones (posiciones de dos rectas en el espacio)
     ===================================================================== */
  R['rectas-en-el-espacio'] = function (raiz) {
    var W = 720, H = 450, pr = Pr([140, 400], 34);
    function tipo(st) { var u = [1, 0, 0], v = [Math.cos(st.a), Math.sin(st.a), 0], P = [0, 4, 3], Q = [8, 0, st.h]; var c = cruz(u, v); if (n3(c) < 1e-3) return Math.abs(st.h - 3) < .05 && false ? 'coincidentes' : 'paralelas'; var d = Math.abs(dot3(G.s ? [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]] : 0, c)) / n3(c); return d < .05 ? 'secantes (se cortan)' : 'alabeadas (se cruzan sin cortarse)'; }
    function avion(g, p, ang, col) { g.save(); g.translate(p[0], p[1]); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 20, 4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(2, 0); g.lineTo(-7, -18); g.lineTo(-11, -18); g.lineTo(-5, 0); g.lineTo(-11, 18); g.lineTo(-7, 18); g.closePath(); g.fill(); g.restore(); }
    crear(raiz, {
      id: '10-2', icono: '✈️', titulo: 'Recorrido: dos aviones', sub: 'Descubra las posiciones de dos rectas en el espacio · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 330 },
      estado: function () { return { a: rad(70), h: 6 }; },
      manijas: function (st) { if (st.etapa === 2) return []; var Q = [8, 0, st.h], dir = [Math.cos(st.a), Math.sin(st.a), 0]; return [{ p: pr([8 + 6 * dir[0], 6 * dir[1], st.h]), col: '#d1495b', mover: function (q) { var dx = (q[0] - pr(Q)[0]), dy = -(q[1] - pr(Q)[1]); st.a = clamp(Math.atan2(dy / .35 / 34, dx / 34 + dy / .35 / 34 * .55), 0, PI); if (Math.abs(st.a) < .03) st.a = 0; } }, { p: [pr(Q)[0], pr(Q)[1]], col: '#2e86ab', mover: function (q) { st.h = clamp((400 - q[1]) / 34 - 0, .5, 8); if (Math.abs(st.h - 3) < .12) st.h = 3; } }]; },
      dibujar: function (g, st) {
        D.camino(g, [[-2, -2, 0], [16, -2, 0], [16, 9, 0], [-2, 9, 0]].map(pr)); g.fillStyle = 'rgba(120,160,90,.6)'; g.fill();
        var P = [0, 4, 3], u = [1, 0, 0], Q = [8, 0, st.h], v = [Math.cos(st.a), Math.sin(st.a), 0];
        function linea(p, d, col) { var a = [p[0] - 2 * d[0], p[1] - 2 * d[1], p[2] - 2 * d[2]], b = [p[0] + 14 * d[0], p[1] + 14 * d[1], p[2] + 14 * d[2]]; D.seg(g, pr([a[0], a[1], 0]), pr([b[0], b[1], 0]), 'rgba(0,0,0,.25)', 4); D.seg(g, pr(a), pr(b), col, 3); }
        linea(P, u, '#ffffff'); linea(Q, v, '#ffd166');
        D.seg(g, pr(Q), pr([Q[0], Q[1], 0]), 'rgba(0,0,0,.35)', 1.5, [4, 4]); D.seg(g, pr(P), pr([P[0], P[1], 0]), 'rgba(0,0,0,.35)', 1.5, [4, 4]);
        avion(g, pr([P[0] + 7, P[1], P[2]]), 0, '#f4f6f8'); avion(g, pr([Q[0] + 2 * v[0], Q[1] + 2 * v[1], Q[2]]), Math.atan2(-(pr([0, 1, 0])[1] - pr([0, 0, 0])[1]) * v[1] - 0, 1) * 0 - Math.atan2(v[1] * .35, v[0] - .55 * v[1]), '#ffd166');
        D.burbuja(g, 'avión blanco a 3 km · avión amarillo a ' + fmt(st.h, 1) + ' km', 240, 28, '#1d6f94');
        if (st.etapa >= 1) D.burbuja(g, tipo(st), 560, 28, /alabeadas/.test(tipo(st)) ? '#8e44ad' : (/secantes/.test(tipo(st)) ? '#d1495b' : '#2a9d5c'));
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos aviones vuelan en línea recta y a altura constante. Vistas desde el suelo (sus sombras), sus rutas se cruzan.</p>'); E.apuesta('¿Quiere decir eso que las rutas se cortan?', [['no', 'No necesariamente: pueden ir a distinta altura'], ['si', 'Sí, siempre'], ['nunca', 'Nunca se cortan']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Gire la ruta amarilla (manija roja) y cambie su altura (azul). Busque rutas paralelas, que se corten y que se crucen sin cortarse. <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['ángulo de rumbo', 'altura', 'posición'], fila: function (st) { return [fmt(deg(st.a), 0) + '°', fmt(st.h, 1) + ' km', '<b>' + tipo(st) + '</b>']; }, sep: function (st) { return [deg(st.a) / 10, st.h]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('Dos rectas que no se cortan y no son paralelas se llaman alabeadas. ¿Qué tienen de especial?', [['plano', 'No hay ningún plano que contenga a las dos'], ['perp', 'Son perpendiculares'], ['lejos', 'Están muy lejos']], {
            correcta: 'plano', ok: '¡Eso! En el plano no existen: solo aparecen en el espacio.', mal: 'Piense en si se pueden dibujar las dos en una misma hoja.',
            alAcertar: function () { E.prueba(['Dos rectas paralelas o secantes determinan un plano que las contiene.', 'Si no se cortan y no son paralelas, ningún plano las contiene a ambas: son <b>alabeadas</b>.', 'En coordenadas: con vectores directores <i>u</i>, <i>v</i> no paralelos, se cortan si y solo si el vector entre dos de sus puntos es combinación de <i>u</i> y <i>v</i>.']); } });
        },
        function (E) { E.teorema('e10-2-4', 'Dos rectas del espacio pueden ser coincidentes, paralelas, secantes (se cortan en un punto) o alabeadas (no son coplanares).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Choque', txt: 'Ponga los aviones en rutas que se corten (¡cuidado!).', check: function (st) { return /secantes/.test(tipo(st)); }, ok: 'Misma altura y rumbos distintos.' },
          { t: 'Paralelas', txt: 'Ponga rutas paralelas.', check: function (st) { return tipo(st) === 'paralelas'; }, ok: 'Mismo rumbo, a cualquier altura.' }]); }
      ]
    });
  };

  /* =====================================================================
     10.3 · El panel solar (ecuación del plano y vector normal)
     ===================================================================== */
  R['planos-en-el-espacio'] = function (raiz) {
    var W = 720, H = 450, pr = Pr([360, 340], 40);
    function normal(st) { return [Math.sin(st.inc) * Math.cos(st.rum), Math.sin(st.inc) * Math.sin(st.rum), Math.cos(st.inc)]; }
    crear(raiz, {
      id: '10-3', icono: '☀️', titulo: 'Recorrido: el panel solar', sub: 'Descubra la ecuación del plano con su vector normal · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 300 },
      estado: function () { return { inc: rad(35), rum: rad(-30) }; },
      manijas: function (st) { if (st.etapa === 2) return []; var n = normal(st); return [{ p: pr([3 * n[0], 3 * n[1], 3 * n[2]]), col: '#d1495b', mover: function (q) { var dx = (q[0] - 360) / 40 / 3, dz = (340 - q[1]) / 40 / 3; st.inc = clamp(Math.atan2(Math.abs(dx), Math.max(.2, dz)), 0, rad(75)); st.rum = dx >= 0 ? rad(-30) : rad(150); if (st.inc < rad(1.5)) st.inc = 0; } }]; },
      dibujar: function (g, st) {
        var n = normal(st), u = G.u ? null : null;
        var e1 = [Math.cos(st.rum + PI / 2), Math.sin(st.rum + PI / 2), 0], e2 = cruz(n, e1), s = 3;
        var C = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(function (k) { return [s * (k[0] * e1[0] + k[1] * e2[0]), s * (k[0] * e1[1] + k[1] * e2[1]), 1.2 + s * (k[0] * e1[2] + k[1] * e2[2])]; });
        D.seg(g, pr([0, 0, 0]), pr([0, 0, 1.2]), '#5c636b', 6);
        var gr = g.createLinearGradient(pr(C[0])[0], pr(C[0])[1], pr(C[2])[0], pr(C[2])[1]); gr.addColorStop(0, '#2b4c7e'); gr.addColorStop(1, '#16304f');
        D.camino(g, C.map(pr)); g.fillStyle = gr; g.fill(); g.strokeStyle = '#c9ced6'; g.lineWidth = 3; g.stroke();
        for (var i = 1; i < 4; i++) { var a = G.l(pr(C[0]), pr(C[1]), i / 4), b = G.l(pr(C[3]), pr(C[2]), i / 4); D.seg(g, a, b, 'rgba(200,220,255,.35)', 1); a = G.l(pr(C[0]), pr(C[3]), i / 4); b = G.l(pr(C[1]), pr(C[2]), i / 4); D.seg(g, a, b, 'rgba(200,220,255,.35)', 1); }
        var cen = [0, 0, 1.2]; vec(g, pr(cen), pr([3 * n[0], 3 * n[1], 1.2 + 3 * n[2]]), '#d1495b', 3.5);
        D.etq(g, 'n', pr([3.2 * n[0], 3.2 * n[1], 1.4 + 3.2 * n[2]])[0] + 14, pr([3.2 * n[0], 3.2 * n[1], 1.4 + 3.2 * n[2]])[1], '#a11d2e', 21);
        if (st.etapa >= 1) { var a1 = n[0], b1 = n[1], c1 = n[2]; D.burbuja(g, 'n = (' + fmt(a1, 2) + ', ' + fmt(b1, 2) + ', ' + fmt(c1, 2) + ')', 160, 28, '#d1495b'); D.burbuja(g, fmt(a1, 2) + 'x ' + (b1 < 0 ? '− ' : '+ ') + fmt(Math.abs(b1), 2) + 'y + ' + fmt(c1, 2) + 'z = ' + fmt(1.2 * c1, 2), 470, 28, '#1d3557'); D.burbuja(g, 'inclinación ' + fmt(deg(st.inc), 0) + '°', 160, 60, '#1d6f94'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un panel solar es un pedazo de plano. Para describir hacia dónde mira basta un vector: el <b>vector normal</b> <i>n</i>, perpendicular al panel.</p>'); E.apuesta('¿Qué vector describe mejor la orientación de un panel?', [['normal', 'El vector perpendicular al panel'], ['borde', 'El vector de uno de sus bordes'], ['diag', 'El de su diagonal']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Incline el panel moviendo la punta de <i>n</i>. La ecuación de arriba cambia con él. <b>Anote tres inclinaciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['inclinación', 'n', 'ecuación'], fila: function (st) { var n = normal(st); return [fmt(deg(st.inc), 0) + '°', '(' + n.map(function (x) { return fmt(x, 2); }).join(', ') + ')', fmt(n[0], 2) + 'x + ' + fmt(n[1], 2) + 'y + ' + fmt(n[2], 2) + 'z = ' + fmt(1.2 * n[2], 2)]; }, sep: function (st) { return [deg(st.inc) / 5, st.rum]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('Si P₀ está en el panel y n es normal, ¿qué cumple todo punto P del panel?', [['perp', 'n · (P − P₀) = 0'], ['par', 'P − P₀ es paralelo a n'], ['dist', '|P − P₀| = |n|']], {
            correcta: 'perp', ok: '¡Eso! Y de ahí sale la ecuación:', mal: 'Los vectores dentro del panel son perpendiculares a n.',
            alAcertar: function () { E.prueba(['Todo vector <i>P</i> − <i>P</i>₀ dentro del panel es perpendicular a <i>n</i>: <i>n</i> · (<i>P</i> − <i>P</i>₀) = 0.', 'Con <i>n</i> = (<i>a</i>, <i>b</i>, <i>c</i>) y <i>P</i> = (<i>x</i>, <i>y</i>, <i>z</i>): <b><i>a x</i> + <i>b y</i> + <i>c z</i> = <i>d</i></b>, con <i>d</i> = <i>n</i> · <i>P</i>₀.', 'Los coeficientes de <i>x</i>, <i>y</i>, <i>z</i> son las componentes del vector normal.']); } });
        },
        function (E) { E.teorema('e10-3-1', 'El plano que pasa por <i>P</i>₀ con vector normal <i>n</i> = (<i>a</i>, <i>b</i>, <i>c</i>) ≠ 0 tiene ecuación <i>a</i>(<i>x</i> − <i>x</i>₀) + <i>b</i>(<i>y</i> − <i>y</i>₀) + <i>c</i>(<i>z</i> − <i>z</i>₀) = 0.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Horizontal', txt: 'Ponga el panel horizontal.', check: function (st) { return st.inc === 0; }, ok: 'n = (0, 0, 1): el plano es z = constante.' },
          { t: 'Distancia', txt: 'Distancia del origen al plano 2x + 3y + 6z = 14.', pedir: 'd =', resp: 2, ok: '|14| ÷ √(4 + 9 + 36) = 14 ÷ 7 = 2.', pista: 'd = |d| ÷ |n|.' }]); }
      ]
    });
  };

  /* =====================================================================
     10.4 · Las vigas del techo (ángulo entre rectas)
     ===================================================================== */
  R['angulos-y-posiciones-de-rectas-y-planos'] = function (raiz) {
    var W = 720, H = 450, pr = Pr([330, 380], 40);
    function ang(st) { var u = st.u, v = st.v; return deg(Math.acos(clamp(Math.abs(dot3(u, v)) / (n3(u) * n3(v)), -1, 1))); }
    crear(raiz, {
      id: '10-4', icono: '🏗️', titulo: 'Recorrido: las vigas', sub: 'Descubra el ángulo entre dos rectas en el espacio · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 420 },
      estado: function () { return { u: [4, 0, 2], v: [1, 4, 3] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: pr(st.u), col: '#d1495b', mover: function (q) { st.u = [clamp(Math.round((q[0] - 330) / 40), -5, 6), 0, clamp(Math.round((380 - q[1]) / 40), 0, 7)]; if (n3(st.u) < 1) st.u = [1, 0, 0]; } }, { p: pr(st.v), col: '#2e86ab', mover: function (q) { var y = st.v[1]; st.v = [clamp(Math.round((q[0] - 330) / 40 + .55 * y), -5, 6), y, clamp(Math.round((380 - q[1]) / 40 - .35 * y), 0, 7)]; if (n3(st.v) < 1) st.v = [0, 1, 0]; } }]; },
      dibujar: function (g, st) {
        D.camino(g, [[-6, -2, 0], [7, -2, 0], [7, 6, 0], [-6, 6, 0]].map(pr)); g.fillStyle = 'rgba(185,131,82,.5)'; g.fill();
        var O = pr([0, 0, 0]); [st.u, st.v].forEach(function (w, i) { D.seg(g, pr([w[0], w[1], 0]), pr(w), 'rgba(0,0,0,.25)', 1.5, [4, 4]); g.save(); g.lineCap = 'round'; g.strokeStyle = i ? '#8f5a2b' : '#a8703a'; g.lineWidth = 12; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(pr(w)[0], pr(w)[1]); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.stroke(); g.restore(); });
        vec(g, O, pr(st.u), '#d1495b', 2.5); vec(g, O, pr(st.v), '#2e86ab', 2.5);
        D.ang(g, O, pr(st.u), pr(st.v), 40, '#c47800', { alfa: .35 });
        D.punto(g, O, '#3d4248', 7);
        D.burbuja(g, 'u = (' + st.u.join(', ') + ')', 140, 28, '#d1495b'); D.burbuja(g, 'v = (' + st.v.join(', ') + ')', 320, 28, '#2e86ab');
        if (st.etapa >= 1) { D.burbuja(g, 'u · v = ' + dot3(st.u, st.v), 500, 28, '#1d3557'); D.burbuja(g, 'ángulo = ' + fmt(ang(st), 1) + '°', 500, 60, '#c47800'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos vigas salen de una misma esquina en direcciones <i>u</i> y <i>v</i>. Hay que saber qué ángulo forman para cortar la pieza que las une.</p>'); E.apuesta('¿Con qué se calcula el ángulo entre las dos vigas?', [['dot', 'Con el producto interno de u y v'], ['suma', 'Con la suma u + v'], ['cruz', 'Midiendo la distancia entre las puntas']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la punta de cada viga (sus coordenadas son enteras). <b>Anote tres pares.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['u · v', '‖u‖ ‖v‖', 'cos θ', 'θ'], fila: function (st) { var c = dot3(st.u, st.v) / (n3(st.u) * n3(st.v)); return [dot3(st.u, st.v), fmt(n3(st.u) * n3(st.v), 2), fmt(c, 3), '<b>' + fmt(deg(Math.acos(clamp(c, -1, 1))), 1) + '°</b>']; }, sep: function (st) { return st.u.concat(st.v); }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Por qué el ángulo sale de cos θ = (u · v) ÷ (‖u‖ ‖v‖)?', [['def', 'Porque u · v = ‖u‖ ‖v‖ cos θ, y se despeja cos θ'], ['tri', 'Por la desigualdad triangular'], ['pit', 'Por Pitágoras']], {
            correcta: 'def', ok: '¡Eso! (Recuerde el carrito de 12.1.)', mal: 'Recuerde la definición del producto interno.',
            alAcertar: function () { E.prueba(['El producto interno cumple <i>u</i> · <i>v</i> = ‖<i>u</i>‖ ‖<i>v</i>‖ cos θ, y en coordenadas es <i>u</i>₁<i>v</i>₁ + <i>u</i>₂<i>v</i>₂ + <i>u</i>₃<i>v</i>₃.', 'Despejando: <b>cos θ = (<i>u</i> · <i>v</i>) ÷ (‖<i>u</i>‖ ‖<i>v</i>‖)</b>.', 'Para rectas se toma el valor absoluto, porque una recta no tiene sentido: el ángulo queda entre 0° y 90°.']); } });
        },
        function (E) { E.teorema('e10-4-1', 'El ángulo θ entre dos rectas con vectores directores <i>u</i> y <i>v</i> cumple cos θ = |<i>u</i> · <i>v</i>| ÷ (‖<i>u</i>‖ ‖<i>v</i>‖).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'A escuadra', txt: 'Ponga las vigas perpendiculares (ninguna sobre el piso).', check: function (st) { return dot3(st.u, st.v) === 0 && st.u[2] > 0 && st.v[2] > 0; }, ok: 'u · v = 0.' },
          { t: 'Calcule', txt: 'Ángulo entre las rectas de direcciones (1, 0, 0) y (1, 1, 0).', pedir: 'θ =', unidad: '°', resp: 45, ok: 'cos θ = 1/√2.' }]); }
      ]
    });
  };

  /* =====================================================================
     11.1 · El trasteo (segmentos equipolentes)
     ===================================================================== */
  R['segmentos-dirigidos-y-equipolencia'] = function (raiz) {
    var W = 720, H = 440;
    var SOFA = [[120, 300], [300, 300], [300, 360], [120, 360]];
    function eqp(st) { return true; }
    crear(raiz, {
      id: '11-1', icono: '🛋️', titulo: 'Recorrido: el trasteo', sub: 'Descubra los segmentos equipolentes · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 160 },
      estado: function () { return { d: [300, -120], gir: 0 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: G.a(SOFA[1], st.d), col: '#2e86ab', mover: function (q) { st.d = [clamp(q[0] - SOFA[1][0], -80, 380), clamp(q[1] - SOFA[1][1], -120, 60)]; } }]; },
      dibujar: function (g, st) {
        function sofa(P, al) { g.save(); g.globalAlpha = al; D.pol(g, P, '#c0392b', { borde: '#6e1a12', lw: 2, blur: 10 }); var A = P[0], B = P[1], C = P[2], Dd = P[3]; D.pol(g, [A, B, G.l(B, C, .35), G.l(A, Dd, .35)], '#a93226', { sombra: false, borde: '#6e1a12' }); g.restore(); }
        var T = SOFA.map(function (p) { return G.a(p, st.d); });
        sofa(SOFA, .45); sofa(T, 1);
        var cols = ['#2e86ab', '#2a9d5c', '#8e44ad', '#e67e22'];
        SOFA.forEach(function (p, i) { vec(g, p, T[i], cols[i], 2.5); });
        if (st.prueba >= 1) { D.tinte(g, [SOFA[0], SOFA[1], T[1], T[0]], 'rgba(46,134,171,.18)'); }
        ['A', 'B', 'C', 'D'].forEach(function (n, i) { D.etq(g, n, SOFA[i][0] + (i === 0 || i === 3 ? -14 : 14), SOFA[i][1] + (i < 2 ? -12 : 14), '#3a2a14', 18); D.etq(g, n + '′', T[i][0] + (i === 0 || i === 3 ? -16 : 16), T[i][1] + (i < 2 ? -12 : 14), '#3a2a14', 18); });
        if (st.etapa >= 1) D.burbuja(g, 'cada flecha: (' + fmt(st.d[0] / 40, 1) + ', ' + fmt(-st.d[1] / 40, 1) + ')  ·  largo ' + fmt(Math.hypot(st.d[0], st.d[1]) / 40, 2), W / 2, 30, '#5c421f');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un trasteo se corre un sofá sin girarlo. Cada pata hace su propio recorrido: una flecha de su posición vieja a la nueva.</p>'); E.apuesta('¿Cómo son las flechas de las cuatro patas?', [['iguales', 'Iguales: mismo largo, dirección y sentido'], ['dist', 'Distintas'], ['largo', 'Del mismo largo pero distinta dirección']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Arrastre el sofá a otro lugar. <b>Anote tres traslados.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['flecha de A', 'flecha de C', '¿iguales?'], fila: function (st) { var s = '(' + fmt(st.d[0] / 40, 1) + ', ' + fmt(-st.d[1] / 40, 1) + ')'; return [s, s, '<b>sí</b>']; }, sep: function (st) { return [st.d[0] / 20, st.d[1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('Dos segmentos dirigidos AA′ y BB′ son equipolentes. ¿Qué figura forman A, B, B′, A′?', [['par', 'Un paralelogramo (posiblemente aplanado)'], ['rect', 'Un rectángulo'], ['tri', 'Un triángulo']], {
            correcta: 'par', ok: '¡Eso!', mal: 'Mire el cuadrilátero sombreado.',
            alAcertar: function () { E.prueba(['<i>AA</i>′ y <i>BB</i>′ tienen la misma dirección, el mismo sentido y el mismo largo.', 'Entonces <i>ABB</i>′<i>A</i>′ tiene dos lados opuestos paralelos y congruentes: es un <b>paralelogramo</b> (Lema 4.2.4).', 'En coordenadas: <i>A</i>′ − <i>A</i> = <i>B</i>′ − <i>B</i>. Todas esas flechas equipolentes representan un mismo <b>vector</b>.']); } });
        },
        function (E) { E.teorema('e11-1-3', '<i>AB</i> y <i>CD</i> son equipolentes si y solo si <i>D</i> = <i>C</i> + (<i>B</i> − <i>A</i>), si y solo si <i>B</i> − <i>A</i> = <i>D</i> − <i>C</i>, si y solo si <i>AD</i> y <i>BC</i> tienen el mismo punto medio.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Hacia la derecha', txt: 'Corra el sofá 5 unidades a la derecha sin subirlo ni bajarlo.', check: function (st) { return Math.abs(st.d[0] - 200) < 4 && Math.abs(st.d[1]) < 4; }, ok: 'Vector (5, 0).' },
          { t: 'Calcule', txt: '<i>A</i> = (1, 2), <i>B</i> = (4, 6) y <i>C</i> = (0, −1). Si <i>CD</i> es equipolente a <i>AB</i>, ¿cuál es la segunda coordenada de <i>D</i>?', pedir: 'y =', resp: 3, ok: 'D = C + (B − A) = (3, 3).' }]); }
      ]
    });
  };

  /* =====================================================================
     11.3 · El robot de dos pasos (combinaciones lineales y bases)
     ===================================================================== */
  R['colinealidad-combinaciones-lineales-y-bases-en-el-plano'] = function (raiz) {
    var W = 720, H = 450, O = [120, 400], K = 56, META = [7, 4];
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function pos(st) { return [st.al * st.u[0] + st.be * st.v[0], st.al * st.u[1] + st.be * st.v[1]]; }
    function det(st) { return st.u[0] * st.v[1] - st.u[1] * st.v[0]; }
    function robot(g, c) { g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(c[0] + 4, c[1] + 14, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = '#9aa3ad'; g.fillRect(c[0] - 11, c[1] - 12, 22, 22); g.fillStyle = '#d1d5db'; g.fillRect(c[0] - 9, c[1] - 24, 18, 12); g.fillStyle = '#2e86ab'; g.fillRect(c[0] - 6, c[1] - 20, 4, 4); g.fillRect(c[0] + 2, c[1] - 20, 4, 4); g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(c[0], c[1] - 24); g.lineTo(c[0], c[1] - 30); g.stroke(); g.fillStyle = '#d1495b'; g.beginPath(); g.arc(c[0], c[1] - 31, 3, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: '11-3', icono: '🤖', titulo: 'Recorrido: el robot de dos pasos', sub: 'Descubra las combinaciones lineales y las bases · unos 8 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#ece5d3', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [] },
      estado: function () { return { u: [2, 0], v: [1, 2], al: 1, be: 1, par: false }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = pos(st), m = [{ p: px(G.a([st.al * st.u[0], st.al * st.u[1]], [0, 0])), col: '#d1495b', mover: function (q) { var c = [(q[0] - O[0]) / K, (O[1] - q[1]) / K]; st.al = Math.round(clamp(G.proy(c, [0, 0], st.u), -2, 5) * 4) / 4; } },
          { p: px(p), col: '#2e86ab', mover: function (q) { var c = [(q[0] - O[0]) / K - st.al * st.u[0], (O[1] - q[1]) / K - st.al * st.u[1]]; st.be = Math.round(clamp(G.proy(c, [0, 0], st.v), -2, 5) * 4) / 4; } }];
        return m;
      },
      dibujar: function (g, st) {
        var o = px([0, 0]), A = px([st.al * st.u[0], st.al * st.u[1]]), P = px(pos(st));
        if (st.etapa === 4) { D.estrella(g, px(META), 14, '#ffd23f'); D.rotulo(g, 'cargador', px(META)[0], px(META)[1] + 22, '#3a2a14', 11, 700, 'rgba(255,255,255,.8)'); }
        if (st.par) { D.seg(g, px(G.k(st.u, -3)), px(G.k(st.u, 6)), 'rgba(209,73,91,.5)', 8); D.rotulo(g, 'solo puede andar por esta línea', px(G.k(st.u, 4))[0], px(G.k(st.u, 4))[1] - 20, '#a11d2e', 12, 800, 'rgba(255,255,255,.8)'); }
        vec(g, o, px(st.u), 'rgba(209,73,91,.55)', 2); vec(g, o, px(st.v), 'rgba(46,134,171,.55)', 2);
        D.etq(g, 'u', px(st.u)[0] + 4, px(st.u)[1] + 18, '#a11d2e', 19); D.etq(g, 'v', px(st.v)[0] - 14, px(st.v)[1] - 6, '#1d5f94', 19);
        vec(g, o, A, '#d1495b', 3.5); vec(g, A, P, '#2e86ab', 3.5);
        robot(g, P);
        D.burbuja(g, 'posición = ' + fmt(st.al, 2) + ' u + ' + fmt(st.be, 2) + ' v = (' + fmt(pos(st)[0], 2) + ', ' + fmt(pos(st)[1], 2) + ')', W / 2, 28, '#374151');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Este robot solo sabe dar dos tipos de pasos: <i>u</i> (rojo) y <i>v</i> (azul). Puede dar cualquier cantidad de cada uno, incluso fracciones o hacia atrás.</p>'); E.apuesta('¿A qué lugares del plano puede llegar?', [['todo', 'A todos'], ['linea', 'Solo a los de una línea'], ['algunos', 'Solo a algunos puntos sueltos']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Cambie cuántos pasos <i>u</i> (manija roja) y cuántos <i>v</i> (azul) da. <b>Anote tres destinos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['α (pasos u)', 'β (pasos v)', 'destino'], fila: function (st) { var p = pos(st); return [fmt(st.al, 2), fmt(st.be, 2), '(' + fmt(p[0], 2) + ', ' + fmt(p[1], 2) + ')']; }, sep: function (st) { return [st.al, st.be]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('¿Qué tiene que cumplir el par u, v para que el robot llegue a todas partes?', [['nocol', 'Que u y v no sean paralelos (no colineales)'], ['largo', 'Que sean largos'], ['perp', 'Que sean perpendiculares']], {
            correcta: 'nocol', ok: '¡Eso! Entonces forman una <b>base</b> del plano:', mal: { perp: 'Aquí u y v no son perpendiculares y el robot igual llega a todas partes.', largo: 'El tamaño no importa: se puede dar una fracción de paso.' },
            alAcertar: function () { E.prueba(['Una <b>combinación lineal</b> de <i>u</i> y <i>v</i> es α<i>u</i> + β<i>v</i>.', 'Si <i>u</i> y <i>v</i> no son paralelos, para cada <i>w</i> hay un único par (α, β) con <i>w</i> = α<i>u</i> + β<i>v</i>: se halla con la regla del paralelogramo o resolviendo un sistema 2 × 2.', 'Si son paralelos, todas las combinaciones caen sobre una recta: no es base.']); } });
        },
        function (E) { E.teorema('e11-3-4', 'Dos vectores no colineales del plano forman una base: todo vector se escribe de manera única como combinación lineal de ellos.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Al cargador', txt: 'Lleve el robot al cargador ⭐ (7, 4).', listo: function (st) { return !st.par; }, check: function (st) { return G.d(pos(st), META) < 1e-9; }, ok: function (st) { return '(7, 4) = ' + fmt(st.al, 2) + 'u + ' + fmt(st.be, 2) + 'v.'; } },
          { t: 'Pasos paralelos', txt: 'Cambie el paso v por uno paralelo a u y vea qué pasa.', accion: 'Usar v = (4, 0)', al: function (st) { st.par = true; st.v = [4, 0]; }, listo: function (st) { return st.par; }, check: function (st) { return st.par; }, ok: 'Ahora solo llega a la recta de u: no es base.' },
          { t: 'Calcule', txt: 'Con u = (1, 0) y v = (1, 1), ¿cuánto vale β si (5, 3) = αu + βv?', pedir: 'β =', resp: 3, ok: 'La segunda coordenada da β = 3, y α = 2.' }]); }
      ]
    });
  };

  /* =====================================================================
     11.4 · El trípode (vectores en el espacio, coplanaridad)
     ===================================================================== */
  R['vectores-en-el-espacio'] = function (raiz) {
    var W = 720, H = 450, pr = Pr([360, 105], 46);
    function patas(st) { var a = -4; return [[3, 0, a], [-1.5, 2.6, a], [st.x, st.y, st.z]]; }
    function vol(st) { var p = patas(st); return dot3(p[0], cruz(p[1], p[2])); }
    crear(raiz, {
      id: '11-4', icono: '📷', titulo: 'Recorrido: el trípode', sub: 'Descubra cuándo tres vectores forman una base del espacio · unos 6 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#efe3cf', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 300 },
      estado: function () { return { x: -1.5, y: -2.6, z: -4 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: pr([st.x, st.y, st.z]), col: '#d1495b', mover: function (q) { var z = clamp((105 - q[1]) / 46 - .35 * st.y, -4.5, 2); st.z = Math.round(z * 50) / 50; } }, { p: pr([st.x, st.y, -4.6]), col: '#2e86ab', mover: function (q) { st.x = clamp(Math.round(((q[0] - 360) / 46 + .55 * st.y) * 4) / 4, -3, 3); } }]; },
      dibujar: function (g, st) {
        var p = patas(st), O = pr([0, 0, 0]), V = vol(st), plano = Math.abs(V) < .3;
        p.forEach(function (q, i) { D.seg(g, pr([q[0], q[1], -4.6]), pr(q), 'rgba(0,0,0,.2)', 1.5, [4, 4]); g.save(); g.lineCap = 'round'; g.strokeStyle = '#2b2d31'; g.lineWidth = 7; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(pr(q)[0], pr(q)[1]); g.stroke(); g.strokeStyle = '#6b7280'; g.lineWidth = 3; g.stroke(); g.restore(); });
        if (plano) { D.camino(g, [pr(p[0]), pr(p[1]), pr(p[2])]); g.fillStyle = 'rgba(209,73,91,.2)'; g.fill(); }
        g.save(); g.fillStyle = '#1f2937'; g.fillRect(O[0] - 26, O[1] - 36, 52, 30); g.fillStyle = '#9ca3af'; g.beginPath(); g.arc(O[0] + 4, O[1] - 21, 10, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(O[0] + 4, O[1] - 21, 6, 0, 7); g.fill(); g.restore();
        ['u', 'v', 'w'].forEach(function (n, i) { D.etq(g, n, pr(p[i])[0] + 16, pr(p[i])[1], '#1f2937', 20); });
        if (st.etapa >= 1) { D.burbuja(g, 'w = (' + fmt(st.x, 2) + ', ' + fmt(st.y, 2) + ', ' + fmt(st.z, 2) + ')', 150, 28, '#d1495b'); D.burbuja(g, 'volumen del paralelepípedo = |u · (v × w)| = ' + fmt(Math.abs(V), 2), 470, 28, plano ? '#a11d2e' : '#1d3557'); }
        if (plano) D.burbuja(g, '¡Las tres patas en un plano: el trípode se cae!', W / 2, H - 30, '#a11d2e');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Las tres patas de un trípode son tres vectores <i>u</i>, <i>v</i>, <i>w</i> que salen de la cámara. Para que se pare, tienen que apuntar «en tres direcciones distintas de verdad».</p>'); E.apuesta('¿Cuándo no se puede parar el trípode?', [['plano', 'Cuando las tres patas quedan en un mismo plano'], ['corta', 'Cuando una pata es más corta'], ['nunca', 'Siempre se para']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la tercera pata: arriba y abajo (roja) y de lado (azul). <b>Anote tres posiciones</b>, alguna con el volumen en 0.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['w', 'volumen', '¿base?'], fila: function (st) { var V = Math.abs(vol(st)); return ['(' + fmt(st.x, 2) + ', ' + fmt(st.y, 2) + ', ' + fmt(st.z, 2) + ')', fmt(V, 2), V < .3 ? 'no: coplanares' : '<b>sí</b>']; }, sep: function (st) { return [st.x, st.z]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('Tres vectores forman una base del espacio cuando…', [['nocop', 'no son coplanares (ninguno es combinación de los otros dos)'], ['perp', 'son perpendiculares entre sí'], ['ig', 'tienen el mismo largo']], {
            correcta: 'nocop', ok: '¡Eso!', mal: 'Las patas no son perpendiculares y el trípode se para.',
            alAcertar: function () { E.prueba(['Si <i>w</i> = α<i>u</i> + β<i>v</i>, las tres patas están en el plano de <i>u</i> y <i>v</i>: el paralelepípedo que forman se aplana y su volumen es 0.', 'Si no son coplanares, todo vector del espacio se escribe de manera única como α<i>u</i> + β<i>v</i> + γ<i>w</i>: forman una <b>base</b>.', 'El volumen |<i>u</i> · (<i>v</i> × <i>w</i>)| (el producto mixto, capítulo 12) detecta la coplanaridad: es 0 exactamente cuando son coplanares.']); } });
        },
        function (E) { E.teorema('e11-4-3', 'Tres vectores no coplanares del espacio forman una base: todo vector es combinación lineal única de ellos.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Que se caiga', txt: 'Ponga la tercera pata en el plano de las otras dos.', check: function (st) { return Math.abs(vol(st)) < .3; }, ok: 'Coplanares: no es base.' },
          { t: 'Calcule', txt: '¿Son coplanares (1, 0, 0), (0, 1, 0) y (2, 3, 0)? Escriba el producto mixto.', pedir: 'u · (v × w) =', resp: 0, ok: 'Los tres tienen z = 0: están en el plano xy.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
