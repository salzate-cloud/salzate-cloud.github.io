/* Geometría Básica — recorridos de 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 9.1 y 9.2 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  /* proyección oblicua sencilla: x a la derecha, y hacia el fondo, z hacia arriba */
  function Pr(c, k) { return function (p) { return [c[0] + k * (p[0] - .55 * p[1]), c[1] - k * (p[2] + .35 * p[1])]; }; }
  function plano(g, P, col, al) { D.camino(g, P); g.fillStyle = rgba(col, al || .35); g.fill(); g.strokeStyle = mezcla(col, '#000000', .3); g.lineWidth = 1.8; g.stroke(); }

  /* =====================================================================
     8.1 · El vidrio del acuario (separación del espacio)
     ===================================================================== */
  R['postulados-del-espacio'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([360, 260], 36);
    function pts(st) { return { P: [-3, 1, st.zp], Q: [3.5, 2, st.zq] }; }
    function cruza(st) { return st.zp * st.zq < 0; }
    function pez(g, p, col, ang) { g.save(); g.translate(p[0], p[1]); g.rotate(ang || 0); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 18, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-28, -9); g.lineTo(-28, 9); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(9, -2, 3, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(10, -2, 1.5, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: '8-1', icono: '🐠', titulo: 'Recorrido: el vidrio del acuario', sub: 'Descubra cómo un plano separa el espacio · unos 6 minutos',
      tema: { osc: '#0f2f4a', osc2: '#17476e', lienzo: '#cfe8f5', acento: '#17609a', oro: '#f2a541' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 420 },
      estado: function () { return { zp: 2.5, zq: -2.2 }; },
      manijas: function (st) { if (st.etapa === 2) return []; var p = pts(st); return [{ p: pr(p.P), col: '#f2a541', mover: function (q) { st.zp = clamp((260 - q[1]) / 36 - .35, -3.2, 3.2); if (Math.abs(st.zp) < .3) st.zp = st.zp < 0 ? -.3 : .3; } }, { p: pr(p.Q), col: '#d1495b', mover: function (q) { st.zq = clamp((260 - q[1]) / 36 - .7, -3.2, 3.2); if (Math.abs(st.zq) < .3) st.zq = st.zq < 0 ? -.3 : .3; } }]; },
      dibujar: function (g, st) {
        var p = pts(st), caja = [[-6, -2, -3.6], [6, -2, -3.6], [6, 4, -3.6], [-6, 4, -3.6]];
        var agua = g.createLinearGradient(0, 60, 0, 420); agua.addColorStop(0, 'rgba(150,210,240,.55)'); agua.addColorStop(1, 'rgba(40,120,170,.6)');
        D.camino(g, [pr([-6, -2, -3.6]), pr([6, -2, -3.6]), pr([6, -2, 3.6]), pr([-6, -2, 3.6])]); g.fillStyle = agua; g.fill();
        plano(g, [pr([-6, -2, 0]), pr([6, -2, 0]), pr([6, 4, 0]), pr([-6, 4, 0])], '#9fd3f2', .55);
        D.rotulo(g, 'vidrio (plano π)', pr([5, 4, 0])[0] + 20, pr([5, 4, 0])[1] - 8, '#0f2f4a', 12, 800, 'rgba(255,255,255,.8)');
        var a = pr(p.P), b = pr(p.Q), cr = cruza(st);
        D.seg(g, a, b, cr ? '#d1495b' : '#2a9d5c', 3, [7, 5]);
        if (cr) { var t = p.P[2] / (p.P[2] - p.Q[2]), X = [p.P[0] + t * (p.Q[0] - p.P[0]), p.P[1] + t * (p.Q[1] - p.P[1]), 0]; g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#d1495b'; g.lineWidth = 3; g.beginPath(); g.arc(pr(X)[0], pr(X)[1], 7, 0, 7); g.fill(); g.stroke(); g.restore(); D.rotulo(g, '¡choca con el vidrio!', pr(X)[0] + 70, pr(X)[1] + 4, '#d1495b', 13, 800, 'rgba(255,255,255,.85)'); }
        pez(g, a, '#f2a541', .2); pez(g, b, '#d1495b', -.2);
        D.etq(g, 'P', a[0] - 30, a[1] - 14, '#0f2f4a', 20, 'rgba(255,255,255,.85)'); D.etq(g, 'Q', b[0] + 30, b[1] - 14, '#0f2f4a', 20, 'rgba(255,255,255,.85)');
        D.camino(g, [pr([-6, -2, -3.6]), pr([6, -2, -3.6]), pr([6, -2, 3.6]), pr([-6, -2, 3.6])]); g.strokeStyle = '#5c636b'; g.lineWidth = 4; g.stroke();
        if (st.etapa >= 1) D.burbuja(g, (st.zp > 0 ? 'P arriba' : 'P abajo') + ' · ' + (st.zq > 0 ? 'Q arriba' : 'Q abajo') + ' · ' + (cr ? 'PQ corta el vidrio' : 'PQ no lo corta'), W / 2, 26, cr ? '#d1495b' : '#2a9d5c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un acuario, un vidrio horizontal (el plano π) separa dos pisos de agua. Dos peces, <i>P</i> y <i>Q</i>, quieren encontrarse nadando en línea recta.</p>'); E.apuesta('Si un pez está arriba del vidrio y el otro abajo, ¿pueden encontrarse en línea recta?', [['no', 'No: la recta choca con el vidrio'], ['si', 'Sí, si están lejos del vidrio'], ['dep', 'Depende de dónde estén']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Suba o baje cada pez. <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['P', 'Q', '¿PQ corta el vidrio?'], fila: function (st) { return [st.zp > 0 ? 'arriba' : 'abajo', st.zq > 0 ? 'arriba' : 'abajo', cruza(st) ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [st.zp, st.zq]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Qué divide un plano en el espacio?', [['dos', 'Dos semiespacios: puntos de lados distintos se unen cortando el plano'], ['tres', 'Tres regiones'], ['nada', 'Nada: el espacio sigue entero']], {
            correcta: 'dos', ok: '¡Eso! Es el postulado de separación del espacio:', mal: 'Revise su tabla.',
            alAcertar: function () { E.prueba(['Los puntos que no están en el plano quedan en dos conjuntos: los <b>semiespacios</b>.', 'Si <i>P</i> y <i>Q</i> están del mismo lado, el segmento <i>PQ</i> no toca el plano.', 'Si están en lados opuestos, <i>PQ</i> corta el plano. Es la versión en el espacio de lo que una recta hace en el plano.']); } });
        },
        function (E) { E.teorema('e8-1-1', 'Todo plano separa el espacio en dos semiespacios: dos puntos están en el mismo semiespacio si y solo si el segmento que los une no corta el plano.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Juntos', txt: 'Ponga los dos peces del mismo lado.', check: function (st) { return !cruza(st); }, ok: 'Pueden encontrarse sin chocar.' },
          { t: 'Tres vidrios', txt: 'Tres vidrios horizontales paralelos, ¿en cuántas regiones dividen el acuario?', pedir: 'regiones =', resp: 4, ok: 'Cada plano paralelo agrega una región.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.2 · El poste y las escuadras (recta perpendicular a un plano)
     ===================================================================== */
  R['posiciones-relativas-de-rectas-y-planos'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([360, 330], 44);
    function top(st) { var L = 5; return [L * Math.sin(st.ax) * Math.cos(st.ay), L * Math.sin(st.ay), L * Math.cos(st.ax) * Math.cos(st.ay)]; }
    function ang1(st) { var t = top(st); return deg(Math.acos(t[0] / Math.hypot(t[0], t[1], t[2]))); }
    function ang2(st) { var t = top(st); return deg(Math.acos(t[1] / Math.hypot(t[0], t[1], t[2]))); }
    function perp(st) { return Math.abs(ang1(st) - 90) < .8 && Math.abs(ang2(st) - 90) < .8; }
    crear(raiz, {
      id: '8-2', icono: '📏', titulo: 'Recorrido: el poste y las escuadras', sub: 'Descubra cuándo una recta es perpendicular a un plano · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#dff1fa', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 260 },
      estado: function () { return { ax: rad(12), ay: rad(-8), dos: false }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: pr(top(st)), col: '#d1495b', mover: function (q) { var x = (q[0] - 360) / 44, z = (330 - q[1]) / 44; st.ax = clamp(Math.atan2(x, Math.max(.5, z)), -.6, .6); } }, { p: [pr([0, 3, 0])[0] - st.ay * 160, pr([0, 3, 0])[1]], col: '#2e86ab', mover: function (q) { st.ay = clamp((pr([0, 3, 0])[0] - q[0]) / 160, -.5, .5); } }]; },
      dibujar: function (g, st) {
        plano(g, [pr([-5, -2, 0]), pr([5, -2, 0]), pr([5, 5, 0]), pr([-5, 5, 0])], '#b9a07a', .8);
        D.seg(g, pr([-4, 0, 0]), pr([4, 0, 0]), '#5c421f', 2, [6, 4]); D.seg(g, pr([0, -1.5, 0]), pr([0, 4.5, 0]), '#5c421f', 2, [6, 4]);
        var T = top(st), O = pr([0, 0, 0]);
        var s1 = [[1.4, 0, 0], [1.4, 0, 1.4], [0, 0, 0]], s2 = [[0, 1.4, 0], [0, 1.4, 1.4], [0, 0, 0]];
        D.camino(g, [pr([0, 0, 0]), pr([1.6, 0, 0]), pr([0, 0, 1.6])]); g.fillStyle = rgba(Math.abs(ang1(st) - 90) < .8 ? '#2a9d5c' : '#e9c46a', .7); g.fill(); g.strokeStyle = '#6b4a10'; g.stroke();
        D.camino(g, [pr([0, 0, 0]), pr([0, 1.6, 0]), pr([0, 0, 1.6])]); g.fillStyle = rgba(Math.abs(ang2(st) - 90) < .8 ? '#2a9d5c' : '#e9c46a', .7); g.fill(); g.strokeStyle = '#6b4a10'; g.stroke();
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#6b737c'; g.lineWidth = 10; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(pr(T)[0], pr(T)[1]); g.stroke(); g.strokeStyle = '#c9ced6'; g.lineWidth = 4; g.stroke(); g.restore();
        D.rotulo(g, 'escuadra 1', pr([1.8, 0, .4])[0] + 30, pr([1.8, 0, .4])[1], '#3a2a10', 12, 800, 'rgba(255,255,255,.8)'); D.rotulo(g, 'escuadra 2', pr([0, 1.8, .4])[0] - 30, pr([0, 1.8, .4])[1] - 8, '#3a2a10', 12, 800, 'rgba(255,255,255,.8)');
        if (st.etapa >= 1) { D.burbuja(g, 'con la recta 1: ' + fmt(ang1(st), 1) + '°', 150, 28, '#c47800'); D.burbuja(g, 'con la recta 2: ' + fmt(ang2(st), 1) + '°', 360, 28, '#c47800'); D.burbuja(g, perp(st) ? 'poste perpendicular al piso' : 'todavía inclinado', 570, 28, perp(st) ? '#2a9d5c' : '#7a1f2b'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Hay que dejar un poste bien vertical, perpendicular al piso. En el piso se marcaron dos rectas que se cruzan en el pie del poste, con una escuadra en cada una.</p>'); E.apuesta('¿Basta con que el poste forme ángulo recto con una sola recta del piso?', [['dos', 'No: hacen falta dos rectas que se corten'], ['una', 'Sí, con una basta'], ['todas', 'Hay que revisarlo con todas las rectas del piso']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Incline el poste con la manija roja (hacia los lados) y la azul (hacia el fondo). <b>Anote tres casos</b>, alguno recto en una sola escuadra.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['con la recta 1', 'con la recta 2', '¿perpendicular?'], fila: function (st) { return [fmt(ang1(st), 1) + '°', fmt(ang2(st), 1) + '°', perp(st) ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [deg(st.ax), deg(st.ay)]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('Si el poste forma ángulo recto con las dos rectas, ¿por qué es perpendicular a todas las del piso?', [['comb', 'Porque toda recta del piso por el pie se obtiene combinando las dos, y el ángulo recto se conserva'], ['vista', 'Porque se ve derecho'], ['peso', 'Por el peso del poste']], {
            correcta: 'comb', ok: '¡Eso! Es el criterio de perpendicularidad:', mal: 'Hay una razón geométrica, no física.',
            alAcertar: function () { E.prueba(['Con una sola escuadra, el poste puede ladearse en la dirección de esa recta sin perder el ángulo recto.', 'Con dos rectas que se cortan en el pie, el poste queda perpendicular a ambas; el libro prueba, con triángulos congruentes, que entonces es perpendicular a <b>toda</b> recta del plano por el pie.', 'Por eso los albañiles revisan la plomada en dos direcciones distintas.']); } });
        },
        function (E) { E.teorema('e8-2-5', 'Si una recta es perpendicular a dos rectas secantes de un plano en su punto de corte, es perpendicular al plano.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Poste derecho', txt: 'Deje el poste perpendicular al piso.', check: perp, ok: 'Recto con las dos escuadras.' },
          { t: 'Engañoso', txt: 'Logre ángulo recto con la escuadra 1 pero no con la 2.', check: function (st) { return Math.abs(ang1(st) - 90) < .8 && Math.abs(ang2(st) - 90) > 5; }, ok: 'Una sola escuadra no basta.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.3 · La rampa y su sombra (ángulo entre recta y plano)
     ===================================================================== */
  R['distancias-proyecciones-y-angulos'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([200, 360], 46);
    function top(st) { return [5 * Math.cos(st.inc) * Math.cos(st.rum), 5 * Math.cos(st.inc) * Math.sin(st.rum), 5 * Math.sin(st.inc)]; }
    crear(raiz, {
      id: '8-3', icono: '🛹', titulo: 'Recorrido: la rampa y su sombra', sub: 'Descubra el ángulo entre una recta y un plano · unos 6 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 230 },
      estado: function () { return { inc: rad(30), rum: rad(20), dB: rad(60) }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: pr(top(st)), col: '#d1495b', mover: function (q) { var t = top(st), z = (360 - q[1]) / 46 - .35 * t[1]; st.inc = clamp(Math.asin(clamp(z / 5, 0, .98)), rad(5), rad(80)); } }, { p: pr([5 * Math.cos(st.rum), 5 * Math.sin(st.rum), 0]), col: '#2e86ab', mover: function (q) { var x = (q[0] - 200) / 46; st.rum = clamp(Math.acos(clamp(x / 5, -.2, 1)), 0, rad(70)); } }]; },
      dibujar: function (g, st) {
        plano(g, [pr([-1, -1, 0]), pr([9, -1, 0]), pr([9, 5, 0]), pr([-1, 5, 0])], '#9a9a8a', .85);
        var T = top(st), S = [T[0], T[1], 0], O = [0, 0, 0];
        g.save(); g.strokeStyle = 'rgba(30,30,30,.45)'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(pr(O)[0], pr(O)[1]); g.lineTo(pr(S)[0], pr(S)[1]); g.stroke(); g.restore();
        D.seg(g, pr(T), pr(S), '#f2a541', 2, [5, 5]);
        var tabla = [[0, -.4, 0], [T[0], T[1] - .4, T[2]], [T[0], T[1] + .4, T[2]], [0, .4, 0]];
        D.pol(g, tabla.map(pr), '#b9783d', { borde: '#6e4420', lw: 2, blur: 6 });
        D.ang(g, pr(O), pr(S), pr(T), 50, '#d1495b', { txt: st.etapa ? fmt(deg(st.inc), 1) + '°' : 'θ', burbuja: !!st.etapa, sep: 26 });
        var sol = [640, 60]; g.save(); g.fillStyle = 'rgba(255,230,120,.9)'; g.shadowColor = '#ffd23f'; g.shadowBlur = 30; g.beginPath(); g.arc(sol[0], sol[1], 22, 0, 7); g.fill(); g.restore();
        D.rotulo(g, 'sol del mediodía: sombra = proyección ortogonal', 470, 110, '#173447', 12, 700, 'rgba(255,255,255,.8)');
        if (st.etapa >= 1) D.burbuja(g, 'largo de la rampa 5 m · sombra ' + fmt(5 * Math.cos(st.inc), 2) + ' m · altura ' + fmt(5 * Math.sin(st.inc), 2) + ' m', W / 2, H - 22, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una rampa de patineta se apoya en el piso. Con el sol justo encima, su sombra es la <b>proyección ortogonal</b> de la rampa sobre el piso.</p>'); E.apuesta('¿Contra qué línea del piso se mide la inclinación de la rampa?', [['sombra', 'Contra su sombra (su proyección)'], ['cualq', 'Contra cualquier línea del piso que pase por su pie'], ['borde', 'Contra el borde del piso']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Suba o baje la rampa (roja) y gírela (azul). <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['ángulo con la sombra', 'sombra', 'altura'], fila: function (st) { return ['<b>' + fmt(deg(st.inc), 1) + '°</b>', fmt(5 * Math.cos(st.inc), 2) + ' m', fmt(5 * Math.sin(st.inc), 2) + ' m']; }, sep: function (st) { return [deg(st.inc) / 3, deg(st.rum) / 3]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('De todas las rectas del piso que pasan por el pie de la rampa, ¿con cuál forma el ángulo más pequeño?', [['sombra', 'Con su sombra'], ['perp', 'Con la perpendicular a la sombra'], ['todas', 'Con todas forma el mismo']], {
            correcta: 'sombra', ok: '¡Eso! Por eso se define así el ángulo con el plano:', mal: 'Con la perpendicular a la sombra forma 90°.',
            alAcertar: function () { E.prueba(['La sombra se obtiene bajando perpendiculares desde cada punto de la rampa al piso.', 'El ángulo entre la rampa y su sombra es el <b>menor</b> de los ángulos que la rampa forma con las rectas del piso por su pie.', 'Por eso se define el ángulo entre una recta y un plano como el ángulo con su proyección. Y altura = largo · sen θ.']); } });
        },
        function (E) { E.teorema('e8-3-3', 'El ángulo entre una recta oblicua y un plano es el ángulo que forma la recta con su proyección ortogonal sobre el plano.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Rampa de 30°', txt: 'Ponga la rampa a 30° del piso.', check: function (st) { return Math.abs(deg(st.inc) - 30) < .6; }, ok: 'Altura = 5 · sen 30° = 2,5 m.' },
          { t: 'Calcule', txt: 'Una rampa de 10 m forma 30° con el piso. ¿Cuánto mide su sombra al mediodía? (cos 30° ≈ 0,866)', pedir: 'sombra =', unidad: 'm', resp: 8.66, tol: .02, ok: '10 · cos 30° ≈ 8,66 m.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.4 · El libro abierto (ángulo diedro)
     ===================================================================== */
  R['angulos-diedros'] = function (raiz) {
    var W = 720, H = 440, pr = Pr([300, 330], 50);
    function hoja(st, t) { return [Math.cos(t), 0, Math.sin(t)]; }
    crear(raiz, {
      id: '8-4', icono: '📖', titulo: 'Recorrido: el libro abierto', sub: 'Descubra cómo se mide un ángulo diedro · unos 6 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { ab: rad(110), y: 2 }; },
      manijas: function (st) { if (st.etapa === 2) return []; var L = 4; return [{ p: pr(G.k ? [L * Math.cos(st.ab), 4, L * Math.sin(st.ab)] : [0, 0, 0]), col: '#d1495b', mover: function (q) { var x = (q[0] - 300) / 50 + .55 * 4, z = (330 - q[1]) / 50 - .35 * 4; st.ab = clamp(Math.atan2(z, x), rad(15), rad(175)); } }, { p: pr([0, st.y, 0]), col: '#2e86ab', mover: function (q) { st.y = clamp((300 - q[0]) / (50 * .55) + 0, .4, 5.6); } }]; },
      dibujar: function (g, st) {
        var L = 4, a = st.ab, e = [Math.cos(a), 0, Math.sin(a)];
        var tapa1 = [[0, 0, 0], [L, 0, 0], [L, 6, 0], [0, 6, 0]], tapa2 = [[0, 0, 0], [L * e[0], 0, L * e[2]], [L * e[0], 6, L * e[2]], [0, 6, 0]];
        D.pol(g, tapa1.map(pr), '#fbf3e3', { borde: '#8a6a3a', lw: 2, blur: 10 });
        D.pol(g, tapa2.map(pr), '#fffaf0', { borde: '#8a6a3a', lw: 2, blur: 10 });
        for (var k = 1; k < 6; k++) { D.seg(g, pr([.4, k, 0]), pr([L - .4, k, 0]), 'rgba(100,80,50,.25)', 1); D.seg(g, pr([.4 * e[0], k, .4 * e[2]]), pr([(L - .4) * e[0], k, (L - .4) * e[2]]), 'rgba(100,80,50,.25)', 1); }
        D.seg(g, pr([0, 0, 0]), pr([0, 6, 0]), '#6e4420', 5);
        var P = [0, st.y, 0], r1 = [2.6, st.y, 0], r2 = [2.6 * e[0], st.y, 2.6 * e[2]];
        D.seg(g, pr(P), pr(r1), '#d1495b', 3); D.seg(g, pr(P), pr(r2), '#d1495b', 3);
        D.ang(g, pr(P), pr(r1), pr(r2), 34, '#d1495b', { txt: st.etapa ? fmt(deg(a), 1) + '°' : '', burbuja: true, sep: 24 });
        D.punto(g, pr(P), '#2e86ab', 5); D.rotulo(g, 'lomo (arista)', pr([0, 6, 0])[0] - 20, pr([0, 6, 0])[1] - 14, '#3a2a10', 12, 800, 'rgba(255,255,255,.85)');
        if (st.etapa >= 1) D.burbuja(g, 'el ángulo no depende del punto P del lomo', W / 2 + 100, 28, '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un libro abierto forma un <b>ángulo diedro</b>: dos semiplanos (las tapas) con la misma arista (el lomo).</p>'); E.apuesta('¿Cómo se mide lo abierto que está el libro?', [['perp', 'Con dos rectas, una en cada tapa, perpendiculares al lomo en un mismo punto'], ['esq', 'Midiendo la distancia entre las esquinas'], ['cualq', 'Con dos rectas cualesquiera de las tapas']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Abra o cierre el libro (rojo) y corra el punto <i>P</i> por el lomo (azul). Las dos rectas rojas son perpendiculares al lomo. <b>Anote tres casos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['posición de P', 'ángulo'], fila: function (st) { return [fmt(st.y, 1), '<b>' + fmt(deg(st.ab), 1) + '°</b>']; }, sep: function (st) { return [st.y, deg(st.ab) / 10]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Por qué el ángulo no cambia al correr P por el lomo?', [['par', 'Porque las rectas en otro punto son paralelas a las de antes, y el ángulo se conserva'], ['lomo', 'Porque el lomo es recto'], ['casual', 'Es casualidad']], {
            correcta: 'par', ok: '¡Eso! Así el diedro tiene una medida bien definida:', mal: 'Compare las rectas rojas en dos puntos distintos del lomo.',
            alAcertar: function () { E.prueba(['En cada tapa, todas las rectas perpendiculares al lomo son paralelas entre sí.', 'Al cambiar <i>P</i>, el par de rectas se traslada paralelamente: forma el mismo ángulo. Ese es el <b>ángulo rectilíneo</b> del diedro.', 'Si mide 90°, los planos son perpendiculares.']); } });
        },
        function (E) { E.teorema('e8-4-2', 'Todos los ángulos rectilíneos de un ángulo diedro son congruentes; su medida común es la medida del diedro.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Tapas perpendiculares', txt: 'Abra el libro a 90°.', check: function (st) { return Math.abs(deg(st.ab) - 90) < .8; }, ok: 'Los planos de las tapas son perpendiculares.' },
          { t: 'Calcule', txt: 'Los planos de dos paredes forman un diedro de 120°. ¿Cuánto mide el diedro suplementario que forman con la otra cara de una de ellas?', pedir: 'ángulo =', unidad: '°', resp: 60, ok: '180° − 120°.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.5 · Los sólidos de Euler (poliedros)
     ===================================================================== */
  R['poliedros'] = function (raiz) {
    var W = 720, H = 440, C0 = [360, 230];
    var f = (1 + Math.sqrt(5)) / 2;
    function perm(v) { return v; }
    var SOL = {
      'tetraedro': { V: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], C: 4 },
      'cubo': { V: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], C: 6 },
      'octaedro': { V: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], C: 8 },
      'dodecaedro': { V: (function () { var v = [], i, j, k; for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) for (k = -1; k <= 1; k += 2) v.push([i, j, k]); [[0, 1 / f, f], [1 / f, f, 0], [f, 0, 1 / f]].forEach(function (b) { for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) { var p = b.slice(); var nz = p.map(function (x) { return x !== 0; }); var c = 0; p = p.map(function (x) { if (x === 0) return 0; c++; return x * (c === 1 ? i : j); }); v.push(p); } }); return v; })(), C: 12 },
      'icosaedro': { V: (function () { var v = []; [[0, 1, f], [1, f, 0], [f, 0, 1]].forEach(function (b) { for (var i = -1; i <= 1; i += 2) for (var j = -1; j <= 1; j += 2) { var c = 0; v.push(b.map(function (x) { if (x === 0) return 0; c++; return x * (c === 1 ? i : j); })); } }); return v; })(), C: 20 },
      'prisma hexagonal': { V: (function () { var v = []; for (var h = -1; h <= 1; h += 2) for (var i = 0; i < 6; i++) v.push([1.2 * Math.cos(i * PI / 3), 1.2 * Math.sin(i * PI / 3), h]); return v; })(), C: 8, A: [] },
      'pirámide cuadrada': { V: [[-1, -1, -.8], [1, -1, -.8], [1, 1, -.8], [-1, 1, -.8], [0, 0, 1.2]], C: 5 }
    };
    function aristas(nom) {
      var S = SOL[nom], V = S.V, A = [], i, j;
      if (nom === 'prisma hexagonal') { for (i = 0; i < 6; i++) { A.push([i, (i + 1) % 6]); A.push([6 + i, 6 + (i + 1) % 6]); A.push([i, 6 + i]); } return A; }
      if (nom === 'pirámide cuadrada') return [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]];
      var m = 1e9; for (i = 0; i < V.length; i++) for (j = i + 1; j < V.length; j++) m = Math.min(m, Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]));
      for (i = 0; i < V.length; i++) for (j = i + 1; j < V.length; j++) if (Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - m) < 1e-6) A.push([i, j]);
      return A;
    }
    function rot(p, a, b) { var x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a), z = p[2]; var y2 = y * Math.cos(b) - z * Math.sin(b), z2 = y * Math.sin(b) + z * Math.cos(b); return [x, y2, z2]; }
    function datos(st) { var S = SOL[st.s], A = aristas(st.s); return { V: S.V.length, A: A.length, C: S.C }; }
    crear(raiz, {
      id: '8-5', icono: '💎', titulo: 'Recorrido: los sólidos de cristal', sub: 'Descubra la fórmula de Euler · unos 8 minutos',
      tema: { osc: '#24160d', osc2: '#3d2717', lienzo: '#2a1b11', acento: '#9a4a1a', oro: '#e0a100' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { s: 'cubo', a: .6, b: 1.1 }; },
      manijas: function (st) { return [{ p: [C0[0] + 150 * Math.cos(st.a), C0[1] + 150 * Math.sin(st.a) * .3 + 170], col: '#ffd166', mover: function (q) { st.a = Math.atan2((q[1] - C0[1] - 170) / .3, q[0] - C0[0]); } }]; },
      dibujar: function (g, st) {
        var S = SOL[st.s], A = aristas(st.s), k = st.s === 'dodecaedro' || st.s === 'icosaedro' ? 85 : 110;
        var P = S.V.map(function (v) { var r = rot(v, st.a, st.b); return { p: [C0[0] + k * r[0], C0[1] - k * r[2]], z: r[1] }; });
        var luz = g.createRadialGradient(C0[0], C0[1], 20, C0[0], C0[1], 240); luz.addColorStop(0, 'rgba(255,220,160,.25)'); luz.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
        A.slice().sort(function (x, y) { return (P[y[0]].z + P[y[1]].z) - (P[x[0]].z + P[x[1]].z); }).forEach(function (e) { var zz = (P[e[0]].z + P[e[1]].z) / 2, atras = zz > 0; D.seg(g, P[e[0]].p, P[e[1]].p, atras ? 'rgba(160,220,255,.35)' : 'rgba(190,235,255,.95)', atras ? 1.6 : 3); });
        P.forEach(function (q) { g.save(); g.fillStyle = q.z > 0 ? 'rgba(255,209,102,.4)' : '#ffd166'; g.beginPath(); g.arc(q.p[0], q.p[1], 4.5, 0, 7); g.fill(); g.restore(); });
        g.save(); g.strokeStyle = 'rgba(255,209,102,.35)'; g.setLineDash([4, 6]); g.beginPath(); g.ellipse(C0[0], C0[1] + 170, 150, 45, 0, 0, 7); g.stroke(); g.restore();
        D.rotulo(g, 'gire con la manija', C0[0] + 200, C0[1] + 200, '#ffd166', 11, 700);
        var d = datos(st);
        D.burbuja(g, st.s, 120, 30, '#9a4a1a');
        if (st.etapa >= 1) D.burbuja(g, 'V = ' + d.V + '   A = ' + d.A + '   C = ' + d.C + '   V − A + C = ' + (d.V - d.A + d.C), 460, 30, '#1d3557');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Estos sólidos de cristal son <b>poliedros</b>: tienen vértices (V), aristas (A) y caras (C). Gírelos con la manija.</p>'); E.apuesta('En un cubo, ¿cuánto da V − A + C?', [['2', '2'], ['0', '0'], ['8', '8']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Elija distintos sólidos y cuente. <b>Anote tres.</b></p>'); var f2 = E.fila(); Object.keys(SOL).forEach(function (n) { E.boton(n, function () { st.s = n; E.dibujar(); }, 'chico', f2); }); E.anotar({ boton: '📌 Anotar', cols: ['sólido', 'V', 'A', 'C', 'V − A + C'], fila: function (st) { var d = datos(st); return [st.s, d.V, d.A, d.C, '<b>' + (d.V - d.A + d.C) + '</b>']; }, sep: function (st) { return [Object.keys(SOL).indexOf(st.s) * 5]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Por qué da siempre 2?', [['red', 'Al quitar una cara y aplanar el sólido, queda una red en el plano donde V − A + C = 1'], ['sim', 'Porque son simétricos'], ['caras', 'Porque las caras son iguales']], {
            correcta: 'red', ok: '¡Eso! Es el argumento de Cauchy, en tres pasos:', mal: 'El prisma y la pirámide no son regulares y también dan 2.',
            alAcertar: function () { E.prueba(['Quite una cara y estire el resto sobre el plano: queda una red de polígonos con los mismos V y A y una cara menos.', 'Triangule la red y quite triángulos del borde uno por uno: cada paso deja V − A + C igual.', 'Al final queda un solo triángulo: 3 − 3 + 1 = 1. Devolviendo la cara quitada: <b>V − A + C = 2</b>.']); } });
        },
        function (E) { E.teorema('e8-5-2', 'Fórmula de Euler: en todo poliedro convexo, V − A + C = 2.'); E.p('<p>Con ella se prueba que solo hay cinco sólidos platónicos (Teorema 8.5.4).</p>'); E.siguiente('A los retos →'); },
        function (E, st) { var f2 = E.fila(); Object.keys(SOL).forEach(function (n) { E.boton(n, function () { st.s = n; E.alMover(); E.dibujar(); }, 'chico', f2); }); E.retos([
          { t: 'Doce pentágonos', txt: 'Muestre el sólido de 12 caras pentagonales.', check: function (st) { return st.s === 'dodecaedro'; }, ok: '20 − 30 + 12 = 2.' },
          { t: 'Icosaedro', txt: 'Tiene 12 vértices y 20 caras. ¿Cuántas aristas?', pedir: 'A =', resp: 30, ok: '12 − A + 20 = 2.' },
          { t: 'Prisma', txt: 'Un prisma de base de 9 lados: ¿cuántas aristas tiene?', pedir: 'A =', resp: 27, ok: 'V = 18, C = 11: A = 18 + 11 − 2 = 27.' }]); }
      ]
    });
  };

  /* =====================================================================
     8.6 · El palo en la caja (diagonal del ortoedro)
     ===================================================================== */
  R['prismas-paralelepipedos-y-piramides'] = function (raiz) {
    var W = 720, H = 440;
    function diag(st) { return Math.sqrt(st.a * st.a + st.b * st.b + st.c * st.c); }
    crear(raiz, {
      id: '8-6', icono: '📦', titulo: 'Recorrido: el palo en la caja', sub: 'Descubra la diagonal del ortoedro · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 405 },
      estado: function () { return { a: 6, b: 5, c: 5 }; },
      dibujar: function (g, st) {
        var k = 30, pr = Pr([190, 405], k), a = st.a, b = st.b, c = st.c;
        var V = { O: [0, 0, 0], A: [a, 0, 0], B: [a, b, 0], C: [0, b, 0], O2: [0, 0, c], A2: [a, 0, c], B2: [a, b, c], C2: [0, b, c] };
        D.pol(g, ['O', 'A', 'B', 'C'].map(function (n) { return pr(V[n]); }), '#c9955e', { borde: '#6e4420', lw: 2, blur: 12 });
        D.pol(g, ['O', 'C', 'C2', 'O2'].map(function (n) { return pr(V[n]); }), '#b9844f', { borde: '#6e4420', lw: 2, sombra: false });
        D.pol(g, ['C', 'B', 'B2', 'C2'].map(function (n) { return pr(V[n]); }), '#a8743f', { borde: '#6e4420', lw: 2, sombra: false });
        D.seg(g, pr(V.O), pr(V.B), '#2e86ab', 2.5, [6, 5]);
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#8a3f1d'; g.lineWidth = 7; g.beginPath(); g.moveTo(pr(V.O)[0], pr(V.O)[1]); g.lineTo(pr(V.B2)[0], pr(V.B2)[1]); g.stroke(); g.strokeStyle = '#d98e3a'; g.lineWidth = 3; g.stroke(); g.restore();
        if (st.prueba >= 1) D.burbuja(g, 'diagonal de la base² = a² + b²', 520, 110, '#2e86ab');
        if (st.prueba >= 2) D.burbuja(g, 'diagonal² = (a² + b²) + c²', 520, 140, '#8a3f1d');
        g.save(); g.globalAlpha = .55; D.camino(g, ['O', 'A', 'A2', 'O2'].map(function (n) { return pr(V[n]); })); g.fillStyle = '#e2b47c'; g.fill(); D.camino(g, ['A', 'B', 'B2', 'A2'].map(function (n) { return pr(V[n]); })); g.fillStyle = '#d6a36b'; g.fill(); D.camino(g, ['O2', 'A2', 'B2', 'C2'].map(function (n) { return pr(V[n]); })); g.fillStyle = '#efc995'; g.fill(); g.restore();
        ['O2', 'A2', 'B2', 'C2', 'A', 'B'].forEach(function (n, i) { }); [['O2', 'A2'], ['A2', 'B2'], ['B2', 'C2'], ['C2', 'O2'], ['A', 'A2'], ['B', 'B2']].forEach(function (e) { D.seg(g, pr(V[e[0]]), pr(V[e[1]]), '#6e4420', 2); });
        D.rotulo(g, 'a = ' + a + ' dm', (pr(V.O)[0] + pr(V.A)[0]) / 2, pr(V.O)[1] + 18, '#3a2a14', 13, 800); D.rotulo(g, 'c = ' + c + ' dm', pr(V.A)[0] + 40, (pr(V.A)[1] + pr(V.A2)[1]) / 2, '#3a2a14', 13, 800); D.rotulo(g, 'b = ' + b + ' dm', (pr(V.A)[0] + pr(V.B)[0]) / 2 + 30, (pr(V.A)[1] + pr(V.B)[1]) / 2 + 6, '#3a2a14', 13, 800);
        if (st.etapa >= 1) D.burbuja(g, 'palo más largo que cabe: ' + fmt(diag(st), 2) + ' dm', 520, 40, '#8a3f1d');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">El palo más largo que cabe en una caja va de una esquina de abajo a la esquina opuesta de arriba: es la <b>diagonal</b> de la caja.</p>'); E.apuesta('¿Cabe un palo de 1 m (10 dm) en una caja de 6 × 5 × 5 dm?', [['no', 'No'], ['si', 'Sí'], ['justo', 'Justo justo']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie las medidas de la caja. <b>Anote tres cajas.</b></p>'); var f = E.fila(); ['a', 'b', 'c'].forEach(function (k) { E.boton(k + ' −', function () { st[k] = Math.max(1, st[k] - 1); E.dibujar(); }, 'chico', f); E.boton(k + ' +', function () { st[k] = Math.min(k === 'c' ? 9 : 12, st[k] + 1); E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['a', 'b', 'c', 'diagonal', '√(a² + b² + c²)'], fila: function (st) { return [st.a, st.b, st.c, fmt(diag(st), 2), '<b>' + fmt(diag(st), 2) + '</b>']; }, sep: function (st) { return [st.a, st.b, st.c]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('¿Cómo se calcula la diagonal?', [['pit2', 'Con Pitágoras dos veces: primero en la base, luego en el triángulo vertical'], ['suma', 'Sumando a + b + c'], ['prod', 'Multiplicando a · b · c']], {
            correcta: 'pit2', ok: '¡Eso!', mal: 'Pruebe con la caja 3 × 4 × 12: la diagonal es 13.',
            alAcertar: function () { E.prueba(['La diagonal de la base (azul) es la hipotenusa de un triángulo de catetos <i>a</i> y <i>b</i>: mide √(<i>a</i>² + <i>b</i>²).', 'La diagonal de la caja es la hipotenusa del triángulo vertical con catetos esa diagonal y <i>c</i>.', 'Así: <b><i>d</i> = √(<i>a</i>² + <i>b</i>² + <i>c</i>²)</b>.']); } });
        },
        function (E) { E.teorema('e8-6-4', 'Las cuatro diagonales de un ortoedro de aristas <i>a</i>, <i>b</i>, <i>c</i> son congruentes y miden √(<i>a</i>² + <i>b</i>² + <i>c</i>²).'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); ['a', 'b', 'c'].forEach(function (k) { E.boton(k + ' −', function () { st[k] = Math.max(1, st[k] - 1); E.alMover(); E.dibujar(); }, 'chico', f); E.boton(k + ' +', function () { st[k] = Math.min(k === 'c' ? 12 : 12, st[k] + 1); E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Diagonal 13', txt: 'Arme una caja de medidas enteras con diagonal exacta de 13.', check: function (st) { return Math.abs(diag(st) - 13) < 1e-9; }, ok: 'Por ejemplo 3 × 4 × 12.' },
          { t: 'Cubo', txt: 'Un cubo de arista 1. ¿Su diagonal? (dos decimales)', pedir: 'd =', resp: 1.73, tol: .01, ok: '√3 ≈ 1,73.' }]); }
      ]
    });
  };

  /* =====================================================================
     9.1 · El ascensor (recta orientada, Chasles)
     ===================================================================== */
  R['la-recta-orientada'] = function (raiz) {
    var W = 720, H = 460, X = 300, Y0 = 330, K = 26;
    function y(p) { return Y0 - p * K; }
    crear(raiz, {
      id: '9-1', icono: '🛗', titulo: 'Recorrido: el ascensor', sub: 'Descubra las medidas con signo y la relación de Chasles · unos 6 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#e5e7eb', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: Y0 + 13 },
      estado: function () { return { a: 2, b: 7, c: -1 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [['a', '#2e86ab', -60], ['b', '#d1495b', 0], ['c', '#2a9d5c', 60]].map(function (k) { return { p: [X + 120 + k[2], y(st[k[0]])], col: k[1], mover: function (q) { st[k[0]] = clamp(Math.round((Y0 - q[1]) / K), -4, 11); } }; }); },
      dibujar: function (g, st) {
        g.fillStyle = '#d6d3cb'; g.fillRect(X - 60, y(11.5), 120, y(-4.5) - y(11.5)); g.fillStyle = '#8b8577'; g.fillRect(X - 6, y(11.5), 12, y(-4.5) - y(11.5));
        for (var p = -4; p <= 11; p++) { D.seg(g, [X - 80, y(p) + 13], [X + 80, y(p) + 13], 'rgba(60,50,40,.35)', 1.2); D.rotulo(g, p === 0 ? 'piso 0 (lobby)' : (p < 0 ? 'sótano ' + p : 'piso ' + p), X - 130, y(p), '#3a2a14', 11, 600); }
        var cab = y(st.c); g.save(); g.fillStyle = '#9ca3af'; g.fillRect(X - 26, cab - 12, 52, 24); g.fillStyle = '#e5e7eb'; g.fillRect(X - 20, cab - 8, 18, 16); g.fillRect(X + 2, cab - 8, 18, 16); g.restore();
        var xa = X + 60, xb = X + 120, xc = X + 180;
        [['A', st.a, '#2e86ab', xa], ['B', st.b, '#d1495b', xb], ['C', st.c, '#2a9d5c', xc]].forEach(function (v) { D.punto(g, [v[3], y(v[1])], v[2], 6); D.etq(g, v[0], v[3] + 18, y(v[1]), v[2], 20); });
        if (st.b !== st.a) D.flecha(g, [xa + 10, y(st.a)], [xb - 6, y(st.b)], '#7a5cc2', 3);
        if (st.c !== st.b) D.flecha(g, [xb + 10, y(st.b)], [xc - 6, y(st.c)], '#7a5cc2', 3);
        if (st.c !== st.a) D.flecha(g, [xa, y(st.a)], [xc + 30, y(st.c)], 'rgba(224,161,0,.9)', 2.5);
        if (st.etapa >= 1) { D.burbuja(g, 'AB = ' + (st.b - st.a), 600, 60, '#7a5cc2'); D.burbuja(g, 'BC = ' + (st.c - st.b), 600, 92, '#7a5cc2'); D.burbuja(g, 'AC = ' + (st.c - st.a), 600, 124, '#c47800'); D.burbuja(g, 'AB + BC = ' + (st.c - st.a), 600, 156, '#1f2937'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un ascensor, subir cuenta positivo y bajar cuenta negativo. La <b>medida algebraica</b> de <i>A</i> a <i>B</i> es <i>b</i> − <i>a</i>: tiene tamaño y signo.</p>'); E.apuesta('El ascensor va del piso 2 al 7 y después al sótano −1. ¿Cuál fue su desplazamiento total?', [['m3', '−3 pisos'], ['13', '13 pisos'], ['5', '5 pisos']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva los puntos <i>A</i>, <i>B</i> y <i>C</i> (salida, parada y llegada). <b>Anote tres viajes</b>, alguno que baje.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['AB', 'BC', 'AB + BC', 'AC'], fila: function (st) { return [st.b - st.a, st.c - st.b, '<b>' + (st.c - st.a) + '</b>', '<b>' + (st.c - st.a) + '</b>']; }, sep: function (st) { return [st.a, st.b, st.c]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('Siempre AB + BC = AC, aunque B no esté entre A y C. ¿Por qué?', [['resta', 'Porque (b − a) + (c − b) = c − a'], ['entre', 'Porque B siempre está entre A y C'], ['dist', 'Porque son distancias']], {
            correcta: 'resta', ok: '¡Eso! Una cuenta de una línea:', mal: 'Con distancias (sin signo) no siempre funciona.',
            alAcertar: function () { E.prueba(['Con medidas algebraicas: <i>AB</i> + <i>BC</i> = (<i>b</i> − <i>a</i>) + (<i>c</i> − <i>b</i>) = <i>c</i> − <i>a</i> = <i>AC</i>. Es la <b>relación de Chasles</b>.', 'El signo hace el trabajo: si <i>B</i> queda fuera, uno de los tramos es negativo y descuenta.', 'Consecuencia: el punto medio de <i>AB</i> tiene abscisa (<i>a</i> + <i>b</i>) ÷ 2.']); } });
        },
        function (E) { E.teorema('e9-1-3', 'Para tres puntos cualesquiera de una recta orientada, <i>AB</i> + <i>BC</i> = <i>AC</i> (Chasles); y el punto medio de <i>AB</i> tiene abscisa (<i>a</i> + <i>b</i>) ÷ 2.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Ida y vuelta', txt: 'Haga un viaje en el que AB + BC = 0.', check: function (st) { return st.c === st.a && st.b !== st.a; }, ok: 'Volvió al mismo piso: C = A.' },
          { t: 'Punto medio', txt: '¿Qué piso está a mitad de camino entre el sótano −3 y el piso 7?', pedir: 'piso =', resp: 2, ok: '(−3 + 7) ÷ 2 = 2.' },
          { t: 'Con signo', txt: 'A tiene abscisa −2 y B tiene abscisa 5. ¿Cuánto vale BA?', pedir: 'BA =', resp: -7, ok: 'a − b = −2 − 5 = −7.' }]); }
      ]
    });
  };

  /* =====================================================================
     9.2 · El mapa del tesoro (coordenadas, diagonal y contradiagonal)
     ===================================================================== */
  R['coordenadas-en-el-plano'] = function (raiz) {
    var W = 720, H = 460, O = [360, 230], K = 36;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K), Math.round((O[1] - q[1]) / K)]; }
    crear(raiz, {
      id: '9-2', icono: '🗺️', titulo: 'Recorrido: el mapa del tesoro', sub: 'Descubra las coordenadas y sus simetrías · unos 6 minutos',
      tema: { osc: '#3a2a08', osc2: '#5c4410', lienzo: '#f3e2b8', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { P: [2, 5] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.P), col: '#d1495b', mover: function (q) { var c = co(q); st.P = [clamp(c[0], -8, 8), clamp(c[1], -5, 5)]; } }]; },
      dibujar: function (g, st) {
        g.save(); g.fillStyle = 'rgba(120,180,200,.35)'; g.beginPath(); g.ellipse(O[0] + 40, O[1] + 10, 330, 200, -.1, 0, 7); g.fill(); g.fillStyle = '#e8d29a'; g.beginPath(); g.ellipse(O[0], O[1], 280, 170, .1, 0, 7); g.fill(); g.fillStyle = 'rgba(110,160,80,.5)'; g.beginPath(); g.ellipse(O[0] - 40, O[1] - 20, 180, 100, .3, 0, 7); g.fill(); g.restore();
        D.flecha(g, [O[0] - 320, O[1]], [O[0] + 330, O[1]], '#6b4a2b', 1.6); D.flecha(g, [O[0], O[1] + 210], [O[0], O[1] - 215], '#6b4a2b', 1.6);
        for (var i = -8; i <= 8; i++) if (i) { D.seg(g, [px([i, 0])[0], O[1] - 4], [px([i, 0])[0], O[1] + 4], '#6b4a2b', 1.4); D.rotulo(g, String(i), px([i, 0])[0], O[1] + 16, '#6b4a2b', 10, 600); }
        for (i = -5; i <= 5; i++) if (i) { D.seg(g, [O[0] - 4, px([0, i])[1]], [O[0] + 4, px([0, i])[1]], '#6b4a2b', 1.4); D.rotulo(g, String(i), O[0] - 14, px([0, i])[1], '#6b4a2b', 10, 600); }
        D.seg(g, px([-6, -6]), px([6, 6]), 'rgba(46,134,171,.7)', 2, [8, 6]); D.seg(g, px([-6, 6]), px([6, -6]), 'rgba(42,157,92,.7)', 2, [8, 6]);
        D.rotulo(g, 'diagonal y = x', px([5.6, 5.6])[0] + 46, px([5.6, 5.6])[1] + 10, '#1d5f94', 11, 800, 'rgba(255,255,255,.8)'); D.rotulo(g, 'contradiagonal y = −x', px([5.6, -5.6])[0] + 70, px([5.6, -5.6])[1] - 6, '#1e6b3c', 11, 800, 'rgba(255,255,255,.8)');
        var P = st.P, Q = [P[1], P[0]], S = [-P[1], -P[0]];
        if (st.etapa >= 1) { D.seg(g, px(P), px(Q), 'rgba(46,134,171,.6)', 1.5, [4, 4]); D.seg(g, px(P), px(S), 'rgba(42,157,92,.6)', 1.5, [4, 4]); D.punto(g, px(Q), '#2e86ab', 6); D.punto(g, px(S), '#2a9d5c', 6); D.etq(g, "P′", px(Q)[0] + 18, px(Q)[1] - 10, '#1d5f94', 18); D.etq(g, "P″", px(S)[0] + 18, px(S)[1] - 10, '#1e6b3c', 18); }
        g.save(); g.strokeStyle = '#d1495b'; g.lineWidth = 4; var c = px(P); g.beginPath(); g.moveTo(c[0] - 9, c[1] - 9); g.lineTo(c[0] + 9, c[1] + 9); g.moveTo(c[0] + 9, c[1] - 9); g.lineTo(c[0] - 9, c[1] + 9); g.stroke(); g.restore();
        D.etq(g, 'P', c[0] + 18, c[1] - 12, '#8a1c26', 20);
        D.burbuja(g, 'tesoro P = (' + P[0] + ', ' + P[1] + ')', 120, 28, '#d1495b');
        if (st.etapa >= 1) { D.burbuja(g, "P′ = (" + Q[0] + ', ' + Q[1] + ')', 300, 28, '#2e86ab'); D.burbuja(g, "P″ = (" + S[0] + ', ' + S[1] + ')', 460, 28, '#2a9d5c'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En el mapa del tesoro, cada punto se ubica con un par (<i>x</i>, <i>y</i>): pasos al este y pasos al norte desde la palmera del centro.</p>'); E.apuesta('Si en las instrucciones se intercambian por error las coordenadas, (2, 5) pasa a ser (5, 2). ¿Dónde queda ese punto respecto al tesoro?', [['diag', 'Reflejado en la recta y = x'], ['orig', 'Reflejado en el origen'], ['eje', 'Reflejado en el eje x']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el tesoro <i>P</i>. <i>P</i>′ intercambia las coordenadas; <i>P</i>″ además les cambia el signo. <b>Anote tres puntos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['P', "P′ = (y, x)", "P″ = (−y, −x)"], fila: function (st) { var P = st.P; return ['(' + P[0] + ', ' + P[1] + ')', '(' + P[1] + ', ' + P[0] + ')', '(' + (-P[1]) + ', ' + (-P[0]) + ')']; }, sep: function (st) { return st.P; }, minSep: 1 }); },
        function (E) {
          E.pregunta('¿Por qué P′ = (y, x) es el reflejo de P en la diagonal?', [['med', 'Porque la diagonal es la mediatriz del segmento PP′'], ['ver', 'Porque se ve en el dibujo'], ['eje', 'Porque está en el eje']], {
            correcta: 'med', ok: '¡Eso!', mal: 'Recuerde la mediatriz como lugar geométrico (3.8).',
            alAcertar: function () { E.prueba(['El punto medio de <i>PP</i>′ es ((<i>x</i> + <i>y</i>)/2, (<i>x</i> + <i>y</i>)/2): está sobre <i>y</i> = <i>x</i>.', 'El segmento <i>PP</i>′ tiene la dirección (<i>y</i> − <i>x</i>, <i>x</i> − <i>y</i>), perpendicular a la diagonal.', 'Así la diagonal es la mediatriz de <i>PP</i>′: <i>P</i>′ es el reflejo de <i>P</i>. Con (−<i>y</i>, −<i>x</i>) pasa lo mismo en la contradiagonal.']); } });
        },
        function (E) { E.teorema('e9-2-3', 'El simétrico de (<i>x</i>, <i>y</i>) respecto a la diagonal <i>y</i> = <i>x</i> es (<i>y</i>, <i>x</i>); respecto a la contradiagonal <i>y</i> = −<i>x</i> es (−<i>y</i>, −<i>x</i>).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Sin moverse', txt: 'Ubique el tesoro en un punto (distinto del origen) que no cambia al intercambiar coordenadas.', check: function (st) { return st.P[0] === st.P[1] && st.P[0] !== 0; }, ok: 'Los puntos de la diagonal son fijos.' },
          { t: 'Contradiagonal', txt: 'Ubíquelo donde P″ = P (fuera del origen).', check: function (st) { return st.P[0] === -st.P[1] && st.P[0] !== 0; }, ok: 'Está sobre la contradiagonal.' },
          { t: 'Calcule', txt: '¿Primera coordenada del reflejo de (3, −2) en la diagonal?', pedir: 'x =', resp: -2, ok: '(3, −2) → (−2, 3).' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
