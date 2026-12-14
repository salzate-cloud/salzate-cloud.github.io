/* Geometría Básica — recorridos de 2.3, 2.4, 3.3, 3.4, 3.7, 3.8, 4.1 y 4.3 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  function n2(a) { a = a % (2 * PI); return a < 0 ? a + 2 * PI : a; }
  function dirp(c, t, r) { return [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)]; }   // ángulo matemático (y hacia arriba)
  function varilla(g, a, b, col, w) { w = w || 8; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = w + 4; g.beginPath(); g.moveTo(a[0] + 4, a[1] + 5); g.lineTo(b[0] + 4, b[1] + 5); g.stroke(); g.strokeStyle = mezcla(col, '#000000', .35); g.lineWidth = w + 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(); g.restore(); }
  function arcoM(g, c, r, t0, t1, col, txt, o) { o = o || {}; var sw = n2(t1 - t0); g.save(); g.beginPath(); g.moveTo(c[0], c[1]); g.arc(c[0], c[1], r, -t0, -t0 - sw, true); g.closePath(); g.fillStyle = rgba(col, o.alfa || .3); g.fill(); g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath(); g.arc(c[0], c[1], r, -t0, -t0 - sw, true); g.stroke(); g.restore(); if (txt) { var m = t0 + sw / 2, rr = r + (o.sep || 16); if (o.burbuja) D.burbuja(g, txt, c[0] + rr * Math.cos(m), c[1] - rr * Math.sin(m), col, '#fff'); else D.etq(g, txt, c[0] + rr * Math.cos(m), c[1] - rr * Math.sin(m), col, o.tam || 18, o.halo); } }

  /* =====================================================================
     2.3 · Las tijeras (pares de ángulos, opuestos por el vértice)
     ===================================================================== */
  R['angulos'] = function (raiz) {
    var W = 720, H = 440, O = [360, 225], RL = 190;
    function abre(st) { return deg(n2(st.t2 - st.t1)); }
    function pieza(g, t, colMango, encima) {
      var tip = dirp(O, t, RL), base = dirp(O, t + PI, 40), mango = dirp(O, t + PI, 120);
      var n = [-Math.sin(t), -Math.cos(t)];
      g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 7;
      var hoja = [G.a(O, G.k(n, 9)), tip, G.a(O, G.k(n, -7)), G.a(base, G.k(n, -6)), G.a(base, G.k(n, 6))];
      var gr = g.createLinearGradient(O[0], O[1], tip[0], tip[1]); gr.addColorStop(0, '#9aa3ad'); gr.addColorStop(.5, '#eef1f4'); gr.addColorStop(1, '#b7bec6');
      D.camino(g, hoja); g.fillStyle = gr; g.fill(); g.restore(); D.camino(g, hoja); g.strokeStyle = '#6b737c'; g.lineWidth = 1.2; g.stroke();
      g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 7;
      g.strokeStyle = colMango; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(G.l(base, mango, .45)[0], G.l(base, mango, .45)[1]); g.stroke();
      g.beginPath(); g.ellipse(mango[0], mango[1], 34, 22, -t, 0, 7); g.lineWidth = 10; g.stroke(); g.restore();
    }
    crear(raiz, {
      id: '2-3', icono: '✂️', titulo: 'Recorrido: las tijeras', sub: 'Descubra los ángulos opuestos por el vértice · unos 6 minutos',
      tema: { osc: '#12304a', osc2: '#1d4a6e', lienzo: '#f3e8d0', acento: '#1f5f8b', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { t1: rad(20), t2: rad(75) }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: dirp(O, st.t2, RL), col: '#d1495b', mover: function (q) { var t = Math.atan2(O[1] - q[1], q[0] - O[0]); var d = deg(n2(t - st.t1)); if (d > 8 && d < 172) st.t2 = t; } },
          { p: dirp(O, st.t1, RL), col: '#2e86ab', mover: function (q) { var t = Math.atan2(O[1] - q[1], q[0] - O[0]); var d = deg(n2(st.t2 - t)); if (d > 8 && d < 172) st.t1 = t; } }];
      },
      dibujar: function (g, st) {
        var a = abre(st), t1 = st.t1, t2 = st.t2;
        [t1, t2, t1 + PI, t2 + PI].forEach(function (t) { D.seg(g, O, dirp(O, t, 215), 'rgba(80,60,30,.35)', 1.3, [5, 5]); });
        arcoM(g, O, 70, t1, t2, '#d1495b', st.etapa ? fmt(a, 1) + '°' : 'α', { burbuja: !!st.etapa, sep: 22 });
        arcoM(g, O, 70, t1 + PI, t2 + PI, '#d1495b', st.etapa ? fmt(a, 1) + '°' : 'α′', { burbuja: !!st.etapa, sep: 22, alfa: st.prueba >= 3 ? .55 : .3 });
        arcoM(g, O, 50, t2, t1 + PI, '#2e86ab', st.etapa ? fmt(180 - a, 1) + '°' : 'β', { burbuja: !!st.etapa, sep: 20, alfa: st.prueba >= 1 ? .5 : .25 });
        if (st.prueba >= 2) arcoM(g, O, 50, t2 + PI, t1, '#2e86ab', fmt(180 - a, 1) + '°', { burbuja: true, sep: 20, alfa: .25 });
        pieza(g, t1, '#2e86ab'); pieza(g, t2, '#d1495b');
        g.save(); g.fillStyle = '#4b5563'; g.beginPath(); g.arc(O[0], O[1], 9, 0, 7); g.fill(); g.fillStyle = '#d1d5db'; g.beginPath(); g.arc(O[0] - 2, O[1] - 2, 3, 0, 7); g.fill(); g.restore();
        if (st.prueba >= 1) D.burbuja(g, 'α + β = 180°', 120, 30, '#1f5f8b');
        if (st.prueba >= 2) D.burbuja(g, 'α′ + β = 180°', 300, 30, '#1f5f8b');
        if (st.prueba >= 3) D.burbuja(g, 'α = α′', 450, 30, '#d1495b');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Unas tijeras son dos rectas que se cruzan en el tornillo. Las hojas forman un ángulo α; los mangos, otro ángulo α′, al otro lado del tornillo.</p>'); E.apuesta('Al abrir las tijeras, ¿cómo se comparan el ángulo de las hojas y el de los mangos?', [['igual', 'Son iguales siempre'], ['180', 'Suman 180°'], ['mayor', 'El de los mangos es mayor']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Abra y cierre las tijeras moviendo la punta de cada hoja. <b>Anote tres aberturas.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['hojas α', 'mangos α′', 'β (al lado)', 'α + β'], fila: function (st) { var a = abre(st); return [fmt(a, 1) + '°', fmt(a, 1) + '°', fmt(180 - a, 1) + '°', '<b>180°</b>']; }, sep: function (st) { return [abre(st)]; }, minSep: 8 }); },
        function (E) {
          E.pregunta('α y α′ son <b>opuestos por el vértice</b>. ¿Por qué son iguales?', [['beta', 'Porque los dos completan 180° con el mismo ángulo β'], ['sim', 'Porque las tijeras son simétricas'], ['mide', 'Porque así se miden']], {
            correcta: 'beta', ok: '¡Eso! Una cuenta de dos renglones:', mal: 'Unas tijeras torcidas también cumplen lo mismo. Busque un argumento que use β.',
            alAcertar: function () { E.prueba(['α y β forman un <b>par lineal</b> (juntos, una línea recta): α + β = 180°.', 'α′ y β también forman un par lineal: α′ + β = 180°.', 'Restando, <b>α = α′</b>: los ángulos opuestos por el vértice son congruentes.']); } });
        },
        function (E) { E.teorema('e2-3-5', 'Dos ángulos que forman un par lineal son suplementarios (suman 180°), y dos ángulos opuestos por el vértice son congruentes.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Cuatro rectos', txt: 'Abra las tijeras de modo que los cuatro ángulos sean iguales.', check: function (st) { return Math.abs(abre(st) - 90) < .8; }, ok: 'Cada uno mide 90°: las rectas son <b>perpendiculares</b>.' },
          { t: 'El doble', txt: 'Logre que α sea el doble de β.', check: function (st) { var a = abre(st); return Math.abs(a - 2 * (180 - a)) < 1.5; }, ok: 'α = 120° y β = 60°.' },
          { t: 'Calcule', txt: 'Dos rectas se cortan y uno de los ángulos mide 47°. ¿Cuánto mide el ángulo adyacente a él?', pedir: 'ángulo =', unidad: '°', resp: 133, ok: '180° − 47° = 133°.' }]); }
      ]
    });
  };

  /* =====================================================================
     2.4 · Doblar el papel (bisectriz)
     ===================================================================== */
  R['perpendicularidad-y-bisectriz'] = function (raiz) {
    var W = 720, H = 430, O = [300, 330], RL = 260;
    function refl(t, f) { return 2 * f - t; }
    function errB(st) { return Math.abs(deg(st.f - (st.r1 + st.r2) / 2)); }
    crear(raiz, {
      id: '2-4', icono: '📄', titulo: 'Recorrido: doblar el papel', sub: 'Descubra la bisectriz doblando una hoja · unos 6 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { r1: 0, r2: rad(110), f: rad(30), abierto180: false }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: dirp(O, st.f, 200), col: '#d1495b', mover: function (q) { var t = Math.atan2(O[1] - q[1], q[0] - O[0]); if (t > rad(2) && t < st.r2 - rad(2)) st.f = t; } }];
        if (st.etapa !== 0 && !st.abierto180) m.push({ p: dirp(O, st.r2, RL - 20), col: '#2e86ab', mover: function (q) { var t = Math.atan2(O[1] - q[1], q[0] - O[0]); if (t > rad(25) && t < rad(175)) { st.r2 = t; if (st.f > t - rad(2)) st.f = t / 2; } } });
        return m;
      },
      dibujar: function (g, st) {
        var ok = errB(st) < .8, f = st.f;
        var A = dirp(O, st.r1, RL), B = dirp(O, st.r2, RL), F1 = dirp(O, f, 320), F0 = dirp(O, f + PI, 60);
        // la solapa: la región entre r1 y el pliegue, reflejada
        var t = refl(st.r1, f), Ar = dirp(O, t, RL);
        g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 6;
        D.camino(g, [O, dirp(O, f, 260), Ar]); g.fillStyle = 'rgba(255,253,245,.95)'; g.fill(); g.restore();
        D.seg(g, O, Ar, ok ? '#2a9d5c' : '#c0392b', 3.5, [9, 6]);
        D.seg(g, F0, F1, '#8a6a12', 2, [3, 6]);
        D.seg(g, O, A, '#c0392b', 4); D.seg(g, O, B, '#2e86ab', 4);
        if (ok) { g.save(); g.shadowColor = '#2a9d5c'; g.shadowBlur = 14; D.seg(g, O, B, '#2a9d5c', 4); g.restore(); }
        arcoM(g, O, 70, st.r1, f, '#c0392b', st.etapa ? fmt(deg(f - st.r1), 1) + '°' : '', { burbuja: true, sep: 26, alfa: .2 });
        arcoM(g, O, 90, f, st.r2, '#2e86ab', st.etapa ? fmt(deg(st.r2 - f), 1) + '°' : '', { burbuja: true, sep: 26, alfa: .15 });
        D.punto(g, O, '#333', 5); D.etq(g, 'O', O[0] - 16, O[1] + 16, '#333', 20);
        D.etq(g, 'lado 1', A[0] - 30, A[1] + 22, '#c0392b', 16); D.etq(g, 'lado 2', B[0] + 4, B[1] - 16, '#2e86ab', 16);
        D.rotulo(g, 'pliegue', F1[0] - 10, F1[1] - 14, '#8a6a12', 12, 700, 'rgba(255,255,255,.8)');
        if (ok && st.etapa !== 2) D.burbuja(g, '¡El lado 1 cae justo sobre el lado 2!', W / 2 + 60, 30, '#2a9d5c');
        if (st.prueba >= 2) D.burbuja(g, 'el pliegue es la bisectriz', W / 2 + 60, 62, '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En una hoja hay un ángulo dibujado. Se dobla la hoja por una línea que pasa por el vértice <i>O</i>: el lado 1 (rojo) cae donde indica la línea punteada.</p>'); E.apuesta('¿De cuántas maneras se puede doblar para que el lado 1 caiga exactamente sobre el lado 2?', [['una', 'De una sola manera'], ['dos', 'De dos maneras'], ['inf', 'De infinitas maneras']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el pliegue (manija roja) hasta que el lado 1 caiga sobre el lado 2. Cambie también el ángulo (manija azul). <b>Anote tres ángulos distintos.</b></p>'); E.anotar({ boton: '📌 Anotar', valido: function (st) { return errB(st) < .8 ? null : 'Primero haga que el lado 1 caiga sobre el lado 2.'; }, cols: ['ángulo AOB', 'lado 1 – pliegue', 'pliegue – lado 2'], fila: function (st) { return [fmt(deg(st.r2 - st.r1), 1) + '°', fmt(deg(st.f - st.r1), 1) + '°', fmt(deg(st.r2 - st.f), 1) + '°']; }, sep: function (st) { return [deg(st.r2)]; }, minSep: 8 }); },
        function (E) {
          E.pregunta('Cuando los lados coinciden, ¿qué hace el pliegue con el ángulo?', [['mitad', 'Lo divide en dos ángulos iguales'], ['recto', 'Forma un ángulo recto con cada lado'], ['nada', 'Nada en especial']], {
            correcta: 'mitad', ok: '¡Eso! El pliegue es la <b>bisectriz</b>.', mal: 'Mire las dos burbujas cuando los lados coinciden.',
            alAcertar: function () { E.prueba(['Al doblar, el ángulo entre el lado 1 y el pliegue se copia del otro lado, sin cambiar de medida.', 'Si el lado 1 cae sobre el lado 2, los dos ángulos a cada lado del pliegue son iguales: el pliegue es la bisectriz.', 'Solo hay un rayo que parte el ángulo en dos mitades iguales (postulado del transportador): la bisectriz existe y es <b>única</b>.']); } });
        },
        function (E) { E.teorema('e2-4-5', 'Todo ángulo tiene una única bisectriz: un rayo desde el vértice que lo divide en dos ángulos congruentes.'); E.p('<p>Un caso especial: si el ángulo es llano (180°), la bisectriz es perpendicular a la recta.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'La mitad de un recto', txt: 'Abra el ángulo a 90° y dóblelo por la bisectriz.', check: function (st) { return Math.abs(deg(st.r2) - 90) < .8 && errB(st) < .8; }, ok: 'El pliegue forma 45° con cada lado.' },
          { t: 'Una perpendicular', txt: 'Abra el ángulo del todo (180°) y busque su bisectriz.', accion: 'Abrir el ángulo a 180°', al: function (st) { st.r2 = PI; st.abierto180 = true; st.f = rad(40); }, listo: function (st) { return st.abierto180; }, check: function (st) { return errB(st) < .8; }, ok: 'La bisectriz de un ángulo llano es la <b>perpendicular</b> por O: forma cuatro ángulos rectos.' },
          { t: 'Calcule', txt: 'Un ángulo mide 128°. ¿Cuánto mide cada ángulo que forma con sus lados la bisectriz?', pedir: 'mitad =', unidad: '°', resp: 64, ok: '128° ÷ 2 = 64°.' }]); }
      ]
    });
  };

  /* =====================================================================
     3.3 · El alero del techo (ángulo exterior)
     ===================================================================== */
  R['el-teorema-del-angulo-exterior'] = function (raiz) {
    var W = 720, H = 450, Y = 380;
    function A_(st) { return [st.ax, Y]; } function B_(st) { return st.B; } function C_(st) { return [st.cx, Y]; }
    function angs(st) { var A = [st.ax, Y], B = st.B, C = [st.cx, Y]; return { a: G.ang(A, B, C), b: G.ang(B, A, C), c: G.ang(C, A, B) }; }
    crear(raiz, {
      id: '3-3', icono: '🏠', titulo: 'Recorrido: el alero del techo', sub: 'Descubra el teorema del ángulo exterior · unos 8 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: Y + 26 },
      estado: function () { return { ax: 120, cx: 470, B: [250, 140] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: st.B, col: '#2e86ab', mover: function (q) { st.B = [clamp(q[0], st.ax + 10, st.cx - 10), clamp(q[1], 60, Y - 80)]; } },
          { p: [st.ax, Y], col: '#2e86ab', mover: function (q) { st.ax = clamp(q[0], 40, Math.min(st.B[0] - 10, st.cx - 150)); } }];
      },
      dibujar: function (g, st) {
        var A = [st.ax, Y], B = st.B, C = [st.cx, Y], Dp = [690, Y], an = angs(st), ext = 180 - an.c;
        D.pol(g, [A, B, C], '#f1d9b5', { borde: false, blur: 6 });
        if (st.prueba >= 1) {
          var M = G.m(B, C), Ee = G.a(M, G.s(M, A));
          D.seg(g, A, Ee, '#6b4a2b', 2, [6, 5]); D.punto(g, M, '#6b4a2b', 5); D.punto(g, Ee, '#6b4a2b', 5); D.etq(g, 'M', M[0] + 16, M[1] - 8, '#3a2a14', 19); D.etq(g, 'E', Ee[0] + 14, Ee[1] - 10, '#3a2a14', 19);
          if (st.prueba >= 2) { D.tinte(g, [A, B, M], 'rgba(46,134,171,.3)'); D.tinte(g, [Ee, C, M], 'rgba(46,134,171,.3)'); D.seg(g, C, Ee, '#2e86ab', 3); D.ang(g, C, M, Ee, 40, '#2e86ab', { alfa: .5 }); D.ang(g, B, A, C, 40, '#2e86ab', { alfa: .5 }); }
        }
        varilla(g, A, C, '#c4844a', 14); varilla(g, C, Dp, '#a8703a', 14); varilla(g, A, B, '#b9783d', 14); varilla(g, B, C, '#b9783d', 14);
        D.ang(g, A, C, B, 36, '#5a7d2e', { txt: st.etapa ? fmt(an.a, 1) + '°' : '∡A', burbuja: !!st.etapa, sep: 30 });
        D.ang(g, B, A, C, 36, '#2e86ab', { txt: st.etapa ? fmt(an.b, 1) + '°' : '∡B', burbuja: !!st.etapa, sep: 30 });
        D.ang(g, C, Dp, B, 46, '#d1495b', { txt: st.etapa ? fmt(ext, 1) + '°' : 'exterior', burbuja: !!st.etapa, sep: 30 });
        D.etq(g, 'A', A[0] - 14, Y + 28, '#2b1d0e', 21); D.etq(g, 'B', B[0], B[1] - 26, '#2b1d0e', 21); D.etq(g, 'C', C[0], Y + 28, '#2b1d0e', 21); D.etq(g, 'D', Dp[0] - 12, Y + 28, '#2b1d0e', 21);
        D.rotulo(g, 'alero', (C[0] + Dp[0]) / 2, Y - 20, '#5c421f', 12, 700);
        if (st.prueba >= 3) D.burbuja(g, 'exterior en C > ∡B  (y > ∡A)', W / 2, 30, '#d1495b');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">La viga <i>AC</i> de este techo se prolonga más allá de <i>C</i> para formar un alero. Entre el alero <i>CD</i> y la viga <i>CB</i> queda el <b>ángulo exterior</b> en <i>C</i>.</p>'); E.apuesta('¿Cómo es el ángulo exterior en C comparado con el ángulo en B?', [['mayor', 'Siempre mayor'], ['menor', 'Siempre menor'], ['dep', 'Depende del techo']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el caballete <i>B</i> y el extremo <i>A</i>. <b>Anote tres techos distintos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['∡A', '∡B', 'exterior en C', '∡A + ∡B'], fila: function (st) { var a = angs(st); return [fmt(a.a, 1) + '°', fmt(a.b, 1) + '°', '<b>' + fmt(180 - a.c, 1) + '°</b>', fmt(a.a + a.b, 1) + '°']; }, sep: function (st) { return [st.B[0] / 10, st.B[1] / 10, st.ax / 10]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('¿Qué muestra la tabla?', [['suma', 'El exterior es mayor que cada interior lejano (de hecho, es su suma)'], ['igual', 'El exterior es igual a ∡C'], ['nada', 'No hay relación']], {
            correcta: 'suma', ok: '¡Eso! Euclides probó que es mayor <b>sin usar</b> la suma de ángulos (la suma viene después, con las paralelas):', mal: 'Compare las dos últimas columnas.',
            alAcertar: function () { E.prueba(['Tome el punto medio <i>M</i> de <i>BC</i> y prolongue <i>AM</i> hasta <i>E</i>, con <i>ME</i> = <i>AM</i>.', 'Los triángulos <i>ABM</i> y <i>ECM</i> son congruentes (L-A-L): ∡<i>B</i> = ∡<i>MCE</i>.', 'El ángulo <i>MCE</i> está <b>dentro</b> del ángulo exterior <i>BCD</i>: el exterior es mayor que ∡<i>B</i>. Con el punto medio de <i>AC</i> se obtiene lo mismo para ∡<i>A</i>.']); } });
        },
        function (E) { E.teorema('e3-3-1', 'Todo ángulo exterior de un triángulo es mayor que cada uno de los ángulos interiores no adyacentes.'); E.p('<p>Con el postulado de las paralelas (sección 3.5) se obtiene más: el exterior es exactamente la suma de esos dos ángulos.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Un alero de 120°', txt: 'Logre un exterior de 120° con ∡A = ∡B.', check: function (st) { var a = angs(st); return Math.abs(180 - a.c - 120) < 1.2 && Math.abs(a.a - a.b) < 1.2; }, ok: 'Cada uno mide 60°: el techo es equilátero.' },
          { t: 'Calcule', txt: 'El exterior en C mide 130° y ∡A = 55°. ¿Cuánto mide ∡B?', pedir: '∡B =', unidad: '°', resp: 75, ok: '130° − 55° = 75°.' },
          { t: '¿Puede ser?', txt: 'En un triángulo, ¿puede el exterior en C medir 40° si ∡A = 50°? Escriba 1 si puede, 0 si no.', pedir: 'respuesta =', resp: 0, ok: 'No: el exterior tiene que ser mayor que ∡A.' }]); }
      ]
    });
  };

  /* =====================================================================
     3.4 · Las vías del tren (paralelas y alternos internos)
     ===================================================================== */
  R['rectas-paralelas'] = function (raiz) {
    var W = 720, H = 450, Y1 = 150, P2 = [360, 330];
    function riel1(x) { return [x, Y1]; }
    function cruce(st, y0, pend, base) { var d = [Math.cos(st.tr), -Math.sin(st.tr)]; }
    function geo(st) {
      var dT = [Math.cos(st.tr), -Math.sin(st.tr)], T0 = st.T;
      var X1 = G.a(T0, G.k(dT, (Y1 - T0[1]) / dT[1]));
      var d2 = [Math.cos(st.inc), -Math.sin(st.inc)];
      // intersección de la transversal con el riel 2 (por P2 con dirección d2)
      var den = dT[0] * d2[1] - dT[1] * d2[0], s = ((P2[0] - T0[0]) * d2[1] - (P2[1] - T0[1]) * d2[0]) / den;
      var X2 = G.a(T0, G.k(dT, s));
      var ang1 = G.ang(X1, [X1[0] + 10, X1[1]], X2), ang2 = G.ang(X2, G.s(X2, d2), X1);
      return { X1: X1, X2: X2, ang1: ang1, ang2: ang2, dT: dT, d2: d2 };
    }
    function via(g, a, b) {
      var u = G.u(G.s(b, a)), n = [-u[1], u[0]], L = G.d(a, b);
      for (var s = 0; s < L; s += 22) { var c = G.a(a, G.k(u, s)); g.save(); g.strokeStyle = '#7a5532'; g.lineWidth = 7; g.beginPath(); g.moveTo(c[0] - n[0] * 16, c[1] - n[1] * 16); g.lineTo(c[0] + n[0] * 16, c[1] + n[1] * 16); g.stroke(); g.restore(); }
      [-9, 9].forEach(function (o) { D.seg(g, G.a(a, G.k(n, o)), G.a(b, G.k(n, o)), '#5c636b', 4); D.seg(g, G.a(a, G.k(n, o)), G.a(b, G.k(n, o)), '#c9ced6', 1.5); });
    }
    function iguales(st) { var q = geo(st); return Math.abs(q.ang1 - q.ang2) < .8; }
    crear(raiz, {
      id: '3-4', icono: '🚆', titulo: 'Recorrido: las vías del tren', sub: 'Descubra cómo saber si dos rectas son paralelas · unos 8 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { tr: rad(65), T: [330, 240], inc: rad(-8) }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var q = geo(st);
        return [{ p: G.a(P2, G.k(q.d2, 260)), col: '#ffd166', mover: function (x) { var t = Math.atan2(P2[1] - x[1], x[0] - P2[0]); if (Math.abs(t) < rad(25)) st.inc = t; } },
          { p: G.a(st.T, G.k(q.dT, 210)), col: '#ffffff', mover: function (x) { var t = Math.atan2(st.T[1] - x[1], x[0] - st.T[0]); if (t > rad(35) && t < rad(145)) st.tr = t; } }];
      },
      dibujar: function (g, st) {
        var q = geo(st), ok = iguales(st);
        via(g, [-10, Y1], [W + 10, Y1]);
        via(g, G.a(P2, G.k(q.d2, -420)), G.a(P2, G.k(q.d2, 420)));
        var a = G.a(st.T, G.k(q.dT, -330)), b = G.a(st.T, G.k(q.dT, 330));
        g.save(); g.lineCap = 'butt'; g.strokeStyle = '#4b4f55'; g.lineWidth = 30; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.setLineDash([12, 10]); g.stroke(); g.restore();
        var up = G.u(G.s(q.X1, q.X2)), dn = G.k(up, -1);
        D.ang(g, q.X1, [q.X1[0] + 60, q.X1[1]], G.a(q.X1, G.k(dn, 60)), 44, '#d1495b', { txt: st.etapa ? fmt(q.ang1, 1) + '°' : '1', burbuja: !!st.etapa, sep: 30, alfa: .4 });
        D.ang(g, q.X2, G.a(q.X2, G.k(q.d2, -60)), G.a(q.X2, G.k(up, 60)), 44, '#d1495b', { txt: st.etapa ? fmt(q.ang2, 1) + '°' : '2', burbuja: !!st.etapa, sep: 30, alfa: .4 });
        if (st.prueba >= 1 && st.prueba < 3) { var Pt = [W - 60, Y1 + 100]; D.rotulo(g, 'si se cortaran por allá…', Pt[0] - 40, Pt[1] + 40, '#fff', 13, 700, 'rgba(0,0,0,.5)'); }
        D.burbuja(g, ok ? '¡Paralelas! El tren pasa' : 'No son paralelas: el tren descarrila', W / 2, 30, ok ? '#2a9d5c' : '#b3261e');
        D.rotulo(g, 'riel 1', 50, Y1 - 26, '#fff', 13, 800, 'rgba(0,0,0,.45)'); var r2 = G.a(P2, G.k(q.d2, -290)); D.rotulo(g, 'riel 2', r2[0], r2[1] - 26, '#fff', 13, 800, 'rgba(0,0,0,.45)');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos rieles de tren cruzan una carretera. Desde la carretera solo se pueden medir los ángulos en los cruces 1 y 2, que quedan en lados opuestos de la carretera y entre los rieles: son <b>alternos internos</b>.</p>'); E.apuesta('¿Qué deben cumplir los ángulos 1 y 2 para que los rieles sean paralelos?', [['iguales', 'Ser iguales'], ['180', 'Sumar 180°'], ['rectos', 'Ser rectos']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Incline el riel 2 (manija amarilla) y gire la carretera (manija blanca). <b>Anote tres casos</b>, alguno con los rieles paralelos.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['∡1', '∡2', '¿paralelos?'], fila: function (st) { var q = geo(st); return [fmt(q.ang1, 1) + '°', fmt(q.ang2, 1) + '°', iguales(st) ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [deg(st.inc), deg(st.tr) / 5]; }, minSep: 1.5 }); },
        function (E) {
          E.pregunta('Si los alternos internos son iguales, ¿por qué los rieles no se pueden cortar?', [['ext', 'Porque se formaría un triángulo con un exterior igual a un interior lejano'], ['largo', 'Porque los rieles son muy largos'], ['dibujo', 'Porque en el dibujo no se ve']], {
            correcta: 'ext', ok: '¡Eso! Es una reducción al absurdo con el teorema del ángulo exterior:', mal: 'Piense en el triángulo que formarían si se cortaran.',
            alAcertar: function () { E.prueba(['Suponga que ∡1 = ∡2 y que los rieles se cortan en un punto <i>P</i>, a algún lado de la carretera.', 'Se forma un triángulo con vértices en los dos cruces y en <i>P</i>. Uno de los ángulos iguales es exterior a ese triángulo y el otro es interior no adyacente.', 'El teorema del ángulo exterior dice que el exterior es <b>mayor</b>, no igual. Contradicción: los rieles no se cortan, son paralelos.', 'Y al revés: si son paralelos, los alternos internos son iguales. Eso necesita el postulado de las paralelas.']); } });
        },
        function (E) { E.teorema('e3-4-2', 'Si dos rectas cortadas por una transversal forman ángulos alternos internos congruentes, las rectas son paralelas.'); E.p('<p>El recíproco (Teorema 3.4.5) usa el postulado de las paralelas: por un punto exterior pasa una sola paralela.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Vía libre', txt: 'Ponga los rieles paralelos.', check: iguales, ok: 'Alternos internos iguales: paralelas.' },
          { t: 'Cruce en escuadra', txt: 'Rieles paralelos y carretera perpendicular a ellos.', check: function (st) { var q = geo(st); return iguales(st) && Math.abs(q.ang1 - 90) < 1; }, ok: 'Los ocho ángulos miden 90°.' },
          { t: 'Calcule', txt: 'Dos paralelas y una transversal: un ángulo mide 65°. ¿Cuánto mide su colateral interno (del mismo lado, entre las paralelas)?', pedir: 'ángulo =', unidad: '°', resp: 115, ok: 'Los colaterales internos suman 180°.' }]); }
      ]
    });
  };

  /* =====================================================================
     3.7 · El nadador (distancia de un punto a una recta)
     ===================================================================== */
  R['distancia-de-un-punto-a-una-recta'] = function (raiz) {
    var W = 720, H = 450, Y = 360, K = 10;
    function largo(st) { return G.d(st.P, [st.q, Y]); }
    function minimo(st) { return Math.abs(st.q - st.P[0]) < 3; }
    function angQ(st) { return minimo(st) ? 90 : G.ang([st.q, Y], st.P, [st.P[0], Y]); }
    crear(raiz, {
      id: '3-7', icono: '🏊', titulo: 'Recorrido: el nadador', sub: 'Descubra el camino más corto a una recta · unos 6 minutos',
      tema: { osc: '#0f2f4a', osc2: '#17476e', lienzo: '#2a7fb8', acento: '#17609a', oro: '#f2a541' },
      W: W, H: H, fondo: 'mar',
      estado: function () { return { P: [300, 130], q: 520, rastro: [] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: [st.q, Y], col: '#f2a541', mover: function (x) { st.q = clamp(x[0], 30, W - 30); if (Math.abs(st.q - st.P[0]) < 4) st.q = st.P[0]; } }];
        if (st.etapa !== 0) m.push({ p: st.P, col: '#ffffff', mover: function (x) { st.P = [clamp(x[0], 60, W - 60), clamp(x[1], 60, Y - 70)]; } });
        return m;
      },
      dibujar: function (g, st) {
        var P = st.P, Q = [st.q, Y], F = [P[0], Y];
        var gr = g.createLinearGradient(0, Y - 6, 0, H); gr.addColorStop(0, '#f1dfae'); gr.addColorStop(1, '#d9bf86'); g.fillStyle = gr; g.fillRect(0, Y, W, H - Y);
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); for (var x = 0; x <= W; x += 10) g.lineTo(x, Y + 2 * Math.sin(x / 18)); g.stroke();
        for (var i = 0; i < 6; i++) { var px = 60 + i * 120; g.fillStyle = ['#d1495b', '#2e86ab', '#f2a541'][i % 3]; g.beginPath(); g.arc(px, Y + 50, 14, PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(px - 1, Y + 50, 2, 20); }
        D.seg(g, P, F, 'rgba(255,255,255,.7)', 2, [6, 6]);
        if (st.prueba >= 1 && !minimo(st)) { D.tinte(g, [P, F, Q], 'rgba(255,255,255,.18)'); D.ang(g, F, P, Q, 18, '#fff', { recto: true }); }
        g.save(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(Q[0], Q[1]); g.stroke(); g.restore();
        D.seg(g, P, Q, minimo(st) ? '#2a9d5c' : '#f2a541', 3.5);
        if (!minimo(st)) D.ang(g, Q, P, F, 26, '#ffd27a', { txt: st.etapa ? fmt(angQ(st), 1) + '°' : '', burbuja: true, sep: 22 }); else D.ang(g, Q, P, [Q[0] + 40, Y], 20, '#ffd27a', { recto: true });
        D.persona(g, P, Q, '#d1495b', '#3b2a1e');
        g.save(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(Q[0], Y, 7, 0, 7); g.fill(); g.restore();
        D.etq(g, 'P', P[0] - 22, P[1] - 18, '#fff', 21, 'rgba(0,30,60,.8)'); D.etq(g, 'Q', Q[0] + 16, Y + 22, '#3a2a10', 21); D.etq(g, 'F', F[0] - 14, Y + 22, '#3a2a10', 19);
        if (st.etapa >= 1) D.burbuja(g, 'PQ = ' + fmt(largo(st) / K, 1) + ' m', (P[0] + Q[0]) / 2 + 50, (P[1] + Q[1]) / 2, minimo(st) ? '#2a9d5c' : '#c47e00');
        if (st.prueba >= 2 && !minimo(st)) D.burbuja(g, 'PQ es hipotenusa: PQ > PF', W / 2, 30, '#17609a');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una nadadora en <i>P</i> quiere llegar a la playa (la recta) nadando lo menos posible. El punto amarillo <i>Q</i> es donde sale.</p>'); E.apuesta('¿Por dónde debe salir para nadar lo menos posible?', [['perp', 'Justo en línea recta perpendicular a la playa'], ['diag', 'En diagonal, hacia donde va la corriente'], ['igual', 'Da lo mismo']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el punto de salida <i>Q</i> por la playa y, si quiere, a la nadadora. <b>Anote tres salidas</b>, una con la distancia mínima.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['ángulo en Q', 'PQ'], fila: function (st) { return [fmt(angQ(st), 1) + '°', '<b>' + fmt(largo(st) / K, 1) + ' m</b>']; }, sep: function (st) { return [st.q / 10]; }, minSep: 3 }); },
        function (E, st) {
          st.q = st.P[0] + 160;
          E.pregunta('El camino más corto llega a la playa formando un ángulo de…', [['90', '90°: es perpendicular'], ['45', '45°'], ['otro', 'Depende de dónde esté la nadadora']], {
            correcta: '90', ok: '¡Eso! ¿Por qué cualquier otro camino es más largo?', mal: 'Revise la fila con la menor distancia.',
            alAcertar: function () { E.prueba(['Sea <i>F</i> el pie de la perpendicular desde <i>P</i>, y <i>Q</i> cualquier otro punto de la playa.', 'El triángulo <i>PFQ</i> es rectángulo en <i>F</i>: el ángulo recto es su mayor ángulo.', 'Al mayor ángulo se opone el mayor lado: <i>PQ</i> > <i>PF</i>. La perpendicular es el camino más corto.']); } });
        },
        function (E) { E.teorema('e3-7-2', 'La distancia de un punto a una recta es la longitud del segmento perpendicular desde el punto hasta la recta: es la menor de todas las distancias del punto a los puntos de la recta.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'El camino más corto', txt: 'Mueva a la nadadora a otro sitio y llévela a la playa por el camino más corto.', check: function (st) { return minimo(st) && st.P[1] < Y - 80; }, ok: 'Perpendicular a la playa.' },
          { t: 'Exactamente 20 m', txt: 'Ubique a la nadadora a 20 m de la playa (distancia mínima).', check: function (st) { return Math.abs((Y - st.P[1]) / K - 20) < .2; }, ok: 'La distancia se mide por la perpendicular.' },
          { t: 'Calcule', txt: 'El punto (3, 4) y la recta y = 0 (el eje x). ¿Cuál es la distancia?', pedir: 'd =', resp: 4, ok: 'La perpendicular baja al punto (3, 0): mide 4.' }]); }
      ]
    });
  };

  /* =====================================================================
     3.8 · La antena equidistante (mediatriz como lugar geométrico)
     ===================================================================== */
  R['bisectriz-y-mediatriz-como-lugares-geometricos'] = function (raiz) {
    var W = 720, H = 460, A = [220, 300], B = [500, 220], C = [430, 410], K = 40;
    function eqAB(st) { return Math.abs(G.d(st.P, A) - G.d(st.P, B)) < 2.5; }
    function eq3(st) { return eqAB(st) && Math.abs(G.d(st.P, A) - G.d(st.P, C)) < 2.5; }
    function pueblo(g, p, col, nom) { g.save(); [[-14, -4], [2, -10], [10, 4], [-6, 8]].forEach(function (d, i) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(p[0] + d[0] + 2, p[1] + d[1] + 2, 12, 10); g.fillStyle = ['#f7efe0', '#efe2c8', '#f7efe0', '#e8d6b4'][i]; g.fillRect(p[0] + d[0], p[1] + d[1], 12, 10); g.fillStyle = col; g.fillRect(p[0] + d[0] - 1, p[1] + d[1] - 4, 14, 4); }); g.restore(); D.etq(g, nom, p[0] - 26, p[1] - 18, '#1e2e22', 22); }
    crear(raiz, {
      id: '3-8', icono: '📡', titulo: 'Recorrido: la antena justa', sub: 'Descubra la mediatriz como lugar geométrico · unos 8 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [[40, 40, 160, 110], [560, 330, 140, 110]] },
      estado: function () { return { P: [300, 140], rastro: [], tres: false }; },
      alEntrar: function (i, st) { if (i !== 4) st.tres = false; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: st.P, col: '#d1495b', mover: function (x) { st.P = [clamp(x[0], 20, W - 20), clamp(x[1], 20, H - 20)]; if (eqAB(st) && !st.rastro.some(function (r) { return G.d(r, st.P) < 14; })) st.rastro.push(st.P.slice()); } }];
      },
      dibujar: function (g, st) {
        var P = st.P, M = G.m(A, B), u = G.u(G.s(B, A)), n = [-u[1], u[0]];
        if (st.etapa >= 2 || st.rastro.length >= 6) D.seg(g, G.a(M, G.k(n, -500)), G.a(M, G.k(n, 500)), 'rgba(42,157,92,.8)', 3, [10, 6]);
        st.rastro.forEach(function (r) { D.punto(g, r, '#2a9d5c', 5); });
        if (st.prueba >= 1) { D.seg(g, A, B, '#1d3557', 2); D.punto(g, M, '#1d3557', 5); D.etq(g, 'M', M[0] + 14, M[1] + 16, '#1d3557', 19); D.tinte(g, [P, A, B], 'rgba(29,53,87,.12)'); D.seg(g, P, M, '#1d3557', 2.5); if (st.prueba >= 2) { D.tinte(g, [P, A, M], 'rgba(244,162,97,.3)'); D.tinte(g, [P, B, M], 'rgba(244,162,97,.3)'); D.ang(g, M, P, B, 18, '#1d3557', { recto: true }); } }
        var ok = eqAB(st), ok3 = st.tres && eq3(st);
        [A, B].concat(st.tres ? [C] : []).forEach(function (q) { D.seg(g, P, q, ok ? '#2a9d5c' : '#c47e00', 2.5); });
        pueblo(g, A, '#c0392b', 'A'); pueblo(g, B, '#2e86ab', 'B'); if (st.tres) pueblo(g, C, '#8e44ad', 'C');
        g.save(); g.strokeStyle = '#3d4248'; g.lineWidth = 3; g.beginPath(); g.moveTo(P[0] - 10, P[1] + 16); g.lineTo(P[0], P[1] - 18); g.lineTo(P[0] + 10, P[1] + 16); g.moveTo(P[0] - 6, P[1] + 2); g.lineTo(P[0] + 6, P[1] + 2); g.stroke();
        for (var k = 1; k <= 3; k++) { g.strokeStyle = 'rgba(209,73,91,' + (.6 - k * .15) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(P[0], P[1] - 18, k * 8, -PI * .8, -PI * .2); g.stroke(); } g.restore();
        if (st.etapa >= 1) { D.burbuja(g, 'PA = ' + fmt(G.d(P, A) / K, 2) + ' km', 120, 30, '#c0392b'); D.burbuja(g, 'PB = ' + fmt(G.d(P, B) / K, 2) + ' km', 290, 30, '#2e86ab'); if (st.tres) D.burbuja(g, 'PC = ' + fmt(G.d(P, C) / K, 2) + ' km', 460, 30, '#8e44ad'); }
        if (ok && st.etapa !== 2) D.burbuja(g, ok3 ? '¡A igual distancia de los tres!' : '¡A igual distancia!', P[0], P[1] - 44, '#2a9d5c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Hay que poner una antena <i>P</i> que quede a la misma distancia de los pueblos <i>A</i> y <i>B</i>, para que la señal llegue igual de fuerte a los dos.</p>'); E.apuesta('¿Dónde están todos los lugares posibles para la antena?', [['recta', 'Sobre una recta'], ['punto', 'Solo en el punto medio de AB'], ['circ', 'Sobre una circunferencia']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la antena. Cada vez que quede a igual distancia de <i>A</i> y <i>B</i> deja una marca verde. <b>Busque al menos seis lugares bien separados</b> y anote tres.</p>'); E.anotar({ boton: '📌 Anotar', valido: function (st) { return eqAB(st) ? null : 'La antena todavía no está a igual distancia.'; }, cols: ['PA', 'PB'], fila: function (st) { return [fmt(G.d(st.P, A) / K, 2) + ' km', fmt(G.d(st.P, B) / K, 2) + ' km']; }, sep: function (st) { return [st.P[0] / 20, st.P[1] / 20]; }, minSep: 3 }); },
        function (E, st) {
          var M = G.m(A, B), u = G.u(G.s(B, A)), n = [-u[1], u[0]]; st.P = G.a(M, G.k(n, -150));
          E.pregunta('Las marcas verdes caen sobre una recta. ¿Cuál?', [['med', 'La perpendicular a AB por su punto medio: la mediatriz'], ['ab', 'La recta AB'], ['par', 'Una paralela a AB']], {
            correcta: 'med', ok: '¡Eso! Y vale en las dos direcciones:', mal: 'Mire la línea punteada verde y su relación con el segmento AB.',
            alAcertar: function () { E.prueba(['Si <i>PA</i> = <i>PB</i>, el triángulo <i>PAB</i> es isósceles. Sea <i>M</i> el punto medio de <i>AB</i>.', 'Los triángulos <i>PAM</i> y <i>PBM</i> son congruentes (L-L-L): los ángulos en <i>M</i> son iguales y suman 180°, son rectos. <i>P</i> está en la mediatriz.', 'Al revés: si <i>P</i> está en la mediatriz, <i>PAM</i> ≅ <i>PBM</i> (L-A-L) y <i>PA</i> = <i>PB</i>. La mediatriz es exactamente el <b>lugar geométrico</b> de los puntos equidistantes de <i>A</i> y <i>B</i>.']); } });
        },
        function (E) { E.teorema('e3-8-1', 'Un punto está a igual distancia de <i>A</i> y de <i>B</i> si y solo si está en la mediatriz del segmento <i>AB</i>.'); E.p('<p>Lo mismo pasa con la bisectriz de un ángulo: es el lugar de los puntos equidistantes de sus dos lados.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Tres pueblos', txt: 'Llega un tercer pueblo, <i>C</i>. Ponga la antena a igual distancia de los tres.', accion: 'Agregar el pueblo C', al: function (st) { st.tres = true; st.P = [300, 140]; }, listo: function (st) { return st.tres; }, check: eq3, ok: 'Es el cruce de dos mediatrices: el <b>circuncentro</b> del triángulo ABC.' },
          { t: 'Calcule', txt: '<i>AB</i> = 10 km y la antena, sobre la mediatriz, está a 13 km de <i>A</i>. ¿A qué distancia está del punto medio <i>M</i>?', pedir: 'PM =', unidad: 'km', resp: 12, ok: 'Triángulo rectángulo PMA: 13² − 5² = 144.' }]); }
      ]
    });
  };

  /* =====================================================================
     4.1 · La vuelta a la manzana (ángulos de un polígono)
     ===================================================================== */
  R['poligonos'] = function (raiz) {
    var W = 720, H = 460, C0 = [360, 240];
    function regular(n, r) { var P = []; for (var i = 0; i < n; i++) { var t = -PI / 2 + i * 2 * PI / n + .2; P.push([C0[0] + r * Math.cos(t), C0[1] + r * Math.sin(t) * .9]); } return P; }
    function convexo(P) { var s = 0, n = P.length; for (var i = 0; i < n; i++) { var a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n]; var cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cr) < 200) return false; if (!s) s = Math.sign(cr); else if (Math.sign(cr) !== s) return false; } return true; }
    function interior(P, i) { var n = P.length; return G.ang(P[i], P[(i + n - 1) % n], P[(i + 1) % n]); }
    function sumaInt(P) { var s = 0; for (var i = 0; i < P.length; i++) s += interior(P, i); return s; }
    function carro(g, p, t) { g.save(); g.translate(p[0], p[1]); g.rotate(t); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-13, -5, 30, 16); g.fillStyle = '#d1495b'; if (g.roundRect) { g.beginPath(); g.roundRect(-15, -8, 30, 16, 5); g.fill(); } else g.fillRect(-15, -8, 30, 16); g.fillStyle = '#bfe3f5'; g.fillRect(2, -6, 8, 12); g.fillStyle = '#ffd23f'; g.fillRect(13, -7, 3, 4); g.fillRect(13, 3, 3, 4); g.restore(); }
    crear(raiz, {
      id: '4-1', icono: '🚗', titulo: 'Recorrido: la vuelta a la manzana', sub: 'Descubra cuánto suman los ángulos de un polígono · unos 8 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [] },
      estado: function () { return { P: regular(5, 170), giro: 0, s: -1 }; },
      manijas: function (st) {
        if (st.etapa === 2 || st.s >= 0) return [];
        return st.P.map(function (p, i) { return { p: p, col: '#2c6e49', mover: function (x) { var o = st.P[i]; st.P[i] = [clamp(x[0], 40, W - 40), clamp(x[1], 50, H - 40)]; if (!convexo(st.P)) st.P[i] = o; } }; });
      },
      dibujar: function (g, st) {
        var P = st.P, n = P.length, i;
        g.save(); D.camino(g, P); g.fillStyle = '#c7dea6'; g.fill(); g.restore();
        g.save(); g.lineJoin = 'round'; g.strokeStyle = '#4b4f55'; g.lineWidth = 26; D.camino(g, P); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.setLineDash([10, 9]); D.camino(g, P); g.stroke(); g.restore();
        for (i = 0; i < 14; i++) { var c = G.cg([P[0], P[1 % n], P[2 % n]]), tx = c[0] + (rnd(i) - .5) * 120, ty = c[1] + (rnd(i + 9) - .5) * 90; g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(tx + 3, ty + 3, 9, 0, 7); g.fill(); g.fillStyle = ['#7fb35b', '#6aa34a', '#8cc068'][i % 3]; g.beginPath(); g.arc(tx, ty, 9, 0, 7); g.fill(); }
        for (i = 0; i < n; i++) {
          var a = P[(i + n - 1) % n], b = P[i], cc = P[(i + 1) % n], prol = G.a(b, G.k(G.u(G.s(b, a)), 70));
          D.seg(g, b, prol, 'rgba(209,73,91,.8)', 2, [5, 4]);
          D.ang(g, b, prol, cc, 30, '#d1495b', { alfa: .4, txt: st.etapa ? fmt(180 - interior(P, i), 0) + '°' : '', burbuja: !!st.etapa, sep: 22 });
          if (st.prueba >= 1) D.ang(g, b, a, cc, 22, '#2e86ab', { alfa: .35 });
        }
        if (st.s >= 0) {
          var L = 0, seg = []; for (i = 0; i < n; i++) { var l = G.d(P[i], P[(i + 1) % n]); seg.push(l); L += l; }
          var s = st.s * L, k = 0; while (k < n - 1 && s > seg[k]) { s -= seg[k]; k++; }
          var p = G.l(P[k], P[(k + 1) % n], Math.min(1, s / seg[k])); carro(g, p, G.dir(P[k], P[(k + 1) % n]));
        } else carro(g, G.l(P[0], P[1], .3), G.dir(P[0], P[1]));
        g.save(); var bx = [W - 70, 70]; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(bx[0], bx[1], 46, 0, 7); g.fill(); g.strokeStyle = '#2c6e49'; g.lineWidth = 3; g.stroke();
        g.fillStyle = 'rgba(209,73,91,.3)'; g.beginPath(); g.moveTo(bx[0], bx[1]); g.arc(bx[0], bx[1], 38, -PI / 2, -PI / 2 + rad(st.giro)); g.closePath(); g.fill();
        g.strokeStyle = '#d1495b'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx[0], bx[1]); g.lineTo(bx[0] + 34 * Math.cos(-PI / 2 + rad(st.giro)), bx[1] + 34 * Math.sin(-PI / 2 + rad(st.giro))); g.stroke(); g.restore();
        D.rotulo(g, 'giro total ' + fmt(st.giro, 0) + '°', bx[0], bx[1] + 62, '#1e3b2c', 13, 800, 'rgba(255,255,255,.85)');
        if (st.etapa >= 1) D.burbuja(g, n + ' esquinas · suma de interiores = ' + fmt(sumaInt(P), 0) + '°', 220, 30, '#2e86ab');
        if (st.prueba >= 2) D.burbuja(g, 'n · 180° − 360° = (n − 2) · 180°', 220, 62, '#1d3557');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un carro da una vuelta completa a una manzana convexa. En cada esquina el volante gira un ángulo: el <b>ángulo exterior</b> (en rojo).</p>'); E.apuesta('Si la manzana tiene 5 esquinas, ¿cuánto gira el carro en total?', [['360', '360°: una vuelta'], ['540', '540°'], ['dep', 'Depende de la forma']]); },
        function (E, st) {
          E.recordarApuesta(); E.p('<p>Cambie el número de esquinas y la forma (arrastre las esquinas). Haga que el carro dé la vuelta y mire la brújula. <b>Anote tres manzanas.</b></p>');
          var f = E.fila();
          [3, 4, 5, 6, 8].forEach(function (k) { E.boton(k + ' esquinas', function () { st.P = regular(k, 170); st.giro = 0; E.dibujar(); }, 'chico', f); });
          var f2 = E.fila();
          E.boton('▶ Dar la vuelta', function () { var n = st.P.length, ext = []; for (var i = 0; i < n; i++) ext.push(180 - interior(st.P, i)); st.giro = 0; E.animar(3500, function (t) { st.s = t; var k = Math.floor(t * n); var g0 = 0; for (var j = 0; j < Math.min(k, n); j++) g0 += ext[(j + 1) % n]; st.giro = g0; }, function () { st.s = -1; st.giro = 360; E.dibujar(); }); }, 'prim', f2);
          E.anotar({ boton: '📌 Anotar', cols: ['esquinas', 'suma de exteriores', 'suma de interiores'], fila: function (st) { return [st.P.length, '<b>360°</b>', fmt(sumaInt(st.P), 0) + '°']; }, sep: function (st) { return [st.P.length * 10, st.P[0][0] / 30]; }, minSep: 2 });
        },
        function (E) {
          E.pregunta('Si los exteriores suman 360°, ¿cuánto suman los interiores de un polígono de n lados?', [['f', '(n − 2) · 180°'], ['n', 'n · 180°'], ['360', '360°']], {
            correcta: 'f', ok: '¡Exacto! Una cuenta corta:', mal: 'En cada esquina, interior + exterior = 180°.',
            alAcertar: function () { E.prueba(['En cada esquina, el ángulo interior y el exterior forman un par lineal: suman 180°.', 'Con n esquinas, todos juntos suman n · 180°. Como los exteriores suman 360°, los interiores suman n · 180° − 360° = <b>(n − 2) · 180°</b>.', 'Otra forma de verlo: las diagonales desde un vértice parten el polígono en n − 2 triángulos.']); } });
        },
        function (E) { E.teorema('e4-1-5', 'La suma de los ángulos interiores de un polígono convexo de <i>n</i> lados es (<i>n</i> − 2) · 180°; la de sus ángulos exteriores es 360°.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Pentágono', txt: '¿Cuánto suman los ángulos interiores de un pentágono?', pedir: 'suma =', unidad: '°', resp: 540, ok: '3 · 180° = 540°.' },
          { t: 'Hexágono regular', txt: '¿Cuánto mide cada ángulo interior de un hexágono regular?', pedir: 'ángulo =', unidad: '°', resp: 120, ok: '4 · 180° ÷ 6 = 120°.' },
          { t: '¿Cuántos lados?', txt: 'Los ángulos interiores de un polígono suman 1440°. ¿Cuántos lados tiene?', pedir: 'n =', resp: 10, ok: '(n − 2) · 180 = 1440 da n = 10.' }]); }
      ]
    });
  };

  /* =====================================================================
     4.3 · La escalera que resbala (mediana a la hipotenusa)
     ===================================================================== */
  R['rectangulos-rombos-y-cuadrados'] = function (raiz) {
    var W = 720, H = 460, X0 = 110, Y0 = 400, L = 300;
    function pts(st) { var b = st.b, h = Math.sqrt(L * L - b * b); return { A: [X0 + b, Y0], B: [X0, Y0 - h], M: [X0 + b / 2, Y0 - h / 2], O: [X0, Y0] }; }
    function gato(g, p, t) { g.save(); g.translate(p[0], p[1]); g.rotate(t); g.fillStyle = '#3a3a3a'; g.beginPath(); g.ellipse(0, -8, 14, 8, 0, 0, 7); g.fill(); g.beginPath(); g.arc(12, -16, 7, 0, 7); g.fill(); g.beginPath(); g.moveTo(8, -21); g.lineTo(10, -28); g.lineTo(13, -21); g.moveTo(13, -21); g.lineTo(17, -27); g.lineTo(18, -19); g.fill(); g.strokeStyle = '#3a3a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-13, -6); g.quadraticCurveTo(-24, -14, -20, -26); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(14, -17, 1.6, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: '4-3', icono: '🐈', titulo: 'Recorrido: el gato en la escalera', sub: 'Descubra la mediana relativa a la hipotenusa · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: Y0 },
      estado: function () { return { b: 120, rastro: [] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = pts(st);
        return [{ p: p.A, col: '#2e86ab', mover: function (x) { st.b = clamp(x[0] - X0, 20, L - 5); var m = pts(st).M; if (!st.rastro.some(function (r) { return G.d(r, m) < 8; })) st.rastro.push(m); } }];
      },
      dibujar: function (g, st) {
        var p = pts(st), A = p.A, B = p.B, M = p.M, O = p.O;
        g.fillStyle = '#e9dcc4'; g.fillRect(0, 0, X0, Y0); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(X0 - 6, 0, 6, Y0);
        st.rastro.forEach(function (r) { D.punto(g, r, 'rgba(209,73,91,.7)', 3.5); });
        if (st.etapa >= 2 || st.rastro.length > 12) { g.save(); g.strokeStyle = 'rgba(209,73,91,.6)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.arc(O[0], O[1], L / 2, -PI / 2, 0); g.stroke(); g.restore(); }
        if (st.prueba >= 1) { var Cc = [A[0], B[1]]; D.seg(g, B, Cc, '#2e86ab', 2, [6, 5]); D.seg(g, Cc, A, '#2e86ab', 2, [6, 5]); D.etq(g, 'C', Cc[0] + 14, Cc[1] - 10, '#1d3557', 19); D.tinte(g, [O, A, Cc, B], 'rgba(46,134,171,.1)'); if (st.prueba >= 2) { D.seg(g, O, Cc, '#1d3557', 2.5); } }
        D.seg(g, O, M, '#d1495b', 3, [8, 5]);
        var u = G.u(G.s(B, A)), n = [-u[1], u[0]];
        [-8, 8].forEach(function (o) { var a = G.a(A, G.k(n, o)), b = G.a(B, G.k(n, o)); g.save(); g.lineCap = 'round'; g.strokeStyle = '#8f5a2b'; g.lineWidth = 7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); });
        for (var s = 22; s < L; s += 26) { var c = G.a(A, G.k(u, s)); D.seg(g, G.a(c, G.k(n, -8)), G.a(c, G.k(n, 8)), '#b9783d', 5); }
        gato(g, G.a(M, G.k(n, -8)), Math.atan2(u[1], u[0]) + PI);
        D.ang(g, O, A, B, 22, '#3a2a14', { recto: true });
        D.etq(g, 'O', O[0] - 18, O[1] + 18, '#2b1d0e', 20); D.etq(g, 'A', A[0] + 6, A[1] + 22, '#2b1d0e', 20); D.etq(g, 'B', B[0] + 18, B[1] - 10, '#2b1d0e', 20); D.etq(g, 'M', M[0] + 22, M[1] + 14, '#7a1f2b', 20);
        if (st.etapa >= 1) { D.burbuja(g, 'OM = ' + fmt(G.d(O, M) / 100, 2) + ' m', 300, 40, '#d1495b'); D.burbuja(g, 'AB ÷ 2 = ' + fmt(L / 200, 2) + ' m', 470, 40, '#8a5a12'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una escalera de 3 m está apoyada en la pared y resbala por el piso. Un gato duerme justo en el peldaño del medio, <i>M</i>.</p>'); E.apuesta('Mientras la escalera resbala, ¿qué camino recorre el gato?', [['arco', 'Un arco de circunferencia'], ['recta', 'Una línea recta'], ['otra', 'Una curva que no es circunferencia']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Arrastre el pie de la escalera. Los puntos rojos marcan por dónde pasa el gato. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['OA', 'OB', 'OM', 'AB ÷ 2'], fila: function (st) { var p = pts(st); return [fmt(G.d(p.O, p.A) / 100, 2), fmt(G.d(p.O, p.B) / 100, 2), '<b>' + fmt(G.d(p.O, p.M) / 100, 2) + '</b>', fmt(L / 200, 2)]; }, sep: function (st) { return [st.b / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('El gato siempre está a 1,5 m de la esquina O. ¿Por qué?', [['rect', 'Porque O, A, B forman medio rectángulo, y M es el centro del rectángulo'], ['pared', 'Porque la pared es vertical'], ['casual', 'Es una coincidencia de estas medidas']], {
            correcta: 'rect', ok: '¡Eso! Complete el rectángulo:', mal: 'Pruebe con el rectángulo que tiene a AB como diagonal.',
            alAcertar: function () { E.prueba(['Complete el rectángulo <i>OACB</i>: la escalera <i>AB</i> es una de sus diagonales.', 'Las diagonales de un rectángulo son <b>iguales</b> y se cortan en su punto medio: <i>M</i> es también el punto medio de <i>OC</i>.', 'Así <i>OM</i> = <i>OC</i> ÷ 2 = <i>AB</i> ÷ 2: el gato está siempre a media escalera de la esquina, sobre un arco de circunferencia con centro <i>O</i>.']); } });
        },
        function (E) { E.teorema('e4-3-3', 'En un triángulo rectángulo, la mediana relativa a la hipotenusa mide la mitad de la hipotenusa.'); E.p('<p>Dicho de otro modo: el punto medio de la hipotenusa equidista de los tres vértices. Es el centro de la circunferencia que pasa por ellos.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'A 45°', txt: 'Ponga la escalera a 45° con el piso.', check: function (st) { var p = pts(st); return Math.abs(G.d(p.O, p.A) - G.d(p.O, p.B)) < 3; }, ok: 'OA = OB: el triángulo es isósceles rectángulo.' },
          { t: 'Calcule', txt: 'La hipotenusa de un triángulo rectángulo mide 10 cm. ¿Cuánto mide la mediana relativa a ella?', pedir: 'mediana =', unidad: 'cm', resp: 5, ok: 'La mitad de 10.' },
          { t: 'Al revés', txt: 'La mediana relativa a la hipotenusa mide 6,5 cm. ¿Cuánto mide la hipotenusa?', pedir: 'hipotenusa =', unidad: 'cm', resp: 13, ok: '2 · 6,5 = 13.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
