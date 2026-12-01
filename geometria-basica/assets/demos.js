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

/* Demostraciones interactivas · Capítulo 4 (polígonos y cuadriláteros) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 24 }); }
  function nom(L, X, t, cen, c) { H.nom(L, X, t, cen, c); }
  function regular(n, O, r, rot) { var ps = []; for (var i = 0; i < n; i++) { var a = rot + 2 * Math.PI * i / n; ps.push([O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]); } return ps; }
  function sub(i) { return '<tspan font-size="11" dy="4">' + i + '</tspan>'; }
  function etqP(L, X, i, cen, c) { // P con subíndice
    var a = L.X(X), b = L.X(cen), d = [a[0] - b[0], a[1] - b[1]], n = Math.hypot(d[0], d[1]) || 1;
    L.texto([a[0] + d[0] / n * 20, a[1] + d[1] / n * 20], 'P' + sub(i), { px: true, c: c });
  }
  var nSlider = function (min, max, val) { return [{ nombre: 'n', etiqueta: H.EN ? 'sides n' : 'lados n', min: min, max: max, valor: val }]; };
  var colsT = ['#006633', '#c47800', '#664896', '#006e78', '#1955a0', '#b22222', '#7a7a7a', '#006633', '#c47800', '#664896'];

  /* ---------- 4.1.4 · Número de diagonales ---------- */
  D['e4-1-4'] = {
    vista: [-4.6, 4.6, -2.9, 2.9], H: 360,
    puntos: {},
    deslizadores: nSlider(4, 12, 7),
    dibuja: function (L, P, G, k) {
      var n = P._n || 7, ps = regular(n, [0, 0], 2.3, Math.PI / 2), O = [0, 0];
      L.poli(ps, { f: C.verde, fo: 0.06, c: T, w: 2 });
      if (k >= 3) for (var i = 0; i < n; i++) for (var j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; L.seg(ps[i], ps[j], { c: C.teal, w: 1.3, op: 0.7 }); }
      if (k === 1 || k === 2) for (var j2 = 2; j2 < n - 1; j2++) L.seg(ps[0], ps[j2], { c: C.ambar, w: 2.4 });
      if (k === 2) { L.seg(ps[2], ps[0], { c: C.rojo, w: 3.6 }); for (var j3 = 4; j3 <= n; j3++) L.seg(ps[2], ps[j3 % n], { c: C.morado, w: 1.6, dash: '5 4' }); }
      if (k >= 1 && k <= 2) { L.punto(ps[0], { c: C.ambar, r: 6 }); L.punto(ps[1], { c: C.gris, r: 5 }); L.punto(ps[n - 1], { c: C.gris, r: 5 }); }
      ps.forEach(function (p, i) { L.punto(p, { r: 3.5 }); etqP(L, p, i + 1, O); });
      var x = [['n', n], [H.EN ? 'from each vertex' : 'desde cada vértice', n - 3, C.ambar]];
      if (k >= 2) x.push(['n(n − 3)', n * (n - 3)]);
      x.push([H.EN ? 'diagonals' : 'diagonales', k >= 3 ? '<b>' + n * (n - 3) / 2 + '</b>' : '?', C.teal]);
      return H.lect(x);
    }
  };

  /* polígono convexo: vértices en una circunferencia con ángulos desiguales */
  function convexo(n, f) {
    var as = [], s = 0; for (var i = 0; i < n; i++) { var w = 1 + f * Math.sin(2.3 * i + 0.7) * 0.6; as.push(w); s += w; }
    var ps = [], a = Math.PI / 2; for (i = 0; i < n; i++) { ps.push([2.3 * Math.cos(a), 2.3 * Math.sin(a)]); a += 2 * Math.PI * as[i] / s; }
    return ps;
  }

  /* ---------- 4.1.5 · Suma de los ángulos de un polígono convexo ---------- */
  D['e4-1-5'] = {
    vista: [-4.6, 4.6, -2.9, 2.9], H: 360,
    puntos: {},
    deslizadores: [{ nombre: 'n', etiqueta: H.EN ? 'sides n' : 'lados n', min: 3, max: 9, valor: 6 }, { nombre: 'f', etiqueta: H.EN ? 'shape' : 'forma', min: 0, max: 10, valor: 6 }],
    dibuja: function (L, P, G, k) {
      var n = P._n || 6, ps = convexo(n, (P._f === undefined ? 6 : P._f) / 10), O = H.bar(ps);
      if (k >= 1 && k <= 3) for (var i = 1; i < n - 1; i++) L.poli([ps[0], ps[i], ps[i + 1]], { f: colsT[i - 1], fo: 0.18 });
      L.poli(ps, { f: 'none', c: T, w: 2.2 });
      if (k >= 1 && k <= 3) for (var j = 2; j < n - 1; j++) L.seg(ps[0], ps[j], { c: C.ambar, w: 1.8 });
      if (k === 2) for (i = 1; i < n - 1; i++) { an(L, ps[i], ps[0], ps[i + 1], colsT[i - 1], '', 22 + 4 * i); an(L, ps[0], ps[i], ps[i + 1], colsT[i - 1], '', 18); an(L, ps[i], ps[i + 1], ps[0], colsT[i - 1], '', 18); }
      var sInt = 0;
      for (i = 0; i < n; i++) sInt += G.angEn(ps[(i + n - 1) % n], ps[i], ps[(i + 1) % n]);
      if (k >= 4) for (i = 0; i < n; i++) {
        var p = ps[i], q = ps[(i + 1) % n], r = ps[(i + n - 1) % n], X = G.add(p, G.mul(G.sub(p, r), 0.45));
        L.seg(p, X, { c: C.gris, w: 1.4, dash: '5 4' }); an(L, X, p, q, C.rojo, '', 16);
      }
      ps.forEach(function (p, i) { L.punto(p, { r: 3.5 }); etqP(L, p, i + 1, O); });
      var x = [['n', n]];
      if (k >= 1) x.push([H.EN ? 'triangles' : 'triángulos', n - 2, C.ambar]);
      x.push([H.EN ? 'sum of interior angles' : 'suma de interiores', H.v(sInt) + '°']);
      if (k >= 3) x.push(['(n − 2)·180°', (n - 2) * 180 + '°']);
      if (k >= 4) x.push([H.EN ? 'sum of exterior angles' : 'suma de exteriores', H.v(180 * n - sInt) + '°', C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 4.1.6 · Ángulos del polígono regular ---------- */
  D['e4-1-6'] = {
    vista: [-4.4, 4.4, -2.7, 2.7], H: 360,
    puntos: {},
    deslizadores: nSlider(3, 12, 8),
    dibuja: function (L, P, G, k) {
      var n = P._n || 8, ps = regular(n, [0, 0], 2.3, -Math.PI / 2 - Math.PI / n);
      L.poli(ps, { f: C.verde, fo: 0.08, c: T, w: 2.2 });
      var p = ps[0], q = ps[1], r = ps[n - 1], X = G.add(p, G.mul(G.sub(p, r), 0.6));
      if (k <= 1 || k === 0) an(L, r, p, q, C.ambar, '', 26);
      if (k >= 2) { L.seg(p, X, { c: C.gris, w: 1.4, dash: '5 4' }); an(L, X, p, q, C.rojo, '', 28); }
      if (k >= 1) for (var i = 1; i < n; i++) an(L, ps[i - 1], ps[i], ps[(i + 1) % n], C.ambar, '', 16);
      ps.forEach(function (z) { L.punto(z, { r: 3 }); });
      return H.lect([['n', n], [H.EN ? 'interior angle' : 'ángulo interior', H.v((n - 2) * 180 / n) + '°', C.ambar], [H.EN ? 'exterior angle' : 'ángulo exterior', H.v(360 / n) + '°', C.rojo]]);
    }
  };

  /* ---------- paralelogramo: A, B, D arrastrables y C = B + D − A ---------- */
  var vistaQ = [-0.8, 9.4, -0.6, 5.2];
  function pgram(P, G) { return G.sub(G.add(P.B, P.D), P.A); }
  function cuad(L, A, B, Cc, Dd, fo) { L.poli([A, B, Cc, Dd], { f: C.verde, fo: fo === undefined ? 0.07 : fo, c: T, w: 2.2 }); }
  function letras(L, ps, ns) { var cen = H.bar(ps); ps.forEach(function (p, i) { nom(L, p, ns[i], cen); }); }
  var valQ = function (P, G) { var Cc = pgram(P, G); return Math.abs(G.cross(G.sub(P.B, P.A), G.sub(P.D, P.A))) > 2 && Cc[0] < 9.2 && Cc[1] < 5 && Cc[0] > -0.6; };

  /* ---------- 4.2.2 · Propiedades del paralelogramo ---------- */
  D['e4-2-2'] = {
    vista: vistaQ,
    puntos: { A: [0.4, 0.4], B: [5.4, 0.4], D: [2.0, 3.8] },
    valido: valQ,
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Dd = P.D, Cc = pgram(P, G), O = G.mid(A, Cc);
      cuad(L, A, B, Cc, Dd, 0.06);
      if (k >= 1 && k <= 3) L.seg(A, Cc, { c: C.teal, w: 2.2 });
      if (k === 3) { H.sombra(L, [A, B, Cc], C.teal, 0.2); H.sombra(L, [Cc, Dd, A], C.ambar, 0.2); }
      if (k >= 1 && k <= 3) { an(L, B, A, Cc, C.ambar, '', 30); an(L, Dd, Cc, A, C.ambar, '', 30); }
      if (k >= 2 && k <= 3) { an(L, Dd, A, Cc, C.morado, '', 40); an(L, B, Cc, A, C.morado, '', 40); }
      if (k >= 4) { H.tic(L, A, B, 1, C.rojo); H.tic(L, Dd, Cc, 1, C.rojo); H.tic(L, B, Cc, 2, C.rojo); H.tic(L, A, Dd, 2, C.rojo); an(L, A, B, Cc, C.verde, '', 20); an(L, Cc, Dd, A, C.verde, '', 20); }
      if (k >= 5) { an(L, B, A, Dd, C.teal, '', 20); an(L, Dd, Cc, B, C.teal, '', 20); }
      if (k >= 6) { L.seg(A, Cc, { c: C.gris, w: 1.6 }); L.seg(B, Dd, { c: C.gris, w: 1.6 }); H.sombra(L, [A, O, B], C.teal, 0.2); H.sombra(L, [Cc, O, Dd], C.ambar, 0.2); L.punto(O, { r: 4.5 }); L.texto(O, 'O', { dy: -14 }); }
      if (k >= 7) { H.tic(L, A, O, 3, C.rojo); H.tic(L, O, Cc, 3, C.rojo); H.tic(L, B, O, 4, C.rojo); H.tic(L, O, Dd, 4, C.rojo); }
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']);
      return H.lect([['AB', H.v(G.dist(A, B), 2)], ['CD', H.v(G.dist(Cc, Dd), 2)], ['∠A + ∠B', H.v(G.angEn(B, A, Dd) + G.angEn(A, B, Cc)) + '°'], ['AO', H.v(G.dist(A, O), 2)], ['OC', H.v(G.dist(O, Cc), 2)]]);
    }
  };

  /* ---------- 4.2.3 · Criterios para ser paralelogramo ---------- */
  D['e4-2-3'] = {
    vista: vistaQ,
    puntos: { A: [0.6, 0.6], B: [5.6, 0.8], O: [4.0, 2.4] },
    valido: function (P, G) { var Cc = G.sub(G.mul(P.O, 2), P.A), Dd = G.sub(G.mul(P.O, 2), P.B); return Math.abs(G.cross(G.sub(P.B, P.A), G.sub(P.O, P.A))) > 1 && [Cc, Dd].every(function (X) { return X[0] > -0.6 && X[0] < 9.2 && X[1] > -0.4 && X[1] < 5; }); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = G.sub(G.mul(P.O, 2), A), Dd = G.sub(G.mul(P.O, 2), B), O = P.O;
      cuad(L, A, B, Cc, Dd, 0.06);
      if (k === 1) { H.tic(L, A, B, 1, C.ambar); H.tic(L, Cc, Dd, 1, C.ambar); H.tic(L, B, Cc, 2, C.morado); H.tic(L, Dd, A, 2, C.morado); L.seg(A, Cc, { c: C.teal, w: 2 }); an(L, B, A, Cc, C.rojo, '', 30); an(L, Dd, Cc, A, C.rojo, '', 30); }
      if (k === 2) { H.res(L, A, B, C.ambar, { w: 4 }); H.res(L, Dd, Cc, C.ambar, { w: 4 }); L.seg(A, Cc, { c: C.teal, w: 2 }); an(L, B, A, Cc, C.teal, '', 30); an(L, Dd, Cc, A, C.teal, '', 30); an(L, Dd, A, Cc, C.rojo, '', 42); an(L, B, Cc, A, C.rojo, '', 42); }
      if (k === 3) { an(L, B, A, Dd, C.ambar, 'x'); an(L, Dd, Cc, B, C.ambar, 'x'); an(L, A, B, Cc, C.morado, 'y'); an(L, Cc, Dd, A, C.morado, 'y'); }
      if (k >= 4) { L.seg(A, Cc, { c: C.teal, w: 2 }); L.seg(B, Dd, { c: C.teal, w: 2 }); H.tic(L, A, O, 1); H.tic(L, O, Cc, 1); H.tic(L, B, O, 2); H.tic(L, O, Dd, 2); H.sombra(L, [A, O, B], C.teal, 0.2); H.sombra(L, [Cc, O, Dd], C.ambar, 0.2); }
      if (k === 0) { L.seg(A, Cc, { c: C.teal, w: 2, dash: '6 4' }); L.seg(B, Dd, { c: C.teal, w: 2, dash: '6 4' }); }
      L.punto(O, { r: 4 }); L.texto(O, 'O', { dx: 14, dy: -6 });
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']);
      var par = Math.abs(G.cross(G.sub(B, A), G.sub(Cc, Dd))) < 1e-6;
      return H.lect([['AB', H.v(G.dist(A, B), 2)], ['CD', H.v(G.dist(Cc, Dd), 2)], ['BC', H.v(G.dist(B, Cc), 2)], ['DA', H.v(G.dist(Dd, A), 2)], ['AB ∥ CD', par ? (H.EN ? 'yes' : 'sí') : 'no']]) +
        '<span class="nota">' + (H.EN ? 'Here C and D are built so that O is the midpoint of both diagonals: the figure is always a parallelogram.' : 'Aquí C y D se construyen para que O sea el punto medio de las dos diagonales: la figura siempre resulta un paralelogramo.') + '</span>';
    }
  };

  /* ---------- 4.3.2 · Diagonales del rectángulo y del rombo ---------- */
  D['e4-3-2'] = {
    vista: [-0.8, 9.4, -0.6, 6.0], H: 400,
    puntos: { A: [1.2, 0.6], B: [5.6, 0.6], D: [2.4, 3.6] },
    valido: valQ,
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, u = G.sub(B, A), n = [-u[1], u[0]], Dd = P.D;
      if (k === 1 || k === 2 || k === 5) { var t = G.dot(G.sub(P.D, A), n) / G.dot(n, n); Dd = G.add(A, G.mul(n, t)); }
      if (k === 3 || k === 4) Dd = H.sobreRayo(A, P.D, G.dist(A, B));
      if (k === 5) Dd = G.add(A, n);
      P.D = Dd;
      var Cc = G.sub(G.add(B, Dd), A), O = G.mid(A, Cc);
      cuad(L, A, B, Cc, Dd, 0.06);
      L.seg(A, Cc, { c: C.teal, w: 2.2 }); L.seg(B, Dd, { c: C.ambar, w: 2.2 });
      if (k === 1 || k === 2) { H.sombra(L, [A, B, Cc], C.teal, 0.16); H.sombra(L, [B, A, Dd], C.ambar, 0.16); L.recto(B, A, Dd, { r: 11 }); L.recto(A, B, Cc, { r: 11 }); }
      if (k === 1 || k === 2 || k === 5) { H.tic(L, A, Cc, 1, C.rojo); H.tic(L, B, Dd, 1, C.rojo); }
      if (k >= 3) { L.recto(B, O, Cc, { r: 10, c: C.rojo }); H.tic(L, A, B, 2); H.tic(L, B, Cc, 2); }
      if (k === 3 || k === 4) { H.sombra(L, [A, B, Cc], C.morado, 0.14); an(L, A, B, Dd, C.morado, '', 26); an(L, Dd, B, Cc, C.morado, '', 32); }
      L.punto(O, { r: 4 }); L.texto(O, 'O', { dx: 14, dy: -4 });
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']);
      var tipo = k === 0 ? (H.EN ? 'parallelogram' : 'paralelogramo') : (k <= 2 ? (H.EN ? 'rectangle' : 'rectángulo') : (k <= 4 ? (H.EN ? 'rhombus' : 'rombo') : (H.EN ? 'square' : 'cuadrado')));
      return H.lect([[H.EN ? 'figure' : 'figura', '<b>' + tipo + '</b>'], ['AC', H.v(G.dist(A, Cc), 2), C.teal], ['BD', H.v(G.dist(B, Dd), 2), C.ambar], ['∠AOB', H.v(G.angEn(A, O, B)) + '°']]);
    }
  };

  /* ---------- 4.3.3 · Mediana relativa a la hipotenusa ---------- */
  D['e4-3-3'] = {
    vista: [-0.6, 9.4, -3.6, 4.4], H: 440,
    puntos: { A: [0.6, 0.4], B: [7.6, 0.4], C: [2.4, 3.0] },
    valido: function (P, G) { return G.dist(P.A, P.B) > 2 && P.C[1] > 0.4; },
    ajusta: function (k, p, P, G) { if (k === 'C') { var M = G.mid(P.A, P.B), r = G.dist(P.A, P.B) / 2; return H.sobreRayo(M, p, r); } if (k === 'A' || k === 'B') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var M = G.mid(P.A, P.B), r = G.dist(P.A, P.B) / 2; P.C = H.sobreRayo(M, P.C, r);
      var Dd = G.sub(G.mul(M, 2), P.C);
      if (k >= 4) L.circ(M, r, { c: C.teal, w: 1.4, dash: '6 5' });
      if (k >= 2) { L.poli([P.A, P.C, P.B, Dd], { f: C.ambar, fo: k >= 3 ? 0.14 : 0.06, c: C.ambar, w: 2 }); }
      H.tri(L, P.A, P.B, P.C, C.verde, 0.08); L.recto(P.A, P.C, P.B, { r: 12 });
      L.seg(P.C, M, { c: C.rojo, w: 2.8 });
      if (k >= 1) { L.seg(M, Dd, { c: C.rojo, w: 2.2, dash: '6 4' }); H.tic(L, P.C, M, 1, C.rojo); H.tic(L, M, Dd, 1, C.rojo); L.punto(Dd, { c: C.ambar, r: 5 }); L.texto(Dd, 'D', { dy: 18, c: C.ambar }); }
      if (k >= 2) { H.tic(L, P.A, M, 2); H.tic(L, M, P.B, 2); }
      if (k >= 3) { L.recto(P.C, P.B, Dd, { r: 10, c: C.ambar }); L.recto(P.B, Dd, P.A, { r: 10, c: C.ambar }); L.recto(Dd, P.A, P.C, { r: 10, c: C.ambar }); }
      L.punto(M, { r: 4.5 }); L.texto(M, 'M', { dx: 12, dy: 14 });
      var cen = H.bar([P.A, P.B, P.C]); nom(L, P.A, 'A', cen); nom(L, P.B, 'B', cen); nom(L, P.C, 'C', cen);
      return H.lect([['CM', H.v(G.dist(P.C, M), 2), C.rojo], ['AB / 2', H.v(r, 2)], ['∠C', H.v(G.angEn(P.A, P.C, P.B)) + '°']]);
    }
  };

  /* ---------- 4.4.2 · Trapecio isósceles ---------- */
  D['e4-4-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.4, 0.5], B: [8.0, 0.5], D: [2.6, 3.6] },
    valido: function (P, G) { var m = (P.A[0] + P.B[0]) / 2; return P.D[0] < m - 0.4 && P.D[1] > 1.2 && P.B[0] - P.A[0] > 2 && P.D[0] > P.A[0] - 1.5; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0.5]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Dd = P.D, m = (A[0] + B[0]) / 2, Cc = [2 * m - Dd[0], Dd[1]];
      var E = [A[0] + (Cc[0] - Dd[0]), A[1]];
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: 0.07, c: T, w: 2.2 });
      H.tic(L, A, Dd, 1); H.tic(L, B, Cc, 1);
      if (k === 1 || k === 2) { L.seg(Cc, E, { c: C.teal, w: 2.4 }); L.punto(E, { c: C.teal, r: 5 }); L.texto(E, 'E', { dy: 18, c: C.teal }); H.sombra(L, [A, E, Cc, Dd], C.teal, 0.1); H.tic(L, E, Cc, 1, C.teal); }
      if (k === 2) { H.sombra(L, [E, B, Cc], C.ambar, 0.2); an(L, Cc, E, B, C.rojo, '', 26); an(L, Cc, B, A, C.rojo, '', 26); an(L, B, A, Dd, C.rojo, '', 26); }
      if (k === 3) { an(L, B, A, Dd, C.ambar, '', 26); an(L, Cc, B, A, C.ambar, '', 26); H.sombra(L, [Dd, A, B], C.teal, 0.14); H.sombra(L, [Cc, B, A], C.ambar, 0.14); L.seg(A, Cc, { c: C.rojo, w: 2.6 }); L.seg(B, Dd, { c: C.rojo, w: 2.6 }); }
      if (k === 4) {
        var Hh = [Dd[0], A[1]], K = [Cc[0], A[1]];
        L.seg(Dd, Hh, { c: C.morado, w: 2.2 }); L.seg(Cc, K, { c: C.morado, w: 2.2 }); L.recto(Dd, Hh, B, { r: 10 }); L.recto(Cc, K, A, { r: 10 });
        L.seg(A, Cc, { c: C.teal, w: 2.4 }); L.seg(B, Dd, { c: C.ambar, w: 2.4 }); H.sombra(L, [Dd, Hh, B], C.ambar, 0.18); H.sombra(L, [Cc, K, A], C.teal, 0.18);
        L.texto(Hh, 'H', { dy: 18 }); L.texto(K, 'K', { dy: 18 });
      }
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']);
      return H.lect([['AD', H.v(G.dist(A, Dd), 2)], ['BC', H.v(G.dist(B, Cc), 2)], ['∠A', H.v(G.angEn(B, A, Dd)) + '°'], ['∠B', H.v(G.angEn(A, B, Cc)) + '°'], ['AC', H.v(G.dist(A, Cc), 2)], ['BD', H.v(G.dist(B, Dd), 2)]]);
    }
  };

  /* ---------- 4.5.1 · Centro de un polígono regular ---------- */
  D['e4-5-1'] = {
    vista: [-4.4, 4.4, -2.7, 2.7], H: 360,
    puntos: {},
    deslizadores: nSlider(3, 10, 6),
    dibuja: function (L, P, G, k) {
      var n = P._n || 6, ps = regular(n, [0, 0], 2.35, -Math.PI / 2 - Math.PI / n), O = [0, 0];
      if (k >= 4) for (var i = 0; i < n; i++) L.poli([O, ps[i], ps[(i + 1) % n]], { f: i % 2 ? C.teal : C.ambar, fo: 0.13 });
      L.poli(ps, { f: k >= 4 ? 'none' : C.verde, fo: 0.06, c: T, w: 2.2 });
      if (k >= 1) { L.recta(ps[0], O, { c: C.verde, w: 1.4, dash: '6 4' }); L.recta(ps[1], O, { c: C.verde, w: 1.4, dash: '6 4' }); an(L, ps[n - 1], ps[0], O, C.verde, '', 22); an(L, O, ps[0], ps[1], C.verde, '', 26); an(L, ps[0], ps[1], O, C.verde, '', 22); an(L, O, ps[1], ps[2], C.verde, '', 26); }
      if (k >= 2 && k <= 3) { L.seg(O, ps[0], { c: C.rojo, w: 2.6 }); L.seg(O, ps[1], { c: C.rojo, w: 2.6 }); H.sombra(L, [O, ps[0], ps[1]], C.teal, 0.2); }
      if (k === 3) { L.seg(O, ps[2], { c: C.rojo, w: 2.6 }); H.sombra(L, [O, ps[1], ps[2]], C.ambar, 0.2); an(L, ps[1], ps[2], O, C.morado, '', 24); }
      if (k >= 4) for (i = 0; i < n; i++) L.seg(O, ps[i], { c: C.rojo, w: 1.8 });
      if (k >= 5) for (i = 0; i < n; i++) { var M = G.mid(ps[i], ps[(i + 1) % n]); L.seg(O, M, { c: C.morado, w: 1.8 }); L.recto(O, M, ps[i], { r: 8 }); }
      if (k >= 6) L.circ(O, 2.35 * Math.cos(Math.PI / n), { c: C.morado, w: 1.4, dash: '5 4' });
      L.punto(O, { c: C.rojo, r: 5 }); L.texto(O, 'O', { dx: 12, dy: 12, c: C.rojo });
      ps.forEach(function (p, i) { L.punto(p, { r: 3.5 }); etqP(L, p, i + 1, O); });
      return H.lect([['n', n], [H.EN ? 'radius OP' : 'radio OPᵢ', H.v(2.35, 2), C.rojo], [H.EN ? 'apothem' : 'apotema', H.v(2.35 * Math.cos(Math.PI / n), 2), C.morado], [H.EN ? 'central angle' : 'ángulo central', H.v(360 / n) + '°']]);
    }
  };

  /* ---------- 4.6.1 · Base media ---------- */
  D['e4-6-1'] = {
    vista: [-0.8, 10, -0.6, 5.4],
    puntos: { A: [3.2, 4.6], B: [0.4, 0.4], C: [6.6, 0.4] },
    valido: function (P, G) { var M = G.mid(P.A, P.B), N = G.mid(P.A, P.C), Dd = G.sub(G.mul(N, 2), M); return H.nd(P.A, P.B, P.C) && Dd[0] < 9.8 && Dd[0] > -0.6; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(A, B), N = G.mid(A, Cc), Dd = G.sub(G.mul(N, 2), M);
      H.tri(L, A, B, Cc, C.verde, 0.07);
      if (k >= 5) L.poli([M, B, Cc, Dd], { f: C.ambar, fo: 0.15, c: C.ambar, w: 1.8 });
      L.seg(M, N, { c: C.rojo, w: 3 });
      H.tic(L, A, M, 1); H.tic(L, M, B, 1); H.tic(L, A, N, 2); H.tic(L, N, Cc, 2);
      if (k >= 1) { L.seg(N, Dd, { c: C.rojo, w: 2.2, dash: '6 4' }); L.seg(Cc, Dd, { c: C.teal, w: 2.4 }); H.tic(L, M, N, 3, C.rojo); H.tic(L, N, Dd, 3, C.rojo); an(L, A, N, M, C.morado, '', 18); an(L, Cc, N, Dd, C.morado, '', 18); L.punto(Dd, { c: C.teal, r: 5 }); L.texto(Dd, 'D', { dx: 14, c: C.teal }); }
      if (k === 2) { H.sombra(L, [A, N, M], C.teal, 0.22); H.sombra(L, [Cc, N, Dd], C.teal, 0.22); }
      if (k === 3) { H.res(L, Cc, Dd, C.rojo, { w: 4 }); H.res(L, M, B, C.rojo, { w: 4 }); an(L, N, A, M, C.ambar, '', 30); an(L, N, Cc, Dd, C.ambar, '', 30); }
      if (k === 4) { L.recta(Cc, Dd, { c: C.teal, w: 1.4, dash: '6 5' }); L.recta(A, B, { c: C.teal, w: 1.4, dash: '6 5' }); }
      if (k >= 6) { H.res(L, M, Dd, C.rojo, { w: 3, op: 0.5 }); H.res(L, B, Cc, C.rojo, { w: 4 }); }
      L.punto(M, { r: 4.5 }); L.punto(N, { r: 4.5 });
      var cen = H.bar([A, B, Cc]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen); nom(L, M, 'M', cen); nom(L, N, 'N', cen);
      return H.lect([['MN', H.v(G.dist(M, N), 2), C.rojo], ['BC', H.v(G.dist(B, Cc), 2)], ['MN / BC', H.v(G.dist(M, N) / G.dist(B, Cc), 3)]]);
    }
  };

  /* ---------- 4.6.2 · La paralela media ---------- */
  D['e4-6-2'] = {
    vista: [-0.8, 9.4, -0.6, 5.2],
    puntos: { A: [3.0, 4.6], B: [0.4, 0.4], C: [7.4, 0.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(A, B), N = G.mid(A, Cc);
      H.tri(L, A, B, Cc, C.verde, 0.07);
      H.tic(L, A, M, 1); H.tic(L, M, B, 1);
      L.recta(M, G.add(M, G.sub(Cc, B)), { c: C.ambar, w: 2.2, dash: k >= 3 ? null : '7 5' });
      if (k >= 2) { L.seg(M, N, { c: C.teal, w: 3 }); H.tic(L, A, N, 2, C.teal); H.tic(L, N, Cc, 2, C.teal); L.punto(N, { c: C.teal, r: 5 }); }
      if (k >= 3) L.circ(N, 0.22, { c: C.rojo, w: 2.4 });
      L.punto(M, { r: 4.5 });
      var cen = H.bar([A, B, Cc]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen); nom(L, M, 'M', cen); if (k >= 2) nom(L, N, 'N', cen, C.teal);
      L.texto(G.add(M, G.mul(G.sub(Cc, B), -0.18)), 'r', { dy: -12, c: C.ambar });
      return H.lect([['AN', H.v(G.dist(A, N), 2)], ['NC', H.v(G.dist(N, Cc), 2)]]);
    }
  };

  /* ---------- 4.6.3 · Triángulo medial ---------- */
  D['e4-6-3'] = {
    vista: [-0.8, 9.4, -0.6, 5.2],
    puntos: { A: [3.0, 4.6], B: [0.4, 0.4], C: [7.6, 0.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Ma = G.mid(B, Cc), Mb = G.mid(A, Cc), Mc = G.mid(A, B);
      var cols = [C.teal, C.ambar, C.morado, C.rojo];
      [[A, Mc, Mb], [Mc, B, Ma], [Mb, Ma, Cc], [Ma, Mb, Mc]].forEach(function (t, i) { L.poli(t, { f: cols[i], fo: k >= 2 ? 0.22 : 0.08 }); });
      H.tri(L, A, B, Cc, 'none', 0);
      L.poli([Ma, Mb, Mc], { f: 'none', c: T, w: 2 });
      if (k >= 1) { H.tic(L, Mc, Mb, 1); H.tic(L, B, Ma, 1); H.tic(L, Ma, Cc, 1); H.tic(L, Mb, Ma, 2); H.tic(L, A, Mc, 2); H.tic(L, Mc, B, 2); H.tic(L, Ma, Mc, 3); H.tic(L, A, Mb, 3); H.tic(L, Mb, Cc, 3); }
      var cen = H.bar([A, B, Cc]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen);
      return H.lect([['BC / 2', H.v(G.dist(B, Cc) / 2, 2)], ['CA / 2', H.v(G.dist(A, Cc) / 2, 2)], ['AB / 2', H.v(G.dist(A, B) / 2, 2)], [H.EN ? 'area of each' : 'área de cada uno', H.v(Math.abs(G.cross(G.sub(B, A), G.sub(Cc, A))) / 8, 2)]]);
    }
  };

  /* ---------- 4.6.4 · Base media del trapecio ---------- */
  D['e4-6-4'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.4, 0.5], B: [8.2, 0.5], D: [2.0, 3.8], C: [5.6, 3.8] },
    valido: function (P) { return P.C[0] > P.D[0] + 0.6 && P.D[1] > 1.2 && P.B[0] > P.A[0] + 1; },
    ajusta: function (k, p, P) { if (k === 'A' || k === 'B') return [p[0], 0.5]; if (k === 'C') return [p[0], P.D[1]]; return p; },
    dibuja: function (L, P, G, k) {
      P.C = [P.C[0], P.D[1]];
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D, M = G.mid(A, Dd), N = G.mid(B, Cc), Pp = G.mid(A, Cc);
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: 0.07, c: T, w: 2.2 });
      H.tic(L, A, M, 1); H.tic(L, M, Dd, 1); H.tic(L, B, N, 2); H.tic(L, N, Cc, 2);
      if (k >= 1) { L.seg(A, Cc, { c: C.gris, w: 1.6, dash: '6 4' }); L.punto(Pp, { r: 4.5 }); L.texto(Pp, 'P', { dx: 12, dy: 12 }); }
      if (k === 2) { H.sombra(L, [A, Cc, Dd], C.teal, 0.16); H.res(L, Dd, Cc, C.teal, { w: 4 }); }
      if (k >= 2) L.seg(M, Pp, { c: C.teal, w: 3 });
      if (k === 3) { H.sombra(L, [Cc, A, B], C.ambar, 0.16); H.res(L, A, B, C.ambar, { w: 4 }); }
      if (k >= 3) L.seg(Pp, N, { c: C.ambar, w: 3 });
      if (k >= 4) L.recta(M, N, { c: C.rojo, w: 1.3, dash: '6 5' });
      if (k >= 5) H.res(L, M, N, C.rojo, { w: 4, op: 0.55 });
      if (k === 0) L.seg(M, N, { c: C.rojo, w: 3 });
      L.punto(M, { r: 4.5 }); L.punto(N, { r: 4.5 });
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']); L.texto(M, 'M', { dx: -14 }); L.texto(N, 'N', { dx: 14 });
      return H.lect([['MN', H.v(G.dist(M, N), 2), C.rojo], ['(AB + CD) / 2', H.v((G.dist(A, B) + G.dist(Cc, Dd)) / 2, 2)], ['MP', H.v(G.dist(M, Pp), 2), C.teal], ['PN', H.v(G.dist(Pp, N), 2), C.ambar]]);
    }
  };

  /* ---------- 4.6.5 · Varignon ---------- */
  D['e4-6-5'] = {
    vista: [-0.8, 9.4, -0.6, 5.4],
    puntos: { A: [0.4, 1.4], B: [5.4, 0.2], C: [8.6, 4.0], D: [2.6, 4.8] },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D, M = G.mid(A, B), N = G.mid(B, Cc), Pp = G.mid(Cc, Dd), Q = G.mid(Dd, A);
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: 0.06, c: T, w: 2.2 });
      if (k >= 2) L.seg(A, Cc, { c: C.gris, w: 1.6, dash: '6 4' });
      if (k === 2) H.sombra(L, [A, B, Cc], C.teal, 0.14);
      if (k === 3) H.sombra(L, [A, Cc, Dd], C.ambar, 0.14);
      if (k >= 1) L.poli([M, N, Pp, Q], { f: C.ambar, fo: k >= 4 ? 0.25 : 0.08, c: C.ambar, w: 2 });
      if (k >= 2) { L.seg(M, N, { c: C.teal, w: 3.4 }); }
      if (k >= 3) { L.seg(Q, Pp, { c: C.teal, w: 3.4 }); }
      if (k >= 4) { L.seg(N, Pp, { c: C.morado, w: 3 }); L.seg(Q, M, { c: C.morado, w: 3 }); }
      [M, N, Pp, Q].forEach(function (X) { if (k >= 1) L.punto(X, { c: C.ambar, r: 4.5 }); });
      var cen = H.bar([A, B, Cc, Dd]);
      letras(L, [A, B, Cc, Dd], ['A', 'B', 'C', 'D']);
      if (k >= 1) { nom(L, M, 'M', cen, C.ambar); nom(L, N, 'N', cen, C.ambar); nom(L, Pp, 'P', cen, C.ambar); nom(L, Q, 'Q', cen, C.ambar); }
      return H.lect([['MN', H.v(G.dist(M, N), 2), C.teal], ['QP', H.v(G.dist(Q, Pp), 2), C.teal], ['AC / 2', H.v(G.dist(A, Cc) / 2, 2)]]) +
        '<span class="nota">' + (H.EN ? 'Try a concave or even a crossed quadrilateral: the midpoints still form a parallelogram.' : 'Pruebe con un cuadrilátero cóncavo o incluso cruzado: los puntos medios siguen formando un paralelogramo.') + '</span>';
    }
  };

  /* ---------- 4.7.1 · Baricentro ---------- */
  D['e4-7-1'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.4, 4.8], B: [0.4, 0.4], C: [8.0, 0.6] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, N = G.mid(A, Cc), Pm = G.mid(A, B), M = G.mid(B, Cc), Gg = H.bar([A, B, Cc]);
      var X = G.mid(B, Gg), Y = G.mid(Cc, Gg);
      H.tri(L, A, B, Cc, C.verde, 0.06);
      L.seg(B, N, { c: C.teal, w: 2.4 }); L.seg(Cc, Pm, { c: C.ambar, w: 2.4 });
      if (k >= 7) L.seg(A, M, { c: C.morado, w: 2.4 });
      if (k >= 2) { L.punto(X, { r: 4.5 }); L.punto(Y, { r: 4.5 }); L.texto(X, 'X', { dx: -6, dy: 16 }); L.texto(Y, 'Y', { dx: 6, dy: 16 }); }
      if (k >= 3) { L.seg(Pm, N, { c: C.rojo, w: 2.6 }); }
      if (k >= 4) { L.seg(X, Y, { c: C.rojo, w: 2.6 }); }
      if (k === 4) H.sombra(L, [Gg, B, Cc], C.ambar, 0.14);
      if (k >= 5) { L.poli([Pm, N, Y, X], { f: C.rojo, fo: 0.12, c: C.rojo, w: 2 }); }
      if (k >= 6) { H.tic(L, N, Gg, 1, C.teal); H.tic(L, Gg, X, 1, C.teal); H.tic(L, X, B, 1, C.teal); }
      if (k >= 1) { L.punto(Gg, { c: C.rojo, r: 5.5 }); L.texto(Gg, 'G', { dx: 12, dy: -12, c: C.rojo }); }
      var cen = Gg; nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen); nom(L, N, 'N', cen); nom(L, Pm, 'P', cen); if (k >= 7) nom(L, M, 'M', cen);
      return H.lect([['BG / BN', H.v(G.dist(B, Gg) / G.dist(B, N), 3), C.teal], ['CG / CP', H.v(G.dist(Cc, Gg) / G.dist(Cc, Pm), 3), C.ambar], ['AG / AM', H.v(G.dist(A, Gg) / G.dist(A, M), 3), C.morado]]);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 5 (áreas) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 22 }); }
  function nom(L, X, t, cen, c) { H.nom(L, X, t, cen, c); }
  function area(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - p[1] * q[0]; } return Math.abs(s) / 2; }
  function txtc(L, ps, t, c, size) { L.texto(H.bar(ps), t, { c: c || T, size: size || 15, it: false, bold: true }); }
  var sl = function (nombre, etq, min, max, val, paso) { return { nombre: nombre, etiqueta: etq, min: min, max: max, valor: val, paso: paso || 0.1, formato: function (x) { return G.fmt(x, 1); } }; };

  /* ---------- 5.2.1 · Área del rectángulo ---------- */
  D['e5-2-1'] = {
    vista: [-0.6, 7.4, -0.6, 6.2], H: 420,
    puntos: {},
    deslizadores: [sl('a', 'a', 1, 4, 3.4), sl('b', 'b', 0.6, 2.6, 1.8)],
    dibuja: function (L, P, G, k) {
      var a = P._a || 3.4, b = P._b || 1.8, O = [0.2, 0.2], s = a + b;
      var X = function (x, y) { return [O[0] + x, O[1] + y]; };
      L.poli([X(0, 0), X(s, 0), X(s, s), X(0, s)], { f: 'none', c: T, w: 2.4 });
      if (k >= 1) {
        L.poli([X(0, 0), X(a, 0), X(a, a), X(0, a)], { f: C.teal, fo: 0.18, c: C.teal, w: 1.8 });
        L.poli([X(a, a), X(s, a), X(s, s), X(a, s)], { f: C.morado, fo: 0.18, c: C.morado, w: 1.8 });
        L.poli([X(a, 0), X(s, 0), X(s, a), X(a, a)], { f: C.ambar, fo: k >= 2 ? 0.3 : 0.18, c: C.ambar, w: 1.8 });
        L.poli([X(0, a), X(a, a), X(a, s), X(0, s)], { f: C.ambar, fo: k >= 2 ? 0.3 : 0.18, c: C.ambar, w: 1.8 });
        txtc(L, [X(0, 0), X(a, a)], 'a²', C.teal); txtc(L, [X(a, a), X(s, s)], 'b²', C.morado);
        txtc(L, [X(a, 0), X(s, a)], k >= 4 ? 'ab' : 'R', C.ambar); txtc(L, [X(0, a), X(a, s)], k >= 4 ? 'ab' : 'R', C.ambar);
      }
      if (k === 2) { L.seg(X(a, 0), X(s, a), { c: C.ambar, w: 1.6, dash: '5 4' }); L.seg(X(0, a), X(a, s), { c: C.ambar, w: 1.6, dash: '5 4' }); }
      L.texto(X(a / 2, 0), 'a', { dy: 16 }); L.texto(X(a + b / 2, 0), 'b', { dy: 16 }); L.texto(X(0, a / 2), 'a', { dx: -14 }); L.texto(X(0, a + b / 2), 'b', { dx: -14 });
      var x = [['a', G.fmt(a, 1)], ['b', G.fmt(b, 1)], ['(a + b)²', H.v(s * s, 2)]];
      if (k >= 3) x.push(['a² + b² + 2R', H.v(a * a + b * b, 2) + ' + 2R']);
      if (k >= 4) x.push(['R', '<b>' + H.v(a * b, 2) + '</b> = ab', C.ambar]);
      return H.lect(x);
    }
  };

  /* ---------- 5.2.2 · Triángulo rectángulo ---------- */
  D['e5-2-2'] = {
    vista: [-0.6, 9, -0.6, 5],
    puntos: { B: [6.4, 0.4], A: [0.6, 3.8] },
    ajusta: function (k, p) { if (k === 'B') return [Math.max(1.6, Math.min(8.4, p[0])), 0.4]; return [0.6, Math.max(1.2, Math.min(4.6, p[1]))]; },
    dibuja: function (L, P, G, k) {
      var Cc = [0.6, 0.4], Dd = [P.B[0], P.A[1]], a = P.B[0] - 0.6, b = P.A[1] - 0.4;
      if (k >= 1) L.poli([Cc, P.B, Dd, P.A], { f: C.ambar, fo: 0.12, c: C.ambar, w: 2, dash: '7 5' });
      H.tri(L, Cc, P.B, P.A, C.verde, k >= 2 ? 0.22 : 0.1);
      if (k >= 2) { L.poli([P.B, Dd, P.A], { f: C.teal, fo: 0.22 }); H.tic(L, Cc, P.B, 1); H.tic(L, P.A, Dd, 1); H.tic(L, Cc, P.A, 2); H.tic(L, P.B, Dd, 2); L.recto(P.B, Dd, P.A, { r: 11 }); }
      L.recto(P.A, Cc, P.B, { r: 12 });
      if (k >= 1) { L.punto(Dd, { c: C.ambar, r: 5 }); L.texto(Dd, 'D', { dx: 12, dy: -10, c: C.ambar }); }
      L.texto(G.mid(Cc, P.B), 'a', { dy: 16 }); L.texto(G.mid(Cc, P.A), 'b', { dx: -14 });
      L.texto(Cc, 'C', { dx: -12, dy: 14 }); L.texto(P.B, 'B', { dx: 12, dy: 12 }); L.texto(P.A, 'A', { dx: -12, dy: -8 });
      return H.lect([[H.EN ? 'rectangle' : 'rectángulo', 'ab = ' + H.v(a * b, 2)], [H.EN ? 'triangle' : 'triángulo', 'ab/2 = <b>' + H.v(a * b / 2, 2) + '</b>', C.verde]]);
    }
  };

  /* ---------- 5.2.4 · Área del triángulo ---------- */
  D['e5-2-4'] = {
    vista: [-1, 10, -0.6, 5],
    puntos: { B: [2.0, 0.4], Cc: [6.4, 0.4], A: [3.6, 3.8] },
    valido: function (P) { return P.A[1] > 1 && P.Cc[0] > P.B[0] + 1; },
    ajusta: function (k, p) { if (k === 'B' || k === 'Cc') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var B = P.B, Cc = P.Cc, A = P.A, Hh = [A[0], 0.4], h = A[1] - 0.4, bc = Cc[0] - B[0];
      var caso = Math.abs(Hh[0] - B[0]) < 0.08 || Math.abs(Hh[0] - Cc[0]) < 0.08 ? 0 : (Hh[0] > B[0] && Hh[0] < Cc[0] ? 1 : 2);
      L.recta(B, Cc, { c: C.gris, w: 1.2, dash: '4 4' });
      if (k >= 2 && caso === 1) { L.poli([A, B, Hh], { f: C.teal, fo: 0.22 }); L.poli([A, Hh, Cc], { f: C.ambar, fo: 0.22 }); }
      if (k >= 2 && caso === 2) { var lej = Hh[0] > Cc[0] ? B : Cc, cer = Hh[0] > Cc[0] ? Cc : B; L.poli([A, lej, Hh], { f: C.teal, fo: 0.2 }); L.poli([A, cer, Hh], { f: C.rojo, fo: 0.25 }); }
      H.tri(L, A, B, Cc, C.verde, 0.08);
      if (k >= 1) { L.seg(A, Hh, { c: C.morado, w: 2.4, dash: '6 4' }); L.recto(A, Hh, Cc[0] > Hh[0] ? Cc : B, { r: 10 }); L.punto(Hh, { r: 4.5 }); L.texto(Hh, 'H', { dy: 18 }); L.texto(G.mid(A, Hh), 'h', { dx: -12, c: C.morado }); }
      L.texto(A, 'A', { dy: -16 }); L.texto(B, 'B', { dx: -6, dy: 18 }); L.texto(Cc, 'C', { dx: 6, dy: 18 });
      var nomc = [H.EN ? 'H at a vertex' : 'H en un vértice', H.EN ? 'H between B and C' : 'H entre B y C', H.EN ? 'H outside BC' : 'H fuera de BC'][caso];
      return H.lect([[H.EN ? 'case' : 'caso', '<b>' + nomc + '</b>'], ['BC · h / 2', H.v(bc * h / 2, 2)], [H.EN ? 'area' : 'área', H.v(area([A, B, Cc]), 2), C.verde]]);
    }
  };

  /* ---------- 5.2.5 · a·hₐ = b·h_b = c·h_c ---------- */
  D['e5-2-5'] = {
    vista: [-1, 9.4, -0.8, 5.2],
    puntos: { A: [3.0, 4.4], B: [0.4, 0.4], C: [7.6, 0.8] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Ha = H.pie(A, B, Cc), Hb = H.pie(B, A, Cc), Hc = H.pie(Cc, A, B);
      [[B, Cc], [A, Cc], [A, B]].forEach(function (s) { L.recta(s[0], s[1], { c: '#cfd8d3', w: 1 }); });
      H.tri(L, A, B, Cc, C.verde, 0.08);
      L.seg(A, Ha, { c: C.teal, w: 2.2, dash: k >= 1 ? null : '5 4' }); L.seg(B, Hb, { c: C.ambar, w: 2.2, dash: k >= 2 ? null : '5 4' }); L.seg(Cc, Hc, { c: C.morado, w: 2.2, dash: k >= 2 ? null : '5 4' });
      L.recto(A, Ha, Cc, { r: 9 }); L.recto(B, Hb, Cc, { r: 9 }); L.recto(Cc, Hc, B, { r: 9 });
      var cen = H.bar([A, B, Cc]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen);
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), ha = G.dist(A, Ha), hb = G.dist(B, Hb), hc = G.dist(Cc, Hc);
      return H.lect([['a · hₐ', H.v(a * ha, 2), C.teal], ['b · h_b', H.v(b * hb, 2), C.ambar], ['c · h_c', H.v(c * hc, 2), C.morado], ['2·' + (H.EN ? 'area' : 'área'), H.v(2 * area([A, B, Cc]), 2)]]);
    }
  };

  /* ---------- 5.2.6 · Paralelogramo, rombo y trapecio ---------- */
  D['e5-2-6'] = {
    vista: [-0.3, 15.3, -0.6, 4.6], H: 330,
    puntos: {},
    deslizadores: [sl('h', 'h', 1, 3.6, 2.6), sl('t', H.EN ? 'slant' : 'inclinación', -1.5, 1.5, 0.8)],
    dibuja: function (L, P, G, k) {
      var h = P._h || 2.6, t = P._t === undefined ? 0.8 : P._t, y0 = 0.4;
      // paralelogramo
      var A = [0.3, y0], B = [3.9, y0], Dd = [0.3 + t + 0.6, y0 + h], Cc = G.add(B, G.sub(Dd, A));
      var on1 = k === 0 || k === 1, on2 = k === 0 || k === 2 || k === 3, on3 = k === 0 || k === 4;
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: on1 ? 0.14 : 0.04, c: on1 ? T : C.gris, w: 2 });
      if (k === 1) { L.seg(A, Cc, { c: C.teal, w: 2 }); L.poli([A, B, Cc], { f: C.teal, fo: 0.2 }); }
      L.seg([Dd[0], y0], Dd, { c: C.morado, w: 1.6, dash: '5 4' });
      // rombo (cuadrilátero con diagonales perpendiculares)
      var O = [7.8, y0 + h / 2], R = [O[0] - 1.8, O[1]], S = [O[0] + 1.8, O[1]], U = [O[0] + t * 0.4, y0 + h], V = [O[0] + t * 0.4, y0];
      var X = [O[0] + t * 0.4, O[1]];
      L.poli([R, V, S, U], { f: C.ambar, fo: on2 ? 0.14 : 0.04, c: on2 ? T : C.gris, w: 2 });
      if (k === 2 || k === 3) { L.seg(R, S, { c: C.teal, w: 2 }); L.seg(U, V, { c: C.ambar, w: 2 }); L.recto(S, X, U, { r: 8 }); }
      if (k === 2) { L.poli([R, S, U], { f: C.teal, fo: 0.2 }); }
      // trapecio
      var y1 = y0 + h, P1 = [10.8, y0], P2 = [15.0, y0], P4 = [11.6 + t * 0.5, y1], P3 = [13.6 + t * 0.5, y1];
      L.poli([P1, P2, P3, P4], { f: C.morado, fo: on3 ? 0.14 : 0.04, c: on3 ? T : C.gris, w: 2 });
      if (k === 4) { L.seg(P1, P3, { c: C.teal, w: 2 }); L.poli([P1, P2, P3], { f: C.teal, fo: 0.2 }); L.seg([P4[0], y0], P4, { c: C.morado, w: 1.6, dash: '5 4' }); }
      var a1 = 3.6 * h, a2 = 3.6 * h / 2, a3 = (4.2 + 2.0) * h / 2;
      return H.lect([[H.EN ? 'parallelogram' : 'paralelogramo', 'b·h = ' + H.v(a1, 2) + ' (' + H.v(area([A, B, Cc, Dd]), 2) + ')'], [H.EN ? 'rhombus' : 'rombo', 'D·d/2 = ' + H.v(a2, 2) + ' (' + H.v(area([R, V, S, U]), 2) + ')'],
        [H.EN ? 'trapezoid' : 'trapecio', '(B+b)h/2 = ' + H.v(a3, 2) + ' (' + H.v(area([P1, P2, P3, P4]), 2) + ')']]) + '<span class="nota">' + (H.EN ? 'In parentheses, the area measured directly on the figure.' : 'Entre paréntesis, el área medida directamente sobre la figura.') + '</span>';
    }
  };

  /* ---------- 5.2.7 · Área de un polígono regular ---------- */
  D['e5-2-7'] = {
    vista: [-2.2, 11, -2.2, 2.2], H: 330,
    puntos: {},
    deslizadores: [{ nombre: 'n', etiqueta: H.EN ? 'sides n' : 'lados n', min: 3, max: 12, valor: 6 }],
    dibuja: function (L, P, G, k) {
      var n = P._n || 6, r = 1.8, O = [0, 0], ps = [];
      for (var i = 0; i < n; i++) { var t = -Math.PI / 2 - Math.PI / n + 2 * Math.PI * i / n; ps.push([r * Math.cos(t), r * Math.sin(t)]); }
      var l = G.dist(ps[0], ps[1]), ap = r * Math.cos(Math.PI / n);
      if (k >= 1) for (i = 0; i < n; i++) L.poli([O, ps[i], ps[(i + 1) % n]], { f: i % 2 ? C.teal : C.ambar, fo: 0.22, c: '#fff', w: 1 });
      L.poli(ps, { f: k >= 1 ? 'none' : C.verde, fo: 0.08, c: T, w: 2 });
      if (k >= 2) { var M = G.mid(ps[0], ps[1]); L.seg(O, M, { c: C.morado, w: 2.4 }); L.recto(O, M, ps[1], { r: 8 }); L.texto(G.mid(O, M), 'a', { dx: 10, c: C.morado }); }
      L.punto(O, { r: 4 });
      if (k >= 3) { // los triángulos alineados: un paralelogramo de base p/2 y altura a
        var x0 = 3.0, y0 = -ap / 2;
        for (i = 0; i < n; i++) {
          var arriba = i % 2 === 0, bx = x0 + (i >> 1) * l + (arriba ? 0 : l / 2);
          var tri = arriba ? [[bx, y0], [bx + l, y0], [bx + l / 2, y0 + ap]] : [[bx, y0 + ap], [bx + l, y0 + ap], [bx + l / 2, y0]];
          L.poli(tri, { f: i % 2 ? C.teal : C.ambar, fo: 0.35, c: '#fff', w: 1 });
        }
        var w = Math.ceil(n / 2) * l;
        L.seg([x0, y0 - 0.25], [x0 + n * l / 2, y0 - 0.25], { c: C.rojo, w: 2 }); L.texto([x0 + n * l / 4, y0 - 0.25], 'p/2', { dy: 14, c: C.rojo, it: false });
        L.seg([x0 - 0.2, y0], [x0 - 0.2, y0 + ap], { c: C.morado, w: 2 }); L.texto([x0 - 0.2, y0 + ap / 2], 'a', { dx: -10, c: C.morado });
      }
      return H.lect([['n', n], ['ℓ', H.v(l, 2)], ['a', H.v(ap, 2), C.morado], ['p·a/2', H.v(n * l * ap / 2, 2)], [H.EN ? 'area' : 'área', H.v(area(ps), 2)]]);
    }
  };

  /* ---------- 5.3.1 · Triángulos con la misma altura ---------- */
  D['e5-3-1'] = {
    vista: [-0.5, 10.5, -0.6, 4.8],
    puntos: { A: [4.6, 4.0], B: [0.4, 0.4], Cc: [3.0, 0.4], Dd: [4.4, 0.4], E: [9.4, 0.4] },
    valido: function (P) { return P.A[1] > 1 && P.Cc[0] > P.B[0] + 0.4 && P.E[0] > P.Dd[0] + 0.4; },
    ajusta: function (k, p) { if (k !== 'A') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, h = A[1] - 0.4;
      L.recta([0, 0.4], [1, 0.4], { c: C.gris, w: 1.2 });
      L.poli([A, P.B, P.Cc], { f: C.teal, fo: 0.2, c: T, w: 2 }); L.poli([A, P.Dd, P.E], { f: C.ambar, fo: 0.2, c: T, w: 2 });
      L.seg(A, [A[0], 0.4], { c: C.morado, w: 2, dash: '5 4' }); L.texto([A[0], 0.4 + h / 2], 'h', { dx: 10, c: C.morado });
      H.res(L, P.B, P.Cc, C.teal, { w: 4 }); H.res(L, P.Dd, P.E, C.ambar, { w: 4 });
      L.texto(G.mid(P.B, P.Cc), 'b₁', { dy: 16, c: C.teal }); L.texto(G.mid(P.Dd, P.E), 'b₂', { dy: 16, c: C.ambar });
      var b1 = P.Cc[0] - P.B[0], b2 = P.E[0] - P.Dd[0];
      return H.lect([[H.EN ? 'area₁' : 'área₁', H.v(b1 * h / 2, 2), C.teal], [H.EN ? 'area₂' : 'área₂', H.v(b2 * h / 2, 2), C.ambar], [H.EN ? 'area₁ / area₂' : 'área₁ / área₂', H.v(b1 / b2, 3)], ['b₁ / b₂', H.v(b1 / b2, 3)]]);
    }
  };

  /* ---------- 5.3.2 · División de un lado ---------- */
  D['e5-3-2'] = {
    vista: [-0.6, 9.4, -0.6, 5],
    puntos: { A: [3.4, 4.2], B: [0.4, 0.4], Cc: [8.4, 0.4], Dd: [5.6, 0.4] },
    valido: function (P) { return P.A[1] > 1 && P.Dd[0] > P.B[0] + 0.2 && P.Dd[0] < P.Cc[0] - 0.2; },
    ajusta: function (k, p) { if (k !== 'A') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, Dd = P.Dd;
      if (k === 3) { Dd = G.mid(P.B, P.Cc); P.Dd = Dd; }
      L.poli([A, P.B, Dd], { f: C.teal, fo: 0.22, c: T, w: 2 }); L.poli([A, Dd, P.Cc], { f: C.ambar, fo: 0.22, c: T, w: 2 });
      if (k >= 1) { L.seg(A, [A[0], 0.4], { c: C.morado, w: 2, dash: '5 4' }); L.recta(P.B, P.Cc, { c: C.gris, w: 1.2, dash: '4 4' }); }
      if (k === 3) { H.tic(L, P.B, Dd, 1); H.tic(L, Dd, P.Cc, 1); }
      L.texto(A, 'A', { dy: -16 }); L.texto(P.B, 'B', { dy: 18 }); L.texto(P.Cc, 'C', { dy: 18 }); L.texto(Dd, 'D', { dy: 18 });
      var a1 = area([A, P.B, Dd]), a2 = area([A, Dd, P.Cc]);
      return H.lect([[H.EN ? 'area ABD' : 'área ABD', H.v(a1, 2), C.teal], [H.EN ? 'area ADC' : 'área ADC', H.v(a2, 2), C.ambar], [H.EN ? 'ratio of areas' : 'razón de áreas', H.v(a1 / a2, 3)], ['BD / DC', H.v((Dd[0] - P.B[0]) / (P.Cc[0] - Dd[0]), 3)]]);
    }
  };

  /* ---------- 5.3.3 · Misma base, vértice en una paralela ---------- */
  D['e5-3-3'] = {
    vista: [-0.6, 9.4, -0.6, 5],
    puntos: { B: [2.2, 0.6], Cc: [6.6, 0.6], P: [1.0, 3.8], Q: [7.4, 3.8] },
    ajusta: function (k, p, P) { if (k === 'B' || k === 'Cc') return [p[0], 0.6]; if (k === 'P') return [p[0], Math.max(1.2, Math.min(4.6, p[1]))]; if (k === 'Q') return [p[0], P.P[1]]; return p; },
    dibuja: function (L, P, G, k) {
      P.Q = [P.Q[0], P.P[1]];
      L.recta(P.P, P.Q, { c: C.verde, w: 1.6, dash: '7 5' }); L.texto([9.0, P.P[1]], 'r', { dy: -12, c: C.verde });
      L.recta(P.B, P.Cc, { c: C.gris, w: 1.2 });
      L.poli([P.P, P.B, P.Cc], { f: C.teal, fo: 0.22, c: T, w: 2 }); L.poli([P.Q, P.B, P.Cc], { f: C.ambar, fo: 0.22, c: T, w: 2 });
      if (k >= 1) { L.seg(P.P, [P.P[0], 0.6], { c: C.morado, w: 2, dash: '5 4' }); L.seg(P.Q, [P.Q[0], 0.6], { c: C.morado, w: 2, dash: '5 4' }); H.tic(L, P.P, [P.P[0], 0.6], 1, C.morado); H.tic(L, P.Q, [P.Q[0], 0.6], 1, C.morado); }
      H.res(L, P.B, P.Cc, C.rojo, { w: 4 });
      L.texto(P.B, 'B', { dy: 18 }); L.texto(P.Cc, 'C', { dy: 18 }); L.texto(P.P, 'P', { dy: -16 }); L.texto(P.Q, 'Q', { dy: -16 });
      return H.lect([[H.EN ? 'area PBC' : 'área PBC', H.v(area([P.P, P.B, P.Cc]), 2), C.teal], [H.EN ? 'area QBC' : 'área QBC', H.v(area([P.Q, P.B, P.Cc]), 2), C.ambar]]);
    }
  };

  /* ---------- 5.4.1 · Los seis triángulos ---------- */
  D['e5-4-1'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.4, 4.8], B: [0.4, 0.4], C: [8.2, 0.8] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(B, Cc), N = G.mid(Cc, A), Pm = G.mid(A, B), Gg = H.bar([A, B, Cc]);
      var T6 = [[Gg, B, M, 'x', C.teal], [Gg, M, Cc, 'x′', C.teal], [Gg, Cc, N, 'y', C.ambar], [Gg, N, A, 'y′', C.ambar], [Gg, A, Pm, 'z', C.morado], [Gg, Pm, B, 'z′', C.morado]];
      T6.forEach(function (t, i) {
        var col = k >= 4 ? (i % 2 ? C.teal : C.ambar) : t[4], fo = 0.2;
        if (k === 2 && (i === 0 || i === 4 || i === 5)) fo = 0.42;
        if (k === 3 && (i === 2 || i === 0 || i === 1)) fo = 0.42;
        L.poli([t[0], t[1], t[2]], { f: col, fo: fo, c: '#fff', w: 1 });
        L.texto(H.bar([t[0], t[1], t[2]]), t[3], { c: T, size: 14, it: true, bold: true });
      });
      H.tri(L, A, B, Cc, 'none', 0);
      L.seg(A, M, { c: T, w: 1.6 }); L.seg(B, N, { c: T, w: 1.6 }); L.seg(Cc, Pm, { c: T, w: 1.6 });
      if (k === 2) H.res(L, A, M, C.rojo, { w: 3.4 }); if (k === 3) H.res(L, B, N, C.rojo, { w: 3.4 });
      L.punto(Gg, { c: C.rojo, r: 5 });
      var cen = Gg; nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen);
      var ar = T6.map(function (t) { return area([t[0], t[1], t[2]]); });
      return H.lect([['x', H.v(ar[0], 2)], ['x′', H.v(ar[1], 2)], ['y', H.v(ar[2], 2)], ['y′', H.v(ar[3], 2)], ['z', H.v(ar[4], 2)], ['z′', H.v(ar[5], 2)]]);
    }
  };

  /* ---------- 5.4.2 · Puntos de la mediana ---------- */
  D['e5-4-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.4, 4.8], B: [0.4, 0.4], C: [8.2, 0.6], P: [4.4, 2.4] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(B, Cc), Pp = P.P;
      if (k >= 1 && k <= 2) { var d = G.sub(M, A), t = Math.max(0.1, Math.min(0.92, G.dot(G.sub(P.P, A), d) / G.dot(d, d))); Pp = G.add(A, G.mul(d, t)); P.P = Pp; }
      var Dd = H.corte(A, Pp, B, Cc) || M;
      H.tri(L, A, B, Cc, C.verde, 0.05);
      L.seg(A, M, { c: C.gris, w: 1.6, dash: '6 4' });
      L.poli([Pp, A, B], { f: C.teal, fo: 0.24 }); L.poli([Pp, A, Cc], { f: C.ambar, fo: 0.24 });
      if (k === 1 || k === 2) { L.poli([Pp, B, M], { f: C.teal, fo: 0.12 }); L.poli([Pp, M, Cc], { f: C.ambar, fo: 0.12 }); H.tic(L, B, M, 1); H.tic(L, M, Cc, 1); }
      if (k >= 3) {
        var E = H.pie(B, A, Dd), F = H.pie(Cc, A, Dd);
        L.recta(A, Dd, { c: C.morado, w: 1.2, dash: '5 4' });
        L.seg(B, E, { c: C.morado, w: 2.2 }); L.seg(Cc, F, { c: C.morado, w: 2.2 }); L.recto(B, E, A, { r: 8 }); L.recto(Cc, F, A, { r: 8 });
        L.punto(E); L.punto(F); L.texto(E, 'E', { dx: 10, dy: -8 }); L.texto(F, 'F', { dx: -10, dy: 10 });
        L.punto(Dd, { c: C.morado, r: 4.5 }); L.texto(Dd, 'D', { dy: 18, c: C.morado });
        if (k >= 4) { H.sombra(L, [B, E, Dd], C.rojo, 0.15); H.sombra(L, [Cc, F, Dd], C.rojo, 0.15); }
      }
      L.punto(M); L.texto(M, 'M', { dy: 18 });
      var cen = H.bar([A, B, Cc]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen); L.texto(Pp, 'P', { dx: 12, dy: -10 });
      var a1 = area([Pp, A, B]), a2 = area([Pp, A, Cc]);
      return H.lect([[H.EN ? 'area PAB' : 'área PAB', H.v(a1, 2), C.teal], [H.EN ? 'area PAC' : 'área PAC', H.v(a2, 2), C.ambar], [H.EN ? 'P on the median?' : '¿P en la mediana?', Math.abs(a1 - a2) < 0.02 ? '<b>' + (H.EN ? 'yes' : 'sí') + '</b>' : 'no']]);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 6 (proporcionalidad y semejanza) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 22 }); }
  function nom(L, X, t, cen, c) { H.nom(L, X, t, cen, c); }
  function labs(L, ps, ns, c) { var cen = H.bar(ps); ps.forEach(function (p, i) { nom(L, p, ns[i], cen, c); }); }
  function area(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - p[1] * q[0]; } return Math.abs(s) / 2; }
  function v(x, d) { return H.v(x, d === undefined ? 2 : d); }
  var sl = function (nombre, etq, min, max, val, paso) { return { nombre: nombre, etiqueta: etq, min: min, max: max, valor: val, paso: paso || 0.01, formato: function (x) { return G.fmt(x, 2); } }; };
  var valT = function (P) { return H.nd(P.A, P.B, P.C); };
  // copia de ABC escalada por k, girada th y con centroide en c
  function copia(A, B, Cc, k, th, c) { var g = H.bar([A, B, Cc]); var f = function (X) { return G.add(c, G.mul(H.rot(X, g, th).map(function (z, i) { return z - g[i]; }), k)); }; return [f(A), f(B), f(Cc)]; }

  /* ---------- 6.1.2 · Propiedades de las proporciones ---------- */
  D['e6-1-2'] = {
    vista: [-0.4, 11, -0.6, 4.6], H: 330,
    puntos: {},
    deslizadores: [sl('a', 'a', 0.6, 3, 2.0), sl('b', 'b', 0.6, 3, 1.2), sl('k', 'k = c/a', 0.4, 1.6, 1.4)],
    dibuja: function (L, P, G, k) {
      var a = P._a || 2, b = P._b || 1.2, kk = P._k || 1.4, c = kk * a, d = kk * b;
      // rectángulos a×b y c×d (semejantes)
      L.poli([[0, 0], [a, 0], [a, b], [0, b]], { f: C.teal, fo: 0.2, c: C.teal, w: 2 });
      L.poli([[a + 0.8, 0], [a + 0.8 + c, 0], [a + 0.8 + c, d], [a + 0.8, d]], { f: C.ambar, fo: 0.2, c: C.ambar, w: 2 });
      L.seg([0, 0], [a, b], { c: C.teal, w: 1.4, dash: '5 4' }); L.seg([a + 0.8, 0], [a + 0.8 + c, d], { c: C.ambar, w: 1.4, dash: '5 4' });
      L.texto([a / 2, 0], 'a', { dy: 14, c: C.teal }); L.texto([0, b / 2], 'b', { dx: -10, c: C.teal });
      L.texto([a + 0.8 + c / 2, 0], 'c', { dy: 14, c: C.ambar }); L.texto([a + 0.8, d / 2], 'd', { dx: -10, c: C.ambar });
      var x = [['a/b', v(a / b, 3)], ['c/d', v(c / d, 3)]];
      if (k === 1) x.push(['ad', v(a * d, 3)], ['bc', v(b * c, 3)]);
      if (k === 2) x.push(['a/c', v(a / c, 3)], ['b/d', v(b / d, 3)]);
      if (k === 3) x.push(['(a+b)/b', v((a + b) / b, 3)], ['(c+d)/d', v((c + d) / d, 3)]);
      if (k === 4) x.push(['(a+c)/(b+d)', v((a + c) / (b + d), 3)]);
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'The two rectangles are similar: their diagonals are parallel.' : 'Los dos rectángulos son semejantes: sus diagonales son paralelas.') + '</span>';
    }
  };

  /* ---------- 6.2.1 · Thales en el triángulo ---------- */
  D['e6-2-1'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.2, 4.8], B: [0.4, 0.4], C: [8.0, 0.6], D: [2.0, 2.9] },
    valido: valT,
    ajusta: function (k, p, P, G) { if (k === 'D') { var d = G.sub(P.B, P.A), t = Math.max(0.15, Math.min(0.85, G.dot(G.sub(p, P.A), d) / G.dot(d, d))); return G.add(P.A, G.mul(d, t)); } return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, d = G.sub(B, A), t = Math.max(0.15, Math.min(0.85, G.dot(G.sub(P.D, A), d) / G.dot(d, d)));
      var Dd = G.add(A, G.mul(d, t)); P.D = Dd; var E = G.add(A, G.mul(G.sub(Cc, A), t));
      H.tri(L, A, B, Cc, C.verde, 0.05);
      if (k === 2) { L.poli([A, Dd, E], { f: C.teal, fo: 0.25 }); L.poli([Dd, B, E], { f: C.ambar, fo: 0.25 }); }
      if (k === 3) { L.poli([A, Dd, E], { f: C.teal, fo: 0.25 }); L.poli([E, Dd, Cc], { f: C.morado, fo: 0.25 }); }
      if (k === 4) { L.poli([Dd, B, E], { f: C.ambar, fo: 0.25 }); L.poli([E, Dd, Cc], { f: C.morado, fo: 0.25 }); L.recta(B, Cc, { c: C.gris, w: 1.2, dash: '5 4' }); }
      L.recta(Dd, E, { c: C.rojo, w: 1.4, dash: '6 5' }); L.seg(Dd, E, { c: C.rojo, w: 2.6 });
      if (k >= 1 && k <= 4) { L.seg(Dd, Cc, { c: C.gris, w: 1.6 }); L.seg(E, B, { c: C.gris, w: 1.6 }); }
      if (k >= 5) { H.res(L, A, Dd, C.teal, { w: 4 }); H.res(L, Dd, B, C.ambar, { w: 4 }); H.res(L, A, E, C.teal, { w: 4 }); H.res(L, E, Cc, C.ambar, { w: 4 }); }
      L.punto(E, { r: 4.5 });
      labs(L, [A, B, Cc], ['A', 'B', 'C']); var cen = H.bar([A, B, Cc]); nom(L, Dd, 'D', cen); nom(L, E, 'E', cen);
      var x = [['AD/DB', v(G.dist(A, Dd) / G.dist(Dd, B), 3), C.teal], ['AE/EC', v(G.dist(A, E) / G.dist(E, Cc), 3), C.teal]];
      if (k === 4) x.push([H.EN ? 'area DBE' : 'área DBE', v(area([Dd, B, E])), C.ambar], [H.EN ? 'area EDC' : 'área EDC', v(area([E, Dd, Cc])), C.morado]);
      if (k >= 6) x.push(['AD/AB', v(t, 3)], ['AE/AC', v(t, 3)]);
      return H.lect(x);
    }
  };

  /* ---------- 6.2.2 · Recíproco de Thales ---------- */
  D['e6-2-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.2, 4.8], B: [0.4, 0.4], C: [8.0, 0.6], D: [2.0, 2.9], E: [6.0, 2.0] },
    valido: valT,
    ajusta: function (k, p, P, G) {
      var X = k === 'D' ? P.B : (k === 'E' ? P.C : null); if (!X) return p;
      var d = G.sub(X, P.A), t = Math.max(0.12, Math.min(0.88, G.dot(G.sub(p, P.A), d) / G.dot(d, d))); return G.add(P.A, G.mul(d, t));
    },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C;
      var tD = G.dot(G.sub(P.D, A), G.sub(B, A)) / G.dot(G.sub(B, A), G.sub(B, A)); tD = Math.max(0.12, Math.min(0.88, tD));
      var Dd = G.add(A, G.mul(G.sub(B, A), tD)); P.D = Dd;
      var Ep = G.add(A, G.mul(G.sub(Cc, A), tD));
      if (k >= 1) P.E = Ep;
      var tE = G.dot(G.sub(P.E, A), G.sub(Cc, A)) / G.dot(G.sub(Cc, A), G.sub(Cc, A)); tE = Math.max(0.12, Math.min(0.88, tE));
      var E = G.add(A, G.mul(G.sub(Cc, A), tE)); P.E = E;
      H.tri(L, A, B, Cc, C.verde, 0.05);
      if (k >= 1) L.recta(Dd, G.add(Dd, G.sub(Cc, B)), { c: C.ambar, w: 1.6, dash: '7 5' });
      if (k >= 2) { L.punto(Ep, { c: C.ambar, r: 5 }); L.texto(Ep, 'E′', { dx: 14, dy: 4, c: C.ambar }); }
      L.seg(Dd, E, { c: C.rojo, w: 2.6 });
      if (k >= 4) L.circ(E, 0.22, { c: C.rojo, w: 2.4 });
      labs(L, [A, B, Cc], ['A', 'B', 'C']); var cen = H.bar([A, B, Cc]); nom(L, Dd, 'D', cen); if (k < 2) nom(L, E, 'E', cen);
      var par = Math.abs(G.cross(G.sub(E, Dd), G.sub(Cc, B))) < 1e-3 * G.dist(B, Cc) * G.dist(Dd, E) * 10;
      return H.lect([['AD/DB', v(tD / (1 - tD), 3)], ['AE/EC', v(tE / (1 - tE), 3)], ['DE ∥ BC', par ? '<b>' + (H.EN ? 'yes' : 'sí') + '</b>' : 'no']]) +
        (k >= 1 ? '<span class="nota">' + (H.EN ? 'From step 1 on, E is placed so that the two ratios are equal (the hypothesis).' : 'Desde el paso 1, E se coloca para que las dos razones sean iguales (la hipótesis).') + '</span>' : '');
    }
  };

  /* ---------- 6.2.3 · Thales general ---------- */
  D['e6-2-3'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { L2: [0.2, 2.2], L3: [0.2, 4.6], A: [1.6, 0.6], C: [3.8, 4.6], A2: [5.2, 0.6], C2: [8.6, 4.6] },
    ajusta: function (k, p, P) { if (k === 'L2' || k === 'L3') return [0.2, Math.max(1.0, Math.min(5.0, p[1]))]; if (k === 'A' || k === 'A2') return [p[0], 0.6]; if (k === 'C' || k === 'C2') return [p[0], P.L3[1]]; return p; },
    valido: function (P) { return P.L3[1] > P.L2[1] + 0.6 && P.L2[1] > 1.1; },
    dibuja: function (L, P, G, k) {
      var y1 = 0.6, y2 = P.L2[1], y3 = P.L3[1]; P.C[1] = y3; P.C2[1] = y3;
      var A = P.A, Cc = P.C, A2 = P.A2, C2 = P.C2;
      var at = function (X, Y, y) { var t = (y - X[1]) / (Y[1] - X[1]); return G.add(X, G.mul(G.sub(Y, X), t)); };
      var B = at(A, Cc, y2), B2 = at(A2, C2, y2);
      [y1, y2, y3].forEach(function (y, i) { L.recta([0, y], [1, y], { c: T, w: 2 }); L.texto([9.2, y], 'ℓ' + ['₁', '₂', '₃'][i], { dy: -10 }); });
      L.recta(A, Cc, { c: C.verde, w: 2 }); L.recta(A2, C2, { c: C.teal, w: 2 });
      var u = G.sub(C2, A2), Bpp = at(A, G.add(A, u), y2), Cpp = at(A, G.add(A, u), y3);
      if (k >= 2) { L.recta(A, G.add(A, u), { c: C.ambar, w: 1.8, dash: '7 5' }); L.punto(Bpp, { c: C.ambar }); L.punto(Cpp, { c: C.ambar }); L.texto(Bpp, 'B″', { dx: 14, dy: -8, c: C.ambar }); L.texto(Cpp, 'C″', { dx: 14, dy: -8, c: C.ambar }); }
      if (k === 3) { L.poli([A, Bpp, B2, A2], { f: C.ambar, fo: 0.15 }); L.poli([Bpp, Cpp, C2, B2], { f: C.morado, fo: 0.15 }); }
      if (k === 4) L.poli([A, Cc, Cpp], { f: C.rojo, fo: 0.15 });
      if (k >= 5 || k === 0) { H.res(L, A, B, C.verde, { w: 4 }); H.res(L, B, Cc, C.ambar, { w: 4 }); H.res(L, A2, B2, C.verde, { w: 4 }); H.res(L, B2, C2, C.ambar, { w: 4 }); }
      [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(function (z) { L.punto(z[0]); L.texto(z[0], z[1], { dx: -12, dy: -8 }); });
      [[A2, 'A′'], [B2, 'B′'], [C2, 'C′']].forEach(function (z) { L.punto(z[0]); L.texto(z[0], z[1], { dx: 14, dy: -8 }); });
      return H.lect([['AB/BC', v(G.dist(A, B) / G.dist(B, Cc), 3)], ['A′B′/B′C′', v(G.dist(A2, B2) / G.dist(B2, C2), 3)]]);
    }
  };

  /* ---------- semejanza: ABC arrastrable, DEF copia a escala ---------- */
  var vistaS = [-0.6, 11, -0.6, 5.4];
  function sem(P, G, k, th) { return copia(P.A, P.B, P.C, k, th, [8.6, 2.4]); }

  /* ---------- 6.3.2 · A-A-A ---------- */
  D['e6-3-2'] = {
    vista: vistaS,
    puntos: { A: [0.4, 0.4], B: [5.4, 0.6], C: [1.6, 4.6] },
    deslizadores: [sl('k', 'k', 0.35, 0.85, 0.6)],
    valido: function (P) { return valT(P) && Math.max(P.A[0], P.B[0], P.C[0]) < 6.2; },
    dibuja: function (L, P, G, k) {
      var kk = P._k || 0.6, S = sem(P, G, kk, 0.35), A = P.A, B = P.B, Cc = P.C;
      var E1 = H.sobreRayo(A, B, G.dist(S[0], S[1])), F1 = H.sobreRayo(A, Cc, G.dist(S[0], S[2]));
      H.tri(L, A, B, Cc, C.verde, 0.07); H.tri(L, S[0], S[1], S[2], C.teal, 0.1);
      [[A, S[0], C.verde], [B, S[1], C.ambar], [Cc, S[2], C.morado]].forEach(function (z, i) {
        var o = [[B, Cc], [A, Cc], [A, B]][i], o2 = [[S[1], S[2]], [S[0], S[2]], [S[0], S[1]]][i];
        an(L, o[0], z[0], o[1], z[2], ''); an(L, o2[0], z[1], o2[1], z[2], '');
      });
      if (k >= 2) { L.poli([A, E1, F1], { f: C.teal, fo: 0.25, c: C.teal, w: 2.2 }); L.punto(E1); L.punto(F1); L.texto(E1, 'E′', { dy: 16 }); L.texto(F1, 'F′', { dx: -14 }); }
      if (k >= 4) { L.recta(E1, F1, { c: C.rojo, w: 1.4, dash: '6 5' }); an(L, A, E1, F1, C.rojo, '', 30); an(L, A, B, Cc, C.rojo, '', 30); }
      if (k >= 5) { H.res(L, A, E1, C.teal, { w: 3.4, op: 0.6 }); H.res(L, A, F1, C.teal, { w: 3.4, op: 0.6 }); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); labs(L, S, ['D', 'E', 'F'], C.teal);
      return H.lect([['DE/AB', v(G.dist(S[0], S[1]) / G.dist(A, B), 3)], ['DF/AC', v(G.dist(S[0], S[2]) / G.dist(A, Cc), 3)], ['EF/BC', v(G.dist(S[1], S[2]) / G.dist(B, Cc), 3)]]);
    }
  };

  /* ---------- 6.3.3 · A-A ---------- */
  D['e6-3-3'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.0, 4.8], B: [0.4, 0.4], C: [8.2, 0.6] },
    deslizadores: [sl('t', 't = AD/AB', 0.2, 0.85, 0.55)],
    valido: valT,
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, t = P._t || 0.55, Dd = G.lerp(A, B, t), E = G.lerp(A, Cc, t);
      if (k === 3) { // triángulo rectángulo con un ángulo agudo común
        var Hh = H.pie(Cc, A, B), Kk = H.pie(B, A, Cc); L.poli([A, Hh, Cc], { f: C.teal, fo: 0.22 }); L.poli([A, Kk, B], { f: C.ambar, fo: 0.18 });
        L.seg(Cc, Hh, { c: C.morado, w: 2.2 }); L.recto(Cc, Hh, A, { r: 10 }); L.seg(B, Kk, { c: C.ambar, w: 2.2 }); L.recto(B, Kk, A, { r: 10 });
      }
      H.tri(L, A, B, Cc, C.verde, 0.07);
      if (k !== 3) { L.poli([A, Dd, E], { f: C.ambar, fo: 0.25, c: C.ambar, w: 2.2 }); L.recta(Dd, E, { c: C.ambar, w: 1.2, dash: '6 5' }); }
      an(L, B, A, Cc, C.verde, '', 28);
      if (k !== 3) { an(L, A, B, Cc, C.teal, ''); an(L, A, Dd, E, C.teal, ''); an(L, A, Cc, B, k >= 1 ? C.rojo : C.morado, ''); an(L, A, E, Dd, k >= 1 ? C.rojo : C.morado, ''); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); if (k !== 3) { var cen = H.bar([A, B, Cc]); nom(L, Dd, 'D', cen); nom(L, E, 'E', cen); }
      return H.lect([['AD/AB', v(t, 3)], ['AE/AC', v(t, 3)], ['DE/BC', v(G.dist(Dd, E) / G.dist(B, Cc), 3)]]);
    }
  };

  /* ---------- 6.3.4 · P-A-P ---------- */
  D['e6-3-4'] = {
    vista: vistaS,
    puntos: { A: [0.4, 0.4], B: [5.4, 0.6], C: [1.6, 4.6] },
    deslizadores: [sl('k', 'k', 0.35, 0.85, 0.6)],
    valido: function (P) { return valT(P) && Math.max(P.A[0], P.B[0], P.C[0]) < 6.2; },
    dibuja: function (L, P, G, k) {
      var kk = P._k || 0.6, S = sem(P, G, kk, -0.3), A = P.A, B = P.B, Cc = P.C;
      var E1 = H.sobreRayo(A, B, G.dist(S[0], S[1])), F1 = H.sobreRayo(A, Cc, G.dist(S[0], S[2]));
      H.tri(L, A, B, Cc, C.verde, 0.07); H.tri(L, S[0], S[1], S[2], C.teal, 0.1);
      an(L, B, A, Cc, C.verde, ''); an(L, S[1], S[0], S[2], C.verde, '');
      H.tic(L, S[0], S[1], 1, C.teal); H.tic(L, S[0], S[2], 2, C.teal);
      if (k >= 1) { L.poli([A, E1, F1], { f: C.teal, fo: k === 2 ? 0.3 : 0.18, c: C.teal, w: 2.2 }); L.punto(E1); L.punto(F1); L.texto(E1, 'E′', { dy: 16 }); L.texto(F1, 'F′', { dx: -14 }); H.tic(L, A, E1, 1, C.teal); H.tic(L, A, F1, 2, C.teal); }
      if (k >= 3) { L.recta(E1, F1, { c: C.rojo, w: 1.4, dash: '6 5' }); }
      if (k >= 4) { an(L, A, E1, F1, C.rojo, '', 26); an(L, A, B, Cc, C.rojo, '', 26); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); labs(L, S, ['D', 'E', 'F'], C.teal);
      return H.lect([['DE/AB', v(G.dist(S[0], S[1]) / G.dist(A, B), 3)], ['DF/AC', v(G.dist(S[0], S[2]) / G.dist(A, Cc), 3)], ['∠A = ∠D', v(G.angEn(B, A, Cc), 1) + '°']]);
    }
  };

  /* ---------- 6.3.5 · P-P-P ---------- */
  D['e6-3-5'] = {
    vista: vistaS,
    puntos: { A: [0.4, 0.4], B: [5.4, 0.6], C: [1.6, 4.6] },
    deslizadores: [sl('k', 'k', 0.35, 0.85, 0.6)],
    valido: function (P) { return valT(P) && Math.max(P.A[0], P.B[0], P.C[0]) < 6.2; },
    dibuja: function (L, P, G, k) {
      var kk = P._k || 0.6, S = sem(P, G, kk, 2.6), A = P.A, B = P.B, Cc = P.C;
      var E1 = G.lerp(A, B, kk), F1 = G.lerp(A, Cc, kk);
      H.tri(L, A, B, Cc, C.verde, 0.07); H.tri(L, S[0], S[1], S[2], C.teal, 0.1);
      H.tic(L, S[0], S[1], 1, C.teal); H.tic(L, S[1], S[2], 2, C.teal); H.tic(L, S[0], S[2], 3, C.teal);
      if (k >= 1) { L.poli([A, E1, F1], { f: C.teal, fo: 0.18, c: C.teal, w: 2.2 }); L.punto(E1); L.punto(F1); L.texto(E1, 'E′', { dy: 16 }); L.texto(F1, 'F′', { dx: -14 }); H.tic(L, A, E1, 1, C.teal); H.tic(L, A, F1, 3, C.teal); }
      if (k >= 2) { H.res(L, E1, F1, C.rojo, { w: 3.6 }); H.tic(L, E1, F1, 2, C.rojo); }
      if (k >= 3) { L.poli([A, E1, F1], { f: C.teal, fo: 0.32 }); L.poli(S, { f: C.teal, fo: 0.32 }); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); labs(L, S, ['D', 'E', 'F'], C.teal);
      return H.lect([['DE/AB', v(G.dist(S[0], S[1]) / G.dist(A, B), 3)], ['EF/BC', v(G.dist(S[1], S[2]) / G.dist(B, Cc), 3)], ['DF/AC', v(G.dist(S[0], S[2]) / G.dist(A, Cc), 3)]]) +
        '<span class="nota">' + (H.EN ? 'DEF is turned upside down: similarity does not care about position.' : 'DEF está girado: la semejanza no depende de la posición.') + '</span>';
    }
  };

  /* ---------- 6.3.6 · Elementos homólogos ---------- */
  D['e6-3-6'] = {
    vista: vistaS,
    puntos: { A: [1.4, 4.6], B: [0.2, 0.4], C: [5.6, 0.6] },
    deslizadores: [sl('k', 'k', 0.3, 0.9, 0.55)],
    valido: function (P) { return valT(P) && Math.max(P.A[0], P.B[0], P.C[0]) < 6.2; },
    dibuja: function (L, P, G, k) {
      var kk = P._k || 0.55, S = copia(P.A, P.B, P.C, kk, 0, [8.8, 1.8]), A = P.A, B = P.B, Cc = P.C;
      var Ha = H.pie(A, B, Cc), Hd = H.pie(S[0], S[1], S[2]);
      H.tri(L, A, B, Cc, C.verde, k >= 4 ? 0.22 : 0.07); H.tri(L, S[0], S[1], S[2], C.teal, k >= 4 ? 0.25 : 0.1);
      L.seg(A, Ha, { c: C.morado, w: 2.4 }); L.seg(S[0], Hd, { c: C.morado, w: 2.4 }); L.recto(A, Ha, Cc, { r: 9 }); L.recto(S[0], Hd, S[2], { r: 8 });
      if (k === 1) { L.poli([A, B, Ha], { f: C.morado, fo: 0.2 }); L.poli([S[0], S[1], Hd], { f: C.morado, fo: 0.2 }); an(L, A, B, Cc, C.ambar, ''); an(L, S[0], S[1], S[2], C.ambar, ''); }
      if (k === 2) { var M1 = G.mid(B, Cc), M2 = G.mid(S[1], S[2]); L.seg(A, M1, { c: C.ambar, w: 2.2 }); L.seg(S[0], M2, { c: C.ambar, w: 2.2 }); }
      if (k === 3) { H.res(L, A, B, C.rojo, { w: 3 }); H.res(L, B, Cc, C.rojo, { w: 3 }); H.res(L, Cc, A, C.rojo, { w: 3 }); H.res(L, S[0], S[1], C.rojo, { w: 3 }); H.res(L, S[1], S[2], C.rojo, { w: 3 }); H.res(L, S[2], S[0], C.rojo, { w: 3 }); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); labs(L, S, ['D', 'E', 'F'], C.teal);
      var p1 = G.dist(A, B) + G.dist(B, Cc) + G.dist(A, Cc), p2 = p1 * kk;
      return H.lect([['k', v(kk)], [H.EN ? 'heights' : 'alturas', v(G.dist(S[0], Hd) / G.dist(A, Ha), 3), C.morado], [H.EN ? 'perimeters' : 'perímetros', v(p2 / p1, 3), C.rojo], [H.EN ? 'areas' : 'áreas', v(area(S) / area([A, B, Cc]), 3)], ['k²', v(kk * kk, 3)]]);
    }
  };

  /* ---------- 6.4.1 · Bisectriz interior ---------- */
  D['e6-4-1'] = {
    vista: [-0.6, 10, -0.6, 7.2], H: 470,
    puntos: { A: [2.2, 2.6], B: [0.2, 0.4], C: [6.6, 0.4] },
    valido: function (P, G) { if (!valT(P)) return false; var u = G.mul(G.sub(P.B, P.A), 1 / G.dist(P.A, P.B)), E = G.sub(P.A, G.mul(u, G.dist(P.A, P.C))); return E[0] > -0.5 && E[0] < 9.8 && E[1] < 7 && E[1] > -0.5; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, u = G.mul(G.sub(B, A), 1 / G.dist(A, B)), w = G.mul(G.sub(Cc, A), 1 / G.dist(A, Cc));
      var Dd = H.corte(A, G.add(A, G.add(u, w)), B, Cc), E = G.sub(A, G.mul(u, G.dist(A, Cc)));
      H.tri(L, A, B, Cc, C.verde, 0.06);
      L.seg(A, Dd, { c: C.rojo, w: 2.6 }); an(L, B, A, Dd, C.rojo, '', 26); an(L, Dd, A, Cc, C.rojo, '', 32);
      if (k >= 1) { L.seg(A, E, { c: C.gris, w: 1.6, dash: '6 4' }); L.seg(E, Cc, { c: C.teal, w: 2.4 }); L.punto(E, { c: C.teal, r: 5 }); L.texto(E, 'E', { dx: -12, c: C.teal }); }
      if (k >= 2) { an(L, A, E, Cc, C.ambar, '', 26); an(L, A, Cc, E, C.ambar, '', 26); }
      if (k >= 3) { H.tic(L, A, E, 1, C.teal); H.tic(L, A, Cc, 1, C.teal); L.poli([A, E, Cc], { f: C.teal, fo: 0.14 }); }
      if (k >= 4) { L.poli([B, E, Cc], { f: C.ambar, fo: 0.08 }); H.res(L, B, Dd, C.morado, { w: 4, op: 0.6 }); H.res(L, Dd, Cc, C.ambar, { w: 4, op: 0.6 }); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); L.punto(Dd); L.texto(Dd, 'D', { dy: 18 });
      return H.lect([['BD/DC', v(G.dist(B, Dd) / G.dist(Dd, Cc), 3)], ['AB/AC', v(G.dist(A, B) / G.dist(A, Cc), 3)], ['AE', v(G.dist(A, E))], ['AC', v(G.dist(A, Cc))]]);
    }
  };

  /* ---------- 6.4.2 · Recíproco ---------- */
  D['e6-4-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [2.6, 4.4], B: [0.2, 0.4], C: [8.4, 0.4], D: [5.0, 0.4] },
    valido: function (P) { return valT(P); },
    ajusta: function (k, p, P, G) { if (k === 'D') { var d = G.sub(P.C, P.B), t = Math.max(0.08, Math.min(0.92, G.dot(G.sub(p, P.B), d) / G.dot(d, d))); return G.add(P.B, G.mul(d, t)); } return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, u = G.mul(G.sub(B, A), 1 / G.dist(A, B)), w = G.mul(G.sub(Cc, A), 1 / G.dist(A, Cc));
      var D1 = H.corte(A, G.add(A, G.add(u, w)), B, Cc);
      var d = G.sub(Cc, B), t = Math.max(0.08, Math.min(0.92, G.dot(G.sub(P.D, B), d) / G.dot(d, d))); var Dd = G.add(B, G.mul(d, t));
      if (k >= 2) Dd = D1; P.D = Dd;
      H.tri(L, A, B, Cc, C.verde, 0.06);
      if (k >= 1) { L.seg(A, D1, { c: C.rojo, w: 2.2, dash: '6 4' }); an(L, B, A, D1, C.rojo, '', 24); an(L, D1, A, Cc, C.rojo, '', 30); L.punto(D1, { c: C.rojo }); L.texto(D1, 'D′', { dx: -14, dy: 14, c: C.rojo }); }
      L.seg(A, Dd, { c: C.teal, w: 2.4 });
      labs(L, [A, B, Cc], ['A', 'B', 'C']); L.texto(Dd, 'D', { dx: 10, dy: 16 });
      return H.lect([['BD/DC', v(G.dist(B, Dd) / G.dist(Dd, Cc), 3)], ['AB/AC', v(G.dist(A, B) / G.dist(A, Cc), 3)], ['∠BAD', v(G.angEn(B, A, Dd), 1) + '°'], ['∠DAC', v(G.angEn(Dd, A, Cc), 1) + '°']]);
    }
  };

  /* ---------- 6.4.3 · Bisectriz exterior ---------- */
  D['e6-4-3'] = {
    vista: [-0.6, 15.4, -1.2, 5.2], H: 300,
    puntos: { A: [4.6, 2.8], B: [0.4, 0.4], C: [5.6, 0.4] },
    valido: function (P, G) { var r = G.dist(P.A, P.B) / G.dist(P.A, P.C); if (!valT(P) || Math.abs(r - 1) < 0.15) return false; var u = G.mul(G.sub(P.B, P.A), 1 / G.dist(P.A, P.B)), w = G.mul(G.sub(P.C, P.A), 1 / G.dist(P.A, P.C)); var X = H.corte(P.A, G.add(P.A, G.sub(w, u)), P.B, P.C); return X && X[0] > -0.4 && X[0] < 15.2; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, u = G.mul(G.sub(B, A), 1 / G.dist(A, B)), w = G.mul(G.sub(Cc, A), 1 / G.dist(A, Cc));
      var ext = G.sub(w, u), D2 = H.corte(A, G.add(A, ext), B, Cc), E = G.add(A, G.mul(u, G.dist(A, Cc)));
      L.recta(B, Cc, { c: C.gris, w: 1.2 }); L.seg(A, G.sub(A, G.mul(u, 2)), { c: C.gris, w: 1.4, dash: '5 4' });
      H.tri(L, A, B, Cc, C.verde, 0.06);
      L.recta(A, G.add(A, ext), { c: C.rojo, w: 1.4, dash: '6 5' }); L.seg(A, D2, { c: C.rojo, w: 2.4 });
      if (k >= 1) { L.seg(Cc, E, { c: C.teal, w: 2.4 }); L.punto(E, { c: C.teal, r: 5 }); L.texto(E, 'E', { dx: -12, c: C.teal }); }
      if (k >= 2) { H.tic(L, A, E, 1, C.teal); H.tic(L, A, Cc, 1, C.teal); L.poli([A, E, Cc], { f: C.teal, fo: 0.18 }); }
      if (k >= 3) { H.res(L, D2, B, C.morado, { w: 3.4, op: 0.5 }); H.res(L, D2, Cc, C.ambar, { w: 3.4, op: 0.6 }); }
      labs(L, [A, B, Cc], ['A', 'B', 'C']); L.punto(D2, { c: C.rojo, r: 5 }); L.texto(D2, 'D′', { dy: 18, c: C.rojo });
      return H.lect([["D′B/D′C", v(G.dist(D2, B) / G.dist(D2, Cc), 3)], ['AB/AC', v(G.dist(A, B) / G.dist(A, Cc), 3)]]);
    }
  };

  /* ---------- triángulo rectángulo en C sobre la circunferencia de diámetro AB ---------- */
  function recto(P, G) { var M = G.mid(P.A, P.B), r = G.dist(P.A, P.B) / 2, d = G.sub(P.C, M); if (d[1] < 0.2) d[1] = 0.2; P.C = G.add(M, G.mul(d, r / G.norm(d))); }
  var ajRecto = function (k, p, P, G) { if (k === 'A' || k === 'B') return [p[0], 0.4]; if (k === 'C') { var M = G.mid(P.A, P.B); return H.sobreRayo(M, p, G.dist(P.A, P.B) / 2); } return p; };

  /* ---------- 6.5.1 · Relaciones métricas ---------- */
  D['e6-5-1'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.4, 0.4], B: [8.4, 0.4], C: [2.6, 3.5] },
    ajusta: ajRecto, valido: function (P) { return P.B[0] > P.A[0] + 2; },
    dibuja: function (L, P, G, k) {
      recto(P, G); var A = P.A, B = P.B, Cc = P.C, Hh = [Cc[0], 0.4];
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), h = Cc[1] - 0.4, m = Hh[0] - A[0], n = B[0] - Hh[0];
      if (k === 1 || k === 3) L.poli([A, Cc, Hh], { f: C.teal, fo: 0.25 });
      if (k === 2 || k === 3) L.poli([Cc, B, Hh], { f: C.ambar, fo: 0.25 });
      H.tri(L, A, B, Cc, C.verde, k === 1 || k === 2 ? 0.12 : 0.05); L.recto(A, Cc, B, { r: 11 });
      L.seg(Cc, Hh, { c: C.morado, w: 2.4 }); L.recto(Cc, Hh, B, { r: 9 });
      if (k === 1) { an(L, Cc, A, B, C.rojo, '', 26); }
      if (k === 2) { an(L, A, B, Cc, C.rojo, '', 26); }
      if (k === 3) { an(L, Cc, A, Hh, C.rojo, '', 24); an(L, Hh, Cc, B, C.rojo, '', 24); }
      if (k >= 4 && k <= 5) { H.res(L, A, Hh, C.teal, { w: 4, op: 0.6 }); H.res(L, Hh, B, C.ambar, { w: 4, op: 0.6 }); }
      L.texto(G.mid(A, Hh), 'm', { dy: 16, c: C.teal }); L.texto(G.mid(Hh, B), 'n', { dy: 16, c: C.ambar }); L.texto(G.mid(Cc, Hh), 'h', { dx: 10, c: C.morado });
      L.texto(G.mid(A, Cc), 'b', { dx: -10, dy: -8 }); L.texto(G.mid(B, Cc), 'a', { dx: 10, dy: -8 });
      L.texto(A, 'A', { dx: -12, dy: 12 }); L.texto(B, 'B', { dx: 12, dy: 12 }); L.texto(Cc, 'C', { dy: -16 }); L.texto(Hh, 'H', { dy: 18 });
      var x = [];
      if (k <= 3) x = [['m', v(m)], ['n', v(n)], ['h', v(h)], ['c', v(c)]];
      if (k === 4) x = [['b²', v(b * b)], ['mc', v(m * c)], ['a²', v(a * a)], ['nc', v(n * c)]];
      if (k === 5) x = [['h²', v(h * h)], ['mn', v(m * n)]];
      if (k === 6) x = [['ab', v(a * b)], ['ch', v(c * h)]];
      return H.lect(x);
    }
  };

  /* ---------- 6.5.2 · Pitágoras (la figura de Euclides) ---------- */
  D['e6-5-2'] = {
    vista: [-4.4, 8.4, -6.6, 6.0], H: 520,
    puntos: { A: [0, 0], B: [5.0, 0], C: [1.6, 2.1] },
    ajusta: function (k, p, P, G) { if (k === 'A') return [0, 0]; if (k === 'B') return [Math.max(3, Math.min(6, p[0])), 0]; var M = G.mid(P.A, P.B); return H.sobreRayo(M, p[1] < 0.2 ? [p[0], 0.2] : p, G.dist(P.A, P.B) / 2); },
    dibuja: function (L, P, G, k) {
      recto(P, G); var A = P.A, B = P.B, Cc = P.C, c = G.dist(A, B), Hh = [Cc[0], 0];
      var sq = function (X, Y) { var d = G.sub(Y, X), n = [d[1], -d[0]]; return [X, Y, G.add(Y, n), G.add(X, n)]; };
      var Sb = sq(Cc, A), Sa = sq(B, Cc), Sc = [A, [0, -c], [c, -c], B];
      L.poli(Sb, { f: C.teal, fo: 0.25, c: C.teal, w: 1.8 }); L.poli(Sa, { f: C.ambar, fo: 0.25, c: C.ambar, w: 1.8 });
      L.poli(Sc, { f: 'none', c: C.morado, w: 1.8 });
      if (k >= 2) L.poli([A, Hh, [Hh[0], -c], [0, -c]], { f: C.teal, fo: 0.3 });
      if (k >= 3) L.poli([Hh, B, [c, -c], [Hh[0], -c]], { f: C.ambar, fo: 0.3 });
      if (k >= 1) { L.seg(Cc, [Hh[0], -c], { c: C.gris, w: 1.4, dash: '5 4' }); L.punto(Hh); L.texto(Hh, 'H', { dx: 10, dy: 14 }); }
      H.tri(L, A, B, Cc, C.verde, 0.15); L.recto(A, Cc, B, { r: 10 });
      L.texto(H.bar(Sb), 'b²', { c: C.teal, size: 18, it: false, bold: true }); L.texto(H.bar(Sa), 'a²', { c: '#8a5600', size: 18, it: false, bold: true });
      if (k >= 2) L.texto([Hh[0] / 2, -c / 2], 'mc', { c: C.teal, size: 16, it: false, bold: true });
      if (k >= 3) L.texto([(Hh[0] + c) / 2, -c / 2], 'nc', { c: '#8a5600', size: 16, it: false, bold: true });
      L.texto(A, 'A', { dx: -12, dy: 8 }); L.texto(B, 'B', { dx: 12, dy: 8 }); L.texto(Cc, 'C', { dy: -14 });
      var a = G.dist(B, Cc), b = G.dist(A, Cc);
      return H.lect([['a²', v(a * a), C.ambar], ['b²', v(b * b), C.teal], ['a² + b²', v(a * a + b * b)], ['c²', v(c * c), C.morado]]);
    }
  };

  /* ---------- 6.5.3 · Recíproco de Pitágoras ---------- */
  D['e6-5-3'] = {
    vista: [-0.6, 13.4, -0.6, 5.0], H: 330,
    puntos: { A: [0.4, 0.4], B: [6.0, 0.4], C: [2.0, 3.6] },
    valido: function (P) { return valT(P) && P.C[1] > 0.6 && P.B[0] < 6.4; },
    dibuja: function (L, P, G, k) {
      if (k >= 1) recto(P, G);
      var A = P.A, B = P.B, Cc = P.C, a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B);
      H.tri(L, A, B, Cc, C.verde, k >= 3 ? 0.2 : 0.07);
      an(L, A, Cc, B, k >= 3 ? C.rojo : C.morado, '', 24);
      if (k >= 1) { // DEF rectángulo en F con catetos a y b, a la derecha
        var F = [7.2, 0.4], E = [7.2 + Math.min(a, 4), 0.4], Dd = [7.2, 0.4 + b];
        E = [7.2 + a, 0.4];
        var s = Math.min(1, 4.0 / Math.max(a, 0.1)); // la figura se reduce si no cabe
        H.tri(L, Dd, E, F, C.teal, k >= 3 ? 0.2 : 0.1); L.recto(Dd, F, E, { r: 10 });
        if (k >= 2) H.res(L, Dd, E, C.rojo, { w: 3.4 });
        L.texto(F, 'F', { dx: -10, dy: 12 }); L.texto(E, 'E', { dx: 10, dy: 12 }); L.texto(Dd, 'D', { dy: -14 });
      }
      labs(L, [A, B, Cc], ['A', 'B', 'C']);
      return H.lect([['a² + b²', v(a * a + b * b)], ['c²', v(c * c)], ['∠C', v(G.angEn(A, Cc, B), 1) + '°']]) +
        (k >= 1 ? '<span class="nota">' + (H.EN ? 'From step 1 on, C moves so that c² = a² + b².' : 'Desde el paso 1, C se mueve de modo que c² = a² + b².') + '</span>' : '');
    }
  };

  /* ---------- 6.6.1 · Proyección de un lado ---------- */
  D['e6-6-1'] = {
    vista: [-3.4, 9.4, -0.6, 5.0],
    puntos: { A: [2.0, 0.4], B: [8.4, 0.4], C: [3.6, 3.6] },
    valido: function (P) { return P.C[1] > 0.8 && P.B[0] > P.A[0] + 1.5; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Hh = [Cc[0], 0.4], h = Cc[1] - 0.4, x = Math.abs(Cc[0] - A[0]);
      var agudo = Cc[0] > A[0] + 0.02, obtuso = Cc[0] < A[0] - 0.02;
      L.recta(A, B, { c: C.gris, w: 1.2 });
      H.tri(L, A, B, Cc, C.verde, 0.07);
      L.seg(Cc, Hh, { c: C.morado, w: 2.4, dash: '6 4' }); L.recto(Cc, Hh, B, { r: 9 });
      H.res(L, A, Hh, C.ambar, { w: 4, op: 0.7 }); L.texto(G.mid(A, Hh), 'x', { dy: 16, c: C.ambar });
      if (k === 2 && agudo || k === 3 && obtuso) { L.poli([A, Hh, Cc], { f: C.teal, fo: 0.22 }); L.poli([B, Hh, Cc], { f: C.ambar, fo: 0.18 }); }
      an(L, B, A, Cc, agudo ? C.teal : (obtuso ? C.rojo : C.morado), '', 24);
      labs(L, [A, B, Cc], ['A', 'B', 'C']); L.texto(Hh, 'H', { dy: 18 }); L.texto(G.mid(Cc, Hh), 'h', { dx: 10, c: C.morado });
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B);
      var caso = agudo ? (H.EN ? 'acute: a² = b² + c² − 2cx' : 'agudo: a² = b² + c² − 2cx') : (obtuso ? (H.EN ? 'obtuse: a² = b² + c² + 2cx' : 'obtuso: a² = b² + c² + 2cx') : (H.EN ? 'right: a² = b² + c²' : 'recto: a² = b² + c²'));
      var rhs = b * b + c * c + (agudo ? -2 : (obtuso ? 2 : 0)) * c * x;
      return H.lect([['∠A', v(G.angEn(B, A, Cc), 1) + '°'], [H.EN ? 'case' : 'caso', '<b>' + caso + '</b>'], ['a²', v(a * a)], [H.EN ? 'formula' : 'fórmula', v(rhs)]]);
    }
  };

  /* ---------- 6.6.2 · Desigualdades cuadráticas ---------- */
  D['e6-6-2'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.6, 0.4], B: [8.2, 0.4], C: [3.0, 2.6] },
    valido: function (P) { return P.C[1] > 0.5; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0.4]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(A, B), r = G.dist(A, B) / 2;
      L.circ(M, r, { c: C.teal, w: 1.4, dash: '6 5', f: C.teal, fo: 0.04 });
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), g = G.angEn(A, Cc, B);
      var tipo = Math.abs(g - 90) < 0.6 ? 1 : (g < 90 ? 0 : 2), col = [C.teal, C.morado, C.rojo][tipo];
      H.tri(L, A, B, Cc, C.verde, 0.08); an(L, A, Cc, B, col, '', 26);
      labs(L, [A, B, Cc], ['A', 'B', 'C']);
      var nomb = [H.EN ? 'acute' : 'agudo', H.EN ? 'right' : 'recto', H.EN ? 'obtuse' : 'obtuso'][tipo], rel = ['<', '=', '>'][tipo];
      return H.lect([['∠C', v(g, 1) + '° (' + nomb + ')', col], ['c²', v(c * c)], ['a² + b²', v(a * a + b * b)], ['c² ' + rel + ' a² + b²', '']]) +
        '<span class="nota">' + (H.EN ? 'C outside the circle with diameter AB: acute; on it: right; inside: obtuse.' : 'C fuera de la circunferencia de diámetro AB: agudo; sobre ella: recto; dentro: obtuso.') + '</span>';
    }
  };

  /* ---------- 6.6.4 · Ley del paralelogramo ---------- */
  D['e6-6-4'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.6, 0.6], B: [5.6, 0.6], D: [2.2, 3.8] },
    valido: function (P, G) { var Cc = G.sub(G.add(P.B, P.D), P.A); return Math.abs(G.cross(G.sub(P.B, P.A), G.sub(P.D, P.A))) > 2 && Cc[0] < 9.2 && Cc[1] < 4.8 && P.D[0] > P.A[0] + 0.2; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0.6]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Dd = P.D, Cc = G.sub(G.add(B, Dd), A), Hh = [Dd[0], 0.6], K = [Cc[0], 0.6];
      L.recta(A, B, { c: C.gris, w: 1.2 });
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: 0.06, c: T, w: 2.2 });
      if (k >= 1) { L.seg(Dd, Hh, { c: C.morado, w: 2, dash: '5 4' }); L.seg(Cc, K, { c: C.morado, w: 2, dash: '5 4' }); L.recto(Dd, Hh, B, { r: 8 }); L.recto(Cc, K, B, { r: 8 }); H.res(L, A, Hh, C.ambar, { w: 4, op: 0.7 }); H.res(L, B, K, C.ambar, { w: 4, op: 0.7 }); L.texto(Hh, 'H', { dy: 16 }); L.texto(K, 'K', { dy: 16 }); }
      if (k === 1) { L.poli([A, Hh, Dd], { f: C.ambar, fo: 0.2 }); L.poli([B, K, Cc], { f: C.ambar, fo: 0.2 }); }
      if (k === 2 || k >= 4) L.seg(B, Dd, { c: C.teal, w: 2.6 });
      if (k === 3 || k >= 4) L.seg(A, Cc, { c: C.rojo, w: 2.6 });
      if (k === 2) L.poli([A, B, Dd], { f: C.teal, fo: 0.16 });
      if (k === 3) L.poli([A, B, Cc], { f: C.rojo, fo: 0.12 });
      var cen = H.bar([A, B, Cc, Dd]); nom(L, A, 'A', cen); nom(L, B, 'B', cen); nom(L, Cc, 'C', cen); nom(L, Dd, 'D', cen);
      var ab = G.dist(A, B), bc = G.dist(B, Cc), ac = G.dist(A, Cc), bd = G.dist(B, Dd);
      return H.lect([['AC² + BD²', v(ac * ac + bd * bd)], ['2(AB² + BC²)', v(2 * (ab * ab + bc * bc))], ['x = AH = BK', v(Math.abs(Dd[0] - A[0]))]]);
    }
  };

  /* ---------- 6.6.5 · Apolonio ---------- */
  D['e6-6-5'] = {
    vista: [-0.6, 9.4, -3.6, 5.0], H: 430,
    puntos: { A: [3.0, 4.4], B: [0.6, 0.6], C: [7.8, 0.6] },
    valido: function (P, G) { var M = G.mid(P.B, P.C), Dd = G.sub(G.mul(M, 2), P.A); return valT(P) && Dd[1] > -3.4 && Dd[0] > -0.4 && Dd[0] < 9.2; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, M = G.mid(B, Cc), Dd = G.sub(G.mul(M, 2), A);
      if (k >= 1) { L.poli([A, B, Dd, Cc], { f: C.ambar, fo: 0.12, c: C.ambar, w: 2 }); L.punto(Dd, { c: C.ambar, r: 5 }); L.texto(Dd, 'D', { dy: 16, c: C.ambar }); }
      H.tri(L, A, B, Cc, C.verde, 0.08);
      L.seg(A, M, { c: C.rojo, w: 2.6 }); if (k >= 1) { L.seg(M, Dd, { c: C.rojo, w: 2.2, dash: '6 4' }); H.tic(L, A, M, 1, C.rojo); H.tic(L, M, Dd, 1, C.rojo); }
      if (k >= 2) { H.tic(L, B, M, 2); H.tic(L, M, Cc, 2); }
      L.punto(M); L.texto(M, 'M', { dx: 12, dy: 12 });
      labs(L, [A, B, Cc], ['A', 'B', 'C']);
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), m = G.dist(A, M);
      return H.lect([['mₐ', v(m), C.rojo], ['√((2b² + 2c² − a²)/4)', v(Math.sqrt((2 * b * b + 2 * c * c - a * a) / 4))], ['a² + 4mₐ²', v(a * a + 4 * m * m)], ['2b² + 2c²', v(2 * b * b + 2 * c * c)]]);
    }
  };

  /* ---------- 6.6.6 · Herón ---------- */
  D['e6-6-6'] = {
    vista: [-0.6, 9.4, -0.6, 5.0],
    puntos: { A: [0.6, 0.6], B: [8.2, 0.6], C: [3.0, 4.0] },
    valido: function (P) { return valT(P) && P.C[1] > 1 && P.C[0] > P.A[0] && P.C[0] < P.B[0]; },
    ajusta: function (k, p) { if (k === 'A' || k === 'B') return [p[0], 0.6]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Hh = [Cc[0], 0.6];
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), s = (a + b + c) / 2, x = (b * b + c * c - a * a) / (2 * c), h2 = b * b - x * x;
      H.tri(L, A, B, Cc, C.verde, k >= 5 ? 0.2 : 0.07);
      if (k >= 1) { L.seg(Cc, Hh, { c: C.morado, w: 2.4, dash: '6 4' }); L.recto(Cc, Hh, B, { r: 9 }); H.res(L, A, Hh, C.ambar, { w: 4, op: 0.7 }); L.texto(G.mid(A, Hh), 'x', { dy: 16, c: C.ambar }); L.texto(Hh, 'H', { dy: 16 }); }
      if (k >= 2) L.texto(G.mid(Cc, Hh), 'h', { dx: 10, c: C.morado });
      L.texto(G.mid(B, Cc), 'a', { dx: 10, dy: -6 }); L.texto(G.mid(A, Cc), 'b', { dx: -10, dy: -6 }); L.texto(G.mid(A, B), 'c', { dy: 16 });
      labs(L, [A, B, Cc], ['A', 'B', 'C']);
      var x2 = [['a', v(a)], ['b', v(b)], ['c', v(c)], ['s', v(s)]];
      if (k === 1) x2.push(['x', v(x)]);
      if (k === 2) x2.push(['h²', v(h2)]);
      if (k >= 3 && k <= 4) x2.push(['4c²h²', v(4 * c * c * h2)], ['16s(s−a)(s−b)(s−c)', v(16 * s * (s - a) * (s - b) * (s - c))]);
      if (k >= 5) x2.push([H.EN ? 'Heron' : 'Herón', v(Math.sqrt(s * (s - a) * (s - b) * (s - c)))], ['c·h/2', v(c * Math.sqrt(h2) / 2)]);
      return H.lect(x2);
    }
  };
})();
