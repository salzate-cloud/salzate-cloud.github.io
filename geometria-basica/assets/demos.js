/* Geometría Básica — demostraciones interactivas paso a paso.
   Cada demostración es una figura con puntos arrastrables (motor de geo.js) y una lista de pasos.
   Al avanzar, la figura resalta lo que usa cada paso; al arrastrar, se comprueba que el
   argumento vale para cualquier figura, no solo para la del dibujo. */
(function () {
  'use strict';
  if (!window.GBgeo || !window.GBgeo.Applet) return;
  var G = window.GBgeo.G, C = G.C, D = {};
  var ND = window.GBgeo.noDegenerado;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';

  /* ---------- ayudas de dibujo ---------- */
  var H = {
    C: C,
    nd: ND,
    bar: function (ps) { var x = 0, y = 0; ps.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / ps.length, y / ps.length]; },
    // marcas de congruencia (n rayitas) en el punto medio de PQ
    tic: function (L, P, Q, n, c) {
      var a = L.X(P), b = L.X(Q), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1;
      var u = [d[0] / l, d[1] / l], v = [-u[1], u[0]];
      for (var i = 0; i < n; i++) {
        var o = (i - (n - 1) / 2) * 5, cx = m[0] + u[0] * o, cy = m[1] + u[1] * o;
        L.put('<line x1="' + (cx - v[0] * 7) + '" y1="' + (cy - v[1] * 7) + '" x2="' + (cx + v[0] * 7) + '" y2="' + (cy + v[1] * 7) + '" stroke="' + (c || '#1d2420') + '" stroke-width="2" stroke-linecap="round"/>');
      }
    },
    // segmento resaltado (grueso y de color)
    res: function (L, P, Q, c, o) { o = o || {}; L.seg(P, Q, { c: c || C.ambar, w: o.w || 5, dash: o.dash, op: o.op || 0.9 }); },
    tri: function (L, A, B, Cc, c, fo) { L.poli([A, B, Cc], { f: c || C.verde, fo: fo === undefined ? 0.1 : fo, c: '#1d2420', w: 2.2 }); },
    sombra: function (L, ps, c, fo) { L.poli(ps, { f: c, fo: fo === undefined ? 0.22 : fo }); },
    nom: function (L, P, t, centro, c) { L.etiqueta(P, t, centro, { k: 20, c: c }); },
    pie: function (P, A1, B1) { var d = G.sub(B1, A1), t = G.dot(G.sub(P, A1), d) / G.dot(d, d); return G.add(A1, G.mul(d, t)); },
    refl: function (P, A1, B1) { var F = H.pie(P, A1, B1); return G.sub(G.mul(F, 2), P); },
    rot: function (P, O, t) { var d = G.sub(P, O), c = Math.cos(t), s = Math.sin(t); return G.add(O, [d[0] * c - d[1] * s, d[0] * s + d[1] * c]); },
    // punto sobre el rayo O→P a distancia r de O
    sobreRayo: function (O, P, r) { var d = G.sub(P, O), n = G.norm(d) || 1; return G.add(O, G.mul(d, r / n)); },
    corte: function (P1, P2, Q1, Q2) { // intersección de rectas P1P2 y Q1Q2
      var r = G.sub(P2, P1), s = G.sub(Q2, Q1), den = G.cross(r, s); if (Math.abs(den) < 1e-12) return null;
      var t = G.cross(G.sub(Q1, P1), s) / den; return G.add(P1, G.mul(r, t));
    },
    // copia el triángulo (A,B,C) de modo que A→A2 y B→ sobre el rayo A2→B2, al lado indicado (signo)
    copia: function (A, B, Cc, A2, B2, signo) {
      var u = G.sub(B, A), v = G.sub(Cc, A), n = G.norm(u);
      var ca = G.dot(u, v) / n, cb = G.cross(u, v) / n;
      var e = G.sub(B2, A2), m = G.norm(e) || 1; e = G.mul(e, 1 / m); var f = [-e[1], e[0]];
      var s = signo === undefined ? 1 : signo;
      return { A: A2, B: G.add(A2, G.mul(e, n)), C: G.add(G.add(A2, G.mul(e, ca)), G.mul(f, cb * s)) };
    },
    v: function (x, d) { return G.fmt(x, d === undefined ? 1 : d); },
    // lectura: pares [texto, valor, color]
    lect: function (items) {
      return items.map(function (it) { return '<span>' + (it[2] ? '<b style="color:' + it[2] + '">' + it[0] + '</b>' : it[0]) + (it[1] !== undefined ? ' = ' + it[1] : '') + '</span>'; }).join('');
    },
    EN: EN
  };

  /* ---------- motor ---------- */
  function Demo(el, def) {
    var filas = [].slice.call(el.querySelectorAll('.dpasos li'));
    var n = filas.length - 1, k = 0;
    var prog = el.querySelector('.dprog'), bAnt = el.querySelector('[data-d=ant]'), bSig = el.querySelector('[data-d=sig]');
    var d2 = Object.create(def);
    var ap;
    d2.dibuja = function (L, P, G) { return def.dibuja(L, P, G, k, H); };
    ap = window.GBgeo.Applet(el, d2);
    function pon(j) {
      k = Math.max(0, Math.min(n, j));
      filas.forEach(function (f, i) {
        f.classList.toggle('visto', i < k); f.classList.toggle('actual', i === k); f.classList.toggle('futuro', i > k);
      });
      if (prog) prog.textContent = k === 0 ? (EN ? 'Hypothesis' : 'Hipótesis') : (EN ? 'Step ' : 'Paso ') + k + (EN ? ' of ' : ' de ') + n;
      if (bAnt) bAnt.disabled = k === 0;
      if (bSig) { bSig.disabled = k === n; }
      el.classList.toggle('fin', k === n);
      ap.dibuja();
      var f = filas[k];
      if (f && el._usado && f.scrollIntoView) {
        var ol = f.parentNode, top = f.offsetTop - ol.offsetTop;
        if (top < ol.scrollTop || top + f.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTop = top - 8;
      }
    }
    if (bAnt) bAnt.addEventListener('click', function () { el._usado = 1; pon(k - 1); });
    if (bSig) bSig.addEventListener('click', function () { el._usado = 1; pon(k + 1); });
    filas.forEach(function (f, i) { f.addEventListener('click', function () { el._usado = 1; pon(i); }); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { pon(k + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { pon(k - 1); e.preventDefault(); }
    });
    pon(0);
  }

  function inicia() {
    document.querySelectorAll('.demo[data-demo]').forEach(function (el) {
      var def = D[el.getAttribute('data-demo')];
      if (def && !el._ok) { el._ok = 1; Demo(el, def); }
    });
  }
  window.GBdemos = { D: D, H: H };
  // las definiciones de cada capítulo se registran en GBdemos.D antes del arranque
  window.addEventListener('load', inicia);
})();

/* Demostraciones interactivas · Capítulo 3 (triángulos) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C;
  var T = '#1d2420';
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 26 }); }
  function labs(L, P, ks, cen) { cen = cen || H.bar(ks.map(function (k) { return P[k]; })); ks.forEach(function (k) { H.nom(L, P[k], k, cen); }); }
  function lab(L, X, t, cen, c) { H.nom(L, X, t, cen, c); }

  /* ---------- 3.2.3 · A-L-A ---------- */
  D['e3-2-3'] = {
    vista: [-0.6, 10.4, -0.9, 4.6],
    puntos: { A: [0.2, 0.3], B: [3.8, 0.3], C: [1.3, 3.2], D: [5.6, 0.2], E: [9.2, 0.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && G.dist(P.D, P.E) > 0.5; },
    dibuja: function (L, P, G, k) {
      var c = G.dist(P.A, P.B), E = H.sobreRayo(P.D, P.E, c); P.E = E;
      var T2 = H.copia(P.A, P.B, P.C, P.D, E, 1), F = T2.C;
      var Cp = H.sobreRayo(P.D, F, G.dist(P.A, P.C));
      H.tri(L, P.A, P.B, P.C, k >= 7 ? C.verde : C.verde, k >= 7 ? 0.2 : 0.08);
      H.tri(L, P.D, E, F, C.verde, k >= 7 ? 0.2 : 0.08);
      if (k >= 2 && k < 7) { H.sombra(L, [P.A, P.B, P.C], C.teal, 0.18); H.sombra(L, [P.D, E, Cp], C.teal, 0.18); }
      an(L, P.B, P.A, P.C, C.verde, 'α'); an(L, E, P.D, F, C.verde, 'α');
      an(L, P.A, P.B, P.C, C.ambar, 'β'); an(L, P.D, E, F, C.ambar, 'β');
      H.tic(L, P.A, P.B, 1); H.tic(L, P.D, E, 1);
      if (k >= 1) {
        L.seg(P.D, H.sobreRayo(P.D, F, G.dist(P.D, F) + 1.2), { c: C.gris, w: 1.4, dash: '6 5' });
        H.res(L, P.A, P.C, C.morado, { w: 4 }); H.res(L, P.D, Cp, C.morado, { w: 4 }); H.tic(L, P.A, P.C, 2, C.morado); H.tic(L, P.D, Cp, 2, C.morado);
        if (k < 7) L.seg(E, Cp, { c: C.teal, w: 2.4, dash: '7 4' });
      }
      if (k === 3) { an(L, P.A, P.B, P.C, C.rojo, '', 38); an(L, P.D, E, Cp, C.rojo, '', 38); }
      if (k === 4) { an(L, P.D, E, Cp, C.rojo, '', 38); an(L, P.D, E, F, C.rojo, '', 46); }
      if (k === 5) L.seg(E, H.sobreRayo(E, F, G.dist(E, F) + 1.4), { c: C.rojo, w: 3 });
      if (k >= 1) { L.punto(Cp, { c: C.morado, r: 5 }); if (k < 6) L.texto(Cp, 'C′', { dx: -16, dy: -2, c: C.morado }); }
      if (k >= 6) L.circ(F, 0.22, { c: C.rojo, w: 2.4 });
      labs(L, P, ['A', 'B', 'C']); var cen = H.bar([P.D, E, F]); lab(L, P.D, 'D', cen); lab(L, E, 'E', cen); lab(L, F, k >= 6 ? 'F = C′' : 'F', cen);
      return H.lect([['∠A', H.v(G.angEn(P.B, P.A, P.C)) + '°', C.verde], ['∠D', H.v(G.angEn(E, P.D, F)) + '°', C.verde], ['AB', H.v(c, 2)], ['DE', H.v(G.dist(P.D, E), 2)],
        ['∠B', H.v(G.angEn(P.A, P.B, P.C)) + '°', C.ambar], ['∠E', H.v(G.angEn(P.D, E, F)) + '°', C.ambar]]);
    }
  };

  /* ---------- isósceles: A vértice, C sobre la circunferencia de centro A y radio AB ---------- */
  function isos(P, G) { P.C = H.sobreRayo(P.A, P.C, G.dist(P.A, P.B)); }
  var vistaT = [-1, 9, -0.8, 5];

  /* ---------- 3.2.4 · Ángulos de la base ---------- */
  D['e3-2-4'] = {
    vista: [-0.5, 11.5, -0.6, 4.6],
    puntos: { A: [2.6, 4.0], B: [0.3, 0.3], C: [4.9, 0.3] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.A[0] < 5.6 && P.B[0] < 5.6; },
    dibuja: function (L, P, G, k) {
      isos(P, G);
      H.tri(L, P.A, P.B, P.C, C.verde, k >= 3 ? 0.2 : 0.08);
      H.tic(L, P.A, P.B, 1); H.tic(L, P.A, P.C, 1);
      var bc = k >= 4 ? C.rojo : C.ambar;
      an(L, P.A, P.B, P.C, bc, 'β'); an(L, P.A, P.C, P.B, bc, 'γ');
      if (k >= 1) { // el mismo triángulo leído al revés: copia reflejada a la derecha
        var x0 = 6.0, refl = function (X) { return [x0 + (P.C[0] + P.B[0]) - X[0] - Math.min(P.B[0], P.C[0]) + 0.2, X[1]]; };
        var A2 = refl(P.A), B2 = refl(P.B), C2 = refl(P.C);
        H.tri(L, A2, B2, C2, C.teal, k >= 3 ? 0.2 : 0.06);
        H.tic(L, A2, B2, 1); H.tic(L, A2, C2, 1);
        an(L, A2, B2, C2, bc, ''); an(L, A2, C2, B2, bc, '');
        var cen = H.bar([A2, B2, C2]); lab(L, A2, 'A', cen, C.teal); lab(L, B2, 'B', cen, C.teal); lab(L, C2, 'C', cen, C.teal);
        if (k === 2) { an(L, P.B, P.A, P.C, C.morado, '', 30); an(L, B2, A2, C2, C.morado, '', 30); }
      }
      labs(L, P, ['A', 'B', 'C']);
      return H.lect([['AB', H.v(G.dist(P.A, P.B), 2)], ['AC', H.v(G.dist(P.A, P.C), 2)], ['∠B', H.v(G.angEn(P.A, P.B, P.C)) + '°', bc], ['∠C', H.v(G.angEn(P.A, P.C, P.B)) + '°', bc]]);
    }
  };

  /* ---------- 3.2.5 · Recíproco ---------- */
  D['e3-2-5'] = {
    vista: vistaT,
    puntos: { B: [0.6, 0.4], C: [7.2, 0.4], A: [3.9, 3.8] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var M = G.mid(P.B, P.C), d = G.sub(P.C, P.B), n = [-d[1], d[0]];
      var t = G.dot(G.sub(P.A, M), n) / G.dot(n, n); P.A = G.add(M, G.mul(n, t)); // A sobre la mediatriz: ∠B ≅ ∠C
      H.tri(L, P.A, P.B, P.C, C.verde, k >= 3 ? 0.2 : 0.08);
      an(L, P.A, P.B, P.C, C.ambar, 'β'); an(L, P.A, P.C, P.B, C.ambar, 'β');
      if (k >= 2) { H.res(L, P.B, P.C, C.teal, { w: 4 }); }
      if (k >= 4) { H.res(L, P.A, P.B, C.rojo, { w: 4 }); H.res(L, P.A, P.C, C.rojo, { w: 4 }); H.tic(L, P.A, P.B, 1, C.rojo); H.tic(L, P.A, P.C, 1, C.rojo); }
      labs(L, P, ['A', 'B', 'C']);
      return H.lect([['∠B', H.v(G.angEn(P.A, P.B, P.C)) + '°', C.ambar], ['∠C', H.v(G.angEn(P.A, P.C, P.B)) + '°', C.ambar], ['AB', H.v(G.dist(P.A, P.B), 2)], ['AC', H.v(G.dist(P.A, P.C), 2)]]);
    }
  };

  /* ---------- 3.2.6 · Equilátero ⇔ equiángulo ---------- */
  D['e3-2-6'] = {
    vista: vistaT,
    puntos: { B: [1.8, 0.4], C: [6.2, 0.6] },
    valido: function (P, G) { var A = H.rot(P.C, P.B, Math.PI / 3); return G.dist(P.B, P.C) > 2 && A[1] < 4.7 && A[1] > -0.5 && A[0] > -0.7 && A[0] < 8.7; },
    dibuja: function (L, P, G, k) {
      var A = H.rot(P.C, P.B, Math.PI / 3);
      H.tri(L, A, P.B, P.C, C.verde, 0.1);
      var cl = (k === 2 || k === 4) ? C.rojo : C.ambar;
      if (k <= 2) { H.tic(L, A, P.B, 1); H.tic(L, P.B, P.C, 1); H.tic(L, A, P.C, 1); }
      else { H.tic(L, A, P.B, 1, k === 4 ? C.rojo : T); H.tic(L, P.B, P.C, 1, k === 4 ? C.rojo : T); H.tic(L, A, P.C, 1, k === 4 ? C.rojo : T); }
      an(L, P.C, A, P.B, k >= 3 || k === 2 ? cl : C.ambar, '60°'); an(L, A, P.B, P.C, k >= 3 || k === 2 ? cl : C.ambar, ''); an(L, A, P.C, P.B, k >= 3 || k === 2 ? cl : C.ambar, '');
      var cen = H.bar([A, P.B, P.C]); lab(L, A, 'A', cen); lab(L, P.B, 'B', cen); lab(L, P.C, 'C', cen);
      return H.lect([['AB', H.v(G.dist(A, P.B), 2)], ['BC', H.v(G.dist(P.B, P.C), 2)], ['CA', H.v(G.dist(P.C, A), 2)], ['∠A = ∠B = ∠C', '60°']]);
    }
  };

  /* ---------- 3.2.7 · Elementos notables del isósceles ---------- */
  D['e3-2-7'] = {
    vista: vistaT,
    puntos: { A: [3.8, 4.4], B: [0.6, 0.4], C: [7.0, 0.4] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      isos(P, G);
      var M = G.mid(P.B, P.C);
      H.tri(L, P.A, P.B, P.C, C.verde, 0.06);
      if (k >= 3) { H.sombra(L, [P.A, P.B, M], C.teal, 0.2); H.sombra(L, [P.A, P.C, M], C.ambar, 0.2); }
      H.tic(L, P.A, P.B, 1); H.tic(L, P.A, P.C, 1);
      if (k >= 1) { L.seg(P.A, M, { c: C.verde, w: 2.6 }); H.tic(L, P.B, M, 2); H.tic(L, M, P.C, 2); L.punto(M, { r: 5 }); }
      if (k >= 2) { an(L, P.A, P.B, P.C, C.ambar, ''); an(L, P.A, P.C, P.B, C.ambar, ''); }
      if (k >= 4) { an(L, P.B, P.A, M, C.rojo, '', 34); an(L, M, P.A, P.C, C.rojo, '', 40); }
      if (k >= 5) { an(L, P.A, M, P.B, C.morado, '', 22); an(L, P.A, M, P.C, C.morado, '', 28); }
      if (k >= 6) { L.recta(M, P.A, { c: C.rojo, w: 1.6, dash: '6 5' }); L.recto(P.A, M, P.C, { r: 12, c: C.rojo }); }
      labs(L, P, ['A', 'B', 'C']); if (k >= 1) lab(L, M, 'M', P.A);
      return H.lect([['∠BAM', H.v(G.angEn(P.B, P.A, M)) + '°'], ['∠MAC', H.v(G.angEn(M, P.A, P.C)) + '°'], ['∠AMB', H.v(G.angEn(P.A, M, P.B)) + '°'], ['BM', H.v(G.dist(P.B, M), 2)], ['MC', H.v(G.dist(M, P.C), 2)]]);
    }
  };

  /* ---------- 3.2.8 · L-L-L ---------- */
  D['e3-2-8'] = {
    vista: [-0.8, 11.2, -3.6, 3.8], H: 420,
    puntos: { A: [0.2, 0.0], C: [5.0, 0.0], B: [1.8, 2.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.B[1] > 0.4 && P.A[0] < 6 && P.C[0] < 6.4 && P.B[0] < 6.4; },
    ajusta: function (k, p) { if (k === 'A' || k === 'C') return [p[0], 0]; return p; },
    dibuja: function (L, P, G, k) {
      var Gp = [P.B[0], -P.B[1]]; // copia de DEF al otro lado de AC (reflejo de B)
      // DEF: copia girada a la derecha
      var c0 = H.bar([P.A, P.B, P.C]), th = -0.35, off = [7.4 - c0[0], 1.4 - c0[1]];
      var f = function (X) { return G.add(H.rot(X, c0, th), off); };
      var Dd = f(P.A), Ee = f(P.B), Ff = f(P.C);
      H.tri(L, P.A, P.B, P.C, C.verde, k >= 6 ? 0.22 : 0.08);
      H.tri(L, Dd, Ee, Ff, C.verde, k >= 7 ? 0.22 : 0.08);
      H.tic(L, P.A, P.B, 1); H.tic(L, P.B, P.C, 2); H.tic(L, P.A, P.C, 3);
      H.tic(L, Dd, Ee, 1); H.tic(L, Ee, Ff, 2); H.tic(L, Dd, Ff, 3);
      if (k >= 1) {
        H.tri(L, P.A, Gp, P.C, C.teal, 0.12); L.seg(P.A, Gp, { c: C.teal, w: 2.4 }); L.seg(Gp, P.C, { c: C.teal, w: 2.4 });
        H.tic(L, P.A, Gp, 1, C.teal); if (k >= 2) H.tic(L, Gp, P.C, 2, C.teal);
        an(L, P.C, P.A, Gp, C.teal, '', 30);
        L.punto(Gp, { c: C.teal, r: 5 }); L.texto(Gp, 'G', { dy: 18, c: C.teal });
      }
      var Pp = H.corte(P.B, Gp, P.A, P.C);
      if (k >= 3) { L.seg(P.B, Gp, { c: C.gris, w: 1.6, dash: '6 5' }); if (Pp) { L.punto(Pp, { c: C.gris, r: 4.5 }); L.texto(Pp, 'P', { dx: 12, dy: -10, c: C.gris }); } }
      if (k === 4) { an(L, P.A, P.B, Gp, C.ambar, '', 24); an(L, P.A, Gp, P.B, C.ambar, '', 24); an(L, P.C, P.B, Gp, C.morado, '', 32); an(L, P.C, Gp, P.B, C.morado, '', 32); }
      if (k >= 5) { an(L, P.A, P.B, P.C, C.rojo, '', 28); an(L, P.A, Gp, P.C, C.rojo, '', 28); }
      labs(L, P, ['A', 'B', 'C'], [P.B[0], 0.6]);
      var cen = H.bar([Dd, Ee, Ff]); lab(L, Dd, 'D', cen); lab(L, Ee, 'E', cen); lab(L, Ff, 'F', cen);
      var entre = Pp && Pp[0] > Math.min(P.A[0], P.C[0]) && Pp[0] < Math.max(P.A[0], P.C[0]);
      return H.lect([['AB = DE', H.v(G.dist(P.A, P.B), 2)], ['BC = EF', H.v(G.dist(P.B, P.C), 2)], ['CA = FD', H.v(G.dist(P.A, P.C), 2)]]) +
        (k >= 3 ? '<span class="nota">' + (entre ? (H.EN ? 'P lies between A and C: this is the case proved here.' : 'P está entre A y C: es el caso que se demuestra.') : (H.EN ? 'P is not between A and C: this is one of the cases left as an exercise.' : 'P no está entre A y C: es uno de los casos del ejercicio.')) + '</span>' : '');
    }
  };

  /* ---------- 3.3.1 · Ángulo exterior ---------- */
  D['e3-3-1'] = {
    vista: [-0.8, 9.6, -0.9, 5.4], H: 400,
    puntos: { A: [0.2, 0.2], C: [4.6, 0.2], B: [1.6, 2.9] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.C[0] > P.A[0] + 1 && P.C[0] < 7.6; },
    ajusta: function (k, p, P) { if (k === 'A' || k === 'C') return [p[0], 0.2]; return p; },
    dibuja: function (L, P, G, k) {
      var Dd = [P.C[0] + 2, P.C[1]], M = G.mid(P.B, P.C), E = G.sub(G.mul(M, 2), P.A);
      L.seg(P.C, Dd, { c: T, w: 2.2 }); L.punto(Dd); L.texto(Dd, 'D', { dy: 18 });
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07);
      if (k >= 3) { H.sombra(L, [P.B, M, P.A], C.teal, 0.22); H.sombra(L, [P.C, M, E], C.ambar, 0.22); }
      if (k >= 1) {
        L.seg(P.A, E, { c: C.verde, w: 2.2 }); L.seg(P.C, E, { c: C.verde, w: 2.2 });
        H.tic(L, P.B, M, 1); H.tic(L, M, P.C, 1); H.tic(L, P.A, M, 2); H.tic(L, M, E, 2);
        L.punto(M, { r: 4.5 }); L.texto(M, 'M', { dx: -14, dy: -8 }); L.punto(E, { r: 4.5 }); L.texto(E, 'E', { dx: 12, dy: -10 });
      }
      if (k === 2) { an(L, P.B, M, P.A, C.morado, '', 20); an(L, P.C, M, E, C.morado, '', 20); }
      var cb = k >= 4 ? C.rojo : C.ambar;
      an(L, M, P.B, P.A, cb, 'β');
      if (k >= 4) an(L, M, P.C, E, C.rojo, 'β', 30);
      if (k >= 5) an(L, P.B, P.C, Dd, C.teal, '', 46);
      if (k >= 6) an(L, E, P.C, Dd, C.morado, '', 58);
      if (k < 5) an(L, P.B, P.C, Dd, C.teal, 'δ', 42);
      labs(L, P, ['A', 'B', 'C']);
      var b = G.angEn(P.A, P.B, P.C), d = G.angEn(P.B, P.C, Dd);
      return H.lect([['δ = ∠BCD', H.v(d) + '°', C.teal], ['β = ∠B', H.v(b) + '°', C.ambar], ['∠BCE', H.v(G.angEn(P.B, P.C, E)) + '°'], ['δ − β', H.v(d - b) + '° > 0']]);
    }
  };

  /* ---------- 3.3.2 · Dos ángulos suman menos de 180° ---------- */
  D['e3-3-2'] = {
    vista: [-0.8, 9.6, -0.9, 5.2],
    puntos: { A: [0.2, 0.3], C: [5.0, 0.3], B: [2.0, 3.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.C[0] < 7.4 && P.C[0] > P.A[0] + 1; },
    ajusta: function (k, p) { if (k === 'A' || k === 'C') return [p[0], 0.3]; return p; },
    dibuja: function (L, P, G, k) {
      var X = [P.C[0] + 2, P.C[1]];
      L.seg(P.C, X, { c: C.gris, w: 1.6, dash: '6 5' });
      H.tri(L, P.A, P.B, P.C, C.verde, 0.08);
      an(L, P.A, P.B, P.C, k >= 2 ? C.rojo : C.ambar, 'β');
      an(L, P.A, P.C, P.B, C.verde, 'γ');
      if (k >= 1) an(L, P.B, P.C, X, C.morado, 'γ′', 38);
      labs(L, P, ['A', 'B', 'C']);
      var a = G.angEn(P.B, P.A, P.C), b = G.angEn(P.A, P.B, P.C), c = G.angEn(P.A, P.C, P.B);
      return H.lect([['β + γ', H.v(b + c) + '° < 180°'], ['α + β', H.v(a + b) + '°'], ['α + γ', H.v(a + c) + '°'], [H.EN ? 'acute angles' : 'ángulos agudos', [a, b, c].filter(function (x) { return x < 90; }).length]]);
    }
  };

  /* ---------- 3.3.3 · Perpendicular desde un punto exterior ---------- */
  D['e3-3-3'] = {
    vista: [-0.8, 9.2, -3.2, 3.4], H: 400,
    puntos: { A: [0.8, 0], B: [7.6, 0], P: [4.4, 2.4] },
    valido: function (P, G) { return Math.abs(P.P[1]) > 0.5 && G.dist(P.A, P.B) > 1; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0]; if (k === 'P') return [p[0], Math.max(0.6, p[1])]; return p; },
    dibuja: function (L, P, G, k) {
      var Q = [P.P[0], -P.P[1]], Hh = [P.P[0], 0];
      L.recta(P.A, P.B, { c: T, w: 2 }); L.texto([8.9, 0], 'ℓ', { dy: -12 });
      if (k >= 1) {
        L.seg(P.A, P.P, { c: T, w: 2 }); L.seg(P.A, Q, { c: C.teal, w: 2.2 });
        H.tic(L, P.A, P.P, 1); H.tic(L, P.A, Q, 1, C.teal);
        an(L, P.B, P.A, P.P, C.ambar, '', 30); an(L, P.B, P.A, Q, C.ambar, '', 30);
        L.punto(Q, { c: C.teal, r: 5 }); L.texto(Q, 'Q', { dy: 18, c: C.teal });
      }
      if (k >= 2) { L.seg(P.P, Q, { c: C.verde, w: 2.4 }); L.punto(Hh, { r: 5 }); L.texto(Hh, 'H', { dx: 14, dy: 14 }); }
      if (k >= 3 && k < 5) { H.sombra(L, [P.P, P.A, Hh], C.teal, 0.2); H.sombra(L, [Q, P.A, Hh], C.ambar, 0.2); }
      if (k >= 4) { L.recto(P.P, Hh, P.B, { r: 12, c: C.rojo }); L.recto(Q, Hh, P.B, { r: 12, c: C.rojo }); }
      if (k >= 5) {
        var H2 = [P.P[0] + 2.2, 0];
        L.seg(P.P, H2, { c: C.rojo, w: 2.2, dash: '6 4' }); L.punto(H2, { c: C.rojo, r: 4.5 }); L.texto(H2, 'H₂', { dy: 18, c: C.rojo });
        L.recto(P.P, H2, Hh, { r: 12, c: C.rojo }); L.texto(G.mid(P.P, H2), '✗', { dx: 16, c: C.rojo, size: 22, it: false });
      }
      L.punto(P.A); L.texto(P.A, 'A', { dx: -6, dy: 18 }); L.punto(P.B); L.texto(P.B, 'B', { dy: 18 });
      L.texto(P.P, 'P', { dy: -18 });
      return H.lect([['∠PHA', H.v(G.angEn(P.P, Hh, P.A)) + '°'], ['AP', H.v(G.dist(P.A, P.P), 2)], ['AQ', H.v(G.dist(P.A, Q), 2)], ['PH = d(P, ℓ)', H.v(Math.abs(P.P[1]), 2)]]);
    }
  };

  /* ---------- dos triángulos: B, C, D arrastrables y el segundo es copia girada ---------- */
  function segundo(P, G, gx, gy, th) {
    var c0 = H.bar([P.A, P.B, P.C]), off = [gx - c0[0], gy - c0[1]];
    var f = function (X) { return G.add(H.rot(X, c0, th), off); };
    return { D: f(P.A), E: f(P.B), F: f(P.C) };
  }

  /* ---------- 3.3.4 · L-A-A ---------- */
  D['e3-3-4'] = {
    vista: [-0.6, 11.4, -0.8, 5], H: 380,
    puntos: { A: [0.2, 0.3], B: [4.4, 0.3], C: [1.4, 3.4] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && Math.max(P.A[0], P.B[0], P.C[0]) < 5.6; },
    dibuja: function (L, P, G, k) {
      var S = segundo(P, G, 8.3, 2.0, 0.3), Dd = S.D, E = S.E, F = S.F;
      var Fp = (k === 4 || k === 5) ? G.lerp(Dd, F, 0.66) : F;
      H.tri(L, P.A, P.B, P.C, C.verde, k >= 6 ? 0.2 : 0.08); H.tri(L, Dd, E, F, C.verde, k >= 6 ? 0.2 : 0.08);
      H.tic(L, P.A, P.B, 1); H.tic(L, Dd, E, 1);
      an(L, P.B, P.A, P.C, C.verde, 'α'); an(L, E, Dd, F, C.verde, 'α');
      an(L, P.A, P.C, P.B, C.ambar, 'γ'); an(L, Dd, F, E, C.ambar, 'γ', k === 5 ? 34 : 26);
      if (k >= 1) { H.res(L, P.A, P.C, C.morado, { w: 4 }); H.res(L, Dd, Fp, C.morado, { w: 4 }); L.punto(Fp, { c: C.morado, r: 5 }); }
      if (k === 2 || k === 3) H.sombra(L, [Dd, E, Fp], C.teal, 0.2);
      if (k === 3) { an(L, Dd, Fp, E, C.rojo, '', 40); an(L, P.A, P.C, P.B, C.rojo, '', 40); }
      if (k === 4 || k === 5) {
        L.seg(E, Fp, { c: C.rojo, w: 2.2, dash: '6 4' }); H.sombra(L, [E, Fp, F], C.rojo, 0.12);
        L.texto(Fp, H.EN ? 'F′ (assumed)' : 'F′ (supuesto)', { dx: -18, dy: -16, c: C.rojo, size: 13 });
        if (k === 5) an(L, Dd, Fp, E, C.rojo, '', 22);
      }
      labs(L, P, ['A', 'B', 'C']); var cen = H.bar([Dd, E, F]); lab(L, Dd, 'D', cen); lab(L, E, 'E', cen); lab(L, F, (k >= 6 ? 'F = F′' : 'F'), cen);
      var x = [['AB = DE', H.v(G.dist(P.A, P.B), 2)], ['∠A = ∠D', H.v(G.angEn(P.B, P.A, P.C)) + '°', C.verde], ['∠C = ∠F', H.v(G.angEn(P.A, P.C, P.B)) + '°', C.ambar]];
      if (k === 4 || k === 5) x.push(['∠DF′E', H.v(G.angEn(Dd, Fp, E)) + '° ≠ ∠F', C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 3.3.5 · Hipotenusa-cateto ---------- */
  D['e3-3-5'] = {
    vista: [-0.6, 11.8, -0.8, 5.2],
    puntos: { A: [0.4, 3.6], B: [3.6, 0.4] },
    valido: function (P) { return P.A[1] > 1.2 && P.B[0] > 1.4 && P.A[0] < 3 && P.B[1] < 2.5; },
    ajusta: function (k, p) { if (k === 'A') return [0.4, Math.max(1.2, Math.min(4.6, p[1]))]; if (k === 'B') return [Math.max(1.4, Math.min(3.6, p[0])), 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var Cc = [0.4, 0.4]; // ángulo recto en C
      var a = P.B[0] - 0.4, b = P.A[1] - 0.4;
      // DEF: recto en F, con DF vertical; E a la derecha de F; G al otro lado (izquierda)
      var F = [7.6, 0.4], Dd = [7.6, 0.4 + b], E = [7.6 + a, 0.4], Gg = [7.6 - a, 0.4];
      H.tri(L, P.A, P.B, Cc, C.verde, k >= 6 ? 0.2 : 0.08); H.tri(L, Dd, E, F, C.verde, k >= 6 ? 0.2 : 0.08);
      L.recto(P.A, Cc, P.B, { r: 12 }); L.recto(Dd, F, E, { r: 12 });
      H.res(L, P.A, P.B, C.ambar, { w: 3.4 }); H.res(L, Dd, E, C.ambar, { w: 3.4 }); H.tic(L, P.A, P.B, 2, C.ambar); H.tic(L, Dd, E, 2, C.ambar);
      H.tic(L, P.A, Cc, 1); H.tic(L, Dd, F, 1);
      if (k >= 1) {
        L.seg(F, Gg, { c: C.teal, w: 2.4 }); L.seg(Dd, Gg, { c: C.teal, w: 2.4 }); L.punto(Gg, { c: C.teal, r: 5 }); L.texto(Gg, 'G', { dy: 18, c: C.teal });
        H.tic(L, F, Gg, 3, C.teal); H.tic(L, Cc, P.B, 3, C.teal); L.recto(Dd, F, Gg, { r: 12, c: C.teal });
      }
      if (k === 2) { H.sombra(L, [Dd, F, Gg], C.teal, 0.22); H.sombra(L, [P.A, Cc, P.B], C.teal, 0.22); }
      if (k === 3) { H.res(L, Dd, Gg, C.rojo, { w: 4 }); H.res(L, Dd, E, C.rojo, { w: 4 }); }
      if (k === 3 || k === 4) { an(L, Dd, Gg, F, C.morado, '', 28); an(L, Dd, E, F, C.morado, '', 28); }
      if (k === 4) { H.sombra(L, [Dd, F, Gg], C.teal, 0.2); H.sombra(L, [Dd, F, E], C.ambar, 0.2); }
      if (k === 5) { H.res(L, F, E, C.rojo, { w: 4 }); H.res(L, F, Gg, C.rojo, { w: 4 }); }
      var c1 = H.bar([P.A, P.B, Cc]); lab(L, P.A, 'A', c1); lab(L, P.B, 'B', c1); lab(L, Cc, 'C', c1);
      var c2 = H.bar([Dd, E, F]); lab(L, Dd, 'D', c2); lab(L, E, 'E', c2); L.texto(F, 'F', { dy: 18 });
      return H.lect([['AB = DE', H.v(Math.hypot(a, b), 2), C.ambar], ['AC = DF', H.v(b, 2)], ['CB', H.v(a, 2)], ['FE', H.v(a, 2)]]);
    }
  };

  /* ---------- transversal: ℓ por P con dirección u; m por Q ---------- */
  function ocho(L, P, Q, u, cols, txt) { // numera los 8 ángulos como en el libro
    var t = G0.sub(P, Q); if (G0.cross(u, t) < 0) u = G0.mul(u, -1);
    var tt = Math.atan2(t[1], t[0]), base = Math.atan2(u[1], u[0]);
    var dirs = [base, tt, base + Math.PI, tt + Math.PI];
    [P, Q].forEach(function (V, j) {
      for (var i = 0; i < 4; i++) {
        var a1 = dirs[i], a2 = dirs[(i + 1) % 4];
        var A1 = G0.add(V, [Math.cos(a1), Math.sin(a1)]), A2 = G0.add(V, [Math.cos(a2), Math.sin(a2)]);
        var n = j * 4 + i + 1, c = cols && cols[n];
        if (c) L.angulo(A1, V, A2, { c: c, r: 24, txt: txt === false ? '' : String(n), size: 12 });
        else if (txt !== false) { var a2n = a2; while (a2n < a1) a2n += 2 * Math.PI; var am = (a1 + a2n) / 2; L.texto(G0.add(V, [0.5 * Math.cos(am), 0.5 * Math.sin(am)]), String(n), { size: 12, c: C.gris, it: false }); }
      }
    });
  }
  var G0 = window.GBgeo.G;

  /* ---------- 3.4.2 · Criterio de los alternos internos ---------- */
  D['e3-4-2'] = {
    vista: [-0.6, 9.4, -0.8, 5.2],
    puntos: { P: [5.0, 3.4], Q: [3.4, 0.9], U: [8.6, 3.9] },
    valido: function (P, G) { return Math.abs(P.P[1] - P.Q[1]) > 1; },
    dibuja: function (L, P, G, k) {
      var u = G.sub(P.U, P.P); if (G.norm(u) < 0.5) u = [1, 0];
      L.recta(P.P, P.Q, { c: C.verde, w: 2 });
      var m2 = G.add(P.Q, u);
      if (k >= 2 && k <= 4) {
        var V = this.vista, dentro = function (X) { return X && X[0] > V[0] + 0.4 && X[0] < V[1] - 0.4 && X[1] > V[2] + 0.2 && X[1] < V[3] - 0.2; };
        var cands = [0.3, -0.3, 0.5, -0.5, 0.8, -0.8].map(function (a) { var m = H.rot(G.add(P.Q, u), P.Q, a); return [m, H.corte(P.P, G.add(P.P, u), P.Q, m)]; });
        var ok = cands.filter(function (c) { return dentro(c[1]); })[0] || cands[0]; m2 = ok[0];
      }
      L.recta(P.P, G.add(P.P, u), { c: T, w: 2.2 });
      L.recta(P.Q, m2, { c: (k >= 2 && k <= 4) ? C.rojo : T, w: 2.2, dash: (k >= 2 && k <= 4) ? '7 5' : null });
      var cols = {}; cols[3] = C.ambar; cols[5] = C.ambar; ocho(L, P.P, P.Q, u, cols);
      if (k >= 2 && k <= 4) {
        var R = H.corte(P.P, G.add(P.P, u), P.Q, m2);
        if (R && Math.abs(R[0]) < 40) { L.punto(R, { c: C.rojo, r: 5 }); L.texto(R, 'R', { dx: 12, dy: -12, c: C.rojo }); if (k >= 3) H.sombra(L, [P.P, P.Q, R], C.rojo, 0.1); }
      }
      if (k >= 5) { L.texto([this.vista[1] - 1.2, this.vista[3] - 0.4], 'ℓ ∥ m', { c: C.rojo, size: 16, it: false, bold: true }); }
      L.punto(P.P); L.texto(P.P, 'P', { dx: 12, dy: -14 }); L.punto(P.Q); L.texto(P.Q, 'Q', { dx: -14, dy: 14 });
      L.texto(G.add(P.P, G.mul(u, -1.1)), 'ℓ', { dy: -12 }); L.texto(G.add(P.Q, G.mul(u, -1.1)), 'm', { dy: -12 });
      return H.lect([['∠3', H.v(G.angEn(G.sub(P.P, u), P.P, P.Q)) + '°', C.ambar], ['∠5', H.v(G.angEn(G.add(P.Q, u), P.Q, P.P)) + '°', C.ambar]]);
    }
  };

  /* ---------- 3.4.3 · Correspondientes, alternos externos, colaterales ---------- */
  D['e3-4-3'] = {
    vista: [-0.6, 9.4, -0.8, 5.2],
    puntos: { P: [5.0, 3.4], Q: [3.4, 0.9], U: [8.6, 3.9] },
    valido: function (P, G) { return Math.abs(P.P[1] - P.Q[1]) > 1; },
    dibuja: function (L, P, G, k) {
      var u = G.sub(P.U, P.P); if (G.norm(u) < 0.5) u = [1, 0];
      if (k === 4) { var t = G.sub(P.P, P.Q); u = [-t[1], t[0]]; } // dos perpendiculares a t
      L.recta(P.P, P.Q, { c: C.verde, w: 2 });
      L.recta(P.P, G.add(P.P, u), { c: T, w: 2.2 }); L.recta(P.Q, G.add(P.Q, u), { c: T, w: 2.2 });
      var cols = {};
      if (k === 1) { cols[1] = C.ambar; cols[3] = C.morado; cols[5] = C.ambar; }
      if (k === 2) { cols[1] = C.ambar; cols[7] = C.ambar; cols[3] = C.morado; cols[5] = C.morado; }
      if (k === 3) { cols[4] = C.teal; cols[5] = C.teal; cols[3] = C.morado; }
      if (k === 4) { cols[3] = C.rojo; cols[5] = C.rojo; }
      ocho(L, P.P, P.Q, u, cols);
      L.punto(P.P); L.texto(P.P, 'P', { dx: 12, dy: -14 }); L.punto(P.Q); L.texto(P.Q, 'Q', { dx: -14, dy: 14 });
      L.texto(G.add(P.P, G.mul(u, -1.1)), 'ℓ', { dy: -12 }); L.texto(G.add(P.Q, G.mul(u, -1.1)), 'm', { dy: -12 });
      var a = function (i) { var t = G.sub(P.P, P.Q), tt = Math.atan2(t[1], t[0]), b = Math.atan2(u[1], u[0]); var d = ((tt - b) * 180 / Math.PI + 360) % 360; if (d > 180) d -= 180; return (i % 2) ? d : 180 - d; };
      return H.lect([['∠1 = ∠3 = ∠5 = ∠7', H.v(a(1)) + '°'], ['∠2 = ∠4 = ∠6 = ∠8', H.v(a(2)) + '°'], ['∠4 + ∠5', '180°']]);
    }
  };

  /* ---------- 3.4.5 · Recíproco de los alternos internos ---------- */
  D['e3-4-5'] = {
    vista: [-0.6, 9.4, -0.8, 5.2],
    puntos: { P: [5.0, 3.4], Q: [3.4, 0.9], U: [8.6, 3.9] },
    valido: function (P, G) { return Math.abs(P.P[1] - P.Q[1]) > 1; },
    dibuja: function (L, P, G, k) {
      var u = G.sub(P.U, P.P); if (G.norm(u) < 0.5) u = [1, 0];
      L.recta(P.P, P.Q, { c: C.verde, w: 2 });
      L.recta(P.P, G.add(P.P, u), { c: T, w: 2.2 }); L.recta(P.Q, G.add(P.Q, u), { c: T, w: 2.2 });
      if (k >= 1 && k <= 3) L.recta(P.P, G.add(P.P, u), { c: C.teal, w: 4, dash: '10 6', op: 0.8 });
      var cols = {}; if (k >= 1) { cols[3] = C.ambar; cols[5] = C.ambar; } if (k >= 5) { cols[1] = C.morado; cols[7] = C.morado; cols[4] = C.teal; }
      ocho(L, P.P, P.Q, u, cols);
      L.punto(P.P); L.texto(P.P, 'P', { dx: 12, dy: -14 }); L.punto(P.Q); L.texto(P.Q, 'Q', { dx: -14, dy: 14 });
      L.texto(G.add(P.P, G.mul(u, -1.1)), k >= 1 && k <= 3 ? 'ℓ = ℓ′' : 'ℓ', { dy: -12, c: k >= 1 && k <= 3 ? C.teal : T }); L.texto(G.add(P.Q, G.mul(u, -1.1)), 'm', { dy: -12 });
      var t = G.sub(P.P, P.Q), d = G.angEn(G.sub(P.P, u), P.P, P.Q);
      return H.lect([['∠3', H.v(d) + '°', C.ambar], ['∠5', H.v(G.angEn(G.add(P.Q, u), P.Q, P.P)) + '°', C.ambar], ['∠4 + ∠5', '180°']]);
    }
  };

  /* ---------- 3.4.6 · Perpendicular a una de dos paralelas; transitividad ---------- */
  D['e3-4-6'] = {
    vista: [-0.6, 9.4, -0.8, 5.2],
    puntos: { U: [8.4, 1.0], T: [3.8, 2.4] },
    dibuja: function (L, P, G, k) {
      var u = G.sub(P.U, [0.4, 0.4]); if (G.norm(u) < 0.5) u = [1, 0]; u = G.mul(u, 1 / G.norm(u));
      var n = [-u[1], u[0]], O1 = [0.4, 0.4], O2 = G.add(O1, G.mul(n, 1.8)), O3 = G.add(O1, G.mul(n, 3.6));
      if (k <= 2) {
        L.recta(O1, G.add(O1, u), { c: T, w: 2.2 }); L.recta(O2, G.add(O2, u), { c: T, w: 2.2 });
        var X = H.pie(P.T, O1, G.add(O1, u)), Y = H.pie(P.T, O2, G.add(O2, u));
        L.recta(X, Y, { c: C.verde, w: 2.2 }); L.recto(Y, X, G.add(X, u), { r: 12 });
        if (k >= 2) L.recto(X, Y, G.add(Y, u), { r: 12, c: C.rojo });
        if (k === 1) L.punto(Y, { c: C.rojo, r: 5 });
        L.texto(G.add(O1, G.mul(u, 8.4)), 'ℓ', { dy: -12 }); L.texto(G.add(O2, G.mul(u, 8.4)), 'm', { dy: -12 }); L.texto(G.add(X, G.mul(n, -0.6)), 't', { dx: 12, c: C.verde });
        L.punto(X); L.punto(Y);
        return H.lect([['t ⊥ ℓ', '90°'], ['t y m', H.v(G.angEn(X, Y, G.add(Y, u))) + '°', C.rojo]]);
      }
      [O1, O2, O3].forEach(function (O, i) { L.recta(O, G.add(O, u), { c: i === 1 ? C.teal : T, w: 2.2, dash: (k === 3 && i === 2) ? '7 5' : null }); });
      L.texto(G.add(O1, G.mul(u, 8.4)), 'ℓ', { dy: -12 }); L.texto(G.add(O2, G.mul(u, 8.4)), 'n', { dy: -12, c: C.teal }); L.texto(G.add(O3, G.mul(u, 8.4)), 'm', { dy: -12 });
      if (k === 3) { var Pp = G.add(O1, G.mul(u, 4)); var m2 = H.rot(G.add(Pp, u), Pp, 0.35); L.recta(Pp, m2, { c: C.rojo, w: 2.2, dash: '7 5' }); L.punto(Pp, { c: C.rojo, r: 5 }); L.texto(Pp, 'P', { dx: 12, dy: 14, c: C.rojo }); }
      return H.lect([['ℓ ∥ n', H.EN ? 'yes' : 'sí'], ['m ∥ n', H.EN ? 'yes' : 'sí'], ['ℓ ∥ m', k >= 4 ? '<b>' + (H.EN ? 'yes' : 'sí') + '</b>' : '?']]);
    }
  };

  /* ---------- 3.5.1 · Suma de los ángulos ---------- */
  D['e3-5-1'] = {
    vista: [-1, 9, -0.8, 5.2],
    puntos: { A: [0.4, 0.4], C: [7.4, 0.4], B: [2.8, 3.8] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var d = G.sub(P.C, P.A), Dd = G.add(P.B, G.mul(d, -0.32)), E = G.add(P.B, G.mul(d, 0.32));
      if (k >= 1) L.recta(P.B, G.add(P.B, d), { c: C.gris, w: 1.6, dash: '6 5' });
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07);
      an(L, P.C, P.A, P.B, C.verde, 'α'); an(L, P.A, P.C, P.B, C.ambar, 'γ'); an(L, P.A, P.B, P.C, C.morado, 'β', 22);
      if (k >= 2) { L.punto(Dd); L.punto(E); L.texto(Dd, 'D', { dy: -16 }); L.texto(E, 'E', { dy: -16 }); }
      if (k >= 3) an(L, Dd, P.B, P.A, C.verde, 'α', 32);
      if (k >= 4) an(L, P.C, P.B, E, C.ambar, 'γ', 32);
      if (k >= 5) L.put('<circle cx="' + L.X(P.B)[0] + '" cy="' + L.X(P.B)[1] + '" r="46" fill="none" stroke="' + C.rojo + '" stroke-width="1.4" stroke-dasharray="4 4"/>');
      labs(L, P, ['A', 'B', 'C']);
      var a = G.angEn(P.B, P.A, P.C), b = G.angEn(P.A, P.B, P.C), c = G.angEn(P.A, P.C, P.B);
      return H.lect([['α', H.v(a) + '°', C.verde], ['β', H.v(b) + '°', C.morado], ['γ', H.v(c) + '°', C.ambar], ['α + β + γ', '<b>' + H.v(a + b + c) + '°</b>']]);
    }
  };

  /* ---------- 3.5.2 · Corolarios de la suma ---------- */
  D['e3-5-2'] = {
    vista: [-1, 11, -0.8, 5.4],
    puntos: { A: [0.2, 0.4], B: [4.6, 0.4], C: [1.8, 3.0] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C;
      this.ocultos = (k === 2 || k === 3) ? ['C'] : null;
      if (k === 2) { var M = G.mid(A, B), r = G.dist(A, B) / 2, d = G.sub(Cc, M); if (d[1] < 0.3) d = [d[0], 0.3]; Cc = G.add(M, G.mul(d, r / G.norm(d))); }
      if (k === 3) Cc = H.rot(B, A, Math.PI / 3);
      var X = G.add(B, G.mul(G.sub(B, A), 2 / G.dist(A, B)));
      if (k <= 1) L.seg(B, X, { c: C.gris, w: 1.6, dash: '6 5' });
      H.tri(L, A, B, Cc, C.verde, 0.08);
      an(L, B, A, Cc, C.verde, 'α'); an(L, A, Cc, B, C.morado, 'γ'); if (k !== 2) an(L, A, B, Cc, C.ambar, 'β');
      if (k <= 1) an(L, X, B, Cc, C.rojo, 'δ', 36);
      if (k === 2) { L.recto(A, Cc, B, { r: 12, c: C.rojo }); an(L, A, B, Cc, C.ambar, 'β'); }
      if (k === 3) { H.tic(L, A, B, 1); H.tic(L, B, Cc, 1); H.tic(L, A, Cc, 1); }
      var cen = H.bar([A, B, Cc]); lab(L, A, 'A', cen); lab(L, B, 'B', cen); lab(L, Cc, 'C', cen);
      if (k === 4) { // segundo triángulo con dos ángulos iguales
        var c0 = cen, f = function (Xx) { return G.add(H.rot(G.sub(Xx, c0), [0, 0], 0.4), [7.4, 2.6]); };
        var A2 = f(A), B2 = f(B), C2 = f(Cc); H.tri(L, A2, B2, C2, C.teal, 0.1);
        an(L, B2, A2, C2, C.verde, '', 20); an(L, A2, B2, C2, C.ambar, '', 20); an(L, A2, C2, B2, C.rojo, '', 20); an(L, A, Cc, B, C.rojo, '', 34);
        var c2 = H.bar([A2, B2, C2]); lab(L, A2, 'D', c2); lab(L, B2, 'E', c2); lab(L, C2, 'F', c2);
      }
      var a = G.angEn(B, A, Cc), b = G.angEn(A, B, Cc), c = G.angEn(A, Cc, B);
      if (k <= 1) return H.lect([['δ', H.v(180 - b) + '°', C.rojo], ['α + γ', H.v(a + c) + '°']]);
      if (k === 2) return H.lect([['∠C', '90°'], ['α + β', H.v(a + b) + '°']]);
      if (k === 3) return H.lect([['α = β = γ', H.v(a) + '°']]);
      return H.lect([['∠F = 180° − ∠D − ∠E', H.v(180 - a - b) + '° = ∠C']]);
    }
  };

  /* ---------- 3.6.1 · Al mayor lado se opone el mayor ángulo ---------- */
  D['e3-6-1'] = {
    vista: [-1, 9.4, -0.8, 5],
    puntos: { A: [0.4, 0.4], B: [7.6, 0.4], C: [1.8, 3.4] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && G.dist(P.A, P.B) > G.dist(P.A, P.C) + 0.3; },
    dibuja: function (L, P, G, k) {
      var Dd = H.sobreRayo(P.A, P.B, G.dist(P.A, P.C));
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07);
      H.res(L, P.A, P.B, C.teal, { w: 3.4 });
      an(L, P.A, P.B, P.C, C.ambar, 'β');
      an(L, P.A, P.C, P.B, k >= 5 ? C.rojo : C.morado, 'γ', 40);
      if (k >= 1) { L.seg(P.C, Dd, { c: C.verde, w: 2.4 }); H.tic(L, P.A, P.C, 1); H.tic(L, P.A, Dd, 1); L.punto(Dd, { r: 5 }); L.texto(Dd, 'D', { dy: 18 }); }
      if (k >= 2) { an(L, P.A, Dd, P.C, C.teal, '', 22); an(L, Dd, P.C, P.A, C.teal, '', 22); }
      if (k === 4) { H.sombra(L, [Dd, P.B, P.C], C.ambar, 0.18); an(L, P.A, Dd, P.C, C.rojo, '', 30); }
      labs(L, P, ['A', 'B', 'C']);
      return H.lect([['AB', H.v(G.dist(P.A, P.B), 2), C.teal], ['AC', H.v(G.dist(P.A, P.C), 2)], ['∠C', H.v(G.angEn(P.A, P.C, P.B)) + '°', C.morado], ['∠ADC', H.v(G.angEn(P.A, Dd, P.C)) + '°', C.teal], ['∠B', H.v(G.angEn(P.A, P.B, P.C)) + '°', C.ambar]]);
    }
  };

  /* ---------- 3.6.2 · Al mayor ángulo se opone el mayor lado ---------- */
  D['e3-6-2'] = {
    vista: [-1, 9.4, -0.8, 5],
    puntos: { A: [0.4, 0.4], B: [7.6, 0.4], C: [2.2, 3.4] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && G.angEn(P.A, P.C, P.B) > G.angEn(P.A, P.B, P.C) + 3; },
    dibuja: function (L, P, G, k) {
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07);
      an(L, P.A, P.B, P.C, C.ambar, 'β'); an(L, P.A, P.C, P.B, C.morado, 'γ', 32);
      if (k >= 4) H.res(L, P.A, P.B, C.rojo, { w: 4 }); else H.res(L, P.A, P.B, C.teal, { w: 3 });
      H.res(L, P.A, P.C, C.teal, { w: 3, op: 0.5 });
      labs(L, P, ['A', 'B', 'C']);
      var ab = G.dist(P.A, P.B), ac = G.dist(P.A, P.C);
      return H.lect([['∠C', H.v(G.angEn(P.A, P.C, P.B)) + '°', C.morado], ['∠B', H.v(G.angEn(P.A, P.B, P.C)) + '°', C.ambar], ['AB', H.v(ab, 2)], ['AC', H.v(ac, 2)], ['AB − AC', H.v(ab - ac, 2) + ' > 0']]);
    }
  };

  /* ---------- 3.6.3 · Desigualdad triangular ---------- */
  D['e3-6-3'] = {
    vista: [-1, 10, -0.8, 5.6],
    puntos: { A: [0.2, 0.4], B: [4.2, 0.4], C: [2.6, 3.0] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.B[0] > P.A[0] + 0.8; },
    ajusta: function (k, p, P) { if (k === 'A' || k === 'B') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var Dd = G.add(P.B, G.mul(G.sub(P.B, P.A), G.dist(P.B, P.C) / G.dist(P.A, P.B)));
      if (k >= 1) { L.seg(P.B, Dd, { c: C.teal, w: 2.6 }); L.seg(P.C, Dd, { c: C.teal, w: 2.2 }); H.tic(L, P.B, P.C, 1, C.teal); H.tic(L, P.B, Dd, 1, C.teal); L.punto(Dd, { c: C.teal, r: 5 }); L.texto(Dd, 'D', { dy: 18, c: C.teal }); }
      H.tri(L, P.A, P.B, P.C, C.verde, 0.08);
      if (k >= 2) H.res(L, P.A, Dd, C.ambar, { w: 3, op: 0.5 });
      if (k >= 3) { an(L, P.B, Dd, P.C, C.morado, '', 24); an(L, P.B, P.C, Dd, C.morado, '', 24); }
      if (k >= 4) an(L, P.A, P.C, Dd, C.rojo, '', 36);
      if (k >= 5) H.res(L, P.A, P.C, C.rojo, { w: 4 });
      labs(L, P, ['A', 'B', 'C']);
      var ab = G.dist(P.A, P.B), bc = G.dist(P.B, P.C), ac = G.dist(P.A, P.C);
      return H.lect([['AB + BC', H.v(ab + bc, 2), C.ambar], ['AC', H.v(ac, 2), C.rojo], [H.EN ? 'difference' : 'diferencia', H.v(ab + bc - ac, 2) + ' > 0']]);
    }
  };

  /* ---------- 3.6.4 · |AB − BC| < AC < AB + BC ---------- */
  D['e3-6-4'] = {
    vista: [-0.5, 10, -1.8, 5],
    puntos: { A: [0.4, 0.9], C: [6.0, 0.9], B: [2.6, 3.8] },
    ajusta: function (k, p) { return [p[0], Math.max(0.7, p[1])]; },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      H.tri(L, P.A, P.B, P.C, C.verde, 0.08);
      var ab = G.dist(P.A, P.B), bc = G.dist(P.B, P.C), ac = G.dist(P.A, P.C);
      L.seg(P.A, P.B, { c: C.teal, w: 3.4 }); L.seg(P.B, P.C, { c: C.ambar, w: 3.4 }); L.seg(P.A, P.C, { c: C.morado, w: 3.4 });
      labs(L, P, ['A', 'B', 'C']);
      // barras: |AB − BC|, AC, AB + BC
      var y = -0.6, x0 = 0.2, s = 0.62;
      y = -0.2;
      L.seg([x0, y], [x0 + Math.abs(ab - bc) * s, y], { c: k >= 2 ? C.rojo : '#d9a5a5', w: 7 });
      L.seg([x0, y - 0.55], [x0 + ac * s, y - 0.55], { c: C.morado, w: 7 });
      L.seg([x0, y - 1.1], [x0 + ab * s, y - 1.1], { c: C.teal, w: 7 }); L.seg([x0 + ab * s, y - 1.1], [x0 + (ab + bc) * s, y - 1.1], { c: C.ambar, w: 7 });
      L.texto([x0 + Math.abs(ab - bc) * s, y], '|AB − BC|', { dx: 8, size: 12, c: C.rojo, it: false, anchor: 'start' });
      L.texto([x0 + ac * s, y - 0.55], 'AC', { dx: 8, size: 12, c: C.morado, it: false, anchor: 'start' });
      L.texto([x0 + (ab + bc) * s, y - 1.1], 'AB + BC', { dx: 8, size: 12, c: T, it: false, anchor: 'start' });
      return H.lect([['|AB − BC|', H.v(Math.abs(ab - bc), 2), C.rojo], ['AC', H.v(ac, 2), C.morado], ['AB + BC', H.v(ab + bc, 2)]]);
    }
  };

  /* ---------- 3.6.5 · Bisagra ---------- */
  D['e3-6-5'] = {
    vista: [-1, 12.4, -0.8, 5.2],
    puntos: { A: [0.4, 0.4], B: [4.6, 0.4], C: [-0.4, 3.2], K: [2.4, 2.4] },
    valido: function (P, G) { if (P.B[0] > 5.4 || P.A[0] < -0.6 || P.B[0] < P.A[0] + 1.5) return false; return G.angEn(P.B, P.A, P.K) + 2 < G.angEn(P.B, P.A, P.C) && G.angEn(P.B, P.A, P.C) < 170 && G.angEn(P.B, P.A, P.K) > 8 && P.C[1] > 0.6 && P.K[1] > 0.6; },
    ajusta: function (k, p, P, G) {
      if (k === 'C') return H.sobreRayo(P.A, p, G.dist(P.A, P.C));
      if (k === 'K') return H.sobreRayo(P.A, p, G.dist(P.A, P.C));
      if (k === 'A' || k === 'B') return [p[0], 0.4];
      return p;
    },
    dibuja: function (L, P, G, k) {
      P.K = H.sobreRayo(P.A, P.K, G.dist(P.A, P.C));
      var u1 = G.mul(G.sub(P.K, P.A), 1 / G.dist(P.A, P.K)), u2 = G.mul(G.sub(P.C, P.A), 1 / G.dist(P.A, P.C));
      var M = H.corte(P.A, G.add(P.A, G.add(u1, u2)), P.B, P.C);
      // DEF a la derecha (copia de ABK)
      var off = [6.6, 0];
      var Dd = G.add(P.A, off), E = G.add(P.B, off), F = G.add(P.K, off);
      H.tri(L, Dd, E, F, C.teal, 0.08); H.tic(L, Dd, F, 1); an(L, E, Dd, F, C.teal, '', 22);
      var cdef = H.bar([Dd, E, F]); lab(L, Dd, 'D', cdef); lab(L, E, 'E', cdef); lab(L, F, 'F', cdef);
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07); H.tic(L, P.A, P.C, 1);
      an(L, P.B, P.A, P.C, C.verde, '', 36);
      if (k >= 1) { L.seg(P.A, P.K, { c: C.teal, w: 2.4 }); L.seg(P.B, P.K, { c: C.teal, w: 2.4 }); H.tic(L, P.A, P.K, 1, C.teal); an(L, P.B, P.A, P.K, C.teal, '', 24); }
      if (k === 2) { H.sombra(L, [P.A, P.B, P.K], C.teal, 0.2); H.sombra(L, [Dd, E, F], C.teal, 0.2); H.res(L, P.B, P.K, C.rojo, { w: 4 }); H.res(L, E, F, C.rojo, { w: 4 }); }
      if (k >= 4 && M) { L.seg(P.A, M, { c: C.gris, w: 1.6, dash: '6 4' }); L.seg(P.K, M, { c: C.ambar, w: 2.4 }); L.punto(M, { r: 4.5 }); L.texto(M, 'M', { dx: 12, dy: -12 }); an(L, P.K, P.A, M, C.ambar, '', 50); an(L, M, P.A, P.C, C.ambar, '', 56); }
      if (k === 5 && M) { H.res(L, P.K, M, C.rojo, { w: 4 }); H.res(L, M, P.C, C.rojo, { w: 4 }); }
      if (k >= 6 && M) { H.sombra(L, [P.B, P.K, M], C.rojo, 0.16); }
      labs(L, P, ['A', 'B', 'C']); if (k >= 1) L.texto(P.K, 'K', { dx: 14, dy: -8, c: C.teal });
      return H.lect([['∠A', H.v(G.angEn(P.B, P.A, P.C)) + '°', C.verde], ['∠D', H.v(G.angEn(P.B, P.A, P.K)) + '°', C.teal], ['BC', H.v(G.dist(P.B, P.C), 2)], ['EF = BK', H.v(G.dist(P.B, P.K), 2)]]);
    }
  };

  /* ---------- 3.6.6 · Recíproco de la bisagra ---------- */
  D['e3-6-6'] = {
    vista: [-1, 12.4, -0.8, 5.2],
    puntos: { A: [0.4, 0.4], B: [4.6, 0.4], C: [-0.4, 3.2], K: [2.4, 2.4] },
    valido: D['e3-6-5'].valido, ajusta: D['e3-6-5'].ajusta,
    dibuja: function (L, P, G, k) {
      P.K = H.sobreRayo(P.A, P.K, G.dist(P.A, P.C));
      var off = [6.6, 0], Dd = G.add(P.A, off), E = G.add(P.B, off), F = G.add(P.K, off);
      H.tri(L, Dd, E, F, C.teal, 0.08); H.tic(L, Dd, F, 1); H.tic(L, Dd, E, 2); an(L, E, Dd, F, C.teal, '∠D', 24);
      var cdef = H.bar([Dd, E, F]); lab(L, Dd, 'D', cdef); lab(L, E, 'E', cdef); lab(L, F, 'F', cdef);
      H.tri(L, P.A, P.B, P.C, C.verde, 0.07); H.tic(L, P.A, P.C, 1); H.tic(L, P.A, P.B, 2);
      an(L, P.B, P.A, P.C, k >= 4 ? C.rojo : C.verde, '∠A', 30);
      H.res(L, P.B, P.C, C.ambar, { w: 3.4 }); H.res(L, E, F, C.ambar, { w: 3.4, op: 0.5 });
      labs(L, P, ['A', 'B', 'C']);
      return H.lect([['BC', H.v(G.dist(P.B, P.C), 2), C.ambar], ['EF', H.v(G.dist(E, F), 2)], ['∠A', H.v(G.angEn(P.B, P.A, P.C)) + '°'], ['∠D', H.v(G.angEn(E, Dd, F)) + '°']]);
    }
  };

  /* ---------- 3.7.1 · Oblicuas ---------- */
  D['e3-7-1'] = {
    vista: [-1, 10, -0.8, 5],
    puntos: { P: [4.0, 3.8], Q: [8.0, 0.4], R: [5.6, 0.4] },
    valido: function (P) { return P.P[1] > 1 && Math.abs(P.Q[0] - P.P[0]) > 0.3 && Math.abs(P.R[0] - P.P[0]) > 0.3; },
    ajusta: function (k, p) { if (k === 'Q' || k === 'R') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var Hh = [P.P[0], 0.4];
      L.recta([0, 0.4], [1, 0.4], { c: T, w: 2 }); L.texto([9.6, 0.4], 'ℓ', { dy: -12 });
      L.seg(P.P, Hh, { c: C.verde, w: 2.6 }); L.recto(P.P, Hh, P.Q, { r: 12 });
      L.seg(P.P, P.Q, { c: k === 2 || k === 5 ? C.rojo : T, w: 2.4 });
      if (k >= 3) L.seg(P.P, P.R, { c: C.teal, w: 2.4 });
      if (k <= 2) H.sombra(L, [P.P, Hh, P.Q], C.verde, 0.12);
      if (k === 3) { var R2 = [2 * Hh[0] - P.Q[0], 0.4]; L.seg(P.P, R2, { c: C.ambar, w: 2.2, dash: '6 4' }); H.tic(L, Hh, P.Q, 1); H.tic(L, Hh, R2, 1); L.punto(R2, { c: C.ambar }); L.texto(R2, 'R′', { dy: 18, c: C.ambar }); }
      if (k >= 4) { var sameSide = (P.Q[0] - Hh[0]) * (P.R[0] - Hh[0]) > 0; if (sameSide) an(L, Hh, P.R, P.P, C.morado, '', 22), an(L, P.Q, P.R, P.P, C.rojo, '', 30); }
      L.punto(Hh); L.texto(Hh, 'H', { dy: 18 }); L.texto(P.P, 'P', { dy: -18 }); L.texto(P.Q, 'Q', { dy: 18 }); if (k >= 3) L.texto(P.R, 'R', { dy: 18, c: C.teal });
      var x = [['PH', H.v(G.dist(P.P, Hh), 2), C.verde], ['PQ', H.v(G.dist(P.P, P.Q), 2)], ['HQ', H.v(Math.abs(P.Q[0] - Hh[0]), 2)]];
      if (k >= 3) x.push(['PR', H.v(G.dist(P.P, P.R), 2), C.teal], ['HR', H.v(Math.abs(P.R[0] - Hh[0]), 2), C.teal]);
      return H.lect(x);
    }
  };

  /* ---------- 3.7.3 · Distancia entre paralelas ---------- */
  D['e3-7-3'] = {
    vista: [-0.6, 9.6, -0.6, 5],
    puntos: { P: [2.0, 3.6], Q: [7.0, 3.6] },
    valido: function (P) { return Math.abs(P.P[0] - P.Q[0]) > 1; },
    ajusta: function (k, p, P) { var y = Math.max(1.6, Math.min(4.6, p[1])); return [p[0], y]; },
    dibuja: function (L, P, G, k) {
      P.Q[1] = P.P[1];
      var y0 = 0.6, Hh = [P.P[0], y0], K = [P.Q[0], y0];
      L.recta(P.P, P.Q, { c: T, w: 2.2 }); L.recta(Hh, K, { c: T, w: 2.2 });
      L.texto([9.3, P.P[1]], 'ℓ', { dy: -12 }); L.texto([9.3, y0], 'm', { dy: -12 });
      L.seg(P.P, Hh, { c: C.verde, w: 2.6 }); L.seg(P.Q, K, { c: C.verde, w: 2.6 });
      L.recto(P.P, Hh, K, { r: 11 }); L.recto(P.Q, K, Hh, { r: 11 });
      if (k >= 1) { L.recto(Hh, P.P, P.Q, { r: 11, c: C.teal }); L.recto(K, P.Q, P.P, { r: 11, c: C.teal }); }
      if (k >= 2) L.seg(P.P, K, { c: C.morado, w: 2.4 });
      if (k >= 3) { an(L, Hh, K, P.P, C.ambar, '', 30); an(L, K, P.P, P.Q, C.ambar, '', 30); }
      if (k >= 5) { H.sombra(L, [P.P, Hh, K], C.teal, 0.18); H.sombra(L, [K, P.Q, P.P], C.ambar, 0.18); }
      if (k >= 6) { H.res(L, P.P, Hh, C.rojo, { w: 4 }); H.res(L, P.Q, K, C.rojo, { w: 4 }); }
      L.texto(P.P, 'P', { dy: -16 }); L.texto(P.Q, 'Q', { dy: -16 }); L.punto(Hh); L.punto(K); L.texto(Hh, 'H', { dy: 18 }); L.texto(K, 'K', { dy: 18 });
      return H.lect([['PH', H.v(P.P[1] - y0, 2)], ['QK', H.v(P.Q[1] - y0, 2)]]);
    }
  };

  /* ---------- 3.8.1 · Mediatriz ---------- */
  D['e3-8-1'] = {
    vista: [-1, 9, -0.8, 5.2],
    puntos: { A: [1.2, 0.8], B: [6.8, 0.8], P: [4.6, 4.0] },
    valido: function (P, G) { return G.dist(P.A, P.B) > 1.2; },
    dibuja: function (L, P, G, k) {
      var M = G.mid(P.A, P.B), d = G.sub(P.B, P.A), n = [-d[1], d[0]];
      var Pp = P.P;
      if (k >= 1) { var t = G.dot(G.sub(P.P, M), n) / G.dot(n, n); if (Math.abs(t) < 0.15) t = t < 0 ? -0.15 : 0.15; P.P = Pp = G.add(M, G.mul(n, t)); }
      L.recta(M, G.add(M, n), { c: C.verde, w: 2, dash: '7 5' });
      L.seg(P.A, P.B, { c: T, w: 2.4 }); H.tic(L, P.A, M, 2); H.tic(L, M, P.B, 2); L.recto(P.B, M, G.add(M, n), { r: 11 });
      var igual = Math.abs(G.dist(Pp, P.A) - G.dist(Pp, P.B)) < 0.05;
      if (k >= 1) { H.sombra(L, [Pp, M, P.A], C.teal, k >= 3 ? 0.08 : 0.2); H.sombra(L, [Pp, M, P.B], C.ambar, k >= 3 ? 0.08 : 0.2); L.seg(Pp, M, { c: C.morado, w: 2.2 }); }
      L.seg(Pp, P.A, { c: igual ? C.rojo : C.ambar, w: 2.6 }); L.seg(Pp, P.B, { c: igual ? C.rojo : C.ambar, w: 2.6 });
      if (igual) { H.tic(L, Pp, P.A, 1, C.rojo); H.tic(L, Pp, P.B, 1, C.rojo); }
      if (k >= 4) { an(L, P.A, Pp, M, C.morado, '', 26); an(L, M, Pp, P.B, C.morado, '', 32); }
      L.punto(M); L.texto(M, 'M', { dx: 14, dy: 14 }); L.punto(P.A); L.texto(P.A, 'A', { dx: -14 }); L.punto(P.B); L.texto(P.B, 'B', { dx: 14 });
      L.texto(Pp, 'P', { dx: 14, dy: -12 });
      return H.lect([['PA', H.v(G.dist(Pp, P.A), 2)], ['PB', H.v(G.dist(Pp, P.B), 2)], [H.EN ? 'P on the bisector?' : '¿P en la mediatriz?', igual ? '<b style="color:' + C.rojo + '">' + (H.EN ? 'yes' : 'sí') + '</b>' : 'no']]) +
        (k >= 1 ? '<span class="nota">' + (H.EN ? 'In the proof steps P moves along the perpendicular bisector.' : 'En los pasos de la prueba, P se mueve sobre la mediatriz.') + '</span>' : '');
    }
  };

  /* ---------- 3.8.2 · Bisectriz ---------- */
  D['e3-8-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [8.6, 0.4], Cc: [4.2, 5.0], P: [5.4, 2.2] },
    valido: function (P, G) { var a = G.angEn(P.A, [0.4, 0.4], P.Cc); return a > 15 && a < 160; },
    dibuja: function (L, P, G, k) {
      var B = [0.4, 0.4], u = G.mul(G.sub(P.A, B), 1 / G.dist(P.A, B)), w = G.mul(G.sub(P.Cc, B), 1 / G.dist(P.Cc, B));
      var bis = G.add(u, w), Pp = P.P;
      if (k >= 2) { var tb = Math.max(0.25, G.dot(G.sub(P.P, B), bis) / G.dot(bis, bis)); P.P = Pp = G.add(B, G.mul(bis, tb)); }
      var E = H.pie(Pp, B, P.A), F = H.pie(Pp, B, P.Cc);
      L.flecha(B, P.A, { c: T, w: 2.2 }); L.flecha(B, P.Cc, { c: T, w: 2.2 });
      L.recta(B, G.add(B, bis), { c: C.verde, w: 1.8, dash: '7 5' });
      if (k >= 1) { L.seg(Pp, E, { c: C.ambar, w: 2.4 }); L.seg(Pp, F, { c: C.ambar, w: 2.4 }); L.recto(Pp, E, P.A, { r: 10 }); L.recto(Pp, F, P.Cc, { r: 10 }); L.punto(E); L.punto(F); L.texto(E, 'E', { dy: 18 }); L.texto(F, 'F', { dx: -14, dy: -6 }); }
      if (k >= 2) { L.seg(B, Pp, { c: C.morado, w: 2.2 }); H.sombra(L, [B, E, Pp], C.teal, 0.18); H.sombra(L, [B, F, Pp], C.ambar, 0.18); }
      var igual = Math.abs(G.dist(Pp, E) - G.dist(Pp, F)) < 0.05;
      if (igual && k >= 1) { H.tic(L, Pp, E, 1, C.rojo); H.tic(L, Pp, F, 1, C.rojo); }
      if (k === 2 || k === 3 || k === 6) { an(L, P.A, B, Pp, C.rojo, '', 40); an(L, Pp, B, P.Cc, C.rojo, '', 46); }
      L.punto(B); L.texto(B, 'B', { dx: -12, dy: 12 }); L.texto(P.A, 'A', { dy: 18 }); L.texto(P.Cc, 'C', { dx: -14 });
      L.texto(Pp, 'P', { dx: 14, dy: -10 });
      return H.lect([['PE = d(P, BA)', H.v(G.dist(Pp, E), 2)], ['PF = d(P, BC)', H.v(G.dist(Pp, F), 2)], ['∠PBE', H.v(G.angEn(P.A, B, Pp)) + '°'], ['∠PBF', H.v(G.angEn(Pp, B, P.Cc)) + '°']]) +
        (k >= 2 ? '<span class="nota">' + (H.EN ? 'In these steps P moves along the bisector.' : 'En estos pasos, P se mueve sobre la bisectriz.') + '</span>' : '');
    }
  };
})();
