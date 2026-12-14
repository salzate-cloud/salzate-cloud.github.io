/* Geometría Básica — recorridos de 4.7, 7.8, 7.6 y 8.7 (usa el motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;

  /* =====================================================================
     4.7 · La placa en equilibrio (baricentro)
     ===================================================================== */
  R['el-baricentro'] = function (raiz) {
    var W = 720, H = 480;
    var FORMAS = [[[150, 390], [610, 400], [390, 80]], [[110, 150], [640, 250], [230, 430]], [[300, 60], [630, 420], [90, 320]], [[80, 290], [650, 390], [560, 70]]];
    var RARA = [[60, 420], [680, 440], [640, 60]], BLANCO = [520, 170];
    function cg(st) { return G.cg(st.V); }
    function eq(st) { return G.d(cg(st), st.P) < 7; }
    function placa(g, V, brillo) {
      var xs = V.map(function (p) { return p[0]; }), ys = V.map(function (p) { return p[1]; });
      var gr = g.createLinearGradient(Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys));
      gr.addColorStop(0, '#f3d2ad'); gr.addColorStop(.35, '#cf8d5c'); gr.addColorStop(.6, '#eab98c'); gr.addColorStop(1, '#a5603a');
      D.camino(g, V); g.fillStyle = gr; g.fill();
      g.save(); D.camino(g, V); g.clip();
      var c = G.cg(V);
      g.globalAlpha = .22; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(c[0] - 300, c[1] - 60); g.lineTo(c[0] + 300, c[1] - 160); g.lineTo(c[0] + 300, c[1] - 120); g.lineTo(c[0] - 300, c[1] - 20); g.fill();
      g.globalAlpha = .08; for (var i = -400; i < 400; i += 5) { g.strokeStyle = i % 10 ? '#000' : '#fff'; g.beginPath(); g.moveTo(c[0] + i, c[1] - 300); g.lineTo(c[0] + i + 40, c[1] + 300); g.stroke(); }
      g.restore();
      var Vi = V.map(function (p) { return G.l(p, c, .035); });
      D.camino(g, Vi); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.stroke();
      D.camino(g, V); g.lineJoin = 'round'; g.strokeStyle = '#7a4422'; g.lineWidth = 3; g.stroke();
      if (brillo) { g.save(); g.shadowColor = 'rgba(90,255,150,.95)'; g.shadowBlur = 26; D.camino(g, V); g.strokeStyle = '#43d17a'; g.lineWidth = 3.5; g.stroke(); g.restore(); }
    }
    crear(raiz, {
      id: '4-7', icono: '⚖️', titulo: 'Recorrido: la placa en equilibrio', sub: 'Descubra el baricentro con un dedo · unos 8 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { V: FORMAS[0].map(function (p) { return p.slice(); }), P: [290, 320], forma: 0, verMed: false, ya: false, cuenta: 0, rara: false }; },
      alEntrar: function (i, st) {
        if (i === 2 || i === 3) { st.P = cg(st); st.verMed = true; }
        if (i === 4) st.verMed = false;
      },
      manijas: function (st) {
        if (st.etapa === 2 || st.etapa === 3) return [];
        var m = [{ p: st.P, col: '#e63946', mover: function (x) { st.P = [clamp(x[0], 20, W - 20), clamp(x[1], 20, H - 20)]; } }];
        if (st.etapa === 4) st.V.forEach(function (v, i) { m.push({ p: v, col: '#2e86ab', mover: function (x) { var o = st.V[i]; st.V[i] = [clamp(x[0], 30, W - 30), clamp(x[1], 30, H - 30)]; if (Math.abs(G.area(st.V)) < 6000) st.V[i] = o; } }); });
        return m;
      },
      dibujar: function (g, st) {
        var Gp = cg(st), off = G.s(Gp, st.P), dd = Math.hypot(off[0], off[1]), bien = dd < 7;
        var lean = bien ? [0, 0] : G.k(G.u(off), Math.min(13, dd * .1));
        var V2 = st.V.map(function (p) { return G.a(p, lean); });
        g.save(); g.shadowColor = 'rgba(30,12,0,.45)'; g.shadowBlur = 20; D.camino(g, st.V.map(function (p) { return G.a(p, [10 + lean[0] * 2, 14 + lean[1] * 2]); })); g.fillStyle = 'rgba(30,12,0,.32)'; g.fill(); g.restore();
        placa(g, V2, bien && st.etapa !== 2 && st.etapa !== 3);
        var A = V2[0], B = V2[1], C = V2[2], Ma = G.m(B, C), Mb = G.m(A, C), Mc = G.m(A, B), Gq = G.cg(V2);
        if (st.verMed) {
          var med = [[A, Ma], [B, Mb], [C, Mc]];
          if (st.prueba === 1 || st.prueba === 2 || st.prueba === 3) med = med.slice(0, 2);
          if (st.prueba >= 3 && st.prueba < 4) { D.tinte(g, [Gq, Ma, Mb], 'rgba(230,126,34,.5)'); D.tinte(g, [Gq, A, B], 'rgba(46,134,171,.4)'); }
          med.forEach(function (s) { D.seg(g, s[0], s[1], '#1d3557', 2.6); D.punto(g, s[1], '#1d3557', 4.5); });
          if (st.prueba >= 2 && st.prueba < 4) { D.seg(g, Ma, Mb, '#e67e22', 4.5); D.seg(g, A, B, '#e67e22', 4.5); }
          D.punto(g, Gq, '#1d3557', 6.5); D.etq(g, 'G', Gq[0] + 17, Gq[1] - 13, '#0f2340', 21, 'rgba(255,240,225,.9)');
          D.etq(g, 'M', Ma[0] + 16, Ma[1] + 12, '#0f2340', 19, 'rgba(255,240,225,.9)');
          if (st.prueba >= 1) D.etq(g, 'N', Mb[0] - 16, Mb[1] - 10, '#0f2340', 19, 'rgba(255,240,225,.9)');
          if (st.etapa === 2 && st.prueba === 0) {
            var m1 = G.m(A, Gq), m2 = G.m(Gq, Ma);
            D.burbuja(g, 'AG = ' + fmt(G.d(A, Gq) / 10, 1) + ' cm', m1[0] - 64, m1[1], '#1d3557');
            D.burbuja(g, 'GM = ' + fmt(G.d(Gq, Ma) / 10, 1) + ' cm', m2[0] + 66, m2[1], '#8a3f1d');
          }
        }
        D.etq(g, 'A', A[0] - 18, A[1] + 8, '#2b1a10', 22, 'rgba(255,240,225,.9)'); D.etq(g, 'B', B[0] + 18, B[1] + 8, '#2b1a10', 22, 'rgba(255,240,225,.9)'); D.etq(g, 'C', C[0], C[1] - 22, '#2b1a10', 22, 'rgba(255,240,225,.9)');
        if (st.etapa === 4) D.estrella(g, BLANCO, 13, '#ffd23f');
        if (st.etapa !== 2 && st.etapa !== 3) {
          var P = st.P;
          g.save(); g.strokeStyle = 'rgba(230,57,70,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(P[0], P[1], 14, 0, 7); g.stroke(); g.restore();
          D.punto(g, P, '#e63946', 5.5);
          if (!bien && dd > 10) { var hacia = G.a(P, G.k(G.u(off), 50)); D.flecha(g, G.a(P, G.k(G.u(off), 16)), hacia, '#e63946', 3); D.rotulo(g, 'se cae hacia acá', hacia[0] + G.u(off)[0] * 30, hacia[1] + G.u(off)[1] * 18, '#fff', 12, 700, 'rgba(120,20,20,.8)'); }
          if (bien) D.burbuja(g, '¡En equilibrio!', P[0], P[1] - 34, '#2a9d5c');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Esta placa triangular de cobre es pareja: igual de gruesa en todas partes. El punto rojo es su dedo, por debajo.</p>');
          E.apuesta('¿Dónde hay que poner el dedo para que la placa no se caiga?', [['med', 'Donde se cruzan las medianas (cada vértice con el punto medio del lado opuesto)'], ['alt', 'Donde se cruzan las alturas'], ['bis', 'Donde se cruzan las bisectrices de los ángulos']]);
        },
        function (E, st) {
          E.recordarApuesta();
          E.p('<p>Arrastre el punto rojo. La placa se ladea hacia donde se caería. <b>Busque el punto de equilibrio</b> en dos o tres placas distintas.</p>');
          var estado = E.p('<p class="rc2-nota">Placas equilibradas: ' + st.cuenta + '</p>');
          var fila = E.fila();
          E.boton('🔄 Otra placa', function () { st.forma = (st.forma + 1) % FORMAS.length; st.V = FORMAS[st.forma].map(function (p) { return p.slice(); }); st.P = G.a(st.V[0], [60, -30]); st.verMed = false; st.ya = false; E.dibujar(); }, '', fila);
          E.siguiente('¿Qué tienen en común esos puntos? →');
          E.enMover(function () {
            if (!st.ya && eq(st)) { st.ya = true; st.verMed = true; st.cuenta++; estado.innerHTML = '<p class="rc2-ok">¡En equilibrio! Mire las líneas que aparecieron: son las <b>medianas</b>, y su dedo está justo donde se cruzan. Placas equilibradas: ' + st.cuenta + '.</p>'; }
          });
        },
        function (E) {
          E.p('<p>En todas las placas, el punto de equilibrio es donde se cruzan las tres medianas: el <b>baricentro</b> <i>G</i>. Ahora mire una sola mediana, <i>AM</i>.</p>');
          E.pregunta('¿En qué proporción divide G a la mediana AM?', [['21', '2 a 1: AG mide el doble de GM'], ['11', '1 a 1: G es su punto medio'], ['31', '3 a 1']], {
            correcta: '21', ok: 'Exacto: <i>G</i> está a dos tercios del camino desde el vértice. ¿Por qué?',
            mal: 'Compare las dos burbujas: AG y GM.',
            alAcertar: function () {
              E.prueba(['Tome los puntos medios <i>M</i> de <i>BC</i> y <i>N</i> de <i>AC</i>. Las medianas <i>AM</i> y <i>BN</i> se cortan en <i>G</i>.',
                '<i>MN</i> une dos puntos medios: es una <b>base media</b>, paralela a <i>AB</i> y de la mitad de su largo (sección 4.6).',
                'Los triángulos <i>GMN</i> (naranja) y <i>GAB</i> (azul) tienen lados paralelos: son semejantes, con razón 1/2. Así <i>GM</i> = <i>AG</i> ÷ 2 y <i>GN</i> = <i>BG</i> ÷ 2.',
                'Lo mismo vale para la tercera mediana: cualquier par de medianas se corta en el punto a 2/3 de cada vértice. Por eso las tres pasan por <i>G</i>.']);
            } });
        },
        function (E) {
          E.teorema('e4-7-1', 'Las tres medianas de un triángulo se cortan en un punto, el baricentro <i>G</i>, que está a dos tercios de cada mediana medidos desde el vértice.');
          E.p('<p>Es el centro de masa de una placa triangular uniforme: por eso la equilibra. En coordenadas es el promedio de los tres vértices.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Una placa rara', txt: 'Traiga una placa muy alargada y equilíbrela.', accion: 'Traer la placa rara', al: function (st) { st.V = RARA.map(function (p) { return p.slice(); }); st.P = [250, 250]; st.rara = true; }, listo: function (st) { return st.rara; }, check: eq, ok: 'El baricentro siempre queda adentro, aunque la placa sea muy desigual.' },
            { t: 'Baricentro al blanco', txt: 'Mueva los vértices (círculos azules) hasta que el baricentro caiga sobre la estrella amarilla.', check: function (st) { return G.d(cg(st), BLANCO) < 7; }, ok: '¡Al blanco! Mover un vértice corre el baricentro solo un tercio de lo que se mueve el vértice.' },
            { t: 'Calcule', txt: 'Una mediana mide 12 cm. ¿A qué distancia del vértice está el baricentro?', pedir: 'AG =', unidad: 'cm', resp: 8, ok: 'Dos tercios de 12 cm.', pista: 'G está a 2/3 de la mediana desde el vértice.' },
            { t: 'Con coordenadas', txt: 'Los vértices son (0, 0), (6, 0) y (3, 9). ¿Cuál es la segunda coordenada del baricentro?', pedir: 'y =', resp: 3, ok: '(0 + 0 + 9) ÷ 3 = 3.', pista: 'Promedie las tres segundas coordenadas.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     7.8 · La rueda y la pizza
     ===================================================================== */
  R['longitud-de-la-circunferencia-y-area-del-circulo'] = function (raiz) {
    var W = 760, H = 470, S = 380, X0 = 110, CM = 4;
    function dcm(st) { return st.d / CM; }
    function cinta(g) {
      var x1 = W - 16;
      g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = '#f4d03f'; g.fillRect(X0 - 14, S + 4, x1 - X0 + 14, 26); g.restore();
      g.strokeStyle = '#a88a10'; g.lineWidth = 1; g.strokeRect(X0 - 14, S + 4, x1 - X0 + 14, 26);
      g.fillStyle = '#3a3000'; g.font = '600 10px system-ui,sans-serif'; g.textAlign = 'center';
      for (var c = 0, x = X0; x <= x1; c++, x += CM) {
        var L = c % 10 === 0 ? 11 : c % 5 === 0 ? 7 : 4; g.fillRect(x - .5, S + 4, 1, L);
        if (c % 10 === 0) g.fillText(String(c), x, S + 26);
      }
    }
    function rueda(g, cx, cy, r, th) {
      g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, S + 2, r * .8, 6, 0, 0, 7); g.fill(); g.restore();
      g.save(); g.translate(cx, cy);
      g.strokeStyle = '#26282c'; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, r - 5.5, 0, 7); g.stroke();
      g.strokeStyle = '#3d4046'; g.lineWidth = 2; g.setLineDash([4, 5]); g.lineDashOffset = -th * (r - 2); g.beginPath(); g.arc(0, 0, r - 2, 0, 7); g.stroke(); g.setLineDash([]);
      var rim = g.createLinearGradient(-r, -r, r, r); rim.addColorStop(0, '#f1f3f5'); rim.addColorStop(1, '#9aa3ad');
      g.strokeStyle = rim; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r - 13, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(150,160,170,.9)'; g.lineWidth = 1.2;
      for (var k = 0; k < 18; k++) { var a = th + k * 2 * PI / 18; g.beginPath(); g.moveTo(9 * Math.cos(a + .3), 9 * Math.sin(a + .3)); g.lineTo((r - 14) * Math.cos(a), (r - 14) * Math.sin(a)); g.stroke(); }
      var hub = g.createRadialGradient(-3, -3, 1, 0, 0, 11); hub.addColorStop(0, '#fff'); hub.addColorStop(1, '#6b737c'); g.fillStyle = hub; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
      var am = PI / 2 + th; g.fillStyle = '#e63946'; g.beginPath(); g.arc((r - 5) * Math.cos(am), (r - 5) * Math.sin(am), 6.5, 0, 7); g.fill();
      g.restore();
    }
    function pizza(g, st) {
      var r = 105, c0 = [180, 225], n = st.n, w = 2 * PI / n, L = 2 * r * Math.sin(w / 2), X1 = 360, yT = 150, t = st.arma;
      g.save(); g.fillStyle = '#fbf3e3'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.beginPath(); g.ellipse(c0[0], c0[1] + 8, r + 30, r + 26, 0, 0, 7); g.fill(); g.restore();
      for (var i = 0; i < n; i++) {
        var arriba = i % 2 === 0, k = Math.floor(i / 2);
        var ap = arriba ? [X1 + L / 2 + k * L, yT] : [X1 + (k + 1) * L, yT + r * Math.cos(w / 2)];
        var m0 = -PI / 2 + (i + .5) * w, m1 = arriba ? PI / 2 : -PI / 2, tt = ease(clamp(t * 1.4 - i / n * .4, 0, 1));
        var c = G.l(c0, ap, tt), m = m0 + G.giro(m1 - m0) * tt;
        g.save(); if (tt > 0 && tt < 1) { g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 10; g.shadowOffsetY = 6; }
        D.sector(g, c, r, m - w / 2, w, '#d98e3a'); g.restore();
        var qs = g.createRadialGradient(c[0], c[1], 5, c[0], c[1], r); qs.addColorStop(0, '#fbe29a'); qs.addColorStop(1, '#f2bf4e');
        D.sector(g, c, r - 9, m - w / 2 + .02, w - .04, qs);
        if (n <= 16) { var pr = r * .62; g.fillStyle = '#b8312f'; g.beginPath(); g.arc(c[0] + pr * Math.cos(m), c[1] + pr * Math.sin(m), Math.min(9, 60 / n + 3), 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(c[0] + pr * Math.cos(m) - 2, c[1] + pr * Math.sin(m) - 2, 2, 0, 7); g.fill(); }
        D.sector(g, c, r, m - w / 2, w, null, 'rgba(120,60,15,.55)', 1);
      }
      if (t < .02) { D.seg(g, c0, [c0[0] + r, c0[1]], '#333', 2); D.etq(g, 'r', c0[0] + r / 2, c0[1] - 14, '#222', 21); }
      if (t > .98) {
        var x2 = X1 + (n / 2) * L + (n % 2 ? L / 2 : 0) + L / 2, yB = yT + r + 26;
        D.seg(g, [X1 + L / 2, yB], [x2 - L / 2, yB], '#5a3a10', 1.6); D.etq(g, 'πr  (media circunferencia)', (X1 + x2) / 2, yB + 20, '#5a3a10', 18, 'rgba(255,255,255,.85)');
        D.seg(g, [X1 - 8, yT], [X1 - 8, yT + r * Math.cos(w / 2)], '#5a3a10', 1.6); D.etq(g, 'r', X1 - 24, yT + r / 2, '#5a3a10', 21, 'rgba(255,255,255,.85)');
        if (st.prueba >= 3) D.burbuja(g, 'Área = πr · r = πr²', (X1 + x2) / 2, yT - 34, '#8a3f1d');
      }
      D.rotulo(g, 'Pizza cortada en ' + n + ' porciones', c0[0], c0[1] + r + 52, '#3a2a14', 14, 700, 'rgba(255,255,255,.8)');
    }
    crear(raiz, {
      id: '7-8', icono: '🛞', titulo: 'Recorrido: la rueda y la pizza', sub: 'Descubra π, la longitud y el área del círculo · unos 10 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: S },
      estado: function () { return { d: 120, dist: 0, n: 8, arma: 0 }; },
      alEntrar: function (i, st) { st.dist = 0; if (i === 3) { st.n = 32; st.arma = 1; } else if (i === 2) { st.arma = 0; } },
      manijas: function (st) {
        if (st.etapa === 2 || st.etapa === 3 || st.dist > 0) return [];
        return [{ p: [X0, S - st.d], col: '#1d6f94', mover: function (x) { st.d = clamp(S - x[1], 60, 170); } }];
      },
      dibujar: function (g, st) {
        if (st.etapa === 2 || st.etapa === 3) {
          g.save(); g.fillStyle = 'rgba(255,250,240,.82)'; g.fillRect(0, 0, W, H); g.restore();
          pizza(g, st); return;
        }
        cinta(g);
        var r = st.d / 2, cx = X0 + st.dist, cy = S - r, th = st.dist / r;
        if (st.dist > 0) { g.save(); g.strokeStyle = '#e63946'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0, S - 1); g.lineTo(cx, S - 1); g.stroke(); g.restore(); }
        g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(X0, S + 4); g.lineTo(X0 - 6, S - 6); g.lineTo(X0 + 6, S - 6); g.closePath(); g.fill();
        rueda(g, cx, cy, r, th);
        if (st.dist === 0) {
          D.seg(g, [X0, S], [X0, S - st.d], '#1d3557', 2, [6, 4]);
          if (st.etapa >= 1) D.burbuja(g, 'd = ' + fmt(dcm(st), 1) + ' cm', X0 + r + 66, S - r, '#1d3557');
        } else if (!st.animando) {
          D.burbuja(g, 'una vuelta = ' + fmt(st.dist / CM, 1) + ' cm', cx, Math.max(20, S - st.d - 24), '#e63946');
          D.burbuja(g, '÷ d = ' + fmt(st.dist / st.d, 3), cx, Math.max(48, S - st.d + 6), '#1d3557');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">La llanta de esta rueda está untada de pintura roja: al rodar deja una raya en el piso, sobre una cinta métrica.</p>');
          E.apuesta('En una vuelta completa, ¿cuántos diámetros avanza la rueda?', [['2', 'Unos 2 diámetros'], ['3', 'Un poco más de 3'], ['4', 'Unos 4']]);
        },
        function (E, st) {
          E.recordarApuesta();
          E.p('<p>Cambie el tamaño de la rueda con la manija de arriba y hágala rodar una vuelta. <b>Anote tres ruedas distintas.</b></p>');
          var fila = E.fila();
          E.boton('▶ Rodar una vuelta', function () { if (st.animando) return; st.dist = 0; var meta = PI * st.d; E.animar(2600, function (t) { st.dist = ease(t) * meta; }, function () { st.dist = meta; E.dibujar(); }); }, 'prim', fila);
          E.boton('↺ Volver al inicio', function () { st.dist = 0; E.dibujar(); }, '', fila);
          E.anotar({ boton: '📌 Anotar esta rueda', cols: ['diámetro d', 'una vuelta', 'vuelta ÷ d'],
            valido: function (st) { return st.dist < PI * st.d - .5 ? 'Primero hágala rodar una vuelta completa.' : null; },
            fila: function (st) { return [fmt(dcm(st), 1) + ' cm', fmt(st.dist / CM, 1) + ' cm', '<b>' + fmt(st.dist / st.d, 3) + '</b>']; },
            sep: function (st) { return [dcm(st)]; }, minSep: 2.5, cerca: 'Esa rueda es casi igual a una anotada: cambie el tamaño.' });
        },
        function (E, st) {
          E.p('<p>Todas las ruedas avanzan 3,14… diámetros por vuelta. Ese número es <b>π</b>: la longitud de la circunferencia es <i>C</i> = π<i>d</i> = 2π<i>r</i>. ¿Y el área? Corte el círculo como una pizza y reordene las porciones.</p>');
          var fila = E.fila(), bots = [];
          [4, 8, 16, 32].forEach(function (n) { var b = E.boton(n + ' porciones', function () { st.n = n; bots.forEach(function (x) { x.classList.toggle('activo', x === b); }); E.dibujar(); }, 'chico' + (st.n === n ? ' activo' : ''), fila); bots.push(b); });
          var fila2 = E.fila(), preg = false;
          E.boton('⇄ Reordenar las porciones', function () {
            var de = st.arma, a = de > .5 ? 0 : 1;
            E.animar(1800, function (t) { st.arma = de + (a - de) * t; }, function () {
              if (!preg && st.arma > .5) {
                preg = true;
                E.pregunta('Con muchas porciones, la figura reordenada se parece a un rectángulo. ¿Qué medidas tiene?', [['ok', 'Base πr y altura r'], ['2pi', 'Base 2πr y altura r'], ['2r', 'Base πr y altura 2r']], {
                  correcta: 'ok', ok: '¡Eso! Media corteza abajo, media arriba; y el lado es un radio.',
                  mal: { '2pi': 'La corteza se reparte: la mitad queda arriba y la mitad abajo.', '2r': 'Mire el lado vertical: es una sola porción, de largo r.' },
                  alAcertar: function () { E.prueba(['La mitad de las porciones queda con la corteza abajo y la otra mitad arriba: la base mide media circunferencia, <b>π<i>r</i></b>.', 'La altura es el largo de una porción: el radio <b><i>r</i></b>.', 'Al cortar más y más fino, la figura se vuelve un rectángulo: <b>área = π<i>r</i> · <i>r</i> = π<i>r</i>²</b>.']); } });
              }
            });
          }, 'prim', fila2);
        },
        function (E) {
          E.teorema('e7-8-2', 'El área del círculo de radio <i>r</i> es π<i>r</i>². Su longitud (Teorema 7.8.1) es 2π<i>r</i>.');
          E.p('<p>π no es 3,14 exacto: es un número irracional, 3,14159… Para las cuentas a mano basta 3,14 o 22/7.</p>');
          E.siguiente('A los retos →');
        },
        function (E, st) {
          var fila = E.fila();
          E.boton('▶ Rodar una vuelta', function () { if (st.animando) return; st.dist = 0; var meta = PI * st.d; E.animar(2600, function (t) { st.dist = ease(t) * meta; }, function () { st.dist = meta; E.dibujar(); }); }, 'prim', fila);
          E.boton('↺ Volver al inicio', function () { st.dist = 0; E.dibujar(); }, '', fila);
          E.retos([
            { t: 'Una vuelta de 100 cm', txt: 'Ajuste la rueda (con la manija) para que una vuelta avance 100 cm.', check: function (st) { return Math.abs(PI * dcm(st) - 100) < 1.3; }, ok: function (st) { return 'd = ' + fmt(dcm(st), 1) + ' cm, porque 100 ÷ π ≈ 31,8.'; } },
            { t: 'Pizza familiar', txt: 'Una pizza tiene 30 cm de diámetro. ¿Cuál es su área? (use π ≈ 3,14)', pedir: 'área =', unidad: 'cm²', resp: 706.5, tol: 3, ok: '3,14 · 15² ≈ 706,5 cm².', pista: 'Use el radio, no el diámetro: r = 15.' },
            { t: 'En bicicleta', txt: 'La rueda de una bicicleta mide 70 cm de diámetro. ¿Cuántas vueltas da en 1 km? (redondee al entero)', pedir: 'vueltas =', resp: 455, tol: 1, ok: '100 000 cm ÷ (π · 70 cm) ≈ 455 vueltas.', pista: 'Una vuelta = π · 70 cm. Pase 1 km a cm.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     7.6 · La mesa redonda (cuadriláteros cíclicos)
     ===================================================================== */
  R['cuadrilateros-ciclicos'] = function (raiz) {
    var W = 720, H = 500, O = [360, 250], RR = 165, rad = function (x) { return x * PI / 180; };
    var ROPA = ['#c0392b', '#2e86ab', '#3c9d5d', '#8e44ad'], NOM = ['A', 'B', 'C', 'D'];
    function n2(a) { a = a % (2 * PI); return a < 0 ? a + 2 * PI : a; }
    function pt(t) { return [O[0] + RR * Math.cos(t), O[1] + RR * Math.sin(t)]; }
    function V(st) { var p = st.t.map(pt); if (st.libreD) p[3] = st.Dp; return p; }
    function angulos(st) { var p = V(st); return [G.ang(p[0], p[3], p[1]), G.ang(p[1], p[0], p[2]), G.ang(p[2], p[1], p[3]), G.ang(p[3], p[2], p[0])]; }
    function angDe(st, i) { if (i === 3 && st.libreD) return Math.atan2(st.Dp[1] - O[1], st.Dp[0] - O[0]); return st.t[i]; }
    crear(raiz, {
      id: '7-6', icono: '🍽️', titulo: 'Recorrido: la mesa redonda', sub: 'Descubra los cuadriláteros cíclicos · unos 8 minutos',
      tema: { osc: '#24160d', osc2: '#3d2717', lienzo: '#2a1b11', acento: '#9a4a1a', oro: '#e0a100' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { t: [rad(205), rad(292), rad(14), rad(118)], libreD: false, Dp: null }; },
      alEntrar: function (i, st) { if (i !== 4) st.libreD = false; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = V(st);
        return p.map(function (q, i) {
          return { p: q, col: '#ffd166', mover: function (x) {
            if (i === 3 && st.libreD) { var v = [clamp(x[0], 30, W - 30), clamp(x[1], 30, H - 30)]; if ([0, 1, 2].every(function (k) { return G.d(v, p[k]) > 40; })) st.Dp = v; return; }
            var t = Math.atan2(x[1] - O[1], x[0] - O[0]), a = angDe(st, (i + 3) % 4), b = angDe(st, (i + 1) % 4), gap = rad(14);
            if (n2(t - a) > gap && n2(b - t) > gap && n2(t - a) < n2(b - a)) st.t[i] = t;
          } };
        });
      },
      dibujar: function (g, st) {
        var p = V(st), an = angulos(st), i;
        var luz = g.createRadialGradient(O[0], O[1] - 30, 30, O[0], O[1], 330); luz.addColorStop(0, 'rgba(255,220,160,.3)'); luz.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
        for (i = 0; i < 4; i++) {
          if (i === 3 && st.libreD) continue;
          var t = st.t[i], cpos = [O[0] + (RR + 52) * Math.cos(t), O[1] + (RR + 52) * Math.sin(t)];
          g.save(); g.translate(cpos[0], cpos[1]); g.rotate(t + PI / 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-17, -11, 38, 30); g.fillStyle = '#6b3d1f'; g.beginPath(); if (g.roundRect) g.roundRect(-20, -15, 40, 30, 6); else g.rect(-20, -15, 40, 30); g.fill(); g.fillStyle = '#8a5530'; g.fillRect(-20, 9, 40, 6); g.restore();
        }
        g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#7a4a26'; g.beginPath(); g.arc(O[0], O[1], RR + 22, 0, 7); g.fill(); g.restore();
        var mesa = g.createRadialGradient(O[0] - 40, O[1] - 50, 20, O[0], O[1], RR + 22); mesa.addColorStop(0, '#c78d55'); mesa.addColorStop(1, '#8a5429');
        g.fillStyle = mesa; g.beginPath(); g.arc(O[0], O[1], RR + 22, 0, 7); g.fill();
        for (i = 0; i < 14; i++) { g.strokeStyle = 'rgba(80,40,10,' + (.06 + rnd(i) * .1) + ')'; g.lineWidth = 1 + rnd(i + 3) * 1.5; g.beginPath(); g.ellipse(O[0] + 8, O[1] - 4, 20 + i * 12 + rnd(i) * 6, 14 + i * 11, .2, 0, 7); g.stroke(); }
        g.strokeStyle = '#5e3518'; g.lineWidth = 3; g.beginPath(); g.arc(O[0], O[1], RR + 22, 0, 7); g.stroke();
        g.save(); g.strokeStyle = 'rgba(255,240,220,.45)'; g.lineWidth = 1.5; g.setLineDash([3, 6]); g.beginPath(); g.arc(O[0], O[1], RR, 0, 7); g.stroke(); g.restore();
        if (st.prueba >= 1) { var tb = st.t[1], tdd = angDe(st, 3); g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(76,201,240,.85)'; g.lineWidth = 9; g.beginPath(); g.arc(O[0], O[1], RR, tb, tb + n2(tdd - tb)); g.stroke(); g.restore(); }
        if (st.prueba >= 2) { var td = angDe(st, 3), tb2 = st.t[1]; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(244,162,97,.9)'; g.lineWidth = 9; g.beginPath(); g.arc(O[0], O[1], RR, td, td + n2(tb2 - td)); g.stroke(); g.restore(); }
        g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 5; g.shadowOffsetY = 3; D.camino(g, p); g.strokeStyle = '#e63946'; g.lineWidth = 3.2; g.lineJoin = 'round'; g.stroke(); g.restore();
        D.tinte(g, p, 'rgba(255,255,255,.08)');
        var cols = ['#f4a261', '#4cc9f0', '#f4a261', '#4cc9f0'];
        for (i = 0; i < 4; i++) D.ang(g, p[i], p[(i + 3) % 4], p[(i + 1) % 4], 28, cols[i], { alfa: .35 });
        for (i = 0; i < 4; i++) {
          var q = p[i], fuera = G.u(G.s(q, O)), adentro = G.k(fuera, -1);
          g.save(); g.fillStyle = '#d4a017'; g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fill(); g.restore();
          if (!(i === 3 && st.libreD)) D.persona(g, G.a(q, G.k(fuera, 30)), O, ROPA[i]);
          else D.persona(g, G.a(q, [0, 22]), O, ROPA[i]);
          D.etq(g, NOM[i], q[0] + fuera[0] * 58, q[1] + fuera[1] * 58, '#fff3e0', 22, 'rgba(30,15,5,.85)');
          if (st.etapa >= 1) { var bis = G.u(G.a(G.u(G.s(p[(i + 3) % 4], q)), G.u(G.s(p[(i + 1) % 4], q)))); D.burbuja(g, fmt(an[i], 1) + '°', q[0] + bis[0] * 58, q[1] + bis[1] * 58, i % 2 ? '#1b7fa3' : '#c46a1b'); }
        }
        if (st.prueba >= 3) D.burbuja(g, 'arco BCD + arco DAB = 360°  ⇒  ∡A + ∡C = 180°', W / 2, 24, '#9a4a1a');
        if (st.libreD) D.burbuja(g, '∡B + ∡D = ' + fmt(an[1] + an[3], 1) + '°', W / 2, H - 22, Math.abs(an[1] + an[3] - 180) < .8 ? '#2a9d5c' : '#6b3d1f');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Cuatro amigos se sientan alrededor de una mesa redonda y tensan una cuerda roja entre ellos, con las puntas en la orilla de la mesa.</p>');
          E.apuesta('¿Cuánto suman los ángulos de la cuerda en dos esquinas opuestas, A y C?', [['180', 'Siempre 180°'], ['360', 'Siempre 360°'], ['dep', 'Depende de dónde se sienten']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Mueva a los amigos alrededor de la mesa (los círculos amarillos). <b>Anote tres posiciones bien distintas.</b></p>');
          E.anotar({ boton: '📌 Anotar esta posición', cols: ['∡A', '∡C', '∡A + ∡C', '∡B + ∡D'],
            fila: function (st) { var a = angulos(st); return [fmt(a[0], 1) + '°', fmt(a[2], 1) + '°', '<b>' + fmt(a[0] + a[2], 1) + '°</b>', '<b>' + fmt(a[1] + a[3], 1) + '°</b>']; },
            sep: function (st) { var a = angulos(st); return [a[0], a[1]]; }, minSep: 8 });
        },
        function (E) {
          E.p('<p>Siempre 180°. Recuerde el teatro de la sección 7.5: un ángulo inscrito mide <b>la mitad del arco</b> que abarca.</p>');
          E.pregunta('∡A abarca el arco BCD y ∡C abarca el arco DAB. ¿Cuánto suman esos dos arcos?', [['360', '360°: entre los dos dan la vuelta completa'], ['180', '180°'], ['dep', 'Depende de las posiciones']], {
            correcta: '360', ok: '¡Claro! Los dos arcos juntos son toda la circunferencia.',
            mal: 'Recorra la orilla: el arco BCD y el arco DAB, juntos, ¿qué cubren?',
            alAcertar: function () {
              E.prueba(['∡<i>A</i> es inscrito y abarca el arco <i>BCD</i> (azul): mide la mitad de ese arco.',
                '∡<i>C</i> abarca el arco <i>DAB</i> (naranja): mide la mitad de ese arco.',
                'Los dos arcos forman la circunferencia completa: <b>∡<i>A</i> + ∡<i>C</i> = 360° ÷ 2 = 180°</b>. Lo mismo para ∡<i>B</i> + ∡<i>D</i>.']);
            } });
        },
        function (E) {
          E.teorema('e7-6-2', 'Un cuadrilátero convexo es cíclico (sus cuatro vértices están en una circunferencia) si y solo si sus ángulos opuestos son suplementarios: suman 180°.');
          E.p('<p>El «si y solo si» dice dos cosas: lo que acaba de ver y su recíproco. El último reto es justo el recíproco.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un rectángulo', txt: 'Siente a los amigos de modo que la cuerda forme un rectángulo.', listo: function (st) { return !st.libreD; }, check: function (st) { return angulos(st).every(function (a) { return Math.abs(a - 90) < 1.2; }); }, ok: 'Sus diagonales pasan por el centro: son diámetros de la mesa.' },
            { t: 'Calcule', txt: 'En un cuadrilátero cíclico, ∡B = 112°. ¿Cuánto mide ∡D?', pedir: '∡D =', unidad: '°', resp: 68, ok: '180° − 112° = 68°.', pista: 'Son ángulos opuestos.' },
            { t: 'El amigo que se levanta', txt: 'D se levanta y puede caminar por todo el salón. Llévelo a un lugar donde ∡B + ∡D = 180°.', accion: 'Que D se levante', al: function (st) { st.libreD = true; st.Dp = [O[0] + RR * .45 * Math.cos(st.t[3]), O[1] + RR * .45 * Math.sin(st.t[3])]; }, listo: function (st) { return st.libreD; }, check: function (st) { var a = angulos(st); return Math.abs(a[1] + a[3] - 180) < .8; }, ok: function (st) { return '¡Volvió a la orilla de la mesa! (Está a ' + fmt(Math.abs(G.d(st.Dp, O) - RR) / 10, 1) + ' cm de ella.) Si los opuestos suman 180°, el cuadrilátero es cíclico.'; } }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     8.7 · Las pilas de monedas (Cavalieri)
     ===================================================================== */
  R['volumen-y-principio-de-cavalieri'] = function (raiz) {
    var W = 720, H = 480, MESA = 418, N = 24, RX = 46, RY = 13, TH = 10, X1 = 190, X2 = 470;
    function off(st, u) { return 2 * u * (1 - u) * st.mid + u * u * st.top; }
    function moneda(g, x, yb, rojo) {
      var yt = yb - TH;
      g.beginPath(); g.moveTo(x - RX, yt); g.lineTo(x - RX, yb); g.ellipse(x, yb, RX, RY, 0, PI, 0, true); g.lineTo(x + RX, yt); g.ellipse(x, yt, RX, RY, 0, 0, PI, false); g.closePath();
      var gr = g.createLinearGradient(x - RX, 0, x + RX, 0); gr.addColorStop(0, '#9c6a17'); gr.addColorStop(.35, '#f6d77e'); gr.addColorStop(.6, '#d9a93a'); gr.addColorStop(1, '#8f5f12');
      g.fillStyle = gr; g.fill(); g.strokeStyle = '#7a5210'; g.lineWidth = .8; g.stroke();
      if (rojo) { g.fillStyle = 'rgba(230,57,70,.55)'; g.fill(); }
      var tg = g.createRadialGradient(x - 12, yt - 4, 3, x, yt, RX); tg.addColorStop(0, '#fff1bd'); tg.addColorStop(1, '#ddb04c');
      g.beginPath(); g.ellipse(x, yt, RX, RY, 0, 0, 2 * PI); g.fillStyle = tg; g.fill(); g.strokeStyle = '#9c6d17'; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.ellipse(x, yt, RX * .78, RY * .78, 0, 0, 2 * PI); g.strokeStyle = 'rgba(140,95,20,.45)'; g.stroke();
      if (rojo) { g.beginPath(); g.ellipse(x, yt, RX, RY, 0, 0, 2 * PI); g.fillStyle = 'rgba(230,57,70,.45)'; g.fill(); }
    }
    function yDe(i) { return MESA - i * TH; }
    crear(raiz, {
      id: '8-7', icono: '🪙', titulo: 'Recorrido: las pilas de monedas', sub: 'Descubra el principio de Cavalieri · unos 8 minutos',
      tema: { osc: '#2e2410', osc2: '#4d3c19', lienzo: '#efe3cf', acento: '#8a6a12', oro: '#e63946' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: MESA },
      estado: function () { return { top: 70, mid: 0, hc: 9 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var yTop = MESA - N * TH;
        var m = [
          { p: [X2 + st.top, yTop - 2], col: '#2e86ab', mover: function (x) { st.top = clamp(x[0] - X2, -170, 210); } },
          { p: [X2 + off(st, .5), MESA - N * TH / 2 - TH / 2], col: '#2e86ab', mover: function (x) { st.mid = clamp(2 * (x[0] - X2 - .25 * st.top), -320, 320); } }
        ];
        if (st.etapa >= 1) m.push({ p: [26, yDe(st.hc) - TH / 2], col: '#e63946', mover: function (x) { st.hc = clamp(Math.round((MESA - x[1]) / TH - .5), 0, N - 1); } });
        return m;
      },
      dibujar: function (g, st) {
        var corte = st.etapa >= 1, i;
        g.save(); g.fillStyle = 'rgba(40,20,5,.25)'; g.beginPath(); g.ellipse(X1 + 8, MESA + 6, RX + 10, RY + 4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X2 + 8, MESA + 6, RX + 10, RY + 4, 0, 0, 7); g.fill(); g.restore();
        function pila(desde, hasta) { for (i = desde; i <= hasta; i++) { moneda(g, X1, yDe(i), corte && i === st.hc); moneda(g, X2 + off(st, i / (N - 1)), yDe(i), corte && i === st.hc); } }
        if (corte) {
          pila(0, st.hc);
          var y = yDe(st.hc) - TH / 2;
          g.save(); g.beginPath(); g.moveTo(30, y + 14); g.lineTo(640, y + 14); g.lineTo(700, y - 16); g.lineTo(90, y - 16); g.closePath(); g.fillStyle = 'rgba(230,57,70,.13)'; g.fill(); g.strokeStyle = 'rgba(230,57,70,.65)'; g.lineWidth = 1.5; g.stroke(); g.restore();
          pila(st.hc + 1, N - 1);
          var sec = '4,52 cm²', xd = Math.min(W - 52, X2 + off(st, st.hc / (N - 1)) + RX + 50);
          D.burbuja(g, sec, X1 - RX - 46, y, '#e63946');
          D.burbuja(g, sec, xd, y, '#e63946');
          D.rotulo(g, 'altura ' + fmt(st.hc * .2 + .1, 1) + ' cm', X1 - RX - 46, y + 26, '#8a1c26', 12, 700, 'rgba(255,255,255,.85)');
        } else pila(0, N - 1);
        var ytop = MESA - N * TH - 36;
        D.rotulo(g, '24 monedas', X1, ytop, '#3a2a10', 15, 700, 'rgba(255,250,240,.9)');
        D.rotulo(g, '24 monedas', X2 + st.top, ytop, '#3a2a10', 15, 700, 'rgba(255,250,240,.9)');
        if (st.etapa >= 3) { D.burbuja(g, 'V = 21,7 cm³', X1, ytop - 26, '#8a6a12'); D.burbuja(g, 'V = 21,7 cm³', X2 + st.top, ytop - 26, '#8a6a12'); }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Dos pilas con las mismas 24 monedas. La de la derecha se puede inclinar y torcer con las manijas azules.</p>');
          E.apuesta('¿Cuál de las dos pilas ocupa más espacio (más volumen)?', [['recta', 'La recta'], ['incl', 'La inclinada'], ['igual', 'Ocupan lo mismo']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Deforme la pila de la derecha y suba o baje el <b>plano rojo</b> (manija roja de la izquierda): corta las dos pilas a la misma altura. <b>Anote tres cortes</b>, con la pila deformada de maneras distintas.</p>');
          E.anotar({ boton: '📌 Anotar este corte', cols: ['altura', 'corte izquierda', 'corte derecha'],
            fila: function (st) { return [fmt(st.hc * .2 + .1, 1) + ' cm', '4,52 cm²', '4,52 cm²']; },
            sep: function (st) { return [st.hc, st.top / 20, st.mid / 20]; }, minSep: 2 });
        },
        function (E) {
          E.pregunta('A cada altura, los dos cortes tienen la misma área. ¿Qué se puede concluir?', [['vol', 'Las dos pilas tienen el mismo volumen'], ['sup', 'Tienen la misma superficie exterior'], ['forma', 'Tienen la misma forma']], {
            correcta: 'vol', ok: '¡Así es! Mismo volumen, aunque la forma sea otra.',
            mal: { sup: 'Mire los bordes: la pila torcida muestra más superficie de lado. Lo que se conserva es otra cosa.', forma: 'Claramente no tienen la misma forma.' },
            alAcertar: function () {
              E.prueba(['Cada moneda es una rebanada delgada; la pila es la suma de sus rebanadas.',
                'Rebanada por rebanada, las dos pilas tienen exactamente las mismas piezas.',
                'Correr una rebanada de lado no cambia su volumen: el total es el mismo.',
                'Si las rebanadas se hacen cada vez más delgadas, la idea vale para cualquier sólido: es el <b>principio de Cavalieri</b>.']);
            } });
        },
        function (E) {
          E.teorema('e8-7-1', '<b>Principio de Cavalieri</b> (postulado V4): si dos sólidos tienen bases en un mismo plano y todo plano paralelo a ese plano los corta en secciones de igual área, tienen el mismo volumen.');
          E.p('<p>De aquí sale que un prisma oblicuo tiene el mismo volumen que uno recto de igual base y altura: <i>V</i> = <i>B</i> · <i>h</i> (Teorema 8.7.2).</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Volumen de la pila', txt: 'Cada moneda tiene radio 1,2 cm y grosor 0,2 cm. ¿Cuál es el volumen de la pila torcida de 24 monedas? (π ≈ 3,14; a décimas)', pedir: 'V =', unidad: 'cm³', resp: 21.7, tol: 0.15, ok: 'π · 1,2² · 0,2 · 24 ≈ 21,7 cm³: lo mismo que la recta.', pista: 'Es un cilindro de altura 24 · 0,2 = 4,8 cm.' },
            { t: 'Prisma oblicuo', txt: 'Un prisma oblicuo tiene base de 12 cm², altura de 5 cm y aristas laterales de 7 cm. ¿Su volumen?', pedir: 'V =', unidad: 'cm³', resp: 60, ok: 'Base × altura = 60 cm³. La arista de 7 cm no interviene.', pista: 'Cavalieri: es como un prisma recto de la misma base y altura.' },
            { t: 'La pila más torcida', txt: 'Deforme la pila hasta que la moneda de arriba quede corrida más de un diámetro completo.', check: function (st) { return Math.abs(st.top) > 2 * RX; }, ok: 'Muy torcida… y sigue siendo el volumen de 24 monedas.' }
          ]);
        }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
