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
    // vista 3D ortográfica: giro az (grados) alrededor de z, inclinación el (grados)
    esp: function (az, el) {
      var a = (az === undefined ? 35 : az) * Math.PI / 180, e = (el === undefined ? 22 : el) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
      function p(q) { var x = q[0] * ca - q[1] * sa, y = q[0] * sa + q[1] * ca; return [x, q[2] * ce + y * se]; }
      function prof(q) { return q[0] * sa + q[1] * ca; }
      return {
        p: p, prof: prof,
        add: function (u, v) { return [u[0] + v[0], u[1] + v[1], u[2] + v[2]]; }, sub: function (u, v) { return [u[0] - v[0], u[1] - v[1], u[2] - v[2]]; },
        mul: function (u, t) { return [u[0] * t, u[1] * t, u[2] * t]; }, dot: function (u, v) { return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; },
        cruz: function (u, v) { return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; },
        norm: function (u) { return Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); },
        ejes: function (L, n, o) {
          o = o || {}; var c = o.c || '#8a958f', ns = ['x', 'y', 'z'];
          [[n, 0, 0], [0, n, 0], [0, 0, n]].forEach(function (q, i) { L.seg(p(q.map(function (z) { return -0.25 * z; })), p([0, 0, 0]), { c: c, w: 1, dash: '3 4' }); L.flecha(p([0, 0, 0]), p(q), { c: c, w: 1.3 }); L.texto(p(q.map(function (z) { return 1.08 * z; })), ns[i], { c: '#6a756f' }); });
        }
      };
    },
    // lectura: pares [texto, valor, color]
    lect: function (items) {
      return items.map(function (it) { return '<span>' + (it[2] ? '<b style="color:' + it[2] + '">' + it[0] + '</b>' : it[0]) + (it[1] !== undefined ? ' = ' + it[1] : '') + '</span>'; }).join('');
    },
    EN: EN
  };

  /* ---------- motor ---------- */
  function Demo(el, def) {
    var filas = [].slice.call(el.querySelectorAll('.dpasos li'));
    var n = filas.length - 1, k = 0, guiada = el.classList.contains('guiada');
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
      if (prog) prog.textContent = k === 0 ? (EN ? 'Hypothesis' : 'Hipótesis') : (k === n ? (EN ? 'End of proof' : 'Fin de la prueba') : (EN ? 'Step ' : 'Paso ') + k + (EN ? ' of ' : ' de ') + n);
      if (bAnt) bAnt.disabled = k === 0;
      if (bSig) { bSig.disabled = k === n; }
      el.classList.toggle('fin', k === n);
      ap.dibuja();
      var f = filas[k];
      if (guiada) {
        if (f && el._usado) { var rb = f.getBoundingClientRect(), fig = el.querySelector('.gfig').getBoundingClientRect(), techo = (getComputedStyle(el.querySelector('.gfig')).position === 'sticky' && fig.width > el.getBoundingClientRect().width * 0.8) ? fig.bottom : 70;
          if (rb.top < techo || rb.bottom > window.innerHeight - 10) window.scrollBy({ top: rb.top - techo - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      } else if (f && el._usado && f.scrollIntoView) {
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
    var det = el.closest('details');
    if (det) det.addEventListener('toggle', function () { if (det.open) ap.dibuja(); });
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

/* Demostraciones interactivas · Capítulos 0 y 1 (lógica y demostraciones) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function sl(nm, et, mn, mx, va, pa, dec) { return { nombre: nm, etiqueta: et, min: mn, max: mx, valor: va, paso: pa || 1, formato: function (x) { return G.fmt(x, dec === undefined ? (pa && pa < 1 ? 1 : 0) : dec); } }; }
  function val(P, k, d) { return P['_' + k] === undefined ? d : P['_' + k]; }
  function tx(L, X, t, o) { o = o || {}; o.it = o.it === undefined ? false : o.it; L.texto(X, t, o); }
  function caja(L, x0, y0, w, h, c, fo) { L.poli([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], { f: c, fo: fo === undefined ? 0.25 : fo, c: c, w: 1 }); }
  var V = H.EN ? 'T' : 'V', F = 'F';

  /* ---------- 0.2.2 · Equivalencias fundamentales (tabla de verdad) ---------- */
  D['e0-2-2'] = {
    vista: [0, 16, -0.4, 5.6], H: 300, puntos: {},
    deslizadores: [sl('p', 'p', 0, 1, 1), sl('q', 'q', 0, 1, 0)],
    dibuja: function (L, P, G, k) {
      var pv = val(P, 'p', 1), qv = val(P, 'q', 0), filas = [[1, 1], [1, 0], [0, 1], [0, 0]];
      var cols = [['p', function (p) { return p; }, 0], ['q', function (p, q) { return q; }, 0], ['¬p', function (p) { return !p; }, 1], ['¬q', function (p, q) { return !q; }, 1],
        ['p → q', function (p, q) { return !p || q; }, 2], ['¬q → ¬p', function (p, q) { return q || !p; }, 2], ['¬(p → q)', function (p, q) { return p && !q; }, 3], ['p ∧ ¬q', function (p, q) { return p && !q; }, 3]];
      var cw = 2, x0 = 0;
      cols.forEach(function (c, j) {
        if (c[2] > k) return;
        var x = x0 + j * cw, col = c[2] === 2 ? C.teal : (c[2] === 3 ? C.ambar : T);
        tx(L, [x + cw / 2, 4.9], c[0], { c: col });
        filas.forEach(function (f, i) {
          var y = 3.8 - i, v = !!c[1](f[0], f[1]), act = f[0] === pv && f[1] === qv;
          if (act) caja(L, x + 0.05, y - 0.4, cw - 0.1, 0.8, C.morado, 0.15);
          tx(L, [x + cw / 2, y], v ? V : F, { c: v ? C.teal : C.rojo, size: 18 });
        });
      });
      L.seg([0, 4.4], [16, 4.4], { c: T, w: 1.2 });
      var x = [[H.EN ? 'row' : 'fila', 'p = ' + (pv ? V : F) + ', q = ' + (qv ? V : F)]];
      if (k >= 2) x.push(['p → q ≡ ¬q → ¬p', H.EN ? 'same column' : 'misma columna', C.teal]);
      if (k >= 3) x.push(['¬(p → q) ≡ p ∧ ¬q', H.EN ? 'same column' : 'misma columna', C.ambar]);
      return H.lect(x);
    }
  };

  /* ---------- 0.3.3 · Negación de cuantificadores ---------- */
  D['e0-3-3'] = {
    vista: [-0.5, 13.5, -1.6, 2.6], H: 220, puntos: {},
    deslizadores: [sl('u', H.EN ? 'threshold: p(x) is “x < u”' : 'umbral: p(x) es «x < u»', 1, 13, 11)],
    dibuja: function (L, P, G, k) {
      var u = val(P, 'u', 11), xs = [1, 2, 3, 5, 6, 8, 9, 10, 12], todos = true, alguno = false, cont = null;
      L.seg([0, 0], [12.5, 0], { c: C.gris, w: 1.2 }); L.seg([u, -0.6], [u, 1.2], { c: C.ambar, w: 2, dash: '5 4' }); tx(L, [u, 1.2], 'u', { dy: -10, c: C.ambar, it: true });
      xs.forEach(function (x) { var ok = x < u; if (!ok) { todos = false; if (cont === null) cont = x; } else alguno = true; L.punto([x, 0], { c: ok ? C.teal : C.rojo, r: 7 }); tx(L, [x, 0], String(x), { dy: 20, c: C.gris }); });
      if (k >= 1 && cont !== null) { L.circ([cont, 0], 0.42, { c: C.rojo, w: 2 }); tx(L, [cont, 0], H.EN ? 'counterexample' : 'contraejemplo', { dx: -34, dy: -24, c: C.rojo }); }
      var x = [['∀x, p(x)', todos ? V : F], ['∃x, ¬p(x)', todos ? F : V, C.rojo]];
      if (k >= 2) x.push(['∃x, p(x)', alguno ? V : F], ['∀x, ¬p(x)', alguno ? F : V, C.teal]);
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'Teal: p(x) true; red: p(x) false.' : 'Verde: p(x) verdadera; rojo: p(x) falsa.') + '</span>';
    }
  };

  /* ---------- 0.4.3 · De Morgan para conjuntos ---------- */
  D['e0-4-3'] = {
    vista: [-5.2, 5.2, -3, 3], H: 320, puntos: { A: [-1.1, 0.2], B: [1.1, -0.1], X: [3.8, 2] },
    dibuja: function (L, P, G, k) {
      var r = 1.8, A = P.A, B = P.B, x = P.X, inA = G.dist(x, A) <= r, inB = G.dist(x, B) <= r, s = function (p) { return L.X(p); }, px = L.X([1, 0])[0] - L.X([0, 0])[0], id = 'vm' + Math.floor(Math.random() * 1e6);
      var a = s(A), b = s(B);
      L.put('<defs><mask id="' + id + '"><rect x="0" y="0" width="2000" height="2000" fill="white"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + r * px + '" fill="black"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + r * px + '" fill="black"/></mask></defs>');
      var U = [[-5, -2.8], [5, -2.8], [5, 2.8], [-5, 2.8]];
      if (k >= 1) { L.put('<g mask="url(#' + id + ')">'); L.poli(U, { f: C.ambar, fo: 0.35 }); L.put('</g>'); }
      L.poli(U, { f: 'none', c: T, w: 1.6 }); tx(L, [-4.6, 2.4], '𝒰', { c: T });
      L.circ(A, r, { c: C.teal, w: 2.2 }); L.circ(B, r, { c: C.morado, w: 2.2 });
      tx(L, G.add(A, [-1.2, 1.5]), 'A', { c: C.teal, it: true }); tx(L, G.add(B, [1.2, 1.5]), 'B', { c: C.morado, it: true });
      L.punto(x, { c: C.rojo, r: 5 }); tx(L, x, 'x', { dx: 12, dy: -10, c: C.rojo, it: true });
      var si = H.EN ? 'yes' : 'sí', no = 'no';
      var r2 = [['x ∈ A', inA ? si : no, C.teal], ['x ∈ B', inB ? si : no, C.morado]];
      if (k >= 1) r2.push(['x ∈ (A ∪ B)ᶜ', !(inA || inB) ? si : no, C.ambar]);
      if (k >= 2) r2.push(['x ∈ Aᶜ ∩ Bᶜ', (!inA && !inB) ? si : no, C.ambar]);
      return H.lect(r2) + '<span class="nota">' + (H.EN ? 'Drag the circles and the point x.' : 'Arrastre los círculos y el punto x.') + '</span>';
    }
  };

  /* ---------- 1.2.1 · n impar ⇒ n² impar ---------- */
  function cuadradoImpar(L, kk, kpaso) {
    var n = 2 * kk + 1, s = 4 / Math.max(n, 3), x0 = -n * s / 2, y0 = -n * s / 2;
    if (kpaso >= 1) { caja(L, x0, y0, 2 * kk * s, 2 * kk * s, C.teal, 0.3); caja(L, x0 + 2 * kk * s, y0, s, 2 * kk * s, C.ambar, 0.35); caja(L, x0, y0 + 2 * kk * s, 2 * kk * s, s, C.ambar, 0.35); caja(L, x0 + 2 * kk * s, y0 + 2 * kk * s, s, s, C.rojo, 0.55); }
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) L.poli([[x0 + i * s, y0 + j * s], [x0 + (i + 1) * s, y0 + j * s], [x0 + (i + 1) * s, y0 + (j + 1) * s], [x0 + i * s, y0 + (j + 1) * s]], { f: 'none', c: '#9aa59f', w: 0.8 });
    L.poli([[x0, y0], [-x0, y0], [-x0, -y0], [x0, -y0]], { f: 'none', c: T, w: 2 });
    return n;
  }
  D['e1-2-1'] = {
    vista: [-4, 4, -2.6, 2.6], H: 320, puntos: {},
    deslizadores: [sl('k', 'k', 0, 5, 2)],
    dibuja: function (L, P, G, k) {
      var kk = val(P, 'k', 2), n = cuadradoImpar(L, kk, k);
      var x = [['n = 2k + 1', n], ['n²', n * n]];
      if (k >= 1) x.push(['4k² + 4k + 1', 4 * kk * kk + ' + ' + 4 * kk + ' + 1']);
      if (k >= 2) x.push(['2(2k² + 2k) + 1', '2·' + (2 * kk * kk + 2 * kk) + ' + 1', C.rojo]);
      return H.lect(x) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'Teal 4k², amber 4k (two strips), red: the extra 1.' : 'Verde 4k², ámbar 4k (dos franjas), rojo: el 1 que sobra.') + '</span>' : '');
    }
  };

  /* ---------- 1.2.2 · Transitividad de la divisibilidad ---------- */
  D['e1-2-2'] = {
    vista: [-0.4, 16.4, -0.6, 4.6], H: 260, puntos: {},
    deslizadores: [sl('a', 'a', 1, 4, 2), sl('k', 'k', 1, 4, 2), sl('l', 'l', 1, 4, 3)],
    dibuja: function (L, P, G, k) {
      var a = val(P, 'a', 2), kk = val(P, 'k', 2), l = val(P, 'l', 3), b = a * kk, c = b * l, s = Math.min(1.2, 15.6 / c);
      for (var i = 0; i < c; i++) { var y = 3.2, x = i * s; caja(L, x, y, s * 0.92, 0.6, Math.floor(i / a) % 2 ? C.teal : C.ambar, 0.5); }
      tx(L, [0, 3.9], 'c = ' + c, { dx: 20, c: T });
      if (k >= 1) for (i = 0; i < l; i++) { caja(L, i * b * s, 1.8, b * s * 0.97, 0.6, i % 2 ? C.morado : C.rojo, 0.35); tx(L, [(i + 0.5) * b * s, 2.1], 'b', { c: T, it: true }); }
      if (k >= 2) for (i = 0; i < kk * l; i++) { caja(L, i * a * s, 0.4, a * s * 0.95, 0.6, i % 2 ? C.teal : C.ambar, 0.35); if (a * s > 0.4) tx(L, [(i + 0.5) * a * s, 0.7], 'a', { c: T, it: true, size: 13 }); }
      var x2 = [['b = ak', b + ' = ' + a + '·' + kk], ['c = bl', c + ' = ' + b + '·' + l]];
      if (k >= 2) x2.push(['c = a(kl)', c + ' = ' + a + '·' + (kk * l), C.rojo]);
      return H.lect(x2);
    }
  };

  /* ---------- 1.3.1 · n² par ⇒ n par (contrarrecíproco) ---------- */
  D['e1-3-1'] = {
    vista: [-4, 4, -2.6, 2.6], H: 320, puntos: {},
    deslizadores: [sl('n', 'n', 1, 10, 5)],
    dibuja: function (L, P, G, k) {
      var nn = val(P, 'n', 5), s = 4 / Math.max(nn, 3), x0 = -nn * s / 2, y0 = -nn * s / 2, par = nn % 2 === 0;
      for (var i = 0; i < nn; i++) for (var j = 0; j < nn; j++) { var idx = j * nn + i; L.poli([[x0 + i * s, y0 + j * s], [x0 + (i + 1) * s, y0 + j * s], [x0 + (i + 1) * s, y0 + (j + 1) * s], [x0 + i * s, y0 + (j + 1) * s]], { f: (k >= 1 && idx === nn * nn - 1 && !par) ? C.rojo : (Math.floor(idx / 2) % 2 ? C.teal : C.ambar), fo: 0.35, c: '#fff', w: 1 }); }
      var x = [['n', nn + (par ? (H.EN ? ' (even)' : ' (par)') : (H.EN ? ' (odd)' : ' (impar)'))], ['n²', nn * nn + (nn * nn % 2 ? (H.EN ? ' (odd)' : ' (impar)') : (H.EN ? ' (even)' : ' (par)')), nn * nn % 2 ? C.rojo : C.teal]];
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'The n² squares paired two by two; if n is odd one is left over.' : 'Los n² cuadritos emparejados de dos en dos; si n es impar sobra uno.') + '</span>';
    }
  };

  /* ---------- 1.3.2 · x + y > 10 ⇒ x > 5 o y > 5 ---------- */
  D['e1-3-2'] = {
    vista: [-1, 11, -1, 8], H: 340, puntos: { X: [7, 5] },
    ajusta: function (kk, p) { return [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var x = P.X[0], y = P.X[1];
      if (k >= 1) L.poli([[-1, -1], [5, -1], [5, 5], [-1, 5]], { f: C.teal, fo: 0.18, c: C.teal, w: 1.6 });
      L.poli([[11, -1], [11, 8], [2, 8], [11, -1]], { f: C.ambar, fo: 0.15 });
      L.recta([0, 10], [10, 0], { c: C.ambar, w: 2.2 }); tx(L, [8.2, 1.8], 'x + y = 10', { c: C.ambar });
      L.punto(P.X, { c: C.rojo, r: 5 });
      var si = H.EN ? 'yes' : 'sí', no = 'no';
      var r = [['x + y > 10', x + y > 10 ? si : no, C.ambar], ['x > 5 ' + (H.EN ? 'or' : 'o') + ' y > 5', x > 5 || y > 5 ? si : no]];
      if (k >= 2) r.push(['x ≤ 5 ' + (H.EN ? 'and' : 'y') + ' y ≤ 5 ⇒ x + y ≤ 10', si, C.teal]);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'Teal square: x ≤ 5 and y ≤ 5. It never reaches the amber region.' : 'Cuadrado verde: x ≤ 5 y y ≤ 5. Nunca llega a la región ámbar.') + '</span>';
    }
  };

  /* ---------- 1.4.1 · √2 es irracional (cuadrados de Tennenbaum) ---------- */
  D['e1-4-1'] = {
    vista: [-0.6, 10.6, -0.6, 7.6], H: 360, puntos: {},
    deslizadores: [sl('a', 'a', 3, 24, 17), sl('b', 'b', 2, 17, 12)],
    dibuja: function (L, P, G, k) {
      var a = val(P, 'a', 17), b = val(P, 'b', 12), s = 7 / a;
      caja(L, 0, 0, a * s, a * s, C.gris, 0.12);
      caja(L, 0, 0, b * s, b * s, C.teal, 0.3); caja(L, (a - b) * s, (a - b) * s, b * s, b * s, C.ambar, 0.3);
      if (k >= 2 && 2 * b > a && b < a) { caja(L, (a - b) * s, (a - b) * s, (2 * b - a) * s, (2 * b - a) * s, C.rojo, 0.45); caja(L, b * s, 0, (a - b) * s, (a - b) * s, C.morado, 0.4); caja(L, 0, b * s, (a - b) * s, (a - b) * s, C.morado, 0.4); }
      tx(L, [a * s / 2, a * s], 'a', { dy: -12, it: true });
      var x = [['a² − 2b²', '<b>' + (a * a - 2 * b * b) + '</b>', a * a === 2 * b * b ? C.rojo : null], ['a / b', H.v(a / b, 5)], ['√2', '1,41421']];
      if (k >= 2) { var a2 = 2 * b - a, b2 = a - b; x.push(["a′ = 2b − a, b′ = a − b", a2 + ', ' + b2], ["a′² − 2b′²", a2 * a2 - 2 * b2 * b2, C.rojo]); }
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'If a² = 2b², the red overlap would equal the two purple corners: a smaller solution, which is impossible.' : 'Si a² = 2b², el traslape rojo igualaría a las dos esquinas moradas: una solución más pequeña, lo cual es imposible.') + '</span>';
    }
  };

  /* ---------- 1.4.2 · Euclides: infinitos primos ---------- */
  function primos(m) { var p = [], x = 2; while (p.length < m) { var ok = true; for (var i = 0; i < p.length && p[i] * p[i] <= x; i++) if (x % p[i] === 0) { ok = false; break; } if (ok) p.push(x); x++; } return p; }
  function factores(N) { var f = [], d = 2; while (d * d <= N) { while (N % d === 0) { f.push(d); N /= d; } d++; } if (N > 1) f.push(N); return f; }
  D['e1-4-2'] = {
    vista: [0, 16, -0.4, 4.4], H: 230, puntos: {},
    deslizadores: [sl('n', H.EN ? 'primes on the list' : 'primos en la lista', 1, 8, 6)],
    dibuja: function (L, P, G, k) {
      var m = val(P, 'n', 6), ps = primos(m), N = ps.reduce(function (s, x) { return s * x; }, 1) + 1, fs = factores(N);
      ps.forEach(function (p, i) { caja(L, 0.3 + i * 1.9, 2.8, 1.6, 1, C.teal, 0.3); tx(L, [1.1 + i * 1.9, 3.3], String(p), { c: T, size: 18 }); });
      if (k >= 1) tx(L, [8, 1.9], 'N = ' + ps.join('·') + ' + 1 = ' + N, { c: C.ambar, size: 17 });
      if (k >= 2) { tx(L, [8, 0.8], 'N = ' + fs.join(' · '), { c: C.rojo, size: 17 }); }
      var x = [['N mod p', ps.map(function (p) { return N % p; }).join(', ')]];
      if (k >= 2) x.push([H.EN ? 'new prime(s)' : 'primo(s) nuevo(s)', fs.filter(function (f) { return ps.indexOf(f) < 0; }).join(', '), C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 1.5.1 · n² + n es par ---------- */
  D['e1-5-1'] = {
    vista: [-0.5, 11.5, -0.5, 6.5], H: 300, puntos: {},
    deslizadores: [sl('n', 'n', 1, 10, 5)],
    dibuja: function (L, P, G, k) {
      var nn = val(P, 'n', 5), s = Math.min(1, 5.6 / nn);
      for (var i = 0; i < nn + 1; i++) for (var j = 0; j < nn; j++) {
        var c = C.gris;
        if (k >= 1) c = nn % 2 ? (Math.floor(i / 2) % 2 ? C.teal : C.ambar) : (Math.floor(j / 2) % 2 ? C.teal : C.ambar);
        L.poli([[i * s, j * s], [(i + 1) * s, j * s], [(i + 1) * s, (j + 1) * s], [i * s, (j + 1) * s]], { f: c, fo: 0.35, c: '#fff', w: 1 });
      }
      tx(L, [(nn + 1) * s / 2, nn * s], 'n + 1', { dy: -12, it: true }); tx(L, [0, nn * s / 2], 'n', { dx: -12, it: true });
      var x = [['n² + n = n(n + 1)', nn * nn + nn], [H.EN ? 'case' : 'caso', nn % 2 ? (H.EN ? 'n odd: n + 1 even' : 'n impar: n + 1 par') : (H.EN ? 'n even' : 'n par')]];
      return H.lect(x) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'The even side lets the rectangle split into 2-wide strips.' : 'El lado par permite partir el rectángulo en franjas de ancho 2.') + '</span>' : '');
    }
  };

  /* ---------- 1.5.2 · Desigualdad triangular del valor absoluto ---------- */
  D['e1-5-2'] = {
    vista: [-8.5, 8.5, -1.4, 2.6], H: 230, puntos: {},
    deslizadores: [sl('x', 'x', -6, 6, 4, 0.5, 1), sl('y', 'y', -6, 6, -2.5, 0.5, 1)],
    dibuja: function (L, P, G, k) {
      var x = val(P, 'x', 4), y = val(P, 'y', -2.5);
      L.flecha([-8.4, 0], [8.4, 0], { c: T, w: 1.4 }); for (var i = -8; i <= 8; i++) { L.seg([i, -0.1], [i, 0.1], { c: T, w: 1 }); if (i % 2 === 0) tx(L, [i, 0], String(i), { dy: 16, c: C.gris, size: 12 }); }
      L.flecha([0, 0.6], [x, 0.6], { c: C.teal, w: 2.6 }); L.flecha([x, 1.1], [x + y, 1.1], { c: C.ambar, w: 2.6 }); L.flecha([0, 1.7], [x + y, 1.7], { c: C.rojo, w: 3 });
      var r = [['|x + y|', H.v(Math.abs(x + y), 1), C.rojo], ['|x| + |y|', H.v(Math.abs(x) + Math.abs(y), 1)]];
      if (k >= 1) r.push([H.EN ? 'case' : 'caso', x + y >= 0 ? 'x + y ≥ 0' : 'x + y < 0']);
      return H.lect(r);
    }
  };

  /* ---------- 1.6.1 · ax + b = 0 ---------- */
  D['e1-6-1'] = {
    vista: [-6.5, 6.5, -4.2, 4.2], H: 320, puntos: {},
    deslizadores: [sl('a', 'a', -3, 3, 1.5, 0.5, 1), sl('b', 'b', -4, 4, -2, 0.5, 1)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var a = val(P, 'a', 1.5), b = val(P, 'b', -2);
      L.recta([0, b], [1, a + b], { c: C.teal, w: 2.6 });
      var r = [['a', H.v(a, 1)]];
      if (a !== 0) { var x0 = -b / a; L.punto([x0, 0], { c: C.rojo, r: 6 }); tx(L, [x0, 0], 'x₀', { dy: 18, c: C.rojo }); r.push(['x₀ = −b/a', H.v(x0, 3), C.rojo]); }
      else r.push([H.EN ? 'solutions' : 'soluciones', b === 0 ? (H.EN ? 'all x' : 'todos los x') : (H.EN ? 'none' : 'ninguna')]);
      return H.lect(r) + (a === 0 ? '<span class="nota">' + (H.EN ? 'With a = 0 the hypothesis fails.' : 'Con a = 0 falla la hipótesis.') + '</span>' : '');
    }
  };

  /* ---------- 1.8.1 · n par ⇔ n² par ---------- */
  D['e1-8-1'] = {
    vista: [-4, 4, -2.6, 2.6], H: 320, puntos: {},
    deslizadores: [sl('n', 'n', 1, 10, 6)],
    dibuja: function (L, P, G, k) {
      var nn = val(P, 'n', 6), s = 4 / Math.max(nn, 3), x0 = -nn * s / 2, y0 = -nn * s / 2;
      for (var i = 0; i < nn; i++) for (var j = 0; j < nn; j++) { var c = nn % 2 ? (i === nn - 1 && j === nn - 1 ? C.rojo : (Math.floor((j * nn + i) / 2) % 2 ? C.teal : C.ambar)) : (Math.floor(i / 2) % 2 ? C.teal : C.ambar); L.poli([[x0 + i * s, y0 + j * s], [x0 + (i + 1) * s, y0 + j * s], [x0 + (i + 1) * s, y0 + (j + 1) * s], [x0 + i * s, y0 + (j + 1) * s]], { f: c, fo: 0.35, c: '#fff', w: 1 }); }
      return H.lect([['n', nn], ['n²', nn * nn], ['n² = 2(2k²)', nn % 2 ? '—' : nn * nn + ' = 2·' + (nn * nn / 2)]]);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 2 (nociones básicas) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420', deg = Math.PI / 180;
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 26 }); }
  function v(x, d) { return H.v(x, d === undefined ? 1 : d); }
  function g(x) { return H.v(x, 1) + '°'; }
  function lado(P, A, B) { return G.cross(G.sub(B, A), G.sub(P, A)); }
  // semiplano de borde AB que contiene a Q (polígono grande)
  function semi(L, A, B, Q, c, fo) {
    var d = G.sub(B, A), u = G.mul(d, 1 / G.norm(d)), n = [-u[1], u[0]];
    if (lado(Q, A, B) < 0) n = G.mul(n, -1);
    var R = 60; L.poli([G.add(A, G.mul(u, -R)), G.add(A, G.mul(u, R)), G.add(G.add(A, G.mul(u, R)), G.mul(n, R)), G.add(G.add(A, G.mul(u, -R)), G.mul(n, R))], { f: c, fo: fo || 0.1 });
  }
  function px(L) { return L.X([1, 0])[0] - L.X([0, 0])[0]; }
  var ids = 0;
  // plano en perspectiva (paralelogramo)
  function plano(L, o, c, fo, nombre) {
    var ps = [[o[0], o[1]], [o[0] + 7.6, o[1]], [o[0] + 9.4, o[1] + 3.6], [o[0] + 1.8, o[1] + 3.6]];
    L.poli(ps, { f: c || C.teal, fo: fo === undefined ? 0.1 : fo, c: c || C.teal, w: 1.4 });
    if (nombre) L.texto([o[0] + 8.6, o[1] + 3.2], nombre, { c: c || C.teal });
  }

  /* ---------- 2.1.3 · Intersección de dos rectas ---------- */
  D['e2-1-3'] = {
    vista: [-0.5, 9.5, -0.6, 4.6], H: 340,
    puntos: { A: [0.6, 0.6], B: [8.6, 3.4], E: [1.4, 4.0], F: [7.4, 0.4] },
    valido: function (P, G) { return Math.abs(G.cross(G.sub(P.B, P.A), G.sub(P.F, P.E))) > 0.3; },
    dibuja: function (L, P, G, k) {
      var X = H.corte(P.A, P.B, P.E, P.F);
      L.recta(P.A, P.B, { c: C.teal, w: 2.4 }); L.recta(P.E, P.F, { c: C.ambar, w: 2.4 });
      L.texto(G.lerp(P.A, P.B, 0.8), 'ℓ', { dx: 4, dy: -16, c: C.teal }); L.texto(G.lerp(P.E, P.F, 0.8), 'm', { dx: 16, dy: 4, c: C.ambar });
      if (X) { L.punto(X, { c: C.rojo, r: 5.5 }); L.texto(X, 'P', { dx: 0, dy: -16, c: C.rojo }); }
      if (k >= 1 && X) {
        var u = G.mul(G.sub(P.B, P.A), 1 / G.dist(P.A, P.B)), Q = G.add(X, G.mul(u, 2.4));
        L.punto(Q, { c: C.morado, r: 5 }); L.texto(Q, 'Q?', { dx: 10, dy: 16, c: C.morado });
        L.seg(X, Q, { c: C.morado, w: 5, op: 0.5 });
        if (k >= 2) L.texto(G.mid(X, Q), k >= 2 ? (H.EN ? 'm = ℓ ?!' : '¡m = ℓ!') : '', { dy: -18, c: C.morado });
      }
      return H.lect([[H.EN ? 'common points' : 'puntos comunes', '<b>1</b>'], ['P', X ? '(' + v(X[0], 2) + ', ' + v(X[1], 2) + ')' : '—', C.rojo]]);
    }
  };

  /* ---------- 2.1.4 · Plano por una recta y un punto ---------- */
  D['e2-1-4'] = {
    vista: [-0.6, 10.2, -0.5, 4.4], H: 330,
    puntos: { P: [5.2, 2.9] },
    dibuja: function (L, P, G, k) {
      var A = [2.2, 1.0], B = [7.2, 1.6], onL = Math.abs(lado(P.P, A, B)) / G.dist(A, B) < 0.12;
      plano(L, [0, 0], C.teal, k >= 3 ? 0.18 : 0.05, k >= 3 ? 'α' : '');
      L.recta(A, B, { c: T, w: 2.2 }); L.texto([8.9, 1.82], 'ℓ', { c: T });
      if (k >= 1) { L.punto(A); L.punto(B); L.texto(A, 'A', { dy: 16 }); L.texto(B, 'B', { dy: 16 }); }
      if (k >= 2 && !onL) L.poli([A, B, P.P], { f: C.ambar, fo: 0.25, c: C.ambar, w: 1.6, dash: '5 4' });
      L.texto(P.P, 'P', { dx: 14, dy: -8 });
      return H.lect([[H.EN ? 'P on ℓ?' : '¿P en ℓ?', onL ? (H.EN ? 'yes: no plane is determined' : 'sí: no se determina un plano') : 'no']]) +
        '<span class="nota">' + (H.EN ? 'Drag P; if you put it on ℓ, A, B, P become collinear.' : 'Arrastre P; si lo pone sobre ℓ, A, B y P quedan colineales.') + '</span>';
    }
  };

  /* ---------- 2.1.5 · Plano por dos rectas secantes ---------- */
  D['e2-1-5'] = {
    vista: [-0.6, 10.2, -0.5, 4.4], H: 330,
    puntos: { M: [6.6, 3.2], P: [5.6, 2.36] },
    ajusta: function (k, p, P, G) { if (k === 'P') { var O = [3.4, 1.3], d = G.sub(P.M, O), t = G.dot(G.sub(p, O), d) / G.dot(d, d); return G.add(O, G.mul(d, t)); } return p; },
    dibuja: function (L, P, G, k) {
      var O = [3.4, 1.3], A = [0.8, 0.9], B = [8.4, 2.06];
      var d = G.sub(P.M, O), t = G.dot(G.sub(P.P, O), d) / G.dot(d, d); if (Math.abs(t) < 0.15) t = 0.15; P.P = G.add(O, G.mul(d, t));
      plano(L, [0, 0], C.teal, k >= 3 ? 0.18 : 0.05, k >= 3 ? 'α' : '');
      L.recta(A, B, { c: T, w: 2.2 }); L.recta(O, P.M, { c: C.ambar, w: 2.2 });
      L.texto([9.2, 2.2], 'ℓ', { c: T }); L.texto(G.lerp(O, P.M, 1.25), 'm', { dx: -16, dy: -4, c: C.ambar });
      L.punto(O, { c: C.rojo, r: 5 }); L.texto(O, 'O', { dx: -4, dy: 18, c: C.rojo });
      this.ocultos = k >= 1 ? [] : ['P'];
      if (k >= 1) { L.texto(P.P, 'P', { dx: -14, dy: -6 }); }
      if (k >= 2) { L.seg(P.P, H.pie(P.P, A, B), { c: C.morado, w: 1.6, dash: '5 4' }); }
      return H.lect([['ℓ ∩ m', 'O', C.rojo], [H.EN ? 'P ∈ ℓ?' : '¿P ∈ ℓ?', 'no']]);
    }
  };

  /* ---------- 2.2.4 · Orden en una recta ---------- */
  function regla(L, x0, x1, y) {
    L.seg([x0, y], [x1, y], { c: T, w: 2 });
    for (var x = Math.max(0, Math.ceil(x0)); x <= x1; x++) { L.seg([x, y - 0.12], [x, y + 0.12], { c: T, w: 1.2 }); L.texto([x, y], String(x), { dy: 18, c: C.gris, it: false }); }
  }
  var Y0 = 0, ajR = function (k, p) { return [Math.max(-0.5, Math.min(10.5, Math.round(p[0] * 10) / 10)), Y0]; };
  D['e2-2-4'] = {
    vista: [-1, 11, -1.6, 2.4], H: 230,
    puntos: { A: [1.5, 0], B: [4.2, 0], C: [8.0, 0] },
    ajusta: ajR,
    dibuja: function (L, P, G, k) {
      regla(L, -1, 11, 0);
      var a = P.A[0], b = P.B[0], c = P.C[0], AB = Math.abs(b - a), BC = Math.abs(c - b), AC = Math.abs(c - a);
      [['A', a, C.teal], ['B', b, C.ambar], ['C', c, C.morado]].forEach(function (z) { L.texto([z[1], 0], z[0], { dy: -26, c: z[2] }); });
      L.seg([a, 0.7], [b, 0.7], { c: C.teal, w: 3 }); L.seg([b, 0.95], [c, 0.95], { c: C.ambar, w: 3 }); L.seg([a, 1.4], [c, 1.4], { c: C.morado, w: 3 });
      var orden = [['A', a], ['B', b], ['C', c]].sort(function (x, y) { return x[1] - y[1]; });
      var med = a === b || b === c || a === c ? '—' : orden[1][0];
      return H.lect([['AB + BC', v(AB + BC), C.teal], ['AC', v(AC), C.morado], [H.EN ? 'in the middle' : 'en el medio', '<b>' + med + '</b>']]);
    }
  };

  /* ---------- 2.2.6 · Punto medio ---------- */
  D['e2-2-6'] = {
    vista: [-1, 11, -1.6, 2.0], H: 220,
    puntos: { B: [8, 0], Mp: [3, 0] },
    ajusta: function (k, p, P) { var q = ajR(k, p); if (k === 'B') q[0] = Math.max(1, q[0]); if (k === 'Mp') q[0] = Math.max(0.1, Math.min(P.B[0] - 0.1, q[0])); return q; },
    dibuja: function (L, P, G, k) {
      regla(L, -1, 11, 0);
      var b = P.B[0], m = Math.min(P.Mp[0], b - 0.1); P.Mp = [m, 0];
      L.punto([0, 0], { r: 5 }); L.texto([0, 0], 'A', { dy: -18 }); L.texto(P.B, 'B', { dy: -26 });
      if (k >= 2) { L.punto([b / 2, 0], { c: C.rojo, r: 5.5 }); L.texto([b / 2, 0], 'M', { dy: -18, c: C.rojo }); H.tic(L, [0, 0], [b / 2, 0], 1, C.rojo); H.tic(L, [b / 2, 0], [b, 0], 1, C.rojo); }
      this.ocultos = k >= 3 ? [] : ['Mp'];
      if (k >= 3) { L.texto(P.Mp, "M′", { dy: 34, c: C.morado }); L.seg([0, 0.8], [m, 0.8], { c: C.teal, w: 3 }); L.seg([m, 1.1], [b, 1.1], { c: C.ambar, w: 3 }); }
      var x = [['f(A)', '0'], ['f(B) = b', v(b)]];
      if (k >= 2) x.push(['b/2', v(b / 2, 2), C.rojo]);
      if (k >= 3) x.push(["AM′", v(m, 2), C.teal], ["M′B", v(b - m, 2), C.ambar]);
      return H.lect(x);
    }
  };

  /* ---------- 2.2.7 · Construcción de segmentos ---------- */
  D['e2-2-7'] = {
    vista: [-1, 11, -1.8, 2.4], H: 230,
    puntos: { A: [3, 0] },
    ajusta: function (k, p) { return [Math.max(0.5, Math.min(10, p[0])), 0]; },
    deslizadores: [{ nombre: 'd', etiqueta: 'd', min: 0.5, max: 9.5, valor: 6.2, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } }],
    dibuja: function (L, P, G, k) {
      var d = P._d || 6.2;
      if (k >= 1) regla(L, -1, 11, 0); else L.seg([-1, 0], [11, 0], { c: C.gris, w: 1.4, dash: '5 4' });
      L.flecha([0, 0], [10.8, 0], { c: C.teal, w: 2.6 });
      L.punto([0, 0], { r: 5 }); L.texto([0, 0], 'O', { dy: -18 }); L.texto(P.A, 'A', { dy: -26 });
      if (k >= 2) { L.seg([0, 0.7], [d, 0.7], { c: C.rojo, w: 3 }); L.texto([d / 2, 0.7], 'd', { dy: -12, c: C.rojo }); L.punto([d, 0], { c: C.rojo, r: 5.5 }); L.texto([d, 0], 'P', { dy: 30, c: C.rojo }); }
      return H.lect([['f(O)', '0'], ['f(A)', v(P.A[0], 2)], ['OP', k >= 2 ? v(d, 2) : '—', C.rojo]]);
    }
  };

  /* ---------- 2.2.10 · Intersección de convexos ---------- */
  function enTri(X, A, B, Cc) { var s1 = lado(X, A, B), s2 = lado(X, B, Cc), s3 = lado(X, Cc, A); return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0); }
  D['e2-2-10'] = {
    vista: [-0.5, 10.5, -0.5, 5.5], H: 380,
    puntos: { O: [3.6, 2.6], A: [3.2, 0.3], B: [9.6, 1.6], C: [4.6, 5.2], P: [4.6, 2.0], Q: [5.6, 3.6] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var r = 2.4, O = P.O, A = P.A, B = P.B, Cc = P.C, id = 'cv' + (++ids), c = L.X(O);
      L.circ(O, r, { c: C.teal, w: 2, f: C.teal, fo: k === 1 ? 0.22 : 0.08 });
      L.poli([A, B, Cc], { f: C.ambar, fo: k === 2 ? 0.25 : 0.08, c: C.ambar, w: 2 });
      L.put('<clipPath id="' + id + '"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + r * px(L) + '"/></clipPath>');
      L.put('<g clip-path="url(#' + id + ')">'); L.poli([A, B, Cc], { f: C.morado, fo: k >= 3 ? 0.4 : 0.18 }); L.put('</g>');
      L.texto(G.add(O, [-r * 0.75, r * 0.85]), '𝓕', { c: C.teal }); L.texto(G.lerp(Cc, B, 0.18), '𝓖', { dx: 14, dy: -14, c: C.ambar });
      var ok = true; for (var i = 0; i <= 40; i++) { var X = G.lerp(P.P, P.Q, i / 40); if (!(G.dist(X, O) <= r + 1e-9 && enTri(X, A, B, Cc))) ok = false; }
      var inP = G.dist(P.P, O) <= r && enTri(P.P, A, B, Cc), inQ = G.dist(P.Q, O) <= r && enTri(P.Q, A, B, Cc);
      L.seg(P.P, P.Q, { c: ok ? C.rojo : C.gris, w: 3 });
      L.texto(P.P, 'P', { dx: -12, dy: 12 }); L.texto(P.Q, 'Q', { dx: 12, dy: -10 });
      var si = H.EN ? 'yes' : 'sí';
      return H.lect([['P ∈ 𝓕 ∩ 𝓖', inP ? si : 'no'], ['Q ∈ 𝓕 ∩ 𝓖', inQ ? si : 'no'], ['PQ ⊆ 𝓕 ∩ 𝓖', '<b>' + (ok ? si : 'no') + '</b>', ok ? C.rojo : C.gris]]);
    }
  };

  /* ---------- 2.2.12 · Pasch ---------- */
  D['e2-2-12'] = {
    vista: [-0.5, 10.5, -0.5, 5.5], H: 380,
    puntos: { A: [1.0, 0.8], B: [8.8, 1.2], C: [4.2, 4.8], L1: [3.0, -0.2], L2: [6.4, 5.2] },
    valido: function (P) { return H.nd(P.A, P.B, P.C) && G.dist(P.L1, P.L2) > 0.5; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, l1 = P.L1, l2 = P.L2;
      if (k >= 1) { semi(L, l1, l2, A, C.teal, 0.1); semi(L, l1, l2, B, C.ambar, 0.1); }
      H.tri(L, A, B, Cc, C.verde, 0.06);
      L.recta(l1, l2, { c: C.rojo, w: 2.4 });
      var cuts = [];
      [[A, B, 'AB'], [A, Cc, 'AC'], [B, Cc, 'BC']].forEach(function (s) {
        if (lado(s[0], l1, l2) * lado(s[1], l1, l2) < 0) { var X = H.corte(s[0], s[1], l1, l2); cuts.push(s[2]); if (s[2] === 'AB' || k >= 3) { L.punto(X, { c: C.rojo, r: 5 }); if (k >= 3 && s[2] !== 'AB') H.res(L, s[0], s[1], C.rojo, { w: 4, op: 0.6 }); } }
      });
      if (k >= 2) { var sc = lado(Cc, l1, l2) * lado(A, l1, l2) > 0 ? C.teal : C.ambar; L.punto(Cc, { c: sc, r: 7 }); }
      var cen = H.bar([A, B, Cc]); H.nom(L, A, 'A', cen); H.nom(L, B, 'B', cen); H.nom(L, Cc, 'C', cen);
      L.texto(G.lerp(l1, l2, 0.85), 'ℓ', { dx: 16, c: C.rojo });
      return H.lect([[H.EN ? 'ℓ cuts' : 'ℓ corta', cuts.length ? cuts.join(', ') : '—', C.rojo]]) + (cuts.indexOf('AB') < 0 ? '<span class="nota">' + (H.EN ? 'Move ℓ so that it cuts AB.' : 'Mueva ℓ para que corte a AB.') + '</span>' : '');
    }
  };

  /* ---------- 2.3.6 · Opuestos por el vértice ---------- */
  D['e2-3-6'] = {
    vista: [-5, 5, -3, 3], H: 340,
    puntos: { A: [3.6, 0.9], C: [1.4, 2.6] },
    valido: function (P) { return Math.abs(G.cross(P.A, P.C)) > 0.4; },
    dibuja: function (L, P, G, k) {
      var O = [0, 0], A = P.A, Cc = P.C, B = G.mul(A, -1), Dd = G.mul(Cc, -1);
      L.recta(A, B, { c: T, w: 2.2 }); L.recta(Cc, Dd, { c: T, w: 2.2 });
      an(L, A, O, Cc, C.teal, '', 30); an(L, B, O, Dd, C.teal, '', 30);
      if (k === 1 || k === 3) an(L, Cc, O, B, C.ambar, '', 44);
      if (k === 2) { an(L, Cc, O, B, C.ambar, '', 44); }
      if (k === 1) L.texto(G.mul(G.add(G.mul(A, 1 / G.norm(A)), G.mul(Cc, 1 / G.norm(Cc))), -0.3), '', {});
      L.punto(O); L.texto(O, 'O', { dx: 6, dy: 18 });
      L.punto(B); L.punto(Dd); L.texto(A, 'A', { dx: 22, dy: 6 }); L.texto(B, 'B', { dx: -14 }); L.texto(Cc, 'C', { dx: 20, dy: -6 }); L.texto(Dd, 'D', { dx: -12, dy: 10 });
      var a = G.angEn(A, O, Cc), b = G.angEn(Cc, O, B), d = G.angEn(B, O, Dd);
      var x = [['∠AOC', g(a), C.teal], ['∠BOD', g(d), C.teal]];
      if (k >= 1) x.push(['∠COB', g(b), C.ambar]);
      if (k === 1) x.push(['∠AOC + ∠COB', g(a + b)]);
      if (k >= 2) x.push(['∠COB + ∠BOD', g(b + d)]);
      return H.lect(x);
    }
  };

  /* ---------- 2.3.7 · Suplementos y complementos ---------- */
  D['e2-3-7'] = {
    vista: [-0.5, 11.5, -0.7, 3.4], H: 280,
    puntos: {},
    deslizadores: [{ nombre: 'a', etiqueta: '∠A = ∠B', min: 10, max: 170, valor: 55, formato: function (x) { return x + '°'; } }],
    dibuja: function (L, P, G, k) {
      var a = P._a || 55;
      function copia(V, rot, nom) {
        var r = 2.3, u = [Math.cos(rot * deg), Math.sin(rot * deg)], w = [Math.cos((rot + a) * deg), Math.sin((rot + a) * deg)];
        var X = G.add(V, G.mul(u, r)), Y = G.add(V, G.mul(w, r)), Xo = G.add(V, G.mul(u, -r)), Z = G.add(V, G.mul([Math.cos((rot + 90) * deg), Math.sin((rot + 90) * deg)], r));
        L.flecha(V, X, { c: T, w: 2 }); L.flecha(V, Y, { c: T, w: 2 }); an(L, X, V, Y, C.teal, nom, 28);
        if (k >= 1) { L.flecha(V, Xo, { c: C.ambar, w: 2 }); an(L, Y, V, Xo, C.ambar, nom + '′', 40); }
        if (k >= 3 && a < 90) { L.flecha(V, Z, { c: C.morado, w: 2, dash: '5 4' }); an(L, Y, V, Z, C.morado, '', 54); }
      }
      copia([2.6, 0.2], 0, 'A'); copia([8.6, 0.5], 18, 'B');
      var x = [['∠A = ∠B', a + '°', C.teal]];
      if (k >= 1) x.push(["∠A′ = 180° − ∠A", (180 - a) + '°', C.ambar]);
      if (k >= 2) x.push(["∠B′ = 180° − ∠B", (180 - a) + '°', C.ambar]);
      if (k >= 3) x.push([H.EN ? 'complements' : 'complementos', a < 90 ? (90 - a) + '°' : (H.EN ? 'none (∠A ≥ 90°)' : 'no hay (∠A ≥ 90°)'), C.morado]);
      return H.lect(x);
    }
  };

  /* ---------- 2.3.8 · Barra transversal ---------- */
  D['e2-3-8'] = {
    vista: [-3.4, 7.2, -2.6, 4.4], H: 380,
    puntos: { A: [5.6, 0], C: [1.6, 3.6], D: [2.4, 1.0] },
    valido: function (P) { return H.nd([0, 0], P.A, P.C) && G.norm(P.D) > 0.3; },
    dibuja: function (L, P, G, k) {
      var B = [0, 0], A = P.A, Cc = P.C, Dd = P.D, E = G.mul(Cc, -0.9);
      var dentro = lado(Dd, B, A) * lado(Cc, B, A) > 0 && lado(Dd, B, Cc) * lado(A, B, Cc) > 0;
      if (k >= 3) { semi(L, B, Cc, A, C.teal, 0.08); semi(L, B, A, Cc, C.ambar, 0.08); }
      L.flecha(B, G.add(B, G.mul(A, 6.4 / G.norm(A))), { c: T, w: 2 }); L.flecha(B, G.add(B, G.mul(Cc, 4.2 / G.norm(Cc))), { c: T, w: 2 });
      if (k >= 1) { L.seg(B, E, { c: C.gris, w: 1.8, dash: '6 4' }); L.punto(E); L.texto(E, 'E', { dx: -12, dy: 8 }); }
      if (k >= 2) L.poli([A, E, Cc], { f: C.morado, fo: 0.12, c: C.morado, w: 1.6 });
      L.seg(A, Cc, { c: C.ambar, w: 3 });
      L.flecha(B, G.add(B, G.mul(Dd, 6.6 / G.norm(Dd))), { c: C.teal, w: 2.6 });
      if (k >= 3) L.seg(B, G.mul(Dd, -2.2 / G.norm(Dd)), { c: C.teal, w: 1.6, dash: '4 4' });
      var X = H.corte(B, Dd, A, Cc), ok = X && G.dot(X, Dd) > 0 && G.dot(G.sub(X, A), G.sub(X, Cc)) < 0;
      if (ok && (k === 0 || k >= 4)) { L.punto(X, { c: C.rojo, r: 6 }); L.texto(X, 'F', { dx: 12, dy: -12, c: C.rojo }); }
      L.punto(B); L.texto(B, 'B', { dx: -8, dy: 16 }); L.texto(A, 'A', { dy: 18 }); L.texto(Cc, 'C', { dx: -22 }); L.texto(Dd, 'D', { dx: 4, dy: 22 });
      var si = H.EN ? 'yes' : 'sí';
      return H.lect([[H.EN ? 'D interior?' : '¿D interior?', dentro ? si : 'no'], [H.EN ? 'ray BD cuts AC?' : '¿BD corta a AC?', '<b>' + (ok ? si : 'no') + '</b>', C.rojo]]);
    }
  };

  /* ---------- 2.4.2 · Los cuatro ángulos rectos ---------- */
  D['e2-4-2'] = {
    vista: [-5, 5, -3, 3], H: 320,
    puntos: { Q: [1.4, 2.2] },
    valido: function (P) { return G.norm(P.Q) > 0.6 && Math.abs(P.Q[1]) > 0.2; },
    dibuja: function (L, P, G, k) {
      var O = [0, 0], E = [3.6, 0], W = [-3.6, 0], Q = P.Q;
      if (P._kk !== k) { P._kk = k; if (k === 1 || k === 2) { var r = G.norm(Q); P.Q = Q = [0, r * (Q[1] > 0 ? 1 : -1)]; } }
      var S = G.mul(Q, -1);
      L.recta(W, E, { c: T, w: 2.2 }); L.recta(S, Q, { c: T, w: 2.2 });
      var m1 = G.angEn(E, O, Q), recto = Math.abs(m1 - 90) < 0.6;
      var col = [C.teal, k >= 1 ? C.ambar : C.gris, k >= 2 ? C.morado : C.gris, k >= 1 ? C.ambar : C.gris];
      var pares = [[E, Q], [Q, W], [W, S], [S, E]];
      pares.forEach(function (z, i) { if (recto) L.recto(z[0], O, z[1], { r: 12, c: col[i] }); else an(L, z[0], O, z[1], col[i], '', i % 2 ? 34 : 26); var b = G.add(G.mul(z[0], 1 / G.norm(z[0])), G.mul(z[1], 1 / G.norm(z[1]))); b = G.mul(b, 0.95 / (G.norm(b) || 1)); L.texto(b, String(i + 1), { c: col[i] === C.gris ? T : col[i], it: false }); });
      L.punto(O); L.texto(O, 'O', { dx: 10, dy: 16 });
      return H.lect([['∠1', g(m1), C.teal], ['∠2', g(180 - m1)], ['∠3', g(m1)], ['∠4', g(180 - m1)]]);
    }
  };

  /* ---------- 2.4.3 · Perpendicular por un punto de la recta ---------- */
  D['e2-4-3'] = {
    vista: [-5, 5, -1.2, 3.8], H: 300,
    puntos: { R: [1.6, 3.0] },
    valido: function (P) { return P.R[1] > 0.3; },
    dibuja: function (L, P, G, k) {
      var Pp = [0, 0], A = [3.6, 0], Q = [0, 3.0], R = P.R;
      if (k >= 1) semi(L, [-1, 0], [1, 0], [0, 1], C.teal, 0.08);
      L.recta([-4, 0], A, { c: T, w: 2.2 }); L.texto([4.6, 0], 'ℓ', { dy: -12 });
      if (k >= 1) { L.recta(Pp, Q, { c: C.teal, w: 2.4 }); L.recto(A, Pp, Q, { r: 12 }); L.texto(Q, 'Q', { dx: 14 }); }
      if (k >= 2) { L.recta(Pp, R, { c: C.ambar, w: 2, dash: '6 4' }); an(L, A, Pp, R, C.ambar, '', 34); L.texto(R, 'm', { dx: 22, dy: -6, c: C.ambar }); }
      L.punto(Pp); L.punto(A); L.texto(Pp, 'P', { dx: -10, dy: 18 }); L.texto(A, 'A', { dy: 18 });
      if (k >= 1) L.texto([-3.4, 2.6], 'H', { c: C.teal });
      this.ocultos = k >= 2 ? [] : ['R'];
      var m = G.angEn(A, Pp, R), x = [['∠APQ', '90°', C.teal]];
      if (k >= 2) x.push(['∠APm', g(m), C.ambar], [H.EN ? 'm = PQ?' : '¿m = PQ?', Math.abs(m - 90) < 0.6 ? (H.EN ? 'yes' : 'sí') : 'no']);
      return H.lect(x) + (k >= 2 ? '<span class="nota">' + (H.EN ? 'Drag m: it is perpendicular only when it coincides with PQ.' : 'Arrastre m: solo es perpendicular cuando coincide con PQ.') + '</span>' : '');
    }
  };

  /* ---------- 2.4.5 · Bisectriz ---------- */
  D['e2-4-5'] = {
    vista: [-1, 7.6, -0.8, 4.6], H: 330,
    puntos: { A: [6.4, 0.3], C: [2.2, 4.2] },
    valido: function (P) { return H.nd([0.4, 0.3], P.A, P.C); },
    dibuja: function (L, P, G, k) {
      var B = [0.4, 0.3], A = P.A, Cc = P.C, r = G.angEn(A, B, Cc);
      var s = G.cross(G.sub(A, B), G.sub(Cc, B)) > 0 ? 1 : -1, Dd = H.rot(G.add(B, G.mul(G.sub(A, B), 5.6 / G.dist(A, B))), B, s * r / 2 * deg);
      if (k >= 2) { semi(L, B, A, Cc, C.teal, 0.07); semi(L, B, Cc, A, C.ambar, 0.07); }
      L.flecha(B, G.add(B, G.mul(G.sub(A, B), 6.6 / G.dist(A, B))), { c: T, w: 2.2 }); L.flecha(B, G.add(B, G.mul(G.sub(Cc, B), 4.6 / G.dist(Cc, B))), { c: T, w: 2.2 });
      if (k === 0) an(L, A, B, Cc, C.verde, '', 34);
      if (k >= 1) { L.flecha(B, Dd, { c: C.rojo, w: 2.6 }); an(L, A, B, Dd, C.rojo, '', 40); L.texto(Dd, 'D', { dx: 12, c: C.rojo }); }
      if (k >= 3) an(L, Dd, B, Cc, C.rojo, '', 50);
      L.punto(B); L.texto(B, 'B', { dx: -10, dy: 14 }); L.texto(A, 'A', { dy: 18 }); L.texto(Cc, 'C', { dx: -22 });
      var x = [['∠ABC = r', g(r)]];
      if (k >= 1) x.push(['∠ABD', g(G.angEn(A, B, Dd)), C.rojo]);
      if (k >= 3) x.push(['∠DBC', g(G.angEn(Dd, B, Cc)), C.rojo]);
      return H.lect(x);
    }
  };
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
    vista: [-1.4, 10.4, -2.6, 5.6], H: 440,
    puntos: { A: [0.2, 0.2], C: [4.6, 0.2], B: [1.6, 2.9] },
    valido: function (P, G) { return H.nd(P.A, P.B, P.C) && P.C[0] > P.A[0] + 1 && P.C[0] < 7.4 && P.B[1] > 0.9; },
    ajusta: function (k, p, P) { if (k === 'A' || k === 'C') return [p[0], 0.2]; return p; },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Dd = [Cc[0] + 2.4, Cc[1]], M = G.mid(B, Cc), E = G.sub(G.mul(M, 2), A);
      var u = G.mul(G.sub(Cc, B), 1 / G.dist(B, Cc)), F = G.add(Cc, G.mul(u, 2.2)), N = G.mid(A, Cc), E2 = G.sub(G.mul(N, 2), B);
      function semi(P0, P1, Q, c) { var d = G.mul(G.sub(P1, P0), 1 / G.dist(P0, P1)), nn = [-d[1], d[0]]; if (G.cross(G.sub(P1, P0), G.sub(Q, P0)) < 0) nn = G.mul(nn, -1); var R = 40; L.poli([G.add(P0, G.mul(d, -R)), G.add(P0, G.mul(d, R)), G.add(G.add(P0, G.mul(d, R)), G.mul(nn, R)), G.add(G.add(P0, G.mul(d, -R)), G.mul(nn, R))], { f: c, fo: 0.1 }); }
      var p2 = k >= 14, p = k - 1;
      if (!p2) {
        if (p >= 6 && p <= 8) { semi(B, Cc, A, C.gris); semi(B, Cc, E, C.ambar); L.recta(B, Cc, { c: C.ambar, w: 1.4, dash: '6 4' }); }
        if (p === 9) { semi(A, Cc, B, C.teal); L.recta(A, Cc, { c: C.teal, w: 1.4, dash: '6 4' }); }
        if (p === 10) { semi(B, Cc, E, C.ambar); semi(A, Cc, B, C.teal); }
      }
      L.seg(A, Dd, { c: T, w: 2.2 }); L.punto(Dd); L.texto(Dd, 'D', { dy: 18 });
      H.tri(L, A, B, Cc, C.verde, 0.06);
      if (!p2) {
        if (p === 4) { H.sombra(L, [B, M, A], C.teal, 0.22); H.sombra(L, [Cc, M, E], C.ambar, 0.22); }
        if (p >= 2) { L.seg(A, E, { c: C.verde, w: 2 }); L.seg(Cc, E, { c: C.verde, w: 2 }); H.tic(L, A, M, 2); H.tic(L, M, E, 2); L.punto(E, { r: 4.5 }); L.texto(E, 'E', { dx: 12, dy: -10 }); }
        if (p >= 1) { H.tic(L, B, M, 1); H.tic(L, M, Cc, 1); L.punto(M, { r: 4.5 }); L.texto(M, 'M', { dx: -14, dy: -8 }); }
        if (p === 3) { an(L, B, M, A, C.morado, '', 18); an(L, Cc, M, E, C.morado, '', 18); }
        if (p === 7) L.seg(A, Dd, { c: C.rojo, w: 3.4, op: 0.55 });
        if (p === 6) L.seg(A, E, { c: C.rojo, w: 3.4, op: 0.55 });
        if (p === 9) L.seg(B, M, { c: C.rojo, w: 3.4, op: 0.55 });
        if (p >= 5) { an(L, M, B, A, C.rojo, '', 24); an(L, M, Cc, E, C.rojo, '', 24); } else an(L, Cc, B, A, C.ambar, 'β', 26);
        if (p >= 11) an(L, E, Cc, Dd, C.morado, '', 44);
        an(L, B, Cc, Dd, C.teal, p >= 5 ? '' : 'δ', p >= 11 ? 56 : 40);
      } else {
        L.seg(Cc, F, { c: T, w: 2.2 }); L.punto(F); L.texto(F, 'F', { dx: 10, dy: -8 });
        an(L, A, Cc, F, C.morado, '', 40); an(L, B, Cc, Dd, C.teal, '', 40);
        an(L, Cc, A, B, C.morado, 'α', 26);
        if (k >= 16) { L.seg(B, E2, { c: C.verde, w: 1.8, dash: '6 4' }); L.seg(Cc, E2, { c: C.verde, w: 1.8, dash: '6 4' }); L.punto(N, { r: 4 }); L.texto(N, 'N', { dx: -6, dy: 18 }); L.punto(E2, { r: 4 }); L.texto(E2, 'E′', { dx: 12, dy: 10 }); H.tic(L, A, N, 1); H.tic(L, N, Cc, 1); H.tic(L, B, N, 2); H.tic(L, N, E2, 2); an(L, N, Cc, E2, C.morado, '', 26); }
      }
      labs(L, P, ['A', 'B', 'C']);
      var b = G.angEn(A, B, Cc), a = G.angEn(B, A, Cc), d = G.angEn(B, Cc, Dd);
      var x = [['∠BCD', H.v(d) + '°', C.teal]];
      if (!p2) { x.push(['∠B', H.v(b) + '°', C.ambar]); if (p >= 5) x.push(['∠BCE', H.v(G.angEn(B, Cc, E)) + '°', C.rojo]); if (p >= 11) x.push(['∠ECD', H.v(G.angEn(E, Cc, Dd)) + '°', C.morado]); }
      else x.push(['∠ACF', H.v(G.angEn(A, Cc, F)) + '°', C.morado], ['∠A', H.v(a) + '°', C.morado]);
      return H.lect(x);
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

/* Demostraciones interactivas · Capítulo 7 (la circunferencia) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420', deg = Math.PI / 180;
  function an(L, A, V, B, c, txt, r) { L.angulo(A, V, B, { c: c, txt: txt, r: r || 22 }); }
  function v(x, d) { return H.v(x, d === undefined ? 2 : d); }
  function area(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - p[1] * q[0]; } return Math.abs(s) / 2; }
  var O = [0, 0], R = 2.2, VC = [-4.6, 4.6, -2.8, 2.8];
  function circ(L, o) { L.circ(O, R, { c: T, w: 2, f: C.verde, fo: (o && o.fo) || 0.04 }); L.punto(O, { r: 3.5 }); L.texto(O, 'O', { dx: (o && o.dx) || 10, dy: (o && o.dy) || 12 }); }
  function enC(p) { return H.sobreRayo(O, p, R); }
  var ajC = function (k, p) { return enC(p); };
  function etq(L, X, t, c) { var d = G.mul(X, 1 / (G.norm(X) || 1)); L.texto(G.add(X, G.mul(d, 0.32)), t, { c: c }); }
  // arco de O, de ángulo a1 a a2 (grados, sentido antihorario), resaltado
  function arco(L, a1, a2, c, w, r) {
    r = r || R; var ps = [], n = 40, d = a2 - a1; while (d < 0) d += 360;
    for (var i = 0; i <= n; i++) { var t = (a1 + d * i / n) * deg; ps.push(L.X([r * Math.cos(t), r * Math.sin(t)]).join(',')); }
    L.put('<polyline points="' + ps.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" opacity="0.85"/>');
  }
  function ang(X) { var a = Math.atan2(X[1], X[0]) / deg; return a < 0 ? a + 360 : a; }
  // medida del arco de X a Y que no contiene a Z
  function arcoSin(X, Y, Z) { var a = ang(X), b = ang(Y), z = ang(Z), d = (b - a + 360) % 360, dz = (z - a + 360) % 360; return dz < d ? [b, a, 360 - d] : [a, b, d]; }

  /* ---------- 7.2.1 · Una recta y una circunferencia ---------- */
  D['e7-2-1'] = {
    vista: VC, H: 360,
    puntos: { P: [-3.6, -1.2], Q: [3.8, 0.9] },
    dibuja: function (L, P, G, k) {
      circ(L);
      var Hh = H.pie(O, P.P, P.Q), d = G.norm(Hh), u = G.mul(G.sub(P.Q, P.P), 1 / G.dist(P.P, P.Q));
      L.recta(P.P, P.Q, { c: C.teal, w: 2.2 });
      var pts = d < R ? [G.add(Hh, G.mul(u, -Math.sqrt(R * R - d * d))), G.add(Hh, G.mul(u, Math.sqrt(R * R - d * d)))] : (Math.abs(d - R) < 1e-6 ? [Hh] : []);
      pts.forEach(function (X, i) { L.punto(X, { c: C.teal, r: 5 }); L.texto(X, ['A', 'B'][i], { dx: 12, dy: -10, c: C.teal }); });
      if (k >= 1 && pts.length === 2) { // un supuesto tercer punto C
        var X3 = G.add(pts[1], G.mul(u, 1.2)); L.punto(X3, { c: C.rojo, r: 5 }); L.texto(X3, 'C?', { dx: 12, dy: -10, c: C.rojo });
        var M1 = G.mid(pts[0], pts[1]), M2 = G.mid(pts[1], X3), n = [-u[1], u[0]];
        L.recta(M1, G.add(M1, n), { c: C.ambar, w: 1.6, dash: '6 4' });
        if (k >= 2) L.recta(M2, G.add(M2, n), { c: C.rojo, w: 1.6, dash: '6 4' });
      }
      return H.lect([[H.EN ? 'common points' : 'puntos comunes', '<b>' + pts.length + '</b>'], ['d(O, ℓ)', v(d)], ['r', v(R)]]);
    }
  };

  /* ---------- 7.2.2 · Posición de una recta ---------- */
  D['e7-2-2'] = {
    H: 380,
    puntos: { P: [-3.6, 1.0], Q: [3.8, 1.6] }, vista: [-4.9, 4.9, -3.3, 3.3],
    dibuja: function (L, P, G, k) {
      circ(L);
      var Hh = H.pie(O, P.P, P.Q), d = G.norm(Hh), u = G.mul(G.sub(P.Q, P.P), 1 / G.dist(P.P, P.Q));
      var caso = Math.abs(d - R) < 0.05 ? 1 : (d < R ? 2 : 0);
      if (P._kk !== k) { P._kk = k; var meta = [null, R + 0.5, R, R - 0.9][k]; if (meta !== null && meta !== undefined) { var n = d > 1e-6 ? G.mul(Hh, 1 / d) : [0, 1]; var sh = G.mul(n, meta - d); P.P = G.add(P.P, sh); P.Q = G.add(P.Q, sh); Hh = G.add(Hh, sh); d = meta; caso = Math.abs(d - R) < 0.05 ? 1 : (d < R ? 2 : 0); } }
      L.recta(P.P, P.Q, { c: [C.gris, C.ambar, C.teal][caso], w: 2.4 });
      L.seg(O, Hh, { c: C.morado, w: 2.2, dash: '6 4' }); L.recto(O, Hh, P.Q, { r: 9 }); L.punto(Hh, { c: C.morado }); L.texto(Hh, 'H', { dx: 12, dy: -10, c: C.morado });
      if (caso === 2) { var s = Math.sqrt(R * R - d * d); [-1, 1].forEach(function (g) { var X = G.add(Hh, G.mul(u, g * s)); L.punto(X, { c: C.teal, r: 5 }); L.seg(O, X, { c: C.teal, w: 1.4 }); }); }
      if (caso === 1) L.punto(Hh, { c: C.ambar, r: 6 });
      var nomc = [H.EN ? 'exterior (d > r)' : 'exterior (d > r)', H.EN ? 'tangent (d = r)' : 'tangente (d = r)', H.EN ? 'secant (d < r)' : 'secante (d < r)'][caso];
      return H.lect([['d', v(d)], ['r', v(R)], [H.EN ? 'position' : 'posición', '<b>' + nomc + '</b>']]) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'Each step places the line in its case; then you can drag it.' : 'Cada paso coloca la recta en su caso; luego puede arrastrarla.') + '</span>' : '');
    }
  };

  /* ---------- 7.2.3 · Recta tangente ---------- */
  D['e7-2-3'] = {
    vista: VC, H: 360,
    puntos: { T: [1.2, 1.84], X: [3.8, -0.4] },
    ajusta: function (k, p) { if (k === 'T') return enC(p); return p; },
    dibuja: function (L, P, G, k) {
      P.T = enC(P.T); circ(L);
      var T0 = P.T, X = P.X, perp = [-T0[1], T0[0]];
      if (P._kk !== k) { P._kk = k; if (k === 1) { X = G.add(T0, G.mul(perp, 1.4)); P.X = X; } else if (k === 2) { X = H.rot(G.add(T0, G.mul(perp, 1.4)), T0, -0.45); P.X = X; } }
      var Hh = H.pie(O, T0, X), d = G.norm(Hh);
      L.seg(O, T0, { c: C.morado, w: 2.4 });
      var tang = d > R - 0.03;
      L.recta(T0, X, { c: tang ? C.ambar : C.teal, w: 2.4 });
      if (tang) L.recto(O, T0, X, { r: 10 }); else { L.seg(O, Hh, { c: C.gris, w: 1.6, dash: '5 4' }); L.recto(O, Hh, X, { r: 8 }); L.punto(Hh); L.texto(Hh, 'H', { dx: 10, dy: -8 }); }
      L.punto(T0, { r: 5 }); etq(L, T0, 'T');
      return H.lect([['∠(OT, ℓ)', v(G.angEn(O, T0, Math.abs(G.cross(G.sub(X, T0), G.sub(O, T0))) > 1e-9 ? X : G.add(T0, perp)), 1) + '°'], ['d(O, ℓ)', v(d)], [H.EN ? 'line' : 'recta', '<b>' + (tang ? (H.EN ? 'tangent' : 'tangente') : (H.EN ? 'secant' : 'secante')) + '</b>']]);
    }
  };

  /* ---------- 7.2.4 · Segmentos tangentes ---------- */
  D['e7-2-4'] = {
    vista: [-3.2, 6.8, -3.0, 3.0], H: 360,
    puntos: { P: [5.2, 0.8] },
    valido: function (P, G) { return G.norm(P.P) > R + 0.4; },
    dibuja: function (L, P, G, k) {
      circ(L);
      var p = P.P, dd = G.norm(p), t = Math.sqrt(dd * dd - R * R), a = Math.acos(R / dd), b = Math.atan2(p[1], p[0]);
      var T1 = [R * Math.cos(b + a), R * Math.sin(b + a)], T2 = [R * Math.cos(b - a), R * Math.sin(b - a)];
      if (k >= 2) { L.poli([O, T1, p], { f: C.teal, fo: 0.2 }); L.poli([O, T2, p], { f: C.ambar, fo: 0.2 }); }
      L.seg(p, T1, { c: C.teal, w: 2.6 }); L.seg(p, T2, { c: C.ambar, w: 2.6 });
      if (k >= 1) { L.seg(O, T1, { c: C.morado, w: 2 }); L.seg(O, T2, { c: C.morado, w: 2 }); L.recto(O, T1, p, { r: 9 }); L.recto(O, T2, p, { r: 9 }); }
      if (k >= 2) L.seg(O, p, { c: C.gris, w: 1.6, dash: '6 4' });
      if (k >= 3) { H.tic(L, p, T1, 1, C.rojo); H.tic(L, p, T2, 1, C.rojo); an(L, T1, p, O, C.rojo, '', 30); an(L, O, p, T2, C.rojo, '', 36); }
      L.punto(T1); L.punto(T2); etq(L, T1, 'T₁'); etq(L, T2, 'T₂'); L.texto(p, 'P', { dx: 12 });
      return H.lect([['PT₁', v(t), C.teal], ['PT₂', v(t), C.ambar], ['√(OP² − r²)', v(t)]]);
    }
  };

  /* ---------- 7.3.1 · Tres puntos determinan una circunferencia ---------- */
  function circun(a, b, c) {
    var d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    var ux = ((a[0] * a[0] + a[1] * a[1]) * (b[1] - c[1]) + (b[0] * b[0] + b[1] * b[1]) * (c[1] - a[1]) + (c[0] * c[0] + c[1] * c[1]) * (a[1] - b[1])) / d;
    var uy = ((a[0] * a[0] + a[1] * a[1]) * (c[0] - b[0]) + (b[0] * b[0] + b[1] * b[1]) * (a[0] - c[0]) + (c[0] * c[0] + c[1] * c[1]) * (b[0] - a[0])) / d;
    return [ux, uy];
  }
  D['e7-3-1'] = {
    vista: [-1.4, 9.8, -3.2, 6.0], H: 440,
    puntos: { A: [1.2, 0.6], B: [7.0, 0.8], C: [3.0, 4.2] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, Oc = circun(A, B, Cc), Rr = G.dist(Oc, A);
      function med(X, Y, c) { var M = G.mid(X, Y), d = G.sub(Y, X); L.recta(M, G.add(M, [-d[1], d[0]]), { c: c, w: 1.6, dash: '6 4' }); L.recto(Y, M, G.add(M, [-d[1], d[0]]), { r: 8 }); H.tic(L, X, M, 1, c); H.tic(L, M, Y, 1, c); }
      if (k >= 4) L.circ(Oc, Rr, { c: C.teal, w: 2, f: C.teal, fo: 0.05 });
      H.tri(L, A, B, Cc, C.verde, 0.07);
      if (k >= 1) med(A, B, C.ambar);
      if (k >= 1) med(B, Cc, C.morado);
      if (k >= 3) med(A, Cc, C.rojo);
      if (k >= 2) { L.punto(Oc, { c: C.rojo, r: 5 }); L.texto(Oc, 'O', { dx: 12, dy: -10, c: C.rojo }); L.seg(Oc, A, { c: C.teal, w: 1.6 }); L.seg(Oc, B, { c: C.teal, w: 1.6 }); L.seg(Oc, Cc, { c: C.teal, w: 1.6 }); }
      var cen = H.bar([A, B, Cc]); H.nom(L, A, 'A', cen); H.nom(L, B, 'B', cen); H.nom(L, Cc, 'C', cen);
      return H.lect([['OA', v(G.dist(Oc, A))], ['OB', v(G.dist(Oc, B))], ['OC', v(G.dist(Oc, Cc))]]);
    }
  };

  /* ---------- 7.3.3 · Incentro ---------- */
  function incentro(A, B, Cc) { var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), s = a + b + c; return [(a * A[0] + b * B[0] + c * Cc[0]) / s, (a * A[1] + b * B[1] + c * Cc[1]) / s]; }
  function bis(L, X, Y, Z, c) { var u = G.mul(G.sub(Y, X), 1 / G.dist(X, Y)), w = G.mul(G.sub(Z, X), 1 / G.dist(X, Z)); L.recta(X, G.add(X, G.add(u, w)), { c: c, w: 1.5, dash: '6 4' }); }
  D['e7-3-3'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.0, 4.8], B: [0.4, 0.4], C: [8.4, 0.6] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, I = incentro(A, B, Cc);
      var F = [H.pie(I, B, Cc), H.pie(I, A, Cc), H.pie(I, A, B)], r = G.dist(I, F[0]);
      if (k >= 4) L.circ(I, r, { c: C.teal, w: 2, f: C.teal, fo: 0.08 });
      H.tri(L, A, B, Cc, C.verde, 0.06);
      if (k >= 1) { bis(L, A, B, Cc, C.ambar); bis(L, B, A, Cc, C.morado); }
      if (k >= 3) bis(L, Cc, A, B, C.rojo);
      if (k >= 2) { F.forEach(function (X) { L.seg(I, X, { c: C.teal, w: 2 }); L.punto(X, { r: 3.5 }); }); L.recto(I, F[0], Cc, { r: 8 }); L.recto(I, F[1], Cc, { r: 8 }); L.recto(I, F[2], B, { r: 8 }); }
      if (k >= 1) { L.punto(I, { c: C.rojo, r: 5 }); L.texto(I, 'I', { dx: 12, dy: -8, c: C.rojo }); }
      var cen = H.bar([A, B, Cc]); H.nom(L, A, 'A', cen); H.nom(L, B, 'B', cen); H.nom(L, Cc, 'C', cen);
      return H.lect([['d(I, BC)', v(G.dist(I, F[0]))], ['d(I, CA)', v(G.dist(I, F[1]))], ['d(I, AB)', v(G.dist(I, F[2]))]]);
    }
  };

  /* ---------- 7.3.4 · Área = r·s ---------- */
  D['e7-3-4'] = {
    vista: [-0.6, 9.4, -0.6, 5.4],
    puntos: { A: [3.0, 4.8], B: [0.4, 0.4], C: [8.4, 0.6] },
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      var A = P.A, B = P.B, Cc = P.C, I = incentro(A, B, Cc), r = G.dist(I, H.pie(I, B, Cc));
      [[B, Cc, C.teal], [Cc, A, C.ambar], [A, B, C.morado]].forEach(function (t) { L.poli([I, t[0], t[1]], { f: t[2], fo: k >= 1 ? 0.25 : 0.08, c: '#fff', w: 1 }); var F = H.pie(I, t[0], t[1]); if (k >= 1) { L.seg(I, F, { c: t[2], w: 2 }); L.recto(I, F, t[1], { r: 7 }); } });
      L.circ(I, r, { c: C.gris, w: 1.2, dash: '5 4' });
      H.tri(L, A, B, Cc, 'none', 0); L.punto(I, { c: C.rojo, r: 4.5 }); L.texto(I, 'I', { dx: 10, dy: -8, c: C.rojo });
      var cen = H.bar([A, B, Cc]); H.nom(L, A, 'A', cen); H.nom(L, B, 'B', cen); H.nom(L, Cc, 'C', cen);
      var a = G.dist(B, Cc), b = G.dist(A, Cc), c = G.dist(A, B), s = (a + b + c) / 2;
      return H.lect([['r', v(r)], ['s', v(s)], ['r·s', v(r * s)], [H.EN ? 'area' : 'área', v(area([A, B, Cc]))]]);
    }
  };

  /* ---------- 7.4.3 · Arcos, cuerdas y ángulos centrales ---------- */
  D['e7-4-3'] = {
    vista: VC, H: 360,
    puntos: { A: [2.2 * Math.cos(200 * deg), 2.2 * Math.sin(200 * deg)], B: [2.2 * Math.cos(260 * deg), 2.2 * Math.sin(260 * deg)], C: [2.2 * Math.cos(20 * deg), 2.2 * Math.sin(20 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var A = enC(P.A), B = enC(P.B), Cc = enC(P.C); P.A = A; P.B = B; P.C = Cc;
      var t = ang(B) - ang(A); while (t < 0) t += 360; if (t > 180) t = 180;
      var Dd = [R * Math.cos((ang(Cc) + t) * deg), R * Math.sin((ang(Cc) + t) * deg)];
      circ(L);
      if (k >= 1) { arco(L, ang(A), ang(B), C.teal); arco(L, ang(Cc), ang(Cc) + t, C.teal); }
      if (k >= 2) { L.poli([O, A, B], { f: C.ambar, fo: 0.2 }); L.poli([O, Cc, Dd], { f: C.ambar, fo: 0.2 }); }
      L.seg(O, A, { c: C.morado, w: 1.8 }); L.seg(O, B, { c: C.morado, w: 1.8 }); L.seg(O, Cc, { c: C.morado, w: 1.8 }); L.seg(O, Dd, { c: C.morado, w: 1.8 });
      an(L, A, O, B, C.verde, '', 26); an(L, Cc, O, Dd, C.verde, '', 26);
      L.seg(A, B, { c: C.rojo, w: 2.6 }); L.seg(Cc, Dd, { c: C.rojo, w: 2.6 });
      if (k >= 2) { H.tic(L, A, B, 1, C.rojo); H.tic(L, Cc, Dd, 1, C.rojo); }
      L.punto(Dd); [[A, 'A'], [B, 'B'], [Cc, 'C'], [Dd, 'D']].forEach(function (z) { etq(L, z[0], z[1]); });
      return H.lect([['∠AOB = ∠COD', v(t, 1) + '°'], ['AB', v(G.dist(A, B))], ['CD', v(G.dist(Cc, Dd))]]) + '<span class="nota">' + (H.EN ? 'D is placed so that ∠COD = ∠AOB.' : 'D se coloca de modo que ∠COD = ∠AOB.') + '</span>';
    }
  };

  /* ---------- 7.4.4 · Radio perpendicular a una cuerda ---------- */
  D['e7-4-4'] = {
    vista: VC, H: 360,
    puntos: { A: [2.2 * Math.cos(200 * deg), 2.2 * Math.sin(200 * deg)], B: [2.2 * Math.cos(320 * deg), 2.2 * Math.sin(320 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var A = enC(P.A), B = enC(P.B); P.A = A; P.B = B;
      var M = G.mid(A, B), Cc = G.norm(M) > 1e-6 ? enC(M) : enC([-(B[1] - A[1]), B[0] - A[0]]);
      var up = G.mul(Cc, -1 / R); circ(L, { dx: up[0] * 14 || 10, dy: -up[1] * 14 || -12 });
      if (k >= 1) L.poli([O, A, B], { f: C.ambar, fo: 0.18 });
      L.seg(A, B, { c: C.teal, w: 2.6 }); L.seg(O, Cc, { c: C.morado, w: 2.4 }); L.recto(O, M, B, { r: 9 });
      L.seg(O, A, { c: C.gris, w: 1.4 }); L.seg(O, B, { c: C.gris, w: 1.4 });
      if (k >= 2) { H.tic(L, A, M, 1, C.rojo); H.tic(L, M, B, 1, C.rojo); an(L, A, O, Cc, C.rojo, '', 24); an(L, Cc, O, B, C.rojo, '', 30); }
      if (k >= 3) { arco(L, ang(A), ang(Cc), C.teal, 4); arco(L, ang(Cc), ang(B), C.ambar, 4); }
      L.punto(M); L.texto(M, 'M', { dx: 10, dy: 12 }); [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(function (z) { L.punto(z[0]); etq(L, z[0], z[1]); });
      return H.lect([['AM', v(G.dist(A, M))], ['MB', v(G.dist(M, B))], ['∠AOC', v(G.angEn(A, O, Cc), 1) + '°'], ['∠COB', v(G.angEn(Cc, O, B), 1) + '°']]);
    }
  };

  /* ---------- 7.4.5 · Cuerdas y distancia al centro ---------- */
  D['e7-4-5'] = {
    vista: VC, H: 360,
    puntos: { M: [0.6, -1.0], N: [-1.4, 0.9] },
    valido: function (P, G) { return G.norm(P.M) < R - 0.1 && G.norm(P.N) < R - 0.1 && G.norm(P.M) > 0.05 && G.norm(P.N) > 0.05; },
    dibuja: function (L, P, G, k) {
      circ(L);
      [[P.M, C.teal], [P.N, C.ambar]].forEach(function (z) {
        var M = z[0], d = G.norm(M), u = [-M[1] / d, M[0] / d], h = Math.sqrt(R * R - d * d);
        var A = G.add(M, G.mul(u, h)), B = G.add(M, G.mul(u, -h));
        L.seg(A, B, { c: z[1], w: 3 }); L.seg(O, M, { c: z[1], w: 1.8, dash: '5 4' }); L.recto(O, M, A, { r: 8 });
        if (k >= 1) { L.seg(O, A, { c: C.gris, w: 1.4 }); L.poli([O, M, A], { f: z[1], fo: 0.18 }); }
      });
      var d1 = G.norm(P.M), d2 = G.norm(P.N);
      return H.lect([[H.EN ? 'teal chord' : 'cuerda verde', v(2 * Math.sqrt(R * R - d1 * d1)), C.teal], ['d₁', v(d1), C.teal], [H.EN ? 'amber chord' : 'cuerda ámbar', v(2 * Math.sqrt(R * R - d2 * d2)), C.ambar], ['d₂', v(d2), C.ambar]]) +
        '<span class="nota">' + (H.EN ? 'Drag the midpoints of the chords.' : 'Arrastre los puntos medios de las cuerdas.') + '</span>';
    }
  };

  /* ---------- 7.5.2 · Ángulo inscrito ---------- */
  D['e7-5-2'] = {
    vista: [-4.4, 4.4, -2.75, 2.75], H: 400,
    puntos: { A: [2.2 * Math.cos(200 * deg), 2.2 * Math.sin(200 * deg)], C: [2.2 * Math.cos(330 * deg), 2.2 * Math.sin(330 * deg)], B: [2.2 * Math.cos(95 * deg), 2.2 * Math.sin(95 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var caso = k >= 15 ? 3 : (k >= 8 ? 2 : (k >= 1 ? 1 : 0)), pos = { 1: [120, 210, 30], 2: [200, 95, 330], 3: [0, 150, 80] };
      if (P._caso !== caso || (caso && k === [0, 1, 8, 15][caso])) { P._caso = caso; if (caso) { var q = pos[caso]; P.A = enC([Math.cos(q[0] * deg), Math.sin(q[0] * deg)]); P.B = enC([Math.cos(q[1] * deg), Math.sin(q[1] * deg)]); P.C = enC([Math.cos(q[2] * deg), Math.sin(q[2] * deg)]); } }
      var A = enC(P.A), B = enC(P.B), Cc = enC(P.C);
      if (caso === 1) Cc = G.mul(B, -1);
      P.A = A; P.B = B; P.C = Cc;
      this.ocultos = caso === 1 ? ['C'] : [];
      var Dd = G.mul(B, -1), arc = arcoSin(A, Cc, B), p = k - (caso === 1 ? 1 : caso === 2 ? 8 : 15);
      // caso real de la figura
      var cx = G.cross(G.sub(A, B), G.sub(O, B)), cy = G.cross(G.sub(O, B), G.sub(Cc, B)), s1 = G.cross(G.sub(A, B), G.sub(Cc, B));
      var real = (Math.abs(cx) < 0.03 || Math.abs(cy) < 0.03) ? 1 : (cx * s1 > 0 && cy * s1 > 0 ? 2 : 3);
      circ(L);
      if (caso === 0 || (caso === 1 && p >= 6)) arco(L, arc[0], arc[1], C.teal, 5);
      if (caso === 1) {
        if (p >= 1) { L.poli([O, A, B], { f: C.rojo, fo: 0.1 }); L.seg(O, A, { c: C.gris, w: 1.8 }); H.tic(L, O, A, 1, C.rojo); H.tic(L, O, B, 1, C.rojo); }
        if (p >= 2) { an(L, B, A, O, C.rojo, '', 26); an(L, O, B, A, C.rojo, '', 30); }
        if (p >= 3) an(L, A, O, Cc, C.morado, '', 22);
        if (p === 3) L.seg(B, Cc, { c: C.morado, w: 4, op: 0.35 });
      } else if (caso >= 2) {
        var a1 = arcoSin(A, Dd, B), a2 = arcoSin(Dd, Cc, B);
        if (p >= 1) { L.seg(B, Dd, { c: C.gris, w: 1.8, dash: '6 4' }); L.punto(Dd); etq(L, Dd, 'D'); }
        if (caso === 2 && p >= 3) { an(L, A, B, Dd, C.teal, '', 40); an(L, Dd, B, Cc, C.morado, '', 46); }
        if (caso === 3 && p >= 2) { an(L, Dd, B, Cc, C.morado, '', 46); an(L, Dd, B, A, C.teal, '', 36); }
        if (p >= 4) { arco(L, a1[0], a1[1], C.teal, 6, R + 0.0); arco(L, a2[0], a2[1], C.morado, 4, R - 0.18); }
        if (p >= 5 || (caso === 2 && p === 2)) arco(L, arc[0], arc[1], C.teal, 3, R + 0.16);
      }
      L.seg(B, A, { c: T, w: 2.4 }); L.seg(B, Cc, { c: T, w: 2.4 });
      an(L, A, B, Cc, C.ambar, '', 26);
      if (caso === 0) { L.seg(O, A, { c: C.morado, w: 1.4, dash: '4 4' }); L.seg(O, Cc, { c: C.morado, w: 1.4, dash: '4 4' }); }
      [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(function (z) { L.punto(z[0], { r: 4 }); etq(L, z[0], z[1]); });
      var x = [['∠ABC', v(G.angEn(A, B, Cc), 1) + '°', C.ambar], ['arco AC', v(arc[2], 1) + '°', C.teal], ['½ arco AC', v(arc[2] / 2, 1) + '°']];
      if (caso === 1 && p >= 3) x.push(['∠AOC', v(G.angEn(A, O, Cc), 1) + '°', C.morado]);
      x.push([H.EN ? 'figure is in case' : 'la figura está en el caso', '<b>' + real + '</b>']);
      return H.lect(x) + (caso && real !== caso ? '<span class="nota">' + (H.EN ? 'You moved the figure out of this case; click the case heading to reset it.' : 'Movió la figura fuera de este caso; pulse el título del caso para recolocarla.') + '</span>' : '');
    }
  };

  /* ---------- 7.5.3 · Corolarios del ángulo inscrito ---------- */
  D['e7-5-3'] = {
    vista: VC, H: 380,
    puntos: { A: [-2.2, 0], C: [2.2, 0], B: [2.2 * Math.cos(110 * deg), 2.2 * Math.sin(110 * deg)], B2: [2.2 * Math.cos(55 * deg), 2.2 * Math.sin(55 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var A = enC(P.A), Cc = enC(P.C), B = enC(P.B), B2 = enC(P.B2); P.A = A; P.C = Cc; P.B = B; P.B2 = B2;
      if (k >= 2) { Cc = G.mul(A, -1); P.C = Cc; }
      this.ocultos = k >= 2 ? ['C', 'B2'] : [];
      circ(L);
      var arc = arcoSin(A, Cc, B); arco(L, arc[0], arc[1], C.teal, 5);
      L.seg(B, A, { c: T, w: 2.2 }); L.seg(B, Cc, { c: T, w: 2.2 }); an(L, A, B, Cc, C.ambar, '', 26);
      if (k === 1 || k === 0) { L.seg(B2, A, { c: C.ambar, w: 2.2 }); L.seg(B2, Cc, { c: C.ambar, w: 2.2 }); an(L, A, B2, Cc, C.ambar, '', 26); etq(L, B2, 'B′'); }
      if (k >= 2) { L.seg(A, Cc, { c: C.morado, w: 2 }); L.recto(A, B, Cc, { r: 11, c: C.rojo }); }
      if (k >= 3) { L.seg(O, B, { c: C.rojo, w: 2, dash: '5 4' }); H.tic(L, O, A, 1, C.rojo); H.tic(L, O, Cc, 1, C.rojo); H.tic(L, O, B, 1, C.rojo); }
      [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(function (z) { etq(L, z[0], z[1]); });
      return H.lect([['∠ABC', v(G.angEn(A, B, Cc), 1) + '°'], ["∠AB′C", v(G.angEn(A, B2, Cc), 1) + '°'], ['arco AC', v(arc[2], 1) + '°', C.teal]]);
    }
  };

  /* ---------- 7.5.5 · Ángulo semi-inscrito ---------- */
  D['e7-5-5'] = {
    vista: VC, H: 380,
    puntos: { A: [2.2 * Math.cos(10 * deg), 2.2 * Math.sin(10 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var Tt = [0, -R], A = enC(P.A); P.A = A; var X = [3.6, -R], Dd = [0, R];
      circ(L);
      L.recta(Tt, X, { c: C.ambar, w: 2.2 }); L.seg(Tt, A, { c: T, w: 2.4 });
      var a1 = 270, a2 = ang(A); arco(L, a1, a2, C.teal, 5);
      an(L, X, Tt, A, C.ambar, '', 30);
      if (k >= 1) { L.seg(Tt, Dd, { c: C.gris, w: 1.6, dash: '6 4' }); L.recto(O, Tt, X, { r: 10 }); L.punto(Dd); etq(L, Dd, 'D'); }
      if (k >= 2) { L.seg(Dd, A, { c: C.morado, w: 1.4, dash: '4 4' }); an(L, A, Tt, Dd, C.morado, '', 44); }
      L.punto(Tt); L.texto(Tt, 'T', { dy: 18 }); L.texto(X, 'X', { dy: -12 }); etq(L, A, 'A');
      var m = (a2 - a1 + 360) % 360;
      return H.lect([['∠XTA', v(G.angEn(X, Tt, A), 1) + '°', C.ambar], ['arco TA', v(m, 1) + '°', C.teal], ['arco / 2', v(m / 2, 1) + '°']]);
    }
  };

  /* ---------- 7.5.6 · Ángulos interiores y exteriores ---------- */
  D['e7-5-6'] = {
    vista: [-3.0, 7.2, -3.0, 3.0], H: 360,
    puntos: { A: [2.2 * Math.cos(150 * deg), 2.2 * Math.sin(150 * deg)], B: [2.2 * Math.cos(220 * deg), 2.2 * Math.sin(220 * deg)], C: [2.2 * Math.cos(295 * deg), 2.2 * Math.sin(295 * deg)], D: [2.2 * Math.cos(15 * deg), 2.2 * Math.sin(10 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      ['A', 'B', 'C', 'D'].forEach(function (q) { P[q] = enC(P[q]); });
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D;
      this.ocultos = k >= 2 ? ['C', 'D'] : [];
      circ(L);
      if (k <= 1) { // cuerdas AC y BD que se cortan dentro
        var Pp = H.corte(A, Cc, B, Dd);
        L.seg(A, Cc, { c: T, w: 2.2 }); L.seg(B, Dd, { c: T, w: 2.2 });
        arco(L, ang(A), ang(B), C.teal, 5); arco(L, ang(Cc), ang(Dd), C.ambar, 5);
        if (Pp) { an(L, A, Pp, B, C.rojo, '', 22); L.punto(Pp); L.texto(Pp, 'P', { dx: 12, dy: -6 }); }
        if (k === 1) { L.seg(B, Cc, { c: C.morado, w: 1.8, dash: '5 4' }); if (Pp) L.poli([B, Pp, Cc], { f: C.morado, fo: 0.15 }); }
        [[A, 'A'], [B, 'B'], [Cc, 'C'], [Dd, 'D']].forEach(function (z) { etq(L, z[0], z[1]); });
        var mAB = (ang(B) - ang(A) + 360) % 360, mCD = (ang(Dd) - ang(Cc) + 360) % 360;
        return H.lect([['∠APB', Pp ? v(G.angEn(A, Pp, B), 1) + '°' : '—', C.rojo], ['(AB + CD)/2', v((mAB + mCD) / 2, 1) + '°']]);
      }
      // punto exterior
      var Pe = [5.6, 0.4], s1 = A, s2 = B; // secantes desde Pe por A y por B
      var otro = function (X) { var d = G.sub(X, Pe), u = G.mul(d, 1 / G.norm(d)), b = G.dot(G.sub(Pe, O), u), c = G.dot(G.sub(Pe, O), G.sub(Pe, O)) - R * R, disc = b * b - c; if (disc < 0) return null; var t1 = -b - Math.sqrt(disc); return G.add(Pe, G.mul(u, t1)); };
      var Cn = otro(A), Dn = otro(B);
      L.seg(Pe, A, { c: T, w: 2.2 }); L.seg(Pe, B, { c: T, w: 2.2 });
      arco(L, ang(A), ang(B), C.teal, 5); if (Cn && Dn) arco(L, ang(Dn), ang(Cn), C.ambar, 5);
      an(L, A, Pe, B, C.rojo, '', 30);
      if (k >= 3 && Dn) { L.seg(A, Dn, { c: C.morado, w: 1.8, dash: '5 4' }); L.poli([Pe, A, Dn], { f: C.morado, fo: 0.12 }); }
      L.punto(Pe); L.texto(Pe, 'P', { dx: 12 }); etq(L, A, 'A'); etq(L, B, 'B'); if (Cn) { L.punto(Cn); etq(L, Cn, 'C'); } if (Dn) { L.punto(Dn); etq(L, Dn, 'D'); }
      var mAB2 = Math.abs((ang(B) - ang(A) + 360) % 360), mCD2 = Cn && Dn ? (ang(Cn) - ang(Dn) + 360) % 360 : 0;
      return H.lect([['∠P', v(G.angEn(A, Pe, B), 1) + '°', C.rojo], ['(AB − CD)/2', v((mAB2 - mCD2) / 2, 1) + '°']]) + '<span class="nota">' + (H.EN ? 'Move A and B on the far arc.' : 'Mueva A y B sobre el arco lejano.') + '</span>';
    }
  };

  /* ---------- 7.6.2 · Cuadrilátero cíclico ---------- */
  D['e7-6-2'] = {
    vista: VC, H: 380,
    puntos: { A: [2.2 * Math.cos(150 * deg), 2.2 * Math.sin(150 * deg)], B: [2.2 * Math.cos(220 * deg), 2.2 * Math.sin(220 * deg)], C: [2.2 * Math.cos(320 * deg), 2.2 * Math.sin(320 * deg)], D: [2.2 * Math.cos(60 * deg), 2.2 * Math.sin(60 * deg)] },
    ajusta: function (k, p, P, G) { if (k === 'C') return p; return enC(p); },
    dibuja: function (L, P, G, k) {
      ['A', 'B', 'D'].forEach(function (q) { P[q] = enC(P[q]); });
      if (k <= 1) { P.C = enC(P.C); P._fuera = 0; } else if (!P._fuera) { P._fuera = 1; P.C = G.mul(enC(P.C), 0.7); }
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D;
      circ(L);
      L.poli([A, B, Cc, Dd], { f: C.ambar, fo: 0.1, c: T, w: 2.2 });
      if (k === 1) { arco(L, ang(B), ang(Dd), C.teal, 5); arco(L, ang(Dd), ang(B), C.morado, 5); }
      an(L, B, A, Dd, C.teal, '', 26); an(L, B, Cc, Dd, C.morado, '', 26);
      if (k >= 3) { var Cp = enC(Cc); var Cpp = (function () { var d = G.sub(Cc, B), u = G.mul(d, 1 / G.norm(d)), b = G.dot(G.sub(B, O), u), c = G.dot(G.sub(B, O), G.sub(B, O)) - R * R, disc = b * b - c; return G.add(B, G.mul(u, -b + Math.sqrt(Math.max(0, disc)))); })(); L.seg(B, Cpp, { c: C.rojo, w: 1.6, dash: '5 4' }); L.punto(Cpp, { c: C.rojo }); L.texto(Cpp, 'C′', { dx: 12, dy: -6, c: C.rojo }); L.seg(Cpp, Dd, { c: C.rojo, w: 1.6, dash: '5 4' }); }
      [[A, 'A'], [B, 'B'], [Dd, 'D']].forEach(function (z) { etq(L, z[0], z[1]); }); L.texto(Cc, 'C', { dx: 12, dy: 10 });
      var sA = G.angEn(B, A, Dd), sC = G.angEn(B, Cc, Dd);
      return H.lect([['∠A', v(sA, 1) + '°', C.teal], ['∠C', v(sC, 1) + '°', C.morado], ['∠A + ∠C', v(sA + sC, 1) + '°'], [H.EN ? 'C on the circle?' : '¿C en la circunferencia?', Math.abs(G.norm(Cc) - R) < 0.03 ? (H.EN ? 'yes' : 'sí') : 'no']]) +
        (k >= 2 ? '<span class="nota">' + (H.EN ? 'From step 2 on, C can be dragged off the circle.' : 'Desde el paso 2, C se puede sacar de la circunferencia.') + '</span>' : '');
    }
  };

  /* ---------- 7.6.3 · Paralelogramos y trapecios cíclicos ---------- */
  D['e7-6-3'] = {
    vista: VC, H: 380,
    puntos: { A: [2.2 * Math.cos(150 * deg), 2.2 * Math.sin(150 * deg)], D: [2.2 * Math.cos(110 * deg), 2.2 * Math.sin(110 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var A = enC(P.A), Dd = enC(P.D); P.A = A; P.D = Dd;
      var B = [A[0], -A[1]], Cc = [Dd[0] * (k === 1 ? 1 : -1), -Dd[1]];
      if (k === 1) { B = G.mul(Dd, -1); Cc = G.mul(A, -1); } else { B = [-A[0], A[1]]; Cc = [-Dd[0], Dd[1]]; }
      circ(L);
      L.poli([A, B, Cc, Dd], { f: C.ambar, fo: 0.15, c: T, w: 2.2 });
      if (k === 1) { L.seg(A, Cc, { c: C.gris, w: 1.4, dash: '5 4' }); L.seg(B, Dd, { c: C.gris, w: 1.4, dash: '5 4' }); L.recto(Dd, A, B, { r: 10 }); L.recto(A, B, Cc, { r: 10 }); L.recto(B, Cc, Dd, { r: 10 }); L.recto(Cc, Dd, A, { r: 10 }); }
      if (k !== 1) { H.tic(L, A, Dd, 1); H.tic(L, B, Cc, 1); }
      if (k === 2) { an(L, B, A, Dd, C.teal, '', 22); an(L, Cc, B, A, C.teal, '', 22); }
      [[A, 'A'], [B, 'B'], [Cc, 'C'], [Dd, 'D']].forEach(function (z) { etq(L, z[0], z[1]); });
      return H.lect([[k === 1 ? (H.EN ? 'rectangle' : 'rectángulo') : (H.EN ? 'isosceles trapezoid' : 'trapecio isósceles'), '']]);
    }
  };

  /* ---------- 7.6.4 · Ptolomeo ---------- */
  D['e7-6-4'] = {
    vista: VC, H: 380,
    puntos: { A: [2.2 * Math.cos(150 * deg), 2.2 * Math.sin(150 * deg)], B: [2.2 * Math.cos(215 * deg), 2.2 * Math.sin(215 * deg)], C: [2.2 * Math.cos(320 * deg), 2.2 * Math.sin(320 * deg)], D: [2.2 * Math.cos(55 * deg), 2.2 * Math.sin(55 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      ['A', 'B', 'C', 'D'].forEach(function (q) { P[q] = enC(P[q]); });
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D;
      // E en AC con ∠ABE = ∠DBC
      var th = G.angEn(Dd, B, Cc), uBA = G.sub(A, B), dir = H.rot(G.add(B, uBA), B, (G.cross(G.sub(A, B), G.sub(Cc, B)) > 0 ? 1 : -1) * th * deg);
      var E = H.corte(B, dir, A, Cc) || G.mid(A, Cc);
      circ(L);
      L.poli([A, B, Cc, Dd], { f: C.verde, fo: 0.06, c: T, w: 2.2 });
      L.seg(A, Cc, { c: C.gris, w: 1.8 }); L.seg(B, Dd, { c: C.gris, w: 1.8 });
      if (k >= 1) { L.seg(B, E, { c: C.rojo, w: 2.2 }); L.punto(E, { c: C.rojo }); L.texto(E, 'E', { dx: 12, dy: -6, c: C.rojo }); an(L, A, B, E, C.rojo, '', 30); an(L, Dd, B, Cc, C.rojo, '', 36); }
      if (k === 2) { L.poli([A, B, E], { f: C.teal, fo: 0.25 }); L.poli([Dd, B, Cc], { f: C.teal, fo: 0.18 }); }
      if (k === 3) { L.poli([A, B, Dd], { f: C.ambar, fo: 0.2 }); L.poli([E, B, Cc], { f: C.ambar, fo: 0.25 }); }
      [[A, 'A'], [B, 'B'], [Cc, 'C'], [Dd, 'D']].forEach(function (z) { etq(L, z[0], z[1]); });
      var lhs = G.dist(A, Cc) * G.dist(B, Dd), rhs = G.dist(A, B) * G.dist(Cc, Dd) + G.dist(A, Dd) * G.dist(B, Cc);
      return H.lect([['AC·BD', v(lhs)], ['AB·CD + AD·BC', v(rhs)]]);
    }
  };

  /* ---------- 7.7.1 · Dos circunferencias ---------- */
  D['e7-7-1'] = {
    vista: [-5.0, 7.0, -3.2, 3.2], H: 360,
    puntos: { O2: [3.0, 0.4] },
    deslizadores: [{ nombre: 'r2', etiqueta: 'r₂', min: 0.4, max: 2.4, valor: 1.4, paso: 0.05, formato: function (x) { return G.fmt(x, 2); } }],
    dibuja: function (L, P, G, k) {
      var O1 = [0, 0], r1 = 2.4, r2 = P._r2 || 1.4, O2 = P.O2, d = G.norm(O2);
      L.circ(O1, r1, { c: C.teal, w: 2, f: C.teal, fo: 0.06 }); L.circ(O2, r2, { c: C.ambar, w: 2, f: C.ambar, fo: 0.08 });
      L.recta(O1, d > 1e-6 ? O2 : [1, 0], { c: C.gris, w: 1.2, dash: '5 4' });
      var caso;
      if (d < 1e-3) caso = H.EN ? 'concentric' : 'concéntricas';
      else if (d > r1 + r2 + 0.04) caso = H.EN ? 'exterior' : 'exteriores';
      else if (Math.abs(d - r1 - r2) <= 0.04) caso = H.EN ? 'externally tangent' : 'tangentes exteriores';
      else if (d > Math.abs(r1 - r2) + 0.04) caso = H.EN ? 'secant' : 'secantes';
      else if (Math.abs(d - Math.abs(r1 - r2)) <= 0.04) caso = H.EN ? 'internally tangent' : 'tangentes interiores';
      else caso = H.EN ? 'one inside the other' : 'una interior a la otra';
      if (d > Math.abs(r1 - r2) - 0.04 && d < r1 + r2 + 0.04 && d > 1e-3) {
        var a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, r1 * r1 - a * a)), u = G.mul(O2, 1 / d), M = G.mul(u, a), n = [-u[1], u[0]];
        var P1 = G.add(M, G.mul(n, hh)), P2 = G.add(M, G.mul(n, -hh));
        if (k >= 1 || true) { L.seg(P1, P2, { c: C.rojo, w: 2.4 }); }
        if (k >= 2) { L.poli([O1, O2, P1], { f: C.morado, fo: 0.15, c: C.morado, w: 1.6 }); }
        L.punto(P1, { c: C.rojo, r: 5 }); if (hh > 0.02) L.punto(P2, { c: C.rojo, r: 5 });
      }
      L.punto(O1); L.texto(O1, 'O₁', { dx: -12, dy: 14 }); L.punto(O2); L.texto(O2, 'O₂', { dx: 14, dy: 14 });
      return H.lect([['d', v(d)], ['r₁ + r₂', v(r1 + r2)], ['r₁ − r₂', v(Math.abs(r1 - r2))], [H.EN ? 'position' : 'posición', '<b>' + caso + '</b>']]);
    }
  };

  /* ---------- 7.8.1 · El número π ---------- */
  D['e7-8-1'] = {
    vista: [-6.2, 6.2, -2.6, 2.6], H: 300,
    puntos: {},
    deslizadores: [{ nombre: 'n', etiqueta: H.EN ? 'sides n' : 'lados n', min: 3, max: 48, valor: 6 }, { nombre: 'r', etiqueta: H.EN ? "second radius r'" : "segundo radio r′", min: 0.6, max: 2.2, valor: 1.4, paso: 0.05, formato: function (x) { return G.fmt(x, 2); } }],
    dibuja: function (L, P, G, k) {
      var n = P._n || 6, r2 = P._r || 1.4, r1 = 2.2, c1 = [-3.0, 0], c2 = [3.4, 0];
      function pol(c, r, f) { var ps = []; for (var i = 0; i < n; i++) { var t = Math.PI / 2 + 2 * Math.PI * i / n; ps.push([c[0] + f * r * Math.cos(t), c[1] + f * r * Math.sin(t)]); } return ps; }
      var fc = 1 / Math.cos(Math.PI / n);
      [[c1, r1], [c2, r2]].forEach(function (z) {
        L.circ(z[0], z[1], { c: T, w: 1.8 });
        L.poli(pol(z[0], z[1], 1), { f: C.teal, fo: 0.15, c: C.teal, w: 1.6 });
        if (k >= 1) L.poli(pol(z[0], z[1], fc), { f: 'none', c: C.ambar, w: 1.6 });
      });
      var pn = 2 * n * Math.sin(Math.PI / n), Pn = 2 * n * Math.tan(Math.PI / n);
      return H.lect([['n', n], ['pₙ/(2r)', H.v(pn / 2, 4), C.teal], ['Pₙ/(2r)', H.v(Pn / 2, 4), C.ambar], ['π', '3,1416']]) + '<span class="nota">' + (H.EN ? 'The ratios do not depend on the radius: they are the same for both circles.' : 'Las razones no dependen del radio: son las mismas para las dos circunferencias.') + '</span>';
    }
  };

  /* ---------- 7.8.2 · Área del círculo ---------- */
  D['e7-8-2'] = {
    vista: [-2.6, 10.4, -2.6, 2.6], H: 300,
    puntos: {},
    deslizadores: [{ nombre: 'n', etiqueta: H.EN ? 'slices' : 'porciones', min: 4, max: 60, valor: 12, paso: 2 }],
    dibuja: function (L, P, G, k) {
      var n = P._n || 12, r = 2.0, c = [0, 0];
      for (var i = 0; i < n; i++) { var t1 = 2 * Math.PI * i / n, t2 = 2 * Math.PI * (i + 1) / n; L.poli([c, [r * Math.cos(t1), r * Math.sin(t1)], [r * Math.cos(t2), r * Math.sin(t2)]], { f: i % 2 ? C.teal : C.ambar, fo: 0.3, c: '#fff', w: 0.8 }); }
      L.circ(c, r, { c: T, w: 1.8 });
      if (k >= 1) { // porciones alineadas: casi un rectángulo de base πr y altura r
        var l = 2 * r * Math.sin(Math.PI / n), ap = r * Math.cos(Math.PI / n), x0 = 3.0, y0 = -r / 2;
        for (i = 0; i < n; i++) { var up = i % 2 === 0, bx = x0 + (i >> 1) * l + (up ? 0 : l / 2); L.poli(up ? [[bx, y0], [bx + l, y0], [bx + l / 2, y0 + ap]] : [[bx, y0 + ap], [bx + l, y0 + ap], [bx + l / 2, y0]], { f: i % 2 ? C.teal : C.ambar, fo: 0.35, c: '#fff', w: 0.6 }); }
        L.seg([x0, y0 - 0.25], [x0 + n * l / 2, y0 - 0.25], { c: C.rojo, w: 2 }); L.texto([x0 + n * l / 4, y0 - 0.25], '≈ πr', { dy: 14, c: C.rojo, it: false });
        L.seg([x0 - 0.2, y0], [x0 - 0.2, y0 + ap], { c: C.morado, w: 2 }); L.texto([x0 - 0.2, y0 + ap / 2], 'r', { dx: -10, c: C.morado });
      }
      var aIns = n * r * r * Math.sin(2 * Math.PI / n) / 2, aCir = n * r * r * Math.tan(Math.PI / n);
      return H.lect([[H.EN ? 'inscribed / r²' : 'inscrito / r²', H.v(aIns / (r * r), 4), C.teal], [H.EN ? 'circumscribed / r²' : 'circunscrito / r²', H.v(aCir / (r * r), 4), C.ambar], ['π', '3,1416']]);
    }
  };

  /* ---------- 7.8.4 · Arcos, sectores y segmentos ---------- */
  D['e7-8-4'] = {
    vista: VC, H: 380,
    puntos: { B: [2.2 * Math.cos(110 * deg), 2.2 * Math.sin(110 * deg)] },
    ajusta: ajC,
    dibuja: function (L, P, G, k) {
      var B = enC(P.B); P.B = B; var A = [R, 0], th = ang(B), al = th * deg;
      var ps = [O]; for (var i = 0; i <= 40; i++) ps.push([R * Math.cos(al * i / 40), R * Math.sin(al * i / 40)]);
      circ(L);
      if (k === 2 || k === 0) L.poli(ps, { f: C.ambar, fo: 0.3 });
      if (k === 3) { L.poli(ps.slice(1), { f: C.morado, fo: 0.35 }); L.poli([O, A, B], { f: C.teal, fo: 0.15, c: C.teal, w: 1.4 }); var Hh = H.pie(B, O, A); L.seg(B, Hh, { c: C.teal, w: 1.6, dash: '5 4' }); }
      arco(L, 0, th, C.rojo, k === 1 ? 6 : 4);
      L.seg(O, A, { c: T, w: 1.8 }); L.seg(O, B, { c: T, w: 1.8 }); an(L, A, O, B, C.verde, 'α', 22);
      etq(L, A, 'A'); etq(L, B, 'B');
      var x = [['θ', v(th, 1) + '°'], ['α', v(al, 3) + ' rad']];
      if (k <= 1) x.push([H.EN ? 'arc length' : 'longitud del arco', v(al * R, 3), C.rojo]);
      if (k === 2) x.push([H.EN ? 'sector' : 'sector', v(al * R * R / 2, 3), C.ambar]);
      if (k === 3) x.push([H.EN ? 'segment' : 'segmento', v(R * R / 2 * (al - Math.sin(al)), 3), C.morado]);
      return H.lect(x) + '<span class="nota">r = ' + G.fmt(R, 1) + '</span>';
    }
  };
})();

/* Demostraciones interactivas · Capítulo 8 (geometría del espacio) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420', PI = Math.PI;
  function n(x, d) { var r = Math.round(x * 1000) / 1000; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function sl(nm, et, mn, mx, va, pa, dec) { return { nombre: nm, etiqueta: et, min: mn, max: mx, valor: va, paso: pa || 0.1, formato: function (x) { return G.fmt(x, dec === undefined ? (pa && pa >= 1 ? 0 : 1) : dec); } }; }
  function val(P, k, d) { return P['_' + k] === undefined ? d : P['_' + k]; }
  var giro = { nombre: 'az', etiqueta: H.EN ? 'turn' : 'giro', min: -80, max: 80, valor: 25, formato: function (x) { return x + '°'; } };
  function esp(P, el) { return H.esp(val(P, 'az', 25), el === undefined ? 26 : el); }
  function P3(L, E, ps, o) { L.poli(ps.map(E.p), o); }
  function S3(L, E, a, b, c, w, dash, op) { L.seg(E.p(a), E.p(b), { c: c || T, w: w || 2, dash: dash, op: op }); }
  function R3(L, E, a, b, c, w) { var d = E.sub(b, a); S3(L, E, E.add(a, E.mul(d, -3)), E.add(a, E.mul(d, 4)), c, w); }
  function pt(L, E, X, c, r) { L.punto(E.p(X), { c: c || T, r: r || 4.5 }); }
  function t3(L, E, X, t, c, dx, dy) { L.texto(E.p(X), t, { dx: dx === undefined ? 12 : dx, dy: dy === undefined ? -10 : dy, c: c }); }
  function quad(L, E, c, u, v, col, fo, nombre) { P3(L, E, [E.sub(E.sub(c, u), v), E.sub(E.add(c, u), v), E.add(E.add(c, u), v), E.add(E.sub(c, u), v)], { f: col, fo: fo === undefined ? 0.12 : fo, c: col, w: 1 }); if (nombre) t3(L, E, E.add(E.add(c, u), v), nombre, col, -14, 14); }
  function recto3(L, E, V, a, b, s) { s = s || 0.22; var u = E.mul(a, s / E.norm(a)), w = E.mul(b, s / E.norm(b)); L.poli([E.add(V, u), E.add(E.add(V, u), w), E.add(V, w)].map(E.p).concat([E.p(V)]), { f: 'none', c: T, w: 1.2 }); }
  function polig(c, r, k, z, fase) { var ps = []; for (var i = 0; i < k; i++) { var t = (fase || 0) + 2 * PI * i / k; ps.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z]); } return ps; }
  function per(ps) { var s = 0; for (var i = 0; i < ps.length; i++) s += Math.hypot(ps[i][0] - ps[(i + 1) % ps.length][0], ps[i][1] - ps[(i + 1) % ps.length][1]); return s; }
  function areaXY(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var p = ps[i], q = ps[(i + 1) % ps.length]; s += p[0] * q[1] - p[1] * q[0]; } return Math.abs(s) / 2; }
  var V3 = [-4.4, 4.4, -2.4, 4.2], si = function () { return H.EN ? 'yes' : 'sí'; };

  /* ---------- 8.2.2 · Paralelismo de recta y plano ---------- */
  D['e8-2-2'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('h', H.EN ? 'height of ℓ' : 'altura de ℓ', 0.4, 2.4, 1.6), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), h = val(P, 'h', 1.6), u = [1, 0.35, 0], A = [-0.4, -0.3, 0], B = [-0.4, -0.3, h];
      quad(L, E, [0.3, 0.4, 0], [2.6, 0, 0], [0, 1.8, 0], C.teal, 0.12, 'α');
      if (k >= 1) P3(L, E, [E.add(A, E.mul(u, -2)), E.add(A, E.mul(u, 2.6)), E.add(B, E.mul(u, 2.6)), E.add(B, E.mul(u, -2))], { f: C.ambar, fo: 0.15, c: C.ambar, w: 1 });
      S3(L, E, E.add(A, E.mul(u, -2)), E.add(A, E.mul(u, 2.6)), C.teal, 2.6); S3(L, E, E.add(B, E.mul(u, -2)), E.add(B, E.mul(u, 2.6)), C.rojo, 2.6);
      t3(L, E, E.add(A, E.mul(u, 2.6)), 'm', C.teal); t3(L, E, E.add(B, E.mul(u, 2.6)), 'ℓ', C.rojo); if (k >= 1) t3(L, E, E.add(B, E.mul(u, -2)), 'β', C.ambar, -16, -6);
      if (k >= 2) { var X = E.add(A, E.mul(u, 1)); S3(L, E, E.add(B, E.mul(u, 1)), X, C.morado, 1.6, '4 4'); pt(L, E, X, C.morado, 5); t3(L, E, X, 'P?', C.morado, 10, 16); }
      return H.lect([['ℓ ∩ α', '∅'], ['d(ℓ, α)', n(h)]]);
    }
  };

  /* ---------- 8.2.3 · Planos paralelos cortados por un tercero ---------- */
  D['e8-2-3'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('a', H.EN ? 'tilt of γ' : 'inclinación de γ', 20, 80, 55, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), a = val(P, 'a', 55) * PI / 180, z1 = 0, z2 = 2, d = [Math.cos(a), 0, Math.sin(a)], c0 = [0, 0, 1];
      quad(L, E, [0, 0, z1], [2.6, 0, 0], [0, 1.7, 0], C.teal, 0.1, 'α'); quad(L, E, [0, 0, z2], [2.6, 0, 0], [0, 1.7, 0], C.teal, 0.1, 'β');
      var tz = function (z) { var t = (z - c0[2]) / d[2]; return E.add(c0, E.mul(d, t)); };
      P3(L, E, [E.add(tz(-0.4), [0, -1.7, 0]), E.add(tz(2.4), [0, -1.7, 0]), E.add(tz(2.4), [0, 1.7, 0]), E.add(tz(-0.4), [0, 1.7, 0])], { f: C.ambar, fo: 0.16, c: C.ambar, w: 1 });
      t3(L, E, E.add(tz(2.4), [0, 1.7, 0]), 'γ', C.ambar);
      if (k >= 1) { S3(L, E, E.add(tz(z1), [0, -1.7, 0]), E.add(tz(z1), [0, 1.7, 0]), C.rojo, 3); S3(L, E, E.add(tz(z2), [0, -1.7, 0]), E.add(tz(z2), [0, 1.7, 0]), C.rojo, 3); t3(L, E, E.add(tz(z1), [0, 1.7, 0]), 'ℓ', C.rojo, 12, 14); t3(L, E, E.add(tz(z2), [0, 1.7, 0]), 'm', C.rojo, 12, 14); }
      return H.lect([['ℓ, m ⊂ γ', si()], ['ℓ ∩ m', '∅'], ['ℓ ∥ m', k >= 2 ? '<b>' + si() + '</b>' : '?']]);
    }
  };

  /* ---------- 8.2.5 · Criterio de perpendicularidad ---------- */
  D['e8-2-5'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('r', H.EN ? 'direction of r' : 'dirección de r', 20, 160, 115, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 22), Pp = [0, 0, 0], m = [1, 0, 0], nn = [Math.cos(1.2), Math.sin(1.2), 0], th = val(P, 'r', 115) * PI / 180, r = [Math.cos(th), Math.sin(th), 0];
      var Q = [0, 0, 1.7], Q2 = [0, 0, -1.7], A = E.mul(m, 2), B = E.mul(nn, -1.6);
      var cr = function (p, q) { return p[0] * q[1] - p[1] * q[0]; }, s = cr(r, A) / cr(r, E.sub(A, B)), Cc = E.add(A, E.mul(E.sub(B, A), s));
      quad(L, E, [0.2, 0.1, 0], [2.8, 0, 0], [0, 2, 0], C.teal, 0.1, 'α');
      S3(L, E, E.mul(m, -2.4), E.mul(m, 2.6), C.teal, 2); S3(L, E, E.mul(nn, -2), E.mul(nn, 1.8), C.teal, 2); t3(L, E, E.mul(m, 2.6), 'm', C.teal); t3(L, E, E.mul(nn, 1.8), 'n', C.teal);
      S3(L, E, E.mul(r, -2.2), E.mul(r, 2.2), C.ambar, 2.4); t3(L, E, E.mul(r, 2.2), 'r', C.ambar);
      S3(L, E, [0, 0, -2.1], [0, 0, 2.3], C.rojo, 2.6); t3(L, E, [0, 0, 2.3], 'ℓ', C.rojo);
      recto3(L, E, Pp, m, [0, 0, 1]); recto3(L, E, Pp, nn, [0, 0, 1]);
      if (k >= 1) { pt(L, E, A); pt(L, E, B); S3(L, E, A, B, T, 1.6); pt(L, E, Cc, C.ambar, 5); t3(L, E, A, 'A', T, 8, 16); t3(L, E, B, 'B', T, -14, 14); t3(L, E, Cc, 'C', C.ambar, 10, 16); }
      if (k >= 2) { pt(L, E, Q); pt(L, E, Q2); t3(L, E, Q, 'Q', T, -14); t3(L, E, Q2, 'Q′', T, -16, 10); [A, B].forEach(function (X) { S3(L, E, X, Q, C.morado, 1.4, '4 3'); S3(L, E, X, Q2, C.morado, 1.4, '4 3'); }); }
      if (k >= 3) { S3(L, E, Cc, Q, C.rojo, 1.8); S3(L, E, Cc, Q2, C.rojo, 1.8); }
      if (k >= 4) recto3(L, E, Pp, r, [0, 0, 1], 0.3);
      pt(L, E, Pp); t3(L, E, Pp, 'P', T, -14, 14);
      var x = [];
      if (k >= 2) x.push(['AQ = AQ′', n(E.norm(E.sub(A, Q)))], ['BQ = BQ′', n(E.norm(E.sub(B, Q)))]);
      if (k >= 3) x.push(['CQ', n(E.norm(E.sub(Cc, Q))), C.rojo], ['CQ′', n(E.norm(E.sub(Cc, Q2))), C.rojo]);
      x.push(['∠(ℓ, r)', '90°']);
      return H.lect(x);
    }
  };

  /* ---------- 8.3.2 · Proyección de una recta ---------- */
  D['e8-3-2'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('a', H.EN ? 'height of A' : 'altura de A', 0.3, 2.6, 2.2), sl('b', H.EN ? 'height of B' : 'altura de B', 0.3, 2.6, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), A = [-1.6, -0.4, val(P, 'a', 2.2)], B = [1.8, 0.6, val(P, 'b', 1)], A1 = [A[0], A[1], 0], B1 = [B[0], B[1], 0];
      quad(L, E, [0, 0.2, 0], [2.9, 0, 0], [0, 1.8, 0], C.teal, 0.12, 'α');
      if (k >= 1) P3(L, E, [A1, B1, B, A], { f: C.ambar, fo: 0.18, c: C.ambar, w: 1 });
      S3(L, E, A, A1, C.gris, 1.4, '4 4'); S3(L, E, B, B1, C.gris, 1.4, '4 4');
      S3(L, E, A, B, T, 2.8); S3(L, E, A1, B1, C.teal, 2.8);
      if (k >= 2) { var X = [B[0], B[1], A[2]]; S3(L, E, A, X, C.rojo, 1.8, '5 4'); P3(L, E, [A, X, B], { f: C.rojo, fo: 0.15 }); }
      [[A, 'A'], [B, 'B'], [A1, 'A′'], [B1, 'B′']].forEach(function (z) { pt(L, E, z[0]); t3(L, E, z[0], z[1]); });
      return H.lect([['AB', n(E.norm(E.sub(B, A))), T], ['A′B′', n(E.norm(E.sub(B1, A1))), C.teal]]);
    }
  };

  /* ---------- 8.3.4 · Tres perpendiculares ---------- */
  D['e8-3-4'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('r', H.EN ? 'direction of r' : 'dirección de r', 0, 170, 10, 1), sl('h', H.EN ? 'height of P' : 'altura de P', 0.6, 2.6, 2), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), th = val(P, 'r', 10) * PI / 180, d = [Math.cos(th), Math.sin(th), 0], P1 = [-0.6, -0.6, 0], Pp = [-0.6, -0.6, val(P, 'h', 2)], R0 = [0.4, 0.9, 0];
      var Hh = E.add(R0, E.mul(d, E.dot(E.sub(P1, R0), d))), A = E.add(Hh, E.mul(d, -1.3)), B = E.add(Hh, E.mul(d, 1.3));
      quad(L, E, [0, 0.2, 0], [2.9, 0, 0], [0, 2, 0], C.teal, 0.1, 'α');
      S3(L, E, E.add(R0, E.mul(d, -3)), E.add(R0, E.mul(d, 3)), C.ambar, 2.4); t3(L, E, E.add(Hh, E.mul(d, 2.2)), 'r', C.ambar);
      S3(L, E, Pp, P1, C.gris, 1.8); recto3(L, E, P1, [1, 0, 0], [0, 0, 1], 0.2);
      S3(L, E, P1, Hh, C.teal, 2.2); recto3(L, E, Hh, d, E.sub(P1, Hh), 0.2);
      if (k >= 1) { pt(L, E, A); pt(L, E, B); S3(L, E, P1, A, C.teal, 1.2, '4 4'); S3(L, E, P1, B, C.teal, 1.2, '4 4'); t3(L, E, A, 'A', T, -6, 16); t3(L, E, B, 'B', T, 4, 16); }
      if (k >= 2) { S3(L, E, Pp, A, C.morado, 1.6); S3(L, E, Pp, B, C.morado, 1.6); P3(L, E, [Pp, A, B], { f: C.morado, fo: 0.12 }); }
      if (k >= 3) { S3(L, E, Pp, Hh, C.rojo, 2.6); recto3(L, E, Hh, d, E.sub(Pp, Hh), 0.25); }
      pt(L, E, Pp); pt(L, E, P1); pt(L, E, Hh, C.rojo, 5); t3(L, E, Pp, 'P'); t3(L, E, P1, 'P′', T, -18, 14); t3(L, E, Hh, 'H', C.rojo, 10, 16);
      var x = [];
      if (k >= 1) x.push(["P′A = P′B", n(E.norm(E.sub(P1, A)))]);
      if (k >= 2) x.push(['PA', n(E.norm(E.sub(Pp, A))), C.morado], ['PB', n(E.norm(E.sub(Pp, B))), C.morado]);
      var w = E.sub(Pp, Hh); x.push(['∠(PH, r)', H.v(Math.acos(E.dot(w, d) / E.norm(w)) * 180 / PI, 1) + '°', C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 8.3.5 · Distancia entre rectas alabeadas ---------- */
  D['e8-3-5'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('a', H.EN ? 'direction of ℓ' : 'dirección de ℓ', 20, 160, 70, 1), sl('t', H.EN ? 'point X on ℓ' : 'punto X en ℓ', -1.6, 1.6, 0.9), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), h = 1.8, th = val(P, 'a', 70) * PI / 180, u = [Math.cos(th), Math.sin(th), 0], m0 = [-0.3, -0.5, 0], mv = [1, 0, 0], l0 = [0.5, 0.3, h];
      var cr = function (p, q) { return p[0] * q[1] - p[1] * q[0]; }, s = cr(u, E.sub(l0, m0)) / cr(u, mv), Bp = E.add(m0, E.mul(mv, s)), Ap = [Bp[0], Bp[1], h];
      var X = E.add(Ap, E.mul(u, val(P, 't', 0.9)));
      quad(L, E, [0, 0, 0], [2.9, 0, 0], [0, 2, 0], C.teal, 0.1, 'α');
      S3(L, E, E.add(m0, E.mul(mv, -2.6)), E.add(m0, E.mul(mv, 2.6)), C.teal, 2.6); t3(L, E, E.add(m0, E.mul(mv, 2.6)), 'm', C.teal);
      S3(L, E, E.add(Ap, E.mul(u, -2)), E.add(Ap, E.mul(u, 2)), C.ambar, 2.6); t3(L, E, E.add(Ap, E.mul(u, 2)), 'ℓ', C.ambar);
      if (k >= 1) { S3(L, E, [Ap[0] - 2 * u[0], Ap[1] - 2 * u[1], 0], [Ap[0] + 2 * u[0], Ap[1] + 2 * u[1], 0], C.ambar, 1.6, '6 4'); t3(L, E, [Ap[0] + 2 * u[0], Ap[1] + 2 * u[1], 0], 'ℓ′', C.ambar, 10, 14); }
      if (k >= 2) { S3(L, E, Ap, Bp, C.rojo, 3); pt(L, E, Ap, C.rojo); pt(L, E, Bp, C.rojo); t3(L, E, Ap, 'A', C.rojo, -14); t3(L, E, Bp, 'B', C.rojo, -14, 16); }
      if (k >= 3) { var Y = E.add(Bp, E.mul(mv, -1.2)); S3(L, E, X, Y, C.morado, 1.8); S3(L, E, X, [X[0], X[1], 0], C.gris, 1.2, '4 4'); pt(L, E, X, C.morado); pt(L, E, Y, C.morado); t3(L, E, X, 'X', C.morado); t3(L, E, Y, 'Y', C.morado, -6, 16); }
      var x = [['AB', n(h), C.rojo]];
      if (k >= 3) x.push(['XY', n(E.norm(E.sub(X, E.add(Bp, E.mul(mv, -1.2))))), C.morado]);
      return H.lect(x);
    }
  };

  /* ---------- 8.3.6 · Thales en el espacio ---------- */
  D['e8-3-6'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('z', H.EN ? 'middle plane' : 'plano del medio', 0.4, 2.4, 1.1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 18), zs = [0, val(P, 'z', 1.1), 2.8], t0 = [-1.6, -0.3, 0], tv = [0.5, 0.25, 1], s0 = [1.2, 0.6, 0], sv = [-0.3, 0.3, 1];
      var on = function (p, v, z) { return E.add(p, E.mul(v, z)); };
      zs.forEach(function (z, i) { quad(L, E, [0, 0.3, z], [2.8, 0, 0], [0, 1.6, 0], i === 1 ? C.ambar : C.teal, 0.1); });
      var A = on(t0, tv, 0), B = on(t0, tv, zs[1]), Cc = on(t0, tv, 2.8), A2 = on(s0, sv, 0), B2 = on(s0, sv, zs[1]), C2 = on(s0, sv, 2.8);
      S3(L, E, on(t0, tv, -0.3), on(t0, tv, 3.1), T, 2.2); S3(L, E, on(s0, sv, -0.3), on(s0, sv, 3.1), T, 2.2);
      t3(L, E, on(t0, tv, -0.3), 't', T, -12, 12); t3(L, E, on(s0, sv, -0.3), 't′', T, 12, 12);
      if (k >= 2) { var X = E.add(A, E.mul(E.sub(C2, A), zs[1] / 2.8)); S3(L, E, A, C2, C.morado, 1.8, '5 4'); pt(L, E, X, C.morado, 5); t3(L, E, X, 'X', C.morado); S3(L, E, B, X, C.rojo, 1.4); S3(L, E, X, B2, C.rojo, 1.4); }
      [[A, 'A'], [B, 'B'], [Cc, 'C'], [A2, 'A′'], [B2, 'B′'], [C2, 'C′']].forEach(function (z) { pt(L, E, z[0]); t3(L, E, z[0], z[1], T, -16, -4); });
      var x = [['AB/BC', n(E.norm(E.sub(B, A)) / E.norm(E.sub(Cc, B)), 3)], ['A′B′/B′C′', n(E.norm(E.sub(B2, A2)) / E.norm(E.sub(C2, B2)), 3)]];
      if (k >= 2) x.push(['AX/XC′', n(zs[1] / (2.8 - zs[1]), 3), C.morado]);
      return H.lect(x);
    }
  };

  /* ---------- 8.4.2 · Ángulos rectilíneos de un diedro ---------- */
  D['e8-4-2'] = {
    vista: V3, H: 400, puntos: {},
    deslizadores: [sl('a', H.EN ? 'dihedral' : 'diedro', 30, 150, 75, 1), sl('o', "O′", -1.2, 2.4, 1.8), { nombre: 'az', etiqueta: H.EN ? 'turn' : 'giro', min: -80, max: 80, valor: 65, formato: function (x) { return x + '°'; } }],
    dibuja: function (L, P, G, k) {
      var E = H.esp(val(P, 'az', 65), 22), a = val(P, 'a', 75) * PI / 180, e = [0, 1, 0], f1 = [1, 0, 0], f2 = [Math.cos(a), 0, Math.sin(a)], r = 1.8;
      var O = [0, -2, 0], O2 = [0, val(P, 'o', 1.8), 0];
      P3(L, E, [[0, -2.8, 0], [0, 2.8, 0], E.add([0, 2.8, 0], E.mul(f1, 2.4)), E.add([0, -2.8, 0], E.mul(f1, 2.4))], { f: C.teal, fo: 0.14, c: C.teal, w: 1 });
      P3(L, E, [[0, -2.8, 0], [0, 2.8, 0], E.add([0, 2.8, 0], E.mul(f2, 2.4)), E.add([0, -2.8, 0], E.mul(f2, 2.4))], { f: C.ambar, fo: 0.14, c: C.ambar, w: 1 });
      S3(L, E, [0, -3, 0], [0, 3, 0], T, 2.6);
      [[O, 'O', 'A', 'B'], [O2, 'O′', 'A′', 'B′']].forEach(function (z, i) {
        var A = E.add(z[0], E.mul(f1, r)), B = E.add(z[0], E.mul(f2, r)), c = i ? C.morado : C.rojo;
        S3(L, E, z[0], A, c, 2.4); S3(L, E, z[0], B, c, 2.4); recto3(L, E, z[0], e, f1, 0.18); recto3(L, E, z[0], e, f2, 0.18);
        if (k >= 2) S3(L, E, A, B, c, 1.4, '4 3');
        pt(L, E, z[0]); t3(L, E, z[0], z[1], T, -18, 12); t3(L, E, A, z[2], c, 8, 14); t3(L, E, B, z[3], c);
      });
      if (k >= 1) { [[f1, C.teal], [f2, C.ambar]].forEach(function (z) { S3(L, E, E.add(O, E.mul(z[0], r)), E.add(O2, E.mul(z[0], r)), z[1], 1.6, '6 4'); }); }
      var A = E.add(O, E.mul(f1, r)), B = E.add(O, E.mul(f2, r));
      return H.lect([['∠AOB', H.v(a * 180 / PI, 1) + '°', C.rojo], ['∠A′O′B′', H.v(a * 180 / PI, 1) + '°', C.morado], ['AB = A′B′', n(E.norm(E.sub(A, B)))]]);
    }
  };

  /* ---------- 8.5.2 · Fórmula de Euler ---------- */
  D['e8-5-2'] = {
    vista: [-4.6, 4.6, -2.8, 3.2], H: 400, puntos: {},
    deslizadores: [sl('n', H.EN ? 'sides of the base' : 'lados de la base', 3, 8, 5, 1), sl('t', H.EN ? 'prism (0) or pyramid (1)' : 'prisma (0) o pirámide (1)', 0, 1, 0, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), nb = val(P, 'n', 5), pir = val(P, 't', 0) >= 0.5, b = polig([0, 0], 2, nb, 0, PI / 2), tp = polig([0, 0], pir ? 0 : 1.4, nb, 2.2, PI / 2);
      var V = pir ? nb + 1 : 2 * nb, A = pir ? 2 * nb : 3 * nb, Cn = pir ? nb + 1 : nb + 2;
      if (k === 0) {
        P3(L, E, b, { f: C.teal, fo: 0.12, c: T, w: 2 });
        if (pir) b.forEach(function (p) { S3(L, E, p, [0, 0, 2.6], T, 2); });
        else { P3(L, E, tp, { f: C.ambar, fo: 0.15, c: T, w: 2 }); b.forEach(function (p, i) { S3(L, E, p, tp[i], T, 2); }); }
        return H.lect([['V', V], ['A', A], ['C', Cn], ['V − A + C', '<b>' + (V - A + Cn) + '</b>']]);
      }
      // red plana (la cara de arriba se quita y el resto se aplasta)
      var out = polig([0, 0], 2.6, nb, 0, PI / 2).map(function (p) { return [p[0], p[1]]; }), inn = pir ? [[0, 0]] : polig([0, 0], 1.1, nb, 0, PI / 2).map(function (p) { return [p[0], p[1]]; });
      var edges = [], R = Cn - 1, Ae = A, Ve = V;
      out.forEach(function (p, i) { edges.push([p, out[(i + 1) % nb]]); edges.push([p, pir ? inn[0] : inn[i]]); if (!pir) edges.push([inn[i], inn[(i + 1) % nb]]); });
      L.poli(out, { f: C.teal, fo: 0.1 });
      if (k >= 2) { var dg = 0; if (!pir) { out.forEach(function (p, i) { L.seg(p, inn[(i + 1) % nb], { c: C.ambar, w: 1.4, dash: '4 3' }); dg++; }); for (var j = 2; j < nb - 1; j++) { L.seg(inn[0], inn[j], { c: C.ambar, w: 1.4, dash: '4 3' }); dg++; } } else { for (j = 2; j < nb - 1; j++) { L.seg(out[0], out[j], { c: C.ambar, w: 1.4, dash: '4 3' }); dg++; } }
        Ae += dg; R += dg; }
      edges.forEach(function (e) { L.seg(e[0], e[1], { c: T, w: 2 }); });
      out.concat(inn).forEach(function (p) { L.punto(p); });
      var x = [['V', Ve], ['A', Ae], ['R', R], ['V − A + R', '<b>' + (Ve - Ae + R) + '</b>', C.rojo]];
      return H.lect(x) + (k >= 3 ? '<span class="nota">' + (H.EN ? 'Removing a border triangle keeps V − A + R = 1.' : 'Quitar un triángulo del borde mantiene V − A + R = 1.') + '</span>' : '');
    }
  };

  /* ---------- 8.5.4 · Sólidos platónicos ---------- */
  D['e8-5-4'] = {
    vista: [-4.4, 4.4, -2.8, 2.8], H: 360, puntos: {},
    deslizadores: [sl('n', H.EN ? 'sides per face n' : 'lados por cara n', 3, 6, 3, 1), sl('m', H.EN ? 'faces per vertex m' : 'caras por vértice m', 3, 6, 4, 1)],
    dibuja: function (L, P, G, k) {
      var nn = val(P, 'n', 3), m = val(P, 'm', 4), ang = (nn - 2) * 180 / nn, tot = m * ang, ok = tot < 360 - 1e-9, r = 2.2, a0 = 90;
      for (var i = 0; i < m; i++) {
        var t1 = (a0 + i * ang) * PI / 180, t2 = (a0 + (i + 1) * ang) * PI / 180, A = [r * Math.cos(t1), r * Math.sin(t1)], B = [r * Math.cos(t2), r * Math.sin(t2)];
        // polígono regular de n lados con lado OA y ángulo interior en O
        var ps = [[0, 0], A], d = A, dir = Math.atan2(A[1], A[0]);
        for (var j = 2; j < nn; j++) { dir += PI - (nn - 2) * PI / nn; var last = ps[ps.length - 1]; ps.push([last[0] + r * Math.cos(dir + PI), last[1] + r * Math.sin(dir + PI)]); }
        var col = (i * ang + ang > 360 + 1e-9) ? C.rojo : [C.teal, C.ambar, C.morado, C.verde, C.gris, C.teal][i % 6];
        L.poli([[0, 0], A, B], { f: col, fo: 0.25, c: T, w: 1.4 });
        L.angulo(A, [0, 0], B, { c: col, r: 22 });
      }
      L.punto([0, 0], { r: 5 });
      var nombre = { '3,3': H.EN ? 'tetrahedron' : 'tetraedro', '4,3': H.EN ? 'cube' : 'cubo', '3,4': H.EN ? 'octahedron' : 'octaedro', '5,3': H.EN ? 'dodecahedron' : 'dodecaedro', '3,5': H.EN ? 'icosahedron' : 'icosaedro' }[nn + ',' + m];
      var x = [[H.EN ? 'face angle' : 'ángulo de cara', H.v(ang, 1) + '°'], ['m · ' + (H.EN ? 'angle' : 'ángulo'), H.v(tot, 1) + '°', ok ? C.teal : C.rojo]];
      if (k >= 1) x.push(['(m − 2)(n − 2)', (m - 2) * (nn - 2)]);
      x.push([H.EN ? 'solid' : 'sólido', '<b>' + (nombre || (H.EN ? 'none: the angles do not fit' : 'ninguno: los ángulos no caben')) + '</b>']);
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'The m faces meeting at a vertex, unfolded: the angles must add to less than 360°.' : 'Las m caras que concurren en un vértice, desplegadas: los ángulos deben sumar menos de 360°.') + '</span>';
    }
  };

  /* ---------- 8.6.2 · Prisma: secciones y área lateral ---------- */
  D['e8-6-2'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('z', H.EN ? 'section height' : 'altura de la sección', 0.1, 2.5, 1.3), sl('s', H.EN ? 'slant' : 'inclinación', 0, 1.4, 0.8), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), s = val(P, 's', 0.8), hgt = 2.6, ev = [s, 0.2, hgt], b = [[-1.6, -1, 0], [1.2, -1.2, 0], [1.6, 0.6, 0], [-0.2, 1.4, 0], [-1.8, 0.4, 0]], z = val(P, 'z', 1.3);
      var top = b.map(function (p) { return E.add(p, ev); }), sec = b.map(function (p) { return E.add(p, E.mul(ev, z / hgt)); });
      P3(L, E, b, { f: C.teal, fo: 0.18, c: T, w: 2 }); P3(L, E, top, { f: C.teal, fo: 0.08, c: T, w: 2 });
      b.forEach(function (p, i) { S3(L, E, p, top[i], T, 1.8); });
      if (k >= 1) { P3(L, E, sec, { f: C.ambar, fo: 0.35, c: C.ambar, w: 2.2 }); sec.forEach(function (p, i) { if (i < 2) S3(L, E, b[i], sec[i], C.rojo, 3, '', 0.7); }); S3(L, E, b[0], b[1], C.rojo, 3); S3(L, E, sec[0], sec[1], C.rojo, 3); }
      var lad = function (ps, i) { return E.norm(E.sub(ps[(i + 1) % ps.length], ps[i])); };
      var x = [];
      if (k >= 1) x.push([H.EN ? 'base side' : 'lado de la base', n(lad(b, 0))], [H.EN ? 'section side' : 'lado de la sección', n(lad(sec, 0)), C.ambar], [H.EN ? 'areas' : 'áreas', n(areaXY(b)) + ' = ' + n(areaXY(sec))]);
      if (k >= 2) { var e = E.norm(ev), uh = E.mul(ev, 1 / e), rs = b.map(function (p) { return E.sub(p, E.mul(uh, E.dot(p, uh))); }), pr = 0; for (var i = 0; i < 5; i++) pr += E.norm(E.sub(rs[(i + 1) % 5], rs[i])); var lat = 0; for (i = 0; i < 5; i++) { lat += E.norm(E.cruz(E.sub(b[(i + 1) % 5], b[i]), ev)); } x.push([H.EN ? 'lateral area' : 'área lateral', n(lat)], [H.EN ? 'right-section perimeter × edge' : 'perímetro sección recta × arista', n(pr * e)]); }
      if (!x.length) x.push([H.EN ? 'base area' : 'área de la base', n(areaXY(b))]);
      return H.lect(x);
    }
  };

  /* ---------- 8.6.4 · Diagonales del paralelepípedo ---------- */
  D['e8-6-4'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('a', 'a', 1, 3.4, 2.8), sl('b', 'b', 1, 2.6, 1.8), sl('c', 'c', 0.6, 2.4, 1.6), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), a = val(P, 'a', 2.8), b = val(P, 'b', 1.8), c = val(P, 'c', 1.6), x0 = -a / 2, y0 = -b / 2;
      var A = [x0, y0, 0], B = [x0 + a, y0, 0], Cc = [x0 + a, y0 + b, 0], Dd = [x0, y0 + b, 0], up = [0, 0, c], Ee = E.add(A, up), F = E.add(B, up), Gg = E.add(Cc, up), Hh = E.add(Dd, up);
      P3(L, E, [A, B, Cc, Dd], { f: C.teal, fo: 0.12, c: T, w: 1.8 }); P3(L, E, [Ee, F, Gg, Hh], { f: 'none', c: T, w: 1.8 });
      [[A, Ee], [B, F], [Cc, Gg], [Dd, Hh]].forEach(function (z) { S3(L, E, z[0], z[1], T, 1.8); });
      if (k >= 1) { P3(L, E, [A, Cc, Gg, Ee], { f: C.ambar, fo: 0.22, c: C.ambar, w: 1.2 }); S3(L, E, A, Gg, C.rojo, 2.6); S3(L, E, Cc, Ee, C.rojo, 2.6); }
      if (k >= 2) { S3(L, E, B, Hh, C.morado, 2.2); S3(L, E, Dd, F, C.morado, 2.2); pt(L, E, [0, 0, c / 2], C.rojo, 6); }
      if (k >= 3) S3(L, E, A, Cc, C.teal, 2.6);
      [[A, 'A'], [B, 'B'], [Cc, 'C'], [Dd, 'D'], [Ee, 'E'], [F, 'F'], [Gg, 'G'], [Hh, 'H']].forEach(function (z) { t3(L, E, z[0], z[1], T, -12, z[0][2] ? -8 : 16); });
      var d = Math.sqrt(a * a + b * b + c * c), x = [];
      if (k >= 3) x.push(['AC²', n(a * a + b * b), C.teal]);
      x.push(['AG', n(E.norm(E.sub(Gg, A))), C.rojo], ['√(a² + b² + c²)', n(d)]);
      return H.lect(x);
    }
  };

  /* ---------- 8.6.6 · Secciones de una pirámide ---------- */
  D['e8-6-6'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('k', 'k', 0.2, 3, 1.6), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), h = 3.2, V = [0.3, 0.2, h], b = [[-1.8, -1.2, 0], [1.6, -1.4, 0], [2, 0.8, 0], [-0.6, 1.6, 0]], kk = val(P, 'k', 1.6), r = kk / h;
      var sec = b.map(function (p) { return E.add(V, E.mul(E.sub(p, V), r)); });
      P3(L, E, b, { f: C.teal, fo: 0.15, c: T, w: 2 }); b.forEach(function (p) { S3(L, E, p, V, T, 1.8); });
      P3(L, E, sec, { f: C.ambar, fo: 0.35, c: C.ambar, w: 2.2 });
      if (k >= 1) { S3(L, E, b[0], b[2], C.teal, 1.4, '4 4'); S3(L, E, sec[0], sec[2], C.ambar, 1.4, '4 4'); }
      if (k >= 2) { S3(L, E, V, [V[0], V[1], 0], C.rojo, 1.6, '5 4'); pt(L, E, [V[0], V[1], h - kk], C.rojo); t3(L, E, [V[0], V[1], h - kk / 2], 'k', C.rojo, 10, 0); }
      pt(L, E, V); t3(L, E, V, 'V');
      var x = [['k / h', n(r, 3)]];
      if (k >= 1) x.push([H.EN ? 'side ratio' : 'razón de lados', n(E.norm(E.sub(sec[1], sec[0])) / E.norm(E.sub(b[1], b[0])), 3), C.ambar]);
      if (k >= 3) x.push([H.EN ? 'area ratio' : 'razón de áreas', n(areaXY(sec) / areaXY(b), 3)], ['(k/h)²', n(r * r, 3)]);
      return H.lect(x);
    }
  };

  /* ---------- 8.6.7 · Área lateral de la pirámide regular ---------- */
  D['e8-6-7'] = {
    vista: V3, H: 420, puntos: {},
    deslizadores: [sl('n', H.EN ? 'sides' : 'lados', 3, 10, 6, 1), sl('h', H.EN ? 'height' : 'altura', 0.8, 3.2, 2.4), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), nb = val(P, 'n', 6), h = val(P, 'h', 2.4), R = 1.9, b = polig([0, 0], R, nb, 0, -PI / 2), V = [0, 0, h];
      var M = E.mul(E.add(b[0], b[1]), 0.5), ap = E.norm(E.sub(V, M)), l = E.norm(E.sub(b[1], b[0]));
      P3(L, E, b, { f: C.teal, fo: 0.12, c: T, w: 2 }); b.forEach(function (p) { S3(L, E, p, V, T, 1.6); });
      P3(L, E, [b[0], b[1], V], { f: C.ambar, fo: 0.35, c: C.ambar, w: 1.6 });
      if (k >= 1) { S3(L, E, V, M, C.rojo, 2.6); pt(L, E, M, C.rojo); t3(L, E, E.mul(E.add(V, M), 0.5), H.EN ? 'apothem' : 'apotema', C.rojo, 30, 4); }
      var x = [[H.EN ? 'face area' : 'área de una cara', n(l * ap / 2), C.ambar]];
      if (k >= 2) x.push([H.EN ? 'lateral area' : 'área lateral', n(nb * l * ap / 2)], ['½ · ' + (H.EN ? 'perimeter' : 'perímetro') + ' · ' + (H.EN ? 'apothem' : 'apotema'), n(nb * l * ap / 2), C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 8.7.2 · Volumen del prisma ---------- */
  D['e8-7-2'] = {
    vista: [-5, 5, -1.6, 4], H: 400, puntos: {},
    deslizadores: [sl('z', H.EN ? 'cutting plane' : 'plano de corte', 0, 2.4, 1.2), sl('s', H.EN ? 'slant' : 'inclinación', 0, 1.2, 0.7), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 18), hgt = 2.4, s = val(P, 's', 0.7), z = val(P, 'z', 1.2), ev = [s, 0, hgt], c1 = [-2.4, 0, 0];
      var b = [[-1, -0.8, 0], [0.9, -0.6, 0], [0.4, 0.9, 0]].map(function (p) { return E.add(p, c1); }), B = areaXY(b);
      var top = b.map(function (p) { return E.add(p, ev); }), sec = b.map(function (p) { return E.add(p, E.mul(ev, z / hgt)); });
      P3(L, E, b, { f: C.teal, fo: 0.2, c: T, w: 1.8 }); P3(L, E, top, { f: 'none', c: T, w: 1.8 }); b.forEach(function (p, i) { S3(L, E, p, top[i], T, 1.6); });
      var w = Math.sqrt(B), c2 = [1.4, -w / 2, 0], ob = [c2, E.add(c2, [w, 0, 0]), E.add(c2, [w, w, 0]), E.add(c2, [0, w, 0])], ot = ob.map(function (p) { return E.add(p, [0, 0, hgt]); }), os = ob.map(function (p) { return E.add(p, [0, 0, z]); });
      P3(L, E, ob, { f: C.teal, fo: 0.2, c: T, w: 1.8 }); P3(L, E, ot, { f: 'none', c: T, w: 1.8 }); ob.forEach(function (p, i) { S3(L, E, p, ot[i], T, 1.6); });
      if (k >= 1) { P3(L, E, sec, { f: C.ambar, fo: 0.45, c: C.ambar, w: 2 }); P3(L, E, os, { f: C.ambar, fo: 0.45, c: C.ambar, w: 2 }); P3(L, E, [[-4.6, -1.6, z], [4.2, -1.6, z], [4.2, 1.6, z], [-4.6, 1.6, z]], { f: C.gris, fo: 0.06, c: C.gris, w: 0.8 }); }
      var x = [['B', n(B)], ['h', n(hgt)]];
      if (k >= 1) x.push([H.EN ? 'sections' : 'secciones', n(areaXY(sec)) + ' = ' + n(w * w), C.ambar]);
      if (k >= 2) x.push([H.EN ? 'volume' : 'volumen', n(B * hgt), C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 8.7.3 · Volumen de la pirámide ---------- */
  D['e8-7-3'] = {
    vista: [-4.6, 4.6, -1.4, 4.2], H: 420, puntos: {},
    deslizadores: [sl('x', H.EN ? 'separate' : 'separar', 0, 1.6, 0.9), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 22), A = [-1.4, -0.6, 0], B = [1.4, -0.8, 0], Cc = [0, 1.2, 0], up = [0.3, 0.1, 2.6], Dd = E.add(A, up), Ee = E.add(B, up), F = E.add(Cc, up);
      var sep = k >= 2 ? val(P, 'x', 0.9) : 0;
      var piezas = [[[A, B, Cc, Dd], C.teal, [-1.6, 0, 0]], [[B, Dd, Ee, F], C.ambar, [1.6, 0, 0]], [[B, Cc, Dd, F], C.morado, [0, 1.2, 0.6]]];
      var vol = function (q) { return Math.abs(E.dot(E.sub(q[1], q[0]), E.cruz(E.sub(q[2], q[0]), E.sub(q[3], q[0])))) / 6; };
      if (k === 0) { P3(L, E, [A, B, Cc], { f: C.teal, fo: 0.15, c: T, w: 1.8 }); P3(L, E, [Dd, Ee, F], { f: 'none', c: T, w: 1.8 }); [[A, Dd], [B, Ee], [Cc, F]].forEach(function (z) { S3(L, E, z[0], z[1], T, 1.8); }); }
      else piezas.forEach(function (pz, i) {
        if (k === 1 && i > 0) return;
        var d = E.mul(pz[2], sep), q = pz[0].map(function (p) { return E.add(p, d); });
        [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach(function (f) { P3(L, E, f.map(function (j) { return q[j]; }), { f: pz[1], fo: 0.16, c: pz[1], w: 1.6 }); });
      });
      var Vp = vol([A, B, Cc, Dd]), x = [[H.EN ? 'prism' : 'prisma', n(areaXY([A, B, Cc]) * up[2])]];
      if (k >= 1) x.push(['ABCD', n(Vp), C.teal]);
      if (k >= 2) x.push(['BDEF', n(vol([B, Dd, Ee, F])), C.ambar], ['BCDF', n(vol([B, Cc, Dd, F])), C.morado]);
      if (k >= 3) x.push(['⅓ B h', n(areaXY([A, B, Cc]) * up[2] / 3), C.rojo]);
      return H.lect(x);
    }
  };

  /* ---------- 8.7.4 · Cilindro y cono ---------- */
  function circ3(c, r, z, nn) { var ps = []; for (var i = 0; i < (nn || 48); i++) { var t = 2 * PI * i / (nn || 48); ps.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z]); } return ps; }
  D['e8-7-4'] = {
    vista: [-5, 5, -1.4, 4.2], H: 400, puntos: {},
    deslizadores: [sl('z', H.EN ? 'cutting plane' : 'plano de corte', 0, 2.8, 1.2), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 20), r = 1.3, h = 2.8, z = val(P, 'z', 1.2), c1 = [-2.3, 0, 0], s = Math.sqrt(PI) * r, c2 = [2.3, 0, 0];
      var base = circ3(c1, r, 0), V1 = E.add(c1, [0, 0, h]);
      P3(L, E, base, { f: C.teal, fo: 0.15, c: T, w: 1.8 }); S3(L, E, E.add(c1, [-r, 0, 0]), V1, T, 1.6); S3(L, E, E.add(c1, [r, 0, 0]), V1, T, 1.6); S3(L, E, E.add(c1, [0, -r, 0]), V1, T, 1, '3 3'); S3(L, E, E.add(c1, [0, r, 0]), V1, T, 1, '3 3');
      var q = [[-s / 2, -s / 2, 0], [s / 2, -s / 2, 0], [s / 2, s / 2, 0], [-s / 2, s / 2, 0]].map(function (p) { return E.add(p, c2); }), V2 = E.add(c2, [0, 0, h]);
      P3(L, E, q, { f: C.teal, fo: 0.15, c: T, w: 1.8 }); q.forEach(function (p) { S3(L, E, p, V2, T, 1.6); });
      var f = (h - z) / h;
      if (k >= 1) { P3(L, E, circ3(c1, r * f, z), { f: C.ambar, fo: 0.45, c: C.ambar, w: 1.8 }); P3(L, E, q.map(function (p) { return E.add(V2, E.mul(E.sub(p, V2), f)); }), { f: C.ambar, fo: 0.45, c: C.ambar, w: 1.8 }); }
      var x = [[H.EN ? 'base areas' : 'áreas de las bases', n(PI * r * r)]];
      if (k >= 1) x.push([H.EN ? 'sections' : 'secciones', n(PI * r * r * f * f) + ' = ' + n(s * s * f * f), C.ambar]);
      if (k >= 2) x.push([H.EN ? 'cone volume' : 'volumen del cono', n(PI * r * r * h / 3), C.rojo]);
      if (k >= 3) { var g = Math.hypot(r, h); x.push(['g', n(g)], [H.EN ? 'lateral area πrg' : 'área lateral πrg', n(PI * r * g)]); }
      return H.lect(x);
    }
  };

  /* ---------- 8.8.2 · Volumen de la esfera ---------- */
  D['e8-8-2'] = {
    vista: [-5, 5, -1.2, 3.6], H: 380, puntos: {},
    deslizadores: [sl('z', H.EN ? 'height k' : 'altura k', 0, 1.98, 0.9, 0.02, 2), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 18), r = 2, kz = val(P, 'z', 0.9), c1 = [-2.4, 0, 0], c2 = [2.4, 0, 0];
      // semiesfera: meridianos
      for (var i = 0; i < 6; i++) { var t = PI * i / 6, ps = []; for (var j = 0; j <= 20; j++) { var ph = PI / 2 * j / 20; ps.push(E.p(E.add(c1, [r * Math.cos(ph) * Math.cos(t), r * Math.cos(ph) * Math.sin(t), r * Math.sin(ph)]))); } L.put('<polyline points="' + ps.map(function (p) { return L.X(p).join(','); }).join(' ') + '" fill="none" stroke="#9aa59f" stroke-width="1"/>'); }
      P3(L, E, circ3(c1, r, 0), { f: C.teal, fo: 0.15, c: T, w: 1.8 });
      // cilindro menos cono
      P3(L, E, circ3(c2, r, 0), { f: C.teal, fo: 0.15, c: T, w: 1.8 }); P3(L, E, circ3(c2, r, r), { f: 'none', c: T, w: 1.8 });
      S3(L, E, E.add(c2, [-r, 0, 0]), E.add(c2, [-r, 0, r]), T, 1.6); S3(L, E, E.add(c2, [r, 0, 0]), E.add(c2, [r, 0, r]), T, 1.6);
      S3(L, E, c2, E.add(c2, [-r, 0, r]), C.morado, 1.6); S3(L, E, c2, E.add(c2, [r, 0, r]), C.morado, 1.6);
      if (k >= 1) { var rs = Math.sqrt(r * r - kz * kz); P3(L, E, circ3(c1, rs, kz), { f: C.ambar, fo: 0.5, c: C.ambar, w: 1.8 }); }
      if (k >= 2) { P3(L, E, circ3(c2, r, kz), { f: C.ambar, fo: 0.45, c: C.ambar, w: 1.8 }); P3(L, E, circ3(c2, kz, kz), { f: '#ffffff', fo: 1, c: C.morado, w: 1.6 }); }
      var x = [['k', n(kz)]];
      if (k >= 1) x.push([H.EN ? 'disc π(r² − k²)' : 'círculo π(r² − k²)', n(PI * (r * r - kz * kz)), C.ambar]);
      if (k >= 2) x.push([H.EN ? 'ring πr² − πk²' : 'corona πr² − πk²', n(PI * r * r - PI * kz * kz), C.ambar]);
      if (k >= 3) x.push([H.EN ? 'half ball' : 'semiesfera', 'πr³ − ⅓πr³ = ⅔πr³ = ' + n(2 / 3 * PI * 8)]);
      return H.lect(x) + '<span class="nota">r = 2</span>';
    }
  };

  /* ---------- 8.8.3 · Área de la esfera ---------- */
  D['e8-8-3'] = {
    vista: [-3.4, 3.4, -2.6, 2.6], H: 360, puntos: {},
    deslizadores: [sl('n', H.EN ? 'regions' : 'regiones', 6, 40, 12, 2), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P, 20), r = 2.2, nn = val(P, 'n', 12), O = [0, 0, 0];
      L.circ([0, 0], r, { c: T, w: 1.8, f: C.teal, fo: 0.06 });
      var lat = Math.max(2, Math.round(nn / 6)), lon = Math.round(nn / lat);
      for (var i = 1; i < lat; i++) { var ph = -PI / 2 + PI * i / lat, ps = []; for (var j = 0; j <= 48; j++) { var t = 2 * PI * j / 48; ps.push(E.p([r * Math.cos(ph) * Math.cos(t), r * Math.cos(ph) * Math.sin(t), r * Math.sin(ph)])); } L.put('<polyline points="' + ps.map(function (p) { return L.X(p).join(','); }).join(' ') + '" fill="none" stroke="#9aa59f" stroke-width="1"/>'); }
      for (i = 0; i < lon; i++) { var t2 = 2 * PI * i / lon, qs = []; for (j = 0; j <= 24; j++) { var ph2 = -PI / 2 + PI * j / 24; qs.push(E.p([r * Math.cos(ph2) * Math.cos(t2), r * Math.cos(ph2) * Math.sin(t2), r * Math.sin(ph2)])); } L.put('<polyline points="' + qs.map(function (p) { return L.X(p).join(','); }).join(' ') + '" fill="none" stroke="#9aa59f" stroke-width="1"/>'); }
      if (k >= 1) { var ph0 = -PI / 2 + PI * Math.floor(lat / 2) / lat, ph1 = ph0 + PI / lat, ta = 0.3, tb = ta + 2 * PI / lon; var cor = [[ph0, ta], [ph0, tb], [ph1, tb], [ph1, ta]].map(function (z) { return [r * Math.cos(z[0]) * Math.cos(z[1]), r * Math.cos(z[0]) * Math.sin(z[1]), r * Math.sin(z[0])]; }); P3(L, E, cor, { f: C.ambar, fo: 0.5, c: C.ambar, w: 1.6 }); cor.forEach(function (p) { S3(L, E, O, p, C.rojo, 1.4); }); }
      L.punto(E.p(O));
      var x = [[H.EN ? 'regions' : 'regiones', lat * lon]];
      if (k >= 2) x.push(['⅓ A r = ⁴⁄₃ π r³', 'A = 4πr²']);
      return H.lect(x);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 9 (geometría analítica del plano) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function n(x, d) { var r = Math.round(x * 100) / 100; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function ent(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function par(X) { var s = ent(X[0]) && ent(X[1]) ? ', ' : '; '; return '(' + n(X[0]) + s + n(X[1]) + ')'; }
  var snap = function (k, p) { return [Math.round(p[0]), Math.round(p[1])]; };
  function nom(L, X, t, c, dx, dy) { L.texto(X, t, { dx: dx === undefined ? 14 : dx, dy: dy === undefined ? -14 : dy, c: c }); }
  function det(U, V) { return U[0] * V[1] - U[1] * V[0]; }
  function dot(U, V) { return U[0] * V[0] + U[1] * V[1]; }
  function perp(U) { return [-U[1], U[0]]; }
  var VQ = [-1.5, 9.5, -1.2, 6.2], VS = [-6.5, 6.5, -4.2, 4.2];

  /* ---------- 9.1.3 · Chasles ---------- */
  var aj1 = function (k, p) { return [Math.max(-4, Math.min(10, Math.round(p[0] * 2) / 2)), 0]; };
  D['e9-1-3'] = {
    vista: [-5, 11, -1.4, 2.8], H: 240,
    puntos: { A: [-2, 0], B: [6, 0], C: [2.5, 0] },
    ajusta: aj1,
    dibuja: function (L, P, G, k) {
      L.flecha([-5, 0], [11, 0], { c: T, w: 1.6 });
      for (var x = -4; x <= 10; x++) { L.seg([x, -0.1], [x, 0.1], { c: T, w: 1 }); L.texto([x, 0], String(x), { dy: 18, c: C.gris, it: false }); }
      var a = P.A[0], b = P.B[0], c = P.C[0];
      if (k >= 1) { L.flecha([a, 0.7], [b, 0.7], { c: C.teal, w: 2.6 }); L.flecha([b, 1.15], [c, 1.15], { c: C.ambar, w: 2.6 }); }
      if (k >= 2) L.flecha([a, 1.75], [c, 1.75], { c: C.morado, w: 2.6 });
      if (k >= 3) { var m = (a + b) / 2; L.punto([m, 0], { c: C.rojo, r: 5.5 }); L.texto([m, 0], 'M', { dy: -18, c: C.rojo }); }
      [['A', a], ['B', b], ['C', c]].forEach(function (z) { L.texto([z[1], 0], z[0], { dy: -26 }); });
      var r = [['a, b, c', n(a, 1) + ', ' + n(b, 1) + ', ' + n(c, 1)]];
      if (k >= 1) r.push(['AB‾ + BC‾', n(b - a, 1) + ' + ' + n(c - b, 1), C.teal]);
      if (k >= 2) r.push(['AC‾', n(c - a, 1), C.morado]);
      if (k >= 3) r.push(['(a + b)/2', n((a + b) / 2, 2), C.rojo]);
      return H.lect(r);
    }
  };

  /* ---------- 9.2.2 · Puntos y pares ordenados ---------- */
  D['e9-2-2'] = {
    vista: VQ, H: 360, puntos: { P: [5, 4] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var p = P.P, X = [p[0], 0], Y = [0, p[1]];
      if (k >= 1) { L.seg(p, X, { c: C.teal, w: 2, dash: k >= 3 ? '' : '6 4' }); L.punto(X, { c: C.teal, r: 5 }); nom(L, X, 'X', C.teal, 12, 16); if (p[1]) L.recto(p, X, [p[0] + 1, 0], { r: 9 }); }
      if (k >= 2) { L.seg(p, Y, { c: C.ambar, w: 2, dash: k >= 3 ? '' : '6 4' }); L.punto(Y, { c: C.ambar, r: 5 }); nom(L, Y, 'Y', C.ambar, -14, -12); if (p[0]) L.recto(p, Y, [0, p[1] + 1], { r: 9 }); }
      if (k >= 3) { L.recta(X, G.add(X, [0, 1]), { c: C.teal, w: 1.2, dash: '3 5' }); L.recta(Y, G.add(Y, [1, 0]), { c: C.ambar, w: 1.2, dash: '3 5' }); }
      nom(L, p, 'P', T, 16, -16);
      return H.lect([['P', k >= 2 ? par(p) : '?'], ['x', k >= 1 ? n(p[0], 0) : '?', C.teal], ['y', k >= 2 ? n(p[1], 0) : '?', C.ambar]]);
    }
  };

  /* ---------- 9.2.4 · Simetrías y rotación de 90° ---------- */
  D['e9-2-4'] = {
    vista: VS, H: 380, puntos: { P: [3, 2] }, ajusta: snap,
    valido: function (P) { return P.P[0] !== 0 || P.P[1] !== 0; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], p = P.P, a = p[0], b = p[1], Q = [a, 0], Qp = [0, a], Pr = [-b, a];
      if (k >= 1) { L.poli([O, Q, p], { f: C.teal, fo: 0.2, c: C.teal, w: 1.8 }); L.punto(Q, { c: C.teal }); nom(L, Q, 'Q', C.teal, 0, 18); }
      if (k >= 2) { L.poli([O, Qp, Pr], { f: C.ambar, fo: 0.2, c: C.ambar, w: 1.8 }); L.punto(Qp, { c: C.ambar }); nom(L, Qp, "Q′", C.ambar, 18, 0); L.punto(Pr, { c: C.ambar, r: 5.5 }); nom(L, Pr, 'P⊥', C.ambar, -14, -14); L.seg(O, p, { c: T, w: 1.6 }); L.seg(O, Pr, { c: C.ambar, w: 1.6 }); L.recto(p, O, Pr, { r: 12 }); }
      if (k >= 3) {
        L.recta([-1, -1], [1, 1], { c: C.morado, w: 1.4, dash: '6 4' }); L.recta([-1, 1], [1, -1], { c: C.rojo, w: 1.4, dash: '6 4' });
        L.punto([b, a], { c: C.morado, r: 5.5 }); nom(L, [b, a], '(b, a)', C.morado, 22, 14); L.punto([-b, -a], { c: C.rojo, r: 5.5 }); nom(L, [-b, -a], '(−b, −a)', C.rojo, 0, 18);
        L.seg(p, [b, a], { c: C.morado, w: 1.2, dash: '3 4' }); L.seg(p, [-b, -a], { c: C.rojo, w: 1.2, dash: '3 4' });
      }
      nom(L, p, 'P', T, 14, -14);
      var r = [['P = (a, b)', par(p)]];
      if (k >= 2) r.push(['P⊥ = (−b, a)', par(Pr), C.ambar]);
      if (k >= 3) r.push([H.EN ? 'diagonal' : 'diagonal', par([b, a]), C.morado], [H.EN ? 'antidiagonal' : 'contradiagonal', par([-b, -a]), C.rojo]);
      return H.lect(r);
    }
  };

  /* ---------- 9.3.1 · Parametrización de un segmento ---------- */
  D['e9-3-1'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [8, 5] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0] || P.A[1] !== P.B[1]; },
    deslizadores: [{ nombre: 't', etiqueta: 't', min: 0, max: 1, valor: 0.35, paso: 0.01, formato: function (x) { return G.fmt(x, 2); } }],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, t = P._t === undefined ? 0.35 : P._t, X = G.add(A, G.mul(G.sub(B, A), t));
      if (k >= 1) [A, X, B].forEach(function (Z, i) { L.seg(Z, [Z[0], 0], { c: C.teal, w: 1.4, dash: '5 4' }); L.punto([Z[0], 0], { c: C.teal, r: 3.5 }); });
      if (k >= 1) { L.seg([A[0], -0.35], [X[0], -0.35], { c: C.teal, w: 3 }); L.seg([X[0], -0.55], [B[0], -0.55], { c: C.gris, w: 3 }); }
      if (k >= 2) [A, X, B].forEach(function (Z) { L.seg(Z, [0, Z[1]], { c: C.ambar, w: 1.4, dash: '5 4' }); L.punto([0, Z[1]], { c: C.ambar, r: 3.5 }); });
      L.seg(A, B, { c: T, w: 2.4 }); L.seg(A, X, { c: C.rojo, w: 4, op: 0.8 });
      L.punto(X, { c: C.rojo, r: 6 }); nom(L, X, 'P(t)', C.rojo, -10, -18); nom(L, A, 'A', T, -14, -10); nom(L, B, 'B', T, 14, -12);
      var r = [['P(t)', par(X), C.rojo], ['AP / AB', n(t)]];
      if (k >= 1) r.push(['(x − a₁)/(b₁ − a₁)', B[0] !== A[0] ? n((X[0] - A[0]) / (B[0] - A[0])) : '—', C.teal]);
      if (k >= 2) r.push(['(y − a₂)/(b₂ − a₂)', B[1] !== A[1] ? n((X[1] - A[1]) / (B[1] - A[1])) : '—', C.ambar]);
      return H.lect(r);
    }
  };

  /* ---------- 9.3.5 · Traslado de un segmento ---------- */
  D['e9-3-5'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [4, 2], C: [3, 4] }, ajusta: snap,
    valido: function (P) { return H.nd(P.A, P.B, P.C); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Cc = P.C, Dd = G.add(Cc, G.sub(B, A)), U = G.sub(B, A);
      if (k >= 3) L.poli([A, B, Dd, Cc], { f: C.ambar, fo: 0.15 });
      L.flecha(A, B, { c: C.teal, w: 2.6 });
      if (k >= 1) { L.flecha(Cc, Dd, { c: C.teal, w: 2.6, dash: '6 4' }); L.punto(Dd); nom(L, Dd, 'D', T, 14, -10); }
      if (k >= 2) { L.seg(A, Dd, { c: C.gris, w: 1.4, dash: '4 4' }); L.seg(B, Cc, { c: C.gris, w: 1.4, dash: '4 4' }); var M = G.mid(B, Cc); L.punto(M, { c: C.rojo, r: 5.5 }); nom(L, M, 'M', C.rojo, 14, 14); }
      if (k >= 3) { L.flecha([0, 0], U, { c: C.morado, w: 2.6 }); nom(L, U, 'B − A', C.morado, 22, 14); }
      nom(L, A, 'A', T, -14, 12); nom(L, B, 'B', T, 14, 12); nom(L, Cc, 'C', T, -14, -10);
      var r = [['B − A', par(U), C.teal]];
      if (k >= 1) r.push(['D = C + (B − A)', par(Dd)]);
      if (k >= 2) r.push(['(A + D)/2', par(G.mid(A, Dd)), C.rojo], ['(B + C)/2', par(G.mid(B, Cc)), C.rojo]);
      return H.lect(r);
    }
  };

  /* ---------- 9.3.6 · Criterio de paralelismo ---------- */
  D['e9-3-6'] = {
    vista: VS, H: 380, puntos: { A: [-5, 2], B: [-2, 3], C: [1, -3], D: [4, -2] }, ajusta: snap,
    valido: function (P) { return (P.A[0] !== P.B[0] || P.A[1] !== P.B[1]) && (P.C[0] !== P.D[0] || P.C[1] !== P.D[1]); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var U = G.sub(P.B, P.A), V = G.sub(P.D, P.C), dd = det(U, V), lam = Math.abs(U[0]) > 0 ? V[0] / U[0] : V[1] / U[1];
      L.seg(P.A, P.B, { c: C.teal, w: 2.6 }); L.seg(P.C, P.D, { c: C.ambar, w: 2.6 });
      nom(L, P.A, 'A', T, -14, -10); nom(L, P.B, 'B', T, 14, -10); nom(L, P.C, 'C', T, -14, 12); nom(L, P.D, 'D', T, 14, 12);
      if (k >= 1) { L.flecha([0, 0], U, { c: C.teal, w: 2.4 }); L.flecha([0, 0], V, { c: C.ambar, w: 2.4 }); nom(L, U, 'U', C.teal, 12, -12); nom(L, V, 'V', C.ambar, 12, 14); }
      if (k >= 2) L.recta([0, 0], U, { c: C.teal, w: 1.2, dash: '4 5' });
      var r = [['U = B − A', par(U), C.teal], ['V = D − C', par(V), C.ambar]];
      if (k >= 2) r.push(['λ = V/U', dd === 0 ? n(lam) : '—']);
      if (k >= 3) r.push(['u₁v₂ − u₂v₁', '<b>' + n(dd, 0) + '</b>', dd === 0 ? C.rojo : null]);
      return H.lect(r) + (dd === 0 ? '<span class="nota">' + (H.EN ? 'Parallel segments.' : 'Segmentos paralelos.') + '</span>' : '');
    }
  };

  /* ---------- 9.4.1 · Distancia entre dos puntos ---------- */
  D['e9-4-1'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [7, 5] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Cc = [B[0], A[1]], dx = Math.abs(B[0] - A[0]), dy = Math.abs(B[1] - A[1]);
      if (k >= 1) { L.poli([A, Cc, B], { f: C.teal, fo: 0.15 }); L.punto(Cc); nom(L, Cc, 'C', T, 14, 14); if (dx && dy) L.recto(A, Cc, B, { r: 10 }); }
      if (k >= 2) { L.seg(A, Cc, { c: C.teal, w: 3 }); L.seg(Cc, B, { c: C.ambar, w: 3 }); L.texto(G.mid(A, Cc), '|b₁ − a₁|', { dy: 18, c: C.teal, it: false }); L.texto(G.mid(Cc, B), '|b₂ − a₂|', { dx: 44, c: C.ambar, it: false }); }
      L.seg(A, B, { c: C.rojo, w: 2.6 });
      nom(L, A, 'A', T, -14, -10); nom(L, B, 'B', T, 14, -10);
      var r = [['A', par(A)], ['B', par(B)]];
      if (k >= 2) r.push(['|b₁ − a₁|, |b₂ − a₂|', dx + ', ' + dy]);
      if (k >= 3) r.push(['√(' + dx + '² + ' + dy + '²)', n(Math.sqrt(dx * dx + dy * dy)), C.rojo]);
      return H.lect(r);
    }
  };

  /* ---------- 9.4.2 · Ecuaciones paramétricas de la recta ---------- */
  D['e9-4-2'] = {
    vista: VQ, H: 360, puntos: { A: [2, 1], B: [4, 2] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0] || P.A[1] !== P.B[1]; },
    deslizadores: [{ nombre: 't', etiqueta: 't', min: -2, max: 3.5, valor: 2.2, paso: 0.05, formato: function (x) { return G.fmt(x, 2); } }],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, U = G.sub(B, A), t = P._t === undefined ? 2.2 : P._t, X = G.add(A, G.mul(U, t));
      L.recta(A, B, { c: T, w: 2 });
      if (k >= 1) { L.flecha(A, X, { c: C.rojo, w: 2.6 }); }
      L.flecha(A, B, { c: C.teal, w: 3 });
      if (k >= 2) for (var i = -2; i <= 4; i++) { if (i === 0 || i === 1) continue; var Z = G.add(A, G.mul(U, i)); L.punto(Z, { c: C.gris, r: 3 }); L.texto(Z, 't=' + i, { dy: 16, size: 11, c: C.gris, it: false }); }
      L.punto(X, { c: C.rojo, r: 6 }); nom(L, X, 'P(t)', C.rojo, -8, -18);
      nom(L, A, 'A', T, -12, 16); nom(L, B, 'B', T, 12, 16);
      var r = [['U = B − A', par(U), C.teal], ['P(t) = A + tU', par(X), C.rojo]];
      if (k >= 1) r.push(['det(P − A, U)', n(det(G.sub(X, A), U))]);
      return H.lect(r);
    }
  };

  /* ---------- 9.4.4 · Intersección de dos rectas ---------- */
  D['e9-4-4'] = {
    vista: VS, H: 380, puntos: { A: [-5, -2], B: [-2, 0], C: [-4, 3], D: [-1, 2] }, ajusta: snap,
    valido: function (P) { return (P.A[0] !== P.B[0] || P.A[1] !== P.B[1]) && (P.C[0] !== P.D[0] || P.C[1] !== P.D[1]); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var U = G.sub(P.B, P.A), V = G.sub(P.D, P.C), dd = det(U, V);
      L.recta(P.A, P.B, { c: C.teal, w: 2.2 }); L.recta(P.C, P.D, { c: C.ambar, w: 2.2 });
      L.flecha(P.A, P.B, { c: C.teal, w: 3 }); L.flecha(P.C, P.D, { c: C.ambar, w: 3 });
      nom(L, P.A, 'A', C.teal, -20, 12); nom(L, P.C, 'C', C.ambar, -20, -12);
      var r = [['u₁v₂ − u₂v₁', '<b>' + n(dd, 0) + '</b>']];
      if (dd !== 0) {
        var w = G.sub(P.C, P.A), t = det(w, V) / dd, s = det(w, U) / dd, X = G.add(P.A, G.mul(U, t));
        if (k >= 1 || k === 0) { L.punto(X, { c: C.rojo, r: 6 }); nom(L, X, 'X', C.rojo, 14, -14); }
        if (k >= 1) r.push(['t', n(t)], ['s', n(s)]);
        r.push([H.EN ? 'intersection' : 'intersección', par(X), C.rojo]);
      } else r.push([H.EN ? 'position' : 'posición', H.EN ? 'parallel or equal' : 'paralelas o iguales']);
      return H.lect(r);
    }
  };

  /* ---------- 9.4.6 · Paralela y perpendicular por un punto ---------- */
  D['e9-4-6'] = {
    vista: VS, H: 380, puntos: { A: [-5, -2], B: [-2, -1], P: [2, 2] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0] || P.A[1] !== P.B[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var U = G.sub(P.B, P.A), Up = perp(U), p = P.P;
      L.recta(P.A, P.B, { c: T, w: 2.2 }); L.flecha(P.A, P.B, { c: C.teal, w: 3 }); nom(L, P.A, 'A', T, -14, 12); nom(L, P.B, 'B', T, 10, 16);
      if (k >= 1) { L.recta(p, G.add(p, U), { c: C.teal, w: 2, dash: '7 4' }); L.flecha(p, G.add(p, U), { c: C.teal, w: 2.6 }); }
      if (k >= 2) { L.flecha([0, 0], U, { c: C.teal, w: 2.2 }); L.flecha([0, 0], Up, { c: C.ambar, w: 2.2 }); L.recto(U, [0, 0], Up, { r: 10 }); nom(L, U, 'U', C.teal, 12, 12); nom(L, Up, 'U⊥', C.ambar, -16, -10); }
      if (k >= 3) { L.recta(p, G.add(p, Up), { c: C.ambar, w: 2.2 }); var Hh = H.pie(p, P.A, P.B); L.recto(p, Hh, P.B, { r: 10 }); L.punto(Hh, { c: C.ambar }); }
      nom(L, p, 'P', T, 14, -12);
      var r = [['U', par(U), C.teal]];
      if (k >= 2) r.push(['U⊥ = (−u₂, u₁)', par(Up), C.ambar], ['U · U⊥', n(dot(U, Up), 0)]);
      return H.lect(r);
    }
  };

  /* ---------- 9.4.9 · Criterio de perpendicularidad ---------- */
  D['e9-4-9'] = {
    vista: VS, H: 380, puntos: { U: [3, 1], V: [-1, 3] }, ajusta: snap,
    valido: function (P) { return (P.U[0] || P.U[1]) && (P.V[0] || P.V[1]); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var U = P.U, V = P.V, O = [0, 0], d2 = Math.pow(G.dist(U, V), 2), s2 = dot(U, U) + dot(V, V), pr = dot(U, V);
      if (k >= 2) L.poli([O, U, V], { f: pr === 0 ? C.rojo : C.teal, fo: 0.15, c: C.gris, w: 1.2 });
      if (k >= 2) L.seg(U, V, { c: C.morado, w: 2.4 });
      L.flecha(O, U, { c: C.teal, w: 2.8 }); L.flecha(O, V, { c: C.ambar, w: 2.8 });
      if (pr === 0) L.recto(U, O, V, { r: 12 }); else L.angulo(U, O, V, { c: C.gris, r: 22 });
      nom(L, U, 'U', C.teal, 14, -8); nom(L, V, 'V', C.ambar, -14, -10);
      var r = [['U', par(U), C.teal], ['V', par(V), C.ambar]];
      if (k >= 2) r.push(['d(U,V)²', n(d2, 0), C.morado], ['|OU|² + |OV|²', n(s2, 0)]);
      if (k >= 3) r.push(['u₁v₁ + u₂v₂', '<b>' + n(pr, 0) + '</b>', pr === 0 ? C.rojo : null]);
      return H.lect(r);
    }
  };

  /* ---------- 9.4.10 · Ángulo entre segmentos ---------- */
  D['e9-4-10'] = {
    vista: VS, H: 380, puntos: { U: [5, 1], V: [2, 3] }, ajusta: snap,
    valido: function (P) { return (P.U[0] || P.U[1]) && (P.V[0] || P.V[1]); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var U = P.U, V = P.V, O = [0, 0], nu = G.norm(U), nv = G.norm(V), pr = dot(U, V), th = G.angEn(U, O, V);
      if (k >= 1) { L.seg(U, V, { c: C.morado, w: 2.4 }); L.poli([O, U, V], { f: C.morado, fo: 0.08 }); }
      L.flecha(O, U, { c: C.teal, w: 2.8 }); L.flecha(O, V, { c: C.ambar, w: 2.8 });
      L.angulo(U, O, V, { c: C.rojo, r: 30, txt: 'θ' });
      if (k >= 3) { var Hh = G.mul(U, pr / dot(U, U)); L.seg(V, Hh, { c: C.gris, w: 1.4, dash: '5 4' }); L.seg(O, Hh, { c: C.rojo, w: 4, op: 0.6 }); }
      nom(L, U, 'U', C.teal, 14, -8); nom(L, V, 'V', C.ambar, -14, -10);
      var r = [['θ', H.v(th, 1) + '°', C.rojo]];
      if (k >= 1) r.push(['d(U,V)²', n(Math.pow(G.dist(U, V), 2), 0), C.morado]);
      if (k >= 2) r.push(['u₁v₁ + u₂v₂', n(pr, 0)]);
      if (k >= 3) r.push(['|OU||OV| cos θ', n(nu * nv * Math.cos(th * Math.PI / 180))], ['cos θ', n(pr / (nu * nv), 3)]);
      return H.lect(r);
    }
  };

  /* ---------- 9.5.1 · Pendiente ---------- */
  D['e9-5-1'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [3, 2] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0]; },
    deslizadores: [{ nombre: 'l', etiqueta: 'λ', min: 0.5, max: 3.5, valor: 2.5, paso: 0.5, formato: function (x) { return G.fmt(x, 1); } }],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, U = G.sub(B, A), m = U[1] / U[0], lam = P._l || 2.5;
      L.recta(A, B, { c: T, w: 2 });
      L.poli([A, [B[0], A[1]], B], { f: C.teal, fo: 0.2, c: C.teal, w: 1.6 });
      if (k >= 2) { var Q = G.add(B, G.mul(U, lam)); L.poli([B, [Q[0], B[1]], Q], { f: C.ambar, fo: 0.2, c: C.ambar, w: 1.6 }); L.punto(Q, { c: C.ambar }); L.texto(G.mid([Q[0], B[1]], Q), 'λu₂', { dx: 22, c: C.ambar, it: false }); L.texto(G.mid(B, [Q[0], B[1]]), 'λu₁', { dy: 16, c: C.ambar, it: false }); }
      if (k >= 1) { L.texto(G.mid([B[0], A[1]], B), 'u₂', { dx: 16, c: C.teal, it: false }); L.texto(G.mid(A, [B[0], A[1]]), 'u₁', { dy: 16, c: C.teal, it: false }); }
      nom(L, A, 'A', T, -14, -10); nom(L, B, 'B', T, -14, -10);
      var b0 = A[1] - m * A[0], r = [['m = u₂/u₁', n(m), C.teal]];
      if (k >= 2) r.push(['λu₂ / λu₁', n(m), C.ambar]);
      if (k >= 3) r.push(['y = mx + b', 'y = ' + n(m) + 'x ' + (b0 < 0 ? '− ' : '+ ') + n(Math.abs(b0))]);
      return H.lect(r);
    }
  };

  /* ---------- 9.5.3 · Ecuación general ---------- */
  D['e9-5-3'] = {
    vista: VS, H: 380, puntos: { P0: [-3, -1], Q: [1, 1], P: [2, 3] }, ajusta: snap,
    valido: function (P) { return P.P0[0] !== P.Q[0] || P.P0[1] !== P.Q[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var P0 = P.P0, U = G.sub(P.Q, P0), Np = perp(U), a = -U[1], b = U[0], c = -(a * P0[0] + b * P0[1]), p = P.P, val = a * p[0] + b * p[1] + c;
      L.recta(P0, P.Q, { c: T, w: 2.2 }); L.flecha(P0, P.Q, { c: C.teal, w: 3 });
      if (k >= 1) { L.flecha(P0, p, { c: val === 0 ? C.rojo : C.gris, w: 2 }); }
      if (k >= 2 || k === 3) { L.flecha(P0, G.add(P0, Np), { c: C.ambar, w: 2.8 }); L.recto(P.Q, P0, G.add(P0, Np), { r: 10 }); nom(L, G.add(P0, Np), 'N = (a, b)', C.ambar, -44, -6); }
      nom(L, P0, 'P₀', T, -16, 14); nom(L, P.Q, '', T); nom(L, p, 'P', T, 14, -10);
      var eq = n(a, 0) + 'x ' + (b < 0 ? '− ' : '+ ') + n(Math.abs(b), 0) + 'y ' + (c < 0 ? '− ' : '+ ') + n(Math.abs(c), 0) + ' = 0';
      var r = [['U', par(U), C.teal]];
      if (k >= 1) r.push(['(P − P₀) · U⊥', n(dot(G.sub(p, P0), Np), 0), val === 0 ? C.rojo : null]);
      if (k >= 2) r.push([H.EN ? 'equation' : 'ecuación', eq]);
      if (k >= 3) r.push(['N · U', n(dot([a, b], U), 0), C.ambar]);
      return H.lect(r) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'Drag P: the value is 0 exactly when P is on the line.' : 'Arrastre P: el valor es 0 justo cuando P está en la recta.') + '</span>' : '');
    }
  };

  /* ---------- 9.5.5 · Distancia de un punto a una recta ---------- */
  D['e9-5-5'] = {
    vista: VS, H: 380, puntos: { A: [-5, -3], B: [3, 1], P0: [-1, 3] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0] || P.A[1] !== P.B[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, U = G.sub(P.B, A), a = -U[1], b = U[0], c = -(a * A[0] + b * A[1]), p = P.P0;
      var t = -(a * p[0] + b * p[1] + c) / (a * a + b * b), Hh = G.add(p, G.mul([a, b], t)), d = Math.abs(a * p[0] + b * p[1] + c) / Math.sqrt(a * a + b * b);
      L.recta(A, P.B, { c: T, w: 2.2 });
      if (k >= 1) { L.recta(p, G.add(p, [a, b]), { c: C.ambar, w: 1.4, dash: '6 4' }); L.flecha(p, G.add(p, G.mul([a, b], (t < 0 ? -1 : 1) / Math.sqrt(a * a + b * b) * 1.6)), { c: C.ambar, w: 2.4 }); }
      if (k >= 2) { L.punto(Hh, { c: C.rojo, r: 5 }); nom(L, Hh, 'H', C.rojo, 14, 14); L.recto(p, Hh, P.B, { r: 10 }); }
      if (k >= 3) L.seg(p, Hh, { c: C.rojo, w: 3.4 });
      nom(L, p, 'P₀', T, -18, -10); nom(L, A, 'A', T, -14, -10);
      var eq = n(a, 0) + 'x ' + (b < 0 ? '− ' : '+ ') + n(Math.abs(b), 0) + 'y ' + (c < 0 ? '− ' : '+ ') + n(Math.abs(c), 0) + ' = 0';
      var r = [['L', eq]];
      if (k >= 2) r.push(['t', n(t, 3)], ['H', par(Hh), C.rojo]);
      if (k >= 3) r.push(['|ax₀ + by₀ + c|/√(a² + b²)', n(d, 3), C.rojo], ['P₀H', n(G.dist(p, Hh), 3)]);
      return H.lect(r);
    }
  };

  /* ---------- 9.5.7 · Área de un triángulo ---------- */
  D['e9-5-7'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [7, 2], C: [3, 5] }, ajusta: snap,
    valido: function (P) { return P.A[0] !== P.B[0] || P.A[1] !== P.B[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Cc = P.C, U = G.sub(B, A), W = G.sub(Cc, A), Hh = H.pie(Cc, A, B), dd = det(U, W);
      L.poli([A, B, Cc], { f: C.verde, fo: 0.12, c: T, w: 2.2 });
      if (k >= 1) L.seg(A, B, { c: C.teal, w: 3.4 });
      if (k >= 2) L.recta(A, B, { c: C.teal, w: 1.2, dash: '5 4' });
      if (k >= 3) { L.seg(Cc, Hh, { c: C.ambar, w: 2.6 }); L.recto(Cc, Hh, B, { r: 9 }); L.punto(Hh, { c: C.ambar }); }
      var cen = H.bar([A, B, Cc]); H.nom(L, A, 'A', cen); H.nom(L, B, 'B', cen); H.nom(L, Cc, 'C', cen);
      var r = [];
      if (k >= 1) r.push(['AB', n(G.norm(U), 3), C.teal]);
      if (k >= 3) r.push(['h', n(G.dist(Cc, Hh), 3), C.ambar]);
      if (k >= 4) r.push(['½ · AB · h', n(G.norm(U) * G.dist(Cc, Hh) / 2, 2)]);
      r.push(['½ |det|', n(Math.abs(dd) / 2, 2), C.rojo]);
      return H.lect(r);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 10 (geometría analítica del espacio) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420', O3 = [0, 0, 0];
  function n(x, d) { var r = Math.round(x * 100) / 100; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function par(X) { return '(' + X.map(function (z) { return n(z, 1); }).join('; ') + ')'; }
  function sl(nm, et, mn, mx, va, pa) { return { nombre: nm, etiqueta: et, min: mn, max: mx, valor: va, paso: pa || 0.1, formato: function (x) { return G.fmt(x, pa && pa >= 1 ? 0 : 1); } }; }
  function val(P, k, d) { return P['_' + k] === undefined ? d : P['_' + k]; }
  var giro = { nombre: 'az', etiqueta: H.EN ? 'turn' : 'giro', min: -80, max: 80, valor: 30, formato: function (x) { return x + '°'; } };
  function esp(P) { return H.esp(val(P, 'az', 30), 30); }
  function seg(L, E, A, B, c, w, dash) { L.seg(E.p(A), E.p(B), { c: c, w: w || 2, dash: dash }); }
  function v3(L, E, A, B, c, w, dash) { L.flecha(E.p(A), E.p(B), { c: c, w: w || 2.8, dash: dash }); }
  function t3(L, E, X, t, c, dx, dy) { L.texto(E.p(X), t, { dx: dx === undefined ? 12 : dx, dy: dy === undefined ? -10 : dy, c: c }); }
  function pt(L, E, X, c, r) { L.punto(E.p(X), { c: c || T, r: r || 4.5 }); }
  var V3 = [-4.2, 4.6, -2.2, 4.8];
  function plano(L, E, P0, a, b, c, fo) { L.poli([E.add(P0, E.add(E.mul(a, -1), E.mul(b, -1))), E.add(P0, E.add(a, E.mul(b, -1))), E.add(P0, E.add(a, b)), E.add(P0, E.add(E.mul(a, -1), b))].map(E.p), { f: c, fo: fo === undefined ? 0.12 : fo, c: c, w: 1 }); }
  function base(N) { var a = Math.abs(N[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], E = H.esp(); var u = E.cruz(N, a); u = E.mul(u, 1 / E.norm(u)); var v = E.cruz(N, u); v = E.mul(v, 1 / E.norm(v)); return [u, v]; }

  /* ---------- 10.1.2 · Distancia entre dos puntos ---------- */
  D['e10-1-2'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('x', 'b₁', -1, 3, 2.6), sl('y', 'b₂', -1, 3, 2), sl('z', 'b₃', 0, 3, 2.2), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), A = [0.4, 0.3, 0.4], B = [val(P, 'x', 2.6), val(P, 'y', 2), val(P, 'z', 2.2)], Cc = [B[0], B[1], A[2]];
      E.ejes(L, 3.4);
      if (k >= 1) { L.poli([[A[0], A[1], A[2]], [B[0], A[1], A[2]], Cc, [A[0], B[1], A[2]]].map(E.p), { f: C.teal, fo: 0.1, c: C.teal, w: 1, dash: '4 4' }); seg(L, E, A, Cc, C.teal, 2.6); pt(L, E, Cc); t3(L, E, Cc, 'C', T, 12, 14); }
      if (k >= 2) { seg(L, E, Cc, B, C.ambar, 2.6); L.poli([A, Cc, B].map(E.p), { f: C.morado, fo: 0.12 }); }
      seg(L, E, A, B, C.rojo, 2.8);
      pt(L, E, A); pt(L, E, B); t3(L, E, A, 'A', T, -14, 14); t3(L, E, B, 'B', T);
      var r = [['B', par(B)]];
      if (k >= 1) r.push(['AC²', n(Math.pow(B[0] - A[0], 2) + Math.pow(B[1] - A[1], 2)), C.teal]);
      if (k >= 2) r.push(['CB', n(Math.abs(B[2] - A[2])), C.ambar]);
      if (k >= 3) r.push(['AB', n(E.norm(E.sub(B, A))), C.rojo]);
      return H.lect(r) + '<span class="nota">A = (0,4; 0,3; 0,4)</span>';
    }
  };

  /* ---------- 10.1.3 · Segmentos en el espacio ---------- */
  D['e10-1-3'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('t', 't', 0, 1, 0.4, 0.05), sl('c', H.EN ? 'height of C' : 'altura de C', 0, 2.4, 1.1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), A = [0.3, 0.2, 0.3], B = [2.8, 1.2, 1.4], Cc = [0.2, 2.2, val(P, 'c', 1.1)], t = val(P, 't', 0.4), X = E.add(A, E.mul(E.sub(B, A), t)), Dd = E.add(Cc, E.sub(B, A));
      E.ejes(L, 3.4);
      seg(L, E, A, B, T, 2.4);
      if (k >= 1) { [A, X, B].forEach(function (Z) { seg(L, E, Z, [Z[0], Z[1], 0], C.gris, 1.2, '3 4'); }); seg(L, E, [A[0], A[1], 0], [B[0], B[1], 0], C.teal, 1.8); }
      pt(L, E, X, C.rojo, 5.5); t3(L, E, X, 'P(t)', C.rojo, -8, -14);
      if (k >= 2) { L.poli([A, B, Dd, Cc].map(E.p), { f: C.ambar, fo: 0.15, c: C.ambar, w: 1.4 }); seg(L, E, A, Dd, C.gris, 1.2, '4 4'); seg(L, E, B, Cc, C.gris, 1.2, '4 4'); pt(L, E, E.mul(E.add(B, Cc), 0.5), C.morado, 5); pt(L, E, Cc); pt(L, E, Dd); t3(L, E, Cc, 'C', T, -14); t3(L, E, Dd, 'D', T); }
      if (k >= 3) { v3(L, E, O3, E.sub(B, A), C.teal, 2.4); v3(L, E, O3, E.sub(Dd, Cc), C.ambar, 1.8, '6 4'); }
      pt(L, E, A); pt(L, E, B); t3(L, E, A, 'A', T, -14, 14); t3(L, E, B, 'B', T, 12, 14);
      var r = [['P(t)', par(X), C.rojo], ['AP / AB', n(t)]];
      if (k >= 2) r.push(['(A + D)/2', par(E.mul(E.add(A, Dd), 0.5)), C.morado], ['(B + C)/2', par(E.mul(E.add(B, Cc), 0.5)), C.morado]);
      if (k >= 3) r.push(['D − C', par(E.sub(Dd, Cc))], ['B − A', par(E.sub(B, A))]);
      return H.lect(r);
    }
  };

  /* ---------- 10.2.1 · Ecuaciones de la recta ---------- */
  D['e10-2-1'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('t', 't', -1.5, 2, 1.2, 0.05), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), P0 = [0.6, 0.4, 0.5], U = [1.2, 0.6, 0.8], t = val(P, 't', 1.2), X = E.add(P0, E.mul(U, t));
      E.ejes(L, 3.4);
      seg(L, E, E.add(P0, E.mul(U, -1.8)), E.add(P0, E.mul(U, 2.3)), T, 1.8);
      v3(L, E, P0, E.add(P0, U), C.teal, 3);
      if (k >= 1) v3(L, E, P0, X, C.rojo, 2.2, '6 4');
      if (k >= 2) { seg(L, E, X, [X[0], X[1], 0], C.gris, 1.2, '3 4'); seg(L, E, [X[0], X[1], 0], [X[0], 0, 0], C.gris, 1.2, '3 4'); seg(L, E, [X[0], X[1], 0], [0, X[1], 0], C.gris, 1.2, '3 4'); }
      pt(L, E, P0); t3(L, E, P0, 'P₀', T, -18, 14); pt(L, E, X, C.rojo, 5.5); t3(L, E, X, 'P(t)', C.rojo); t3(L, E, E.add(P0, U), 'U', C.teal, 12, 14);
      var r = [['P(t)', par(X), C.rojo]];
      if (k >= 2) { var q = [0, 1, 2].map(function (i) { return (X[i] - P0[i]) / U[i]; }); r.push(['(x − x₀)/u₁', n(q[0])], ['(y − y₀)/u₂', n(q[1])], ['(z − z₀)/u₃', n(q[2])]); }
      return H.lect(r) + '<span class="nota">P₀ = (0,6; 0,4; 0,5), U = (1,2; 0,6; 0,8)</span>';
    }
  };

  /* ---------- 10.2.3 · Paralelismo y perpendicularidad de rectas ---------- */
  D['e10-2-3'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('a', H.EN ? 'direction of V' : 'dirección de V', -180, 180, 120, 1), sl('b', H.EN ? 'tilt of V' : 'inclinación de V', -80, 80, 20, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), U = [2, 0.6, 0.4], a = val(P, 'a', 120) * Math.PI / 180, b = val(P, 'b', 20) * Math.PI / 180, V = [2 * Math.cos(b) * Math.cos(a), 2 * Math.cos(b) * Math.sin(a), 2 * Math.sin(b)];
      var A = [0, -0.8, 1.6], Cc = [0.4, 1.4, 0.2];
      E.ejes(L, 3.4);
      seg(L, E, E.add(A, E.mul(U, -0.6)), E.add(A, E.mul(U, 1.4)), C.teal, 2); seg(L, E, E.add(Cc, E.mul(V, -0.6)), E.add(Cc, E.mul(V, 1.3)), C.ambar, 2);
      t3(L, E, E.add(A, E.mul(U, 1.4)), 'L₁', C.teal); t3(L, E, E.add(Cc, E.mul(V, 1.3)), 'L₂', C.ambar);
      if (k >= 1) { v3(L, E, O3, U, C.teal, 2.8); v3(L, E, O3, V, C.ambar, 2.8); t3(L, E, U, 'U', C.teal, 10, 14); t3(L, E, V, 'V', C.ambar); }
      if (k >= 2) { seg(L, E, U, V, C.morado, 2); L.poli([O3, U, V].map(E.p), { f: C.morado, fo: 0.1 }); }
      var cr = E.norm(E.cruz(U, V)), dp = E.dot(U, V), r = [['‖U × V‖', n(cr)], ['u₁v₁ + u₂v₂ + u₃v₃', '<b>' + n(dp) + '</b>', Math.abs(dp) < 0.06 ? C.rojo : null]];
      if (k >= 2) r.push(['d(U,V)²', n(Math.pow(E.norm(E.sub(U, V)), 2))], ['OU² + OV²', n(E.dot(U, U) + E.dot(V, V))]);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'Look for the direction that makes the dot product 0 (orthogonal lines, even if they do not meet).' : 'Busque la dirección que anula el producto (rectas ortogonales, aunque no se corten).') + '</span>';
    }
  };

  /* ---------- 10.2.4 · Posiciones relativas de dos rectas ---------- */
  D['e10-2-4'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('h', H.EN ? 'height of L₂' : 'altura de L₂', 0, 2.4, 1.2), sl('a', H.EN ? 'direction of L₂' : 'dirección de L₂', -90, 90, 50, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), A = [0, 0, 1.2], U = [2.4, 0.4, 0], h = val(P, 'h', 1.2), a = val(P, 'a', 50) * Math.PI / 180;
      var Cc = [1.2, 0.2, h], V = [1.6 * Math.cos(a + 0.165), 1.6 * Math.sin(a + 0.165), 0];
      if (k === 1) { V = E.mul(U, 0.7); Cc = [1.2, 1.4, h]; }
      E.ejes(L, 3.4);
      if (k >= 2) { plano(L, E, [1.2, 0.2, 1.2], [1.8, 0, 0], [0, 1.8, 0], C.teal, 0.08); plano(L, E, [1.2, 0.2, h], [1.8, 0, 0], [0, 1.8, 0], C.ambar, 0.06); }
      seg(L, E, E.add(A, E.mul(U, -0.4)), E.add(A, E.mul(U, 1.4)), C.teal, 2.6); seg(L, E, E.add(Cc, E.mul(V, -1.4)), E.add(Cc, E.mul(V, 1.4)), C.ambar, 2.6);
      t3(L, E, E.add(A, E.mul(U, 1.4)), 'L₁', C.teal); t3(L, E, E.add(Cc, E.mul(V, 1.4)), 'L₂', C.ambar);
      var par_ = E.norm(E.cruz(U, V)) < 1e-6, sobre = Math.abs(h - 1.2) < 0.05, pos;
      if (par_) pos = sobre ? (H.EN ? 'coincident or parallel (same height)' : 'coincidentes o paralelas (misma altura)') : (H.EN ? 'parallel' : 'paralelas');
      else pos = sobre ? (H.EN ? 'secant' : 'secantes') : (H.EN ? 'skew' : 'alabeadas');
      if (!par_ && sobre) { var cU = function (p, q) { return p[0] * q[1] - p[1] * q[0]; }, X = E.add(Cc, E.mul(V, -cU(U, E.sub(Cc, A)) / cU(U, V))); pt(L, E, X, C.rojo, 6); }
      if (!par_ && !sobre && k >= 2) { seg(L, E, [1.2, 0.2, 1.2], [1.2, 0.2, h], C.morado, 1.6, '4 4'); }
      return H.lect([[H.EN ? 'U ∥ V?' : '¿U ∥ V?', par_ ? (H.EN ? 'yes' : 'sí') : 'no'], [H.EN ? 'position' : 'posición', '<b>' + pos + '</b>']]) +
        '<span class="nota">' + (H.EN ? 'Set the height to 1.2 to make them meet.' : 'Ponga la altura en 1,2 para que se corten.') + '</span>';
    }
  };

  /* ---------- 10.3.1 · Ecuación del plano ---------- */
  D['e10-3-1'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('s', H.EN ? 'P across' : 'P a lo ancho', -2, 2, 1.4), sl('t', H.EN ? 'P along' : 'P a lo largo', -2, 2, 1), sl('z', H.EN ? 'P off the plane' : 'P fuera del plano', -1, 1, 0), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), P0 = [1, 1, 1], N = [0.5, -0.5, 1], Nh = E.mul(N, 1 / E.norm(N)), bs = base(Nh), u = E.mul(bs[0], 2.2), v = E.mul(bs[1], 2.2);
      var X = E.add(E.add(E.add(P0, E.mul(bs[0], val(P, 's', 1.4))), E.mul(bs[1], val(P, 't', 1))), E.mul(Nh, val(P, 'z', 0)));
      E.ejes(L, 3.4);
      plano(L, E, P0, u, v, C.teal, 0.14);
      if (k >= 1) { seg(L, E, E.add(P0, E.mul(Nh, -1.2)), E.add(P0, E.mul(Nh, 1.8)), C.rojo, 1.6, '5 4'); v3(L, E, P0, E.add(P0, E.mul(Nh, 1.4)), C.rojo, 3); t3(L, E, E.add(P0, E.mul(Nh, 1.4)), 'N', C.rojo); }
      v3(L, E, P0, X, T, 2.2);
      pt(L, E, P0); t3(L, E, P0, 'P₀', T, -18, 14); pt(L, E, X, Math.abs(val(P, 'z', 0)) < 0.05 ? C.rojo : T, 5.5); t3(L, E, X, 'P', T);
      var w = E.sub(X, P0), r = [['P₀P', par(w)]];
      if (k >= 2) r.push(['N·P₀P', '<b>' + n(E.dot(N, w)) + '</b>', C.rojo]);
      if (k >= 3) r.push([H.EN ? 'plane' : 'plano', (H.EN ? '0.5x − 0.5y + z − 1 = 0' : '0,5x − 0,5y + z − 1 = 0')]);
      return H.lect(r);
    }
  };

  /* ---------- 10.3.3 · Posiciones relativas de planos ---------- */
  D['e10-3-3'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('a', H.EN ? 'tilt of α₂' : 'inclinación de α₂', 0, 90, 35, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), a = val(P, 'a', 35) * Math.PI / 180, N1 = [0, 0, 1], N2 = [0, -Math.sin(a), Math.cos(a)];
      var P1 = [1.2, 1.2, 0.8], P2 = [1.2, 1.2, 1.8];
      E.ejes(L, 3.4);
      plano(L, E, P1, [1.6, 0, 0], [0, 1.6, 0], C.teal, 0.14);
      var b2 = base(N2); plano(L, E, P2, E.mul([1, 0, 0], 1.6), E.mul(E.cruz(N2, [1, 0, 0]), -1.6), C.ambar, 0.14);
      if (k >= 1) { v3(L, E, P1, E.add(P1, E.mul(N1, 1.2)), C.teal, 2.6); v3(L, E, P2, E.add(P2, E.mul(N2, 1.2)), C.ambar, 2.6); t3(L, E, E.add(P1, E.mul(N1, 1.2)), 'N₁', C.teal, -18); t3(L, E, E.add(P2, E.mul(N2, 1.2)), 'N₂', C.ambar); }
      var ang = Math.acos(Math.max(-1, Math.min(1, E.dot(N1, N2)))) * 180 / Math.PI;
      var r = [[H.EN ? 'angle between normals' : 'ángulo entre normales', H.v(ang, 1) + '°'], ['N₁·N₂', n(E.dot(N1, N2))]];
      r.push([H.EN ? 'planes' : 'planos', '<b>' + (ang < 0.5 ? (H.EN ? 'parallel' : 'paralelos') : (Math.abs(ang - 90) < 0.5 ? (H.EN ? 'perpendicular' : 'perpendiculares') : (H.EN ? 'secant' : 'secantes'))) + '</b>']);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'Try 0° and 90°.' : 'Pruebe 0° y 90°.') + '</span>';
    }
  };

  /* ---------- 10.3.5 · Distancia de un punto a un plano ---------- */
  D['e10-3-5'] = {
    vista: V3, H: 440, puntos: {},
    deslizadores: [sl('x', 'x₁', -0.5, 3, 2.2), sl('z', 'z₁', -0.5, 3.4, 2.8), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), N = [0.3, 0.2, 1], d = -1, P1 = [val(P, 'x', 2.2), 1.4, val(P, 'z', 2.8)];
      var P0 = [1.2, 1.2, (1 - 0.3 * 1.2 - 0.2 * 1.2)], bs = base(E.mul(N, 1 / E.norm(N)));
      var vv = E.dot(N, P1) + d, t = -vv / E.dot(N, N), Hh = E.add(P1, E.mul(N, t));
      E.ejes(L, 3.4);
      plano(L, E, P0, E.mul(bs[0], 2.4), E.mul(bs[1], 2.4), C.teal, 0.14);
      if (k >= 1) seg(L, E, E.add(P1, E.mul(N, 0.6)), E.add(Hh, E.mul(N, -0.8)), C.ambar, 1.4, '5 4');
      if (k >= 2) { pt(L, E, Hh, C.rojo, 5); t3(L, E, Hh, 'H', C.rojo, 12, 14); }
      if (k >= 3) seg(L, E, P1, Hh, C.rojo, 3.2);
      pt(L, E, P1, T, 5.5); t3(L, E, P1, 'P₁', T);
      var r = [[H.EN ? 'plane' : 'plano', '0,3x + 0,2y + z − 1 = 0']];
      if (k >= 2) r.push(['t', n(t, 3)]);
      if (k >= 3) r.push(['|ax₁ + by₁ + cz₁ + d| / ‖N‖', n(Math.abs(vv) / E.norm(N), 3), C.rojo], ['P₁H', n(E.norm(E.sub(P1, Hh)), 3)]);
      return H.lect(r) + '<span class="nota">y₁ = 1,4</span>';
    }
  };
})();

