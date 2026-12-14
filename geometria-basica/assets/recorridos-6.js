/* Geometría Básica — recorridos de 5.2, 5.3, 5.4, 6.4, 6.6, 7.2, 7.3 y 7.4 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; }
  function areaT(P) { return Math.abs(G.area(P)); }
  function distRecta(p, a, b) { return G.d(p, G.pie(p, a, b)); }

  var base = D.fondo;
  D.fondo = function (g, W, H, tipo, o) {
    if (tipo === 'cancha') {
      for (var i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#3f9a4a' : '#48a854'; g.fillRect(0, i * H / 10, W, H / 10 + 1); }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.strokeRect(20, 20, W - 40, H - 40);
      g.beginPath(); g.arc(W / 2, H - 20, 70, PI, 0); g.stroke();
      var v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,30,0,.2)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return;
    }
    return base.call(D, g, W, H, tipo, o);
  };

  /* =====================================================================
     5.2 · Cortar y pegar (área del paralelogramo y del triángulo)
     ===================================================================== */
  R['rectangulos-triangulos-y-paralelogramos'] = function (raiz) {
    var W = 720, H = 440, Y = 360, X = 170, K = 40;
    function v(st) { var A = [X, Y], B = [X + st.b, Y], Dd = [X + st.s, Y - st.h], C = [X + st.b + st.s, Y - st.h]; return { A: A, B: B, C: C, D: Dd }; }
    crear(raiz, {
      id: '5-2', icono: '✂️', titulo: 'Recorrido: cortar y pegar', sub: 'Descubra el área del paralelogramo y del triángulo · unos 8 minutos',
      tema: { osc: '#3a2016', osc2: '#5a3322', lienzo: '#f3e8d0', acento: '#9c3d1e', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { b: 280, h: 200, s: 110, corte: 0, mitad: 0 }; },
      alEntrar: function (i, st) { st.corte = 0; st.mitad = 0; },
      manijas: function (st) {
        if (st.etapa === 2 || st.corte) return [];
        var p = v(st);
        return [{ p: p.D, col: '#9c3d1e', mover: function (q) { st.s = Math.round(clamp(q[0] - X, 0, 200) / 10) * 10; st.h = Math.round(clamp(Y - q[1], 80, 300) / 20) * 20; } },
          { p: p.B, col: '#9c3d1e', mover: function (q) { st.b = Math.round(clamp(q[0] - X, 120, 360) / 20) * 20; } }];
      },
      dibujar: function (g, st) {
        var p = v(st), A = p.A, B = p.B, C = p.C, Dd = p.D, F = [Dd[0], Y], t = ease(st.corte);
        if (st.mitad > 0) {
          D.pol(g, [A, B, Dd], '#f6b26b', { borde: '#b8692a', lw: 2 });
          var m = G.m(B, Dd), ang = PI * ease(st.mitad);
          var rot = function (q) { var d = G.s(q, m); return [m[0] + d[0] * Math.cos(ang) - d[1] * Math.sin(ang), m[1] + d[0] * Math.sin(ang) + d[1] * Math.cos(ang)]; };
          D.pol(g, [A, B, Dd].map(rot), '#7fc8a9', { borde: '#2f7a5c', lw: 2, alfa: .9 });
          D.burbuja(g, 'triángulo = la mitad: b · h ÷ 2', W / 2, 30, '#2f7a5c');
        } else {
          D.pol(g, [F, B, C, Dd], '#f6b26b', { borde: '#b8692a', lw: 2 });
          D.pol(g, [A, F, Dd].map(function (q) { return [q[0] + st.b * t, q[1]]; }), '#f6b26b', { borde: '#b8692a', lw: 2, blur: st.corte > 0 && st.corte < 1 ? 18 : 10, dy: st.corte > 0 && st.corte < 1 ? 12 : 6 });
          if (st.corte === 0) D.tinte(g, [A, F, Dd], 'rgba(184,105,42,.12)');
        }
        D.seg(g, Dd, F, '#1d3557', 2, [6, 5]); D.ang(g, F, B, Dd, 14, '#1d3557', { recto: true });
        D.etq(g, 'h', F[0] - 14, (Y + Dd[1]) / 2, '#1d3557', 20); D.etq(g, 'b', (A[0] + B[0]) / 2, Y + 24, '#7a3418', 20);
        if (st.etapa >= 1) { D.burbuja(g, 'b = ' + fmt(st.b / K, 1) + '   h = ' + fmt(st.h / K, 1), 160, 30, '#9c3d1e'); if (!st.mitad) D.burbuja(g, 'área = b · h = ' + fmt(st.b * st.h / K / K, 2), 520, 30, '#1d3557'); }
        if (st.corte >= 1) D.burbuja(g, '¡Un rectángulo de b por h!', W / 2, 64, '#2a9d5c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un paralelogramo de cartulina tiene base <i>b</i> y altura <i>h</i> (la distancia entre los lados paralelos, no el lado inclinado).</p>'); E.apuesta('Si se inclina más sin cambiar la base ni la altura, ¿qué le pasa a su área?', [['igual', 'No cambia'], ['crece', 'Crece, porque el lado se alarga'], ['baja', 'Disminuye']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el vértice de arriba (inclinación y altura) y el extremo de la base. <b>Anote tres paralelogramos</b>, dos con la misma base y altura pero distinta inclinación.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['b', 'h', 'lado inclinado', 'área'], fila: function (st) { return [fmt(st.b / K, 1), fmt(st.h / K, 1), fmt(Math.hypot(st.s, st.h) / K, 2), '<b>' + fmt(st.b * st.h / K / K, 2) + '</b>']; }, sep: function (st) { return [st.s / 10, st.h / 10, st.b / 10]; }, minSep: 1 }); },
        function (E, st) {
          E.p('<p>Corte por la altura el triángulo de la izquierda y páselo al otro lado.</p>');
          var b = E.boton('✂️ Cortar y pasar el triángulo', function () {
            b.remove();
            E.animar(1800, function (t) { st.corte = t; }, function () {
              st.corte = 1;
              E.pregunta('¿En qué se convirtió el paralelogramo?', [['rect', 'En un rectángulo de base b y altura h'], ['cuad', 'En un cuadrado'], ['otro', 'En otro paralelogramo']], {
                correcta: 'rect', ok: '¡Así es! Con la misma área de antes.', mal: 'Mire los cuatro ángulos de la figura nueva.',
                alAcertar: function () { E.prueba(['El corte por la altura forma un triángulo rectángulo.', 'Ese triángulo encaja exactamente al otro lado (es congruente con el hueco): el área no cambia.', 'Queda un rectángulo de base <i>b</i> y altura <i>h</i>: <b>área del paralelogramo = <i>b</i> · <i>h</i></b>.', 'Y una diagonal parte el paralelogramo en dos triángulos congruentes: <b>área del triángulo = <i>b</i> · <i>h</i> ÷ 2</b>.'], function (caja) {
                  E.boton('▶ Ver la mitad', function () { st.corte = 0; E.animar(1500, function (t) { st.mitad = t; }); }, '', caja); E.boton('Ver el teorema →', function () { E.ir(3); }, 'prim', caja); }); } });
            });
          }, 'prim');
        },
        function (E) { E.teorema('e5-2-4', 'El área de un triángulo es la mitad del producto de una base por la altura correspondiente: <i>b</i> · <i>h</i> ÷ 2. La de un paralelogramo es <i>b</i> · <i>h</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Área 24', txt: 'Con base 6, logre un paralelogramo de área 24.', check: function (st) { return st.b === 240 && st.h === 160; }, ok: 'h = 24 ÷ 6 = 4, con la inclinación que quiera.' },
          { t: 'Triángulo', txt: 'Un triángulo tiene base 10 y altura 7. ¿Su área?', pedir: 'área =', resp: 35, ok: '10 · 7 ÷ 2 = 35.' },
          { t: 'Con ángulo', txt: 'Un paralelogramo tiene lados 8 y 5, y forman un ángulo de 30°. ¿Su área? (sen 30° = ½)', pedir: 'área =', resp: 20, ok: 'La altura es 5 · ½ = 2,5; área = 8 · 2,5 = 20.' }]); }
      ]
    });
  };

  /* =====================================================================
     5.3 · La carpa (triángulos con la misma base y altura)
     ===================================================================== */
  R['razones-entre-areas-de-triangulos'] = function (raiz) {
    var W = 720, H = 440, Y = 370, A = [160, Y], B = [520, Y], YC = 130, K = 40;
    function C(st) { return [st.cx, YC]; } function Dp(st) { return [st.dx, Y]; }
    crear(raiz, {
      id: '5-3', icono: '⛺', titulo: 'Recorrido: la carpa', sub: 'Descubra qué áreas de triángulos son iguales · unos 8 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: Y },
      estado: function () { return { cx: 300, dx: 280 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: C(st), col: '#d1495b', mover: function (q) { st.cx = clamp(q[0], 40, 680); } }];
        if (st.etapa >= 3) m.push({ p: Dp(st), col: '#2e86ab', mover: function (q) { st.dx = clamp(q[0], A[0] + 20, B[0] - 20); } });
        return m;
      },
      dibujar: function (g, st) {
        var Cc = C(st), Dd = Dp(st), parte = st.etapa >= 3 || st.prueba >= 3;
        g.save(); g.strokeStyle = '#5a4520'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(20, YC); g.lineTo(W - 20, YC); g.stroke(); [30, W - 30].forEach(function (x) { g.fillStyle = '#6b4a2b'; g.fillRect(x - 5, YC - 6, 10, Y - YC + 6); }); g.restore();
        if (parte) { D.pol(g, [A, Dd, Cc], '#f2a541', { borde: '#9a5c10', lw: 2 }); D.pol(g, [Dd, B, Cc], '#5aa9e6', { borde: '#1d5f94', lw: 2 }); }
        else D.pol(g, [A, B, Cc], '#e76f51', { borde: '#8a3a22', lw: 2.5 });
        if (st.prueba >= 1 && !parte) { [140, 260, 470, 600].forEach(function (x) { D.tinte(g, [A, B, [x, YC]], 'rgba(231,111,81,.12)'); }); }
        g.save(); g.fillStyle = '#4b4f55'; g.beginPath(); g.arc(Cc[0], YC, 7, 0, 7); g.fill(); g.restore();
        D.seg(g, Cc, [Cc[0], Y], '#1d3557', 2, [6, 5]); D.etq(g, 'h', Cc[0] + 14, (Y + YC) / 2, '#1d3557', 20);
        D.etq(g, 'A', A[0] - 14, Y + 22, '#222', 20); D.etq(g, 'B', B[0] + 14, Y + 22, '#222', 20); D.etq(g, 'C', Cc[0], YC - 20, '#222', 20);
        if (parte) D.etq(g, 'D', Dd[0], Y + 22, '#1d5f94', 20);
        D.rotulo(g, 'cuerda paralela al piso', 600, YC - 14, '#3a2a14', 12, 700, 'rgba(255,255,255,.8)');
        if (st.etapa >= 1 && !parte) D.burbuja(g, 'área de la tela = ' + fmt(areaT([A, B, Cc]) / K / K, 2) + ' m²', W / 2, 30, '#e76f51');
        if (parte) { var a1 = areaT([A, Dd, Cc]), a2 = areaT([Dd, B, Cc]); D.burbuja(g, 'ADC = ' + fmt(a1 / K / K, 2), 150, 30, '#c47800'); D.burbuja(g, 'DBC = ' + fmt(a2 / K / K, 2), 300, 30, '#1d5f94'); D.burbuja(g, 'ADC ÷ DBC = ' + fmt(a1 / a2, 2) + '   AD ÷ DB = ' + fmt(G.d(A, Dd) / G.d(Dd, B), 2), 540, 30, '#1d3557'); }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">La lona de esta carpa es un triángulo: la base <i>AB</i> está fija en el piso y la punta <i>C</i> cuelga de una cuerda paralela al piso. La punta se puede correr por la cuerda.</p>'); E.apuesta('Si la punta se corre hacia un lado, ¿qué le pasa al área de la lona?', [['igual', 'No cambia'], ['crece', 'Crece'], ['dep', 'Crece o disminuye según el lado']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Corra la punta <i>C</i> por la cuerda, incluso más allá de los extremos de la base. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['posición de C', 'base', 'altura', 'área'], fila: function (st) { return [fmt((st.cx - A[0]) / K, 1), fmt(G.d(A, B) / K, 1), fmt((Y - YC) / K, 1), '<b>' + fmt(areaT([A, B, C(st)]) / K / K, 2) + '</b>']; }, sep: function (st) { return [st.cx / 20]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('¿Por qué el área no cambia?', [['bh', 'Porque la base y la altura no cambian'], ['lados', 'Porque los lados no cambian'], ['ang', 'Porque los ángulos no cambian']], {
            correcta: 'bh', ok: '¡Eso! El área solo depende de la base y de la altura:', mal: 'Los lados y los ángulos sí cambian. ¿Qué es lo que no cambia?',
            alAcertar: function () { E.prueba(['Área = base · altura ÷ 2. La base <i>AB</i> no cambia.', 'La altura es la distancia de <i>C</i> al piso, que es la misma en toda la cuerda porque es <b>paralela</b>. Todos los triángulos rosados tienen igual área.', 'Ahora parta la base en <i>D</i>: los triángulos <i>ADC</i> y <i>DBC</i> tienen la misma altura. Sus áreas están en la misma razón que sus bases: <b><i>ADC</i> ÷ <i>DBC</i> = <i>AD</i> ÷ <i>DB</i></b>.']); } });
        },
        function (E) { E.teorema('e5-3-1', 'Si dos triángulos tienen la misma altura, la razón de sus áreas es la razón de sus bases. Y los triángulos con la misma base y el vértice sobre una paralela a ella tienen la misma área (Corolario 5.3.4).'); E.p('<p>Mueva ahora el punto <i>D</i> (azul) para comprobarlo.</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'El triple', txt: 'Mueva <i>D</i> para que el área naranja sea el triple de la azul.', check: function (st) { var a1 = areaT([A, Dp(st), C(st)]), a2 = areaT([Dp(st), B, C(st)]); return Math.abs(a1 / a2 - 3) < .05; }, ok: 'AD = 3 · DB.' },
          { t: 'Calcule', txt: 'Base 12 y altura 5. ¿Área?', pedir: 'área =', resp: 30, ok: '12 · 5 ÷ 2 = 30.' },
          { t: 'Razón', txt: '<i>AD</i> = 4, <i>DB</i> = 6 y el área de <i>ADC</i> es 10. ¿Área de <i>DBC</i>?', pedir: 'área =', resp: 15, ok: '10 · 6/4 = 15.' }]); }
      ]
    });
  };

  /* =====================================================================
     5.4 · La torta para seis (áreas y medianas)
     ===================================================================== */
  R['areas-y-medianas'] = function (raiz) {
    var W = 720, H = 460, K = 40;
    function piezas(st) { var A = st.V[0], B = st.V[1], C = st.V[2], Gc = G.cg(st.V), Ma = G.m(B, C), Mb = G.m(A, C), Mc = G.m(A, B); return [[A, Mc, Gc], [Mc, B, Gc], [B, Ma, Gc], [Ma, C, Gc], [C, Mb, Gc], [Mb, A, Gc]]; }
    var COL = ['#f4a261', '#e76f51', '#2a9d8f', '#e9c46a', '#8ab17d', '#c77dff'];
    crear(raiz, {
      id: '5-4', icono: '🍰', titulo: 'Recorrido: la torta para seis', sub: 'Descubra cómo las medianas reparten el área · unos 6 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { V: [[140, 380], [600, 400], [420, 80]], cortada: false }; },
      alEntrar: function (i, st) { if (i >= 2) st.cortada = true; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return st.V.map(function (p, i) { return { p: p, col: '#ffd166', mover: function (q) { var o = st.V[i]; st.V[i] = [clamp(q[0], 40, W - 40), clamp(q[1], 50, H - 40)]; if (areaT(st.V) < 15000) st.V[i] = o; } }; });
      },
      dibujar: function (g, st) {
        var V = st.V, cg = G.cg(V);
        g.save(); g.shadowColor = 'rgba(30,12,0,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 12; D.camino(g, V.map(function (p) { return G.l(cg, p, 1.1); })); g.fillStyle = '#f7f7f7'; g.fill(); g.restore();
        var P = piezas(st);
        P.forEach(function (t, i) {
          var gr = g.createRadialGradient(cg[0], cg[1], 10, cg[0], cg[1], 260); gr.addColorStop(0, '#6b3a1e'); gr.addColorStop(1, '#4a2410');
          D.camino(g, t); g.fillStyle = gr; g.fill();
          if (st.cortada && st.etapa >= 1) { D.camino(g, t); g.fillStyle = rgba(COL[i], .28); g.fill(); }
        });
        for (var k = 0; k < 40; k++) { var a = G.l(V[k % 3], V[(k + 1) % 3], rnd(k)), q = G.l(a, cg, .04); g.fillStyle = ['#f6f2ea', '#e63946', '#ffd166'][k % 3]; g.beginPath(); g.arc(q[0], q[1], 3.5, 0, 7); g.fill(); }
        D.camino(g, V); g.strokeStyle = '#3a1a08'; g.lineWidth = 3; g.stroke();
        if (st.cortada) {
          [[V[0], G.m(V[1], V[2])], [V[1], G.m(V[0], V[2])], [V[2], G.m(V[0], V[1])]].forEach(function (s) { D.seg(g, s[0], s[1], '#fdf0d5', 3); });
          if (st.etapa >= 1) P.forEach(function (t, i) { var c = G.cg(t); D.burbuja(g, fmt(areaT(t) / K / K, 2), c[0], c[1], mezcla(COL[i], '#000000', .25)); });
        }
        if (st.prueba >= 1) { var Ma = G.m(V[1], V[2]); D.tinte(g, [V[0], V[1], Ma], 'rgba(255,209,102,.25)'); }
        if (st.prueba >= 2) { var Ma2 = G.m(V[1], V[2]); D.tinte(g, [cg, V[1], Ma2], 'rgba(46,134,171,.35)'); D.tinte(g, [cg, Ma2, V[2]], 'rgba(46,134,171,.35)'); }
        D.etq(g, 'A', V[0][0] - 22, V[0][1] + 6, '#fff3e0', 22, 'rgba(40,20,5,.7)'); D.etq(g, 'B', V[1][0] + 22, V[1][1] + 6, '#fff3e0', 22, 'rgba(40,20,5,.7)'); D.etq(g, 'C', V[2][0], V[2][1] - 24, '#fff3e0', 22, 'rgba(40,20,5,.7)');
        if (st.etapa >= 1) D.burbuja(g, 'área total = ' + fmt(areaT(V) / K / K, 2), 130, 30, '#8a3f1d');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una torta triangular se corta por sus tres <b>medianas</b> (cada vértice con el punto medio del lado opuesto). Salen seis pedazos.</p>'); E.apuesta('¿Cómo son los seis pedazos?', [['iguales', 'Tienen la misma cantidad de torta (igual área)'], ['dist', 'Son distintos'], ['par', 'Iguales de dos en dos']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Corte la torta y cambie su forma moviendo los vértices. Las burbujas dan el área de cada pedazo. <b>Anote tres tortas.</b></p>'); E.boton('🔪 Cortar por las medianas', function () { st.cortada = true; E.dibujar(); }, 'prim'); E.anotar({ boton: '📌 Anotar', valido: function (st) { return st.cortada ? null : 'Primero corte la torta.'; }, cols: ['área total', 'cada pedazo', 'total ÷ 6'], fila: function (st) { var a = areaT(st.V) / K / K, p = piezas(st).map(function (t) { return areaT(t) / K / K; }); return [fmt(a, 2), fmt(Math.min.apply(0, p), 2) + ' a ' + fmt(Math.max.apply(0, p), 2), '<b>' + fmt(a / 6, 2) + '</b>']; }, sep: function (st) { return [st.V[0][0] / 20, st.V[2][0] / 20, st.V[2][1] / 20]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('¿Por qué los seis pedazos son iguales?', [['med', 'Cada mediana parte un triángulo en dos de igual área'], ['sim', 'Porque la torta es simétrica'], ['g', 'Porque G está en el centro del círculo']], {
            correcta: 'med', ok: '¡Eso! Hagámoslo con cuidado:', mal: 'La torta no tiene por qué ser simétrica. Piense en lo que hace una mediana.',
            alAcertar: function () { E.prueba(['La mediana <i>AM</i> parte el triángulo <i>ABC</i> en dos de igual área: bases iguales (<i>BM</i> = <i>MC</i>) y la misma altura.', 'Lo mismo pasa dentro del triángulo <i>GBC</i>: los dos pedazos azules junto a <i>M</i> tienen igual área.', 'Restando, los dos pares de pedazos de cada lado de cada mediana suman lo mismo; combinando las tres medianas, los seis pedazos resultan iguales: cada uno es un sexto del total.']); } });
        },
        function (E) { E.teorema('e5-4-1', 'Las tres medianas dividen el triángulo en seis triángulos de igual área.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Torta muy obtusa', txt: 'Deforme la torta hasta que tenga un ángulo de más de 120° y compruebe los pedazos.', check: function (st) { var V = st.V; return [G.ang(V[0], V[1], V[2]), G.ang(V[1], V[0], V[2]), G.ang(V[2], V[0], V[1])].some(function (a) { return a > 120; }); }, ok: 'Siguen siendo iguales.' },
          { t: 'Calcule', txt: 'La torta tiene 54 cm². ¿Cuánto tiene cada pedazo?', pedir: 'área =', unidad: 'cm²', resp: 9, ok: '54 ÷ 6 = 9.' },
          { t: 'Dos pedazos', txt: 'Un triángulo tiene área 30. ¿Cuál es el área del triángulo <i>AGB</i> (dos pedazos)?', pedir: 'área =', resp: 10, ok: '2 · 30/6 = 10.' }]); }
      ]
    });
  };

  /* =====================================================================
     6.4 · El portero en la bisectriz
     ===================================================================== */
  R['el-teorema-de-la-bisectriz'] = function (raiz) {
    var W = 720, H = 460, B = [230, 60], C = [490, 60];
    function Dpt(st) { var b = G.d(st.A, B), c = G.d(st.A, C); return G.l(B, C, b / (b + c)); }
    function portero(g, p) { g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(p[0] + 4, p[1] + 6, 16, 8, 0, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(p[0], p[1], 15, 9, 0, 0, 7); g.fill(); g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(p[0], p[1] + 1, 6, 0, 7); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0] - 14, p[1]); g.lineTo(p[0] - 24, p[1] + 8); g.moveTo(p[0] + 14, p[1]); g.lineTo(p[0] + 24, p[1] + 8); g.stroke(); g.restore(); }
    crear(raiz, {
      id: '6-4', icono: '⚽', titulo: 'Recorrido: el portero en la bisectriz', sub: 'Descubra el teorema de la bisectriz · unos 8 minutos',
      tema: { osc: '#123a24', osc2: '#1c5434', lienzo: '#3f9a4a', acento: '#1c6b3c', oro: '#e0a100' },
      W: W, H: H, fondo: 'cancha',
      estado: function () { return { A: [300, 380] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: st.A, col: '#ffffff', mover: function (q) { st.A = [clamp(q[0], 40, W - 40), clamp(q[1], 160, H - 40)]; } }]; },
      dibujar: function (g, st) {
        var A = st.A, Dd = Dpt(st);
        g.save(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(B[0], B[1] - 30); g.lineTo(C[0], C[1] - 30); g.lineTo(C[0], C[1]); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for (var x = B[0]; x <= C[0]; x += 10) { g.beginPath(); g.moveTo(x, B[1] - 30); g.lineTo(x, B[1]); g.stroke(); } g.restore();
        D.tinte(g, [A, B, C], 'rgba(255,255,255,.12)');
        if (st.prueba >= 1) { var Ee = G.a(A, G.k(G.u(G.s(A, B)), G.d(A, C))); D.seg(g, A, Ee, '#ffd166', 2, [6, 5]); D.seg(g, C, Ee, '#ffd166', 2.5); D.punto(g, Ee, '#ffd166', 5); D.etq(g, 'E', Ee[0] + 16, Ee[1] + 10, '#fff', 20, 'rgba(0,40,0,.7)'); if (st.prueba >= 2) { D.tinte(g, [A, C, Ee], 'rgba(255,209,102,.3)'); D.marcas(g, A, C, 1, '#ffd166'); D.marcas(g, A, Ee, 1, '#ffd166'); } }
        D.seg(g, A, B, '#ffffff', 2.5); D.seg(g, A, C, '#ffffff', 2.5); D.seg(g, A, Dd, '#ffd23f', 3, [8, 5]);
        D.ang(g, A, B, Dd, 40, '#ffd23f', { alfa: .4 }); D.ang(g, A, Dd, C, 48, '#ffd23f', { alfa: .25 });
        portero(g, [Dd[0], Dd[1] + 14]);
        g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(A[0], A[1] - 18, 8, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1; g.stroke(); g.restore();
        D.persona(g, A, Dd, '#d1495b', '#3b2a1e');
        D.etq(g, 'A', A[0] + 22, A[1] + 12, '#fff', 21, 'rgba(0,40,0,.7)'); D.etq(g, 'B', B[0] - 16, B[1] + 18, '#fff', 21, 'rgba(0,40,0,.7)'); D.etq(g, 'C', C[0] + 16, C[1] + 18, '#fff', 21, 'rgba(0,40,0,.7)'); D.etq(g, 'D', Dd[0], Dd[1] + 44, '#fff', 21, 'rgba(0,40,0,.7)');
        if (st.etapa >= 1) {
          D.burbuja(g, 'AB = ' + fmt(G.d(A, B) / 20, 1) + ' m   AC = ' + fmt(G.d(A, C) / 20, 1) + ' m', 170, H - 26, '#1c6b3c');
          D.burbuja(g, 'BD = ' + fmt(G.d(B, Dd) / 20, 2) + '   DC = ' + fmt(G.d(Dd, C) / 20, 2), 540, H - 26, '#c47800');
        }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un jugador en <i>A</i> va a patear al arco <i>BC</i>. El portero se para en <i>D</i>, sobre la <b>bisectriz</b> del ángulo de tiro <i>BAC</i>, para cubrir igual ángulo a cada lado.</p>'); E.apuesta('Si el jugador está más cerca del palo B, ¿dónde queda el portero?', [['B', 'Más cerca del palo B'], ['centro', 'En el centro del arco'], ['C', 'Más cerca del palo C']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva al jugador. <b>Anote tres tiros</b> desde lugares distintos.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['AB ÷ AC', 'BD ÷ DC'], fila: function (st) { var Dd = Dpt(st); return ['<b>' + fmt(G.d(st.A, B) / G.d(st.A, C), 3) + '</b>', '<b>' + fmt(G.d(B, Dd) / G.d(Dd, C), 3) + '</b>']; }, sep: function (st) { return [st.A[0] / 20, st.A[1] / 20]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('¿Qué dice la tabla?', [['prop', 'BD ÷ DC = AB ÷ AC: la bisectriz parte el lado en la razón de los lados vecinos'], ['mitad', 'D es el punto medio de BC'], ['nada', 'No hay relación']], {
            correcta: 'prop', ok: '¡Eso! La prueba usa una paralela y Tales:', mal: 'Compare las dos columnas.',
            alAcertar: function () { E.prueba(['Por <i>C</i> trace la paralela a <i>AD</i>; corta la prolongación de <i>BA</i> en <i>E</i>.', 'Los ángulos en <i>C</i> y en <i>E</i> del triángulo <i>ACE</i> son iguales (alternos y correspondientes de ∡<i>BAD</i> = ∡<i>DAC</i>): es isósceles, <i>AE</i> = <i>AC</i>.', 'Por Tales en el triángulo <i>BCE</i> con <i>AD</i> ∥ <i>EC</i>: <i>BD</i> ÷ <i>DC</i> = <i>BA</i> ÷ <i>AE</i> = <b><i>AB</i> ÷ <i>AC</i></b>.']); } });
        },
        function (E) { E.teorema('e6-4-1', 'La bisectriz interior del ángulo <i>A</i> divide el lado opuesto en segmentos proporcionales a los lados adyacentes: <i>BD</i> ÷ <i>DC</i> = <i>AB</i> ÷ <i>AC</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'El doble', txt: 'Ubique al jugador de modo que el portero quede el doble de lejos de C que de B.', check: function (st) { var Dd = Dpt(st); return Math.abs(G.d(Dd, C) / G.d(B, Dd) - 2) < .03; }, ok: 'AC = 2 · AB.' },
          { t: 'Calcule BD', txt: '<i>AB</i> = 6, <i>AC</i> = 9 y <i>BC</i> = 10. ¿Cuánto mide <i>BD</i>?', pedir: 'BD =', resp: 4, ok: 'BD = 10 · 6/15 = 4.' },
          { t: 'Calcule AC', txt: '<i>BD</i> = 3, <i>DC</i> = 5 y <i>AB</i> = 6. ¿Cuánto mide <i>AC</i>?', pedir: 'AC =', resp: 10, ok: '3/5 = 6/AC, AC = 10.' }]); }
      ]
    });
  };

  /* =====================================================================
     6.6 · El puente en arco (relaciones métricas, Pitágoras)
     ===================================================================== */
  R['el-teorema-de-pitagoras'] = function (raiz) {
    var W = 720, H = 450, O = [360, 360], RR = 250, K = 50;
    function P(st) { return [O[0] + RR * Math.cos(st.t), O[1] - RR * Math.sin(st.t)]; }
    function mnh(st) { var p = P(st); return { m: (p[0] - (O[0] - RR)) / K, n: ((O[0] + RR) - p[0]) / K, h: (O[1] - p[1]) / K }; }
    crear(raiz, {
      id: '6-6', icono: '🌉', titulo: 'Recorrido: el puente en arco', sub: 'Descubra las relaciones métricas del triángulo rectángulo · unos 8 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: O[1] },
      estado: function () { return { t: 2.1 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: P(st), col: '#d1495b', mover: function (q) { st.t = clamp(Math.atan2(O[1] - q[1], q[0] - O[0]), .15, PI - .15); } }]; },
      dibujar: function (g, st) {
        var A = [O[0] - RR, O[1]], B = [O[0] + RR, O[1]], p = P(st), Hh = [p[0], O[1]], v = mnh(st);
        g.fillStyle = '#5aa0c8'; g.fillRect(0, O[1], W, H - O[1]); for (var i = 0; i < 30; i++) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; var x = rnd(i) * W, y = O[1] + 10 + rnd(i + 3) * (H - O[1] - 14); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y); g.stroke(); }
        g.save(); g.lineWidth = 26; g.strokeStyle = '#a89a86'; g.beginPath(); g.arc(O[0], O[1], RR + 13, PI, 0); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 1.5; for (var k = 0; k <= 30; k++) { var a = PI + k * PI / 30; g.beginPath(); g.moveTo(O[0] + RR * Math.cos(a), O[1] + RR * Math.sin(a)); g.lineTo(O[0] + (RR + 26) * Math.cos(a), O[1] + (RR + 26) * Math.sin(a)); g.stroke(); } g.restore();
        g.fillStyle = '#8f8270'; g.fillRect(A[0] - 50, O[1] - 30, 50, 30); g.fillRect(B[0], O[1] - 30, 50, 30);
        if (st.prueba >= 2) { D.tinte(g, [A, Hh, p], 'rgba(244,162,97,.45)'); D.tinte(g, [p, Hh, B], 'rgba(46,134,171,.4)'); }
        D.seg(g, A, p, '#d1495b', 3); D.seg(g, p, B, '#d1495b', 3); D.seg(g, A, B, '#1d3557', 3);
        g.save(); g.fillStyle = '#6b5a45'; g.fillRect(p[0] - 5, p[1], 10, O[1] - p[1]); g.restore();
        D.ang(g, p, A, B, 22, '#d1495b', { recto: true }); D.ang(g, Hh, B, p, 16, '#1d3557', { recto: true });
        D.etq(g, 'A', A[0] - 16, O[1] + 20, '#fff', 20, 'rgba(0,30,60,.7)'); D.etq(g, 'B', B[0] + 16, O[1] + 20, '#fff', 20, 'rgba(0,30,60,.7)'); D.etq(g, 'P', p[0], p[1] - 22, '#7a1f2b', 21); D.etq(g, 'H', Hh[0] + 14, O[1] + 20, '#fff', 20, 'rgba(0,30,60,.7)');
        D.etq(g, 'h', p[0] + 16, (p[1] + O[1]) / 2, '#3a2a14', 20); D.etq(g, 'm', (A[0] + Hh[0]) / 2, O[1] - 14, '#1d3557', 19); D.etq(g, 'n', (Hh[0] + B[0]) / 2, O[1] - 14, '#1d3557', 19);
        if (st.etapa >= 1) { D.burbuja(g, 'm = ' + fmt(v.m, 2) + '   n = ' + fmt(v.n, 2) + '   h = ' + fmt(v.h, 2), 200, 30, '#1d3557'); D.burbuja(g, 'h² = ' + fmt(v.h * v.h, 2) + '   m · n = ' + fmt(v.m * v.n, 2), 520, 30, '#d1495b'); }
        if (st.prueba >= 3) D.burbuja(g, 'm ÷ h = h ÷ n  ⇒  h² = m · n', W / 2, 64, '#1d6f94');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un puente de piedra tiene forma de semicircunferencia sobre el río <i>AB</i>. Desde un punto <i>P</i> del arco baja un pilar vertical de altura <i>h</i>, que parte el río en dos tramos, <i>m</i> y <i>n</i>.</p>'); E.apuesta('¿Qué relación hay entre la altura del pilar y los dos tramos?', [['mn', 'h² = m · n'], ['suma', 'h = m + n'], ['prom', 'h = (m + n) ÷ 2']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el punto <i>P</i> por el arco. <b>Anote tres posiciones.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['m', 'n', 'h', 'h²', 'm · n'], fila: function (st) { var v = mnh(st); return [fmt(v.m, 2), fmt(v.n, 2), fmt(v.h, 2), '<b>' + fmt(v.h * v.h, 2) + '</b>', '<b>' + fmt(v.m * v.n, 2) + '</b>']; }, sep: function (st) { return [st.t * 10]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('Siempre h² = m · n. ¿Qué tiene de especial el ángulo APB?', [['recto', 'Es recto: está inscrito en una semicircunferencia'], ['agudo', 'Es agudo'], ['dep', 'Depende de P']], {
            correcta: 'recto', ok: '¡Eso! Y de ahí sale todo, con semejanza:', mal: 'Recuerde el teatro de la sección 7.5 (o el reto de Tales).',
            alAcertar: function () { E.prueba(['∡<i>APB</i> = 90°: <i>APB</i> es un triángulo rectángulo y <i>PH</i> es su altura sobre la hipotenusa.', 'Los triángulos <i>AHP</i> (naranja) y <i>PHB</i> (azul) tienen los mismos ángulos: son <b>semejantes</b> (A-A).', 'Por la semejanza, <i>m</i> ÷ <i>h</i> = <i>h</i> ÷ <i>n</i>: <b><i>h</i>² = <i>m</i> · <i>n</i></b>.', 'Con los otros pares de triángulos sale <i>AP</i>² = <i>c</i> · <i>m</i> y <i>PB</i>² = <i>c</i> · <i>n</i>, con <i>c</i> = <i>m</i> + <i>n</i>. Sumando: <i>AP</i>² + <i>PB</i>² = <i>c</i>². ¡Pitágoras!']); } });
        },
        function (E) { E.teorema('e6-6-1', 'En un triángulo rectángulo con altura <i>h</i> sobre la hipotenusa <i>c</i>, que la divide en <i>m</i> y <i>n</i>: <i>h</i>² = <i>m n</i>, <i>a</i>² = <i>c m</i> y <i>b</i>² = <i>c n</i>. De ahí, <i>a</i>² + <i>b</i>² = <i>c</i>² (Teorema 6.6.2).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'El pilar más alto', txt: 'Ponga el pilar más alto posible.', check: function (st) { return Math.abs(st.t - PI / 2) < .01; }, ok: 'h = radio y m = n: la media geométrica nunca supera a la aritmética, √(mn) ≤ (m + n)/2.' },
          { t: 'Calcule h', txt: 'm = 4 y n = 9. ¿Cuánto mide h?', pedir: 'h =', resp: 6, ok: '√36 = 6.' },
          { t: 'Un cateto', txt: 'La hipotenusa mide 25 y su proyección m = 9. ¿Cuánto mide el cateto a (a² = c · m)?', pedir: 'a =', resp: 15, ok: '√(25 · 9) = 15.' }]); }
      ]
    });
  };

  /* =====================================================================
     7.2 · La honda (recta tangente)
     ===================================================================== */
  R['la-circunferencia-y-las-rectas'] = function (raiz) {
    var W = 720, H = 450, O = [250, 240], RR = 110, LATA = [620, 95];
    function T(st) { return [O[0] + RR * Math.cos(st.t), O[1] - RR * Math.sin(st.t)]; }
    function dirT(st) { return [-Math.sin(st.t), -Math.cos(st.t)]; }  // tangente en sentido antihorario (en pantalla)
    function apunta(st) { var p = T(st), d = dirT(st), v = G.s(LATA, p), s = v[0] * d[0] + v[1] * d[1]; return s > 0 && Math.abs(v[0] * d[1] - v[1] * d[0]) < 12; }
    crear(raiz, {
      id: '7-2', icono: '🪨', titulo: 'Recorrido: la honda', sub: 'Descubra la recta tangente · unos 8 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 380 },
      estado: function () { return { t: 1.2, vuelo: 0, Pext: [560, 330] }; },
      alEntrar: function (i, st) { st.vuelo = 0; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        if (st.etapa === 3) return [{ p: st.Pext, col: '#2e86ab', mover: function (q) { if (G.d(q, O) > RR + 30) st.Pext = [clamp(q[0], 20, W - 20), clamp(q[1], 20, H - 20)]; } }];
        return [{ p: T(st), col: '#d1495b', mover: function (q) { st.t = Math.atan2(O[1] - q[1], q[0] - O[0]); st.vuelo = 0; } }];
      },
      dibujar: function (g, st) {
        var p = T(st), d = dirT(st);
        if (st.etapa === 4) { g.save(); g.fillStyle = '#c0392b'; g.fillRect(LATA[0] - 10, LATA[1] - 16, 20, 30); g.fillStyle = '#ecf0f1'; g.fillRect(LATA[0] - 10, LATA[1] - 6, 20, 8); g.restore(); g.fillStyle = '#8a6a3a'; g.fillRect(LATA[0] - 30, LATA[1] + 14, 60, 8); }
        g.save(); g.strokeStyle = 'rgba(80,80,80,.5)'; g.setLineDash([4, 6]); g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], RR, 0, 7); g.stroke(); g.restore();
        if (st.etapa !== 3) {
          D.seg(g, G.a(p, G.k(d, -260)), G.a(p, G.k(d, 520)), 'rgba(29,53,87,.4)', 1.5, [8, 6]);
          D.seg(g, O, p, '#8a6a3a', 3);
          D.ang(g, p, O, G.a(p, G.k(d, 40)), 18, '#d1495b', { recto: true });
          var piedra = st.vuelo > 0 ? G.a(p, G.k(d, st.vuelo * 520)) : p;
          if (st.vuelo > 0) D.seg(g, p, piedra, 'rgba(255,255,255,.8)', 4, [3, 7]);
          g.save(); g.fillStyle = '#6b7280'; g.beginPath(); g.arc(piedra[0], piedra[1], 9, 0, 7); g.fill(); g.restore();
          D.persona(g, [O[0] - 6, O[1] + 4], p, '#2e86ab', '#3b2a1e');
          D.etq(g, 'T', p[0] + 16, p[1] - 16, '#1d3557', 20); D.etq(g, 'O', O[0] - 22, O[1] - 8, '#1d3557', 20);
          if (st.etapa >= 1) D.burbuja(g, 'ángulo entre radio y salida: 90°', W / 2 + 80, 30, '#d1495b');
        } else {
          var P2 = st.Pext, dd = G.d(P2, O), a = Math.acos(RR / dd), b0 = Math.atan2(P2[1] - O[1], P2[0] - O[0]);
          var T1 = [O[0] + RR * Math.cos(b0 + a), O[1] + RR * Math.sin(b0 + a)], T2 = [O[0] + RR * Math.cos(b0 - a), O[1] + RR * Math.sin(b0 - a)];
          D.tinte(g, [O, T1, P2], 'rgba(46,134,171,.15)'); D.tinte(g, [O, T2, P2], 'rgba(244,162,97,.15)');
          D.seg(g, P2, T1, '#2e86ab', 3); D.seg(g, P2, T2, '#e76f51', 3); D.seg(g, O, T1, '#8a6a3a', 2); D.seg(g, O, T2, '#8a6a3a', 2); D.seg(g, O, P2, '#555', 1.5, [5, 5]);
          D.ang(g, T1, O, P2, 14, '#333', { recto: true }); D.ang(g, T2, O, P2, 14, '#333', { recto: true });
          D.burbuja(g, 'PT₁ = ' + fmt(G.d(P2, T1) / 40, 2) + '   PT₂ = ' + fmt(G.d(P2, T2) / 40, 2), W / 2 + 60, 30, '#1d6f94');
          D.etq(g, 'P', P2[0] + 16, P2[1] + 6, '#1d3557', 20);
        }
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una honda hace girar una piedra en círculo. En el punto <i>T</i> se suelta la cuerda y la piedra sale volando en línea recta.</p>'); E.apuesta('¿En qué dirección sale la piedra?', [['tang', 'Perpendicular al radio OT: por la tangente'], ['radio', 'Hacia afuera, siguiendo el radio'], ['curva', 'Sigue una curva']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Elija dónde soltar la piedra y láncela. <b>Anote tres lanzamientos.</b></p>'); E.boton('🪨 Soltar', function () { st.vuelo = 0; E.animar(1200, function (t) { st.vuelo = t; }); }, 'prim'); E.anotar({ boton: '📌 Anotar', cols: ['punto de salida', 'ángulo radio–salida'], fila: function (st) { return [fmt(deg(((st.t % (2 * PI)) + 2 * PI) % (2 * PI)), 0) + '° en la rueda', '<b>90°</b>']; }, sep: function (st) { return [st.t * 10]; }, minSep: 3 }); },
        function (E) {
          E.pregunta('La tangente en T es perpendicular al radio OT. ¿Por qué no puede tocar la circunferencia en otro punto?', [['perp', 'Porque la perpendicular es el camino más corto: los demás puntos están más lejos de O que el radio'], ['corta', 'Porque la recta es muy corta'], ['dibujo', 'Por el dibujo']], {
            correcta: 'perp', ok: '¡Eso! Recuerde el nadador de la sección 3.7:', mal: 'Piense en la distancia de O a los puntos de esa recta.',
            alAcertar: function () { E.prueba(['Si una recta es perpendicular al radio <i>OT</i> en <i>T</i>, <i>OT</i> es la distancia de <i>O</i> a la recta.', 'Cualquier otro punto <i>Q</i> de la recta está más lejos de <i>O</i> que <i>T</i> (hipotenusa > cateto): <i>Q</i> queda fuera de la circunferencia.', 'Así, la recta toca la circunferencia en un solo punto: es <b>tangente</b>.']); } });
        },
        function (E) { E.teorema('e7-2-3', 'Una recta es tangente a una circunferencia en <i>T</i> si y solo si es perpendicular al radio <i>OT</i>.'); E.p('<p>Consecuencia (Teorema 7.2.4): desde un punto exterior <i>P</i>, los dos segmentos tangentes miden lo mismo. Mueva <i>P</i>: los triángulos rectángulos <i>OT₁P</i> y <i>OT₂P</i> son congruentes (hipotenusa y cateto).</p>'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Tumbe la lata', txt: 'Elija el punto de salida para que la piedra le pegue a la lata.', check: apunta, ok: 'La lata está sobre la tangente en ese punto.' },
          { t: 'Calcule OP', txt: 'Desde P, el segmento tangente mide 12 y el radio es 5. ¿Cuánto mide OP?', pedir: 'OP =', resp: 13, ok: '√(144 + 25) = 13.' },
          { t: 'Calcule PT', txt: 'OP = 10 y el radio es 6. ¿Cuánto mide el segmento tangente?', pedir: 'PT =', resp: 8, ok: '√(100 − 36) = 8.' }]); }
      ]
    });
  };

  /* =====================================================================
     7.3 · La fuente en el parque (incentro)
     ===================================================================== */
  R['circunferencias-y-triangulos'] = function (raiz) {
    var W = 720, H = 460, V = [[100, 410], [650, 400], [300, 60]], K = 40;
    function dists(p) { return [distRecta(p, V[1], V[2]), distRecta(p, V[2], V[0]), distRecta(p, V[0], V[1])]; }
    function dentro(p) { var s = Math.sign(G.area([V[0], V[1], V[2]])); for (var i = 0; i < 3; i++) if (Math.sign(G.area([V[i], V[(i + 1) % 3], p])) !== s) return false; return true; }
    var a = G.d(V[1], V[2]), b = G.d(V[2], V[0]), c = G.d(V[0], V[1]), I = [(a * V[0][0] + b * V[1][0] + c * V[2][0]) / (a + b + c), (a * V[0][1] + b * V[1][1] + c * V[2][1]) / (a + b + c)], rIn = distRecta(I, V[0], V[1]);
    crear(raiz, {
      id: '7-3', icono: '⛲', titulo: 'Recorrido: la fuente del parque', sub: 'Descubra el incentro y la circunferencia inscrita · unos 8 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [] },
      estado: function () { return { P: [260, 320] }; },
      alEntrar: function (i, st) { if (i === 2 || i === 3) st.P = I.slice(); },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: st.P, col: '#1d6f94', mover: function (q) { if (dentro(q)) st.P = q; } }]; },
      dibujar: function (g, st) {
        var P = st.P, d = dists(P), r = Math.min.apply(0, d);
        g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 10; D.camino(g, V); g.fillStyle = '#b9d98f'; g.fill(); g.restore();
        g.save(); g.lineJoin = 'round'; g.strokeStyle = '#d8c8a8'; g.lineWidth = 14; D.camino(g, V); g.stroke(); g.restore();
        for (var k = 0; k < 18; k++) { var q = G.l(G.l(V[k % 3], V[(k + 1) % 3], rnd(k)), I, .1 + rnd(k + 5) * .15); g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(q[0] + 3, q[1] + 3, 10, 0, 7); g.fill(); g.fillStyle = ['#6aa34a', '#7fb35b', '#5b9a3c'][k % 3]; g.beginPath(); g.arc(q[0], q[1], 10, 0, 7); g.fill(); }
        if (st.prueba >= 1) [0, 1, 2].forEach(function (i) { var Vi = V[i], u = G.u(G.a(G.u(G.s(V[(i + 1) % 3], Vi)), G.u(G.s(V[(i + 2) % 3], Vi)))); D.seg(g, Vi, G.a(Vi, G.k(u, 600)), 'rgba(29,53,87,.6)', 2, [6, 5]); });
        var gr = g.createRadialGradient(P[0] - r * .3, P[1] - r * .3, 4, P[0], P[1], r); gr.addColorStop(0, '#bfe9ff'); gr.addColorStop(1, '#3d8fc4');
        g.save(); g.fillStyle = '#d8d2c4'; g.beginPath(); g.arc(P[0], P[1], r, 0, 7); g.fill(); g.fillStyle = gr; g.beginPath(); g.arc(P[0], P[1], Math.max(0, r - 6), 0, 7); g.fill(); g.restore();
        [[V[1], V[2]], [V[2], V[0]], [V[0], V[1]]].forEach(function (s, i) { var f = G.pie(P, s[0], s[1]); D.seg(g, P, f, Math.abs(d[i] - r) < 1 ? '#d1495b' : 'rgba(29,53,87,.6)', 2, [4, 4]); });
        D.punto(g, P, '#1d3557', 5);
        if (st.etapa >= 1) { D.burbuja(g, 'distancias a los lados: ' + d.map(function (x) { return fmt(x / K, 2); }).join(' · '), 260, 30, '#1d3557'); D.burbuja(g, 'radio de la fuente = ' + fmt(r / K, 2), 600, 30, '#1d6f94'); }
        if (st.prueba >= 3) D.burbuja(g, 'Área = r · s', W / 2, 64, '#2c6e49');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un parque triangular se va a construir la fuente circular <b>más grande posible</b>, sin invadir los senderos del borde. Usted elige el centro.</p>'); E.apuesta('¿Dónde va el centro de la fuente más grande?', [['inc', 'En el punto a igual distancia de los tres lados'], ['bari', 'En el baricentro (cruce de medianas)'], ['circ', 'En el punto a igual distancia de los tres vértices']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el centro: la fuente crece hasta tocar el sendero más cercano. <b>Busque la más grande</b> y anote tres intentos.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['a los lados', 'radio'], fila: function (st) { var d = dists(st.P); return [d.map(function (x) { return fmt(x / K, 2); }).join(' · '), '<b>' + fmt(Math.min.apply(0, d) / K, 2) + '</b>']; }, sep: function (st) { return [st.P[0] / 20, st.P[1] / 20]; }, minSep: 2 }); },
        function (E) {
          E.pregunta('Cuando la fuente es la más grande, toca los tres senderos. ¿Por qué su centro está en las tres bisectrices?', [['bis', 'Porque equidista de cada par de lados, y la bisectriz es ese lugar geométrico'], ['med', 'Porque está en las medianas'], ['alt', 'Porque está en las alturas']], {
            correcta: 'bis', ok: '¡Eso! (Recuerde la sección 3.8.)', mal: 'Piense en el lugar de los puntos a igual distancia de dos lados.',
            alAcertar: function () { E.prueba(['Los puntos a igual distancia de los lados <i>AB</i> y <i>AC</i> están en la bisectriz del ángulo <i>A</i>.', 'El cruce de las bisectrices de <i>A</i> y <i>B</i> equidista de los tres lados, así que también está en la bisectriz de <i>C</i>: las tres son <b>concurrentes</b> en el <b>incentro</b>.', 'La circunferencia con ese centro que toca los tres lados es la <b>inscrita</b>. Uniendo el incentro con los vértices sale el área: <i>r</i> por el semiperímetro, <b>Área = <i>r s</i></b>.']); } });
        },
        function (E) { E.teorema('e7-3-4', 'Las tres bisectrices de un triángulo concurren en un punto, el incentro, que equidista de los tres lados; es el centro de la circunferencia inscrita.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'La más grande', txt: 'Ubique la fuente más grande posible.', check: function (st) { return Math.abs(Math.min.apply(0, dists(st.P)) - rIn) < 1.2; }, ok: 'Toca los tres senderos: es la circunferencia inscrita.' },
          { t: 'El 3-4-5', txt: 'Un triángulo tiene lados 3, 4 y 5. ¿Cuánto mide su inradio? (área = 6)', pedir: 'r =', resp: 1, ok: 'Área = r · s: 6 = r · 6.' },
          { t: 'Con el área', txt: 'Un triángulo tiene área 84 y semiperímetro 42. ¿Inradio?', pedir: 'r =', resp: 2, ok: '84 ÷ 42 = 2.' }]); }
      ]
    });
  };

  /* =====================================================================
     7.4 · El plato roto (cuerdas y centro)
     ===================================================================== */
  R['arcos-y-cuerdas'] = function (raiz) {
    var W = 720, H = 450, O = [380, 270], RR = 170, T0 = 3.6, T1 = 6.0;
    function pt(t) { return [O[0] + RR * Math.cos(t), O[1] + RR * Math.sin(t)]; }
    function corte(a, b, c, d) { var m1 = G.m(a, b), m2 = G.m(c, d), u1 = G.u(G.s(b, a)), u2 = G.u(G.s(d, c)), n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]], den = n1[0] * n2[1] - n1[1] * n2[0]; if (Math.abs(den) < 1e-3) return null; var s = ((m2[0] - m1[0]) * n2[1] - (m2[1] - m1[1]) * n2[0]) / den; return G.a(m1, G.k(n1, s)); }
    crear(raiz, {
      id: '7-4', icono: '🍽️', titulo: 'Recorrido: el plato roto', sub: 'Descubra cómo hallar el centro con cuerdas · unos 8 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { t: [3.7, 4.75, 4.95, 5.9], dos: false }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return st.t.map(function (t, i) { return { p: pt(t), col: '#2e86ab', mover: function (q) { var a = Math.atan2(q[1] - O[1], q[0] - O[0]); if (a < 0) a += 2 * PI; st.t[i] = clamp(a, T0 + .03, T1 - .03); } }; });
      },
      dibujar: function (g, st) {
        var p = st.t.map(pt), X = corte(p[0], p[1], p[2], p[3]);
        g.save(); g.shadowColor = 'rgba(30,12,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 10;
        g.beginPath(); g.arc(O[0], O[1], RR, T0, T1); var e1 = pt(T1), e0 = pt(T0); g.lineTo(e1[0] - 40, e1[1] + 70); g.lineTo(O[0] + 30, O[1] - 10); g.lineTo(O[0] - 60, O[1] + 20); g.lineTo(e0[0] + 40, e0[1] + 60); g.closePath();
        var gr = g.createRadialGradient(O[0], O[1] - 80, 20, O[0], O[1], RR); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e6ecf2'); g.fillStyle = gr; g.fill(); g.restore();
        g.save(); g.strokeStyle = '#2e5aa8'; g.lineWidth = 6; g.beginPath(); g.arc(O[0], O[1], RR - 14, T0 + .04, T1 - .04); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], RR - 24, T0 + .08, T1 - .08); g.stroke(); g.restore();
        if (st.etapa >= 2 || st.etapa === 4 && X && G.d(X, O) < 4) { g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], RR, 0, 7); g.stroke(); g.restore(); }
        [[p[0], p[1], '#d1495b'], [p[2], p[3], '#2a9d5c']].forEach(function (s) {
          D.seg(g, s[0], s[1], s[2], 3); var m = G.m(s[0], s[1]), u = G.u(G.s(s[1], s[0])), n = [-u[1], u[0]];
          D.seg(g, G.a(m, G.k(n, -40)), G.a(m, G.k(n, 320)), s[2], 1.8, [7, 5]); D.punto(g, m, s[2], 4); D.ang(g, m, s[1], G.a(m, G.k(n, 30)), 12, s[2], { recto: true });
        });
        if (st.prueba >= 1) { D.seg(g, O, p[0], '#1d3557', 2); D.seg(g, O, p[1], '#1d3557', 2); D.marcas(g, O, p[0], 1, '#1d3557'); D.marcas(g, O, p[1], 1, '#1d3557'); }
        if (X && X[0] > 0 && X[0] < W && X[1] > 0 && X[1] < H) { D.punto(g, X, '#ffd23f', 7); D.etq(g, 'centro', X[0] + 36, X[1] + 2, '#fff', 16, 'rgba(40,20,5,.7)'); }
        if (st.etapa >= 1 && X) D.burbuja(g, 'distancia del cruce al centro real: ' + fmt(G.d(X, O) / 40, 2) + ' cm', W / 2, 30, '#8a3f1d');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">De un plato redondo quedó solo un pedazo. Para fabricar el repuesto hay que saber dónde estaba el <b>centro</b>. Sobre el borde se marcan dos cuerdas (roja y verde) con sus mediatrices.</p>'); E.apuesta('¿Por dónde pasan las mediatrices de las cuerdas?', [['centro', 'Por el centro del plato'], ['borde', 'Por el borde'], ['nada', 'Por cualquier lado']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva los extremos de las cuerdas sobre el borde (círculos azules). <b>Anote tres pares de cuerdas.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['cuerda roja', 'cuerda verde', 'cruce – centro'], fila: function (st) { var p = st.t.map(pt), X = corte(p[0], p[1], p[2], p[3]); return [fmt(G.d(p[0], p[1]) / 40, 2) + ' cm', fmt(G.d(p[2], p[3]) / 40, 2) + ' cm', '<b>' + (X ? fmt(G.d(X, O) / 40, 2) : '—') + ' cm</b>']; }, sep: function (st) { return st.t.map(function (x) { return x * 10; }); }, minSep: 2 }); },
        function (E) {
          E.pregunta('¿Por qué la mediatriz de una cuerda pasa por el centro?', [['eq', 'Porque el centro está a igual distancia de los dos extremos de la cuerda'], ['larga', 'Porque la cuerda es larga'], ['paral', 'Porque las cuerdas son paralelas']], {
            correcta: 'eq', ok: '¡Eso! Lugar geométrico otra vez (sección 3.8):', mal: 'Piense en las distancias del centro a los extremos de la cuerda.',
            alAcertar: function () { E.prueba(['Los extremos de una cuerda están en la circunferencia: los dos están a un radio del centro, <i>OA</i> = <i>OB</i>.', 'Los puntos equidistantes de <i>A</i> y <i>B</i> forman la mediatriz de <i>AB</i>: el centro está en ella. Equivalente: el radio perpendicular a una cuerda la biseca.', 'Dos cuerdas no paralelas tienen mediatrices que se cortan en un solo punto: ese es el centro.']); } });
        },
        function (E) { E.teorema('e7-4-3', 'El radio perpendicular a una cuerda la divide en dos partes iguales; y la mediatriz de toda cuerda pasa por el centro.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Un diámetro', txt: 'Logre que la cuerda roja pase por el centro.', check: function (st) { var p = st.t.map(pt); return distRecta(O, p[0], p[1]) < 3; }, ok: 'Esa cuerda es un diámetro: su mediatriz pasa por su punto medio, que es el centro.' },
          { t: 'Calcule la cuerda', txt: 'En una circunferencia de radio 5, una cuerda está a 3 del centro. ¿Cuánto mide?', pedir: 'cuerda =', resp: 8, ok: 'La mitad es √(25 − 9) = 4.' },
          { t: 'Calcule la distancia', txt: 'Una cuerda de 24 en una circunferencia de radio 13. ¿A qué distancia del centro está?', pedir: 'd =', resp: 5, ok: '√(169 − 144) = 5.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
