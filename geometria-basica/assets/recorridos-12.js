/* Geometría Básica — recorridos de D.1, D.4, D.5, A.1–A.4 y 3.1 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function deg(r) { return r * 180 / PI; } function rad(d) { return d * PI / 180; }
  function vec(g, a, b, col, lw) { D.flecha(g, a, b, 'rgba(0,0,0,.3)', (lw || 3) + 3); D.flecha(g, a, b, col, lw || 3); }
  function ejes(g, px, xr, yr, col) { D.flecha(g, px([xr[0], 0]), px([xr[1], 0]), col, 1.5); D.flecha(g, px([0, yr[0]]), px([0, yr[1]]), col, 1.5); for (var i = Math.ceil(xr[0]); i < xr[1]; i++) if (i) D.seg(g, [px([i, 0])[0], px([i, 0])[1] - 4], [px([i, 0])[0], px([i, 0])[1] + 4], col, 1.2); for (i = Math.ceil(yr[0]); i < yr[1]; i++) if (i) D.seg(g, [px([0, i])[0] - 4, px([0, i])[1]], [px([0, i])[0] + 4, px([0, i])[1]], col, 1.2); }
  function sg(x) { return (x < 0 ? '− ' : '+ ') + fmt(Math.abs(x), 0); }

  /* D.1 · El radar */
  R['la-circunferencia'] = function (raiz) {
    var W = 720, H = 440, O = [100, 400], K = 34;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K), Math.round((O[1] - q[1]) / K)]; }
    crear(raiz, {
      id: 'D-1', icono: '📡', titulo: 'Recorrido: el radar', sub: 'Descubra la ecuación de la circunferencia · unos 5 minutos',
      tema: { osc: '#0f2f1f', osc2: '#164a30', lienzo: '#0d2a1a', acento: '#1c6b3c', oro: '#7cf2a0' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { C: [7, 5], r: 4, t: .7 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.C), col: '#7cf2a0', mover: function (q) { var c = co(q); st.C = [clamp(c[0], 2, 15), clamp(c[1], 2, 9)]; } }, { p: px([st.C[0] + st.r, st.C[1]]), col: '#ffd166', mover: function (q) { st.r = clamp(Math.round((q[0] - px(st.C)[0]) / K), 1, 7); } }]; },
      dibujar: function (g, st) {
        g.fillStyle = '#062012'; g.fillRect(0, 0, W, H);
        ejes(g, px, [-.5, 17.5], [-.5, 11], 'rgba(124,242,160,.45)');
        var c = px(st.C), r = st.r * K, a = (performance.now() / 1200) % (2 * PI);
        g.save(); for (var k = 1; k <= 3; k++) { g.strokeStyle = 'rgba(124,242,160,' + (.15 + k * .05) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(c[0], c[1], r * k / 3, 0, 7); g.stroke(); } g.restore();
        g.save(); g.beginPath(); g.moveTo(c[0], c[1]); g.arc(c[0], c[1], r, a - .6, a); g.closePath(); g.fillStyle = 'rgba(124,242,160,.25)'; g.fill(); g.restore();
        g.save(); g.strokeStyle = '#7cf2a0'; g.lineWidth = 3; g.shadowColor = '#7cf2a0'; g.shadowBlur = 10; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.stroke(); g.restore();
        var P = [st.C[0] + st.r * Math.cos(st.t), st.C[1] + st.r * Math.sin(st.t)]; D.seg(g, c, px(P), '#ffd166', 2); D.punto(g, px(P), '#ffd166', 5);
        D.burbuja(g, 'centro (' + st.C.join(', ') + ')   radio ' + st.r, 180, 28, '#1c6b3c');
        if (st.etapa >= 1) D.burbuja(g, '(x − ' + st.C[0] + ')² + (y − ' + st.C[1] + ')² = ' + st.r * st.r, 500, 28, '#0f2f1f', '#7cf2a0');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un radar detecta todo lo que está a cierta distancia <i>r</i> de la antena, en el centro (<i>h</i>, <i>k</i>). Esos puntos forman una circunferencia.</p>'); E.apuesta('¿Qué ecuación cumplen los puntos (x, y) que están a distancia r de (h, k)?', [['f', '(x − h)² + (y − k)² = r²'], ['g', '(x − h) + (y − k) = r'], ['h', 'x² + y² = r']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el centro (verde) y el radio (amarillo). <b>Anote tres circunferencias.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['centro', 'radio', 'ecuación'], fila: function (st) { return ['(' + st.C.join(', ') + ')', st.r, '(x − ' + st.C[0] + ')² + (y − ' + st.C[1] + ')² = ' + st.r * st.r]; }, sep: function (st) { return st.C.concat([st.r]); }, minSep: 1 }); },
        function (E) { E.pregunta('Si se desarrollan los cuadrados, ¿qué forma tiene la ecuación?', [['g', 'x² + y² + Dx + Ey + F = 0'], ['h', 'Ax + By = C'], ['i', 'y = ax² + bx + c']], { correcta: 'g', ok: '¡Eso! Y completando cuadrados se vuelve atrás.', mal: 'Desarrolle (x − h)².', alAcertar: function () { E.prueba(['La distancia de (<i>x</i>, <i>y</i>) a (<i>h</i>, <i>k</i>) es √((<i>x</i> − <i>h</i>)² + (<i>y</i> − <i>k</i>)²); igualarla a <i>r</i> y elevar al cuadrado da <b>(<i>x</i> − <i>h</i>)² + (<i>y</i> − <i>k</i>)² = <i>r</i>²</b>.', 'Desarrollando: <i>x</i>² + <i>y</i>² − 2<i>hx</i> − 2<i>ky</i> + (<i>h</i>² + <i>k</i>² − <i>r</i>²) = 0.', 'Al revés, completando cuadrados en <i>x</i>² + <i>y</i>² + <i>Dx</i> + <i>Ey</i> + <i>F</i> = 0 se encuentran el centro y el radio.']); } }); },
        function (E) { E.teorema(null, 'La circunferencia de centro (<i>h</i>, <i>k</i>) y radio <i>r</i> tiene ecuación (<i>x</i> − <i>h</i>)² + (<i>y</i> − <i>k</i>)² = <i>r</i>².'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Por el origen', txt: 'Arme una circunferencia con centro (3, 4) que pase por el origen. (Mueva el centro y ajuste el radio.)', check: function (st) { return st.C[0] === 3 && st.C[1] === 4 && st.r === 5; }, ok: '√(9 + 16) = 5.' },
          { t: 'Completar cuadrados', txt: 'x² + y² − 6x + 8y = 0. ¿Cuál es el radio?', pedir: 'r =', resp: 5, ok: '(x − 3)² + (y + 4)² = 25.' }]); }
      ]
    });
  };

  /* D.4 · Los dos faros (hipérbola) */
  R['la-hiperbola'] = function (raiz) {
    var W = 720, H = 440, O = [360, 230], K = 40;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function b(st) { return Math.sqrt(Math.max(.01, st.c * st.c - st.a * st.a)); }
    function P(st) { return [st.a * Math.cosh(st.s), b(st) * Math.sinh(st.s)]; }
    function faro(g, p) { g.save(); g.fillStyle = '#f4f1e8'; g.beginPath(); g.moveTo(p[0] - 8, p[1] + 10); g.lineTo(p[0] - 5, p[1] - 22); g.lineTo(p[0] + 5, p[1] - 22); g.lineTo(p[0] + 8, p[1] + 10); g.fill(); g.fillStyle = '#d1495b'; g.fillRect(p[0] - 6, p[1] - 10, 12, 5); g.fillStyle = '#ffd23f'; g.shadowColor = '#ffd23f'; g.shadowBlur = 16; g.beginPath(); g.arc(p[0], p[1] - 26, 5, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: 'D-4', icono: '🗼', titulo: 'Recorrido: los dos faros', sub: 'Descubra la hipérbola · unos 6 minutos',
      tema: { osc: '#0f2f4a', osc2: '#17476e', lienzo: '#2a7fb8', acento: '#17609a', oro: '#f2a541' },
      W: W, H: H, fondo: 'mar',
      estado: function () { return { a: 2, c: 4, s: .6 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(P(st)), col: '#f2a541', mover: function (q) { var y = (O[1] - q[1]) / K; st.s = clamp(Math.asinh(y / b(st)), -1.6, 1.6); } }, { p: px([st.a, 0]), col: '#ffffff', mover: function (q) { st.a = clamp(Math.round((q[0] - O[0]) / K * 4) / 4, .5, st.c - .25); } }]; },
      dibujar: function (g, st) {
        var bb = b(st); [1, -1].forEach(function (sg2) { var pts = []; for (var s = -2; s <= 2.001; s += .04) { var q = px([sg2 * st.a * Math.cosh(s), bb * Math.sinh(s)]); if (q[1] > -20 && q[1] < H + 20) pts.push(q); } g.save(); g.strokeStyle = sg2 > 0 ? '#ffd27a' : 'rgba(255,210,122,.45)'; g.lineWidth = 3; g.setLineDash(sg2 > 0 ? [] : [6, 5]); g.beginPath(); pts.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); g.restore(); });
        var F1 = px([-st.c, 0]), F2 = px([st.c, 0]), p = P(st), Pp = px(p);
        D.seg(g, F1, Pp, 'rgba(255,255,255,.8)', 2, [6, 4]); D.seg(g, F2, Pp, 'rgba(255,255,255,.8)', 2, [6, 4]);
        faro(g, F1); faro(g, F2);
        g.save(); g.fillStyle = '#7a3e22'; g.beginPath(); g.ellipse(Pp[0], Pp[1], 16, 6, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(Pp[0], Pp[1] - 4); g.lineTo(Pp[0], Pp[1] - 26); g.lineTo(Pp[0] + 14, Pp[1] - 6); g.fill(); g.restore();
        var d1 = G.d(p, [-st.c, 0]), d2 = G.d(p, [st.c, 0]);
        D.burbuja(g, 'PF₁ − PF₂ = ' + fmt(d1, 2) + ' − ' + fmt(d2, 2) + ' = ' + fmt(d1 - d2, 2), 230, 28, '#f2a541', '#2b1a00'); D.burbuja(g, 'a = ' + fmt(st.a, 2) + '  b = ' + fmt(bb, 2) + '  c = ' + st.c, 540, 28, '#0f2f4a');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos faros emiten una señal al mismo tiempo. Un barco mide cuánto antes le llega una que la otra: eso le dice la <b>diferencia</b> de sus distancias a los faros.</p>'); E.apuesta('Si la diferencia es siempre la misma, ¿sobre qué curva está el barco?', [['hip', 'Una hipérbola'], ['elip', 'Una elipse'], ['recta', 'Una recta']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el barco por la curva (naranja) y cambie la diferencia (blanco). <b>Anote tres puntos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['PF₁', 'PF₂', 'diferencia', '2a'], fila: function (st) { var p = P(st), d1 = G.d(p, [-st.c, 0]), d2 = G.d(p, [st.c, 0]); return [fmt(d1, 2), fmt(d2, 2), '<b>' + fmt(d1 - d2, 2) + '</b>', fmt(2 * st.a, 2)]; }, sep: function (st) { return [st.s * 3, st.a]; }, minSep: 1 }); },
        function (E) { E.pregunta('En la hipérbola, ¿qué relación hay entre a, b y c?', [['f', 'c² = a² + b²'], ['g', 'a² = b² + c²'], ['h', 'c = a + b']], { correcta: 'f', ok: '¡Eso! Al revés que en la elipse:', mal: 'Aquí c > a: los faros están más lejos que los vértices.', alAcertar: function () { E.prueba(['Los puntos con |<i>PF</i>₁ − <i>PF</i>₂| = 2<i>a</i> forman una <b>hipérbola</b> de dos ramas (una por cada signo).', 'Como en un triángulo la diferencia de dos lados es menor que el tercero, 2<i>a</i> < 2<i>c</i>. Se define <i>b</i> por <b><i>c</i>² = <i>a</i>² + <i>b</i>²</b>.', 'La ecuación canónica es <i>x</i>²/<i>a</i>² − <i>y</i>²/<i>b</i>² = 1. Así funcionaba la navegación LORAN.']); } }); },
        function (E) { E.teorema('eD-4-2', 'La hipérbola de focos (±<i>c</i>, 0) y diferencia de distancias 2<i>a</i> tiene ecuación <i>x</i>²/<i>a</i>² − <i>y</i>²/<i>b</i>² = 1, con <i>c</i>² = <i>a</i>² + <i>b</i>².'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Diferencia 6', txt: 'Ajuste la curva para que la diferencia de distancias sea 6.', check: function (st) { return st.a === 3; }, ok: '2a = 6.' },
          { t: 'Calcule', txt: 'a = 3 y b = 4. ¿Dónde están los focos (c)?', pedir: 'c =', resp: 5, ok: '√(9 + 16) = 5.' }]); }
      ]
    });
  };

  /* D.5 · La linterna en la pared (cónicas) */
  R['la-ecuacion-general-de-segundo-grado'] = function (raiz) {
    var W = 720, H = 440, Hh = 4, AL = rad(25), C0 = [360, 300], K = 40;
    function borde(st) {
      var f = st.f, d = [Math.sin(f), 0, -Math.cos(f)], e1 = [Math.cos(f), 0, Math.sin(f)], pts = [];
      for (var t = 0; t <= 2 * PI + .001; t += .02) { var r = [Math.cos(AL) * d[0] + Math.sin(AL) * (Math.cos(t) * e1[0]), Math.sin(AL) * Math.sin(t), Math.cos(AL) * d[2] + Math.sin(AL) * Math.cos(t) * e1[2]]; if (r[2] < -.02) { var s = Hh / -r[2]; pts.push([C0[0] + s * r[0] * K, C0[1] - s * r[1] * K]); } else pts.push(null); }
      return pts;
    }
    function tipo(st) { var f = deg(st.f), lim = 90 - deg(AL); if (Math.abs(f - lim) < .6) return 'parábola'; if (f < .5) return 'circunferencia'; return f < lim ? 'elipse' : 'hipérbola (una rama)'; }
    crear(raiz, {
      id: 'D-5', icono: '🔦', titulo: 'Recorrido: la linterna en la pared', sub: 'Descubra las cónicas como cortes de un cono · unos 6 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#2a1b11', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { f: rad(30) }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: [80 + 300 * Math.sin(st.f) * 0, 400 - deg(st.f) * 3.6], col: '#ffd166', mover: function (q) { var d = clamp((400 - q[1]) / 3.6, 0, 85); if (Math.abs(d - 65) < 1.2) d = 65; st.f = rad(Math.round(d * 2) / 2); } }]; },
      dibujar: function (g, st) {
        g.fillStyle = '#e9dfc8'; g.fillRect(140, 20, 560, 400); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(140, 20, 560, 400);
        var pts = borde(st), seg = [], cur = [];
        pts.forEach(function (p) { if (p) cur.push(p); else if (cur.length) { seg.push(cur); cur = []; } }); if (cur.length) seg.push(cur);
        g.save(); g.beginPath(); g.rect(140, 20, 560, 400); g.clip();
        seg.forEach(function (sp) { var luz = g.createRadialGradient(C0[0], C0[1], 10, C0[0] + 120, C0[1], 420); luz.addColorStop(0, 'rgba(255,245,190,1)'); luz.addColorStop(1, 'rgba(255,220,120,.75)'); g.fillStyle = luz; g.beginPath(); sp.forEach(function (p, i) { var q = [clamp(p[0], -2000, 3000), clamp(p[1], -2000, 3000)]; if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); g.strokeStyle = '#c47800'; g.lineWidth = 2.5; g.stroke(); });
        g.restore();
        g.save(); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(70, 80, 20, 330); g.restore();
        D.rotulo(g, 'inclinación', 80, 66, '#ffe6b8', 12, 800); D.rotulo(g, fmt(deg(st.f), 1) + '°', 80, 430 - deg(st.f) * 3.6 - 30, '#ffd166', 12, 800);
        D.burbuja(g, 'la luz en la pared es: ' + tipo(st), 420, 40, '#374151');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">El haz de una linterna es un <b>cono</b> de luz. La pared lo corta, y la mancha iluminada es una curva. Usted inclina la linterna.</p>'); E.apuesta('Al ir inclinando la linterna, ¿qué formas toma la mancha de luz?', [['todas', 'Círculo, elipse, parábola y una rama de hipérbola'], ['solo', 'Solo círculos y elipses'], ['nada', 'Siempre un círculo']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Incline la linterna con la manija amarilla de la izquierda. <b>Anote las formas que aparezcan.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['inclinación', 'forma'], fila: function (st) { return [fmt(deg(st.f), 1) + '°', '<b>' + tipo(st) + '</b>']; }, sep: function (st) { return [deg(st.f) / 8]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Cuándo la mancha deja de cerrarse y se vuelve una parábola?', [['borde', 'Cuando el borde del cono queda paralelo a la pared'], ['eje', 'Cuando el eje del cono es paralelo a la pared'], ['nunca', 'Nunca']], { correcta: 'borde', ok: '¡Eso! Es el caso frontera:', mal: 'Mire el ángulo justo en que cambia la forma.', alAcertar: function () { E.prueba(['Si todos los rayos del cono chocan con la pared, la mancha es cerrada: <b>elipse</b> (círculo si la linterna mira de frente).', 'Si un rayo del borde queda paralelo a la pared, ese rayo nunca la toca: la curva se abre en una <b>parábola</b>.', 'Si se inclina más, una parte del cono queda sin tocar la pared: aparece una rama de <b>hipérbola</b>. En la ecuación <i>Ax</i>² + <i>Bxy</i> + <i>Cy</i>² + … = 0, el signo de <i>B</i>² − 4<i>AC</i> decide: negativo, cero o positivo.']); } }); },
        function (E) { E.teorema(null, 'Toda ecuación <i>Ax</i>² + <i>Bxy</i> + <i>Cy</i>² + <i>Dx</i> + <i>Ey</i> + <i>F</i> = 0 que no sea degenerada representa una elipse (<i>B</i>² − 4<i>AC</i> < 0), una parábola (= 0) o una hipérbola (> 0): las secciones de un cono.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'La parábola', txt: 'Encuentre la inclinación exacta que produce una parábola.', check: function (st) { return tipo(st) === 'parábola'; }, ok: '65° = 90° − 25° (medio ángulo del cono).' },
          { t: 'Discriminante', txt: 'Para x² + 4y² = 4, ¿cuánto vale B² − 4AC?', pedir: 'B² − 4AC =', resp: -16, ok: 'Negativo: es una elipse.' }]); }
      ]
    });
  };

  /* A.1 · La tienda (matrices) */
  R['matrices'] = function (raiz) {
    var W = 720, H = 420, PR = [2, 5, 3], PROD = ['🍞 pan', '🧀 queso', '🥛 leche'], CL = ['Ana', 'Beto'];
    function tot(st, i) { return st.Q[i].reduce(function (s, q, j) { return s + q * PR[j]; }, 0); }
    crear(raiz, {
      id: 'A-1', icono: '🧺', titulo: 'Recorrido: la tienda', sub: 'Descubra el producto de matrices · unos 5 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 330 },
      estado: function () { return { Q: [[2, 1, 3], [0, 2, 1]] }; },
      dibujar: function (g, st) {
        g.save(); g.fillStyle = '#8f5a2b'; g.fillRect(40, 250, 640, 80); g.fillStyle = '#b9783d'; g.fillRect(40, 240, 640, 14); g.restore();
        function caja(x, y, w, h, t, sub, col) { D.pol(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#fffaf0', { borde: col, lw: 2, blur: 6 }); D.rotulo(g, t, x + w / 2, y + 18, col, 13, 800); if (sub) D.rotulo(g, sub, x + w / 2, y + h - 14, '#6b4a2b', 11, 600); }
        caja(40, 30, 300, 180, 'pedidos (matriz Q)', 'filas: clientes · columnas: productos', '#8a5a12');
        PROD.forEach(function (p, j) { D.rotulo(g, p, 150 + j * 70, 72, '#3a2a14', 12, 700); });
        CL.forEach(function (c, i) { D.rotulo(g, c, 80, 112 + i * 46, '#3a2a14', 13, 800); st.Q[i].forEach(function (q, j) { D.burbuja(g, String(q), 150 + j * 70, 112 + i * 46, '#8a5a12'); }); });
        caja(380, 30, 120, 180, 'precios (P)', 'miles de pesos', '#2e86ab');
        PR.forEach(function (p, j) { D.burbuja(g, String(p), 440, 76 + j * 42, '#2e86ab'); });
        caja(540, 30, 140, 180, 'totales (Q · P)', '', '#2a9d5c');
        CL.forEach(function (c, i) { D.rotulo(g, c, 580, 96 + i * 50, '#3a2a14', 13, 800); D.burbuja(g, String(tot(st, i)), 640, 96 + i * 50, '#2a9d5c'); });
        if (st.etapa >= 1) D.rotulo(g, 'Ana: ' + st.Q[0].map(function (q, j) { return q + '·' + PR[j]; }).join(' + ') + ' = ' + tot(st, 0), W / 2, 290, '#fff3e0', 15, 800, 'rgba(40,20,5,.6)');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una tienda anota los pedidos de sus clientes en una tabla (una <b>matriz</b>) y los precios en una columna.</p>'); E.apuesta('Para obtener cuánto paga cada cliente, ¿qué se hace?', [['fila', 'Se multiplica cada fila de pedidos por la columna de precios, término a término, y se suma'], ['suma', 'Se suman todos los números'], ['col', 'Se multiplican las columnas entre sí']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie los pedidos. <b>Anote tres casos.</b></p>'); var f = E.fila(); [0, 1].forEach(function (i) { [0, 1, 2].forEach(function (j) { E.boton(CL[i] + ' ' + PROD[j].split(' ')[0] + ' +', function () { st.Q[i][j] = (st.Q[i][j] + 1) % 6; E.dibujar(); }, 'chico', f); }); }); E.anotar({ boton: '📌 Anotar', cols: ['pedido de Ana', 'total Ana', 'total Beto'], fila: function (st) { return ['(' + st.Q[0].join(', ') + ')', '<b>' + tot(st, 0) + '</b>', '<b>' + tot(st, 1) + '</b>']; }, sep: function (st) { return st.Q[0].concat(st.Q[1]); }, minSep: 1 }); },
        function (E) { E.pregunta('Para multiplicar una matriz Q por P, ¿qué debe coincidir?', [['dim', 'El número de columnas de Q con el número de filas de P'], ['igual', 'Que tengan el mismo tamaño'], ['nada', 'Nada']], { correcta: 'dim', ok: '¡Eso! Cada producto necesita una pareja para cada término:', mal: 'Piense en el pedido de Ana: tres productos, tres precios.', alAcertar: function () { E.prueba(['El elemento (<i>i</i>, <i>j</i>) de <i>QP</i> es la fila <i>i</i> de <i>Q</i> «por» la columna <i>j</i> de <i>P</i>: Σ<sub>k</sub> <i>q</i><sub>ik</sub> <i>p</i><sub>kj</sub>.', 'Por eso las columnas de <i>Q</i> (productos) deben coincidir con las filas de <i>P</i> (precios).', 'El producto no es conmutativo: <i>QP</i> y <i>PQ</i> pueden ni existir a la vez.']); } }); },
        function (E) { E.teorema(null, 'Si <i>A</i> es <i>m</i> × <i>n</i> y <i>B</i> es <i>n</i> × <i>p</i>, el producto <i>AB</i> es la matriz <i>m</i> × <i>p</i> con entradas (<i>AB</i>)<sub>ij</sub> = Σ<sub>k</sub> <i>a</i><sub>ik</sub> <i>b</i><sub>kj</sub>.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [0, 1].forEach(function (i) { [0, 1, 2].forEach(function (j) { E.boton(CL[i] + ' ' + PROD[j].split(' ')[0] + ' +', function () { st.Q[i][j] = (st.Q[i][j] + 1) % 6; E.alMover(); E.dibujar(); }, 'chico', f); }); }); E.retos([
          { t: 'Cuentas iguales', txt: 'Haga que Ana y Beto paguen lo mismo, con pedidos distintos.', check: function (st) { return tot(st, 0) === tot(st, 1) && st.Q[0].join() !== st.Q[1].join(); }, ok: 'Filas distintas pueden dar el mismo producto.' },
          { t: 'Calcule', txt: '(1 2) · (3 ; 4), es decir, fila (1, 2) por columna (3, 4).', pedir: 'resultado =', resp: 11, ok: '1·3 + 2·4 = 11.' }]); }
      ]
    });
  };

  /* A.2 · El determinante con signo */
  R['determinantes-de-orden-dos-y-tres'] = function (raiz) {
    var W = 720, H = 440, O = [300, 300], K = 55;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function co(q) { return [Math.round((q[0] - O[0]) / K * 2) / 2, Math.round((O[1] - q[1]) / K * 2) / 2]; }
    function det(st) { return st.u[0] * st.v[1] - st.u[1] * st.v[0]; }
    crear(raiz, {
      id: 'A-2', icono: '🔄', titulo: 'Recorrido: el área con signo', sub: 'Descubra el determinante y sus propiedades · unos 6 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { u: [3, 1], v: [1, 2] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.u), col: '#d1495b', mover: function (q) { st.u = co(q); } }, { p: px(st.v), col: '#2e86ab', mover: function (q) { st.v = co(q); } }]; },
      dibujar: function (g, st) {
        ejes(g, px, [-5, 7], [-4.5, 4.8], 'rgba(107,74,43,.4)');
        var d = det(st), Pq = [[0, 0], st.u, [st.u[0] + st.v[0], st.u[1] + st.v[1]], st.v].map(px);
        D.camino(g, Pq); g.fillStyle = d > 0 ? 'rgba(42,157,92,.3)' : (d < 0 ? 'rgba(209,73,91,.3)' : 'rgba(0,0,0,0)'); g.fill();
        vec(g, px([0, 0]), px(st.u), '#d1495b', 3); vec(g, px([0, 0]), px(st.v), '#2e86ab', 3);
        if (Math.abs(d) > 1e-9) { var a0 = Math.atan2(st.u[1], st.u[0]), a1 = Math.atan2(st.v[1], st.v[0]), sw = G.giro(a1 - a0); g.save(); g.strokeStyle = d > 0 ? '#2a9d5c' : '#d1495b'; g.lineWidth = 2.5; g.beginPath(); g.arc(O[0], O[1], 36, -a0, -a0 - sw, sw > 0); g.stroke(); g.restore(); }
        D.burbuja(g, 'det [ u ; v ] = ' + fmt(d, 2), 170, 28, d > 0 ? '#2a9d5c' : (d < 0 ? '#a11d2e' : '#6b7280')); D.burbuja(g, d > 0 ? 'de u a v: contra el reloj' : (d < 0 ? 'de u a v: con el reloj' : 'u y v alineados: área 0'), 470, 28, '#5c4410');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">El determinante de dos vectores <i>u</i>, <i>v</i> del plano es el área del paralelogramo que forman… <b>con signo</b>: positivo si se gira de <i>u</i> a <i>v</i> contra el reloj.</p>'); E.apuesta('Si se intercambian u y v (las filas), ¿qué le pasa al determinante?', [['signo', 'Cambia de signo'], ['igual', 'Queda igual'], ['cero', 'Se vuelve 0']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva las puntas. <b>Anote tres pares</b>, uno con determinante negativo.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['u', 'v', 'det'], fila: function (st) { return ['(' + st.u.join(', ') + ')', '(' + st.v.join(', ') + ')', '<b>' + fmt(det(st), 2) + '</b>']; }, sep: function (st) { return st.u.concat(st.v); }, minSep: .5 }); },
        function (E) { E.pregunta('¿Cuándo el determinante es 0?', [['par', 'Cuando u y v son paralelos (una fila es múltiplo de la otra)'], ['perp', 'Cuando son perpendiculares'], ['ig', 'Cuando tienen el mismo largo']], { correcta: 'par', ok: '¡Eso! El paralelogramo se aplasta.', mal: 'Pruebe a alinearlos.', alAcertar: function () { E.prueba(['det = <i>u</i>₁<i>v</i>₂ − <i>u</i>₂<i>v</i>₁: intercambiar las filas cambia el signo.', 'Si una fila es múltiplo de la otra, el paralelogramo se aplana: det = 0.', 'Sumar a una fila un múltiplo de la otra no cambia el determinante: es «inclinar» el paralelogramo sin cambiar base ni altura (¡Cavalieri en el plano!).']); } }); },
        function (E) { E.teorema('eA-2-3', 'El determinante cambia de signo al intercambiar dos filas, es 0 si dos filas son proporcionales y no cambia al sumar a una fila un múltiplo de otra.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Negativo', txt: 'Logre un determinante de −6.', check: function (st) { return Math.abs(det(st) + 6) < 1e-9; }, ok: 'Área 6, recorrida con el reloj.' },
          { t: 'Calcule', txt: 'det de las filas (2, 5) y (1, 3).', pedir: 'det =', resp: 1, ok: '6 − 5 = 1.' }]); }
      ]
    });
  };

  /* A.3 · Dos carreteras (sistemas y Cramer) */
  R['sistemas-de-ecuaciones-y-regla-de-cramer'] = function (raiz) {
    var W = 720, H = 440, O = [120, 390], K = 34;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function sol(st) { var a = st.L1, b = st.L2, d = a[0] * b[1] - a[1] * b[0]; if (Math.abs(d) < 1e-9) return null; return [(a[2] * b[1] - a[1] * b[2]) / d, (a[0] * b[2] - a[2] * b[0]) / d, d]; }
    function rectaPts(L) { var a = L[0], b = L[1], c = L[2], P = []; if (Math.abs(b) > 1e-9) { P = [[-3, (c - a * -3) / b], [18, (c - a * 18) / b]]; } else P = [[c / a, -3], [c / a, 12]]; return P.map(px); }
    crear(raiz, {
      id: 'A-3', icono: '🛣️', titulo: 'Recorrido: dos carreteras', sub: 'Descubra los sistemas 2 × 2 y la regla de Cramer · unos 6 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { L1: [1, 1, 10], L2: [1, -1, 2] }; },
      dibujar: function (g, st) {
        [st.L1, st.L2].forEach(function (L, i) { var P = rectaPts(L); g.save(); g.strokeStyle = '#4b4f55'; g.lineWidth = 18; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.stroke(); g.strokeStyle = i ? '#ffd166' : '#ffffff'; g.lineWidth = 2; g.setLineDash([10, 8]); g.stroke(); g.restore(); });
        var s = sol(st);
        if (s) { var p = px(s); g.save(); g.fillStyle = '#d1495b'; g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); g.restore(); D.burbuja(g, 'cruce (' + fmt(s[0], 2) + ', ' + fmt(s[1], 2) + ')', p[0], p[1] - 26, '#d1495b'); }
        D.burbuja(g, fmt(st.L1[0], 0) + 'x ' + sg(st.L1[1]) + 'y = ' + fmt(st.L1[2], 0), 140, 28, '#3a3a3a'); D.burbuja(g, fmt(st.L2[0], 0) + 'x ' + sg(st.L2[1]) + 'y = ' + fmt(st.L2[2], 0), 340, 28, '#8a6a12');
        var d = st.L1[0] * st.L2[1] - st.L1[1] * st.L2[0]; D.burbuja(g, 'det = ' + fmt(d, 0) + (d === 0 ? ' (paralelas o iguales)' : ''), 560, 28, d === 0 ? '#a11d2e' : '#2a3a16');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos carreteras rectas son dos ecuaciones lineales. El cruce es el punto que cumple las dos: la solución del sistema.</p>'); E.apuesta('¿Qué indica que el determinante de los coeficientes sea 0?', [['par', 'Que las carreteras son paralelas (o la misma): no hay un único cruce'], ['ori', 'Que se cruzan en el origen'], ['perp', 'Que son perpendiculares']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie los coeficientes con los botones. <b>Anote tres sistemas</b>, uno sin cruce.</p>'); var f = E.fila(); [['L1', 1, 'b₁'], ['L1', 2, 'c₁'], ['L2', 0, 'a₂'], ['L2', 1, 'b₂'], ['L2', 2, 'c₂']].forEach(function (k) { E.boton(k[2] + ' −', function () { st[k[0]][k[1]]--; E.dibujar(); }, 'chico', f); E.boton(k[2] + ' +', function () { st[k[0]][k[1]]++; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['sistema', 'det', 'solución'], fila: function (st) { var s = sol(st); return [st.L1.join(',') + ' | ' + st.L2.join(','), s ? fmt(s[2], 0) : '0', s ? '(' + fmt(s[0], 2) + ', ' + fmt(s[1], 2) + ')' : 'no única']; }, sep: function (st) { return st.L1.concat(st.L2); }, minSep: 1 }); },
        function (E) { E.pregunta('Según Cramer, x = det(Aₓ) ÷ det(A). ¿Qué es Aₓ?', [['col', 'La matriz A con la columna de x reemplazada por los términos independientes'], ['inv', 'La inversa de A'], ['tr', 'La traspuesta de A']], { correcta: 'col', ok: '¡Eso!', mal: 'Recuerde: se cambia una columna.', alAcertar: function () { E.prueba(['Para <i>a</i>₁<i>x</i> + <i>b</i>₁<i>y</i> = <i>c</i>₁, <i>a</i>₂<i>x</i> + <i>b</i>₂<i>y</i> = <i>c</i>₂, eliminando <i>y</i> se llega a (<i>a</i>₁<i>b</i>₂ − <i>a</i>₂<i>b</i>₁)<i>x</i> = <i>c</i>₁<i>b</i>₂ − <i>c</i>₂<i>b</i>₁.', 'Es decir, <b><i>x</i> = det(<i>A</i><sub>x</sub>) ÷ det(<i>A</i>)</b>, y lo mismo para <i>y</i>.', 'Si det(<i>A</i>) = 0, las rectas tienen la misma dirección: no hay cruce o son la misma.']); } }); },
        function (E) { E.teorema('eA-3-1', 'Regla de Cramer: si det(<i>A</i>) ≠ 0, el sistema <i>AX</i> = <i>C</i> tiene solución única, con <i>x</i><sub>i</sub> = det(<i>A</i><sub>i</sub>) ÷ det(<i>A</i>).'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [['L1', 1, 'b₁'], ['L2', 0, 'a₂'], ['L2', 1, 'b₂']].forEach(function (k) { E.boton(k[2] + ' −', function () { st[k[0]][k[1]]--; E.alMover(); E.dibujar(); }, 'chico', f); E.boton(k[2] + ' +', function () { st[k[0]][k[1]]++; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Sin cruce', txt: 'Haga que las carreteras sean paralelas.', check: function (st) { return !sol(st); }, ok: 'det = 0.' },
          { t: 'Calcule', txt: 'x + y = 5, x − y = 1. ¿Cuánto vale x?', pedir: 'x =', resp: 3, ok: 'det = −2, det(Aₓ) = −6: x = 3.' }]); }
      ]
    });
  };

  /* A.4 · Los postes alineados (área y colinealidad con determinantes) */
  R['significado-geometrico-areas-y-volumenes'] = function (raiz) {
    var W = 720, H = 440, O = [80, 390], K = 40;
    function px(p) { return [O[0] + p[0] * K, O[1] - p[1] * K]; }
    function det3(st) { var A = st.V[0], B = st.V[1], C = st.V[2]; return A[0] * (B[1] - C[1]) - A[1] * (B[0] - C[0]) + (B[0] * C[1] - B[1] * C[0]); }
    crear(raiz, {
      id: 'A-4', icono: '🪵', titulo: 'Recorrido: los postes alineados', sub: 'Descubra áreas y colinealidad con determinantes · unos 5 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { V: [[2, 1], [12, 5], [7, 6]] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: px(st.V[2]), col: '#ffd166', mover: function (q) { st.V[2] = [clamp(Math.round((q[0] - O[0]) / K * 2) / 2, 0, 15), clamp(Math.round((O[1] - q[1]) / K * 2) / 2, 0, 9)]; } }]; },
      dibujar: function (g, st) {
        var P = st.V.map(px), d = det3(st);
        D.camino(g, P); g.fillStyle = Math.abs(d) < 1e-9 ? 'rgba(0,0,0,0)' : 'rgba(244,162,97,.4)'; g.fill();
        D.seg(g, P[0], P[1], '#8a5a2b', 3);
        P.forEach(function (q, i) { g.save(); g.fillStyle = '#6b4a2b'; g.fillRect(q[0] - 5, q[1] - 22, 10, 26); g.fillStyle = '#8f5a2b'; g.fillRect(q[0] - 5, q[1] - 22, 10, 4); g.restore(); D.burbuja(g, '(' + st.V[i].join(', ') + ')', q[0], q[1] + 20, '#3a2a10'); });
        D.burbuja(g, 'det = ' + fmt(d, 1) + '   área = ' + fmt(Math.abs(d) / 2, 1), 200, 28, '#4a6a1c'); D.burbuja(g, Math.abs(d) < 1e-9 ? '¡los tres postes están alineados!' : 'no alineados', 500, 28, Math.abs(d) < 1e-9 ? '#2a9d5c' : '#6b7280');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Hay que poner un tercer poste <i>C</i> en línea con los dos de una cerca. Con el determinante de las coordenadas se sabe si quedan alineados, sin cuerda.</p>'); E.apuesta('¿Cuándo los tres postes están alineados?', [['cero', 'Cuando el determinante de sus coordenadas (con una columna de unos) es 0'], ['uno', 'Cuando es 1'], ['pos', 'Cuando es positivo']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el poste amarillo. <b>Anote tres posiciones</b>, una alineada.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['C', 'det', 'área del triángulo'], fila: function (st) { var d = det3(st); return ['(' + st.V[2].join(', ') + ')', '<b>' + fmt(d, 1) + '</b>', fmt(Math.abs(d) / 2, 1)]; }, sep: function (st) { return st.V[2]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Por qué det = 0 significa alineados?', [['area', 'Porque el determinante es el doble del área del triángulo ABC, y un triángulo aplastado tiene área 0'], ['casual', 'Por casualidad'], ['pend', 'Porque las pendientes son 0']], { correcta: 'area', ok: '¡Eso!', mal: 'Mire la burbuja del área.', alAcertar: function () { E.prueba(['El determinante | <i>x</i>₁ <i>y</i>₁ 1 ; <i>x</i>₂ <i>y</i>₂ 1 ; <i>x</i>₃ <i>y</i>₃ 1 | vale det(<i>B</i> − <i>A</i>, <i>C</i> − <i>A</i>).', 'Su valor absoluto es el doble del área del triángulo <i>ABC</i>.', 'Por eso es 0 exactamente cuando el triángulo se aplasta: los tres puntos están <b>alineados</b>. En 3D, el determinante 3 × 3 da volúmenes.']); } }); },
        function (E) { E.teorema('eA-4-1', 'El valor absoluto del determinante de dos (o tres) vectores es el área del paralelogramo (o el volumen del paralelepípedo) que forman.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Alinear', txt: 'Ponga el poste C en línea con los otros dos.', check: function (st) { return Math.abs(det3(st)) < 1e-9; }, ok: 'Determinante 0.' },
          { t: 'Calcule', txt: 'Área del triángulo (0, 0), (4, 0), (0, 6).', pedir: 'área =', resp: 12, ok: '½ · |4·6 − 0| = 12.' }]); }
      ]
    });
  };

  /* 3.1 · Altura, bisectriz y mediana */
  R['el-triangulo-y-sus-elementos'] = function (raiz) {
    var W = 720, H = 440, B = [110, 380], C = [610, 380], K = 40;
    function seg(st) { var A = st.A, Hh = G.pie(A, B, C), Mi = G.m(B, C), b = G.d(A, C), c = G.d(A, B), Dd = G.l(B, C, c / (b + c)); return { H: Hh, M: Mi, D: Dd }; }
    crear(raiz, {
      id: '3-1', icono: '📐', titulo: 'Recorrido: los tres segmentos', sub: 'Descubra altura, bisectriz y mediana · unos 5 minutos',
      tema: { osc: '#12304a', osc2: '#1d4a6e', lienzo: '#f3e8d0', acento: '#1f5f8b', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { A: [250, 110] }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: st.A, col: '#1f5f8b', mover: function (q) { st.A = [clamp(q[0], 60, 660), clamp(q[1], 50, 320)]; } }]; },
      dibujar: function (g, st) {
        var A = st.A, s = seg(st);
        D.pol(g, [A, B, C], '#f6d6a8', { borde: '#8a5a12', lw: 2.5 });
        D.seg(g, A, s.H, '#d1495b', 3); D.seg(g, A, s.D, '#2a9d5c', 3); D.seg(g, A, s.M, '#2e86ab', 3);
        D.ang(g, s.H, C, A, 12, '#d1495b', { recto: true }); D.marcas(g, B, s.M, 1, '#2e86ab'); D.marcas(g, s.M, C, 1, '#2e86ab'); D.ang(g, A, B, s.D, 34, '#2a9d5c', { alfa: .25 }); D.ang(g, A, s.D, C, 40, '#2a9d5c', { alfa: .15 });
        D.etq(g, 'A', A[0], A[1] - 18, '#222', 20); D.etq(g, 'B', B[0] - 14, B[1] + 18, '#222', 20); D.etq(g, 'C', C[0] + 14, C[1] + 18, '#222', 20);
        D.burbuja(g, 'altura ' + fmt(G.d(A, s.H) / K, 2), 130, 28, '#d1495b'); D.burbuja(g, 'bisectriz ' + fmt(G.d(A, s.D) / K, 2), 330, 28, '#2a9d5c'); D.burbuja(g, 'mediana ' + fmt(G.d(A, s.M) / K, 2), 530, 28, '#2e86ab');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Desde el vértice <i>A</i> salen tres segmentos notables hasta el lado <i>BC</i>: la <b>altura</b> (rojo, perpendicular), la <b>bisectriz</b> (verde, parte el ángulo) y la <b>mediana</b> (azul, va al punto medio).</p>'); E.apuesta('¿Cuál de los tres es siempre el más corto?', [['alt', 'La altura'], ['bis', 'La bisectriz'], ['med', 'La mediana']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva el vértice <i>A</i>. <b>Anote tres triángulos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['altura', 'bisectriz', 'mediana'], fila: function (st) { var s = seg(st); return [fmt(G.d(st.A, s.H) / K, 2), fmt(G.d(st.A, s.D) / K, 2), fmt(G.d(st.A, s.M) / K, 2)]; }, sep: function (st) { return [st.A[0] / 20, st.A[1] / 20]; }, minSep: 2 }); },
        function (E) { E.pregunta('¿Por qué la altura es el más corto?', [['perp', 'Porque es el segmento perpendicular: la distancia de A a la recta BC'], ['dentro', 'Porque está en el medio'], ['casual', 'No siempre lo es']], { correcta: 'perp', ok: '¡Eso! (Lo verá en 3.7 con el nadador.)', mal: 'Revise la tabla.', alAcertar: function () { E.prueba(['La altura es perpendicular a <i>BC</i>: el triángulo <i>AHX</i> es rectángulo para cualquier otro punto <i>X</i> de <i>BC</i>.', 'Su hipotenusa <i>AX</i> es mayor que el cateto <i>AH</i>: la altura es la más corta.', 'Además, la bisectriz siempre cae entre la altura y la mediana; y si <i>AB</i> = <i>AC</i>, los tres segmentos coinciden.']); } }); },
        function (E) { E.teorema('e3-1-4', 'Desde cada vértice se definen la altura (perpendicular al lado opuesto), la mediana (al punto medio del lado opuesto) y la bisectriz (que parte el ángulo en dos iguales).'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Los tres en uno', txt: 'Mueva A para que los tres segmentos coincidan.', check: function (st) { var s = seg(st); return G.d(s.H, s.M) < 3; }, ok: 'AB = AC: en el isósceles coinciden.' },
          { t: 'Altura afuera', txt: 'Logre que la altura caiga fuera del lado BC.', check: function (st) { return st.A[0] < B[0] || st.A[0] > C[0]; }, ok: 'Pasa en los triángulos obtusos.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