/* Demostraciones interactivas · Capítulo 11 (vectores) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function n(x, d) { var r = Math.round(x * 100) / 100; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function par(X) { return '(' + n(X[0]) + '; ' + n(X[1]) + ')'; }
  var snap = function (k, p) { return [Math.round(p[0]), Math.round(p[1])]; };
  function nom(L, X, t, c, dx, dy) { L.texto(X, t, { dx: dx === undefined ? 14 : dx, dy: dy === undefined ? -14 : dy, c: c, it: true }); }
  function det(U, V) { return U[0] * V[1] - U[1] * V[0]; }
  var VQ = [-1.5, 9.5, -1.2, 6.2], VS = [-6.5, 6.5, -4.2, 4.2];
  function vec(L, A, B, c, w, dash) { L.flecha(A, B, { c: c, w: w || 2.8, dash: dash }); }
  var giro = { nombre: 'az', etiqueta: H.EN ? 'turn' : 'giro', min: -80, max: 80, valor: 30, formato: function (x) { return x + '°'; } };

  /* ---------- 11.1.3 · Equipolencia ---------- */
  D['e11-1-3'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [4, 2], C: [3, 4], D: [7, 5] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Cc = P.C, Dd = P.D, U = G.sub(B, A), V = G.sub(Dd, Cc), eq = U[0] === V[0] && U[1] === V[1];
      var D2 = G.add(Cc, U);
      if (k >= 1) { vec(L, Cc, D2, C.teal, 2, '6 4'); L.punto(D2, { c: C.teal, r: 4 }); }
      if (k >= 3) { L.seg(A, Dd, { c: C.gris, w: 1.4, dash: '4 4' }); L.seg(B, Cc, { c: C.gris, w: 1.4, dash: '4 4' }); L.punto(G.mid(A, Dd), { c: C.rojo, r: 5 }); L.punto(G.mid(B, Cc), { c: C.morado, r: 4 }); }
      vec(L, A, B, C.teal); vec(L, Cc, Dd, C.ambar);
      nom(L, A, 'A', T, -14, 12); nom(L, B, 'B', T, 14, 12); nom(L, Cc, 'C', T, -14, -10); nom(L, Dd, 'D', T, 14, -10);
      var si = H.EN ? 'yes' : 'sí', r = [];
      if (k >= 2) r.push(['B − A', par(U), C.teal], ['D − C', par(V), C.ambar]);
      if (k >= 3) r.push(['(A + D)/2', par(G.mid(A, Dd)), C.rojo], ['(B + C)/2', par(G.mid(B, Cc)), C.morado]);
      r.push([H.EN ? 'equipollent?' : '¿equipolentes?', '<b>' + (eq ? si : 'no') + '</b>']);
      return H.lect(r) + (k >= 1 && !eq ? '<span class="nota">' + (H.EN ? 'The dashed arrow is the translate of AB to C; move D onto its tip.' : 'La flecha punteada es el trasladado de AB a C; lleve D a su punta.') + '</span>' : '');
    }
  };

  /* ---------- 11.2.5 · Reglas del triángulo y del paralelogramo ---------- */
  D['e11-2-5'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [6, 2], D: [3, 4] }, ajusta: snap,
    valido: function (P) { return H.nd(P.A, P.B, P.D); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Dd = P.D, Cc = G.add(B, G.sub(Dd, A));
      if (k >= 2) L.poli([A, B, Cc, Dd], { f: C.ambar, fo: 0.1 });
      vec(L, A, B, C.teal); vec(L, A, Dd, C.ambar);
      if (k >= 1) { vec(L, B, Cc, C.ambar, 2.2, '6 4'); }
      if (k >= 1) vec(L, A, Cc, C.morado, 3.2);
      if (k >= 3) vec(L, B, Dd, C.rojo, 2.6);
      if (k >= 1) { L.punto(Cc); nom(L, Cc, 'C', T, 14, -8); }
      nom(L, A, 'A', T, -14, 12); nom(L, B, 'B', T, 14, 12); nom(L, Dd, 'D', T, -14, -8);
      L.texto(G.mid(A, B), 'u', { dy: 18, c: C.teal }); L.texto(G.mid(A, Dd), 'v', { dx: -14, c: C.ambar });
      var u = G.sub(B, A), v = G.sub(Dd, A), r = [['u', par(u), C.teal], ['v', par(v), C.ambar]];
      if (k >= 1) r.push(['u + v = AC', par(G.add(u, v)), C.morado]);
      if (k >= 3) r.push(['v − u = BD', par(G.sub(v, u)), C.rojo]);
      return H.lect(r);
    }
  };

  /* ---------- 11.2.6 · Propiedades algebraicas ---------- */
  D['e11-2-6'] = {
    vista: [-1, 10, -1, 6.4], H: 360, puntos: { U: [3, 1], V: [1, 2] }, ajusta: snap,
    deslizadores: [{ nombre: 'l', etiqueta: 'λ', min: 0.5, max: 2.5, valor: 1.6, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } }],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, S = G.add(U, V), lam = P._l || 1.6;
      if (k <= 1) {
        L.poli([O, U, S, V], { f: C.ambar, fo: 0.1 });
        vec(L, O, U, C.teal); vec(L, O, V, C.ambar); vec(L, U, S, C.ambar, 2, '6 4'); vec(L, V, S, C.teal, 2, '6 4'); vec(L, O, S, C.morado, 3);
        if (k === 1) L.texto(S, 'u + v = v + u', { dx: 10, dy: -16, c: C.morado, it: false });
      } else {
        var lu = G.mul(U, lam), ls = G.mul(S, lam);
        L.poli([O, lu, ls], { f: C.ambar, fo: 0.12 }); L.poli([O, U, S], { f: C.teal, fo: 0.15 });
        vec(L, O, U, C.teal); vec(L, U, S, C.ambar); vec(L, O, S, C.morado);
        vec(L, O, lu, C.teal, 2, '6 4'); vec(L, lu, ls, C.ambar, 2, '6 4'); vec(L, O, ls, C.morado, 2, '6 4');
        vec(L, O, V, C.ambar, 1.8);
        L.texto(ls, 'λ(u + v)', { dx: 10, dy: -16, c: C.morado, it: false });
      }
      nom(L, U, 'u', C.teal, 14, 12); nom(L, V, 'v', C.ambar, -14, -8);
      var r = [['u', par(U), C.teal], ['v', par(V), C.ambar]];
      if (k <= 1) r.push(['u + v', par(S), C.morado]);
      else r.push(['λ(u + v)', par(G.mul(S, lam)), C.morado], ['λu + λv', par(G.add(G.mul(U, lam), G.mul(V, lam)))]);
      return H.lect(r);
    }
  };

  /* ---------- 11.2.7 · Desigualdad triangular ---------- */
  D['e11-2-7'] = {
    vista: VQ, H: 360, puntos: { A: [1, 1], B: [5, 2], C: [7, 5] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var A = P.A, B = P.B, Cc = P.C, U = G.sub(B, A), V = G.sub(Cc, B), S = G.add(U, V);
      L.poli([A, B, Cc], { f: C.verde, fo: 0.1 });
      vec(L, A, B, C.teal); vec(L, B, Cc, C.ambar); vec(L, A, Cc, C.morado, 3.2);
      nom(L, A, 'A', T, -14, 12); nom(L, B, 'B', T, 14, 12); nom(L, Cc, 'C', T, 12, -10);
      var r = [['‖u + v‖ = AC', n(G.norm(S)), C.morado], ['‖u‖ + ‖v‖ = AB + BC', n(G.norm(U) + G.norm(V))]];
      if (k >= 2) r.push([H.EN ? 'equality?' : '¿igualdad?', Math.abs(det(U, V)) < 1e-9 && U[0] * V[0] + U[1] * V[1] >= 0 ? (H.EN ? 'yes: B ∈ AC' : 'sí: B ∈ AC') : 'no']);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'u = AB and v = BC; drag B onto segment AC.' : 'u = AB y v = BC; lleve B al segmento AC.') + '</span>';
    }
  };

  /* ---------- 11.3.3 · Dependencia lineal en el plano ---------- */
  D['e11-3-3'] = {
    vista: VS, H: 380, puntos: { U: [3, 1], V: [-2, 2] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, dd = det(U, V);
      if (U[0] || U[1]) L.recta(O, U, { c: C.teal, w: 1.2, dash: '5 4' });
      vec(L, O, U, C.teal); vec(L, O, V, C.ambar);
      if (dd !== 0) L.poli([O, U, G.add(U, V), V], { f: C.morado, fo: 0.12 });
      nom(L, U, 'u', C.teal, 14, 12); nom(L, V, 'v', C.ambar, -14, -8);
      var lam = Math.abs(U[0]) > 0 ? V[0] / U[0] : (U[1] ? V[1] / U[1] : 0), r = [['u₁v₂ − u₂v₁', '<b>' + n(dd, 0) + '</b>', dd === 0 ? C.rojo : null]];
      if (dd === 0 && (U[0] || U[1])) r.push(['v = λu', 'λ = ' + n(lam)]);
      r.push([H.EN ? 'dependent?' : '¿dependientes?', dd === 0 ? (H.EN ? 'yes' : 'sí') : 'no']);
      return H.lect(r) + (dd !== 0 ? '<span class="nota">' + (H.EN ? 'Put v on the dashed line: the parallelogram collapses.' : 'Lleve v a la línea punteada: el paralelogramo se aplasta.') + '</span>' : '');
    }
  };

  /* ---------- 11.3.4 · Bases del plano ---------- */
  D['e11-3-4'] = {
    vista: VS, H: 380, puntos: { U: [3, 1], V: [1, 2], W: [5, 4] }, ajusta: snap,
    valido: function (P) { return det(P.U, P.V) !== 0; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, W = P.W, dd = det(U, V), al = det(W, V) / dd, be = det(U, W) / dd;
      var Pp = G.mul(U, al), Q = G.mul(V, be);
      L.recta(O, U, { c: C.teal, w: 1.2, dash: '5 4' }); L.recta(O, V, { c: C.ambar, w: 1.2, dash: '5 4' });
      if (k >= 1) { L.recta(W, G.add(W, V), { c: C.gris, w: 1.4, dash: '3 4' }); L.punto(Pp, { c: C.teal, r: 5 }); nom(L, Pp, 'P', C.teal, 12, 16); }
      if (k >= 2) { L.poli([O, Pp, W, Q], { f: C.morado, fo: 0.12, c: C.morado, w: 1.2 }); L.punto(Q, { c: C.ambar, r: 5 }); nom(L, Q, 'Q', C.ambar, -14, -8); vec(L, O, Pp, C.teal, 2.2, '6 4'); vec(L, O, Q, C.ambar, 2.2, '6 4'); }
      vec(L, O, U, C.teal); vec(L, O, V, C.ambar); vec(L, O, W, C.morado, 3.2);
      nom(L, U, 'u', C.teal, 10, 16); nom(L, V, 'v', C.ambar, -14, -8); nom(L, W, 'w', C.morado, 14, -10);
      var r = [['w', par(W), C.morado]];
      if (k >= 2) r.push(['α', n(al), C.teal], ['β', n(be), C.ambar], ['αu + βv', par(G.add(G.mul(U, al), G.mul(V, be)))]);
      return H.lect(r);
    }
  };

  /* ---------- 11.4.2 · Tres vectores coplanares ---------- */
  D['e11-4-2'] = {
    vista: [-4.4, 4.4, -2.6, 3.6], H: 380, puntos: {},
    deslizadores: [{ nombre: 'a', etiqueta: 'α', min: -1.5, max: 1.5, valor: 0.8, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } },
      { nombre: 'g', etiqueta: H.EN ? 'height' : 'altura', min: -1.5, max: 1.5, valor: 1, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } }, giro],
    dibuja: function (L, P, G, k) {
      var E = H.esp(P._az === undefined ? 30 : P._az, 20), p = E.p, al = P._a === undefined ? 0.8 : P._a, h = P._g === undefined ? 1 : P._g;
      var u = [2.4, 0.4, 0], v = [0.3, 2.2, 0.6], nn = E.cruz(u, v), nN = E.norm(nn); nn = E.mul(nn, 1 / nN);
      var w = E.add(E.add(E.mul(u, al), E.mul(v, 0.7)), E.mul(nn, h)), O = [0, 0, 0];
      E.ejes(L, 3);
      var c1 = E.mul(E.add(u, v), -0.6), pl = [E.add(c1, E.mul(u, 0)), E.add(c1, E.mul(u, 1.9)), E.add(E.add(c1, E.mul(u, 1.9)), E.mul(v, 1.9)), E.add(c1, E.mul(v, 1.9))].map(p);
      L.poli(pl, { f: C.teal, fo: 0.12, c: C.teal, w: 1 });
      var wp = E.add(E.mul(u, al), E.mul(v, 0.7));
      if (k >= 1) { L.seg(p(w), p(wp), { c: C.gris, w: 1.4, dash: '4 4' }); L.punto(p(wp), { c: C.gris }); }
      vec(L, p(O), p(u), C.teal); vec(L, p(O), p(v), C.ambar); vec(L, p(O), p(w), C.morado, 3.2);
      L.texto(p(u), 'u', { dx: 12, dy: 12, c: C.teal }); L.texto(p(v), 'v', { dx: 12, dy: -8, c: C.ambar }); L.texto(p(w), 'w', { dx: 12, dy: -10, c: C.morado });
      var dt = E.dot(E.cruz(u, v), w);
      return H.lect([['det(u, v, w)', '<b>' + n(dt) + '</b>', Math.abs(dt) < 0.005 ? C.rojo : null], [H.EN ? 'coplanar?' : '¿coplanares?', Math.abs(h) < 0.05 ? (H.EN ? 'yes' : 'sí') : 'no']]) +
        '<span class="nota">' + (H.EN ? 'Set the height to 0: w falls into the plane of u and v.' : 'Ponga la altura en 0: w cae en el plano de u y v.') + '</span>';
    }
  };

  /* ---------- 11.4.3 · Bases del espacio ---------- */
  D['e11-4-3'] = {
    vista: [-3.6, 4.2, -1.6, 3.6], H: 400, puntos: {},
    deslizadores: [{ nombre: 'a', etiqueta: 'x₁', min: -1, max: 3.4, valor: 2.6, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } },
      { nombre: 'b', etiqueta: 'x₂', min: -1, max: 3, valor: 1.8, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } },
      { nombre: 'c', etiqueta: 'x₃', min: -1, max: 2.8, valor: 1.4, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } }, giro],
    dibuja: function (L, P, G, k) {
      var E = H.esp(P._az === undefined ? 30 : P._az, 20), p = E.p, O = [0, 0, 0];
      var u = [2.2, 0, 0], v = [0.5, 2, 0], w = [0.6, 0.4, 1.8];
      var x = [P._a === undefined ? 2.6 : P._a, P._b === undefined ? 1.8 : P._b, P._c === undefined ? 1.4 : P._c];
      // x = αu + βv + γw
      var ga = x[2] / w[2], r2 = E.sub(x, E.mul(w, ga)), be = r2[1] / v[1], al = (r2[0] - be * v[0]) / u[0];
      var Pp = E.add(E.mul(u, al), E.mul(v, be));
      E.ejes(L, 3.2);
      if (k >= 1) L.poli([[-1.2, -0.8, 0], [3.6, -0.8, 0], [3.6, 3, 0], [-1.2, 3, 0]].map(p), { f: C.teal, fo: 0.1, c: C.teal, w: 1 });
      if (k >= 1) L.texto(p([3.1, 2.5, 0]), 'π', { c: C.teal });
      if (k >= 2) { L.seg(p(E.add(x, E.mul(w, 0.6))), p(E.add(Pp, E.mul(w, -0.6))), { c: C.gris, w: 1.3, dash: '4 4' }); L.punto(p(Pp), { c: C.rojo, r: 5 }); L.texto(p(Pp), 'P', { dx: 12, dy: 14, c: C.rojo }); }
      if (k >= 3) vec(L, p(Pp), p(x), C.morado, 2.6);
      if (k >= 4) { var A1 = E.mul(u, al), B1 = E.mul(v, be); L.poli([O, A1, Pp, B1].map(p), { f: C.ambar, fo: 0.18, c: C.ambar, w: 1 }); vec(L, p(O), p(A1), C.teal, 2, '6 4'); vec(L, p(O), p(B1), C.ambar, 2, '6 4'); vec(L, p(O), p(Pp), C.rojo, 2.2); }
      vec(L, p(O), p(u), C.teal); vec(L, p(O), p(v), C.ambar); vec(L, p(O), p(w), C.morado);
      vec(L, p(O), p(x), T, 3.2);
      L.texto(p(u), 'u', { dx: 10, dy: 14, c: C.teal }); L.texto(p(v), 'v', { dx: 12, dy: -6, c: C.ambar }); L.texto(p(w), 'w', { dx: -14, dy: -4, c: C.morado }); L.texto(p(x), 'X', { dx: 12, dy: -10 });
      var r = [['x', '(' + n(x[0], 1) + '; ' + n(x[1], 1) + '; ' + n(x[2], 1) + ')']];
      if (k >= 3) r.push(['γ', n(ga), C.morado]);
      if (k >= 4) r.push(['α', n(al), C.teal], ['β', n(be), C.ambar]);
      return H.lect(r);
    }
  };
})();

