/* Geometría Básica — recorridos de 4.4, 4.5, 5.6, 6.1, 6.5, 6.7, 7.1 y 7.7 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function areaT(P) { return Math.abs(G.area(P)); }
  function varilla(g, a, b, col, w) { w = w || 8; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = w + 4; g.beginPath(); g.moveTo(a[0] + 4, a[1] + 5); g.lineTo(b[0] + 4, b[1] + 5); g.stroke(); g.strokeStyle = mezcla(col, '#000000', .35); g.lineWidth = w + 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(); g.restore(); }
  var base = D.fondo;
  D.fondo = function (g, W, H, tipo, o) {
    if (tipo === 'plano') {
      var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#1f4e8c'); gr.addColorStop(1, '#163a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(i) * .05 + ')'; g.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 2, 2); }
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(14, 14, W - 28, H - 28); g.strokeRect(W - 214, H - 74, 200, 60);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '600 11px system-ui,sans-serif'; g.fillText('CASA DE CAMPO · PLANTA', W - 204, H - 52); g.fillText('Arq. Geometría Básica', W - 204, H - 34); return;
    }
    return base.call(D, g, W, H, tipo, o);
  };

  /* =====================================================================
     4.4 · El balde (trapecio isósceles)
     ===================================================================== */
  R['trapecios'] = function (raiz) {
    var W = 720, H = 440, YB = 380, YT = 120, K = 40;
    function P(st) { return { A: [st.a, YB], B: [st.b, YB], C: [st.c, YT], D: [st.d, YT] }; }
    function iso(st) { var p = P(st); return Math.abs(G.d(p.A, p.D) - G.d(p.B, p.C)) < 3; }
    crear(raiz, {
      id: '4-4', icono: '🪣', titulo: 'Recorrido: el balde', sub: 'Descubra el trapecio isósceles · unos 6 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: YB + 10 },
      estado: function () { return { a: 280, b: 450, c: 560, d: 150 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = P(st);
        return [{ p: p.C, col: '#2e86ab', mover: function (q) { st.c = clamp(q[0], st.d + 60, 690); } }, { p: p.D, col: '#2e86ab', mover: function (q) { st.d = clamp(q[0], 30, st.c - 60); } }, { p: p.B, col: '#2e86ab', mover: function (q) { st.b = clamp(q[0], st.a + 40, 690); } }];
      },
      dibujar: function (g, st) {
        var p = P(st), A = p.A, B = p.B, C = p.C, Dd = p.D, ok = iso(st);
        g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse((A[0] + B[0]) / 2 + 10, YB + 8, (B[0] - A[0]) / 2 + 20, 8, 0, 0, 7); g.fill(); g.restore();
        var gr = g.createLinearGradient(Dd[0], 0, C[0], 0); gr.addColorStop(0, '#7d8a96'); gr.addColorStop(.4, '#dfe6ec'); gr.addColorStop(1, '#8a97a3');
        D.camino(g, [A, B, C, Dd]); g.fillStyle = gr; g.fill(); g.strokeStyle = '#4b5563'; g.lineWidth = 2.5; g.stroke();
        var wl = .35, W1 = G.l(A, Dd, wl), W2 = G.l(B, C, wl); g.save(); D.camino(g, [W1, W2, G.l(B, C, .38), G.l(A, Dd, .38)]); g.restore();
        g.save(); g.beginPath(); g.ellipse((C[0] + Dd[0]) / 2, YT, (C[0] - Dd[0]) / 2, 12, 0, 0, 7); g.fillStyle = '#4a5560'; g.fill(); g.strokeStyle = '#4b5563'; g.lineWidth = 3; g.stroke(); g.restore();
        g.save(); g.strokeStyle = '#4b5563'; g.lineWidth = 3; g.beginPath(); g.moveTo(Dd[0] + 6, YT); g.quadraticCurveTo((C[0] + Dd[0]) / 2, YT - 110, C[0] - 6, YT); g.stroke(); g.restore();
        D.seg(g, A, C, '#d1495b', 2.5, [7, 5]); D.seg(g, B, Dd, '#2a9d5c', 2.5, [7, 5]);
        D.ang(g, A, B, Dd, 28, '#c47800', { txt: st.etapa ? RC.fmt(G.ang(A, B, Dd), 1) + '°' : '', burbuja: true, sep: 22 });
        D.ang(g, B, C, A, 28, '#c47800', { txt: st.etapa ? RC.fmt(G.ang(B, C, A), 1) + '°' : '', burbuja: true, sep: 22 });
        [['A', A, [-14, 20]], ['B', B, [14, 20]], ['C', C, [16, -10]], ['D', Dd, [-16, -10]]].forEach(function (v) { D.etq(g, v[0], v[1][0] + v[2][0], v[1][1] + v[2][1], '#2b1d0e', 20); });
        if (st.etapa >= 1) { D.burbuja(g, 'AD = ' + fmt(G.d(A, Dd) / K, 2) + '   BC = ' + fmt(G.d(B, C) / K, 2), 170, 26, '#5c421f'); D.burbuja(g, 'AC = ' + fmt(G.d(A, C) / K, 2), 380, 26, '#d1495b'); D.burbuja(g, 'BD = ' + fmt(G.d(B, Dd) / K, 2), 520, 26, '#2a9d5c'); }
        if (ok && st.etapa !== 2) D.burbuja(g, 'trapecio isósceles', W / 2, 60, '#2e86ab');
        if (st.prueba >= 2) { D.tinte(g, [A, B, Dd], 'rgba(42,157,92,.22)'); D.tinte(g, [A, B, C], 'rgba(209,73,91,.18)'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Visto de frente, este balde es un <b>trapecio</b>: la boca y el fondo son paralelos. Las líneas punteadas son sus diagonales.</p>'); E.apuesta('Si los dos lados del balde (AD y BC) miden lo mismo, ¿cómo son sus diagonales?', [['igual', 'Iguales'], ['dist', 'Distintas'], ['dep', 'Depende del tamaño']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva la boca (<i>C</i>, <i>D</i>) y el fondo (<i>B</i>). Busque baldes simétricos y torcidos. <b>Anote tres.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['AD', 'BC', 'AC', 'BD', '∡A', '∡B'], fila: function (st) { var p = P(st); return [fmt(G.d(p.A, p.D) / K, 2), fmt(G.d(p.B, p.C) / K, 2), fmt(G.d(p.A, p.C) / K, 2), fmt(G.d(p.B, p.D) / K, 2), fmt(G.ang(p.A, p.B, p.D), 0) + '°', fmt(G.ang(p.B, p.C, p.A), 0) + '°']; }, sep: function (st) { return [st.c / 20, st.d / 20, st.b / 20]; }, minSep: 2 }); },
        function (E, st) {
          st.c = 560; st.d = 170; st.a = 280; st.b = 450;
          E.pregunta('En un trapecio con los lados no paralelos iguales…', [['ambos', 'los ángulos de la base son iguales y las diagonales también'], ['solo', 'solo las diagonales son iguales'], ['nada', 'nada más es igual']], {
            correcta: 'ambos', ok: '¡Eso! Es el <b>trapecio isósceles</b>. Por qué:', mal: 'Revise su tabla en los casos simétricos.',
            alAcertar: function () { E.prueba(['Trace por <i>D</i> la paralela a <i>BC</i>: forma un paralelogramo y un triángulo isósceles junto a <i>A</i>. De ahí, ∡<i>A</i> = ∡<i>B</i>.', 'Los triángulos <i>ABD</i> y <i>BAC</i> comparten <i>AB</i>, tienen <i>AD</i> = <i>BC</i> y ∡<i>A</i> = ∡<i>B</i>: son congruentes (L-A-L).', 'Por tanto, <b><i>AC</i> = <i>BD</i></b>. Y todos los pasos se pueden recorrer al revés.']); } });
        },
        function (E) { E.teorema('e4-4-2', 'En un trapecio son equivalentes: tener los lados no paralelos congruentes, tener los ángulos de cada base congruentes, y tener las diagonales congruentes.'); E.p('<p>Además, la base media de un trapecio mide (<i>B</i> + <i>b</i>) ÷ 2 (Teorema 4.6.5).</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Balde simétrico', txt: 'Haga un trapecio isósceles.', check: iso, ok: 'Diagonales iguales y ángulos de la base iguales.' },
          { t: 'Base media', txt: 'Un trapecio tiene bases 10 y 6. ¿Cuánto mide su base media?', pedir: 'base media =', resp: 8, ok: '(10 + 6) ÷ 2 = 8.' },
          { t: 'Ángulos', txt: 'En un trapecio isósceles, un ángulo de la base mayor mide 70°. ¿Cuánto mide un ángulo de la base menor?', pedir: 'ángulo =', unidad: '°', resp: 110, ok: 'Entre paralelas, los ángulos de un mismo lado suman 180°.' }]); }
      ]
    });
  };

  /* =====================================================================
     4.5 · Embaldosar con polígonos regulares
     ===================================================================== */
  R['poligonos-regulares'] = function (raiz) {
    var W = 720, H = 440, V0 = [360, 230], L = 90;
    function interior(n) { return 180 * (n - 2) / n; }
    var COL = ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#264653', '#8ab17d', '#c77dff', '#5aa9e6'];
    function poli(V, n, t0) { var a = interior(n) * PI / 180, P = [V], ang = t0, p = V; for (var i = 1; i < n; i++) { p = [p[0] + L * Math.cos(ang), p[1] - L * Math.sin(ang)]; P.push(p); ang += PI - a; } return P; }
    crear(raiz, {
      id: '4-5', icono: '🐝', titulo: 'Recorrido: el panal', sub: 'Descubra qué polígonos regulares cubren el piso · unos 8 minutos',
      tema: { osc: '#3a2a08', osc2: '#5c4410', lienzo: '#f6e7b8', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { n: 5 }; },
      dibujar: function (g, st) {
        var n = st.n, a = interior(n), k = Math.floor(360 / a + 1e-9), sobra = 360 - k * a, t = 0, i;
        for (i = 0; i < k + (sobra > 1e-6 ? 1 : 0); i++) {
          var P = poli(V0, n, t * PI / 180); var extra = i === k;
          g.save(); if (extra) g.globalAlpha = .45;
          D.pol(g, P, extra ? '#d1495b' : COL[i % COL.length], { borde: extra ? '#8a1c26' : '#5c4410', lw: 2, blur: 8 });
          g.restore(); t += a;
        }
        if (sobra > 1e-6) { D.burbuja(g, 'quedan ' + fmt(sobra, 1) + '° sin cubrir: la siguiente baldosa se monta', V0[0], 30, '#8a1c26'); }
        else D.burbuja(g, '¡Sin huecos! ' + k + ' baldosas en cada vértice', V0[0], 30, '#2a9d5c');
        D.punto(g, V0, '#222', 5);
        if (st.etapa >= 1) D.burbuja(g, n + ' lados · ángulo interior ' + fmt(a, 1) + '° · 360 ÷ ' + fmt(a, 1) + ' = ' + fmt(360 / a, 2), W / 2, H - 22, '#5c4410');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Las abejas hacen sus panales con hexágonos. Queremos embaldosar un piso con baldosas iguales de un solo polígono regular, sin huecos ni encimarlas, juntando varias en cada vértice.</p>'); E.apuesta('¿Con qué polígonos regulares se puede?', [['tres', 'Solo con triángulos, cuadrados y hexágonos'], ['todos', 'Con todos'], ['cuad', 'Solo con cuadrados']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Elija el número de lados y mire si las baldosas cierran alrededor de un vértice. <b>Anote tres polígonos.</b></p>'); var f = E.fila(); [3, 4, 5, 6, 7, 8, 10, 12].forEach(function (n) { E.boton(n + ' lados', function () { st.n = n; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['lados', 'ángulo interior', '360 ÷ ángulo', '¿cierra?'], fila: function (st) { var a = interior(st.n); return [st.n, fmt(a, 1) + '°', fmt(360 / a, 2), Math.abs(360 / a - Math.round(360 / a)) < 1e-9 ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [st.n]; }, minSep: .5 }); },
        function (E) {
          E.pregunta('¿Qué debe cumplir el ángulo interior para que cierre?', [['div', 'Que 360° sea un múltiplo exacto de él'], ['agudo', 'Que sea agudo'], ['par', 'Que el polígono tenga un número par de lados']], {
            correcta: 'div', ok: '¡Eso! Y eso solo pasa con 3, 4 y 6 lados:', mal: 'Mire la columna 360 ÷ ángulo.',
            alAcertar: function () { E.prueba(['El ángulo interior de un polígono regular de <i>n</i> lados mide (<i>n</i> − 2) · 180° ÷ <i>n</i>.', 'Alrededor de un vértice tienen que caber exactamente <i>k</i> ángulos: <i>k</i> · (<i>n</i> − 2) · 180 ÷ <i>n</i> = 360, es decir, (<i>n</i> − 2)(<i>k</i> − 2) = 4.', 'Las únicas soluciones enteras con <i>n</i> ≥ 3 son <i>n</i> = 3 (<i>k</i> = 6), <i>n</i> = 4 (<i>k</i> = 4) y <i>n</i> = 6 (<i>k</i> = 3).']); } });
        },
        function (E) { E.teorema('e4-5-2', 'En un polígono regular de <i>n</i> lados, el ángulo central mide 360° ÷ <i>n</i> y cada ángulo interior (<i>n</i> − 2) · 180° ÷ <i>n</i>; la apotema es la distancia del centro a cada lado.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [3, 4, 5, 6, 8].forEach(function (n) { E.boton(n + ' lados', function () { st.n = n; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'El panal', txt: 'Elija el polígono de las abejas.', check: function (st) { return st.n === 6; }, ok: 'Tres hexágonos por vértice: 3 · 120° = 360°.' },
          { t: 'Ángulo central', txt: '¿Cuánto mide el ángulo central de un octágono regular?', pedir: 'ángulo =', unidad: '°', resp: 45, ok: '360 ÷ 8 = 45.' },
          { t: 'Ángulo interior', txt: '¿Cuánto mide cada ángulo interior de un decágono regular?', pedir: 'ángulo =', unidad: '°', resp: 144, ok: '8 · 180 ÷ 10 = 144.' }]); }
      ]
    });
  };

  /* =====================================================================
     5.6 · El lote (triangulación)
     ===================================================================== */
  R['areas-por-triangulacion'] = function (raiz) {
    var W = 720, H = 450, K = 40;
    function convexo(P) { var s = 0, n = P.length; for (var i = 0; i < n; i++) { var a = P[i], b = P[(i + 1) % n], c = P[(i + 2) % n], cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(cr) < 300) return false; if (!s) s = Math.sign(cr); else if (Math.sign(cr) !== s) return false; } return true; }
    var COL = ['#f4a261', '#2a9d8f', '#e9c46a', '#e76f51', '#8ab17d'];
    function cometa(st) { var c = [360, 230]; return [[c[0], c[1] - st.d2 / 2 * .6], [c[0] + st.d1 / 2, c[1]], [c[0], c[1] + st.d2 / 2 * 1.4], [c[0] - st.d1 / 2, c[1]]]; }
    crear(raiz, {
      id: '5-6', icono: '🌾', titulo: 'Recorrido: el lote', sub: 'Descubra cómo medir áreas partiendo en triángulos · unos 8 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { P: [[140, 360], [420, 400], [620, 260], [520, 80], [200, 120]], d1: 300, d2: 220 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        if (st.etapa >= 3) return [{ p: cometa(st)[1], col: '#ffd166', mover: function (q) { st.d1 = clamp((q[0] - 360) * 2, 80, 560); } }, { p: cometa(st)[2], col: '#ffd166', mover: function (q) { st.d2 = clamp((q[1] - 230) / .7, 80, 300); } }];
        return st.P.map(function (p, i) { return { p: p, col: '#ffd166', mover: function (q) { var o = st.P[i]; st.P[i] = [clamp(q[0], 30, W - 30), clamp(q[1], 40, H - 30)]; if (!convexo(st.P)) st.P[i] = o; } }; });
      },
      dibujar: function (g, st) {
        if (st.etapa >= 3) {
          var C = cometa(st);
          D.pol(g, C, '#e9c46a', { borde: '#8a6a12', lw: 2 }); D.seg(g, C[0], C[2], '#1d3557', 2.5); D.seg(g, C[1], C[3], '#1d3557', 2.5); D.ang(g, [360, 230], C[1], C[0], 14, '#1d3557', { recto: true });
          D.burbuja(g, 'd₁ = ' + fmt(st.d1 / K, 1) + '   d₂ = ' + fmt(st.d2 / K, 1) + '   área = ' + fmt(areaT(C) / K / K, 2) + '   d₁ · d₂ ÷ 2 = ' + fmt(st.d1 * st.d2 / 2 / K / K, 2), W / 2, 30, '#4a6a1c'); return;
        }
        var P = st.P, n = P.length, tot = 0;
        for (var i = 1; i < n - 1; i++) { var T = [P[0], P[i], P[i + 1]], a = areaT(T); tot += a; D.camino(g, T); g.fillStyle = rgba(COL[i % COL.length], .55); g.fill(); var c = G.cg(T); if (st.etapa >= 1) D.burbuja(g, fmt(a / K / K, 2), c[0], c[1], mezcla(COL[i % COL.length], '#000000', .35)); }
        for (i = 2; i < n - 1; i++) D.seg(g, P[0], P[i], '#fff', 2.5, [8, 5]);
        g.save(); g.strokeStyle = '#6b4a2b'; g.lineWidth = 3; D.camino(g, P); g.stroke(); g.restore();
        P.forEach(function (p) { g.save(); g.fillStyle = '#6b4a2b'; g.fillRect(p[0] - 4, p[1] - 12, 8, 16); g.restore(); });
        if (st.etapa >= 1) D.burbuja(g, 'área del lote = ' + fmt(tot / K / K, 2) + ' (en cientos de m²)', W / 2, 30, '#4a6a1c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un lote de cinco lados está cercado con postes. No es un rectángulo ni un triángulo: ¿cómo se mide su área?</p>'); E.apuesta('¿Cuál es la manera más segura de medir el área de este lote?', [['tri', 'Partirlo en triángulos y sumar sus áreas'], ['prod', 'Multiplicar dos de sus lados'], ['per', 'Medir el perímetro']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Las líneas blancas parten el lote en triángulos desde una esquina. Mueva los postes (el lote debe seguir siendo convexo). <b>Anote tres lotes.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['triángulos', 'suma de sus áreas'], fila: function (st) { var P = st.P, s = []; for (var i = 1; i < P.length - 1; i++) s.push(fmt(areaT([P[0], P[i], P[i + 1]]) / K / K, 2)); return [s.join(' + '), '<b>' + fmt(areaT(P) / K / K, 2) + '</b>']; }, sep: function (st) { return [st.P[1][0] / 20, st.P[3][1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('¿Por qué funciona partir en triángulos desde un vértice?', [['conv', 'En un polígono convexo, las diagonales desde un vértice quedan adentro y no se cruzan'], ['siempre', 'Porque cualquier línea parte el área en dos'], ['tri', 'Porque los triángulos tienen menos lados']], {
            correcta: 'conv', ok: '¡Eso! Así el polígono queda partido en <i>n</i> − 2 triángulos sin huecos ni encimes.', mal: 'Piense en qué pasa con las diagonales en un lote convexo.',
            alAcertar: function () { E.prueba(['En un polígono convexo de <i>n</i> lados, las diagonales desde un vértice lo parten en <i>n</i> − 2 triángulos.', 'Esos triángulos solo comparten lados: por el postulado del área, el área total es la suma de las áreas.', 'Caso especial útil: si las diagonales de un cuadrilátero son perpendiculares, cada diagonal lo parte en dos triángulos con base en ella. Sumando: <b>área = <i>d</i>₁ · <i>d</i>₂ ÷ 2</b>.']); } });
        },
        function (E) { E.teorema('e5-6-2', 'Si las diagonales de un cuadrilátero convexo son perpendiculares, su área es la mitad del producto de las diagonales: <i>d</i>₁ · <i>d</i>₂ ÷ 2. Vale para rombos y cometas.'); E.p('<p>Arriba hay una cometa: mueva sus diagonales y compare.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Cometa de 12', txt: 'Ajuste la cometa para que su área sea 12.', check: function (st) { return Math.abs(st.d1 * st.d2 / 2 / K / K - 12) < .15; }, ok: 'd₁ · d₂ = 24.' },
          { t: 'Rombo', txt: 'Un rombo tiene diagonales de 10 y 6. ¿Su área?', pedir: 'área =', resp: 30, ok: '10 · 6 ÷ 2 = 30.' },
          { t: 'Pentágono', txt: 'Un pentágono convexo se parte desde un vértice en triángulos de áreas 12, 15 y 9. ¿Área total?', pedir: 'área =', resp: 36, ok: '12 + 15 + 9 = 36.' }]); }
      ]
    });
  };

  /* =====================================================================
     6.1 · El plano de la casa (razones y proporciones)
     ===================================================================== */
  R['razones-y-proporciones'] = function (raiz) {
    var W = 720, H = 440;
    var CASA = [[0, 0, 10, 0], [10, 0, 10, 8], [10, 8, 0, 8], [0, 8, 0, 0], [6, 0, 6, 5], [0, 5, 6, 5], [6, 5, 6, 8]];
    function px(st, x, y) { var k = 2500 / st.esc; return [70 + x * k, 360 - y * k]; }
    crear(raiz, {
      id: '6-1', icono: '📐', titulo: 'Recorrido: el plano de la casa', sub: 'Descubra las razones y proporciones con una escala · unos 6 minutos',
      tema: { osc: '#132c4e', osc2: '#1f4e8c', lienzo: '#1f4e8c', acento: '#1f4e8c', oro: '#f2a541' },
      W: W, H: H, fondo: 'plano',
      estado: function () { return { esc: 100 }; },
      dibujar: function (g, st) {
        CASA.forEach(function (s, i) { var a = px(st, s[0], s[1]), b = px(st, s[2], s[3]); D.seg(g, a, b, '#ffffff', i < 4 ? 4 : 2.5); });
        var a = px(st, 0, -0.7), b = px(st, 10, -0.7); D.seg(g, a, b, '#f2a541', 1.5); D.seg(g, [a[0], a[1] - 6], [a[0], a[1] + 6], '#f2a541', 1.5); D.seg(g, [b[0], b[1] - 6], [b[0], b[1] + 6], '#f2a541', 1.5);
        var lp = 1000 / st.esc / 2.5;
        D.rotulo(g, 'en el plano: ' + fmt(lp * 2.5, 1) + ' cm  ·  en la realidad: 10 m', (a[0] + b[0]) / 2, a[1] + 18, '#f2a541', 13, 700);
        D.rotulo(g, 'sala', px(st, 3, 2.5)[0], px(st, 3, 2.5)[1], '#cfe0ff', 14, 600); D.rotulo(g, 'cocina', px(st, 8, 4)[0], px(st, 8, 4)[1], '#cfe0ff', 14, 600); D.rotulo(g, 'alcoba', px(st, 3, 6.5)[0], px(st, 3, 6.5)[1], '#cfe0ff', 14, 600);
        D.burbuja(g, 'escala 1 : ' + st.esc, 110, 34, '#f2a541', '#2b1a00');
        if (st.prueba >= 2) D.burbuja(g, 'a ÷ b = c ÷ d  ⇔  a · d = b · c', W / 2 + 60, 34, '#ffffff', '#132c4e');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Este es el plano de una casa de 10 m por 8 m. La <b>escala</b> 1 : 100 quiere decir que 1 cm del plano son 100 cm de la casa real.</p>'); E.apuesta('En un plano a escala 1 : 50, una pared dibujada de 4 cm, ¿cuánto mide de verdad?', [['2', '2 m'], ['20', '20 cm'], ['50', '50 cm']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie la escala y mire cómo cambia el dibujo de la misma casa. <b>Anote tres escalas.</b></p>'); var f = E.fila(); [50, 75, 100, 125, 200].forEach(function (e) { E.boton('1 : ' + e, function () { st.esc = e; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['escala', 'fachada en el plano', 'fachada real', 'plano ÷ real'], fila: function (st) { var cm = 1000 / st.esc; return ['1 : ' + st.esc, fmt(cm, 1) + ' cm', '1000 cm', '<b>' + fmt(cm / 1000, 4) + '</b>']; }, sep: function (st) { return [st.esc / 10]; }, minSep: 1 }); },
        function (E) {
          E.pregunta('La razón plano ÷ real es siempre 1 ÷ escala. Si a ÷ b = c ÷ d, ¿qué otra igualdad se cumple?', [['cruz', 'a · d = b · c (producto de extremos igual al de medios)'], ['suma', 'a + d = b + c'], ['resta', 'a − b = c − d']], {
            correcta: 'cruz', ok: '¡Eso! Es la herramienta para despejar cualquier término:', mal: 'Pruebe con 2 ÷ 4 = 3 ÷ 6.',
            alAcertar: function () { E.prueba(['Una <b>razón</b> compara dos cantidades por cociente; una <b>proporción</b> es una igualdad de razones: <i>a</i> ÷ <i>b</i> = <i>c</i> ÷ <i>d</i>.', 'Multiplicando ambos lados por <i>b d</i>: <b><i>a d</i> = <i>b c</i></b>. Con eso se despeja el término que falte.', 'También: <i>a</i> ÷ <i>b</i> = (<i>a</i> + <i>c</i>) ÷ (<i>b</i> + <i>d</i>), y se pueden alternar los medios: <i>a</i> ÷ <i>c</i> = <i>b</i> ÷ <i>d</i>.']); } });
        },
        function (E) { E.teorema('e6-1-2', 'Si <i>a</i> ÷ <i>b</i> = <i>c</i> ÷ <i>d</i>, entonces <i>a d</i> = <i>b c</i>, <i>a</i> ÷ <i>c</i> = <i>b</i> ÷ <i>d</i>, y (<i>a</i> ± <i>b</i>) ÷ <i>b</i> = (<i>c</i> ± <i>d</i>) ÷ <i>d</i>, entre otras.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [50, 75, 100, 125, 200].forEach(function (e) { E.boton('1 : ' + e, function () { st.esc = e; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Fachada de 20 cm', txt: 'Elija la escala en la que la fachada de 10 m mide 20 cm en el plano.', check: function (st) { return st.esc === 50; }, ok: '1000 ÷ 50 = 20 cm.' },
          { t: 'Al plano', txt: 'Escala 1 : 50. Una pared real de 6 m, ¿cuántos centímetros mide en el plano?', pedir: 'plano =', unidad: 'cm', resp: 12, ok: '600 ÷ 50 = 12.' },
          { t: 'Despeje', txt: '<i>a</i> ÷ 3 = 8 ÷ 12. ¿Cuánto vale <i>a</i>?', pedir: 'a =', resp: 2, ok: '12a = 24.' }]); }
      ]
    });
  };

  /* =====================================================================
     6.5 · El anillo de la carpa (Ceva)
     ===================================================================== */
  R['los-teoremas-de-menelao-y-de-ceva'] = function (raiz) {
    var W = 720, H = 450, A = [360, 50], B = [90, 400], C = [640, 400];
    function inter(P, V, a, b) { var d = G.s(P, V), e = G.s(b, a), den = d[0] * e[1] - d[1] * e[0], t = ((a[0] - V[0]) * e[1] - (a[1] - V[1]) * e[0]) / den; return G.a(V, G.k(d, t)); }
    function pies(st) { var P = st.P; return { D: inter(P, A, B, C), E: inter(P, B, C, A), F: inter(P, C, A, B) }; }
    function razones(st) { var p = pies(st); return [G.d(B, p.D) / G.d(p.D, C), G.d(C, p.E) / G.d(p.E, A), G.d(A, p.F) / G.d(p.F, B)]; }
    function dentro(p) { var s = Math.sign(G.area([A, B, C])); return [[A, B], [B, C], [C, A]].every(function (e) { return Math.sign(G.area([e[0], e[1], p])) === s && G.d(p, G.pie(p, e[0], e[1])) > 18; }); }
    crear(raiz, {
      id: '6-5', icono: '⛺', titulo: 'Recorrido: el anillo de la carpa', sub: 'Descubra el teorema de Ceva · unos 8 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 430 },
      estado: function () { return { P: [330, 280] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: st.P, col: '#d1495b', mover: function (q) { if (dentro(q)) st.P = q; } }]; },
      dibujar: function (g, st) {
        var p = pies(st), P = st.P, r = razones(st);
        D.pol(g, [A, B, C], '#f6d6a8', { borde: '#8a6a3a', lw: 3 });
        if (st.prueba >= 1) { D.tinte(g, [A, B, P], 'rgba(46,134,171,.3)'); D.tinte(g, [A, C, P], 'rgba(231,111,81,.3)'); }
        [[A, p.D, '#d1495b'], [B, p.E, '#2e86ab'], [C, p.F, '#2a9d5c']].forEach(function (s) { g.save(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.beginPath(); g.moveTo(s[0][0] + 2, s[0][1] + 3); g.lineTo(s[1][0] + 2, s[1][1] + 3); g.stroke(); g.restore(); D.seg(g, s[0], s[1], s[2], 3); });
        g.save(); g.strokeStyle = '#b8860b'; g.lineWidth = 5; g.beginPath(); g.arc(P[0], P[1], 9, 0, 7); g.stroke(); g.restore();
        [A, B, C].forEach(function (v) { D.punto(g, v, '#5c421f', 6); });
        [['A', A, [0, -18]], ['B', B, [-16, 14]], ['C', C, [16, 14]], ['D', p.D, [0, 22]], ['E', p.E, [18, -4]], ['F', p.F, [-18, -4]]].forEach(function (v) { D.etq(g, v[0], v[1][0] + v[2][0], v[1][1] + v[2][1], '#2b1d0e', 20); });
        if (st.etapa >= 1) { D.burbuja(g, 'BD/DC = ' + fmt(r[0], 2), 110, 30, '#d1495b'); D.burbuja(g, 'CE/EA = ' + fmt(r[1], 2), 250, 30, '#2e86ab'); D.burbuja(g, 'AF/FB = ' + fmt(r[2], 2), 390, 30, '#2a9d5c'); D.burbuja(g, 'producto = ' + fmt(r[0] * r[1] * r[2], 3), 560, 30, '#1d3557'); }
        if (st.prueba >= 1) D.burbuja(g, 'BD ÷ DC = área ABP ÷ área ACP', W / 2, 64, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una carpa triangular se tensa con tres cuerdas que salen de las esquinas, pasan por un mismo anillo y llegan al lado opuesto. Cada cuerda parte su lado en dos tramos.</p>'); E.apuesta('Si se mueve el anillo, ¿qué pasa con el producto de las tres razones BD/DC · CE/EA · AF/FB?', [['uno', 'Siempre da 1'], ['cambia', 'Cambia con el anillo'], ['tres', 'Siempre da 3']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el anillo. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['BD/DC', 'CE/EA', 'AF/FB', 'producto'], fila: function (st) { var r = razones(st); return [fmt(r[0], 2), fmt(r[1], 2), fmt(r[2], 2), '<b>' + fmt(r[0] * r[1] * r[2], 3) + '</b>']; }, sep: function (st) { return [st.P[0] / 20, st.P[1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('¿Por qué el producto siempre es 1?', [['areas', 'Cada razón es un cociente de áreas, y al multiplicarlas todo se cancela'], ['sim', 'Por simetría'], ['med', 'Porque son medianas']], {
            correcta: 'areas', ok: '¡Eso! La prueba con áreas:', mal: 'Las cuerdas no tienen por qué ser medianas.',
            alAcertar: function () { E.prueba(['Los triángulos <i>ABD</i> y <i>ADC</i> tienen la misma altura desde <i>A</i>; lo mismo <i>PBD</i> y <i>PDC</i>. Restando: <i>BD</i> ÷ <i>DC</i> = área(<i>ABP</i>) ÷ área(<i>ACP</i>).', 'Igual: <i>CE</i> ÷ <i>EA</i> = área(<i>BCP</i>) ÷ área(<i>BAP</i>) y <i>AF</i> ÷ <i>FB</i> = área(<i>CAP</i>) ÷ área(<i>CBP</i>).', 'Al multiplicar las tres, cada área aparece una vez arriba y una vez abajo: el producto es <b>1</b>. Y el recíproco también vale: si el producto es 1, las tres cuerdas pasan por un mismo punto.']); } });
        },
        function (E) { E.teorema('e6-5-2', 'Teorema de Ceva: las cevianas <i>AD</i>, <i>BE</i> y <i>CF</i> son concurrentes si y solo si (<i>BD</i>/<i>DC</i>)(<i>CE</i>/<i>EA</i>)(<i>AF</i>/<i>FB</i>) = 1.'); E.p('<p>Su pariente, el teorema de Menelao (6.5.1), dice cuándo tres puntos sobre los lados (o sus prolongaciones) son <b>colineales</b>.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Las medianas', txt: 'Ponga el anillo donde las tres razones valen 1.', check: function (st) { return razones(st).every(function (x) { return Math.abs(x - 1) < .03; }); }, ok: 'Las cuerdas son las medianas y el anillo, el baricentro.' },
          { t: 'Calcule', txt: 'BD/DC = 4 y CE/EA = 1/2. Para que las cevianas concurran, ¿cuánto debe valer AF/FB?', pedir: 'AF/FB =', resp: .5, tol: .01, ok: '4 · ½ · x = 1 da x = ½.' }]); }
      ]
    });
  };

  /* =====================================================================
     6.7 · El marco que se deforma (ley del paralelogramo)
     ===================================================================== */
  R['heron-el-paralelogramo-y-las-desigualdades-cuadraticas'] = function (raiz) {
    var W = 720, H = 440, A = [150, 360], LA = 300, LB = 180, K = 60;
    function v(st) { var B = [A[0] + LA, A[1]], Dd = [A[0] + LB * Math.cos(st.th), A[1] - LB * Math.sin(st.th)], C = G.a(B, G.s(Dd, A)); return { A: A, B: B, C: C, D: Dd }; }
    crear(raiz, {
      id: '6-7', icono: '🔧', titulo: 'Recorrido: el marco que se deforma', sub: 'Descubra la ley del paralelogramo · unos 6 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { th: 1.1 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: v(st).D, col: '#ffd166', mover: function (q) { st.th = clamp(Math.atan2(A[1] - q[1], q[0] - A[0]), .25, PI - .25); } }]; },
      dibujar: function (g, st) {
        var p = v(st), d1 = G.d(p.A, p.C) / K, d2 = G.d(p.B, p.D) / K, a = LA / K, b = LB / K;
        D.seg(g, p.A, p.C, '#d1495b', 3, [8, 5]); D.seg(g, p.B, p.D, '#2e86ab', 3, [8, 5]);
        varilla(g, p.A, p.B, '#b0b7bf'); varilla(g, p.B, p.C, '#b0b7bf'); varilla(g, p.C, p.D, '#b0b7bf'); varilla(g, p.D, p.A, '#b0b7bf');
        [p.A, p.B, p.C, p.D].forEach(function (q) { g.save(); g.fillStyle = '#3d4248'; g.beginPath(); g.arc(q[0], q[1], 7, 0, 7); g.fill(); g.restore(); });
        D.etq(g, 'A', A[0] - 16, A[1] + 16, '#fff3e0', 20, 'rgba(40,20,5,.7)'); D.etq(g, 'B', p.B[0] + 16, p.B[1] + 16, '#fff3e0', 20, 'rgba(40,20,5,.7)'); D.etq(g, 'C', p.C[0] + 16, p.C[1] - 10, '#fff3e0', 20, 'rgba(40,20,5,.7)'); D.etq(g, 'D', p.D[0] - 16, p.D[1] - 10, '#fff3e0', 20, 'rgba(40,20,5,.7)');
        if (st.etapa >= 1) { D.burbuja(g, 'lados a = ' + fmt(a, 1) + ', b = ' + fmt(b, 1), 140, 30, '#5c636b'); D.burbuja(g, 'AC = ' + fmt(d1, 2) + '   BD = ' + fmt(d2, 2), 340, 30, '#1d3557'); D.burbuja(g, 'AC² + BD² = ' + fmt(d1 * d1 + d2 * d2, 2), 560, 30, '#8a3f1d'); }
        if (st.prueba >= 2) D.burbuja(g, '2(a² + b²) = ' + fmt(2 * (a * a + b * b), 2), 560, 62, '#2a9d5c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un marco de cuatro barras articuladas siempre es un paralelogramo de lados <i>a</i> = 5 y <i>b</i> = 3. Al deformarlo, una diagonal crece y la otra se encoge.</p>'); E.apuesta('Al deformar el marco, ¿qué se mantiene igual?', [['cuad', 'La suma de los cuadrados de las diagonales'], ['suma', 'La suma de las diagonales'], ['nada', 'Nada']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Deforme el marco moviendo <i>D</i>. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['AC', 'BD', 'AC + BD', 'AC² + BD²'], fila: function (st) { var p = v(st), d1 = G.d(p.A, p.C) / K, d2 = G.d(p.B, p.D) / K; return [fmt(d1, 2), fmt(d2, 2), fmt(d1 + d2, 2), '<b>' + fmt(d1 * d1 + d2 * d2, 2) + '</b>']; }, sep: function (st) { return [st.th * 10]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('AC² + BD² siempre da 68. ¿De dónde sale ese número, con a = 5 y b = 3?', [['2', '2(a² + b²) = 2(25 + 9)'], ['ab', '(a + b)² + 4'], ['nada', 'Es casualidad']], {
            correcta: '2', ok: '¡Eso! La ley del paralelogramo:', mal: 'Pruebe con los cuadrados de los lados.',
            alAcertar: function () { E.prueba(['Por la proyección de un lado (Teorema 6.7.1): <i>AC</i>² = <i>a</i>² + <i>b</i>² + 2<i>a</i>·<i>p</i>, donde <i>p</i> es la proyección de <i>AD</i> sobre <i>AB</i>.', 'En el otro triángulo el ángulo es el suplemento, y la proyección cambia de signo: <i>BD</i>² = <i>a</i>² + <i>b</i>² − 2<i>a</i>·<i>p</i>.', 'Sumando: <b><i>AC</i>² + <i>BD</i>² = 2(<i>a</i>² + <i>b</i>²)</b>. De aquí salen la longitud de la mediana (Apolonio) y la fórmula de Herón.']); } });
        },
        function (E) { E.teorema('e6-7-4', 'En todo paralelogramo, la suma de los cuadrados de las diagonales es igual a la suma de los cuadrados de los cuatro lados.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Diagonales iguales', txt: 'Deforme el marco hasta que las diagonales sean iguales.', check: function (st) { return Math.abs(st.th - PI / 2) < .01; }, ok: 'Es un rectángulo: cada diagonal mide √34.' },
          { t: 'Otra diagonal', txt: 'Paralelogramo de lados 5 y 7 con una diagonal de 8. ¿Cuánto vale el cuadrado de la otra?', pedir: 'BD² =', resp: 84, ok: '2(25 + 49) − 64 = 84.' },
          { t: 'Herón', txt: 'Un triángulo tiene lados 13, 14 y 15. ¿Su área? (s = 21; área = √(s(s − a)(s − b)(s − c)))', pedir: 'área =', resp: 84, ok: '√(21 · 8 · 7 · 6) = 84.' }]); }
      ]
    });
  };

  /* =====================================================================
     7.1 · La cabra atada (circunferencia y sus elementos)
     ===================================================================== */
  R['definicion-y-elementos'] = function (raiz) {
    var W = 720, H = 450, O = [340, 240], RR = 170, K = 34;
    function cabra(g, p, ang) { g.save(); g.translate(p[0], p[1]); g.rotate(ang); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(3, 5, 22, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f3f0e8'; g.beginPath(); g.ellipse(0, 0, 20, 11, 0, 0, 7); g.fill(); g.strokeStyle = '#bdb6a6'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#e8e2d4'; g.beginPath(); g.ellipse(22, 0, 9, 7, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#7a6a50'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24, -5); g.lineTo(30, -10); g.moveTo(24, 5); g.lineTo(30, 10); g.stroke(); g.restore(); }
    crear(raiz, {
      id: '7-1', icono: '🐐', titulo: 'Recorrido: la cabra atada', sub: 'Descubra la circunferencia y sus elementos · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { P: [430, 200], X: [O[0] - RR, O[1]], Y: [O[0] + 120, O[1] - 120] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        if (st.etapa >= 3) return [st.X, st.Y].map(function (q, i) { return { p: q, col: '#ffd166', mover: function (x) { var t = Math.atan2(x[1] - O[1], x[0] - O[0]); var pp = [O[0] + RR * Math.cos(t), O[1] + RR * Math.sin(t)]; if (i) st.Y = pp; else st.X = pp; } }; });
        return [{ p: st.P, col: '#ffffff', mover: function (x) { var d = G.s(x, O), n = Math.hypot(d[0], d[1]); if (n > RR) d = G.k(d, RR / n); st.P = G.a(O, d); } }];
      },
      dibujar: function (g, st) {
        var P = st.P, dd = G.d(P, O), tensa = dd > RR - 2;
        g.save(); g.fillStyle = 'rgba(120,90,40,.35)'; g.beginPath(); g.arc(O[0], O[1], RR, 0, 7); g.fill(); g.restore();
        for (var i = 0; i < 160; i++) { var a = rnd(i) * 2 * PI, r = Math.sqrt(rnd(i + 3)) * (RR - 6), q = [O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]; g.fillStyle = 'rgba(200,170,90,.5)'; g.fillRect(q[0], q[1], 2, 2); }
        g.save(); g.strokeStyle = 'rgba(60,40,10,.6)'; g.setLineDash([5, 6]); g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], RR, 0, 7); g.stroke(); g.restore();
        if (st.etapa >= 3) {
          D.seg(g, st.X, st.Y, '#d1495b', 3); var opX = G.a(O, G.s(O, st.X)); D.seg(g, st.X, opX, '#2e86ab', 2, [6, 5]);
          D.burbuja(g, 'cuerda XY = ' + fmt(G.d(st.X, st.Y) / K, 2) + ' m   ·   diámetro = ' + fmt(2 * RR / K, 2) + ' m', W / 2, 30, '#1d3557');
          D.etq(g, 'X', st.X[0] - 16, st.X[1], '#fff', 20, 'rgba(0,0,0,.5)'); D.etq(g, 'Y', st.Y[0] + 16, st.Y[1], '#fff', 20, 'rgba(0,0,0,.5)');
        } else {
          g.save(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(O[0], O[1]); if (tensa) g.lineTo(P[0], P[1]); else g.quadraticCurveTo((O[0] + P[0]) / 2, (O[1] + P[1]) / 2 + (RR - dd) * .4, P[0], P[1]); g.stroke(); g.restore();
          cabra(g, P, Math.atan2(P[1] - O[1], P[0] - O[0]));
          if (st.etapa >= 1) D.burbuja(g, 'distancia a la estaca = ' + fmt(dd / K, 2) + ' m' + (tensa ? ' (cuerda tensa)' : ''), W / 2, 30, tensa ? '#2a9d5c' : '#4a6a1c');
          if (st.prueba >= 1) { var Aa = [O[0] + RR * Math.cos(2.4), O[1] + RR * Math.sin(2.4)], Bb = [O[0] + RR * Math.cos(.3), O[1] + RR * Math.sin(.3)]; D.tinte(g, [Aa, O, Bb], 'rgba(209,73,91,.25)'); D.seg(g, Aa, Bb, '#d1495b', 3); D.seg(g, Aa, O, '#555', 2); D.seg(g, O, Bb, '#555', 2); }
        }
        g.save(); g.fillStyle = '#6b4a2b'; g.fillRect(O[0] - 4, O[1] - 14, 8, 18); g.restore(); D.etq(g, 'O', O[0] - 16, O[1] + 14, '#2a2a10', 19, 'rgba(255,255,255,.8)');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una cabra está atada a una estaca <i>O</i> con una cuerda de 5 m. Come todo el pasto que alcanza.</p>'); E.apuesta('¿Qué forma tiene la zona que la cabra deja pelada?', [['circ', 'Un círculo'], ['cuad', 'Un cuadrado'], ['elip', 'Una elipse']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Lleve la cabra lo más lejos que pueda en varias direcciones. <b>Anote tres puntos</b> con la cuerda tensa.</p>'); E.anotar({ boton: '📌 Anotar', valido: function (st) { return G.d(st.P, O) > RR - 2 ? null : 'Tense la cuerda: lleve la cabra hasta el borde.'; }, cols: ['dirección', 'distancia a O'], fila: function (st) { return [fmt(((Math.atan2(O[1] - st.P[1], st.P[0] - O[0]) * 180 / PI) + 360) % 360, 0) + '°', '<b>' + fmt(G.d(st.P, O) / K, 2) + ' m</b>']; }, sep: function (st) { return [st.P[0] / 20, st.P[1] / 20]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('El borde es la circunferencia de centro O y radio 5 m. ¿Cuál es el segmento más largo que une dos puntos del borde?', [['diam', 'El diámetro: el que pasa por el centro'], ['cual', 'Cualquiera: todos miden igual'], ['rad', 'El radio']], {
            correcta: 'diam', ok: '¡Eso! Por la desigualdad triangular:', mal: 'Pruebe a trazar varias cuerdas.',
            alAcertar: function () { E.prueba(['Una <b>cuerda</b> une dos puntos <i>A</i>, <i>B</i> de la circunferencia. Si no pasa por <i>O</i>, se forma el triángulo <i>AOB</i>.', 'Por la desigualdad triangular, <i>AB</i> < <i>AO</i> + <i>OB</i> = 2<i>r</i>.', 'Solo cuando la cuerda pasa por el centro mide 2<i>r</i>: el <b>diámetro</b> es la cuerda más larga.']); } });
        },
        function (E) { E.teorema('e7-1-2', 'En una circunferencia de centro <i>O</i> y radio <i>r</i>: un radio une <i>O</i> con un punto de ella, una cuerda une dos de sus puntos, y un diámetro es una cuerda que pasa por <i>O</i> y mide 2<i>r</i>.'); E.p('<p>Mueva los extremos <i>X</i> y <i>Y</i> de la cuerda roja; la azul es el diámetro por <i>X</i>.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Cuerda máxima', txt: 'Haga que la cuerda roja sea un diámetro.', check: function (st) { return G.d(st.X, st.Y) > 2 * RR - 1; }, ok: 'Mide 2r = 10 m.' },
          { t: 'Igual al radio', txt: 'Haga una cuerda que mida exactamente lo mismo que el radio (5 m).', check: function (st) { return Math.abs(G.d(st.X, st.Y) - RR) < 1.5; }, ok: 'El triángulo XOY es equilátero: abarca 60°.' },
          { t: 'Pasto', txt: 'Con la cuerda de 5 m, ¿cuántos m² de pasto alcanza la cabra? (π ≈ 3,14)', pedir: 'área =', unidad: 'm²', resp: 78.5, tol: .3, ok: '3,14 · 25 = 78,5.' }]); }
      ]
    });
  };

  /* =====================================================================
     7.7 · Los aspersores (posiciones de dos circunferencias)
     ===================================================================== */
  R['posiciones-relativas-de-dos-circunferencias'] = function (raiz) {
    var W = 720, H = 450, O1 = [240, 230], K = 30;
    function pos(st) { var d = G.d(O1, st.O2), s = st.r1 + st.r2, df = Math.abs(st.r1 - st.r2); if (d < .5 && df < .5) return 'coinciden'; if (d > s + 1) return 'exteriores'; if (Math.abs(d - s) <= 1) return 'tangentes exteriores'; if (d > df + 1) return 'secantes'; if (Math.abs(d - df) <= 1) return 'tangentes interiores'; return 'una dentro de la otra'; }
    function agua(g, c, r, col) { var gr = g.createRadialGradient(c[0], c[1], 6, c[0], c[1], r); gr.addColorStop(0, rgba(col, .55)); gr.addColorStop(1, rgba(col, .2)); g.save(); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke(); g.restore(); g.save(); g.fillStyle = '#4b5563'; g.beginPath(); g.arc(c[0], c[1], 7, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: '7-7', icono: '💦', titulo: 'Recorrido: los aspersores', sub: 'Descubra las posiciones de dos circunferencias · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { O2: [520, 250], r1: 150, r2: 90 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: st.O2, col: '#ffffff', mover: function (q) { st.O2 = [clamp(q[0], 40, W - 40), clamp(q[1], 40, H - 40)]; } }, { p: [st.O2[0] + st.r2, st.O2[1]], col: '#5aa9e6', mover: function (q) { st.r2 = clamp(q[0] - st.O2[0], 30, 210); } }];
      },
      dibujar: function (g, st) {
        var d = G.d(O1, st.O2), p = pos(st);
        agua(g, O1, st.r1, '#2e86ab'); agua(g, st.O2, st.r2, '#5aa9e6');
        D.seg(g, O1, st.O2, '#1d3557', 2, [6, 5]);
        D.etq(g, 'O₁', O1[0] - 20, O1[1] - 14, '#0f2340', 19, 'rgba(255,255,255,.8)'); D.etq(g, 'O₂', st.O2[0] + 22, st.O2[1] - 14, '#0f2340', 19, 'rgba(255,255,255,.8)');
        if (st.etapa >= 1) { D.burbuja(g, 'd = ' + fmt(d / K, 1) + '   r₁ = ' + fmt(st.r1 / K, 1) + '   r₂ = ' + fmt(st.r2 / K, 1), 190, 30, '#1d3557'); D.burbuja(g, p, 520, 30, /tangentes/.test(p) ? '#c47800' : '#4a6a1c'); }
        if (st.prueba >= 2) D.burbuja(g, '|r₁ − r₂| ≤ d ≤ r₁ + r₂  ⇔  se cortan o se tocan', W / 2, H - 22, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos aspersores riegan círculos de radios <i>r</i>₁ y <i>r</i>₂. La distancia entre ellos es <i>d</i>.</p>'); E.apuesta('Radios de 5 m y 3 m, a 8 m de distancia. ¿Cómo quedan las zonas de riego?', [['tang', 'Se tocan en un solo punto'], ['sec', 'Se montan una sobre otra'], ['sep', 'Quedan separadas']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el segundo aspersor (blanco) y cambie su radio (azul). Busque las cinco posiciones posibles. <b>Anote tres.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['d', 'r₁ + r₂', '|r₁ − r₂|', 'posición'], fila: function (st) { var d = G.d(O1, st.O2); return [fmt(d / K, 1), fmt((st.r1 + st.r2) / K, 1), fmt(Math.abs(st.r1 - st.r2) / K, 1), '<b>' + pos(st) + '</b>']; }, sep: function (st) { return [G.d(O1, st.O2) / 20, st.r2 / 20]; }, minSep: 1.5 }); },
        function (E) {
          E.pregunta('¿Cuándo se cortan las dos circunferencias en dos puntos?', [['tri', 'Cuando |r₁ − r₂| < d < r₁ + r₂'], ['d', 'Cuando d < r₁'], ['siempre', 'Siempre que estén cerca']], {
            correcta: 'tri', ok: '¡Eso! Es otra vez la desigualdad triangular:', mal: 'Compare d con las dos columnas del medio.',
            alAcertar: function () { E.prueba(['Si las circunferencias se cortan en <i>P</i>, el triángulo <i>O</i>₁<i>O</i>₂<i>P</i> tiene lados <i>d</i>, <i>r</i>₁ y <i>r</i>₂.', 'Por la desigualdad triangular, |<i>r</i>₁ − <i>r</i>₂| < <i>d</i> < <i>r</i>₁ + <i>r</i>₂. En los casos de igualdad, el triángulo se aplana: son <b>tangentes</b>.', 'Si <i>d</i> > <i>r</i>₁ + <i>r</i>₂ quedan separadas; si <i>d</i> < |<i>r</i>₁ − <i>r</i>₂|, una queda dentro de la otra.']); } });
        },
        function (E) { E.teorema('e7-7-2', 'Dos circunferencias de radios <i>r</i>₁, <i>r</i>₂ y centros a distancia <i>d</i> se cortan en dos puntos si |<i>r</i>₁ − <i>r</i>₂| < <i>d</i> < <i>r</i>₁ + <i>r</i>₂; son tangentes si <i>d</i> = <i>r</i>₁ + <i>r</i>₂ o <i>d</i> = |<i>r</i>₁ − <i>r</i>₂|; y no se cortan en los demás casos.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Tangentes por fuera', txt: 'Ponga las zonas tangentes exteriores.', check: function (st) { return pos(st) === 'tangentes exteriores'; }, ok: 'd = r₁ + r₂.' },
          { t: 'Tangentes por dentro', txt: 'Ahora tangentes interiores.', check: function (st) { return pos(st) === 'tangentes interiores'; }, ok: 'd = |r₁ − r₂|.' },
          { t: 'Puntos comunes', txt: 'r₁ = 4, r₂ = 6 y d = 1. ¿Cuántos puntos comunes tienen?', pedir: 'puntos =', resp: 0, ok: '1 < |6 − 4| = 2: una está dentro de la otra.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
