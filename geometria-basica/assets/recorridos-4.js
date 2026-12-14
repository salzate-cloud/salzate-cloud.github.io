/* Geometría Básica — recorridos de 11.2, 12.1, 9.3, 9.4, 3.2, 3.6, 6.3 y 4.2 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;

  /* ---------- fondos nuevos ---------- */
  var base = D.fondo;
  D.fondo = function (g, W, H, tipo, o) {
    var i, gr, v;
    if (tipo === 'mar') {
      gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb3d9'); gr.addColorStop(1, '#1f6fa3'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.save(); g.fillStyle = '#e9d7a8'; g.beginPath(); g.ellipse(W - 40, 30, 120, 70, -.2, 0, 7); g.fill(); g.fillStyle = '#6aa84f'; g.beginPath(); g.ellipse(W - 30, 18, 85, 45, -.2, 0, 7); g.fill(); g.restore();
      for (i = 0; i < 160; i++) { var x = rnd(i) * W, y = rnd(i + 40) * H, s = 6 + rnd(i + 80) * 10; g.strokeStyle = 'rgba(255,255,255,' + (.12 + rnd(i + 9) * .25) + ')'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, s, PI * 1.15, PI * 1.85); g.stroke(); }
      v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,20,40,.25)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return;
    }
    if (tipo === 'campo') {
      g.fillStyle = '#9cbf6b'; g.fillRect(0, 0, W, H);
      var cols = ['#a9c66f', '#c9c46a', '#8fb35c', '#d8c27a', '#7fa553', '#b8cf7d'], n = 0;
      for (var y0 = -20; y0 < H; y0 += 74) for (var x0 = -30; x0 < W; x0 += 96) {
        n++; var j = function (k) { return (rnd(n * 7 + k) - .5) * 22; };
        var P = [[x0 + j(1), y0 + j(2)], [x0 + 96 + j(3), y0 + j(4)], [x0 + 96 + j(5), y0 + 74 + j(6)], [x0 + j(7), y0 + 74 + j(8)]];
        D.camino(g, P); g.fillStyle = cols[n % cols.length]; g.fill(); g.strokeStyle = 'rgba(80,100,40,.35)'; g.lineWidth = 2; g.stroke();
        g.save(); D.camino(g, P); g.clip(); g.strokeStyle = 'rgba(60,80,30,.13)'; g.lineWidth = 1; var ang = rnd(n) * PI;
        for (var s2 = -120; s2 < 120; s2 += 7) { g.beginPath(); g.moveTo(x0 + 48 + Math.cos(ang) * 200 - Math.sin(ang) * s2, y0 + 37 + Math.sin(ang) * 200 + Math.cos(ang) * s2); g.lineTo(x0 + 48 - Math.cos(ang) * 200 - Math.sin(ang) * s2, y0 + 37 - Math.sin(ang) * 200 + Math.cos(ang) * s2); g.stroke(); }
        g.restore();
      }
      g.strokeStyle = '#5aa0c8'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, 90); g.bezierCurveTo(200, 40, 260, 260, 480, 240); g.bezierCurveTo(620, 230, 640, 420, W + 10, 470); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke();
      return;
    }
    if (tipo === 'fieltro') {
      gr = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * .7); gr.addColorStop(0, '#2f8a57'); gr.addColorStop(1, '#13512f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (i = 0; i < 1400; i++) { g.fillStyle = 'rgba(0,0,0,' + rnd(i) * .08 + ')'; g.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 2, 1); }
      g.strokeStyle = '#6b3d1f'; g.lineWidth = 16; g.strokeRect(0, 0, W, H); return;
    }
    if (tipo === 'pizarra') {
      gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2c4a3e'); gr.addColorStop(1, '#1d332a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (i = 0; i < 60; i++) { g.strokeStyle = 'rgba(255,255,255,' + rnd(i) * .05 + ')'; g.lineWidth = 8 + rnd(i + 3) * 20; g.beginPath(); var a = rnd(i + 5) * W, b = rnd(i + 6) * H; g.moveTo(a, b); g.quadraticCurveTo(a + 60, b - 20, a + 140, b + 10); g.stroke(); }
      g.strokeStyle = '#8a5a2b'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); return;
    }
    return base.call(D, g, W, H, tipo, o);
  };

  function vec(g, a, b, col, lw) { D.flecha(g, a, b, 'rgba(0,0,0,.35)', (lw || 3) + 3); D.flecha(g, a, b, col, lw || 3); }
  function etqV(g, t, x, y, col, halo) { D.etq(g, t, x, y, col, 21, halo); g.save(); g.font = 'italic 21px Georgia,serif'; var w = g.measureText(t).width; g.restore(); D.flecha(g, [x - w / 2, y - 15], [x + w / 2 + 2, y - 15], col, 1.4); }

  /* =====================================================================
     11.2 · El velero (suma de vectores)
     ===================================================================== */
  R['vectores'] = function (raiz) {
    var W = 720, H = 480, O = [140, 390], K = 45, BOYA = [585, 110];
    function wv(st) { return G.a(st.u, st.v); }
    function kmh(v) { return Math.hypot(v[0], v[1]) / K; }
    function lim(v) { var n = Math.hypot(v[0], v[1]); if (n < 15) v = G.k(G.u(v), 15); if (n > 420) v = G.k(G.u(v), 420); var p = G.a(O, v); p = [clamp(p[0], 20, W - 20), clamp(p[1], 20, H - 20)]; return G.s(p, O); }
    function velero(g, p, al, esc) {
      esc = esc || 1; g.save(); g.globalAlpha = al == null ? 1 : al; g.translate(p[0], p[1]); g.scale(esc, esc);
      g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(0, 8, 34, 6, 0, 0, 7); g.fill();
      g.fillStyle = '#7a3e22'; g.beginPath(); g.moveTo(-30, -4); g.lineTo(30, -4); g.lineTo(20, 8); g.lineTo(-22, 8); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(-30, -6, 60, 3);
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, -6); g.lineTo(2, -62); g.stroke();
      var s = g.createLinearGradient(2, -60, 34, -10); s.addColorStop(0, '#ffffff'); s.addColorStop(1, '#d9e4ec');
      g.fillStyle = s; g.beginPath(); g.moveTo(4, -60); g.quadraticCurveTo(26, -34, 32, -10); g.lineTo(4, -10); g.closePath(); g.fill();
      g.fillStyle = '#f2a541'; g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(-16, -30, -22, -10); g.lineTo(0, -10); g.closePath(); g.fill();
      g.fillStyle = '#d1495b'; g.beginPath(); g.moveTo(2, -62); g.lineTo(14, -58); g.lineTo(2, -54); g.fill();
      g.restore();
    }
    function boya(g, p) {
      g.save(); for (var r = 14; r < 40; r += 9) { g.strokeStyle = 'rgba(255,255,255,' + (.5 - r / 90) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(p[0], p[1] + 6, r, r * .35, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#d1495b'; g.beginPath(); g.arc(p[0], p[1], 11, PI, 0); g.lineTo(p[0] + 11, p[1] + 6); g.lineTo(p[0] - 11, p[1] + 6); g.fill();
      g.fillStyle = '#fff'; g.fillRect(p[0] - 11, p[1] - 2, 22, 4);
      g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0], p[1] - 11); g.lineTo(p[0], p[1] - 30); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(p[0], p[1] - 30); g.lineTo(p[0] + 14, p[1] - 25); g.lineTo(p[0], p[1] - 20); g.fill(); g.restore();
      D.rotulo(g, 'boya', p[0], p[1] + 26, '#fff', 12, 700, 'rgba(0,40,70,.7)');
    }
    function estela(g, a, b, col) { D.seg(g, a, b, 'rgba(255,255,255,.35)', 9); D.seg(g, a, b, col || '#ffffff', 2.5, [8, 6]); }
    crear(raiz, {
      id: '11-2', icono: '⛵', titulo: 'Recorrido: el velero', sub: 'Descubra la suma de vectores con el viento y la corriente · unos 8 minutos',
      tema: { osc: '#0f2f4a', osc2: '#17476e', lienzo: '#2a7fb8', acento: '#17609a', oro: '#f2a541' },
      W: W, H: H, fondo: 'mar',
      estado: function () { return { u: [165, -30], v: [45, -135], an: 0, an2: 0 }; },
      alEntrar: function (i, st) { st.an = 0; st.an2 = 0; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: G.a(O, st.u), col: '#ffffff', mover: function (q) { st.u = lim(G.s(q, O)); } }, { p: G.a(O, st.v), col: '#7fd3ff', mover: function (q) { st.v = lim(G.s(q, O)); } }];
      },
      dibujar: function (g, st) {
        var U = G.a(O, st.u), V = G.a(O, st.v), Wp = G.a(O, wv(st)), d2 = st.etapa === 2;
        if (st.etapa === 4) boya(g, BOYA);
        var verPar = !d2 || st.prueba >= 2, verTri = verPar || st.prueba >= 1 || st.an > 1;
        if (verPar) { D.tinte(g, [O, U, Wp, V], 'rgba(255,255,255,.12)'); D.seg(g, V, Wp, 'rgba(255,255,255,.85)', 2, [7, 6]); }
        if (verTri) D.seg(g, U, Wp, 'rgba(127,211,255,.95)', 2, [7, 6]);
        if (d2 && st.an > 0) { estela(g, O, G.a(O, G.k(st.u, Math.min(1, st.an)))); if (st.an > 1) estela(g, U, G.a(U, G.k(st.v, st.an - 1))); }
        if (d2 && st.an2 > 0) estela(g, O, G.l(O, Wp, st.an2), '#ffd27a');
        var bote = O;
        if (d2 && st.an > 0 && st.an2 === 0) bote = st.an <= 1 ? G.a(O, G.k(st.u, st.an)) : G.a(U, G.k(st.v, st.an - 1));
        if (!d2) velero(g, Wp, .45, .8);
        if (d2 && st.an2 > 0) { velero(g, G.a(U, st.v), .45, .8); bote = G.l(O, Wp, st.an2); }
        vec(g, O, U, '#ffffff', 4); vec(g, O, V, '#7fd3ff', 4); vec(g, O, Wp, '#f2a541', 5);
        velero(g, bote, 1, .85);
        var mu = G.l(O, U, .6), mv = G.l(O, V, .6), mw = G.l(O, Wp, .62);
        etqV(g, 'u', mu[0] + 4, mu[1] + 22, '#fff', 'rgba(0,30,60,.8)');
        etqV(g, 'v', mv[0] - 22, mv[1], '#bfeaff', 'rgba(0,30,60,.8)');
        etqV(g, 'u + v', mw[0] + 34, mw[1] - 4, '#ffd27a', 'rgba(0,30,60,.8)');
        if (st.etapa >= 1) {
          D.burbuja(g, 'viento ' + fmt(kmh(st.u), 1) + ' km/h', 120, 24, '#ffffff', '#0f2f4a');
          D.burbuja(g, 'corriente ' + fmt(kmh(st.v), 1) + ' km/h', 300, 24, '#7fd3ff', '#0f2f4a');
          D.burbuja(g, 'el velero avanza ' + fmt(kmh(wv(st)), 1) + ' km/h', 506, 24, '#f2a541', '#2b1a00');
        }
        if (st.prueba >= 3) D.burbuja(g, 'u + v = v + u', Wp[0], Wp[1] - 70, '#17609a');
        if (st.prueba >= 4) D.burbuja(g, '‖u + v‖ ≤ ‖u‖ + ‖v‖', W / 2, H - 22, '#17609a');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">El viento empuja este velero y, al mismo tiempo, la corriente lo arrastra. Cada empuje es una flecha: tiene tamaño (la rapidez) y dirección. Eso es un <b>vector</b>.</p>');
          E.apuesta('Si el viento lo lleva a 4 km/h hacia el este y la corriente a 3 km/h hacia el norte, ¿qué tan rápido avanza el velero?', [['7', 'A 7 km/h: se suman'], ['5', 'A 5 km/h'], ['1', 'A 1 km/h: se restan']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Arrastre la punta blanca (viento, <i>u</i>) y la celeste (corriente, <i>v</i>). La flecha dorada, <i>u</i> + <i>v</i>, es hacia dónde y qué tan rápido avanza el velero; el barquito tenue muestra dónde está al cabo de una hora. <b>Anote tres casos.</b></p>');
          E.anotar({ boton: '📌 Anotar', cols: ['‖u‖', '‖v‖', '‖u + v‖', '‖u‖ + ‖v‖'],
            fila: function (st) { return [fmt(kmh(st.u), 1), fmt(kmh(st.v), 1), '<b>' + fmt(kmh(wv(st)), 1) + '</b>', fmt(kmh(st.u) + kmh(st.v), 1)]; },
            sep: function (st) { return [st.u[0] / 20, st.u[1] / 20, st.v[0] / 20, st.v[1] / 20]; }, minSep: 2 });
        },
        function (E, st) {
          E.p('<p>Viento y corriente actúan a la vez. Imagine que primero actúa solo el viento durante una hora y después solo la corriente otra hora. ¿Dónde termina?</p>');
          var b = E.boton('▶ Primero el viento, luego la corriente', function () {
            b.remove();
            E.animar(3000, function (t) { st.an = 2 * t; }, function () {
              st.an = 2;
              E.animar(1800, function (t) { st.an2 = t; }, function () {
                st.an2 = 1;
                E.pregunta('Por partes o todo a la vez, ¿dónde termina el velero?', [['igual', 'En el mismo punto: la punta de la diagonal'], ['lejos', 'Más lejos cuando va por partes'], ['orden', 'Depende de cuál actúe primero']], {
                  correcta: 'igual', ok: '¡Eso! Las dos maneras llevan al mismo punto. Por eso la suma se dibuja así:',
                  mal: { lejos: 'Mire los dos barcos dorados: terminan en el mismo sitio.', orden: 'Pruebe en la cabeza: corriente primero y luego viento recorre el otro lado del paralelogramo.' },
                  alAcertar: function () {
                    E.prueba(['<b>Regla del triángulo:</b> ponga el origen de <i>v</i> en la punta de <i>u</i>; la suma va del origen de <i>u</i> a la punta de <i>v</i>.',
                      '<b>Regla del paralelogramo:</b> en el otro orden se recorre el otro lado. Las dos rutas forman un paralelogramo y llegan al mismo vértice.',
                      'Por eso <i>u</i> + <i>v</i> = <i>v</i> + <i>u</i>: la suma es la diagonal del paralelogramo.',
                      'Como <i>u</i>, <i>v</i> y <i>u</i> + <i>v</i> forman un triángulo, ‖<i>u</i> + <i>v</i>‖ ≤ ‖<i>u</i>‖ + ‖<i>v</i>‖ (desigualdad triangular). Solo hay igualdad si tienen la misma dirección y sentido.']);
                  } });
              });
            });
          }, 'prim');
        },
        function (E) {
          E.teorema('e11-2-5', 'Si <i>u</i> = <i>AB</i> y <i>v</i> = <i>BC</i>, entonces <i>u</i> + <i>v</i> = <i>AC</i> (regla del triángulo). Si <i>u</i> = <i>AB</i> y <i>v</i> = <i>AD</i> con <i>ABCD</i> paralelogramo, <i>u</i> + <i>v</i> = <i>AC</i>, la diagonal.');
          E.p('<p>En coordenadas es todavía más simple: se suman componente a componente, (<i>u</i>₁, <i>u</i>₂) + (<i>v</i>₁, <i>v</i>₂) = (<i>u</i>₁ + <i>v</i>₁, <i>u</i>₂ + <i>v</i>₂).</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'A la boya en una hora', txt: 'Ajuste viento y corriente para que en una hora el velero llegue a la boya.', check: function (st) { return G.d(G.a(O, wv(st)), BOYA) < 12; }, ok: function (st) { return '¡Llegó! Avanza a ' + fmt(kmh(wv(st)), 1) + ' km/h.'; } },
            { t: 'Quieto en el agua', txt: 'Logre que el velero no avance nada.', check: function (st) { return kmh(wv(st)) < 0.25 && kmh(st.u) > 1; }, ok: 'Viento y corriente son <b>opuestos</b>: <i>v</i> = −<i>u</i>, y <i>u</i> + (−<i>u</i>) = 0.' },
            { t: 'Suma sin pérdida', txt: 'Logre que ‖<i>u</i> + <i>v</i>‖ sea igual a ‖<i>u</i>‖ + ‖<i>v</i>‖ (con los dos vectores de más de 1 km/h).', check: function (st) { return kmh(st.u) > 1 && kmh(st.v) > 1 && kmh(st.u) + kmh(st.v) - kmh(wv(st)) < 0.03; }, ok: 'Solo pasa cuando los dos apuntan en la misma dirección y sentido.' },
            { t: 'Calcule', txt: 'Viento (4, 0) y corriente (0, 3), en km/h. ¿Qué rapidez lleva el velero?', pedir: '‖u + v‖ =', unidad: 'km/h', resp: 5, ok: '‖(4, 3)‖ = √(16 + 9) = 5.', pista: 'Sume las componentes y saque la norma.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     12.1 · El carrito (producto interno)
     ===================================================================== */
  R['el-producto-interno'] = function (raiz) {
    var W = 720, H = 460, S = 372, HITCH = [312, S - 40], PXN = 4, DM = 10;
    function F(st) { return G.s(st.M, HITCH); }
    function N(st) { var f = F(st); return Math.hypot(f[0], f[1]) / PXN; }
    function th(st) { var f = F(st); return Math.atan2(-f[1], f[0]) * 180 / PI; }
    function util(st) { return N(st) * Math.cos(th(st) * PI / 180); }
    function trabajo(st) { return util(st) * DM; }
    function carro(g) {
      g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(240, S + 2, 90, 7, 0, 0, 7); g.fill(); g.restore();
      [[175, 26, 30, '#c0392b'], [208, 18, 34, '#2e86ab'], [246, 30, 26, '#e8a317']].forEach(function (c) { D.pol(g, [[c[0], S - 62 - c[2]], [c[0] + c[1] + 14, S - 62 - c[2]], [c[0] + c[1] + 14, S - 62], [c[0], S - 62]], c[3], { lw: 1.5, blur: 4, dy: 2 }); });
      D.pol(g, [[160, S - 72], [306, S - 72], [298, S - 34], [168, S - 34]], '#b9783d', { borde: '#6e4420', lw: 2, blur: 8 });
      g.strokeStyle = 'rgba(80,45,15,.35)'; g.lineWidth = 1; for (var x = 180; x < 300; x += 24) { g.beginPath(); g.moveTo(x, S - 70); g.lineTo(x - 2, S - 36); g.stroke(); }
      [190, 276].forEach(function (x) { g.fillStyle = '#2b2d31'; g.beginPath(); g.arc(x, S - 16, 16, 0, 7); g.fill(); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(x, S - 16, 6, 0, 7); g.fill(); });
      D.seg(g, [300, S - 48], HITCH, '#555', 4);
    }
    function persona(g, M) {
      var atras = M[0] < HITCH[0], x = M[0] + (atras ? -22 : 22), hom = [x, S - 104], cad = [x, S - 58];
      g.save(); g.lineCap = 'round';
      g.strokeStyle = '#2d3e50'; g.lineWidth = 9; g.beginPath(); g.moveTo(cad[0], cad[1]); g.lineTo(x - 9, S); g.moveTo(cad[0], cad[1]); g.lineTo(x + 9, S); g.stroke();
      g.strokeStyle = '#d1495b'; g.lineWidth = 15; g.beginPath(); g.moveTo(cad[0], cad[1]); g.lineTo(hom[0], hom[1]); g.stroke();
      g.strokeStyle = '#e8b48c'; g.lineWidth = 6; g.beginPath(); g.moveTo(hom[0], hom[1] + 4); g.lineTo(M[0], M[1]); g.stroke();
      g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(x, S - 122, 11, 0, 7); g.fill(); g.fillStyle = '#3b2a1e'; g.beginPath(); g.arc(x, S - 125, 11, PI, 0); g.fill();
      g.restore();
    }
    crear(raiz, {
      id: '12-1', icono: '🛒', titulo: 'Recorrido: el carrito', sub: 'Descubra el producto interno tirando de una cuerda · unos 8 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: S },
      estado: function () { return { M: [470, S - 150] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [{ p: st.M, col: '#d1495b', mover: function (q) { var v = G.s(q, HITCH), n = Math.hypot(v[0], v[1]); if (n < 60) v = G.k(G.u(v), 60); if (n > 230) v = G.k(G.u(v), 230); var p = G.a(HITCH, v); st.M = [clamp(p[0], 40, W - 40), Math.min(p[1], S - 20)]; } }];
      },
      dibujar: function (g, st) {
        var M = st.M, f = F(st), P = [M[0], HITCH[1]], t = th(st);
        D.flecha(g, [170, S + 34], [170 + 220, S + 34], '#2a9d5c', 3); D.rotulo(g, 'd = 10 m (lo que avanza el carrito)', 280, S + 56, '#14532d', 13, 700, 'rgba(255,255,255,.8)');
        carro(g);
        g.save(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(HITCH[0], HITCH[1]); g.lineTo(M[0], M[1]); g.stroke(); g.restore();
        persona(g, M);
        D.seg(g, M, P, 'rgba(60,60,60,.7)', 1.6, [5, 5]);
        D.seg(g, HITCH, P, 'rgba(232,163,23,.55)', 12);
        vec(g, HITCH, P, '#e8a317', 3.5);
        vec(g, HITCH, M, '#d1495b', 4);
        D.ang(g, HITCH, [HITCH[0] + 60, HITCH[1]], M, 34, '#1d3557', { txt: 'θ', alfa: .18 });
        etqV(g, 'F', (HITCH[0] + M[0]) / 2 - 18, (HITCH[1] + M[1]) / 2 - 12, '#a11d2e');
        if (st.etapa >= 1) {
          D.burbuja(g, 'θ = ' + fmt(t, 0) + '°', 110, 28, '#1d3557');
          D.burbuja(g, '‖F‖ = ' + fmt(N(st), 1) + ' N', 260, 28, '#d1495b');
          D.burbuja(g, 'parte útil = ' + fmt(util(st), 1) + ' N', 430, 28, '#c47e00');
          var Wt = trabajo(st); D.burbuja(g, 'trabajo = ' + fmt(Wt, 0) + ' J' + (Wt < -1 ? ' (frena)' : ''), 610, 28, Math.abs(Wt) < 5 ? '#6b7280' : (Wt > 0 ? '#2a9d5c' : '#7a1f2b'));
        }
        if (st.prueba >= 1) D.burbuja(g, '‖F‖ cos θ', (HITCH[0] + P[0]) / 2, HITCH[1] + 24, '#c47e00');
        if (st.prueba >= 2) D.burbuja(g, 'F · d = ‖F‖ ‖d‖ cos θ', W / 2, 70, '#1d6f94');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Hay que arrastrar este carrito 10 metros tirando de una cuerda. La fuerza <i>F</i> (roja) es un vector: tiene tamaño y dirección. El <b>trabajo</b> mide cuánto de esa fuerza se convierte en avance.</p>');
          E.apuesta('Con la misma fuerza, ¿cuándo se hace más trabajo: tirando horizontal o con la cuerda inclinada hacia arriba?', [['horiz', 'Tirando horizontal'], ['incl', 'Con la cuerda inclinada'], ['igual', 'Da lo mismo']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Mueva la mano (círculo rojo): cambia el ángulo θ y la fuerza. La flecha amarilla es la <b>parte útil</b> de la fuerza, su sombra sobre el piso. <b>Anote tres casos</b>, uno con la cuerda casi vertical.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['θ', '‖F‖', 'parte útil', 'trabajo'],
            fila: function (st) { return [fmt(th(st), 0) + '°', fmt(N(st), 1) + ' N', fmt(util(st), 1) + ' N', '<b>' + fmt(trabajo(st), 0) + ' J</b>']; },
            sep: function (st) { return [th(st) / 10, N(st) / 10]; }, minSep: 1.5 });
        },
        function (E) {
          E.pregunta('¿Cuándo el trabajo es cero, aunque se tire con mucha fuerza?', [['90', 'Cuando la cuerda está vertical: θ = 90°'], ['0', 'Cuando θ = 0°'], ['nunca', 'Nunca']], {
            correcta: '90', ok: '¡Exacto! Tirar hacia arriba no hace avanzar el carrito. Lo que cuenta es la sombra de <i>F</i> sobre <i>d</i>:',
            mal: { '0': 'Con θ = 0 toda la fuerza empuja hacia adelante: es el trabajo máximo.', nunca: 'Pruebe con la cuerda vertical y mire la flecha amarilla.' },
            alAcertar: function () {
              E.prueba(['La parte útil de la fuerza es su <b>proyección</b> sobre la dirección del avance: ‖<i>F</i>‖ cos θ.',
                'El trabajo es esa parte útil por la distancia: ‖<i>F</i>‖ ‖<i>d</i>‖ cos θ. Ese número es el <b>producto interno</b> <i>F</i> · <i>d</i>.',
                'Si θ = 90°, cos θ = 0: dos vectores no nulos son <b>perpendiculares</b> exactamente cuando su producto interno es 0.',
                'Si θ > 90°, cos θ < 0 y el producto es negativo: la fuerza frena el avance.']);
            } });
        },
        function (E) {
          E.teorema('e12-1-2', 'El producto interno de dos vectores es <i>u</i> · <i>v</i> = ‖<i>u</i>‖ ‖<i>v</i>‖ cos θ, donde θ es el ángulo entre ellos (y 0 si alguno es nulo).');
          E.p('<p>En coordenadas (Teorema 12.1.3) se calcula sin ángulos: (<i>u</i>₁, <i>u</i>₂) · (<i>v</i>₁, <i>v</i>₂) = <i>u</i>₁<i>v</i>₁ + <i>u</i>₂<i>v</i>₂. Así se averigua el ángulo entre dos vectores, o si son perpendiculares.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Trabajo cero', txt: 'Tire con fuerza, pero sin hacer ningún trabajo.', check: function (st) { return Math.abs(th(st) - 90) < 1 && N(st) > 20; }, ok: 'Fuerza perpendicular al avance: producto interno 0.' },
            { t: '300 julios justos', txt: 'Logre que el trabajo sea 300 J (la parte útil debe ser 30 N).', check: function (st) { return Math.abs(trabajo(st) - 300) < 4; }, ok: function (st) { return 'Con θ = ' + fmt(th(st), 0) + '° y ‖F‖ = ' + fmt(N(st), 1) + ' N: ‖F‖ cos θ ≈ 30 N.'; } },
            { t: '¿Perpendiculares?', txt: 'Calcule (3, 4) · (4, −3).', pedir: 'u · v =', resp: 0, ok: '12 − 12 = 0: son perpendiculares.', pista: 'Multiplique componente a componente y sume.' },
            { t: 'Con ángulo', txt: '‖<i>u</i>‖ = 2, ‖<i>v</i>‖ = 5 y el ángulo entre ellos es 60°. ¿<i>u</i> · <i>v</i>?', pedir: 'u · v =', resp: 5, ok: '2 · 5 · cos 60° = 10 · ½ = 5.', pista: 'cos 60° = ½.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     9.3 · El dron (parametrización del segmento, punto medio)
     ===================================================================== */
  R['segmentos-en-el-plano'] = function (raiz) {
    var W = 720, H = 460, O = [70, 420], U = 50, FUENTE = [6, 4];
    function px(p) { return [O[0] + p[0] * U, O[1] - p[1] * U]; }
    function co(q) { return [(q[0] - O[0]) / U, (O[1] - q[1]) / U]; }
    function P(st) { return G.l(st.A, st.B, st.t); }
    function par(p, d) { return '(' + fmt(p[0], d == null ? 1 : d) + '; ' + fmt(p[1], d == null ? 1 : d) + ')'; }
    function casa(g, p, col) { var c = px(p); g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(c[0] - 14, c[1] - 6, 30, 22); g.fillStyle = '#f7efe0'; g.fillRect(c[0] - 16, c[1] - 10, 30, 22); g.fillStyle = col; g.beginPath(); g.moveTo(c[0] - 20, c[1] - 10); g.lineTo(c[0] - 1, c[1] - 26); g.lineTo(c[0] + 18, c[1] - 10); g.fill(); g.fillStyle = '#6b4a2b'; g.fillRect(c[0] - 4, c[1], 7, 12); g.restore(); }
    function dron(g, c) {
      var t = performance.now() / 60;
      g.save(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(c[0] + 14, c[1] + 18, 22, 10, 0, 0, 7); g.fill();
      g.strokeStyle = '#2b2d31'; g.lineWidth = 4; g.beginPath(); g.moveTo(c[0] - 16, c[1] - 16); g.lineTo(c[0] + 16, c[1] + 16); g.moveTo(c[0] + 16, c[1] - 16); g.lineTo(c[0] - 16, c[1] + 16); g.stroke();
      [[-16, -16], [16, -16], [16, 16], [-16, 16]].forEach(function (d, i) { g.fillStyle = 'rgba(200,220,235,.55)'; g.beginPath(); g.arc(c[0] + d[0], c[1] + d[1], 10, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,40,40,.6)'; g.lineWidth = 1.5; g.beginPath(); var a = t + i; g.moveTo(c[0] + d[0] - 9 * Math.cos(a), c[1] + d[1] - 9 * Math.sin(a)); g.lineTo(c[0] + d[0] + 9 * Math.cos(a), c[1] + d[1] + 9 * Math.sin(a)); g.stroke(); });
      g.fillStyle = '#d1495b'; g.beginPath(); if (g.roundRect) g.roundRect(c[0] - 9, c[1] - 7, 18, 14, 4); else g.rect(c[0] - 9, c[1] - 7, 18, 14); g.fill(); g.restore();
    }
    function snapT(t) { var m = [0, .25, 1 / 3, .5, 2 / 3, .75, 1]; for (var i = 0; i < m.length; i++) if (Math.abs(t - m[i]) < .015) return m[i]; return t; }
    crear(raiz, {
      id: '9-3', icono: '🚁', titulo: 'Recorrido: el dron de los mandados', sub: 'Descubra cómo se describe un segmento con coordenadas · unos 8 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [[300, 150, 150, 100], [40, 40, 150, 90], [560, 300, 130, 110]] },
      estado: function () { return { A: [1, 1], B: [11, 7], t: .3 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: px(P(st)), col: '#d1495b', mover: function (q) { st.t = snapT(clamp(G.proy(co(q), st.A, st.B), 0, 1)); } }];
        if (st.etapa !== 0) {
          m.push({ p: px(st.A), col: '#2c6e49', mover: function (q) { var c = co(q); c = [clamp(Math.round(c[0]), 0, 12), clamp(Math.round(c[1]), 0, 8)]; if (G.d(c, st.B) >= 2) st.A = c; } });
          m.push({ p: px(st.B), col: '#2c6e49', mover: function (q) { var c = co(q); c = [clamp(Math.round(c[0]), 0, 12), clamp(Math.round(c[1]), 0, 8)]; if (G.d(c, st.A) >= 2) st.B = c; } });
        }
        return m;
      },
      dibujar: function (g, st) {
        var o = px([0, 0]);
        g.save(); g.fillStyle = '#e6d9b8'; g.beginPath(); g.arc(o[0], o[1], 18, 0, 7); g.fill(); g.fillStyle = '#5aa0c8'; g.beginPath(); g.arc(o[0], o[1], 7, 0, 7); g.fill(); g.restore();
        D.flecha(g, o, [o[0] + 70, o[1]], '#5a4520', 2); D.flecha(g, o, [o[0], o[1] - 70], '#5a4520', 2);
        D.rotulo(g, 'este (x)', o[0] + 60, o[1] + 14, '#5a4520', 11, 700); D.rotulo(g, 'norte (y)', o[0] + 30, o[1] - 76, '#5a4520', 11, 700);
        D.rotulo(g, 'O (plaza)', o[0] + 6, o[1] + 30, '#5a4520', 11, 700, 'rgba(255,255,255,.7)');
        if (st.etapa === 4) { D.estrella(g, px(FUENTE), 13, '#ffd23f'); D.rotulo(g, 'fuente', px(FUENTE)[0], px(FUENTE)[1] + 20, '#5a4520', 11, 700, 'rgba(255,255,255,.8)'); }
        var a = px(st.A), b = px(st.B), p = px(P(st));
        D.seg(g, a, b, 'rgba(209,73,91,.25)', 10); D.seg(g, a, b, '#d1495b', 2, [8, 6]);
        D.seg(g, a, p, '#d1495b', 4);
        if (st.prueba >= 1) { vec(g, a, b, '#1d3557', 2.5); D.burbuja(g, 'B − A = ' + par(G.s(st.B, st.A), 0), (a[0] + b[0]) / 2 + 40, (a[1] + b[1]) / 2 + 30, '#1d3557'); }
        if (st.prueba >= 3) { var m = px(G.m(st.A, st.B)); D.punto(g, m, '#2a9d5c', 6); D.burbuja(g, 'M = (A + B) ÷ 2', m[0] - 70, m[1] - 24, '#2a9d5c'); }
        if (st.prueba >= 4) [1 / 3, 2 / 3].forEach(function (s) { D.punto(g, px(G.l(st.A, st.B, s)), '#8e44ad', 5); });
        casa(g, st.A, '#c0392b'); casa(g, st.B, '#2e86ab');
        D.etq(g, 'A', a[0] - 26, a[1] + 4, '#1e2e22', 22); D.etq(g, 'B', b[0] + 26, b[1] + 4, '#1e2e22', 22);
        dron(g, p); D.etq(g, 'P', p[0] + 26, p[1] - 18, '#7a1f2b', 22);
        if (st.etapa >= 1) {
          D.burbuja(g, 'A = ' + par(st.A, 0), a[0], a[1] + 30, '#c0392b'); D.burbuja(g, 'B = ' + par(st.B, 0), b[0], b[1] - 40, '#2e86ab');
          D.burbuja(g, 't = ' + fmt(st.t, 2) + '   P = ' + par(P(st), 2), W - 150, H - 22, '#d1495b');
        }
        D.rotulo(g, '1 cuadra = 1 unidad', 90, H - 14, 'rgba(40,40,40,.6)', 11, 500);
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Un dron hace mandados en línea recta entre la casa de Ana (<i>A</i>) y la de Beto (<i>B</i>). Las posiciones se dan en cuadras desde la plaza <i>O</i>: primero hacia el este, luego hacia el norte.</p>');
          E.apuesta('Ana está en (1, 1) y Beto en (11, 7). Si el dron se detiene justo a mitad de camino, ¿dónde queda?', [['6,4', 'En (6, 4)'], ['5,3', 'En (5, 3)'], ['12,8', 'En (12, 8)']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Arrastre el dron por su ruta: <i>t</i> es la fracción del camino recorrido (0 en <i>A</i>, 1 en <i>B</i>). También puede mover las casas. <b>Anote tres posiciones</b>, una con <i>t</i> = 0,5.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['t', 'P', 'A + t(B − A)'],
            fila: function (st) { var p = P(st), d = G.s(st.B, st.A); return [fmt(st.t, 2), par(p, 2), par(st.A, 0) + ' + ' + fmt(st.t, 2) + '·' + par(d, 0)]; },
            sep: function (st) { return [st.t * 10, st.A[0], st.B[0]]; }, minSep: 1 });
        },
        function (E) {
          E.pregunta('Si el dron está en P = A + t(B − A), ¿qué punto es P cuando t = ½?', [['medio', 'El punto medio, ((a₁ + b₁)/2, (a₂ + b₂)/2)'], ['b', 'El punto B'], ['mitadB', 'La mitad de B: (b₁/2, b₂/2)']], {
            correcta: 'medio', ok: '¡Eso! Para la mitad del camino se promedian las coordenadas. Veamos por qué funciona la fórmula:',
            mal: { b: 'B corresponde a t = 1.', mitadB: 'Eso sería la mitad del camino desde la plaza O, no desde A.' },
            alAcertar: function () {
              E.prueba(['El vector <i>B</i> − <i>A</i> (azul) lleva de la casa de Ana a la de Beto.',
                'Avanzar la fracción <i>t</i> del camino es sumarle a <i>A</i> el vector <i>t</i>(<i>B</i> − <i>A</i>): <b><i>P</i> = <i>A</i> + <i>t</i>(<i>B</i> − <i>A</i>)</b>, con 0 ≤ <i>t</i> ≤ 1.',
                'Con <i>t</i> = ½: <i>A</i> + ½(<i>B</i> − <i>A</i>) = ½(<i>A</i> + <i>B</i>). El <b>punto medio</b> es el promedio de las coordenadas.',
                'Con <i>t</i> = ⅓ y <i>t</i> = ⅔ salen los dos puntos que dividen el segmento en tres partes iguales (morados).']);
            } });
        },
        function (E) {
          E.teorema('e9-3-1', 'El segmento <i>AB</i> es el conjunto de puntos <i>P</i> = <i>A</i> + <i>t</i>(<i>B</i> − <i>A</i>) con 0 ≤ <i>t</i> ≤ 1. En particular, su punto medio es ((<i>a</i>₁ + <i>b</i>₁)/2, (<i>a</i>₂ + <i>b</i>₂)/2).');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un tercio del camino', txt: 'Ponga el dron a un tercio del camino desde la casa de Ana.', check: function (st) { return Math.abs(st.t - 1 / 3) < .005; }, ok: function (st) { return 'P = ' + par(P(st), 2) + ' = A + ⅓(B − A).'; } },
            { t: 'Encuentro en la fuente', txt: 'Mueva las casas (sus posiciones son enteras) para que el punto medio de la ruta caiga en la fuente ⭐ (6, 4).', check: function (st) { return G.d(G.m(st.A, st.B), FUENTE) < 1e-9; }, ok: function (st) { return '(' + st.A.join(', ') + ') y (' + st.B.join(', ') + ') promedian (6, 4).'; } },
            { t: 'Calcule', txt: '<i>A</i> = (2, −1) y <i>B</i> = (8, 5). ¿Segunda coordenada del punto medio?', pedir: 'y =', resp: 2, ok: '(−1 + 5) ÷ 2 = 2.', pista: 'Promedie las segundas coordenadas.' },
            { t: 'Dos tercios', txt: 'De <i>A</i> = (0, 0) hacia <i>B</i> = (9, 6). ¿Primera coordenada del punto a dos tercios del camino?', pedir: 'x =', resp: 6, ok: '0 + ⅔ · 9 = 6.', pista: 'P = A + ⅔(B − A).' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     9.4 · El avión y su estela (ecuaciones paramétricas de la recta)
     ===================================================================== */
  R['la-recta-en-forma-parametrica'] = function (raiz) {
    var W = 720, H = 460, O = [60, 420], U = 40, AERO = [13, 8];
    function px(p) { return [O[0] + p[0] * U, O[1] - p[1] * U]; }
    function co(q) { return [(q[0] - O[0]) / U, (O[1] - q[1]) / U]; }
    function P(st, t) { return G.a(st.A, G.k(st.v, t == null ? st.t : t)); }
    function par(p, d) { return '(' + fmt(p[0], d == null ? 1 : d) + '; ' + fmt(p[1], d == null ? 1 : d) + ')'; }
    function distRecta(p, st) { var a = st.A, b = G.a(st.A, st.v); return G.d(p, G.pie(p, a, b)); }
    function avion(g, c, dir) {
      var a = Math.atan2(dir[1], dir[0]);
      g.save(); g.translate(c[0] + 18, c[1] + 22); g.rotate(a); g.globalAlpha = .25; g.fillStyle = '#000'; forma(); g.restore();
      g.save(); g.translate(c[0], c[1]); g.rotate(a); g.fillStyle = '#f4f6f8'; g.strokeStyle = '#5a6570'; g.lineWidth = 1.2; forma(true); g.restore();
      function forma(borde) {
        g.beginPath(); g.ellipse(0, 0, 26, 5, 0, 0, 7); g.fill(); if (borde) g.stroke();
        g.beginPath(); g.moveTo(4, 0); g.lineTo(-8, -26); g.lineTo(-14, -26); g.lineTo(-6, 0); g.lineTo(-14, 26); g.lineTo(-8, 26); g.closePath(); g.fill(); if (borde) g.stroke();
        g.beginPath(); g.moveTo(-18, 0); g.lineTo(-25, -10); g.lineTo(-28, -10); g.lineTo(-24, 0); g.lineTo(-28, 10); g.lineTo(-25, 10); g.closePath(); g.fill(); if (borde) g.stroke();
        if (borde) { g.fillStyle = '#1d6f94'; g.beginPath(); g.ellipse(16, 0, 5, 2.6, 0, 0, 7); g.fill(); }
      }
    }
    function snapT(t) { var r = Math.round(t * 4) / 4; return Math.abs(t - r) < .06 ? r : t; }
    function tRango(st) { var lo = -20, hi = 20, k; for (k = 0; k < 2; k++) { var c = k ? 'hi' : 'lo'; } var ts = []; for (var t = -15; t <= 15; t += .05) { var p = px(P(st, t)); if (p[0] > 15 && p[0] < W - 15 && p[1] > 15 && p[1] < H - 15) ts.push(t); } return ts.length ? [ts[0], ts[ts.length - 1]] : [0, 1]; }
    crear(raiz, {
      id: '9-4', icono: '✈️', titulo: 'Recorrido: el avión y su estela', sub: 'Descubra las ecuaciones paramétricas de la recta · unos 8 minutos',
      tema: { osc: '#2a3a16', osc2: '#435c22', lienzo: '#9cbf6b', acento: '#4a6a1c', oro: '#e0a100' },
      W: W, H: H, fondo: 'campo',
      estado: function () { return { A: [3, 2], v: [2, 1], t: 1.5 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: px(P(st)), col: '#ffffff', mover: function (q) { var r = tRango(st); st.t = snapT(clamp(G.proy(co(q), st.A, G.a(st.A, st.v)), r[0], r[1])); } }];
        if (st.etapa !== 0) {
          m.push({ p: px(st.A), col: '#ffd23f', mover: function (q) { var c = co(q); st.A = [clamp(Math.round(c[0]), 1, 15), clamp(Math.round(c[1]), 1, 9)]; } });
          m.push({ p: px(G.a(st.A, st.v)), col: '#7fd3ff', mover: function (q) { var c = G.s(co(q), st.A); c = [Math.round(c[0]), Math.round(c[1])]; if (Math.abs(c[0]) + Math.abs(c[1]) >= 1 && Math.abs(c[0]) <= 5 && Math.abs(c[1]) <= 5) st.v = c; } });
        }
        return m;
      },
      dibujar: function (g, st) {
        var r = tRango(st), a = px(P(st, r[0])), b = px(P(st, r[1])), A = px(st.A), Pp = px(P(st));
        if (st.etapa === 4) { D.estrella(g, px(AERO), 14, '#ffd23f'); D.rotulo(g, 'aeropuerto', px(AERO)[0], px(AERO)[1] + 22, '#2a3a16', 12, 700, 'rgba(255,255,255,.8)'); }
        D.seg(g, a, b, 'rgba(255,255,255,.55)', 2, [3, 7]);
        var cola = px(P(st, Math.max(r[0], st.t - 3.5)));
        var gr = g.createLinearGradient(cola[0], cola[1], Pp[0], Pp[1]); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.95)');
        g.save(); g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(cola[0], cola[1]); g.lineTo(Pp[0], Pp[1]); g.stroke(); g.restore();
        for (var k = Math.ceil(r[0]); k <= Math.floor(r[1]); k++) { var q = px(P(st, k)); g.fillStyle = 'rgba(30,40,20,.7)'; g.beginPath(); g.arc(q[0], q[1], 3, 0, 7); g.fill(); if (st.etapa >= 1) D.rotulo(g, 't=' + k, q[0] + 4, q[1] + 15, '#1e2a10', 10, 700, 'rgba(255,255,255,.75)'); }
        vec(g, A, px(G.a(st.A, st.v)), '#7fd3ff', 3.5);
        etqV(g, 'v', (A[0] + px(G.a(st.A, st.v))[0]) / 2 - 14, (A[1] + px(G.a(st.A, st.v))[1]) / 2 - 12, '#0f4c6b', 'rgba(255,255,255,.85)');
        D.punto(g, A, '#ffd23f', 6); D.etq(g, 'A', A[0] - 18, A[1] + 18, '#2a2a10', 22);
        avion(g, Pp, [st.v[0], -st.v[1]]);
        if (st.prueba >= 3) D.burbuja(g, 'x = ' + st.A[0] + ' + ' + st.v[0] + 't ,  y = ' + st.A[1] + ' + ' + st.v[1] + 't', W / 2, 30, '#4a6a1c');
        if (st.etapa >= 1) {
          D.burbuja(g, 'A = ' + par(st.A, 0) + '   v = ' + par(st.v, 0) + ' por minuto', 190, H - 22, '#2a3a16');
          D.burbuja(g, 't = ' + fmt(st.t, 2) + ' min   P = ' + par(P(st), 2), W - 170, H - 22, '#1d6f94');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Un avión pasa sobre el punto <i>A</i> a las 12:00 y sigue en línea recta a velocidad constante <i>v</i> (en kilómetros por minuto). Su estela marca el camino.</p>');
          E.apuesta('¿Dónde estaba el avión un minuto antes de pasar por A?', [['atras', 'En la misma recta, del otro lado de A: en A − v'], ['A', 'Sobre A'], ['nose', 'No se puede saber']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Arrastre el avión por su ruta: <i>t</i> son los minutos desde las 12:00 (negativo, antes). Mueva <i>A</i> y la punta de <i>v</i> para cambiar la ruta. <b>Anote tres posiciones</b>, una con <i>t</i> negativo.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['t', 'P', 'A + t v'],
            fila: function (st) { return [fmt(st.t, 2), par(P(st), 2), par(st.A, 0) + ' + ' + fmt(st.t, 2) + '·' + par(st.v, 0)]; },
            sep: function (st) { return [st.t, st.A[0], st.v[0], st.v[1]]; }, minSep: .5 });
        },
        function (E) {
          E.pregunta('Si se toman todos los valores de t, positivos y negativos, ¿qué dibujan los puntos A + t v?', [['recta', 'Una recta completa'], ['seg', 'Solo un segmento'], ['curva', 'Una curva']], {
            correcta: 'recta', ok: '¡Así es! Toda la línea punteada.',
            mal: { seg: 'El segmento sale solo si t se queda entre 0 y 1.', curva: 'Con velocidad constante no se dobla.' },
            alAcertar: function () {
              E.prueba(['En cada instante <i>t</i>, el avión está en <i>P</i>(<i>t</i>) = <i>A</i> + <i>t</i><i>v</i>.',
                'Con 0 ≤ <i>t</i> ≤ 1 recorre un segmento; con <i>t</i> > 1 sigue adelante; con <i>t</i> < 0, es antes de pasar por <i>A</i>. Todos juntos forman la recta.',
                'Separando coordenadas salen las <b>ecuaciones paramétricas</b>: <i>x</i> = <i>a</i>₁ + <i>t</i><i>v</i>₁, <i>y</i> = <i>a</i>₂ + <i>t</i><i>v</i>₂.',
                'Si el avión va al doble de rapidez (2<i>v</i>), recorre la misma recta a otro ritmo: una recta tiene muchas parametrizaciones.']);
            } });
        },
        function (E) {
          E.teorema('e9-4-2', 'La recta que pasa por <i>A</i> = (<i>a</i>₁, <i>a</i>₂) con vector director <i>v</i> = (<i>v</i>₁, <i>v</i>₂) ≠ 0 tiene ecuaciones paramétricas <i>x</i> = <i>a</i>₁ + <i>t</i><i>v</i>₁, <i>y</i> = <i>a</i>₂ + <i>t</i><i>v</i>₂, con <i>t</i> real.');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un minuto antes', txt: 'Ponga el avión donde estaba a las 11:59.', check: function (st) { return Math.abs(st.t + 1) < .01; }, ok: function (st) { return 'P = A − v = ' + par(P(st), 0) + '.'; } },
            { t: 'Rumbo al aeropuerto', txt: 'Cambie <i>A</i> o <i>v</i> para que la ruta pase por el aeropuerto ⭐ (13, 8).', check: function (st) { return distRecta(AERO, st) < .05; }, ok: 'El aeropuerto cumple las dos ecuaciones para el mismo valor de <i>t</i>.' },
            { t: 'Calcule', txt: '<i>A</i> = (1, 2) y <i>v</i> = (3, −1). ¿Primera coordenada a los 2 minutos?', pedir: 'x =', resp: 7, ok: '1 + 2 · 3 = 7.', pista: 'x = a₁ + t v₁.' },
            { t: '¿Cuándo pasa?', txt: 'Con <i>x</i> = 1 + 3<i>t</i>, ¿en qué instante <i>t</i> llega a <i>x</i> = 10?', pedir: 't =', resp: 3, ok: '1 + 3t = 10 da t = 3.', pista: 'Despeje t.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     3.2 · Varillas que no se deforman (congruencia L-L-L)
     ===================================================================== */
  R['congruencia-de-triangulos'] = function (raiz) {
    var W = 720, H = 460, Y = 380, A1 = [80, Y], B1 = [320, Y], A2 = [410, Y], B2 = [650, Y], LB = 200, LA = 170, LAD = 150;
    function interseca(a, ra, b, rb, arriba) {
      var d = G.d(a, b), x = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - x * x)), u = G.u(G.s(b, a)), n = [u[1], -u[0]];
      var p = G.a(a, G.k(u, x)); return G.a(p, G.k(n, arriba ? h : -h));
    }
    function C1(st) { return interseca(A1, LB, B1, LA, st.arriba); }
    function quad(st) { var D2 = [A2[0] + LAD * Math.cos(st.phi), Y - LAD * Math.sin(st.phi)]; return { D: D2, C: G.a(D2, G.s(B2, A2)) }; }
    function varilla(g, a, b, col) {
      g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 13; g.beginPath(); g.moveTo(a[0] + 4, a[1] + 5); g.lineTo(b[0] + 4, b[1] + 5); g.stroke();
      g.strokeStyle = mezcla(col, '#000000', .35); g.lineWidth = 12; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.strokeStyle = col; g.lineWidth = 8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.stroke(); g.restore();
    }
    function perno(g, p) { g.save(); g.fillStyle = '#3d4248'; g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(p[0] - 1.5, p[1] - 1.5, 2.6, 0, 7); g.fill(); g.restore(); }
    function base(g, a, b) { D.pol(g, [[a[0] - 24, Y + 4], [b[0] + 24, Y + 4], [b[0] + 24, Y + 22], [a[0] - 24, Y + 22]], '#5c636b', { blur: 8, lw: 1.5 }); }
    crear(raiz, {
      id: '3-2', icono: '🔩', titulo: 'Recorrido: varillas que no se deforman', sub: 'Descubra por qué tres lados fijan un triángulo · unos 8 minutos',
      tema: { osc: '#2b1a10', osc2: '#4a2d1a', lienzo: '#b07a45', acento: '#8a3f1d', oro: '#2e86ab' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { arriba: true, phi: 1.2, riostra: false, intento: 0 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var q = quad(st);
        return [
          { p: C1(st), col: '#ffd166', mover: function (x) { st.intento = (st.intento + 1) % 1000; st.arriba = x[1] < Y; } },
          { p: q.D, col: '#ffd166', mover: function (x) { if (st.riostra) { st.intento = (st.intento + 1) % 1000; return; } st.phi = clamp(Math.atan2(Y - x[1], x[0] - A2[0]), .35, PI - .35); } }
        ];
      },
      dibujar: function (g, st) {
        var C = C1(st), q = quad(st);
        D.rotulo(g, 'TRIÁNGULO: 3 varillas', 200, 30, '#fff3e0', 14, 800, 'rgba(40,20,5,.6)'); D.rotulo(g, 'CUADRILÁTERO: 4 varillas', 530, 30, '#fff3e0', 14, 800, 'rgba(40,20,5,.6)');
        base(g, A1, B1); base(g, A2, B2);
        if (st.prueba >= 1) { g.save(); g.setLineDash([6, 6]); g.lineWidth = 2; g.strokeStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(A1[0], A1[1], LB, -PI, 0.1); g.stroke(); g.strokeStyle = 'rgba(160,220,255,.9)'; g.beginPath(); g.arc(B1[0], B1[1], LA, -PI - .1, 0); g.stroke(); g.restore(); }
        if (st.prueba >= 2) { var C2 = interseca(A1, LB, B1, LA, !st.arriba); D.seg(g, A1, C2, 'rgba(255,255,255,.4)', 3, [5, 5]); D.seg(g, B1, C2, 'rgba(255,255,255,.4)', 3, [5, 5]); D.punto(g, C2, 'rgba(255,255,255,.6)', 5); }
        varilla(g, A1, B1, '#b0b7bf'); varilla(g, A1, C, '#d1495b'); varilla(g, B1, C, '#2e86ab');
        [A1, B1, C].forEach(function (p) { perno(g, p); });
        varilla(g, A2, B2, '#b0b7bf'); varilla(g, A2, q.D, '#d1495b'); varilla(g, q.D, q.C, '#b0b7bf'); varilla(g, B2, q.C, '#d1495b');
        if (st.riostra) varilla(g, A2, q.C, '#e8a317');
        [A2, B2, q.D, q.C].forEach(function (p) { perno(g, p); });
        D.etq(g, 'A', A1[0] - 16, Y - 16, '#fff3e0', 20, 'rgba(40,20,5,.7)'); D.etq(g, 'B', B1[0] + 16, Y - 16, '#fff3e0', 20, 'rgba(40,20,5,.7)'); D.etq(g, 'C', C[0], C[1] + (st.arriba ? -24 : 24), '#fff3e0', 20, 'rgba(40,20,5,.7)');
        D.etq(g, 'D', q.D[0] - 18, q.D[1] - 16, '#fff3e0', 20, 'rgba(40,20,5,.7)');
        if (st.etapa >= 1) {
          var aT = G.ang(A1, B1, C), aQ = G.ang(A2, B2, q.D);
          D.ang(g, A1, B1, C, 30, '#ffd166', { txt: fmt(aT, 1) + '°', burbuja: true, sep: 26 });
          D.ang(g, A2, B2, q.D, 30, '#ffd166', { txt: fmt(aQ, 1) + '°', burbuja: true, sep: 26 });
        }
        if (st.intento % 2 === 1 && st.etapa !== 2) D.rotulo(g, '¡no cede!', C[0] + 40, C[1] - 6, '#ffd166', 14, 800, 'rgba(40,20,5,.7)');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">En el taller hay dos armazones de varillas unidas con pernos: un triángulo y un cuadrilátero. La varilla gris de abajo está atornillada a la mesa.</p>');
          E.apuesta('Con tres varillas de largos fijos, ¿cuántos triángulos de forma distinta se pueden armar?', [['uno', 'Uno solo (o su reflejo)'], ['inf', 'Infinitos'], ['dos', 'Exactamente dos distintos']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Trate de deformar los dos armazones arrastrando el vértice amarillo de cada uno. El triángulo solo se deja <b>voltear</b> al otro lado de la mesa. <b>Anote tres intentos</b> con el cuadrilátero en posiciones distintas.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['∡A del triángulo', '∡A del cuadrilátero'],
            fila: function (st) { var q = quad(st); return [fmt(G.ang(A1, B1, C1(st)), 1) + '°', fmt(G.ang(A2, B2, q.D), 1) + '°']; },
            sep: function (st) { return [st.phi * 20]; }, minSep: 3 });
        },
        function (E) {
          E.pregunta('¿Por qué el triángulo no se deforma y el cuadrilátero sí?', [['lll', 'Porque tres lados determinan el triángulo'], ['grosor', 'Porque sus varillas son más firmes'], ['tam', 'Porque es más pequeño']], {
            correcta: 'lll', ok: '¡Eso! Los tres lados no dejan ninguna libertad. Mire por qué:',
            mal: 'Las varillas son iguales en los dos armazones. La diferencia está en la geometría.',
            alAcertar: function () {
              E.prueba(['Con <i>AB</i> fijo, <i>C</i> debe estar a 200 mm de <i>A</i> y a 170 mm de <i>B</i>: en la intersección de dos circunferencias.',
                'Dos circunferencias se cortan a lo sumo en dos puntos, simétricos respecto de <i>AB</i>: el triángulo y su reflejo. No hay más opciones.',
                'Por eso dos triángulos con los mismos tres lados son <b>congruentes</b>: es el criterio <b>L-L-L</b>.',
                'En el cuadrilátero, <i>D</i> puede girar alrededor de <i>A</i>: cuatro lados no fijan la forma. Por eso los techos y los puentes se arman con triángulos.']);
            } });
        },
        function (E) {
          E.teorema('e3-2-8', 'Si los tres lados de un triángulo son congruentes con los tres lados de otro, los triángulos son congruentes (L-L-L).');
          E.p('<p>Los otros criterios fijan el triángulo con otros datos: dos lados y el ángulo entre ellos (L-A-L) o un lado y sus dos ángulos (A-L-A).</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un rectángulo', txt: 'Lleve el cuadrilátero a un rectángulo.', listo: function (st) { return !st.riostra; }, check: function (st) { return Math.abs(st.phi - PI / 2) < 0.015; }, ok: 'Ángulo recto en <i>A</i>; como los lados opuestos son iguales, los cuatro ángulos son rectos.' },
            { t: 'Póngale una riostra', txt: 'Agregue una varilla diagonal y trate de deformarlo otra vez.', accion: 'Atornillar la diagonal AC', al: function (st) { st.riostra = true; }, listo: function (st) { return st.riostra; }, check: function (st) { return st.riostra; }, ok: 'La diagonal lo parte en dos triángulos: ya no se deforma.' },
            { t: 'Sin medir el ángulo', txt: 'Un triángulo tiene lados 6, 8 y 10. Otro tiene lados 8, 10 y 6. ¿Cuánto mide, en el segundo, el ángulo opuesto al lado de 10?', pedir: 'ángulo =', unidad: '°', resp: 90, ok: 'Son congruentes (L-L-L) y 6² + 8² = 10²: el ángulo es recto.', pista: 'Los dos tienen los mismos tres lados.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     3.6 · Los tres palitos (desigualdad triangular)
     ===================================================================== */
  R['desigualdades-en-el-triangulo'] = function (raiz) {
    var W = 720, H = 440, Y = 360, AX = 230, K = 28;
    function cierra(st) { return st.a + st.b > st.c && st.a + st.c > st.b && st.b + st.c > st.a; }
    function pts(st) {
      var A = [AX, Y], B = [AX + st.c * K, Y], b = st.b * K, a = st.a * K, c = st.c * K;
      if (cierra(st)) { var x = (c * c + b * b - a * a) / (2 * c), hh = Math.sqrt(Math.max(0, b * b - x * x)); return { A: A, B: B, C: [AX + x, Y - hh], ok: true }; }
      var ang = .18;
      if (st.a + st.b <= st.c) return { A: A, B: B, CA: [AX + b * Math.cos(ang), Y - b * Math.sin(ang)], CB: [B[0] - a * Math.cos(ang), Y - a * Math.sin(ang)], ok: false };
      return { A: A, B: B, CA: [AX + b * Math.cos(PI / 2.4), Y - b * Math.sin(PI / 2.4)], CB: [B[0] - a * Math.cos(PI / 2.4), Y - a * Math.sin(PI / 2.4)], ok: false };
    }
    function palito(g, a, b, col) {
      g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 11; g.beginPath(); g.moveTo(a[0] + 3, a[1] + 5); g.lineTo(b[0] + 3, b[1] + 5); g.stroke();
      g.strokeStyle = mezcla(col, '#000000', .3); g.lineWidth = 10; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = col; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(); g.restore();
    }
    crear(raiz, {
      id: '3-6', icono: '🥢', titulo: 'Recorrido: los tres palitos', sub: 'Descubra la desigualdad triangular · unos 8 minutos',
      tema: { osc: '#123a24', osc2: '#1c5434', lienzo: '#1f6b40', acento: '#1c6b3c', oro: '#e0a100' },
      W: W, H: H, fondo: 'fieltro',
      estado: function () { return { a: 4, b: 3, c: 8 }; },
      alEntrar: function (i, st) { if (i === 2 && !cierra(st)) { st.a = 6; st.b = 7; st.c = 9; } },
      dibujar: function (g, st) {
        var p = pts(st);
        for (var k = 0; k <= 15; k++) { var x = AX + k * K; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - .5, Y + 26, 1, k % 5 ? 6 : 11); if (k % 5 === 0) D.rotulo(g, k + ' cm', x, Y + 48, 'rgba(255,255,255,.75)', 10, 600); }
        g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(AX, Y + 26, 15 * K, 1);
        palito(g, p.A, p.B, '#e8c07a');
        if (p.ok) {
          if (st.prueba >= 1) {
            var Dd = G.a(p.A, G.k(G.u(G.s(p.A, p.B)), st.b * K));
            D.seg(g, p.A, Dd, '#ffd166', 3, [6, 5]); D.punto(g, Dd, '#ffd166', 5); D.etq(g, 'D', Dd[0] - 14, Dd[1] + 18, '#fff', 20, 'rgba(0,0,0,.5)');
            if (st.prueba >= 2) { D.tinte(g, [p.A, p.C, Dd], 'rgba(255,209,102,.3)'); D.marcas(g, p.A, Dd, 1, '#ffd166'); D.marcas(g, p.A, p.C, 1, '#ffd166'); }
            if (st.prueba >= 3) { D.seg(g, p.C, Dd, '#ff8c78', 3); D.tinte(g, [p.B, p.C, Dd], 'rgba(255,140,120,.18)'); }
            if (st.prueba >= 4) D.burbuja(g, 'BD = BA + AC > BC', W / 2 + 60, 72, '#1c6b3c');
          }
          palito(g, p.A, p.C, '#d1495b'); palito(g, p.B, p.C, '#5aa9e6');
          D.etq(g, 'C', p.C[0], p.C[1] - 22, '#fff', 21, 'rgba(0,0,0,.5)');
          if (st.etapa !== 2) D.burbuja(g, '¡Se cierra!', p.C[0], Math.max(20, p.C[1] - 50), '#2a9d5c');
        } else {
          palito(g, p.A, p.CA, '#d1495b'); palito(g, p.B, p.CB, '#5aa9e6');
          var m = G.m(p.CA, p.CB); D.seg(g, p.CA, p.CB, '#ff5c5c', 2, [4, 4]);
          D.burbuja(g, st.a + st.b <= st.c ? 'No alcanzan: a + b ≤ c' : 'Uno es demasiado largo', m[0], m[1] - 40, '#b3261e');
        }
        D.etq(g, 'A', p.A[0] - 16, Y + 6, '#fff', 21, 'rgba(0,0,0,.5)'); D.etq(g, 'B', p.B[0] + 16, Y + 6, '#fff', 21, 'rgba(0,0,0,.5)');
        D.burbuja(g, 'a = ' + st.a + ' cm', 90, 28, '#5aa9e6'); D.burbuja(g, 'b = ' + st.b + ' cm', 210, 28, '#d1495b'); D.burbuja(g, 'c = ' + st.c + ' cm', 330, 28, '#b98a3a');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Sobre la mesa hay tres palitos: <i>c</i> (claro) en la base, <i>b</i> (rojo) sale de <i>A</i> y <i>a</i> (azul) sale de <i>B</i>. Las puntas se pueden juntar para cerrar un triángulo… a veces.</p>');
          E.apuesta('Con palitos de 3, 4 y 8 cm, ¿se puede armar un triángulo?', [['si', 'Sí'], ['no', 'No'], ['orden', 'Depende de cuál se ponga en la base']]);
        },
        function (E, st) {
          E.recordarApuesta();
          E.p('<p>Cambie los largos con los botones. <b>Anote tres casos</b>: alguno que cierre y alguno que no.</p>');
          var fila = E.fila();
          ['a', 'b', 'c'].forEach(function (k) {
            E.boton(k + ' −', function () { st[k] = Math.max(1, st[k] - 1); E.dibujar(); }, 'chico', fila);
            E.boton(k + ' +', function () { st[k] = Math.min(k === 'c' ? 15 : 12, st[k] + 1); E.dibujar(); }, 'chico', fila);
          });
          E.anotar({ boton: '📌 Anotar', cols: ['a', 'b', 'c', 'a + b', '¿cierra?'],
            fila: function (st) { return [st.a, st.b, st.c, st.a + st.b, cierra(st) ? '<b>sí</b>' : 'no']; },
            sep: function (st) { return [st.a, st.b, st.c]; }, minSep: .5 });
        },
        function (E) {
          E.pregunta('¿Cuándo se cierra el triángulo?', [['cada', 'Cuando cada palito es más corto que la suma de los otros dos'], ['dist', 'Cuando los tres son distintos'], ['diez', 'Cuando el más largo mide menos de 10 cm']], {
            correcta: 'cada', ok: '¡Exacto! Y en realidad basta revisar el más largo. Euclides lo demostró así:',
            mal: 'Revise su tabla: compare a + b con c en los casos que no cierran.',
            alAcertar: function () {
              E.prueba(['Prolongue <i>BA</i> más allá de <i>A</i> hasta <i>D</i>, con <i>AD</i> = <i>AC</i>.',
                'El triángulo <i>ACD</i> es isósceles: ∡<i>ACD</i> = ∡<i>ADC</i>.',
                'En el triángulo <i>BCD</i>, ∡<i>BCD</i> > ∡<i>ACD</i> = ∡<i>BDC</i>. Como al mayor ángulo se opone el mayor lado, <i>BD</i> > <i>BC</i>.',
                'Pero <i>BD</i> = <i>BA</i> + <i>AD</i> = <i>BA</i> + <i>AC</i>. Así, <b><i>BA</i> + <i>AC</i> > <i>BC</i></b>.']);
            } });
        },
        function (E) {
          E.teorema('e3-6-4', 'En todo triángulo, cada lado es menor que la suma de los otros dos: <i>AB</i> + <i>BC</i> > <i>AC</i>.');
          E.p('<p>Y al revés (Corolario 3.6.6): tres números positivos son los lados de un triángulo exactamente cuando cada uno es menor que la suma de los otros dos.</p>');
          E.siguiente('A los retos →');
        },
        function (E, st) {
          var fila = E.fila();
          ['a', 'b', 'c'].forEach(function (k) {
            E.boton(k + ' −', function () { st[k] = Math.max(1, st[k] - 1); E.alMover(); E.dibujar(); }, 'chico', fila);
            E.boton(k + ' +', function () { st[k] = Math.min(k === 'c' ? 15 : 12, st[k] + 1); E.alMover(); E.dibujar(); }, 'chico', fila);
          });
          E.retos([
            { t: 'El más justo', txt: 'Con <i>c</i> = 10, arme el triángulo de menor perímetro posible (largos enteros).', check: function (st) { return st.c === 10 && st.a + st.b === 11 && cierra(st); }, ok: 'a + b = 11 es lo mínimo: tiene que superar 10.' },
            { t: '¿Cuántos caben?', txt: 'Dos lados miden 7 y 11. ¿Cuántos valores enteros puede tener el tercero?', pedir: 'cantidad =', resp: 13, ok: 'Debe estar entre 11 − 7 = 4 y 11 + 7 = 18, sin incluirlos: 5, 6, …, 17.', pista: '|11 − 7| < x < 11 + 7.' },
            { t: 'El más largo', txt: 'Dos lados miden 4 y 9 cm. ¿Cuál es el mayor valor entero del tercero?', pedir: 'x =', unidad: 'cm', resp: 12, ok: 'Debe ser menor que 13: el mayor entero es 12.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     6.3 · La sombra del bombillo (semejanza)
     ===================================================================== */
  R['semejanza-de-triangulos'] = function (raiz) {
    var W = 720, H = 470, L = [130, 235];
    function sombra(st) { return st.T.map(function (p) { return G.a(L, G.k(G.s(p, L), st.k)); }); }
    function area(P) { return Math.abs(G.area(P)); }
    function angs(P) { return [G.ang(P[0], P[1], P[2]), G.ang(P[1], P[2], P[0]), G.ang(P[2], P[0], P[1])]; }
    crear(raiz, {
      id: '6-3', icono: '💡', titulo: 'Recorrido: la sombra del bombillo', sub: 'Descubra la semejanza con una cartulina y una luz · unos 8 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { T: [[190, 200], [250, 225], [205, 290]], k: 2 }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var m = [{ p: [690, 420 - (st.k - 1) * 170], col: '#d1495b', mover: function (q) { st.k = clamp(1 + (420 - q[1]) / 170, 1.15, 3); if (Math.abs(st.k - Math.round(st.k * 2) / 2) < .03) st.k = Math.round(st.k * 2) / 2; } }];
        if (st.etapa !== 0) st.T.forEach(function (p, i) { m.push({ p: p, col: '#8a6a12', mover: function (q) { var o = st.T[i]; st.T[i] = [clamp(q[0], L[0] + 25, 330), clamp(q[1], 120, 360)]; var S = sombra(st); if (area(st.T) < 900 || S.some(function (s) { return s[0] > 660 || s[1] < 10 || s[1] > H - 10; })) st.T[i] = o; } }); });
        return m;
      },
      dibujar: function (g, st) {
        var S = sombra(st), T = st.T;
        var luz = g.createRadialGradient(L[0], L[1], 5, L[0], L[1], 520); luz.addColorStop(0, 'rgba(255,236,170,.75)'); luz.addColorStop(.5, 'rgba(255,236,170,.18)'); luz.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
        D.tinte(g, S, 'rgba(40,30,20,.55)');
        if (st.etapa >= 1 || st.prueba >= 1) S.forEach(function (s, i) { D.seg(g, L, s, 'rgba(200,150,40,.45)', 1.2, [4, 5]); });
        if (st.prueba >= 1) for (var i = 0; i < 3; i++) { D.seg(g, T[i], T[(i + 1) % 3], '#d1495b', 3); D.seg(g, S[i], S[(i + 1) % 3], '#d1495b', 3); }
        g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 6; g.shadowOffsetY = 8; D.pol(g, T, '#5aa9e6', { borde: '#1d5f94', lw: 2, sombra: false }); g.restore();
        if (st.prueba >= 3) { D.ang(g, T[0], T[1], T[2], 22, '#f2a541', { alfa: .5 }); D.ang(g, S[0], S[1], S[2], 22, '#f2a541', { alfa: .5 }); D.ang(g, T[1], T[2], T[0], 22, '#2a9d5c', { alfa: .5 }); D.ang(g, S[1], S[2], S[0], 22, '#2a9d5c', { alfa: .5 }); }
        g.save(); g.fillStyle = '#fff6c9'; g.shadowColor = 'rgba(255,220,120,1)'; g.shadowBlur = 30; g.beginPath(); g.arc(L[0], L[1], 13, 0, 7); g.fill(); g.restore();
        D.rotulo(g, 'bombillo', L[0], L[1] + 28, '#5a4520', 12, 700);
        g.save(); g.strokeStyle = '#8a6a12'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(690, 420); g.lineTo(690, 80); g.stroke(); g.restore();
        D.rotulo(g, 'altura de la', 672, 46, '#5a4520', 11, 700); D.rotulo(g, 'cartulina', 672, 62, '#5a4520', 11, 700);
        ['A', 'B', 'C'].forEach(function (n, i) { var cg = G.cg(T), d = G.u(G.s(T[i], cg)); D.etq(g, n, T[i][0] + d[0] * 18, T[i][1] + d[1] * 18, '#1d3557', 18); var cs = G.cg(S), ds = G.u(G.s(S[i], cs)); D.etq(g, n + '′', S[i][0] + ds[0] * 22, S[i][1] + ds[1] * 22, '#2b1d0e', 18); });
        if (st.etapa >= 1) {
          D.burbuja(g, 'razón k = ' + fmt(st.k, 2), 120, 30, '#d1495b');
          D.burbuja(g, 'A′B′ ÷ AB = ' + fmt(G.d(S[0], S[1]) / G.d(T[0], T[1]), 2), 300, 30, '#8a6a12');
          D.burbuja(g, 'área ÷ área = ' + fmt(area(S) / area(T), 2), 490, 30, '#2b1d0e');
          var a1 = angs(T); D.burbuja(g, 'ángulos: ' + a1.map(function (x) { return fmt(x, 0) + '°'; }).join(', ') + ' en las dos', 300, H - 22, '#1d5f94');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Un bombillo ilumina un triángulo de cartulina que se sostiene paralelo a la mesa. Su sombra es otro triángulo, más grande. Subir la cartulina hacia la luz agranda la sombra.</p>');
          E.apuesta('Si la sombra es el doble de ancha que la cartulina, ¿cuántas veces más área tiene?', [['2', 'El doble'], ['4', 'Cuatro veces'], ['8', 'Ocho veces']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Suba o baje la cartulina con la manija roja de la derecha y cambie su forma moviendo los vértices. <b>Anote tres casos</b> con razones distintas.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['k', 'B′C′ ÷ BC', 'C′A′ ÷ CA', 'área ÷ área', 'k²'],
            fila: function (st) { var S = sombra(st), T = st.T; return [fmt(st.k, 2), fmt(G.d(S[1], S[2]) / G.d(T[1], T[2]), 2), fmt(G.d(S[2], S[0]) / G.d(T[2], T[0]), 2), '<b>' + fmt(area(S) / area(T), 2) + '</b>', fmt(st.k * st.k, 2)]; },
            sep: function (st) { return [st.k * 5]; }, minSep: 1 });
        },
        function (E) {
          E.pregunta('¿Qué se conserva entre la cartulina y su sombra?', [['ang', 'Los ángulos; los lados se multiplican todos por k'], ['lados', 'Los lados'], ['nada', 'Nada: la sombra deforma la figura']], {
            correcta: 'ang', ok: '¡Así es! Misma forma, otro tamaño: son <b>semejantes</b>. ¿Por qué?',
            mal: { lados: 'Mire las burbujas: los lados crecen.', nada: 'Compare los ángulos de abajo: son los mismos.' },
            alAcertar: function () {
              E.prueba(['Cada lado de la cartulina y su sombra son <b>paralelos</b> (en rojo): la cartulina está paralela a la mesa.',
                'Por el teorema de Tales, en cada rayo de luz la sombra está <i>k</i> veces más lejos del pie del bombillo: todos los lados se multiplican por la misma <i>k</i>.',
                'Lados paralelos forman ángulos iguales: los ángulos se conservan (marcados en naranja y verde).',
                'Y el área se multiplica por <i>k</i>²: el doble de ancho y el doble de alto dan cuatro veces el área.']);
            } });
        },
        function (E) {
          E.teorema('e6-3-3', 'Criterio A-A: si dos ángulos de un triángulo son congruentes con dos ángulos de otro, los triángulos son semejantes: sus lados son proporcionales.');
          E.p('<p>Por eso basta comparar ángulos. Así midió Tales la pirámide con su sombra: el sol forma el mismo ángulo con el bastón y con la pirámide.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'El triple de área', txt: 'Ajuste la altura para que la sombra tenga el triple de área que la cartulina.', check: function (st) { return Math.abs(st.k * st.k - 3) < .06; }, ok: 'k = √3 ≈ 1,73: el área crece con el cuadrado de la razón.' },
            { t: 'Áreas semejantes', txt: 'Dos triángulos semejantes tienen razón 3/2. Si el pequeño tiene 20 cm² de área, ¿cuánta tiene el grande?', pedir: 'área =', unidad: 'cm²', resp: 45, ok: '20 · (3/2)² = 20 · 9/4 = 45.', pista: 'El área se multiplica por k².' },
            { t: 'El poste y el edificio', txt: 'Un poste de 3 m da una sombra de 2 m. A la misma hora, un edificio da una sombra de 18 m. ¿Qué altura tiene?', pedir: 'altura =', unidad: 'm', resp: 27, ok: 'Triángulos semejantes (A-A): 3/2 = h/18, h = 27 m.', pista: 'Mismo ángulo del sol: los triángulos son semejantes.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     4.2 · El marco articulado (paralelogramos)
     ===================================================================== */
  R['paralelogramos'] = function (raiz) {
    var W = 720, H = 460;
    function V(st) { return st.P; }
    function mids(st) { var P = st.P; return { m1: G.m(P[0], P[2]), m2: G.m(P[1], P[3]) }; }
    function par(a, b, c, d) { return Math.abs(G.giro(G.dir(a, b) - G.dir(d, c))) * 180 / PI; }
    function esPar(st) { var P = st.P; return par(P[0], P[1], P[2], P[3]) < 0.8 && par(P[1], P[2], P[3], P[0]) < 0.8; }
    function lado(st, i) { return G.d(st.P[i], st.P[(i + 1) % 4]); }
    function varilla(g, a, b, col) { g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 12; g.beginPath(); g.moveTo(a[0] + 4, a[1] + 6); g.lineTo(b[0] + 4, b[1] + 6); g.stroke(); g.strokeStyle = mezcla(col, '#000000', .3); g.lineWidth = 11; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = col; g.lineWidth = 7; g.stroke(); g.restore(); }
    crear(raiz, {
      id: '4-2', icono: '📐', titulo: 'Recorrido: el marco articulado', sub: 'Descubra qué hace que un cuadrilátero sea paralelogramo · unos 8 minutos',
      tema: { osc: '#14261f', osc2: '#22402f', lienzo: '#2c4a3e', acento: '#1c6b3c', oro: '#e0a100' },
      W: W, H: H, fondo: 'pizarra',
      estado: function () { return { P: [[170, 340], [470, 360], [560, 150], [230, 110]] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return st.P.map(function (p, i) { return { p: p, col: '#ffd166', mover: function (q) { var o = st.P[i]; st.P[i] = [clamp(q[0], 40, W - 40), clamp(q[1], 40, H - 40)]; if (Math.abs(G.area(st.P)) < 8000) st.P[i] = o; } }; });
      },
      dibujar: function (g, st) {
        var P = st.P, m = mids(st), juntos = G.d(m.m1, m.m2) < 4, ep = esPar(st);
        D.seg(g, P[0], P[2], 'rgba(255,255,255,.55)', 2, [6, 6]); D.seg(g, P[1], P[3], 'rgba(255,255,255,.55)', 2, [6, 6]);
        if (st.prueba >= 2) { var O = m.m1; D.tinte(g, [O, P[0], P[1]], 'rgba(255,209,102,.35)'); D.tinte(g, [O, P[2], P[3]], 'rgba(255,209,102,.35)'); D.marcas(g, P[0], O, 1, '#ffd166'); D.marcas(g, O, P[2], 1, '#ffd166'); D.marcas(g, P[1], O, 2, '#ffd166'); D.marcas(g, O, P[3], 2, '#ffd166'); }
        var cAB = ep || st.prueba >= 3 ? '#e8a317' : '#c9a27a', cBC = ep || st.prueba >= 4 ? '#5aa9e6' : '#c9a27a';
        varilla(g, P[0], P[1], cAB); varilla(g, P[2], P[3], cAB); varilla(g, P[1], P[2], cBC); varilla(g, P[3], P[0], cBC);
        P.forEach(function (p) { g.save(); g.fillStyle = '#d1d5db'; g.beginPath(); g.arc(p[0], p[1], 6.5, 0, 7); g.fill(); g.fillStyle = '#4b5563'; g.beginPath(); g.arc(p[0], p[1], 2.5, 0, 7); g.fill(); g.restore(); });
        g.save(); g.lineWidth = 3; g.strokeStyle = '#ff8c78'; g.beginPath(); g.arc(m.m1[0], m.m1[1], 7, 0, 7); g.stroke(); g.strokeStyle = '#7fd3ff'; g.beginPath(); g.arc(m.m2[0], m.m2[1], 11, 0, 7); g.stroke(); g.restore();
        if (juntos) { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 16; D.punto(g, m.m1, '#ffd166', 5); g.restore(); }
        var cg = [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4];
        ['A', 'B', 'C', 'D'].forEach(function (n, i) { var d = G.u(G.s(P[i], cg)); D.etq(g, n, P[i][0] + d[0] * 24, P[i][1] + d[1] * 24, '#fff7e0', 21, 'rgba(0,0,0,.45)'); });
        if (st.etapa >= 1) {
          D.burbuja(g, 'AB = ' + fmt(lado(st, 0) / 10, 1) + '   CD = ' + fmt(lado(st, 2) / 10, 1), 170, 26, '#a87410');
          D.burbuja(g, 'BC = ' + fmt(lado(st, 1) / 10, 1) + '   DA = ' + fmt(lado(st, 3) / 10, 1), 400, 26, '#2a7ab0');
          D.burbuja(g, juntos ? 'las diagonales se cortan en su punto medio' : 'puntos medios de las diagonales: separados', W / 2, H - 22, juntos ? '#2a9d5c' : '#6b7280');
          if (ep) D.burbuja(g, 'AB ∥ CD y BC ∥ DA', 610, 26, '#1c6b3c');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">En la pizarra hay un marco de cuatro listones unidos con tachuelas que se pueden mover. Las líneas punteadas son las diagonales; los anillos marcan el punto medio de cada una.</p>');
          E.apuesta('Si las dos diagonales se cortan justo en su punto medio, ¿qué figura forma el marco?', [['par', 'Un paralelogramo'], ['rombo', 'Siempre un rombo'], ['trap', 'Un trapecio cualquiera']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Mueva los vértices hasta que los dos anillos coincidan. Mire qué pasa con los lados opuestos. <b>Anote tres marcos distintos</b> con los anillos juntos.</p>');
          E.anotar({ boton: '📌 Anotar', cols: ['AB', 'CD', 'BC', 'DA', '¿lados paralelos?'],
            valido: function (st) { var m = mids(st); return G.d(m.m1, m.m2) >= 4 ? 'Primero junte los dos anillos (los puntos medios de las diagonales).' : null; },
            fila: function (st) { return [fmt(lado(st, 0) / 10, 1), fmt(lado(st, 2) / 10, 1), fmt(lado(st, 1) / 10, 1), fmt(lado(st, 3) / 10, 1), esPar(st) ? '<b>sí, los dos pares</b>' : 'casi']; },
            sep: function (st) { return [st.P[0][0] / 20, st.P[1][0] / 20, st.P[2][1] / 20]; }, minSep: 2 });
        },
        function (E) {
          E.pregunta('Cuando las diagonales se cortan en su punto medio, ¿qué pasa con los lados opuestos?', [['pi', 'Son paralelos e iguales'], ['perp', 'Son perpendiculares'], ['nada', 'Nada en especial']], {
            correcta: 'pi', ok: '¡Eso! El marco es un paralelogramo. La prueba usa triángulos congruentes:',
            mal: 'Revise las columnas de su tabla: AB con CD, BC con DA.',
            alAcertar: function () {
              E.prueba(['Sea <i>O</i> el punto medio común: <i>OA</i> = <i>OC</i> y <i>OB</i> = <i>OD</i>.',
                'Los ángulos <i>AOB</i> y <i>COD</i> son opuestos por el vértice: los triángulos <i>AOB</i> y <i>COD</i> son congruentes (L-A-L).',
                'Entonces <i>AB</i> = <i>CD</i> y ∡<i>OAB</i> = ∡<i>OCD</i>. Esos son alternos internos: <i>AB</i> ∥ <i>CD</i>.',
                'Con los triángulos <i>BOC</i> y <i>DOA</i> se obtiene lo mismo: <i>BC</i> = <i>DA</i> y <i>BC</i> ∥ <i>DA</i>. Es un paralelogramo.']);
            } });
        },
        function (E) {
          E.teorema('e4-2-3', 'Un cuadrilátero es paralelogramo si se cumple cualquiera de estas condiciones: los lados opuestos son congruentes; dos lados opuestos son paralelos y congruentes; o las diagonales se cortan en su punto medio.');
          E.p('<p>Y al revés (Teorema 4.2.2): todo paralelogramo tiene lados opuestos iguales, ángulos opuestos iguales y diagonales que se bisecan.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un paralelogramo', txt: 'Arme un paralelogramo.', check: esPar, ok: 'Los dos pares de lados opuestos quedaron paralelos.' },
            { t: 'Un rombo', txt: 'Arme un paralelogramo con los cuatro lados iguales.', check: function (st) { if (!esPar(st)) return false; var l = [0, 1, 2, 3].map(function (i) { return lado(st, i); }); return Math.max.apply(0, l) - Math.min.apply(0, l) < 4; }, ok: 'En un rombo, además, las diagonales son perpendiculares.' },
            { t: 'Un rectángulo', txt: 'Arme un paralelogramo con las dos diagonales iguales.', check: function (st) { return esPar(st) && Math.abs(G.d(st.P[0], st.P[2]) - G.d(st.P[1], st.P[3])) < 4; }, ok: 'Diagonales iguales en un paralelogramo: es un rectángulo.' },
            { t: 'Calcule', txt: 'En un paralelogramo, ∡<i>A</i> = 70°. ¿Cuánto mide ∡<i>B</i>?', pedir: '∡B =', unidad: '°', resp: 110, ok: 'Los ángulos consecutivos son suplementarios: 180° − 70° = 110°.' }
          ]);
        }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