/* Demostraciones interactivas · Capítulo 12 (productos) */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420';
  function n(x, d) { var r = Math.round(x * 100) / 100; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function par(X) { return '(' + X.map(function (z) { return n(z); }).join('; ') + ')'; }
  var snap = function (k, p) { return [Math.round(p[0]), Math.round(p[1])]; };
  function nom(L, X, t, c, dx, dy) { L.texto(X, t, { dx: dx === undefined ? 14 : dx, dy: dy === undefined ? -14 : dy, c: c }); }
  function vec(L, A, B, c, w, dash) { L.flecha(A, B, { c: c, w: w || 2.8, dash: dash }); }
  function dot2(U, V) { return U[0] * V[0] + U[1] * V[1]; }
  var VS = [-6.5, 6.5, -4.2, 4.2];
  function sl(nm, et, mn, mx, va) { return { nombre: nm, etiqueta: et, min: mn, max: mx, valor: va, paso: 0.1, formato: function (x) { return G.fmt(x, 1); } }; }
  function val(P, k, d) { return P['_' + k] === undefined ? d : P['_' + k]; }
  var giro = { nombre: 'az', etiqueta: H.EN ? 'turn' : 'giro', min: -80, max: 80, valor: 30, formato: function (x) { return x + '°'; } };
  function esp(P) { return H.esp(val(P, 'az', 30), 20); }

  /* ---------- 12.1.3 · Producto interno en coordenadas ---------- */
  D['e12-1-3'] = {
    vista: VS, H: 380, puntos: { U: [5, 1], V: [2, 3] }, ajusta: snap,
    valido: function (P) { return (P.U[0] || P.U[1]) && (P.V[0] || P.V[1]); },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, nu = G.norm(U), nv = G.norm(V), th = G.angEn(U, O, V);
      if (k >= 1) { L.poli([O, U, V], { f: C.morado, fo: 0.1 }); vec(L, U, V, C.morado, 2.2); L.texto(G.mid(U, V), 'v − u', { dx: 22, dy: -6, c: C.morado, it: false }); }
      vec(L, O, U, C.teal); vec(L, O, V, C.ambar); L.angulo(U, O, V, { c: C.rojo, r: 28, txt: 'θ' });
      nom(L, U, 'u', C.teal, 14, 10); nom(L, V, 'v', C.ambar, -14, -8);
      var r = [['‖u‖‖v‖ cos θ', n(nu * nv * Math.cos(th * Math.PI / 180)), C.rojo]];
      if (k >= 1) r.push(['‖v − u‖²', n(Math.pow(G.dist(U, V), 2)), C.morado]);
      if (k >= 2) r.push(['u₁v₁ + u₂v₂', n(dot2(U, V))]);
      return H.lect(r);
    }
  };

  /* ---------- 12.1.4 · Propiedades del producto interno ---------- */
  D['e12-1-4'] = {
    vista: VS, H: 380, puntos: { U: [5, 0], V: [2, 2], W: [-1, 1] }, ajusta: snap,
    valido: function (P) { return P.U[0] || P.U[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, W = P.W, S = G.add(V, W), uu = dot2(U, U);
      function pr(X) { return G.mul(U, dot2(X, U) / uu); }
      L.recta(O, U, { c: C.teal, w: 1.2, dash: '5 4' });
      vec(L, O, U, C.teal);
      if (k >= 1) { vec(L, O, W, C.morado, 1.6, '4 3'); nom(L, W, 'w', C.morado, -12, -8); vec(L, O, V, C.ambar); vec(L, V, S, C.morado, 2.2); vec(L, O, S, T, 2.6); [V, S].forEach(function (X) { L.seg(X, pr(X), { c: C.gris, w: 1.2, dash: '3 4' }); }); L.seg([pr(V)[0], pr(V)[1]], pr(S), { c: C.morado, w: 4, op: 0.5 }); L.seg(O, pr(V), { c: C.ambar, w: 4, op: 0.5 }); }
      if (k >= 2) { var nv = G.norm(V), nu = Math.sqrt(uu); L.circ(O, nv, { c: C.ambar, w: 1, dash: '4 4' }); }
      nom(L, U, 'u', C.teal, 12, 14); if (k >= 1) { nom(L, V, 'v', C.ambar, -14, -8); nom(L, S, 'v + w', T, 14, -10); }
      this.ocultos = k >= 1 ? [] : ['V', 'W'];
      var r = [];
      if (k >= 1) r.push(['u·(v + w)', n(dot2(U, S))], ['u·v + u·w', n(dot2(U, V) + dot2(U, W))]);
      if (k >= 2) r.push(['|u·v|', n(Math.abs(dot2(U, V)))], ['‖u‖‖v‖', n(Math.sqrt(uu) * G.norm(V))]);
      if (k >= 3) r.push(['u·v = 0 ?', dot2(U, V) === 0 ? (H.EN ? 'yes: u ⊥ v' : 'sí: u ⊥ v') : 'no']);
      if (!r.length) r.push(['u·u = ‖u‖²', n(uu)]);
      return H.lect(r);
    }
  };

  /* ---------- 12.2.1 · Proyección ortogonal ---------- */
  D['e12-2-1'] = {
    vista: VS, H: 380, puntos: { U: [5, 1], V: [2, 3] }, ajusta: snap,
    valido: function (P) { return P.U[0] || P.U[1]; },
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, lam = dot2(V, U) / dot2(U, U), Pp = G.mul(U, lam), Q = G.sub(V, Pp);
      L.recta(O, U, { c: C.teal, w: 1.2, dash: '5 4' });
      if (k >= 1) { vec(L, O, Pp, C.rojo, 3.4); vec(L, Pp, V, C.morado, 2.4); if (G.norm(Q) > 1e-6 && Math.abs(lam) > 1e-6) L.recto(O, Pp, V, { r: 10 }); }
      vec(L, O, U, C.teal); vec(L, O, V, C.ambar);
      nom(L, U, 'u', C.teal, 12, 14); nom(L, V, 'v', C.ambar, -14, -8);
      if (k >= 1) { nom(L, Pp, 'p', C.rojo, 0, 18); L.texto(G.mid(Pp, V), 'q', { dx: 12, c: C.morado }); }
      var r = [['λ = (v·u)/(u·u)', k >= 1 ? n(lam, 3) : '?']];
      if (k >= 1) r.push(['p = λu', par(Pp), C.rojo], ['q·u', n(dot2(Q, U)), C.morado]);
      if (k >= 2) r.push(['‖v‖ cos θ', n(dot2(V, U) / G.norm(U), 3)]);
      return H.lect(r);
    }
  };

  /* ---------- helpers 3D ---------- */
  function cara(L, E, O, a, b, c, fo) { L.poli([O, E.add(O, a), E.add(E.add(O, a), b), E.add(O, b)].map(E.p), { f: c, fo: fo === undefined ? 0.15 : fo, c: c, w: 1 }); }
  function v3(L, E, A, B, c, w, dash) { vec(L, E.p(A), E.p(B), c, w, dash); }
  function t3(L, E, X, t, c, dx, dy) { L.texto(E.p(X), t, { dx: dx === undefined ? 12 : dx, dy: dy === undefined ? -10 : dy, c: c }); }
  var O3 = [0, 0, 0];

  /* ---------- 12.3.2 · Propiedades del producto vectorial ---------- */
  D['e12-3-2'] = {
    vista: [-4.2, 4.2, -2.6, 3.8], H: 390, puntos: {},
    deslizadores: [sl('th', 'θ (u, v)', 0, 180, 70), sl('l', 'λ', -1.5, 1.5, 1), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), th = val(P, 'th', 70) * Math.PI / 180, lam = val(P, 'l', 1);
      var u = [3, 0, 0], v = [2.4 * Math.cos(th), 2.4 * Math.sin(th), 0];
      if (k >= 2) u = E.mul(u, lam);
      var c = E.mul(E.cruz(u, v), 0.3), c2 = E.mul(c, -1);
      E.ejes(L, 3.4);
      cara(L, E, O3, u, v, C.ambar, 0.2);
      v3(L, E, O3, u, C.teal); v3(L, E, O3, v, C.ambar);
      v3(L, E, O3, c, C.rojo, 3.2);
      if (k >= 1) v3(L, E, O3, c2, C.morado, 2.6, '6 4');
      t3(L, E, u, k >= 2 ? 'λu' : 'u', C.teal, 10, 14); t3(L, E, v, 'v', C.ambar); t3(L, E, c, 'u × v', C.rojo);
      if (k >= 1) t3(L, E, c2, 'v × u', C.morado, 12, 14);
      var A = E.norm(E.cruz(u, v));
      var r = [['‖u × v‖', n(A), C.rojo], [H.EN ? 'area' : 'área', n(E.norm(u) * E.norm(v) * Math.sin(th))]];
      if (k >= 3) r.push([H.EN ? 'collinear?' : '¿colineales?', A < 0.01 ? (H.EN ? 'yes: u × v = 0' : 'sí: u × v = 0') : 'no']);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'Products are drawn at 0.3 of their length.' : 'Los productos se dibujan a 0,3 de su longitud.') + '</span>';
    }
  };

  /* ---------- 12.3.3 · Producto vectorial en coordenadas ---------- */
  D['e12-3-3'] = {
    vista: [-4.2, 4.2, -2.6, 3.8], H: 390, puntos: {},
    deslizadores: [sl('u2', 'u₂', -2, 2, 0.4), sl('v1', 'v₁', -2, 2, 0.6), sl('v3', 'v₃', -2, 2, 0.8), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), u = [2.8, val(P, 'u2', 0.4), 0.3], v = [val(P, 'v1', 0.6), 2.4, val(P, 'v3', 0.8)], c = E.cruz(u, v), cs = E.mul(c, 0.3);
      E.ejes(L, 3.4);
      if (k >= 1) { v3(L, E, O3, [1, 0, 0], C.gris, 2); v3(L, E, O3, [0, 1, 0], C.gris, 2); v3(L, E, O3, [0, 0, 1], C.gris, 2); t3(L, E, [1, 0, 0], 'i', T, 2, 16); t3(L, E, [0, 1, 0], 'j', T, -6, 14); t3(L, E, [0, 0, 1], 'k', T, -12, 0); }
      cara(L, E, O3, u, v, C.ambar, 0.18);
      v3(L, E, O3, u, C.teal); v3(L, E, O3, v, C.ambar);
      if (k >= 3) v3(L, E, O3, cs, C.rojo, 3.2);
      t3(L, E, u, 'u', C.teal, 10, 14); t3(L, E, v, 'v', C.ambar); if (k >= 3) t3(L, E, cs, 'u × v', C.rojo);
      var r = [['u', par(u), C.teal], ['v', par(v), C.ambar]];
      if (k >= 3) r.push(['u × v', par(c), C.rojo], ['(u × v)·u', n(E.dot(c, u))], ['(u × v)·v', n(E.dot(c, v))]);
      return H.lect(r);
    }
  };

  /* ---------- 12.4.2 · Producto mixto ---------- */
  D['e12-4-2'] = {
    vista: [-3.6, 4.6, -1.8, 4.0], H: 400, puntos: {},
    deslizadores: [sl('h', H.EN ? 'height of u' : 'altura de u', -1.8, 2.2, 1.6), sl('s', H.EN ? 'slant of u' : 'inclinación de u', -1.5, 1.5, 0.6), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), v = [2.4, 0, 0], w = [0.6, 2.0, 0], u = [val(P, 's', 0.6), 0.5, val(P, 'h', 1.6)];
      var nn = E.cruz(v, w), mx = E.dot(u, nn), A = E.norm(nn), h = mx / A;
      E.ejes(L, 3.2);
      cara(L, E, O3, v, w, C.ambar, 0.25);
      if (k >= 2) { cara(L, E, u, v, w, C.ambar, 0.08); cara(L, E, O3, v, u, C.teal, 0.08); cara(L, E, w, v, u, C.teal, 0.05); cara(L, E, O3, w, u, C.morado, 0.06); }
      if (k >= 1) { var nh = E.mul(nn, 1 / A); v3(L, E, O3, E.mul(nh, 1.4), C.rojo, 2.6); t3(L, E, E.mul(nh, 1.4), 'v × w', C.rojo, -26, -8); L.seg(E.p(u), E.p([u[0], u[1], 0]), { c: C.gris, w: 1.4, dash: '4 4' }); L.seg(E.p([0, 0, 0]), E.p([0, 0, h]), { c: C.rojo, w: 5, op: 0.35 }); }
      v3(L, E, O3, v, C.teal); v3(L, E, O3, w, C.morado); v3(L, E, O3, u, T, 3.2);
      t3(L, E, v, 'v', C.teal, 10, 14); t3(L, E, w, 'w', C.morado); t3(L, E, u, 'u', T);
      var r = [['u·(v × w)', '<b>' + n(mx) + '</b>']];
      if (k >= 1) r.push([H.EN ? 'base' : 'base', n(A)], ['h', n(Math.abs(h))]);
      if (k >= 2) r.push([H.EN ? 'volume' : 'volumen', n(A * Math.abs(h))]);
      if (k >= 3) r.push(['v·(w × u)', n(E.dot(v, E.cruz(w, u)))], [H.EN ? 'right-handed?' : '¿terna derecha?', mx > 0.005 ? (H.EN ? 'yes' : 'sí') : (mx < -0.005 ? 'no' : '—')]);
      return H.lect(r);
    }
  };

  /* ---------- 12.4.4 · Triple producto vectorial ---------- */
  D['e12-4-4'] = {
    vista: [-4.2, 4.2, -2.6, 3.8], H: 390, puntos: {},
    deslizadores: [sl('a', 'u₁', -2, 2, 0.4), sl('b', 'u₃', -2, 2, 1.4), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), v = [2.8, 0, 0], w = [0.8, 2.4, 0], u = [val(P, 'a', 0.4), 1.2, val(P, 'b', 1.4)];
      var vw = E.cruz(v, w), lhs = E.cruz(u, vw), rhs = E.sub(E.mul(v, E.dot(u, w)), E.mul(w, E.dot(u, v))), s = 0.16;
      E.ejes(L, 3.4);
      cara(L, E, O3, v, w, C.ambar, 0.18);
      v3(L, E, O3, v, C.teal); v3(L, E, O3, w, C.morado); v3(L, E, O3, u, T, 2.6);
      if (k >= 1) v3(L, E, O3, E.mul(vw, s), C.gris, 2.2, '6 4');
      if (k >= 1) v3(L, E, O3, E.mul(lhs, s), C.rojo, 3.4);
      if (k >= 2) { var a1 = E.mul(v, E.dot(u, w) * s); v3(L, E, O3, a1, C.teal, 1.8, '4 3'); v3(L, E, a1, E.mul(rhs, s), C.morado, 1.8, '4 3'); }
      t3(L, E, v, 'v', C.teal, 10, 14); t3(L, E, w, 'w', C.morado); t3(L, E, u, 'u', T); if (k >= 1) t3(L, E, E.mul(lhs, s), 'u × (v × w)', C.rojo, 10, 14);
      var r = [];
      if (k >= 1) r.push(['u × (v × w)', par(lhs), C.rojo]);
      if (k >= 2) r.push(['(u·w)v − (u·v)w', par(rhs)]);
      if (!r.length) r.push(['u', par(u)]);
      return H.lect(r) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'u × (v × w) lies in the plane of v and w.' : 'u × (v × w) está en el plano de v y w.') + '</span>' : '');
    }
  };

  /* ---------- 12.5.1 · Ecuación vectorial del plano ---------- */
  D['e12-5-1'] = {
    vista: [-3.6, 4.8, -1.8, 4.2], H: 400, puntos: {},
    deslizadores: [sl('s', 's', -1, 1.6, 0.8), sl('t', 't', -1, 1.6, 0.6), sl('z', H.EN ? 'P off the plane' : 'P fuera del plano', -1, 1, 0), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), P0 = [0.4, 0.3, 0.8], u = [1.8, 0.2, 0.2], v = [0.2, 1.6, 0.5], nn = E.cruz(u, v), nh = E.mul(nn, 1 / E.norm(nn));
      var s = val(P, 's', 0.8), t = val(P, 't', 0.6), z = val(P, 'z', 0), X = E.add(E.add(E.add(P0, E.mul(u, s)), E.mul(v, t)), E.mul(nh, z));
      E.ejes(L, 3);
      L.poli([E.add(E.add(P0, E.mul(u, -1)), E.mul(v, -1)), E.add(E.add(P0, E.mul(u, 1.8)), E.mul(v, -1)), E.add(E.add(P0, E.mul(u, 1.8)), E.mul(v, 1.8)), E.add(E.add(P0, E.mul(u, -1)), E.mul(v, 1.8))].map(E.p), { f: C.teal, fo: 0.12, c: C.teal, w: 1 });
      v3(L, E, P0, E.add(P0, u), C.teal); v3(L, E, P0, E.add(P0, v), C.ambar);
      if (k >= 1) { var A1 = E.add(P0, E.mul(u, s)); v3(L, E, P0, A1, C.teal, 1.8, '4 3'); v3(L, E, A1, E.add(A1, E.mul(v, t)), C.ambar, 1.8, '4 3'); }
      v3(L, E, P0, X, T, 2.4);
      if (k >= 2) { v3(L, E, P0, E.add(P0, E.mul(nh, 1.4)), C.rojo, 3); t3(L, E, E.add(P0, E.mul(nh, 1.4)), 'n = u × v', C.rojo, -30, -8); }
      L.punto(E.p(P0)); t3(L, E, P0, 'P₀', T, -16, 14); L.punto(E.p(X), { c: Math.abs(z) < 0.05 ? C.rojo : T, r: 5 }); t3(L, E, X, 'P', T);
      t3(L, E, E.add(P0, u), 'u', C.teal, 8, 14); t3(L, E, E.add(P0, v), 'v', C.ambar);
      var r = [['P₀P', par(E.sub(X, P0))]];
      if (k >= 2) r.push(['n·P₀P', '<b>' + n(E.dot(nn, E.sub(X, P0))) + '</b>', C.rojo]);
      return H.lect(r) + '<span class="nota">' + (H.EN ? 'Move P off the plane: n·P₀P stops being 0.' : 'Saque P del plano: n·P₀P deja de ser 0.') + '</span>';
    }
  };

  /* ---------- 12.5.2 · Distancias con vectores ---------- */
  D['e12-5-2'] = {
    vista: [-3.6, 4.8, -1.8, 4.2], H: 400, puntos: {},
    deslizadores: [sl('h', H.EN ? 'height of P' : 'altura de P', 0.2, 2.6, 1.6), sl('t', H.EN ? 'P along the line' : 'P a lo largo', -1, 2, 0.8), giro],
    dibuja: function (L, P, G, k) {
      var E = esp(P), P0 = [-0.4, 0.2, 0.2], u = [1.6, 0.6, 0], X = [-0.4 + val(P, 't', 0.8) * 1.4, 1.6, val(P, 'h', 1.6)];
      var w = E.sub(X, P0), cr = E.cruz(w, u), d = E.norm(cr) / E.norm(u), Hh = E.add(P0, E.mul(u, E.dot(w, u) / E.dot(u, u)));
      E.ejes(L, 3);
      L.seg(E.p(E.add(P0, E.mul(u, -1.2))), E.p(E.add(P0, E.mul(u, 2.6))), { c: T, w: 2 });
      if (k >= 1) cara(L, E, P0, u, w, C.ambar, 0.18);
      v3(L, E, P0, E.add(P0, u), C.teal); v3(L, E, P0, X, C.morado, 2.4);
      if (k >= 2) { L.seg(E.p(X), E.p(Hh), { c: C.rojo, w: 3 }); L.punto(E.p(Hh), { c: C.rojo }); t3(L, E, Hh, 'H', C.rojo, 4, 18); }
      L.punto(E.p(P0)); t3(L, E, P0, 'P₀', T, -16, 14); L.punto(E.p(X), { r: 5 }); t3(L, E, X, 'P', T); t3(L, E, E.add(P0, u), 'u', C.teal, 8, 16);
      var r = [];
      if (k >= 1) r.push(['‖P₀P × u‖', n(E.norm(cr)), C.ambar], ['‖u‖', n(E.norm(u))]);
      r.push(['‖P₀P × u‖ / ‖u‖', n(d), C.rojo]);
      if (k >= 2) r.push(['PH', n(E.norm(E.sub(X, Hh))), C.rojo]);
      return H.lect(r);
    }
  };
})();

/* Demostraciones interactivas · Apéndices A–D */
(function () {
  'use strict';
  if (!window.GBdemos) return;
  var D = window.GBdemos.D, H = window.GBdemos.H, C = H.C, G = window.GBgeo.G;
  var T = '#1d2420', PI = Math.PI;
  function n(x, d) { var r = Math.round(x * 1000) / 1000; return G.fmt(Math.abs(r) < 1e-9 ? 0 : r, d === undefined ? 2 : d); }
  function par(X) { return '(' + n(X[0]) + '; ' + n(X[1]) + ')'; }
  var snap = function (k, p) { return [Math.round(p[0]), Math.round(p[1])]; };
  var snap2 = function (k, p) { return [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2]; };
  function nom(L, X, t, c, dx, dy) { L.texto(X, t, { dx: dx === undefined ? 14 : dx, dy: dy === undefined ? -14 : dy, c: c }); }
  function vec(L, A, B, c, w, dash) { L.flecha(A, B, { c: c, w: w || 2.8, dash: dash }); }
  function det(U, V) { return U[0] * V[1] - U[1] * V[0]; }
  function rot(P, t) { return [P[0] * Math.cos(t) - P[1] * Math.sin(t), P[0] * Math.sin(t) + P[1] * Math.cos(t)]; }
  function sl(nm, et, mn, mx, va, pa, dec) { return { nombre: nm, etiqueta: et, min: mn, max: mx, valor: va, paso: pa || 0.1, formato: function (x) { return G.fmt(x, dec === undefined ? (pa && pa >= 1 ? 0 : 1) : dec); } }; }
  function val(P, k, d) { return P['_' + k] === undefined ? d : P['_' + k]; }
  function angS(nm, et, va, mn, mx) { return { nombre: nm, etiqueta: et, min: mn === undefined ? -180 : mn, max: mx === undefined ? 180 : mx, valor: va, formato: function (x) { return x + '°'; } }; }
  var VS = [-6.5, 6.5, -4.2, 4.2], VQ = [-1.5, 9.5, -1.2, 6.2];
  function paral(L, O, U, V, c, fo) { L.poli([O, G.add(O, U), G.add(G.add(O, U), V), G.add(O, V)], { f: c, fo: fo === undefined ? 0.2 : fo, c: c, w: 1.4 }); }
  function tri(L, ps, c, fo, w) { L.poli(ps, { f: c, fo: fo === undefined ? 0.2 : fo, c: c, w: w || 2 }); }

  /* ======== Apéndice A ======== */
  D['eA-2-3'] = {
    vista: VS, H: 380, puntos: { U: [2, 1], V: [1, 2] }, ajusta: snap,
    deslizadores: [sl('l', 'λ', -2, 2, 1.5, 0.5)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, lam = val(P, 'l', 1.5), A = U, B = V, x = [['det(u, v)', n(det(U, V)), C.teal]];
      paral(L, O, U, V, C.teal, 0.15);
      if (k === 1) { paral(L, O, V, U, C.rojo, 0.08); x.push(['det(v, u)', n(det(V, U)), C.rojo]); }
      if (k === 2) { A = G.mul(U, lam); paral(L, O, A, V, C.ambar, 0.2); x.push(['det(λu, v)', n(det(A, V)), C.ambar], ['λ det(u, v)', n(lam * det(U, V))]); }
      if (k === 3) { paral(L, O, U, U, C.morado, 0.3); x.push(['det(u, u)', '0', C.morado]); }
      if (k >= 4) { B = G.add(V, G.mul(U, lam)); paral(L, O, U, B, C.ambar, 0.2); L.seg(V, B, { c: C.gris, w: 1.2, dash: '4 4' }); L.seg(G.add(U, V), G.add(U, B), { c: C.gris, w: 1.2, dash: '4 4' }); x.push(['det(u, v + λu)', n(det(U, B)), C.ambar]); vec(L, O, B, C.ambar, 2.2); }
      vec(L, O, U, C.teal); vec(L, O, V, C.morado);
      nom(L, U, 'u', C.teal, 12, 14); nom(L, V, 'v', C.morado, -14, -8);
      return H.lect(x);
    }
  };

  D['eA-3-1'] = {
    vista: VS, H: 380, puntos: {},
    deslizadores: [sl('a', 'a', -3, 3, 1, 1), sl('b', 'b', -3, 3, 2, 1), sl('c', 'c', -3, 3, 2, 1), sl('d', 'd', -3, 3, -1, 1), sl('e', 'e', -6, 6, 4, 1), sl('f', 'f', -6, 6, 3, 1)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var a = val(P, 'a', 1), b = val(P, 'b', 2), c = val(P, 'c', 2), d = val(P, 'd', -1), e = val(P, 'e', 4), f = val(P, 'f', 3), Dl = a * d - b * c;
      function linea(p, q, r, col) { if (Math.abs(q) > 1e-9) L.recta([0, r / q], [1, (r - p) / q], { c: col, w: 2.4 }); else if (Math.abs(p) > 1e-9) L.recta([r / p, 0], [r / p, 1], { c: col, w: 2.4 }); }
      linea(a, b, e, C.teal); linea(c, d, f, C.ambar);
      var x = [['Δ = ad − bc', '<b>' + n(Dl, 0) + '</b>']];
      if (Dl !== 0) { var X = [(e * d - b * f) / Dl, (a * f - e * c) / Dl]; L.punto(X, { c: C.rojo, r: 6 }); nom(L, X, '(x, y)', C.rojo); if (k >= 1) x.push(['Δx = ed − bf', n(e * d - b * f, 0)], ['Δy = af − ec', n(a * f - e * c, 0)]); x.push(['(x, y)', par(X), C.rojo]); }
      else x.push([H.EN ? 'solutions' : 'soluciones', H.EN ? 'none or infinitely many' : 'ninguna o infinitas']);
      return H.lect(x) + '<span class="nota">' + (H.EN ? 'ax + by = e (teal), cx + dy = f (amber)' : 'ax + by = e (verde), cx + dy = f (ámbar)') + '</span>';
    }
  };

  function matSl(va) { return [sl('a', 'a', -3, 3, va[0], 0.5), sl('b', 'b', -3, 3, va[1], 0.5), sl('c', 'c', -3, 3, va[2], 0.5), sl('d', 'd', -3, 3, va[3], 0.5)]; }
  function mat(P, va) { return [val(P, 'a', va[0]), val(P, 'b', va[1]), val(P, 'c', va[2]), val(P, 'd', va[3])]; }
  function apl(M, X) { return [M[0] * X[0] + M[1] * X[1], M[2] * X[0] + M[3] * X[1]]; }
  D['eA-3-3'] = {
    vista: VS, H: 380, puntos: { X: [1, 2] }, ajusta: snap2,
    deslizadores: matSl([2, 1, 0.5, 1.5]),
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var M = mat(P, [2, 1, 0.5, 1.5]), Dl = M[0] * M[3] - M[1] * M[2], X = P.X, Y = apl(M, X);
      paral(L, [0, 0], [M[0], M[2]], [M[1], M[3]], C.teal, 0.15);
      vec(L, [0, 0], X, T, 2.4); vec(L, [0, 0], Y, C.teal, 2.8); nom(L, X, 'x', T, -12); nom(L, Y, 'Ax', C.teal);
      var x = [['Δ', n(Dl), C.teal]];
      if (k >= 1 && Math.abs(Dl) > 1e-9) { var Mi = [M[3] / Dl, -M[1] / Dl, -M[2] / Dl, M[0] / Dl], Z = apl(Mi, Y); L.flecha(Y, Z, { c: C.rojo, w: 1.6, dash: '5 4' }); x.push(['A⁻¹(Ax)', par(Z), C.rojo]); }
      if (Math.abs(Dl) < 1e-9) x.push([H.EN ? 'inverse' : 'inversa', H.EN ? 'none: the square collapses' : 'no hay: el cuadrado se aplasta']);
      return H.lect(x);
    }
  };

  D['eA-4-1'] = {
    vista: VS, H: 380, puntos: { U: [4, 1], V: [1, 3] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], U = P.U, V = P.V, d = det(U, V);
      paral(L, O, U, V, d >= 0 ? C.teal : C.rojo, 0.2);
      if (k >= 1) L.angulo(U, O, V, { c: d >= 0 ? C.teal : C.rojo, r: 26 });
      vec(L, O, U, C.teal); vec(L, O, V, C.ambar); nom(L, U, 'u', C.teal, 12, 14); nom(L, V, 'v', C.ambar, -14, -8);
      return H.lect([['u₁v₂ − u₂v₁', '<b>' + n(d, 0) + '</b>'], [H.EN ? 'area' : 'área', n(Math.abs(d), 0)], [H.EN ? 'turn u → v' : 'giro u → v', d > 0 ? (H.EN ? 'counterclockwise' : 'antihorario') : (d < 0 ? (H.EN ? 'clockwise' : 'horario') : '—')]]);
    }
  };

  function linealDef(va) {
    return {
      vista: VS, H: 380, puntos: {}, deslizadores: matSl(va),
      dibuja: function (L, P, G, k) {
        L.ejes({ num: true });
        var M = mat(P, va), Dl = M[0] * M[3] - M[1] * M[2], c1 = [M[0], M[2]], c2 = [M[1], M[3]];
        paral(L, [0, 0], [1, 0], [0, 1], C.gris, 0.15);
        if (k >= 1) { paral(L, [0, 0], c1, c2, Dl >= 0 ? C.teal : C.rojo, 0.22); vec(L, [0, 0], c1, C.teal); vec(L, [0, 0], c2, C.ambar); nom(L, c1, 'Ai', C.teal, 14, 12); nom(L, c2, 'Aj', C.ambar, -16, -8); }
        var tri0 = [[-4, 0.5], [-2.5, 0.5], [-3.2, 2]]; tri(L, tri0, C.gris, 0.12, 1.4);
        if (k >= 2) tri(L, tri0.map(function (p) { return apl(M, p); }), C.morado, 0.18, 1.8);
        var x = [['det A', '<b>' + n(Dl) + '</b>']];
        if (k >= 2) { var a0 = Math.abs(det(G.sub(tri0[1], tri0[0]), G.sub(tri0[2], tri0[0]))) / 2, t1 = tri0.map(function (p) { return apl(M, p); }), a1 = Math.abs(det(G.sub(t1[1], t1[0]), G.sub(t1[2], t1[0]))) / 2; x.push([H.EN ? 'triangle areas' : 'áreas del triángulo', n(a0) + ' → ' + n(a1), C.morado]); }
        if (k >= 3) x.push([H.EN ? 'orientation' : 'orientación', Dl > 0 ? (H.EN ? 'kept' : 'se conserva') : (Dl < 0 ? (H.EN ? 'reversed' : 'se invierte') : '—')]);
        return H.lect(x);
      }
    };
  }
  D['eA-4-2'] = linealDef([1.5, 0.5, 0.5, 1]);
  D['eC-3-1'] = linealDef([1, 1, 0, 1.5]);

  /* ======== Apéndice B ======== */
  D['eB-1-1'] = {
    vista: VQ, H: 360, puntos: { O2: [3, 2], P: [7, 5] }, ajusta: snap,
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O2 = P.O2, p = P.P;
      L.flecha(G.add(O2, [-1.2, 0]), G.add(O2, [5, 0]), { c: C.teal, w: 1.6 }); L.flecha(G.add(O2, [0, -1]), G.add(O2, [0, 3.6]), { c: C.teal, w: 1.6 });
      L.texto(G.add(O2, [5, 0]), "x′", { dx: -8, dy: -12, c: C.teal }); L.texto(G.add(O2, [0, 3.6]), "y′", { dx: 12, c: C.teal });
      if (k >= 1) { vec(L, [0, 0], O2, C.ambar, 2.4); vec(L, O2, p, C.teal, 2.4); vec(L, [0, 0], p, T, 2.8); }
      nom(L, O2, "O′", C.teal, -16, 14); nom(L, p, 'P', T);
      return H.lect([['(x, y)', par(p)], ['(h, k)', par(O2), C.ambar], ["(x′, y′)", par(G.sub(p, O2)), C.teal]]);
    }
  };

  D['eB-2-1'] = {
    vista: VS, H: 380, puntos: { P: [4, 1] }, ajusta: snap2,
    deslizadores: [angS('t', 'θ', 60)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], p = P.P, t = val(P, 't', 60) * PI / 180, r = G.norm(p), ph = Math.atan2(p[1], p[0]), q = rot(p, t);
      L.circ(O, r, { c: C.gris, w: 1, dash: '4 4' });
      vec(L, O, p, T, 2.4); vec(L, O, q, C.rojo, 2.6);
      if (k >= 1) { L.angulo([1, 0], O, p, { c: C.teal, r: 26, txt: 'φ' }); }
      L.angulo(p, O, q, { c: C.rojo, r: 40, txt: 'θ' });
      nom(L, p, 'P', T); nom(L, q, "P′", C.rojo);
      var x = [["P′", par(q), C.rojo]];
      if (k >= 1) x.push(['r', n(r)], ['φ', H.v(ph * 180 / PI, 1) + '°', C.teal]);
      if (k >= 2) x.push(['x cos θ − y sen θ', n(p[0] * Math.cos(t) - p[1] * Math.sin(t))], ['x sen θ + y cos θ', n(p[0] * Math.sin(t) + p[1] * Math.cos(t))]);
      return H.lect(x);
    }
  };

  D['eB-2-2'] = {
    vista: VS, H: 380, puntos: { P: [4, 1], Q: [2, 3] }, ajusta: snap2,
    deslizadores: [angS('a', 'α', 40), angS('b', 'β', 70)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var O = [0, 0], a = val(P, 'a', 40) * PI / 180, b = val(P, 'b', 70) * PI / 180, p = P.P, q = P.Q;
      vec(L, O, p, T, 2.2); nom(L, p, 'P', T);
      var p1 = rot(p, b), p2 = rot(p1, a);
      this.ocultos = k >= 3 ? [] : ['Q'];
      if (k >= 1) { vec(L, O, p1, C.ambar, 2, '5 4'); vec(L, O, p2, C.rojo, 2.6); nom(L, p2, 'P′', C.rojo); }
      if (k >= 2) { vec(L, O, rot(p, -a - b), C.morado, 1.6, '4 3'); }
      if (k >= 3) { tri(L, [O, p, q], C.teal, 0.15); tri(L, [O, rot(p, a + b), rot(q, a + b)], C.rojo, 0.12); nom(L, q, 'Q', T); }
      var x = [];
      if (k >= 1) x.push(['R_{α+β} P', par(rot(p, a + b)), C.rojo]);
      if (k >= 2) x.push(['det R', '1']);
      if (k >= 3) { var u2 = rot(p, a + b), v2 = rot(q, a + b); x.push(['P·Q', n(G.dot(p, q))], ["P′·Q′", n(G.dot(u2, v2))]); }
      if (!x.length) x.push(['P', par(p)]);
      return H.lect(x);
    }
  };

  D['eB-2-3'] = {
    vista: VS, H: 380, puntos: { C: [-2, 1], P: [2, 2] }, ajusta: snap2,
    deslizadores: [angS('t', 'θ', 90)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var Cc = P.C, p = P.P, t = val(P, 't', 90) * PI / 180, w = G.sub(p, Cc), rw = rot(w, t), q = G.add(Cc, rw);
      L.circ(Cc, G.norm(w), { c: C.gris, w: 1, dash: '4 4' });
      if (k >= 1) { vec(L, [0, 0], w, C.teal, 2, '5 4'); nom(L, w, 'P − C', C.teal); }
      if (k >= 2) { vec(L, [0, 0], rw, C.ambar, 2, '5 4'); nom(L, rw, 'R(P − C)', C.ambar); }
      vec(L, Cc, p, T, 2.2); vec(L, Cc, q, C.rojo, 2.6); L.angulo(p, Cc, q, { c: C.rojo, r: 30, txt: 'θ' });
      nom(L, Cc, 'C', T, -14, 14); nom(L, p, 'P', T); nom(L, q, "P′", C.rojo);
      return H.lect([["P′ = C + R(P − C)", par(q), C.rojo]]);
    }
  };

  D['eB-3-1'] = {
    vista: VS, H: 380, puntos: { P: [3, 2] }, ajusta: snap2,
    deslizadores: [angS('t', 'θ', 30, -90, 90)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var t = val(P, 't', 30) * PI / 180, e1 = [Math.cos(t), Math.sin(t)], e2 = [-Math.sin(t), Math.cos(t)], p = P.P, x1 = G.dot(p, e1), y1 = G.dot(p, e2);
      L.recta([0, 0], e1, { c: C.teal, w: 1.6, dash: '6 4' }); L.recta([0, 0], e2, { c: C.teal, w: 1.6, dash: '6 4' });
      L.texto(G.mul(e1, 5.6), "x′", { c: C.teal }); L.texto(G.mul(e2, 3.9), "y′", { dx: 14, c: C.teal });
      if (k >= 1) { vec(L, [0, 0], e1, C.teal, 3); vec(L, [0, 0], e2, C.ambar, 3); nom(L, e1, 'e₁', C.teal, 10, 16); nom(L, e2, 'e₂', C.ambar, -16, -4); }
      if (k >= 2) { var A = G.mul(e1, x1); L.seg(p, A, { c: C.gris, w: 1.2, dash: '4 4' }); L.seg([0, 0], A, { c: C.teal, w: 4, op: 0.5 }); var B = G.mul(e2, y1); L.seg(p, B, { c: C.gris, w: 1.2, dash: '4 4' }); L.seg([0, 0], B, { c: C.ambar, w: 4, op: 0.5 }); }
      L.punto(p, { r: 5 }); nom(L, p, 'P', T);
      var x = [['(x, y)', par(p)]];
      if (k >= 2) x.push(["x′ = OP·e₁", n(x1), C.teal], ["y′ = OP·e₂", n(y1), C.ambar]);
      return H.lect(x);
    }
  };

  /* ======== Apéndice C ======== */
  D['eC-1-2'] = {
    vista: VS, H: 380, puntos: { A: [-5, -2], B: [-2, -2], C: [-4, 1] }, ajusta: snap2,
    deslizadores: [angS('t', H.EN ? 'turn' : 'giro', 180), sl('h', H.EN ? 'shift' : 'traslado', -3, 5, 1)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var t = val(P, 't', 180) * PI / 180, h = val(P, 'h', 1), Tf = function (X) { return G.add(rot(X, t), [h, 0]); };
      var A = P.A, B = P.B, Cc = P.C, A2 = Tf(A), B2 = Tf(B), C2 = Tf(Cc);
      tri(L, [A, B, Cc], C.teal, 0.18); tri(L, [A2, B2, C2], C.ambar, 0.18);
      if (k >= 1) { var M = G.mid(A, B); L.punto(M, { c: C.rojo }); L.punto(Tf(M), { c: C.rojo }); }
      if (k >= 2) { L.angulo(B, A, Cc, { c: C.teal, r: 22 }); L.angulo(B2, A2, C2, { c: C.ambar, r: 22 }); }
      [[A, 'A'], [B, 'B'], [Cc, 'C']].forEach(function (z) { nom(L, z[0], z[1], C.teal, -12, -10); }); [[A2, "A′"], [B2, "B′"], [C2, "C′"]].forEach(function (z) { nom(L, z[0], z[1], C.ambar); });
      var x = [['AB, BC, CA', n(G.dist(A, B)) + ', ' + n(G.dist(B, Cc)) + ', ' + n(G.dist(Cc, A))], ["A′B′, B′C′, C′A′", n(G.dist(A2, B2)) + ', ' + n(G.dist(B2, C2)) + ', ' + n(G.dist(C2, A2)), C.ambar]];
      if (k >= 2) x.push(['∠A = ∠A′', H.v(G.angEn(B, A, Cc), 1) + '°']);
      return H.lect(x);
    }
  };

  D['eC-1-4'] = {
    vista: VS, H: 380, puntos: { P: [3, 1] }, ajusta: snap2,
    deslizadores: [angS('f', 'φ', 30, 0, 180)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var f = val(P, 'f', 30) * PI / 180, d = [Math.cos(f), Math.sin(f)], p = P.P, Hh = G.mul(d, G.dot(p, d)), q = G.sub(G.mul(Hh, 2), p);
      L.recta([0, 0], d, { c: C.teal, w: 2.2 }); L.texto(G.mul(d, 4.4), 'ℓ', { dx: 12, c: C.teal });
      L.seg(p, q, { c: C.gris, w: 1.4, dash: '5 4' }); L.recto(p, Hh, [0, 0], { r: 9 }); L.punto(Hh, { c: C.teal });
      if (k >= 1) { H.tic(L, p, Hh, 1, C.rojo); H.tic(L, Hh, q, 1, C.rojo); }
      L.punto(p, { r: 5 }); L.punto(q, { c: C.rojo, r: 5.5 }); nom(L, p, 'P', T); nom(L, q, "P′", C.rojo);
      var c2 = Math.cos(2 * f), s2 = Math.sin(2 * f);
      var x = [["P′", par(q), C.rojo]];
      if (k >= 2) x.push(['(x cos 2φ + y sen 2φ; x sen 2φ − y cos 2φ)', par([p[0] * c2 + p[1] * s2, p[0] * s2 - p[1] * c2])]);
      return H.lect(x);
    }
  };

  D['eC-1-5'] = {
    vista: VS, H: 380, puntos: { A: [-3, 1], B: [-2, 1], C: [-3, 2.5] }, ajusta: snap2,
    deslizadores: [angS('a', 'α', 40, 0, 90), sl('d', H.EN ? 'parallel lines (1) / meeting (0)' : 'paralelas (1) / secantes (0)', 0, 1, 0, 1)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var a = val(P, 'a', 40) * PI / 180, paralelas = val(P, 'd', 0) >= 0.5, F = [P.A, P.B, P.C];
      var refl = function (X, Q0, d) { var w = G.sub(X, Q0), h = G.mul(d, G.dot(w, d)); return G.add(Q0, G.sub(G.mul(h, 2), w)); };
      var l0 = [0, 0], ld = [0, 1], m0 = paralelas ? [1.5, 0] : [0, 0], md = paralelas ? [0, 1] : [Math.cos(PI / 2 + a), Math.sin(PI / 2 + a)];
      L.recta(l0, G.add(l0, ld), { c: C.teal, w: 2.2 }); L.recta(m0, G.add(m0, md), { c: C.ambar, w: 2.2 });
      var F1 = F.map(function (X) { return refl(X, l0, ld); }), F2 = F1.map(function (X) { return refl(X, m0, md); });
      tri(L, F, C.gris, 0.25);
      if (k >= 1) tri(L, F1, C.teal, 0.15, 1.4);
      tri(L, F2, C.rojo, 0.25);
      if (!paralelas) { L.angulo(G.add(l0, ld), [0, 0], G.add(m0, md), { c: C.ambar, r: 30, txt: 'α' }); if (k >= 2) L.angulo(F[0], [0, 0], F2[0], { c: C.rojo, r: 52 }); }
      else if (k >= 2) vec(L, F[0], F2[0], C.rojo, 2);
      var x = [];
      if (!paralelas) x.push([H.EN ? 'rotation' : 'rotación', H.v(2 * a * 180 / PI, 1) + '° = 2α', C.rojo]);
      else x.push([H.EN ? 'translation' : 'traslación', par(G.sub(F2[0], F[0])) + ' = 2 · ' + par(G.sub(m0, l0)), C.rojo]);
      return H.lect(x);
    }
  };

  D['eC-2-2'] = {
    vista: VS, H: 380, puntos: { C: [-4, -2], A: [-2, -1], B: [0, -1.5], D: [-1, 1] }, ajusta: snap2,
    deslizadores: [sl('k', 'k', -1.5, 2.5, 1.8)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var Cc = P.C, kk = val(P, 'k', 1.8), Hm = function (X) { return G.add(Cc, G.mul(G.sub(X, Cc), kk)); };
      var F = [P.A, P.B, P.D], F2 = F.map(Hm);
      F.forEach(function (X, i) { L.seg(Cc, F2[i], { c: C.gris, w: 1, dash: '3 4' }); });
      tri(L, F, C.teal, 0.2); tri(L, F2, C.ambar, 0.2);
      if (k >= 1) { vec(L, F[0], F[1], C.teal, 2.4); vec(L, F2[0], F2[1], C.ambar, 2.4); }
      if (k >= 3) { L.angulo(F[1], F[0], F[2], { c: C.teal, r: 20 }); L.angulo(F2[1], F2[0], F2[2], { c: C.ambar, r: 20 }); }
      L.punto(Cc, { r: 5 }); nom(L, Cc, 'C', T, -14, 14);
      var x = [['k', n(kk)]];
      if (k >= 1) x.push(["A′B′ / AB", n(G.dist(F2[0], F2[1]) / G.dist(F[0], F[1])), C.ambar]);
      if (k >= 2) x.push([H.EN ? 'parallel?' : '¿paralelos?', Math.abs(det(G.sub(F[1], F[0]), G.sub(F2[1], F2[0]))) < 1e-9 ? (H.EN ? 'yes' : 'sí') : 'no']);
      return H.lect(x);
    }
  };

  D['eC-2-4'] = {
    vista: VS, H: 380, puntos: { A: [1, 0], B: [2.5, 0], C: [1.5, 1.5] }, ajusta: snap2,
    deslizadores: [sl('k', 'k', 0.5, 2.2, 1.5), angS('t', H.EN ? 'turn' : 'giro', 70)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var kk = val(P, 'k', 1.5), t = val(P, 't', 70) * PI / 180, S = function (X) { return G.add(G.mul(rot(X, t), kk), [1.5, 0]); };
      var F = [P.A, P.B, P.C], F2 = F.map(S), F3 = F2.map(function (X) { return G.mul(X, 1 / kk); });
      tri(L, F, C.teal, 0.2); tri(L, F2, C.ambar, 0.2);
      if (k >= 1) { tri(L, F3, C.morado, 0.2); F2.forEach(function (X, i) { L.seg([0, 0], X, { c: C.gris, w: 1, dash: '3 4' }); }); }
      var x = [['S: ' + (H.EN ? 'ratio' : 'razón'), n(kk)]];
      if (k >= 1) x.push(['H∘S: ' + (H.EN ? 'sides' : 'lados'), n(G.dist(F3[0], F3[1])) + ' = ' + n(G.dist(F[0], F[1])), C.morado]);
      return H.lect(x) + (k >= 1 ? '<span class="nota">' + (H.EN ? 'Purple: S followed by the homothety of centre O and ratio 1/k, an isometric copy.' : 'Morado: S seguida de la homotecia de centro O y razón 1/k, una copia isométrica.') + '</span>' : '');
    }
  };

  /* ======== Apéndice D ======== */
  D['eD-2-2'] = {
    vista: [-5.5, 5.5, -2.6, 5.2], H: 400, puntos: {},
    deslizadores: [sl('p', 'p', 0.3, 1.6, 0.8), sl('x', H.EN ? 'point P' : 'punto P', -4, 4, 2.4)],
    dibuja: function (L, P, G, k) {
      L.ejes({ num: true });
      var p = val(P, 'p', 0.8), x = val(P, 'x', 2.4), Pp = [x, x * x / (4 * p)], F = [0, p], ps = [];
      for (var i = 0; i <= 80; i++) { var xx = -5.5 + 11 * i / 80; ps.push(L.X([xx, xx * xx / (4 * p)]).join(',')); }
      L.put('<polyline points="' + ps.join(' ') + '" fill="none" stroke="' + C.teal + '" stroke-width="2.6"/>');
      L.recta([0, -p], [1, -p], { c: C.ambar, w: 2 }); L.texto([4.6, -p], 'y = −p', { dy: 14, c: C.ambar, it: false });
      L.seg(Pp, F, { c: C.rojo, w: 2.4 }); L.seg(Pp, [x, -p], { c: C.morado, w: 2.4 });
      L.punto(F, { c: C.rojo, r: 5 }); nom(L, F, 'F', C.rojo, -14); L.punto(Pp, { r: 5.5 }); nom(L, Pp, 'P');
      var x2 = [['PF', n(G.dist(Pp, F)), C.rojo], ['d(P, ℓ)', n(Pp[1] + p), C.morado]];
      if (k >= 2) x2.push(['x²', n(x * x)], ['4py', n(4 * p * Pp[1])]);
      return H.lect(x2);
    }
  };

  function conica(hip) {
    return {
      vista: [-6.5, 6.5, -4, 4], H: 380, puntos: {},
      deslizadores: hip ? [sl('a', 'a', 0.6, 2.6, 1.6), sl('c', 'c', 1, 4, 2.6), sl('t', H.EN ? 'point P' : 'punto P', -1.4, 1.4, 0.7, 0.05, 2)] : [sl('a', 'a', 1.5, 5.5, 4.2), sl('c', 'c', 0, 5, 2.6), sl('t', H.EN ? 'point P' : 'punto P', 0, 6.28, 1, 0.05, 2)],
      dibuja: function (L, P, G, k) {
        L.ejes({ num: true });
        var a = val(P, 'a', hip ? 1.6 : 4.2), c = val(P, 'c', hip ? 2.6 : 2.6), t = val(P, 't', hip ? 0.7 : 1), ok = hip ? c > a + 1e-6 : c < a - 1e-6;
        if (!ok) return H.lect([[H.EN ? 'condition' : 'condición', hip ? 'c > a' : 'c < a']]) + '<span class="nota">' + (H.EN ? 'Adjust a and c.' : 'Ajuste a y c.') + '</span>';
        var b = Math.sqrt(Math.abs(c * c - a * a)), F1 = [-c, 0], F2 = [c, 0], Pp, ps = [], ps2 = [];
        if (!hip) { for (var i = 0; i <= 90; i++) { var s = 2 * PI * i / 90; ps.push(L.X([a * Math.cos(s), b * Math.sin(s)]).join(',')); } Pp = [a * Math.cos(t), b * Math.sin(t)]; }
        else { for (i = 0; i <= 60; i++) { var u = -2 + 4 * i / 60; ps.push(L.X([a * Math.cosh(u), b * Math.sinh(u)]).join(',')); ps2.push(L.X([-a * Math.cosh(u), b * Math.sinh(u)]).join(',')); } Pp = [a * Math.cosh(t), b * Math.sinh(t)];
          if (k >= 3) { L.recta([0, 0], [a, b], { c: C.gris, w: 1.2, dash: '5 4' }); L.recta([0, 0], [a, -b], { c: C.gris, w: 1.2, dash: '5 4' }); } }
        L.put('<polyline points="' + ps.join(' ') + '" fill="none" stroke="' + C.teal + '" stroke-width="2.6"/>'); if (hip) L.put('<polyline points="' + ps2.join(' ') + '" fill="none" stroke="' + C.teal + '" stroke-width="2.6"/>');
        L.seg(Pp, F1, { c: C.rojo, w: 2.2 }); L.seg(Pp, F2, { c: C.morado, w: 2.2 });
        [F1, F2].forEach(function (Fx, i) { L.punto(Fx, { c: C.rojo, r: 5 }); nom(L, Fx, i ? 'F₂' : 'F₁', C.rojo, 0, 18); });
        L.punto(Pp, { r: 5.5 }); nom(L, Pp, 'P');
        var d1 = G.dist(Pp, F1), d2 = G.dist(Pp, F2), x = [['PF₁', n(d1), C.rojo], ['PF₂', n(d2), C.morado], [hip ? '|PF₁ − PF₂|' : 'PF₁ + PF₂', '<b>' + n(hip ? Math.abs(d1 - d2) : d1 + d2) + '</b>'], ['2a', n(2 * a)]];
        if (k >= 2) x.push(['b', n(b)], [hip ? 'x²/a² − y²/b²' : 'x²/a² + y²/b²', n(Pp[0] * Pp[0] / (a * a) + (hip ? -1 : 1) * Pp[1] * Pp[1] / (b * b))]);
        return H.lect(x);
      }
    };
  }
  D['eD-3-2'] = conica(false);
  D['eD-4-2'] = conica(true);
})();
